import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";

const file = name => readFileSync(new URL("../src/lib/editorial/" + name, import.meta.url), "utf8");
const stories = JSON.parse(file("knirps-stories.json"));
const site = readFileSync(new URL("../src/lib/seo/site.ts", import.meta.url), "utf8");
const originDeclaration = site.match(/export const STORE_ORIGIN = "[^"]+";/)?.[0];
assert.ok(originDeclaration);
const categories = file("store-categories.ts").replace('import { STORE_ORIGIN } from "@/lib/seo/site";', originDeclaration);
const { getStoreCategoryLinks } = await import("data:text/javascript;base64," + Buffer.from(stripTypeScriptTypes(categories)).toString("base64"));
const umbrellas = [{ title: "כל מטריות Knirps", href: "https://www.toptik.co.il/collections/umbrellas" }];
const article = story => ({ ...story, category: "מדריכי טופ תיק" });

test("all three verified umbrella articles lead to the umbrella collection only", () => {
  assert.equal(stories.length, 3);
  for (const story of stories) {
    assert.deepEqual(getStoreCategoryLinks(article(story)), umbrellas);
    assert.deepEqual(getStoreCategoryLinks(article(story), 0), []);
  }
});

test("other article categories and explicit override remain unaffected", () => {
  const generic = { slug: "unrelated", title: "guide", description: "", category: "guide" };
  assert.deepEqual(getStoreCategoryLinks(generic).map(l => decodeURIComponent(new URL(l.href).pathname)), ["/collections/מזוודות", "/collections/fashion-bags", "/collections/all"]);
  assert.equal(getStoreCategoryLinks({ ...generic, title: "Samsonite" })[0].href, "https://www.toptik.co.il/collections/samsonite");
  const explicit = [{ title: "custom", href: "https://www.toptik.co.il/collections/custom" }];
  assert.deepEqual(getStoreCategoryLinks({ ...article(stories[0]), storeCategoryLinks: explicit }), explicit);
});

test("manual/automatic comparison answers U.200 versus A.200 and keeps exact sources and product links", () => {
  const story = stories.find(s => s.slug === "knirps-manual-or-duomatic");
  const weights = story.sections.find(s => s.heading === "משקל מטריות Knirps ידניות ואוטומטיות");
  assert.equal(weights.paragraphs.length, 5);
  assert.match(weights.paragraphs.join(" "), /U\.200 עם כפתור: 180 גרם, 27 ס״מ סגורה, קוטר 99 ס״מ/);
  const answer = story.sections.find(s => s.heading.includes("A.200 או U.200")).paragraphs.join(" ");
  assert.match(answer, /6 צלעות/);
  assert.match(answer, /8 צלעות/);
  assert.match(answer, /170 גרם/);
  assert.match(answer, /120 קמ״ש/);
  assert.match(answer, /אין בכך הבטחה/);
  for (const url of ["https://knirps.com/952200-u-200-ultra-light-duomatic.html", "https://knirps.com/957200-a-200-medium-duomatic.html"]) assert.ok(story.sourceUrls.includes(url));
  for (const sku of ["22001001", "72011000"]) assert.ok(story.products.some(p => p.url === "https://www.toptik.co.il/products/knirps-" + sku));
});

