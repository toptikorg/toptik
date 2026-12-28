
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import {compareVisibleStoreGalleryProductHandles} from '../scripts/production-visual-smoke.mjs';
const read = name => readFileSync('src/lib/carousel/' + name + '.ts','utf8');
const moduleUrl = source => 'data:text/javascript;base64,' + Buffer.from(stripTypeScriptTypes(source)).toString('base64');
const brandsUrl=moduleUrl(read('brands'));
const {publicCollectionItems,brandForItem}=await import(brandsUrl);
const classificationUrl=moduleUrl(read('store-classification').replace('import "server-only";','')
  .replace('from "./brands";','from '+JSON.stringify(brandsUrl)+';')
  .replace('import { REVIEWED_SERIES, type GallerySeries } from "./series";','const REVIEWED_SERIES=[];'));
const {completeIndex,classificationIndex,appendNewPublishedStoreProducts,applyStoreClassification,AUTO_GALLERY_ONBOARDING_SINCE}
  = await import(classificationUrl);
const {orderedPublicItems}=await import(moduleUrl(read('ordered-items').replace('from "./brands";','from '+JSON.stringify(brandsUrl)+';')));
const source=read('public-payload');
const body=source.slice(source.indexOf('export async function getPublicCarouselPayload')).replace(/^export /gm,'');
const depsModule=await import(moduleUrl('export function setup(deps){'+
  'const {getCarouselPayload,readStoreClassification,publicCollectionItems,appendNewPublishedStoreProducts,applyStoreClassification}=deps;'+
  'const process={env:{}};const isUnavailableCarouselPayload=p=>p.unavailable;'+
  'const appendReviewedCases=items=>items;const appendSamsoniteItems=items=>items;const appendKnirpsItems=items=>items;const appendLuggageScale=items=>items;const readPublicLuggageScale=async()=>null;'+body+';return getPublicCarouselPayload;}'));
const image = file => 'https://cdn.shopify.com/s/files/1/0622/8082/7130/files/'+file+'.jpg?v=123';
const timestamp = offset => new Date(Date.parse(AUTO_GALLERY_ONBOARDING_SINCE)+offset).toISOString();
const bag = () => ({
  id: 900001, handle:'new-sports-bag-blue-red', vendor:'Toptik.co.il', title:'תיק ספורט חדש', product_type:'תיק נסיעות',
  tags:[], created_at:timestamp(1000), published_at:timestamp(2000), options:[{name:'צבע',position:1}],
  variants:[
    {id:900011,sku:'AUTO-BLUE',title:'כחול',option1:'כחול',featured_image:{id:901,src:image('blue')}},
    {id:900012,sku:'AUTO-RED',title:'אדום',option1:'אדום',featured_image:{id:902,src:image('red')}},
  ],
  images:[{id:901,src:image('blue'),variant_ids:[900011]},{id:902,src:image('red'),variant_ids:[900012]},
    {id:903,src:image('blue-inner'),variant_ids:[900011]},{id:904,src:image('unbound-chart'),variant_ids:[]}],
});
const single = () => ({
  id:900002,handle:'new-wallet-no-sku',vendor:'New Brand',title:'ארנק חדש',product_type:'ארנק',tags:[],
  created_at:timestamp(1000),published_at:timestamp(2000), variants:[{id:900021,sku:'',title:'Default Title'}],
  images:[{id:905,src:image('single'),variant_ids:[]}],
});
function project(products,items=[]) {
  return orderedPublicItems(applyStoreClassification(appendNewPublishedStoreProducts(items,completeIndex(products)),completeIndex(products)));
}

test('a future published product is discovered automatically, all exact variants render and source links match the coverage monitor', async()=>{
  const products=[bag(),single()]; let reads=0;
  const get=depsModule.setup({
    getCarouselPayload:async options=>{assert.equal(options.includeInactive,true);return {items:[],settings:{}};},
    readStoreClassification:async()=>{reads++;return completeIndex(products);},
    appendNewPublishedStoreProducts,applyStoreClassification,publicCollectionItems,
  });
  const full=await get();
  assert.equal(reads,1);
  assert.equal(full.items.length,3);
  assert.equal(orderedPublicItems(full.items).length,3);
  assert.deepEqual(full.visibleProductHandles,['new-sports-bag-blue-red','new-wallet-no-sku']);
  assert.deepEqual(compareVisibleStoreGalleryProductHandles(products.map(p=>'https://www.toptik.co.il/products/'+p.handle),full).missing,[]);
  const [blue,red,wallet]=full.items;
  assert.equal(blue.shopifyLink.variantId,'900011');
  assert.equal(blue.color,'כחול');
  assert.equal(blue.coverImagePath,image('blue'));
  assert.deepEqual(blue.angles.map(a=>a.imagePath),[image('blue'),image('blue-inner')]);
  assert.equal(red.shopifyLink.variantId,'900012');
  assert.equal(red.color,'אדום');
  assert.equal(red.coverImagePath,image('red'));
  assert.equal(wallet.catalogNumber,null);
  assert.equal(wallet.coverImagePath,image('single'));
  assert.equal(brandForItem(wallet).label,'New Brand');
  assert.ok(full.items.every(item=>item.seoTitle && item.seoDescription && !('price' in item) && !('inventory' in item)));
  const thin=await get(undefined,{selectionOnly:true});
  assert.deepEqual(thin.visibleProductHandles,full.visibleProductHandles);
  assert.deepEqual(appendNewPublishedStoreProducts(full.items,completeIndex(products)),full.items);
});

test('new product incomplete data never shows the wrong variant, and cannot bypass incomplete catalog proof',()=>{
  assert.deepEqual(appendNewPublishedStoreProducts([],null),[]);
  assert.deepEqual(appendNewPublishedStoreProducts([],classificationIndex([bag()])),[]);
  const duplicate = bag();
  assert.deepEqual(project([bag(),duplicate]),[]);
  for (const mutate of [
    p=>{p.variants[1].featured_image=p.variants[0].featured_image;},
    p=>{p.images=p.images.filter(x=>x.id!==902);},
    p=>{delete p.variants[1].featured_image;p.images[1].variant_ids=[];},
    p=>{p.variants[1].featured_image={id:902,src:image('blue')};},
    p=>{p.variants[1].featured_image.src='https://evil.example/red.jpg';},
    p=>{p.variants[1].sku=p.variants[0].sku;},
    p=>{p.variants[1].title=p.variants[0].title;},
    p=>{p.images[1].variant_ids=[900011];},
    p=>{p.variants[1].featured_image.src='https://cdn.shopify.com/s/files/1/9999/9999/9999/files/red.jpg';},
  ]) {const p=bag();mutate(p);assert.deepEqual(project([p]),[]);}
  const s=single();s.id=bag().id;
  assert.deepEqual(project([bag(),s]),[],'duplicate native product identity disables onboarding');
  const sp=single();sp.variants[0].sku='auto-blue';
  assert.equal(project([bag(),sp]).length,0,'duplicate SKU across products blocks both');
});

test('existing hidden/withdrawn and curated rows, old re-publication and explicit opt-outs always win',()=>{
  const p=bag(),i=completeIndex([p]);
  const [visible]=appendNewPublishedStoreProducts([],i);
  const original={...visible,id:'old-manual',isActive:false};
  for (const hidden of [
    original,
    {...original,shopifyLink:null,catalogNumber:'AUTO-RED',sourceUrl:null,coverImagePath:'other'},
    {...original,shopifyLink:null,catalogNumber:null,coverImagePath:'other',sourceUrl:'https://toptik.co.il/products/'+p.handle+'?variant=900012'},
    {...original,shopifyLink:null,catalogNumber:null,coverImagePath:image('red'),sourceUrl:null,angles:[]},
    {...visible,id:'curated-editor',title:'Curated title'},
    {...visible,id:'withdrawn',shopifyLink:{...visible.shopifyLink,isPublished:false}},
  ]) {assert.deepEqual(appendNewPublishedStoreProducts([hidden],i),[hidden]);}
  const old=bag();old.created_at=timestamp(-10);
  assert.deepEqual(project([old]),[]);
  const hidden=bag();hidden.tags=['tt-gallery-hidden'];
  assert.deepEqual(project([hidden]),[]);
  const draft=bag();draft.published_at=null;
  assert.deepEqual(project([draft]),[]);
  assert.deepEqual(appendNewPublishedStoreProducts([],completeIndex([single()] )).map(x=>x.shopifyLink.handle),['new-wallet-no-sku']);
  assert.deepEqual(appendNewPublishedStoreProducts([],completeIndex([bag()])).map(x=>x.shopifyLink.handle),[p.handle,p.handle]);
});

test('new automatic rendering is read-only and stays after all curated sources but before hiding',()=>{
  assert.match(source,/const curated = appendLuggageScale\(appendKnirpsItems\(appendSamsoniteItems\(reviewed\), classification\), luggageScale\)/);
  assert.match(source,/appendNewPublishedStoreProducts\(curated, classification\)\.filter\(\(item\) => item\.isActive\)/);
  const admin=read('repository-admin');
  assert.doesNotMatch(admin,/appendNewPublishedStoreProducts|newProductSnapshots/);
  const projection=read('store-classification');
  assert.equal((projection.match(/fetch\(/g)||[]).length,1,'uses one existing catalog pagination request path only');
});


test('the actual sports-bag publication shape supports SKU-less colors without inventing a SKU or different image', () => {
  // The public source was inspected 25 Dec: https://www.toptik.co.il/products.json?limit=1&page=1.
  // Only timestamps are simulated to model a future upload; no live store edit.
  const p={id:15731447038202,handle:'sports-bag-4656-shoe-compartment',vendor:'Toptik.co.il',
    title:'תיק ספורט 4656 עם תא נפרד לנעליים',product_type:'תיק נסיעות',tags:[],options:[{name:'צבע',position:1}],
    created_at:timestamp(1000),published_at:timestamp(2000),variants:[
      {id:69203787415802,sku:null,title:'אפור ושחור',option1:'אפור ושחור',featured_image:{id:55085499613434,src:'https://cdn.shopify.com/s/files/1/0622/8082/7130/files/raw_8b8b3c30-3a2d-4985-b628-38d6195a44e7.jpg?v=1798125949'}},
      {id:69203787448570,sku:null,title:'כחול ושחור',option1:'כחול ושחור',featured_image:{id:55085499646202,src:'https://cdn.shopify.com/s/files/1/0622/8082/7130/files/raw_cc984a5f-efb6-4277-ae75-aa4c6b2b5165.jpg?v=1798125949'}},
    ]};
  p.images=p.variants.map(v=>({...v.featured_image,variant_ids:[v.id]}));
  const result=project([p]);
  assert.deepEqual(result.map(x=>x.shopifyLink.variantId),['69203787415802','69203787448570']);
  assert.deepEqual(result.map(x=>x.color),['אפור ושחור','כחול ושחור']);
  assert.deepEqual(result.map(x=>x.coverImagePath),p.images.map(x=>x.src));
  assert.ok(result.every(c=>c.catalogNumber===null));
  p.images[0].variant_ids.push(p.variants[1].id);
  assert.deepEqual(project([p]),[],'a shared color association is ambiguous even with a second distinct cover');
});


test('live QA regression: automatic card keeps the exact single-variant title, including a non-color dash', () => {
  const product=single();
  product.id=15736309055738;
  product.handle='tt-gallery-qa-20261225';
  product.title='מוצר בדיקה זמני – לא למכירה';
  product.vendor='TopTik QA';
  product.variants=[{id:69271765451002,sku:'TT-QA-GALLERY-20261225',title:'Default Title'}];
  product.images=[{id:1,src:'https://cdn.shopify.com/s/files/1/0622/8082/7130/files/icon.png?v=1798224186',variant_ids:[]}];
  const index=completeIndex([product]);
  const projected=appendNewPublishedStoreProducts([],index);
  assert.equal(projected.length,1);
  const classified=applyStoreClassification(projected,index);
  assert.equal(classified[0].title,product.title);
  assert.equal(classified[0].coverImageAlt,product.title);
  assert.equal(classified[0].shopifyLink.variantId,'69271765451002');
  assert.equal(classified[0].catalogNumber,'TT-QA-GALLERY-20261225');
});
