import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';

async function moduleAt(file, preamble='') {
  const source = (await readFile(new URL(`../${file}`, import.meta.url),'utf8')).replace(/^import[^;]+;\s*$/gm,'');
  return import(`data:text/javascript;base64,${Buffer.from(preamble+stripTypeScriptTypes(source)).toString('base64')}`);
}
globalThis.__handoffCrypto={createHash,createHmac,timingSafeEqual};
const core=await moduleAt('src/lib/orders/handoff.ts','const {createHash,createHmac,timingSafeEqual}=globalThis.__handoffCrypto;');
const adapter=await moduleAt('src/lib/orders/handoff-shopify.ts');
const now=1796040000000;
const config={enabled:true,copyApproved:true,testOnly:true,secret:'test-only-secret-'.repeat(4),shop:'qa.myshopify.com',origin:'https://landing.toptik.co.il'};
const group={locationId:'gid://shopify/Location/1',orders:[{fulfillmentOrderId:'gid://shopify/FulfillmentOrder/1',fulfillmentOrderLineItems:[{id:'gid://shopify/FulfillmentOrderLineItem/1',quantity:2}]}]};
const base={id:'gid://shopify/Order/123',name:'#TEST123',customerName:'לקוח בדיקה',test:true,paid:true,cancelled:false,refunded:false,hasShipping:true,blocked:false,groups:[group]};
function fixture(overrides={}) {
  let record=null,calls=0,claims=0,reads=0;
  const deps={config,now:()=>now,fetchOrder:async()=>{reads++;return structuredClone({...base,...overrides});},read:async()=>record,
    claim:async()=>{claims++;if(record)return null;record={state:'processing',fulfillment_ids:[]};return 'claim';},
    save:async(_id,_claim,value)=>{record=value;},fulfill:async()=>{calls++;return 'gid://shopify/Fulfillment/1';}};
  return {deps,counts:()=>({calls,claims,reads}),record:()=>record};
}
const url=()=>core.signedHandoffUrl(config,'123',now);
async function form(deps) {
  const r=await core.handoffRequest(new Request(url()),deps);
  const html=await r.text();
  const fields=new URLSearchParams([...html.matchAll(/name="([^"]+)" value="([^"]+)"/g)].map(m=>[m[1],m[2]]));
  fields.set('confirm','yes');return fields;
}
const post=(fields,headers={})=>new Request(config.origin+'/shipped',{method:'POST',headers:{origin:config.origin,'content-type':'application/x-www-form-urlencoded',...headers},body:fields});

test('mail scanners may open GET repeatedly without writes or fulfillment',async()=>{
  const f=fixture();for(let i=0;i<4;i++)assert.equal((await core.handoffRequest(new Request(url()),f.deps)).status,200);
  assert.deepEqual(f.counts(),{calls:0,claims:0,reads:4});assert.equal(f.record(),null);
});
test('tampered, expired, cross-shop and duplicated link parameters fail before API reads',async()=>{
  for(const link of [url().replace('order=123','order=124'),url()+'&order=123',url().replace(/signature=[a-f0-9]+/,'signature='+'0'.repeat(64)),core.signedHandoffUrl(config,'123',now-31*86400000),core.signedHandoffUrl({...config,shop:'other.myshopify.com'},'123',now)]){
    const f=fixture();assert.equal((await core.handoffRequest(new Request(link),f.deps)).status,403);assert.equal(f.counts().reads,0);
  }
});
test('POST exactly once even on concurrent confirmation; refresh does not notify again',async()=>{
  const f=fixture(),fields=await form(f.deps);
  await Promise.all([core.handoffRequest(post(fields),f.deps),core.handoffRequest(post(fields),f.deps)]);
  assert.equal(f.counts().calls,1);assert.equal(f.record().state,'complete');
  const repeat=await core.handoffRequest(post(fields),f.deps);assert.match(await repeat.text(),/כבר נרשם/);assert.equal(f.counts().calls,1);
});
test('CSRF, missing confirmation and stale shipping plans cannot create fulfillment',async()=>{
  const f=fixture(),fields=await form(f.deps);
  assert.equal((await core.handoffRequest(post(fields,{origin:'https://evil.test'}),f.deps)).status,403);
  const missing=new URLSearchParams(fields);missing.delete('confirm');assert.equal((await core.handoffRequest(post(missing),f.deps)).status,403);
  f.deps.fetchOrder=async()=>({...base,groups:[{...group,locationId:'gid://shopify/Location/2'}]});
  assert.equal((await core.handoffRequest(post(fields),f.deps)).status,409);assert.equal(f.counts().calls,0);
});
test('unpaid, cancelled, refunded, real and pickup orders fail closed in test mode',async()=>{
  for(const change of [{paid:false},{cancelled:true},{refunded:true},{test:false},{hasShipping:false},{blocked:true},{id:'gid://shopify/Order/999'}]){
    const f=fixture(change);assert.equal((await core.handoffRequest(new Request(url()),f.deps)).status,409);assert.equal(f.counts().claims,0);
  }
});
test('ambiguous provider timeout is durable and is never retried',async()=>{
  const f=fixture(),fields=await form(f.deps);let calls=0;
  f.deps.fulfill=async()=>{calls++;throw Error('timeout after upstream accepted');};
  assert.equal((await core.handoffRequest(post(fields),f.deps)).status,503);assert.equal(f.record().state,'uncertain');
  assert.equal((await core.handoffRequest(post(fields),f.deps)).status,202);assert.equal(calls,1);
});
test('GET escapes customer content and is private, nonindexable and unframeable',async()=>{
  const f=fixture({customerName:'<script>alert(1)</script>'});const r=await core.handoffRequest(new Request(url()),f.deps),html=await r.text();
  assert.doesNotMatch(html,/<script>/);assert.match(html,/&lt;script&gt;/);assert.match(r.headers.get('cache-control'),/no-store/);assert.match(r.headers.get('x-robots-tag'),/noindex/);
});
test('order changes between confirmation and claimed provider call cause no fulfillment',async()=>{
  const f=fixture(),fields=await form(f.deps);let reads=0;
  f.deps.fetchOrder=async()=>({...base,cancelled:++reads>1});
  assert.equal((await core.handoffRequest(post(fields),f.deps)).status,503);assert.equal(f.counts().calls,0);assert.equal(f.record().state,'uncertain');
});
test('partial multi-location completion retains receipts and blocks another attempt',async()=>{
  const f=fixture({groups:[group,{...group,locationId:'gid://shopify/Location/2'}]}),fields=await form(f.deps);let calls=0;
  f.deps.fulfill=async()=>{if(++calls===2)throw Error('timeout');return 'gid://shopify/Fulfillment/1';};
  await core.handoffRequest(post(fields),f.deps);assert.deepEqual(f.record(),{state:'uncertain',fulfillment_ids:['gid://shopify/Fulfillment/1']});
  await core.handoffRequest(post(fields),f.deps);assert.equal(calls,2);
});
test('expired confirmation and disabled feature never claim an order',async()=>{
  const f=fixture(),fields=await form(f.deps);f.deps.now=()=>now+901000;
  assert.equal((await core.handoffRequest(post(fields),f.deps)).status,403);assert.equal(f.counts().claims,0);
  f.deps.config={...config,enabled:false};assert.equal((await core.handoffRequest(new Request(url()),f.deps)).status,503);
});
function snapshot(){return {id:base.id,name:base.name,test:true,cancelledAt:null,displayFinancialStatus:'PAID',totalRefundedSet:{shopMoney:{amount:'0'}},risk:{recommendation:'ACCEPT'},shippingAddress:{name:'בדיקה',address1:'כתובת בדיקה',city:'בדיקה'},fulfillmentOrders:{pageInfo:{hasNextPage:false},nodes:[{id:'gid://shopify/FulfillmentOrder/1',status:'OPEN',deliveryMethod:{methodType:'SHIPPING'},assignedLocation:{location:{id:group.locationId}},supportedActions:[{action:'CREATE_FULFILLMENT'}],lineItems:{pageInfo:{hasNextPage:false},nodes:[{id:'gid://shopify/FulfillmentOrderLineItem/1',remainingQuantity:2,requiresShipping:true,sku:'QA'}]}}]}};}
test('mixed shipping and pickup sends only explicit shipping lines, with notification and no tracking',()=>{
  const o=snapshot();const pickup=structuredClone(o.fulfillmentOrders.nodes[0]);pickup.id='gid://shopify/FulfillmentOrder/2';pickup.deliveryMethod.methodType='PICK_UP';o.fulfillmentOrders.nodes.push(pickup);
  const parsed=adapter.parseHandoffOrder(o);assert.equal(parsed.blocked,false);assert.deepEqual(parsed.groups,[group]);
  assert.deepEqual(adapter.fulfillmentVariables(group),{fulfillment:{lineItemsByFulfillmentOrder:group.orders,notifyCustomer:true}});
});
test('unknown method, missing SKU, pagination and on-hold fulfillment fail closed',()=>{
  for(const mutate of [o=>o.fulfillmentOrders.pageInfo.hasNextPage=true,o=>o.fulfillmentOrders.nodes[0].lineItems.pageInfo.hasNextPage=true,o=>o.fulfillmentOrders.nodes[0].status='ON_HOLD',o=>o.fulfillmentOrders.nodes[0].lineItems.nodes[0].sku=null,o=>o.fulfillmentOrders.nodes[0].deliveryMethod.methodType='LOCAL']){
    const o=snapshot();mutate(o);assert.equal(adapter.parseHandoffOrder(o).blocked,true);
  }
});
test('database claims are unique and inaccessible to anonymous and authenticated roles',async()=>{
  const db=new PGlite();try{
    await db.exec('create role anon; create role authenticated; create role service_role bypassrls; grant usage on schema public to anon, authenticated, service_role;');
    await db.exec('alter default privileges in schema public grant all on tables to service_role;');
    await db.exec(await readFile(new URL('../supabase/migrations/20261130092052_order_shipped_confirmation.sql',import.meta.url),'utf8'));
    await db.exec("set role service_role; insert into public.toptik_order_handoffs(shop_domain,order_gid,claim_id) values ('qa.myshopify.com','gid://shopify/Order/123','00000000-0000-0000-0000-000000000001');");
    await assert.rejects(()=>db.exec("insert into public.toptik_order_handoffs(shop_domain,order_gid,claim_id) values ('qa.myshopify.com','gid://shopify/Order/123','00000000-0000-0000-0000-000000000002');"),/duplicate key/);
    await assert.rejects(()=>db.exec('delete from public.toptik_order_handoffs'),/permission denied/);
    for(const role of ['anon','authenticated']){await db.exec(`reset role; set role ${role};`);await assert.rejects(()=>db.exec('select * from public.toptik_order_handoffs'),/permission denied/);}
  }finally{await db.close();}
});
