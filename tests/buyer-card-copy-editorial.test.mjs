import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const copy = read('../src/lib/carousel/buyer-card-copy.json');
const baseline = read('./fixtures/carousel-card-copy-baseline-20261219.json');
const evidence = read('./fixtures/buyer-card-source-evidence-20261219.json');
const skuRows = new Map(baseline.items.filter(x => x.sku || x.reviewedSku).map(x => [x.sku || x.reviewedSku, x]));
const norm = s => String(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const first = s => s.split(/[.!?](?=\s|$)/u)[0].trim();
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const forbidden = /חפצים\s+אישיים|פריטים\s+אישיים|ציוד\s+אישי|ליום\s+מחוץ\s+לבית|נוח\s+לשמור\s+בהישג\s+יד/u;

function withoutColor(s, sku) {
  const color = evidence[sku]?.color;
  return norm(color ? s.replace(new RegExp(`(?:\\s*(?:בצבע|בגוון|בהדפס)\\s+)?${escape(color)}(?![\\p{L}\\p{N}])`, 'giu'), ' ') : s);
}

function assertOpeningDiversity(entries) {
  const byOpening = new Map();
  for (const [sku, { text }] of entries) {
    const opening = withoutColor(first(text), sku);
    const models = byOpening.get(opening) || new Set();
    models.add(evidence[sku]?.model ?? skuRows.get(sku).model);
    byOpening.set(opening, models);
    assert.ok(models.size <= 3, `${opening}: ${[...models].join(', ')}`);
  }
}
test('one color-independent opening cannot be shared by more than three models', () => {
  assertOpeningDiversity(Object.entries(copy));
  const four = [...new Map([...skuRows].filter(([sku]) => copy[sku]).map(([sku,row]) => [row.model,sku])).values()].slice(0,4);
  assert.throws(() => assertOpeningDiversity(four.map(s => [s,{text:'פתיח זהה לארבעה דגמים.'}])));
});

const kinds = [
  [/ביוטי\s*קייס/i, /ביוטי\s*קייס/i, /^(?:נרתיק|תיק רחצה)/u],
  [/תיק\s*3\s*דרכים/u, /תיק|נשיאה/u, /טרולי|(?:עם|על)\s+(?:(?:ארבעה|שני)\s+)?גלגלים/u],
  [/תיק(?:י)?\s+(?:מותן|חגורה)|פאוץ/u, /תיק\s+(?:מותן|חגורה)|פאוץ/u, /^(?:תיק צד|תיק גב|תיק כתף)/u],
  [/חצי[\s־-]+ירח/u, /חצי[\s־-]+ירח/u, /^(?:תיק גב|תיק יד)/u],
  [/תיק כתף וגב/u, /תיק כתף וגב|תיק גב.*על הכתף/u, /^(?:טרולי|ארנק)/u],
  [/תיק כתף/u, /תיק כתף|נשיאה על הכתף|תיק לכתף|מהכתף לגב/u, /^(?:תיק גב|תיק צד|תיק יד)/u],
  [/תיק גב/u, /תיק (?:ה)?גב|תרמיל/u, /^(?:טרולי|תיק צד|ארנק)/u],
  [/^טרולי\/תרמיל/u, /טרולי[\/־-]?תרמיל|גרירה.+גב/u, /^מזוודה גדולה/u],
  [/^מזוודה(?:\s+(?!טרולי)|$)/u, /מזווד[הת]/u, /^(?:טרולי|תיק גב|נרתיק)/u],
  [/^(?:מזוודת\s+)?טרולי/u, /טרולי/u, /^(?:תיק גב|תיק רחצה|נרתיק)/u],
  [/מטריי?[הת]/u, /מטריי?[הת]/u, /^(?:טרולי|ארנק|מזוודה)/u],
];
function assertEditorial(sku, text, title) {
  assert.doesNotMatch(text, forbidden, sku);
  assert.doesNotMatch(text, /מק[״"'׳]?ט/u, sku);
  assert.ok(!new RegExp(`(?:^|[^A-Za-z0-9])${escape(sku)}(?:$|[^A-Za-z0-9])`, 'i').test(text), sku);
  const expected = kinds.find(([pattern]) => pattern.test(title));
  if (expected) {
    assert.match(text, expected[1], sku + ': ' + title);
    assert.doesNotMatch(first(text), expected[2], sku + ': ' + title);
  }
}
test('descriptions avoid generic wording, SKU repetition and conflict with product type', () => {
  const errors=[];
  for (const [sku,r] of Object.entries(copy)) try { assertEditorial(sku,r.text,skuRows.get(sku).title); } catch(e) { errors.push(e.message); }
  assert.deepEqual(errors,[]);
  assert.throws(() => assertEditorial('KO709011','טרולי עם גלגלים.','תיק 3 דרכים מתחת למושב'));
  assert.throws(() => assertEditorial('22001001','מטרייה 22001001.','מטרייה'));
  assert.throws(() => assertEditorial('SAMPLE','תיק לציוד אישי.','תיק'));
});

const n = '(\\d+(?:[.,]\\d+)?)';
const times = '\\s*[xX×✕]\\s*';
const cm = '(?:ס[״"׳\']?מ|cm)';
const inch = '(?:אינ(?:ץ[׳\']?|טש)|inches|inch|in(?=\\W|$))';
const kg = '(?:ק[״"׳\']?ג|kg|קילוגרם)';
const gram = '(?:גרם|g(?=\\W|$))';
const liters = '(?:ליטר(?:ים)?|L(?=\\W|$)|lit(?:ers?|res?))';
const number = s => Number(String(s).replace(',','.'));
function numericClaims(s) {
  const claims = [];
  let cleaned = s.normalize('NFKC').replaceAll('\u00a0',' ').replace(/(?<=\d)\s*[־–-]\s*(?=\d)/gu,'–');
  const combo = new RegExp(n+times+n+times+n+'(?:\\s*/\\s*'+n+')?\\s*('+cm+'|'+inch+')', 'giu');
  cleaned = cleaned.replace(combo, (quote,a,b,c,extra,unit) => {
    const imperial = new RegExp(`^${inch}$`,'iu').test(unit);
    claims.push({kind:'dimensions', values:[a,b,c].map(x=>number(x)*(imperial?2.54:1)).sort((x,y)=>x-y), quote, imperial});
    if(extra !== undefined)claims.push({kind:'dimensions',values:[a,b,extra].map(x=>number(x)*(imperial?2.54:1)).sort((x,y)=>x-y),quote,imperial});
    return ' '.repeat(quote.length);
  });
  const expr = new RegExp(n+'(?:\\s*(?:/|–)\\s*'+n+')?\\s*('+[cm,inch,kg,gram,liters].join('|')+')','giu');
  for (const m of cleaned.matchAll(expr)) {
    const unit = m[3];
    const match = u => new RegExp(`^${u}$`,'iu').test(unit);
    const kind = match(kg)||match(gram)?'weight':match(cm)?'cm':match(inch)?'inch':'liters';
    for (const x of [m[1],m[2]].filter(Boolean)) claims.push({kind,values:[number(x)*(match(gram)?0.001:1)],quote:m[0]});
  }
  for (const m of cleaned.matchAll(new RegExp(n+'\\s*'+liters+'\\s*\\(\\s*'+n+'\\s+בהרחבה','giu'))) {
    claims.push({kind:'liters',values:[number(m[2])],quote:m[0]});
  }
  return claims;
}
function supported(claim, known) {
  return known.some(k=> {
    if (claim.kind === 'cm' && k.kind === 'dimensions') return k.values.some(x=>Math.abs(x-claim.values[0])<0.000001);
    if (k.kind!==claim.kind||k.values.length!==claim.values.length) return false;
    return claim.values.every((value,i)=>Math.abs(value-k.values[i])<0.000001 ||
       (k.imperial && claim.kind==='dimensions' && /^\d+$/u.test(String(value)) && Math.round(k.values[i])===value));
  });
}
function assertSourcedNumbers(sku,text,sources, proof) {
  assert.ok(proof && Array.isArray(proof.citations), sku);
  const claims = numericClaims(text);
  const known = proof.citations.flatMap(({ url, quote }) => {
    assert.ok(sources.includes(url), `${sku}: excerpt URL must be listed on this exact record`);
    assert.ok(typeof quote==='string' && quote.trim(), sku);
    return numericClaims(quote);
  });
  for(const claim of claims) assert.ok(supported(claim,known), `${sku}: no matching sourced numeric fact ${claim.quote}`);
}
test('every numeric dimension, weight and volume is grounded on a cited source', () => {
  const errors=[];
  for(const [sku,{text,sources}] of Object.entries(copy)) try { assertSourcedNumbers(sku,text,sources,evidence[sku]); } catch(e) { errors.push(e.message); }
  assert.deepEqual(errors,[]);
  assert.throws(()=>assertSourcedNumbers('SAMPLE','משקל 9.8 ק״ג.',['https://toptik.co.il'],{citations:[{url:'https://toptik.co.il',quote:'משקל 0.9 ק״ג'}]}));
  assert.throws(()=>assertSourcedNumbers('SAMPLE','מידות 23×20×6 ס״מ.',['https://toptik.co.il'],{citations:[{url:'https://other.example',quote:'מידות 23×20×6 ס״מ'}]}));
});
