import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const baseline = read('./fixtures/carousel-card-copy-baseline-20261219.json');
const copy = read('../src/lib/carousel/buyer-card-copy.json');
const normalize = (s) => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
const bySku = new Map(baseline.items.filter((entry) => entry.sku || entry.reviewedSku).map((entry) => [entry.sku || entry.reviewedSku, entry]));

test('baseline preserves overlapping counts and one distinct active product per present SKU', () => {
  assert.equal(baseline.items.length, baseline.active);
  assert.equal(bySku.size, baseline.items.filter((entry) => entry.sku || entry.reviewedSku).length);
  for (const [issue, count] of Object.entries(baseline.counts)) {
    assert.equal(baseline.items.filter((entry) => entry.issues.includes(issue)).length, count, issue);
  }
  assert.ok(Object.keys(copy).length >= 12, 'the reviewed data must not be empty or a partial fixture');
});
test('every short description has an exact active SKU, original Hebrew copy and a source URL', () => {
  for (const [sku, { text, sources }] of Object.entries(copy)) {
    const entry = bySku.get(sku);
    assert.ok(entry?.model, sku);
    assert.ok(Array.from(text).length >= 90 && Array.from(text).length <= 170, sku);
    assert.equal(text, text.trim(), sku);
    assert.match(text, /[א-ת]/u, sku);
    assert.doesNotMatch(text, /איכות מוכרת|בגובה|מלאי|המחיר|מחיר עדכני|₪|מאושר[ת]? לטיסה|סופרלטיב/u, sku);
    assert.notEqual(normalize(text), normalize(entry.title), sku);
    assert.ok(Array.isArray(sources) && sources.length > 0, sku);
    assert.ok(sources.every((value) => new URL(value).protocol === 'https:'), sku);
    const storeSource = sources.map((value) => new URL(value)).find((url) =>
      url.hostname === 'www.toptik.co.il' &&
      decodeURIComponent(url.pathname) === '/products/' + entry.handle &&
      url.searchParams.get('variant') === String(entry.variant));
    assert.ok(storeSource || sources.some((value) => new URL(value).hostname !== 'www.toptik.co.il'), sku);
  }
});
test('different models do not share identical text even after punctuation normalization', () => {
  const used = new Map();
  for (const [sku, { text }] of Object.entries(copy)) {
    const model = bySku.get(sku).model;
    const key = normalize(text);
    if (used.has(key)) assert.equal(used.get(key), model, sku);
    else used.set(key, model);
  }
});
