import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import test from "node:test";

const source = await readFile(new URL("../src/lib/editorial/related-articles.ts", import.meta.url), "utf8");
const { buildRelatedIndex } = await import(
  `data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString("base64")}`
);

const build = (articles, reviewed = {}) => buildRelatedIndex(articles, {
  words: (article) => new Set(article.words ?? []),
  reviewed,
});

test("every article receives a link, including late ones in a large category", () => {
  const articles = Array.from({ length: 40 }, (_, i) => ({ slug: `a${i}`, category: "same" }));
  const related = build(articles);
  const linked = new Set(articles.flatMap(({ slug }) => related(slug).map((x) => x.slug)));
  assert.equal(linked.size, articles.length);
  for (const { slug } of articles) {
    const slugs = related(slug).map((x) => x.slug);
    assert.ok(!slugs.includes(slug));
    assert.equal(new Set(slugs).size, slugs.length);
  }
});

test("a close product match wins over an article that merely needs a link", () => {
  const articles = [
    { slug: "intuo", category: "a", words: ["intuo"] },
    { slug: "other", category: "a" },
    { slug: "third", category: "a" },
    { slug: "fourth", category: "a" },
    { slug: "intuo-sizes", category: "b", words: ["intuo"] },
  ];
  assert.equal(build(articles)("intuo")[0].slug, "intuo-sizes");
});

test("reviewed links stay first and an orphan joins its closest match", () => {
  const articles = [
    { slug: "a", category: "x" }, { slug: "b", category: "x" }, { slug: "c", category: "x" },
    { slug: "d", category: "x" }, { slug: "lone", category: "z", words: ["knirps"] },
    { slug: "rain", category: "x", words: ["knirps"] },
  ];
  const related = build(articles, { a: ["d"] });
  assert.equal(related("a")[0].slug, "d");
  assert.ok(related("rain").some((x) => x.slug === "lone"));
});
