import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const root = new URL('../', import.meta.url);
const stories = JSON.parse(await readFile(new URL('src/lib/editorial/brics-buying-stories.json', root), 'utf8'));
const source = JSON.parse(await readFile(new URL('data/brics-guide-products-20261206.json', root), 'utf8'));

test('all 22 approved colour SKUs have exactly one model guide and their exact purchase variant', () => {
  const products = stories.flatMap(story => story.products);
  assert.equal(stories.length, 11);
  assert.equal(products.length, 22);
  assert.equal(new Set(products.map(p => p.sku)).size, 22);
  assert.deepEqual(products.map(p => p.sku).sort(), source.map(p => p.sku).sort());
  for (const p of products) {
    const authority = source.find(s => s.sku === p.sku);
    const url = new URL(p.url);
    assert.equal(url.origin, 'https://www.toptik.co.il');
    assert.equal(url.pathname, `/products/${authority.handle}`);
    assert.equal(url.searchParams.get('variant'), authority.variantId);
    assert.equal(p.id, authority.id);
    assert.ok(p.image.alt.includes(p.sku));
    assert.ok(p.image.width >= 500 && p.image.height >= 500);
  }
  assert.ok(!products.some(p => ['BXG45072078', 'BXG45072101', 'BB60837001', 'BBG38302014'].includes(p.sku)));
});

test('each local article photo is the reviewed exact source image, without recolouring or replacement', async () => {
  for (const p of stories.flatMap(story => story.products)) {
    const authority = source.find(s => s.sku === p.sku);
    const bytes = await readFile(new URL(`public${p.image.src}`, root));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), authority.imageSha256, p.sku);
  }
});

test('model stories have distinct complete metadata, source references and paired store links', () => {
  const slugs = new Set();
  for (const s of stories) {
    assert.ok(!slugs.has(s.slug)); slugs.add(s.slug);
    assert.ok(s.storeTitle.length <= 70, s.family);
    assert.ok(s.galleryTitle.length <= 70, s.family);
    assert.ok(s.description.length >= 40 && s.description.length <= 160, s.family);
    assert.match(s.description, /[.!?]$/u);
    assert.notEqual(s.storeTitle, s.galleryTitle);
    assert.notEqual(s.store[0][1], s.gallery[0][1]);
    assert.ok(s.sourceUrls.length > 0);
    assert.equal(new URL(s.storeUrl).pathname.split('/').at(-1), s.storeSlug);
    assert.equal(new URL(s.galleryUrl).pathname, `/journal/${s.slug}`);
    assert.ok(s.products.every(p => p.sku.startsWith(s.family)));
    assert.doesNotMatch(JSON.stringify([s.store, s.gallery, s.description]), /₪|הכי איכותי בשוק|חסין|100% עמיד/u);
  }
});

test('guides use the public journal registry and preserve fail-closed live purchase references', async () => {
  const registry = await readFile(new URL('src/lib/editorial/gallery-articles.tsx', root), 'utf8');
  const component = await readFile(new URL('src/lib/editorial/brics-buying-articles.tsx', root), 'utf8');
  assert.match(registry, /\.\.\.bricsBuyingArticles/);
  assert.match(component, /<EditorialProductLink href=\{product\.url\}/);
  assert.match(component, /<ProductPresentationImage[^>]+src=\{product.image.src\}[^>]+unoptimized/);
  assert.match(component, /href=\{story\.storeUrl\}/);
  assert.match(component, /\/carousel\?brand=brics/);
});
