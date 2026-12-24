import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
const source = await readFile(new URL('../src/lib/carousel/card-summary.ts', import.meta.url), 'utf8');
const { productCardSummary, reviewedProductCardSummary } = await import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString('base64')}`);

test('short product copy is unchanged and long specifications stay available to the caller', () => {
  const intro = 'תיק נסיעות קל עם רצועת כתף.';
  const full = `${intro}\n\nמידות: 40 × 25 × 20 ס״מ.\n\nתיאור ארוך נוסף.`;
  assert.equal(productCardSummary(full), intro);
  assert.ok(full.includes('40 × 25 × 20'));
});
test('long single paragraph is bounded at a word boundary without inventing copy', () => {
  const full = 'מזוודה קלה לנסיעה עם כיס קדמי ורצועות אריזה. '.repeat(30);
  const summary = productCardSummary(full);
  assert.ok(Array.from(summary).length <= 181);
  assert.ok(summary.endsWith('…'));
  assert.ok(full.startsWith(summary.slice(0, -1)));
});
test('handles empty and nonbreaking single-word Unicode safely', () => {
  assert.equal(productCardSummary('   '), '');
  const summary = productCardSummary('🧳'.repeat(220));
  assert.equal(Array.from(summary).length, 181);
  assert.ok(!summary.includes('\uFFFD'));
});

test('every screen size starts with the short intro and keeps the full description one click away', async () => {
  const grid = await readFile(new URL('../src/components/carousel/CarouselGrid.tsx', import.meta.url), 'utf8');
  const css = await readFile(new URL('../src/app/globals.css', import.meta.url), 'utf8');
  assert.match(grid, /<p className="catalog-card-description">\{shortDescription\}<\/p>/);
  assert.match(grid, /<summary>לתיאור המלא<\/summary>\s*<div className="catalog-card-description">\{description\}<\/div>/);
  assert.doesNotMatch(`${grid}\n${css}`, /catalog-card-description--desktop|catalog-card-mobile-description/);
});

test('reviewed copy uses an own, exact SKU, and never fabricates a full description', async () => {
  const reviewed = { 'SKU-001': { text: 'נוסח שנבדק לכרטיס' } };
  assert.equal(reviewedProductCardSummary('SKU-001', reviewed), reviewed['SKU-001'].text);
  for (const code of ['sku-001', 'SKU-00', 'constructor', '__proto__', '', null]) {
    assert.equal(reviewedProductCardSummary(code, reviewed), '');
  }
  const grid = await readFile(new URL('../src/components/carousel/CarouselGrid.tsx', import.meta.url), 'utf8');
  assert.match(grid, /reviewedProductCardSummary\(item\.catalogNumber, buyerCardCopy, item\.shopifyLink\) \|\| productCardSummary\(description\)/);
  assert.match(grid, /\{description && <details className="catalog-card-full-description">/);
});

test('only the two verified RIMOWA variants resolve a serial when a gallery SKU is absent', () => {
  const bronze = {handle:'rimowa-aluminum-business-case-bronze', variantId:'68681439478010'};
  const silver = {handle:'rimowa-aluminum-business-case-silver', variantId:'68681676226810'};
  const copy = {'910.07':{text:'ברונזה'}, '900.12.00.0':{text:'כסוף'}};
  assert.equal(reviewedProductCardSummary(null, copy, bronze), 'ברונזה');
  assert.equal(reviewedProductCardSummary(null, copy, silver), 'כסוף');
  assert.equal(reviewedProductCardSummary(null, copy, {...bronze, variantId:silver.variantId}), '');
  assert.equal(reviewedProductCardSummary(null, copy, {handle:bronze.handle}), '');
  assert.equal(reviewedProductCardSummary('UNKNOWN', copy, bronze), '');
});

test('four travel accessories get exact-variant buyer copy without losing the purchase condition', () => {
  const entries = [
    ['travel-money-belt','68226986180858','חגורת כסף'],
    ['luggage-name-tag','68226986475770','תג שם'],
    ['rainbow-luggage-strap','68226986508538','רצועה צבעונית'],
    ['משקל-דיגיטלי-למזוודות-עד-40-ק-ג','68652510281978','משקל דיגיטלי'],
  ];
  for (const [handle, variantId, start] of entries) {
    const text=reviewedProductCardSummary(null, {}, {handle, variantId});
    assert.ok(text.startsWith(start));
    assert.match(text, /500 ₪/u);
    assert.equal(reviewedProductCardSummary(null, {}, {handle, variantId:'wrong'}), '');
  }
});

test('the product modal preserves full copy and uses reviewed copy only when missing', async () => {
  const modal=await readFile(new URL('../src/components/carousel/ProductModal.tsx', import.meta.url), 'utf8');
  assert.match(modal, /descriptionWithoutCatalogNumber\(item.description, item.catalogNumber\)\s*\|\| reviewedProductCardSummary\(item.catalogNumber, buyerCardCopy, item.shopifyLink\)/u);
});
