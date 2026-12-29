import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

test('Salsa card requires the exact public product and never a replacement', async () => {
  const source = readFileSync('src/lib/editorial/knirps-availability.ts', 'utf8');
  const js = ts.transpile(source, { module: ts.ModuleKind.CommonJS });
  const api = {};
  let result;
  const handle = 'knirps-72011502';
  const resolveArticleProduct = async key => {
    assert.equal(key, handle);
    return result;
  };
  Function('require', 'exports', js)(() => ({ resolveArticleProduct }), api);
  const product = { handle, id: '15554285732090' };
  for (result of [{ product: null }, { product, replaced: true },
    { product: { ...product, id: 'other' } }, { product: { ...product, handle: 'other' } }]) {
    assert.equal(await api.isSalsaPublished(), false);
  }
  result = { product, replaced: false };
  assert.equal(await api.isSalsaPublished(), true);
});
