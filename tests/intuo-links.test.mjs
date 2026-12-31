import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

test('Intuo purchase links require the exact published product, including in video cards', async () => {
  const source = readFileSync('src/lib/editorial/IntuoLink.tsx', 'utf8');
  const js = ts.transpile(source, { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 });
  const api = {};
  let result;
  Function('require', 'exports', js)(() => ({ resolveArticleProduct: async () => result }), api);
  for (const [handle,id] of [['samsonite-intuo-55-black-kl909001','9382883393786'],
    ['samsonite-intuo-55-easy-access-black-kl909005','9382883688698']]) {
    const href = 'https://www.toptik.co.il/products/' + handle;
    const product = {handle,id};
    for (result of [{product:null}, {product,replaced:true}, {product:{handle,id:'other'}}, {product:{id,handle:'other'}}]) {
      assert.equal(await api.IntuoLink({href,children:'buy'}), null);
      assert.equal(await api.IntuoLink({href,children:'buy',fallback:'info'}), 'info');
    }
    result = {product,replaced:false};
    assert.equal(await api.IntuoLink({href,children:'buy'}), 'buy');
  }
  result = {product:null};
  assert.equal(await api.IntuoLink({href:'https://www.toptik.co.il/products/samsonite-intuo-55-lime-kl974001',children:'lime'}), 'lime');
});
