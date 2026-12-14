import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const seo = await import('data:text/javascript;base64,' +
  Buffer.from(stripTypeScriptTypes(read('src/lib/seo/site.ts'))).toString('base64'));
const page = read('src/app/carousel/page.tsx');
const client = read('src/app/carousel/CarouselPageClient.tsx');
const normal = s => s.normalize('NFKC').replace(/[\u0591-\u05bd\u05bf\u05c1-\u05c7\u200b-\u200f\u202a-\u202e\u2066-\u2069]/gu, '')
  .replace(/[\s־‑–—-]+/gu, ' ').trim();
const jargon = /תצוג(?:ת|ה של) (?:ה?מוצרים )?(?:מכמה |ב)?(?:ה)?זוו?י(?:ת|ות)|דפדוף (?:בין )?זוו?י(?:ת|ות)|פתח זוו?י(?:ת|ות) מוצר|נתונים טכנים|מפרטי יצרן|השוואה חזותית|בסינון הנבחר|מק[״"']ט|(?:^|\W)(?:sku|api|carousel|swiper)(?:\W|$)/iu;
const unsupported = /השוואת מחירים|השוו מחירים|מחיר|מלאי|מבצע|הנח[הו]|₪|השוואה אוטומטית|כל הזוויות|לכל דגם יש/;
const intent = /לפי מותג|בחיר|בוחר|לבחור|השוו|השווא|להשוות|מידות|גודל|למטוס|לנסיע|למחשב/;
const product = /מזווד|טרולי|תיק(?:י|ים| גב| צד)/;

function checkSearchText(s) {
  const line = normal(s);
  assert.doesNotMatch(line, jargon, 'Describe the product and shopper decision, not how the system displays it');
  assert.doesNotMatch(line, unsupported, 'Gallery copy must reflect what is available before leaving for the store');
  assert.match(line, product, 'Name the products people are looking for');
  assert.match(line, intent, 'Explain the choice, use case or comparison');
}

test('shopper intent across search, sharing and the visible gallery, without a frozen marketing sentence', () => {
  for (const s of [seo.CAROUSEL_TITLE, seo.CAROUSEL_VISIBLE_HEADING, seo.CAROUSEL_DESCRIPTION]) checkSearchText(s);
  assert.equal(seo.CAROUSEL_TITLE, seo.CAROUSEL_VISIBLE_HEADING + ' | טופ תיק');
  assert.match(seo.CAROUSEL_DESCRIPTION, /חנות/);
  assert.match(seo.CAROUSEL_DESCRIPTION, /רכיש|לקנות|להזמ/);
  assert.equal(page.match(/title: CAROUSEL_TITLE\b/g)?.length, 3);
  assert.equal(page.match(/description: CAROUSEL_DESCRIPTION\b/g)?.length, 3);
  assert.equal((page + client + read('src/app/carousel/loading.tsx')).match(/<h1\b/g)?.length, 1);
  assert.match(client, /<h1[^>]*>\{CAROUSEL_VISIBLE_HEADING\}<\/h1>/);
});

test('gallery instructions and screen reader controls use the same words as the shopper', () => {
  const grid = read('src/components/carousel/CarouselGrid.tsx');
  const modal = read('src/components/carousel/ProductModal.tsx');
  const specs = read('src/components/carousel/TechSpecsModal.tsx');
  const help = client.match(/<p className="carousel-showroom-note"[^>]*>([\s\S]*?)<\/p>/)?.[1];
  assert.ok(help);
  const label = help.match(/״([^״]+)״/)?.[1];
  assert.ok(label && grid.includes('>' + label + '<') && modal.includes('aria-label="' + label + '"'));
  assert.ok(specs.includes('>' + label + '</h2>'));
  for (const opener of [grid, modal]) {
    assert.match(opener, /const label = shopperCardTitle\(item, /);
    assert.match(opener, /onOpenTechSpecs\(\{ \.\.\.item, title: label \}/);
  }
  for (const source of [page,client,grid,modal,specs,read('src/components/carousel/GalleryContentSections.tsx')]) {
    for (const line of source.split('\n').filter(x => /[א-ת]/.test(x))) {
      const copy = line.replace(/(?:className|href|id|aria-labelledby|data-testid|aria-describedby)="[^"]+"/g, ' ');
      assert.doesNotMatch(normal(copy), jargon);
      assert.doesNotMatch(normal(line), /(?:תצוגת|דפדוף|פתח) (?:ה)?זוו?י(?:ת|ות)/);
    }
  }
});

test('reject the October regression and misleading or empty claims even with punctuation changes', () => {
  for (const s of ['קטלוג מזוודות, טרולי ותיקים בתצוגת זוויות: סמסונייט, בריקס ומנדרינה דאק',
    'מזוודות לפי גודל בתצוגת־זווית', 'טרולי למטוס בתצוגת  זוויות', 'תיקי גב להשוואת מחירים',
    'השוואה אוטומטית של מזוודות לפי דגם', 'גלריית מוצרים', 'תיקים ומזוודות']) {
    assert.throws(() => checkSearchText(s), s);
  }
  checkSearchText('איך בוחרים טרולי למטוס לפי מידות?');
});

test('the public journal, film pages and buying guides use editorial language at the source', () => {
  const route = read('src/app/journal/[slug]/page.tsx');
  assert.match(route, /<h1>\{article.title\}<\/h1>/);
  assert.match(route, /headline: article\.title/);
  assert.equal(route.match(/title: article\.title,/g)?.length, 2);
  const buying = read('src/lib/editorial/brics-buying-articles.tsx');
  assert.match(buying, /title: story\.galleryTitle/);
  const stories = JSON.parse(read('src/lib/editorial/brics-buying-stories.json'));
  const titles = new Set();
  for (const {galleryTitle, detailsHeading, description, gallery, family} of stories) {
    assert.match(galleryTitle, /תיק|טרולי|מזווד/);
    assert.ok(!galleryTitle.includes(family) && !titles.has(galleryTitle));
    titles.add(galleryTitle);
    assert.ok(detailsHeading?.trim());
    assert.doesNotMatch([galleryTitle, detailsHeading, description, ...gallery.flat()].join(' '),
      /אין להעתיק|לא פורסם כאן|מק״ט בסיס|אין כאן טענה|התמונות והמק״טים/);
  }
  const files = ['src/lib/video-gallery.ts','src/app/journal/page.tsx', ...readdirSync(new URL('../src/lib/editorial/', import.meta.url))
    .filter(file => /\.(tsx?|json)$/.test(file)).map(file => 'src/lib/editorial/' + file)];
  for (const file of files) {
    const raw = read(file);
    for (const [, copy] of raw.matchAll(/(?:\b(?:title|seoTitle|galleryTitle|standfirst|heading|description|seoDescription|category)"?\s*:\s*"|<h[1-3][^>]*>)([^"<\n]+)/g)) {
      assert.doesNotMatch(normal(copy), /תצוגת זוו?יות|בלי להמציא|מפרט לפי מק״ט|לפי סדרה ומק״ט|לפי מק״ט|השוואה חזותית|התמונות והמק״טים|לא פורסם כאן|טבלת יצרן ממוקדת|אין להעתיק/, file + ' ' + copy);
    }
  }
});

test('card labels distinguish selected colours, preserve official model punctuation and never mutate the source', async () => {
  const { shopperCardTitle } = await import('data:text/javascript;base64,' +
    Buffer.from(stripTypeScriptTypes(read('src/lib/carousel/shopper-card-title.ts'))).toString('base64'));
  const name = 'פאוץ׳ Mandarina Duck MD20 QMMM1';
  for (const [suffix, color] of [['651','שחור'], ['465','פלדה'], ['09K','טאופ']]) {
    const item = Object.freeze({title: name, catalogNumber: 'P10QMMM1' + suffix});
    assert.equal(shopperCardTitle(item), name);
    assert.equal(shopperCardTitle(item, [{isCurrent:false,name:'אחר'}, {isCurrent:true,name:color}]), name + ' בצבע ' + color);
    assert.equal(shopperCardTitle({...item, catalogNumber:'other'}, [{isCurrent:true,name:color}]), name);
  }
  assert.equal(shopperCardTitle({title:'תיק Bric’s X-Collection 3-in-1 – שחור'}),'תיק Bric’s X-Collection 3-in-1, שחור');
  for (const catalogNumber of ['BAH08454006','BAH08454078']) {
    assert.match(shopperCardTitle({title:'מזוודה Bric’s Taormina 82 ס״מ מתרחב – כחול',catalogNumber}), /מתרחבת 82 ס״מ/);
  }
});

test('home presents one shared heading to desktop and mobile readers', () => {
  const desktop = read('src/app/page.tsx');
  const mobile = read('src/app/MobileLayer.tsx');
  assert.match(desktop, /<h1[^>]*>\{heading\}<\/h1>/);
  assert.match(desktop, /<MobileLayer heading=\{heading\}/);
  assert.match(mobile, /className="m-slogan" role="heading" aria-level=\{1\}[^>]*>\{heading\}/);
  assert.doesNotMatch(desktop + mobile + read('src/content/legal-docs.tsx'), /חכמת חדשנית|אודותנו|צ&#39;וטטו/);
});

test('a shared shop destination cannot advertise the colour of its first variant', async () => {
  const { sharedStoreTitle } = await import('data:text/javascript;base64,' +
    Buffer.from(stripTypeScriptTypes(read('src/lib/carousel/shopper-card-title.ts'))).toString('base64'));
  const name = 'פאוץ׳ עור Mandarina Duck Mellow Leather FZT73';
  const black = name + ' בצבע שחור';
  const blue = name + ' בצבע כחול';
  assert.equal(sharedStoreTitle(black, blue), name);
  assert.equal(sharedStoreTitle(blue, black), name);
  assert.equal(sharedStoreTitle(name, blue), name);
  assert.equal(sharedStoreTitle(black, black), black);
  assert.equal(sharedStoreTitle(black, 'דגם אחר בצבע כחול'), black);
  assert.match(read('src/components/carousel/CarouselStoreIndex.tsx'), /sharedStoreTitle\(prior\.title, title\)/);
});
