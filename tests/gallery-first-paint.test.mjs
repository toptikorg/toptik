import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const trim = await import('data:text/javascript;base64,' + Buffer.from(stripTypeScriptTypes(read('src/lib/carousel/trim-src.ts'))).toString('base64'));

test('Shopify resizing retains exact asset, version and colour without enlarging a smaller derivative', () => {
  const original = 'https://cdn.shopify.com/s/files/1/2/products/grey.jpg?v=123';
  const small = new URL(trim.trimmedProductSrc(original, 720));
  assert.equal(small.pathname, new URL(original).pathname);
  assert.equal(small.searchParams.get('v'), '123');
  assert.equal(small.searchParams.get('width'), '720');
  assert.equal(new URL(trim.trimmedProductSrc(original + '&width=360', 720)).searchParams.get('width'), '360');
  assert.equal(trim.trimmedProductSrc('https://manufacturer.example/grey.jpg', 720), 'https://manufacturer.example/grey.jpg');
});

test('first paint receives fresh public payload and URL filters on the server without a hydration fetch', () => {
  const server = read('src/app/carousel/ServerCarousel.tsx');
  const client = read('src/app/carousel/CarouselPageClient.tsx');
  assert.match(server, /initialPayload=\{payload\}/);
  assert.match(server, /initialFilters=/);
  assert.match(client, /if \(initialPayload\) return;/);
  assert.match(read('src/lib/carousel/server-payload.ts'), /cache\(async/);
  assert.doesNotMatch(read('src/lib/carousel/server-payload.ts'), /service-role|unstable_cache/);
  assert.match(read('src/components/carousel/CarouselStoreIndex.tsx'), /getServerCarouselPayload/);
});

test('only first card receives high priority and exact-SKU decode protection remains', () => {
  assert.match(read('src/components/carousel/CarouselGrid.tsx'), /priority=\{item.id === visibleItems\[0\]\?\.id\}/);
  const renderer = read('src/components/carousel/ReliableProductImage.tsx');
  assert.match(renderer, /fetchPriority=\{priority \? "high" : "auto"\}/);
  assert.match(renderer, /firstDecodedProductImage/);
  assert.match(renderer, /visibility: visibleFrame \? undefined : "hidden"/);
});
