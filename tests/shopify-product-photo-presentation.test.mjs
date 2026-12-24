import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const snippet=readFileSync("shopify/snippets/tt-product-photo-presentation.liquid","utf8");
const layout=readFileSync("shopify/layout/theme.liquid","utf8");
test("Shopify product images share the product-only display derivative without changing source metadata",()=>{
  assert.match(layout, /render 'tt-product-photo-presentation'/);
  assert.match(snippet,/a\[href\*="\/products\/"\] img/);
  assert.match(snippet,/\.tt-gallery__main img, \.tt-thumb img/);
  assert.match(snippet,/https:\/\/landing\.toptik\.co\.il\/api\/img-trim/);
  assert.match(snippet,/\/s\/files\/1\/0622\/8082\/7130\//);
  assert.match(snippet,/srcset', state.srcset/);
  assert.match(snippet,/probe.decode\(\).then\(paint/);
  assert.match(snippet,/object-fit: contain/);
  assert.match(snippet,/rootMargin:'240px'/);
  assert.match(snippet,/attributeFilter:\['src','srcset','alt'\]/);
  assert.doesNotMatch(snippet,/setAttribute\(['"](?:href|data-zoom|data-full|data-product-id)['"]/);
});
