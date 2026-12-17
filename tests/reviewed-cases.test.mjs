import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import {compareVisibleStoreGalleryProductHandles} from '../scripts/production-visual-smoke.mjs';
const load = path => import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(readFileSync('src/lib/carousel/'+path+'.ts','utf8'))).toString('base64'));
const { appendReviewedCases } = await load('reviewed-cases');
const { publicCollectionItems, brandForItem } = await load('brands');
test('District and both RIMOWA colours have distinct visible photo and purchase bindings',()=>{
 const cards=appendReviewedCases([], null);
 assert.deepEqual(publicCollectionItems(cards),cards);
 assert.deepEqual(cards.map(c=>brandForItem(c).label),['Mandarina Duck','RIMOWA','RIMOWA']);
 assert.deepEqual(cards.map(c=>c.catalogNumber),['P10KPT01465',null,null]);
 assert.deepEqual(cards.map(c=>c.shopifyLink.variantId),['42361680920826','68681439478010','68681676226810']);
 assert.deepEqual(cards.map(c=>c.angles.length),[3,4,3]);
 for(const c of cards){
   assert.equal(c.coverImagePath,c.angles[0].imagePath);
   assert.ok(c.angles.every(a=>a.imagePath.startsWith('https://cdn.shopify.com/s/files/1/0622/8082/7130/')));
 }
 assert.deepEqual(appendReviewedCases(cards, null),cards);
 const hidden=cards.map(c=>({...c,id:'editor'+c.id,isActive:false}));
 assert.deepEqual(appendReviewedCases(hidden, null),hidden);
});

const {categorizeItem} = await load('categories');
const classification = readFileSync('src/lib/carousel/store-classification.ts', 'utf8')
  .replace('import "server-only";', '')
  .replace('import { brandForItem } from "./brands";', '')
  .replace('import { REVIEWED_SERIES, type GallerySeries } from "./series";', 'const REVIEWED_SERIES = [];');
const {classificationIndex} = await import('data:text/javascript;base64,' +
  Buffer.from(stripTypeScriptTypes(classification)).toString('base64'));
const handle = 'verage-visionary-v-underseat-gm17016-10dw-navy';
const variant = {sku: 'V21998', id: '68976421273850'};
const product = {vendor: 'VERAGE', product_type: 'טרולי', tags: [], handle, variants: [variant]};
const store = classificationIndex([product]);

test('the navy VERAGE appears once in the visible carry-on collection and closes the monitor gap', () => {
  const previous = appendReviewedCases([], null);
  const cards = appendReviewedCases([], store);
  assert.deepEqual(cards.slice(0, -1), previous);
  const card = cards.at(-1);
  assert.equal(card.catalogNumber, variant.sku);
  assert.deepEqual(card.shopifyLink, {handle, variantId: variant.id, isPublished: true});
  assert.equal(brandForItem(card).key, 'brand:verage');
  assert.equal(categorizeItem(card), 'carryon');
  assert.equal(card.color, 'כחול נייבי');
  assert.equal(card.coverImagePath, card.angles[0].imagePath);
  assert.deepEqual(card.angles.map(a => new URL(a.imagePath).pathname.split('/').pop()), [
    'vrg_img_d10d4907f427_822207c11088886114949090.jpg',
    'vrg_img_3c8dfd858062_6d257c7d1088886114949091.jpg',
  ]);
  const missing = items => compareVisibleStoreGalleryProductHandles(
    ['https://www.toptik.co.il/products/' + handle],
    {visibleProductHandles: publicCollectionItems(items).map(c => c.shopifyLink.handle)}
  ).missing;
  assert.deepEqual(missing(previous), [handle]);
  assert.deepEqual(missing(cards), []);
  assert.deepEqual(appendReviewedCases(cards, store), cards);
});

test('a missing, ambiguous or different listing and an editor hide never admit the navy supplement', () => {
  const previous = appendReviewedCases([], null);
  for (const products of [
    [], [product, product], [{...product, handle: 'different-colour'}], [{...product, vendor: 'Other'}],
    [{...product, variants: [{...variant, id: '1'}]}], [{...product, variants: [{...variant, sku: 'V21999'}]}],
    [{...product, product_type: 'תיק גב'}],
  ]) assert.deepEqual(appendReviewedCases([], classificationIndex(products)), previous);
  for (const match of [
    {catalogNumber: variant.sku}, {shopifyLink: {handle}}, {shopifyLink: {variantId: variant.id}},
    {sourceUrl: 'https://www.toptik.co.il/products/' + handle + '?variant=' + variant.id},
  ]) {
    const hidden = {...match, id: 'editor', isActive: false, displayOrder: 0};
    const result = appendReviewedCases([hidden], store);
    assert.equal(result[0], hidden);
    assert.equal(result.length, previous.length + 1);
  }
});
