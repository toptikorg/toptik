import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => JSON.parse(readFileSync(new URL('../'+path,import.meta.url),'utf8'));
test('the active black T.200 has one exact purchase destination and two reviewed source images',()=>{
  const matches=read('src/lib/editorial/knirps-products.json').filter(p=>p.sku==='9532011000');
  assert.equal(matches.length,1);
  assert.equal(matches[0].purchaseUrl,'https://www.toptik.co.il/products/knirps-9532011000');
  assert.equal(matches[0].images.length,2);
  for(const image of matches[0].images){
    const bytes=readFileSync(new URL('../public'+image.src,import.meta.url));
    assert(bytes.length>200000,'keep authentic full-resolution originals');
  }
});
test('the existing daily-bag guide compares closed length with open coverage and cites each exact SKU',()=>{
  const guide=read('src/lib/editorial/knirps-stories.json').find(s=>s.slug==='knirps-umbrella-for-daily-bag');
  const copy=guide.sections.flatMap(s=>s.paragraphs).join(' ');
  for(const [sku,length,diameter] of [['00501001','21','90'],['9532011000','28','97'],['74001000','38','126']]){
    const paragraph=guide.sections.flatMap(s=>s.paragraphs).find(p=>p.includes(sku));
    assert(paragraph,`missing exact model comparison ${sku}`);
    assert(paragraph.includes(length)&&paragraph.includes(diameter));
    assert(guide.sourceUrls.includes('https://www.toptik.co.il/products/knirps-'+sku));
    assert(guide.products.some(p=>p.url==='https://www.toptik.co.il/products/knirps-'+sku));
  }
  assert(copy.includes('קוטר'));
  assert.equal(guide.updatedAt,'2026-12-11');
});
