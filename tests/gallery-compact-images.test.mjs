import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const asModule = source => 'data:text/javascript;base64,' + Buffer.from(stripTypeScriptTypes(source)).toString('base64');
const trimURL = asModule(read('src/lib/carousel/trim-src.ts'));
const trim = await import(trimURL);
const photos = await import(asModule(read('src/lib/carousel/product-image.ts').replace('"./trim-src"', JSON.stringify(trimURL))));
const grid = read('src/components/carousel/CarouselGrid.tsx');

test('the two preload media conditions are complementary and the initial grid uses the exact same query', () => {
  const page = read('src/app/carousel/page.tsx');
  assert.equal(trim.COMPACT_CARD_MEDIA, '(max-width: 440px) and (max-resolution: 2dppx)');
  assert.match(page, /preload\(firstImage\.regular, [^\n]*media: firstImage\.compact \? `not all and \$\{COMPACT_CARD_MEDIA\}` : undefined/);
  assert.match(page, /if \(firstImage\.compact\) preload\(firstImage\.compact, [^\n]*fetchPriority: "high", media: COMPACT_CARD_MEDIA/);
  assert.match(grid, /useState\(\(\) =>\s*typeof window !== "undefined" && window\.matchMedia\(COMPACT_CARD_MEDIA\)\.matches \? COMPACT_CARD_IMG_WIDTH : CARD_IMG_WIDTH/);
  assert.match(grid, /setImageWidth\(compact\.matches \? COMPACT_CARD_IMG_WIDTH : CARD_IMG_WIDTH\)/);
  assert.match(grid, /compact\.removeEventListener\("change", apply\)/);
});

test('each hint equals the exact SKU candidate, including when only an own angle is usable', () => {
  assert.equal(trim.COMPACT_CARD_IMG_WIDTH, 480);
  assert.equal(trim.CARD_IMG_WIDTH, 720);
  for (const imagePath of [
    'https://cdn.shopify.com/s/files/1/2/products/green.jpg?v=123',
    'https://example.supabase.co/storage/v1/object/public/photos/green.jpg',
  ]) {
    const item = { id: 'green', coverImagePath: '/hero-web-airport.png', angles: [{ imagePath }] };
    const hints = trim.galleryCardImageHints(photos.ownProductImagePaths(item)[0]);
    assert.notEqual(hints.compact, hints.regular);
    for (const [key, width] of [['compact', 480], ['regular', 720]]) {
      const candidate = photos.productImageCandidates(item, item.coverImagePath, width)[0];
      assert.equal(candidate.originalSrc, imagePath);
      assert.equal(hints[key], candidate.src);
    }
  }
  for (const src of ['/case.jpg', 'https://cdn.shopify.com/s/files/1/2/products/grey.jpg?v=1&width=360']) {
    assert.deepEqual(trim.galleryCardImageHints(src), { regular: src, compact: null });
  }
});

test('only the grid opts in, swatches warm at card width and zoom keeps its own tier', () => {
  assert.match(grid, /<CatalogCard\s+imageWidth=\{imageWidth\}/);
  assert.match(grid, /imageWidth = CARD_IMG_WIDTH/);
  assert.match(grid, /<ReliableProductImage[\s\S]*?width=\{imageWidth\}/);
  assert.equal(grid.match(/warmCardImage\(swatch\.imagePath, imageWidth\)/g)?.length, 3);
  assert.equal(grid.match(/preloadCardSwatches\(swatches, imageWidth\)/g)?.length, 3);
  assert.match(grid, /trimmedProductSrc\(path, MODAL_IMG_WIDTH, productSourceAlt\(item, path\)\)/);
  assert.equal(trim.MODAL_IMG_WIDTH, 1280);
});
