import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const intro = readFileSync(new URL('../shopify/snippets/tt-collection-intro.liquid', import.meta.url), 'utf8');
const section = readFileSync(new URL('../shopify/sections/toptik-collection.liquid', import.meta.url), 'utf8');
test('nine previously missing published collection intros are included before the products', () => {
  for (const h of ['samsonite-guardit-3-0','samsonite-mysight','all-bags','wallets-and-accessories','mandarina-duck-md-urban','side-bags','umbrellas','mandarina-duck-hunter-moire','mandarina-duck-revival-moire']) {
    assert.ok(intro.includes("when '" + h + "'"), h);
  }
  assert.match(section, /<h1>{{ tt_collection_heading }}<\/h1>.*render 'tt-collection-intro'/);
});
test('existing side-bags page targets both searches without changing the handle', () => {
  assert.ok(section.indexOf("collection.handle == 'side-bags'") > section.indexOf('assign tt_collection_heading = collection.title'));
  assert.match(section, /collection.handle == 'side-bags' and current_tags == blank[\s\S]{0,100}תיק צד לגבר ותיק צד לנשים/u);
  assert.ok(intro.includes('תיק צד לגבר או תיק צד לנשים'));
  assert.ok(!intro.includes("when 'תיק-צד-לגבר'"));
  assert.ok(!intro.includes("when 'תיק-צד-נשים'"));
});
