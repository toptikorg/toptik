import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { createVerifiedImportDatabase } from './helpers/verified-native-import-sql-fixture.mjs';

const migration = name => readFile(new URL('../supabase/migrations/' + name, import.meta.url), 'utf8');
const candidate = '20261130074737_preserve_media_review_on_routine_sweep.sql';
const pick = (text, re) => { const m = text.match(re); assert.ok(m, 'Missing real SQL fixture anchor'); return m[0]; };
let ready;
async function harness() {
  ready ??= (async () => {
    const { db } = await createVerifiedImportDatabase();
    const planning = await migration('20261001_media_planning_runtime.sql');
    const priority = await migration('20261008_media_queue_priority.sql');
    await db.exec(pick(planning, /create table toptik_media_private\.work_queue\([\s\S]*?\);/));
    await db.exec('alter table toptik_media_private.work_queue add column routine boolean not null default false;');
    await db.exec(pick(priority, /create or replace function toptik_media_private\.enqueue\([\s\S]*?end \$\$;/));
    await db.exec(pick(priority, /create function toptik_media_private\.enqueue_routine\([\s\S]*?end \$\$;/));
    await db.exec(pick(priority, /create or replace function public\.recover_toptik_media_work\([\s\S]*?end \$\$;/));
    await db.exec(pick(planning, /create function public\.enqueue_toptik_shopify_media_work\([\s\S]*?end \$\$;/));
    await db.exec(pick(await migration('20261007_media_review_status.sql'), /create function public\.enqueue_toptik_reviewed_media_work\([\s\S]*?end \$\$;/));
    await db.exec('revoke all on function toptik_media_private.enqueue_routine(text) from public,anon,authenticated,service_role;');
    const acl = async () => (await db.query("select proacl::text,prosecdef,proconfig from pg_proc where oid='toptik_media_private.enqueue_routine(text)'::regprocedure")).rows[0];
    const beforeAcl = await acl();
    if (process.env.TOPTIK_TEST_PRE_HOLD !== '1') await db.exec(await migration(candidate));
    let n = 13000;
    return { db, beforeAcl, acl, product: async () => {
      const number = n++, gid = `gid://shopify/Product/${number}`, sku = 'HOLD' + number;
      await db.query('insert into shopify_gallery_copy_eligibility values($1,$2,$3,$4,$5,$6,$7,true)', [gid,sku,randomUUID(),`gid://shopify/ProductVariant/${number}`,sku,sku,'hold-'+number]);
      return gid;
    }};
  })();
  return ready;
}
const row = async (h, gid) => (await h.db.query('select to_jsonb(q) as value from toptik_media_private.work_queue q where product_gid=$1',[gid])).rows[0]?.value;
const routine = async (h, gid) => (await h.db.query('select toptik_media_private.enqueue_routine($1) value',[gid])).rows[0].value;
async function held(h, error='MEDIA_REVIEW_REQUIRED') {
  const gid = await h.product();
  await h.db.query("select toptik_media_private.enqueue($1,'{}'::jsonb)",[gid]);
  await h.db.query("update toptik_media_private.work_queue set status='review',last_error=$2,attempts=31,generation=27,evidence='{\"reviewEvidence\":\"preserve\"}'::jsonb,updated_at='2026-11-01T00:00:00Z' where product_gid=$1",[gid,error]);
  return gid;
}

for (const error of ['MEDIA_REVIEW_REQUIRED','MEDIA_REVIEW_REJECTED','MEDIA_TARGET_MAPPING_REQUIRED','MEDIA_TRANSPORT_FINAL_SNAPSHOT_MISMATCH',null]) {
  test(`daily routine preserves the entire held row: ${error}`, async () => {
    const h=await harness(),gid=await held(h,error),before=await row(h,gid);
    await routine(h,gid);
    assert.deepEqual(await row(h,gid),before,'routine must not clear a hold, evidence, timestamps or generation');
  });
}
test('three daily recoveries cannot turn a held review into pending',async()=>{
  const h=await harness(),gid=await held(h),before=await row(h,gid);
  for(let i=0;i<3;i++)await h.db.query('select public.recover_toptik_media_work()');
  assert.deepEqual(await row(h,gid),before);
});
test('new and completed rows still receive routine reconciliation',async()=>{
  const h=await harness(),gid=await h.product();assert.equal(await routine(h,gid),true);
  let r=await row(h,gid);assert.equal(r.status,'pending');assert.equal(r.routine,true);
  await h.db.query("update toptik_media_private.work_queue set status='done',routine=false where product_gid=$1",[gid]);
  assert.equal(await routine(h,gid),true);const after=await row(h,gid);assert.equal(after.generation,r.generation+1);assert.equal(after.status,'pending');
});
for(const status of ['pending','processing','failed'])test(`routine leaves ${status} work untouched`,async()=>{
  const h=await harness(),gid=await held(h);await h.db.query('update toptik_media_private.work_queue set status=$2 where product_gid=$1',[gid,status]);
  const before=await row(h,gid);await routine(h,gid);assert.deepEqual(await row(h,gid),before);
});
test('a newly validated product event can still requeue a review',async()=>{
  const h=await harness(),gid=await held(h),id=randomUUID(),delivery=randomUUID();
  await h.db.query("insert into public.shopify_webhook_events(id,topic,shop_domain,payload,delivery_id) values($1,'products/update','toptikcoil.myshopify.com',$2,$3)",[id,JSON.stringify({admin_graphql_api_id:gid}),delivery]);
  await h.db.query('select public.enqueue_toptik_shopify_media_work($1,$2)',[gid,id]);
  const r=await row(h,gid);assert.equal(r.status,'pending');assert.equal(r.routine,false);assert.equal(r.generation,28);assert.equal(r.evidence.shopify.eventId,id);assert.equal(r.evidence.reviewEvidence,'preserve');
});
test('the signed-review server path can still requeue a review',async()=>{
  const h=await harness(),gid=await held(h);
  await h.db.query('select public.enqueue_toptik_reviewed_media_work($1)',[gid]);
  const r=await row(h,gid);assert.equal(r.status,'pending');assert.equal(r.routine,false);assert.equal(r.generation,28);assert.equal(r.last_error,null);
});
test('an invalid event cannot release a held row',async()=>{
  const h=await harness(),gid=await held(h),before=await row(h,gid);
  await assert.rejects(h.db.query('select public.enqueue_toptik_shopify_media_work($1,$2)',[gid,randomUUID()]),/MEDIA_QUEUE_WEBHOOK_INVALID/);
  assert.deepEqual(await row(h,gid),before);
});
test('disabled eligibility and private function permissions remain unchanged',async()=>{
  const h=await harness(),gid=await held(h),before=await row(h,gid);
  await h.db.query('update public.shopify_gallery_copy_eligibility set enabled=false where product_gid=$1',[gid]);
  assert.equal(await routine(h,gid),false);assert.deepEqual(await row(h,gid),before);assert.deepEqual(await h.acl(),h.beforeAcl);
});
test.after(async()=>{if(ready)(await ready).db.close();});
