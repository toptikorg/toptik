import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
const load = path => import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(readFileSync('src/lib/carousel/'+path+'.ts','utf8'))).toString('base64'));
const { appendReviewedCases } = await load('reviewed-cases');
const { publicCollectionItems, brandForItem } = await load('brands');
test('District and both RIMOWA colours have distinct visible photo and purchase bindings',()=>{
 const cards=appendReviewedCases([]);
 assert.deepEqual(publicCollectionItems(cards),cards);
 assert.deepEqual(cards.map(c=>brandForItem(c).label),['Mandarina Duck','RIMOWA','RIMOWA']);
 assert.deepEqual(cards.map(c=>c.catalogNumber),['P10KPT01465',null,null]);
 assert.deepEqual(cards.map(c=>c.shopifyLink.variantId),['42361680920826','68681439478010','68681676226810']);
 assert.deepEqual(cards.map(c=>c.angles.length),[3,4,3]);
 for(const c of cards){
   assert.equal(c.coverImagePath,c.angles[0].imagePath);
   assert.ok(c.angles.every(a=>a.imagePath.startsWith('https://cdn.shopify.com/s/files/1/0622/8082/7130/')));
 }
 assert.deepEqual(appendReviewedCases(cards),cards);
 const hidden=cards.map(c=>({...c,id:'editor'+c.id,isActive:false}));
 assert.deepEqual(appendReviewedCases(hidden),hidden);
});
