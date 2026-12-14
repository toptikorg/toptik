import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

// Protect the topic and intent rather than making an implementation phrase permanent.
const expectedTopics = new Map([
  ["samsonite-intuo-sizes-55-69-81", [/Intuo/, /55/, /69/, /81/]],
  ["samsonite-intuo-55-vs-easy-access", [/Intuo/, /55/, /Easy Access/]],
  ["samsonite-urbify-55-68-78-dimensions", [/Urbify/, /55/, /68/, /78/]],
  ["samsonite-c-lite-75-vs-86", [/C-Lite/, /75/, /86/]],
  ["samsonite-respark-79-recycled-materials", [/Respark/, /79/, /הרחב/]],
  ["brics-taormina-four-sizes-dimensions", [/בריקס/, /Taormina/, /גדלים|מידות/]],
  ["brics-x-collection-soft-trolley-55-vs-77", [/X-Collection/, /55/, /77/]],
  ["mandarina-duck-city-bags-compared", [/מנדרינה/, /גב/, /כתף/, /צד/]],
  ["mandarina-duck-pouches-toiletry-compared", [/מנדרינה/, /נרתיק/, /רחצה/]],
  ["mandarina-duck-suitcase-and-weekender", [/מנדרינה/, /מזוודה/, /תיק/]],
]);

test("base pages use the shared SEO heading without pinning the gallery to a sentence", async () => {
  const journal = await read("src/app/journal/page.tsx");
  const site = await read("src/lib/seo/site.ts");
  const carousel = await read("src/app/carousel/CarouselPageClient.tsx");
  const accessibility = await read("src/app/accessibility/page.tsx");
  const heading = journal.match(/const JOURNAL_TITLE = "([^"]+)"/)?.[1];
  const description = journal.match(/const JOURNAL_DESCRIPTION = "([^"]+)"/)?.[1];
  for (const line of [heading, description]) {
    assert.match(line, /מזווד/);
    assert.match(line, /טרולי/);
    assert.match(line, /תיק/);
    assert.match(line, /בחיר|בוחר|השוו|השווא/);
  }
  assert.doesNotMatch(journal, /מק[״"]ט|השוואה חזותית|TOPTIK · EDITORIAL/);
  assert.match(journal, /<h1>\{JOURNAL_TITLE\}<\/h1>/);
  assert.match(site, /export const CAROUSEL_TITLE = .*CAROUSEL_VISIBLE_HEADING/);
  assert.match(site, /export const CAROUSEL_DESCRIPTION =/);
  assert.match(carousel, /<h1 className="collection-title">\{CAROUSEL_VISIBLE_HEADING\}<\/h1>/);
  assert.match(accessibility, /title: "הצהרת נגישות"/);
});

test("the ten reviewed titles retain their essential shopping topics and the forbidden height phrasing is absent", async () => {
  const gallery = await read("src/lib/editorial/gallery-articles.tsx");
  const mandarina = await read("src/lib/editorial/mandarina-hub-articles.tsx");
  const reviewedCopy = await read("src/lib/carousel/reviewed-copy.json");
  const samsoniteCopy = await read("src/lib/carousel/samsonite-reviewed.json");
  const combined = `${gallery}\n${mandarina}\n${reviewedCopy}\n${samsoniteCopy}`;
  for (const [slug, topics] of expectedTopics) {
    const start = combined.indexOf('slug: "' + slug + '"');
    assert.notEqual(start, -1, slug);
    const title = combined.slice(start).split(/\n\s*slug:/, 1)[0].match(/\btitle: "([^"]+)"/)?.[1];
    for (const topic of topics) assert.match(title, topic, slug);
    assert.doesNotMatch(title, /מק[״"]ט|תצוגת זוויות|תצוגת זווית/);
  }
  assert.doesNotMatch(combined, /בגובה/);
});

test("public leather copy never names the source animal", async () => {
  const sources = await Promise.all([
    read("src/lib/editorial/mandarina-hub-articles.tsx"),
    read("src/lib/editorial/mandarina-image-stories.json"),
    read("src/lib/catalog-source/product-details.ts"),
  ]);
  assert.doesNotMatch(sources.join("\n"), /עור (?:עגל|בקר|פרה|כבש|עז|חזיר|תנין|נחש)|עור נאפה של כבש/);
  assert.match(sources[2], /"calf leather": "עור"/);
});

test("thin articles are redirected permanently and excluded from the active inventory", async () => {
  const config = await read("next.config.ts");
  const articles = await read("src/lib/editorial/gallery-articles.tsx");
  const redirects = [
    ["samsonite-pro-dlx6-17-work-trip", "samsonite-laptop-backpacks-pro-dlx-6-vs-biz2go-vs-guardit"],
    ["mandarina-md20-qmtx5-city-day", "mandarina-duck-md20-vs-md20-leather-vs-md20-lux-bags"],
    ["mandarina-fzt73-light-daily-carry", "mandarina-duck-mellow-leather-vs-revival-vs-daisy-bags"],
    ["brics-x-collection-wheeled-pilot-case-bxl38124", "underseat-and-wheeled-business-bags-urbify-vs-brics-vs-eco-coated"],
  ];
  for (const [from, to] of redirects) {
    assert.ok(config.includes(`["${from}", "${to}"]`));
    assert.ok(articles.includes(`"${from}"`));
  }
  assert.match(config, /permanent: true/);
  assert.match(articles, /!THIN_CONTENT_REDIRECT_SLUGS\.has\(article\.slug\)/);
});

test("journal priority, store subcategories and carousel index dedupe are explicit", async () => {
  const journal = await read("src/app/journal/page.tsx");
  const categories = await read("src/lib/editorial/store-categories.ts");
  const index = await read("src/components/carousel/CarouselStoreIndex.tsx");
  for (const category of ["השוואת דגמים", "השוואת מידות וארגון", "מידות לפי סדרה", "תיקים ליום יום ולעבודה"])
    assert.ok(journal.includes(`["${category}",`));
  for (const handle of ["מזוודות-קשיחות", "מזוודות-רכות", "מזוודות-גדולות", "מזוודות-בינוניות", "תיקי-גב-למחשב"])
    assert.ok(categories.includes(`collection("${handle}"`));
  assert.match(categories, /const FALLBACK:[\s\S]*collection\("מזוודות", "מזוודות"\)/);
  assert.match(index, /seenHrefs\.has\(hrefKey\)/);
  assert.match(index, /seenTitles\.has\(titleKey\)/);
  assert.match(index, /purchaseUrl\.split\("\?"\)\[0\]/);
  assert.match(categories, /collection\("samsonite", "סמסונייט ישראל"\)/);
  assert.match(categories, /collection\("מזוודות-סמסונייט", "מזוודות סמסונייט"\)/);
  assert.match(categories, /collection\("תיקי-סמסונייט", "תיקי סמסונייט"\)/);
  assert.match(index, /STORE_BRANDS\.map/);
});

test("explicit Samsonite comparison links use the clean indexed hubs", async () => {
  const comparisons = await read("src/lib/editorial/comparison-articles.tsx");
  assert.equal((comparisons.match(/link\("מזוודות-סמסונייט", "מזוודות סמסונייט"\)/g) ?? []).length, 3);
  assert.equal((comparisons.match(/link\("תיקי-סמסונייט", "תיקי סמסונייט"\)/g) ?? []).length, 1);
  assert.equal((comparisons.match(/link\("samsonite", "סמסונייט ישראל"\)/g) ?? []).length, 4);
});
