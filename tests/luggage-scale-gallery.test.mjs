import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
const read = path => readFileSync(path, 'utf8');
const load = source => import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString('base64')}`);
const { appendLuggageScale, SCALE_HANDLE } = await load(read('src/lib/carousel/luggage-scale.ts'));
const { publicCollectionItems } = await load(read('src/lib/carousel/brands.ts'));
const fixture = () => ({ id: 15633876484346, handle: SCALE_HANDLE, vendor: 'Toptik.co.il',
  title: 'משקל דיגיטלי למזוודות עד 40 ק״ג', variants: [{ id: 68652510281978 }],
  images: [{ src: 'https://cdn.shopify.com/s/files/1/0622/8082/7130/files/luggage-scale.png?v=1796570401' }] });

test('the exact SKU-less scale reaches the public gallery without copying price or stock', () => {
  const items = appendLuggageScale([], fixture());
  assert.equal(publicCollectionItems(items).length, 1);
  assert.equal(items[0].catalogNumber, null);
  assert.equal(items[0].shopifyLink.variantId, '68652510281978');
  assert.equal(items[0].shopifyLink.handle, SCALE_HANDLE);
  assert.equal(Object.hasOwn(items[0], 'price'), false);
  assert.equal(Object.hasOwn(items[0], 'available'), false);
  assert.match(items[0].description, /מעל 500/);
});
test('failed reads, changed identities and unreviewed media add nothing', () => {
  for (const invalid of [null, {}, {...fixture(), id: 1}, {...fixture(), handle:'other'},
    {...fixture(), vendor:'other'}, {...fixture(), variants:[]},
    {...fixture(), variants:[{id:1}]}, {...fixture(), images:[]},
    {...fixture(), images:{}}, {...fixture(), title:123}, {...fixture(), variants:[null]}]) {
    assert.deepEqual(appendLuggageScale([], invalid), []);
  }
});
test('existing, hidden and duplicate variant records win without mutation', () => {
  const item = Object.freeze({...appendLuggageScale([], fixture())[0], isActive:false});
  const existing = Object.freeze([item]);
  assert.deepEqual(appendLuggageScale(existing, fixture()), [item]);
  assert.equal(appendLuggageScale([{...item,id:'hidden-editor',shopifyLink:null,sourceUrl:null}], fixture()).length, 1);
  assert.deepEqual(appendLuggageScale([{...item,id:'editor',shopifyLink:{...item.shopifyLink,handle:'renamed'}}], fixture()).length, 1);
});
test('all public surfaces receive the supplement before active and publication filtering', () => {
  const source = read('src/lib/carousel/public-payload.ts');
  assert.match(source, /timed\("luggageScale", readPublicLuggageScale\(\)\)/);
  assert.match(source, /const curated = appendLuggageScale\([^\n]+luggageScale\)/);
  assert.match(source, /appendNewPublishedStoreProducts\(curated, classification\)\.filter\(\(item\) => item\.isActive\)/);
});
