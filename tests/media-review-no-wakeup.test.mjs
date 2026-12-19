import test from 'node:test';
import assert from 'node:assert/strict';
import { loadWrapped, nativeRecord } from './helpers/staged-media-harness.mjs';

const make = await loadWrapped('src/app/api/admin/shopify/media/review/route.ts',
  ['NextResponse', 'authorizeGalleryAdmin', 'getCarouselPayload', 'fetchShopifyMediaRead', 'captureMediaSourceBytes',
    'assertNotDeniedMedia', 'reviewIdentity', 'reviewRecord', 'saveReviewedMedia', 'enqueueReviewedMedia', 'scheduleMediaSyncWakeup', 'Buffer'], ['POST']);
const identity = { itemId: '11111111-1111-4111-8111-111111111111', productId: 'gid://shopify/Product/11',
  variantId: 'gid://shopify/ProductVariant/22', productHandle: 'cream-case', exactGallerySku: 'CASE014', exactShopifySku: 'CASE014' };
const input = { identity, mediaId: 'gid://shopify/MediaImage/33', imageUrl: 'https://cdn.shopify.com/s/files/1/123/interior.jpg?v=1',
  expectedSha256: 'a'.repeat(64), sourceUrl: 'https://manufacturer.example/interior.jpg',
  evidence: 'Exact cream model and interior reviewed against manufacturer source.', reviewedExactSkuColor: true };

function fixture({ denied = false, changed = false, auth = true, wrongSku = false } = {}) {
  const calls = []; let reads = 0;
  const route = make({
    Buffer, NextResponse: { json: (body, init = {}) => ({ body, status: init.status ?? 200 }) },
    authorizeGalleryAdmin: async () => auth ? { ok: true, actorId: '22222222-2222-4222-8222-222222222222' } : { ok: false, response: { status: 401 } },
    getCarouselPayload: async () => { calls.push('catalog'); return { items: [{ id: identity.itemId,
      catalogNumber: wrongSku ? 'OTHER' : identity.exactGallerySku, shopifyLink: { variantId: '22' } }] }; },
    fetchShopifyMediaRead: async () => { calls.push('native'); reads++; return {
      fingerprint: changed && reads > 1 ? 'changed' : 'same', images: [{ mediaId: input.mediaId, url: input.imageUrl }] }; },
    captureMediaSourceBytes: async () => { calls.push('bytes'); return { sha256: input.expectedSha256 }; },
    assertNotDeniedMedia: () => { calls.push('deny-list'); if (denied) throw new Error('MEDIA_REVIEW_DENIED'); },
    reviewIdentity: nativeRecord.reviewIdentity, reviewRecord: nativeRecord.reviewRecord,
    saveReviewedMedia: async record => { calls.push('save-review'); return { ok: true, decodedSha256: record.decodedSha256 }; },
    enqueueReviewedMedia: async () => { calls.push('enqueue'); return { queued: true }; },
    scheduleMediaSyncWakeup: () => calls.push('wake'),
  });
  const post = (mode, body = input) => route.POST({ headers: new Headers({ 'content-type': 'application/json',
    ...(mode === undefined ? {} : { 'x-toptik-sync-wakeup': mode }) }), body: new Response(JSON.stringify(body)).body });
  return { calls, post };
}

test('review-only saves the real validated review after two native reads without enqueueing or waking work', async () => {
  const f = fixture(); const response = await f.post('none');
  assert.equal(response.status, 200);
  assert.equal(response.body.wakeup, 'none'); assert.equal(response.body.queued, null);
  assert.deepEqual(f.calls, ['catalog', 'native', 'bytes', 'deny-list', 'native', 'save-review']);
});

test('the existing default still registers, enqueues and wakes exactly once', async () => {
  const f = fixture(); const response = await f.post();
  assert.equal(response.status, 200);
  assert.deepEqual(f.calls.slice(-3), ['save-review', 'enqueue', 'wake']);
  assert.equal(response.body.wakeup, undefined);
});

test('review-only cannot authorize a denied image, changed native graph, wrong SKU or unreviewed input', async () => {
  for (const options of [{ denied: true }, { changed: true }, { wrongSku: true }]) {
    const f = fixture(options); assert.equal((await f.post('none')).status, 409);
    assert.ok(!f.calls.some(x => ['save-review', 'enqueue', 'wake'].includes(x)));
  }
  const f = fixture(); assert.equal((await f.post('none', { ...input, reviewedExactSkuColor: false })).status, 400);
  assert.deepEqual(f.calls, []);
});

test('authentication and strict wakeup parsing remain ahead of all reads and writes', async () => {
  const denied = fixture({ auth: false }); assert.equal((await denied.post('none')).status, 401); assert.deepEqual(denied.calls, []);
  const invalid = fixture(); assert.equal((await invalid.post('off')).status, 400); assert.deepEqual(invalid.calls, []);
});
