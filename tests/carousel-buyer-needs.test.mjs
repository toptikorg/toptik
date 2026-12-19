import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import test from "node:test";
import ts from "typescript";

const require = createRequire(import.meta.url);
const root = fileURLToPath(new URL("../", import.meta.url));
const escapeMarkup = (text) => text.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#x27;" })[character]);
const rootRequire = createRequire(resolve(root, "package.json"));
const load = (filename, cache = new Map()) => {
  if (cache.has(filename)) return cache.get(filename).exports;
  const mod = { exports: {} };
  cache.set(filename, mod);
  const compiled = ts.transpileModule(readFileSync(filename, "utf8"), {
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
    fileName: filename,
  }).outputText;
  const scoped = (specifier) => {
    if (!specifier.startsWith(".") && !specifier.startsWith("@/")) return require(specifier);
    const base = specifier.startsWith("@/") ? resolve(root, "src", specifier.slice(2)) : resolve(dirname(filename), specifier);
    return base.endsWith(".json") ? rootRequire(base) : load(base + ".ts", cache);
  };
  new Function("require", "module", "exports", compiled)(scoped, mod, mod.exports);
  return mod.exports;
};
const { CarouselBuyerNeeds } = load(resolve(root, "src/components/carousel/CarouselBuyerNeeds.tsx"));
const needs = rootRequire("./src/lib/carousel/buyer-needs.json");
const copy = rootRequire("./src/lib/carousel/buyer-card-copy.json");
const all = needs.flatMap((group) => group.products);
const payload = { items: all.map(({ sku, handle, variantId }) => ({
  catalogNumber: sku, title: `דגם ${sku}`, isActive: true,
  shopifyLink: { handle, variantId, isPublished: true },
})) };

test("initial server markup contains six named needs, 24 distinct products, exact variants and reviewed copy", () => {
  const markup = renderToStaticMarkup(CarouselBuyerNeeds({ payload }));
  assert.match(markup, /בחרו לפי מה שאתם צריכים/);
  assert.equal(needs.length, 6);
  assert.equal(new Set(all.map(({ handle }) => handle)).size, 24);
  assert.equal(new Set(all.map(({ sku }) => sku)).size, 24);
  assert.equal((markup.match(/data-need-product=/g) ?? []).length, 24);
  assert.doesNotMatch(markup, /<script|hidden=/);
  for (const { products, guide } of needs) {
    assert.equal(products.length, 4);
    assert.ok(markup.includes(`href="${guide}"`));
    for (const { sku, handle, variantId } of products) {
      assert.ok(markup.includes(`/products/${encodeURIComponent(handle)}?variant=${variantId}`), sku);
      assert.ok(markup.includes(escapeMarkup(copy[sku].text)), sku);
    }
  }
});

test("inactive, unlinked, unpublished, or remapped catalog rows cannot appear", () => {
  const items = structuredClone(payload.items);
  items[0].isActive = false;
  items[1].shopifyLink = null;
  items[2].shopifyLink.isPublished = false;
  items[3].shopifyLink.variantId = "999";
  const markup = renderToStaticMarkup(CarouselBuyerNeeds({ payload: { items } }));
  assert.equal((markup.match(/data-need-product=/g) ?? []).length, 20);
  for (const { catalogNumber } of items.slice(0, 4)) assert.ok(!markup.includes(`data-need-product="${catalogNumber}"`));
  assert.equal(renderToStaticMarkup(CarouselBuyerNeeds({ payload: null })), "");
});

test("the guide labels are the article titles and link to the requested guides", () => {
  const markup = renderToStaticMarkup(CarouselBuyerNeeds({ payload }));
  const guides = [
    ["/journal/crescent-phone-fit", "תיק צד קטן לטלפון: איזה גודל צריך באמת?"],
    ["/journal/view-hand", "תיק צד גדול לנשים: מה נכנס ומתי הוא כבד מדי?"],
    ["/journal/samsonite-laptop-backpacks-pro-dlx-6-vs-biz2go-vs-guardit", "תיק גב למחשב Samsonite: השוואת 14.1, 15.6 ו־17.3 אינץ׳"],
    ["/journal/samsonite-carry-on-55-sku-dimensions", "טרולי 55×40×20 ס״מ: אילו דגמי סמסונייט מתאימים למידה?"],
    ["/journal/two-travelers-one-case", "מזוודה גדולה לזוג: 75, 81 או 86 ס״מ?"],
    ["/journal/view-organizer", "תיק רחצה לטיול: איזה גודל וסוג מתאימים לכם?"],
  ];
  for (const [href, title] of guides) {
    const linkText = [...markup.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)]
      .find(([, url]) => url === href)?.[2];
    assert.equal(linkText, escapeMarkup(title), href);
  }
});

test("only the four A4 products show both verified bag and paper dimensions", () => {
  const markup = renderToStaticMarkup(CarouselBuyerNeeds({ payload }));
  const expected = {
    P10FZT7208Q: "30×33×10", P10QMT17A46: "27×36×10",
    P10UKT01A28: "28×38×16", KT009004: "44×30×20",
  };
  const comparisons = [...markup.matchAll(/<li[^>]+data-need-product="([^"]+)"[^>]*>(.*?)<\/li>/g)]
    .filter(([, , row]) => row.includes("data-a4-comparison"));
  assert.equal(comparisons.length, 4);
  assert.deepEqual(Object.fromEntries(comparisons.map(([, sku, row]) => [
    sku, row.match(/מידות חיצוניות: <bdi dir="ltr">([^<]+)<\/bdi>/)?.[1],
  ])), expected);
  for (const [, , row] of comparisons) assert.match(row, /דף A4: <bdi dir="ltr">21×29\.7<\/bdi> ס״מ/);
  assert.match(markup, /data-need-product="P10SJT04651"/);
  assert.doesNotMatch(markup, /data-need-product="(?:P10QMT58651|P10TKTZ427D)"/);
});
