import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { compareVisibleStoreGalleryProductHandles } from '../scripts/production-visual-smoke.mjs';

const read = name => readFileSync('src/lib/carousel/' + name + '.ts', 'utf8');
const compile = source => import('data:text/javascript;base64,' + Buffer.from(stripTypeScriptTypes(source)).toString('base64'));
const { appendReviewedCases, appendIncidentProducts, reviewedIncidentProducts } = await compile(read('reviewed-cases'));
const { publicCollectionItems, brandForItem } = await compile(read('brands'));
const { categorizeItem } = await compile(read('categories'));
const classification = read('store-classification')
  .replace('import "server-only";', '')
  .replace('import { brandForItem } from "./brands";', 'const brandForItem = () => null;')
  .replace('import { REVIEWED_SERIES, type GallerySeries } from "./series";', 'const REVIEWED_SERIES = [];');
const { completeIndex, classificationIndex, applyStoreClassification } = await compile(classification);
function fixture() {
  const grouped = new Map();
  for (const record of reviewedIncidentProducts) {
    const item = grouped.get(record.productId) ?? {
      id: record.productId, handle: record.handle, title: record.title, vendor: record.brand,
      product_type: '', tags: [], variants: [], images: [],
    };
    item.variants.push({ id: record.variant, sku: record.sku, featured_image:
      record.featuredImage ? { src: record.featuredImage } : null });
    for (const src of record.images) if (!item.images.some(i => i.src === src)) item.images.push({src});
    grouped.set(record.productId, item);
  }
  return [...grouped.values()];
}

test('the sixteen missing storefront products receive nineteen exact variant cards in the real public composition', () => {
  const products = fixture(), store = completeIndex(products);
  assert.equal(products.length, 16);
  const cards = applyStoreClassification(appendReviewedCases([], store), store)
    .filter(c => reviewedIncidentProducts.some(r => r.variant === c.shopifyLink?.variantId));
  assert.equal(cards.length, 19);
  const visible = publicCollectionItems(cards);
  assert.equal(visible.length, 19);
  assert.equal(new Set(cards.map(c => c.id)).size, 19);
  const targets = products.map(p => 'https://www.toptik.co.il/products/' + p.handle);
  const coverage = compareVisibleStoreGalleryProductHandles(targets,
    { visibleProductHandles: visible.map(c => c.shopifyLink.handle) });
  assert.deepEqual(coverage.missing, []);
  for (const card of cards) {
    const row = reviewedIncidentProducts.find(r => r.variant === card.shopifyLink.variantId);
    assert.equal(card.catalogNumber, row.sku);
    assert.equal(card.shopifyLink.handle, row.handle);
    assert.equal(card.shopifyLink.isPublished, true);
    assert.equal(card.coverImagePath, row.images[0]);
    assert.equal(categorizeItem(card), row.category);
    assert.equal(brandForItem(card).label, row.brand);
    assert.equal(card.color, row.color);
    assert.ok(card.seoTitle && card.seoDescription);
    assert.ok(!Object.hasOwn(card, 'price'));
    assert.deepEqual(card.angles.map(a => a.imagePath), row.images);
  }
  assert.deepEqual(appendIncidentProducts(cards, store), cards);
});

test('no complete identity proof, wrong product, color, SKU or images fail closed', () => {
  assert.deepEqual(appendIncidentProducts([], null), []);
  assert.deepEqual(appendIncidentProducts([], classificationIndex(fixture())), []);
  const products = fixture();
  assert.deepEqual(appendIncidentProducts([], completeIndex([...products, products[0]])), []);
  for (const tamper of [
    p => { p.id = "123"; },
    p => { p.vendor = "Wrong"; },
    p => { p.variants[0].sku = "Wrong"; },
    p => { p.images = []; },
    p => { p.handle = "wrong-handle"; },
  ]) {
    const list = fixture(); tamper(list[0]);
    assert.equal(appendIncidentProducts([], completeIndex(list)).length, 18);
  }
  const wrongColor = fixture();
  const bag = wrongColor.find(p => p.variants.length === 2);
  bag.variants[0].featured_image = bag.variants[1].featured_image;
  assert.equal(appendIncidentProducts([], completeIndex(wrongColor)).length, 18);
  const without = fixture().slice(1);
  assert.equal(appendIncidentProducts([], completeIndex(without)).length, 18);
});

test('inactive or curated rows are never rewritten or revived, including SKU-less colors', () => {
  const store = completeIndex(fixture());
  const cards = appendIncidentProducts([], store);
  const first = cards[0];
  for (const match of [
    { catalogNumber: first.catalogNumber }, { shopifyLink: first.shopifyLink },
    { sourceUrl: first.sourceUrl + "?variant=" + first.shopifyLink.variantId },
    { coverImagePath: first.coverImagePath },
  ]) {
    const hidden = Object.freeze({ ...match, id: 'editor', isActive: false, displayOrder: 500 });
    const result = appendIncidentProducts([hidden], store);
    assert.equal(result[0], hidden);
    assert.equal(result.length, 19);
    assert.ok(!result.some(c => c.id === first.id));
  }
  const bag = cards.find(c => c.shopifyLink.handle === 'sports-travel-bag-42l');
  const hidden = Object.freeze({...bag, id:'editor-bag', isActive:false});
  const result = appendIncidentProducts([hidden], store);
  assert.equal(result[0], hidden);
  assert.ok(!result.slice(1).some(c => c.shopifyLink.handle === bag.shopifyLink.handle));
  assert.equal(result.length, 17);
});
