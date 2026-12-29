import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const { BELLAGIO_LIFESTYLE_PRODUCTS, bellagioLifestyleItems } = await import(
  "data:text/javascript;base64," + Buffer.from(stripTypeScriptTypes(read("src/lib/carousel/bellagio-lifestyle.ts"))).toString("base64")
);
const products = BELLAGIO_LIFESTYLE_PRODUCTS.map(p => ({
  isActive: true, catalogNumber: p.sku,
  shopifyLink: { handle: p.handle, variantId: p.variantId, isPublished: true },
}));
const handles = products.map(p => p.shopifyLink.handle);

test("Bellagio composition uses three exact existing public SKU/variant mappings", () => {
  assert.deepEqual(BELLAGIO_LIFESTYLE_PRODUCTS.map(p => [p.sku,p.handle,p.variantId]), [
    ["BBG38303014", "bbg38303014", "68637345186042"],
    ["BBG38301014", "bbg38301014", "68637345153274"],
    ["BB608370.014", "bb608370014", "68667032633594"],
  ]);
  assert.deepEqual(bellagioLifestyleItems(products, handles).map(p => p.item), products);
});
test("fail closed on absent, hidden, unpublished, duplicate or wrong exact variant", () => {
  for (let i=0;i<products.length;i++) {
    assert.equal(bellagioLifestyleItems(products.filter((_, j) => j !== i), handles), null);
    assert.equal(bellagioLifestyleItems(products, handles.filter((_, j) => j !== i)), null);
    for (const patch of [
      { isActive: false }, { catalogNumber: "wrong" },
      { shopifyLink: { ...products[i].shopifyLink, isPublished: false } },
      { shopifyLink: { ...products[i].shopifyLink, variantId: "999" } },
      { shopifyLink: null },
    ]) assert.equal(bellagioLifestyleItems(products.map((p,j) => j===i ? {...p,...patch} : p), handles), null);
    assert.equal(bellagioLifestyleItems([...products,products[i]], handles), null);
  }
});
test("gallery uses existing public payload and normal exact purchase links; no new product record", () => {
  assert.match(read("src/app/carousel/page.tsx"), /<BellagioLifestyle payload=\{catalog\} \/>/);
  const component=read("src/components/carousel/BellagioLifestyle.tsx");
  assert.match(component, /bellagioLifestyleItems\(payload.items, payload.visibleProductHandles\)/);
  assert.match(component, /purchaseUrlFor\(item.catalogNumber, item.shopifyLink\)/);
  assert.ok(component.includes("המחשת אווירה שנוצרה בבינה מלאכותית"));
  assert.ok(component.includes("כל פריט נמכר בנפרד"));
  assert.match(component, /width=\{1536\} height=\{1024\}/);
  assert.match(component, /loading="lazy"/);
  const png=readFileSync(new URL("../public/images/editorial/brics-bellagio-cream-lifestyle.png",import.meta.url));
  assert.equal(png.readUInt32BE(16),1536);
  assert.equal(png.readUInt32BE(20),1024);
});
