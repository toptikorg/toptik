import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Liquid } from 'liquidjs';
const snippet = await readFile('shopify/snippets/tt-seo-page-one-faq.liquid','utf8');
const section = await readFile('shopify/sections/article-template.liquid','utf8');
const manifest = JSON.parse(await readFile('docs/seo-page-one-20261224.json','utf8'));
const engine = new Liquid();
test('article FAQ render passes stable Shopify article ID rather than a blog-qualified handle',()=> {
  assert.match(section,/\{% render 'tt-seo-page-one-faq', article_id: article\.id %\}/);
});
for (const item of manifest.articles.filter(x=>x.faq)) {
  test('FAQ matches visible article for '+item.handle,async()=>{
    const id = item.id.split('/').at(-1);
    for (const value of [id, Number(id)]) {
      const rendered = await engine.parseAndRender(snippet,{article_id:value});
      const match = rendered.match(/<script[^>]*>([\s\S]*?)<\/script>/);
      assert.ok(match,'one FAQ script');
      assert.deepEqual(JSON.parse(match[1]),item.faq);
      for (const q of item.faq.mainEntity) {
        assert.ok(item.body.includes(q.name));
        assert.ok(item.body.includes(q.acceptedAnswer.text));
      }
    }
  });
}
test('unrelated article never emits page-one FAQ',async()=>{
  assert.equal((await engine.parseAndRender(snippet,{article_id:'634993803514'})).trim(),'');
});
