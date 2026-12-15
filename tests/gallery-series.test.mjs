import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
const moduleUrl = s => `data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(s)).toString('base64')}`;
const brands = moduleUrl(readFileSync('src/lib/carousel/brands.ts','utf8'));
const map = JSON.parse(readFileSync('src/lib/carousel/series-reviewed.json','utf8'));
const source = readFileSync('src/lib/carousel/series.ts','utf8')
 .replace('import reviewed from "./series-reviewed.json";', `const reviewed = ${JSON.stringify(map)};`)
 .replace('"./brands"',JSON.stringify(brands));
const seriesModuleUrl = moduleUrl(source);
const {seriesForItem, availableSeries, filterBySeries} = await import(seriesModuleUrl);
const {publicCollectionItems} = await import(brands);
const labels = {'mandarina-duck':'Mandarina Duck',brics:"Bric's",samsonite:'Samsonite','american-tourister':'American Tourister'};
const item = (sku,brand) => ({id:sku,catalogNumber:sku,isActive:true,techSpecs:{specs:[{items:[{label:'מותג',value:labels[brand] ?? 'Unknown brand'}]}]}});
test('every reviewed exact SKU resolves only within its verified brand',()=>{
 for(const [sku,s] of Object.entries(map)){
  assert.deepEqual(seriesForItem(item(sku,s.brand)),s);
  assert.equal(seriesForItem(item(sku,'invalid')),null);
 }
 assert.equal(seriesForItem(item('UNKNOWN','samsonite')),null);
});
test('series intersection never mixes brands or returns unrelated products',()=>{
 const items=Object.entries(map).map(([sku,s])=>item(sku,s.brand));
 for(const s of availableSeries(items)){
  const filtered=filterBySeries(items,s.key);
  assert.ok(filtered.length);
  assert.ok(filtered.every(i=>seriesForItem(i).key===s.key));
 }
 assert.equal(filterBySeries(items,'unknown').length,0);
 assert.equal(filterBySeries(items,'all'),items);
});
test('American Tourister is public only with explicit brand identity and active products',()=>{
 const p=item('AT-EXAMPLE','american-tourister');
 assert.deepEqual(publicCollectionItems([p]),[p]);
 assert.deepEqual(publicCollectionItems([{...p,isActive:false}]),[]);
});
const storeSource=readFileSync('src/lib/carousel/store-classification.ts','utf8')
 .replace('import "server-only";','').replace('"./brands"',JSON.stringify(brands)).replace('"./series"',JSON.stringify(seriesModuleUrl));
const {classificationIndex,applyStoreClassification,completeIndex}=await import(moduleUrl(storeSource));

test('public card follows a unique variant move without changing the reviewed image or hidden rows',()=>{
 const row={...item('TEST123','mandarina-duck'),title:'old',coverImagePath:'approved.jpg',shopifyLink:{handle:'old',variantId:'999',isPublished:true}};
 const product={title:'current',vendor:'Mandarina Duck',handle:'new',tags:[],variants:[{id:999,sku:'TEST123'}],product_type:'תיק כתף'};
 const apply=(rows,products)=>applyStoreClassification(rows,completeIndex(products));
 const [card]=apply([row],[product]);
 assert.equal(card.title,'current');
 assert.equal(card.coverImagePath,row.coverImagePath);
 assert.equal(card.previousStoreHandle,'old');
 assert.equal(card.shopifyLink.handle,'new');
 assert.equal(row.shopifyLink.handle,'old');
 assert.deepEqual(apply([row],[{...product,variants:[{id:998,sku:'TEST123'}]}]),[]);
 assert.deepEqual(apply([row],[{...product,variants:[{id:999,sku:'TEST124'}]}]),[]);
 assert.equal(apply([{...row,isActive:false}],[product])[0].shopifyLink.handle,'old');
 assert.equal(apply([row],[])[0].shopifyLink.handle,'old');
 assert.equal(applyStoreClassification([row],null)[0],row);
});

test('Active Lux shopper requires its exact public Gun Metal variant and preserves editor decisions',()=>{
 const row={...item('P10ZJT06-24U-TU','mandarina-duck'),id:'1e38395c-0c91-4a31-9df8-9645a4f555b2',shopifyLink:null};
 const variant={sku:'P10ZJT0624U',id:68867140845818};
 const product={vendor:'Mandarina Duck',handle:'p10zjt0624u',tags:[],variants:[variant],product_type:'תיק כתף'};
 const link={handle:product.handle,variantId:String(variant.id),isPublished:true};
 const apply=(r,products)=>applyStoreClassification([r],products && classificationIndex(products))[0].shopifyLink;
 assert.deepEqual(apply(row,[product]),link);
 assert.equal(row.shopifyLink,null);
 for(const products of [null,[],[product,product],[{...product,vendor:'Samsonite'}],[{...product,handle:'wrong'}],
    ...['P10SJT0624U','P10ZJT06651','P10ZJT0606A','P10-ZJT06-24U'].map(sku=>[{...product,variants:[{...variant,sku}]}]),
    [{...product,variants:[{...variant,id:variant.id+1}]}]]) assert.equal(apply(row,products),null);
 for(const changes of [{isActive:false},{id:'other'},{catalogNumber:'P10SJT06-24U-TU'},{catalogNumber:'P10ZJT06-651-TU'},
   {catalogNumber:'P10ZJT06-06A-TU'},{shopifyLink:{...link,isPublished:false}},{shopifyLink:{...link,handle:'editor'}}]){
   const edited={...row,...changes};
   assert.deepEqual(apply(edited,[product]),edited.shopifyLink);
 }
});

test('published store identity restores all 16 missing brands before public gallery filtering',()=>{
 const fixture=JSON.parse(readFileSync('tests/fixtures/gallery-brand-recovery-20261126.json','utf8'));
 const before=structuredClone(fixture.items);
 assert.equal(fixture.items.length,16);
 assert.equal(publicCollectionItems(fixture.items).length,0,'reproduces the original display failure');
 const repaired=applyStoreClassification(fixture.items,classificationIndex(fixture.products));
 assert.equal(publicCollectionItems(repaired).length,16);
 for(const item of repaired) assert.deepEqual(item.shopifyLink,before.find(x=>x.id===item.id).shopifyLink);
 assert.deepEqual(fixture.items,before,'public enrichment must not write or mutate gallery source data');
});

test('a future published SKU receives its exact store brand without a manual SKU allowlist',()=>{
 const future={id:'future',catalogNumber:'FUTURE-991',title:'No brand in this title',isActive:true,
   shopifyLink:{handle:'future-bag',variantId:'123456',isPublished:true},techSpecs:{specs:[],colors:[]}};
 const product={vendor:'Mandarina Duck',handle:'future-bag',product_type:'תיק גב',tags:[],variants:[{sku:'FUTURE-991',id:'123456'}]};
 const index=classificationIndex([product]);
 const [repaired]=applyStoreClassification([future],index);
 assert.equal(publicCollectionItems([repaired]).length,1);
 assert.equal(repaired.techSpecs.category,'backpacks');
 assert.equal(publicCollectionItems(applyStoreClassification([future],null)).length,0);
 for(const item of [
   {...future,isActive:false},
   {...future,shopifyLink:{...future.shopifyLink,isPublished:false}},
   {...future,shopifyLink:{...future.shopifyLink,handle:'different'}},
   {...future,shopifyLink:{...future.shopifyLink,variantId:'654321'}},
   {...future,catalogNumber:'FUTURE991'},
   {...future,techSpecs:{specs:[{items:[{label:'מותג',value:'Mandarina Duck'},{label:'Brand',value:'Samsonite'}]}],colors:[]}},
   {...future,techSpecs:{specs:[{items:[{label:'מותג',value:''}]}],colors:[]}},
 ]) assert.equal(applyStoreClassification([item],index)[0],item,'unsafe or conflicting data must remain unchanged');
 assert.equal(applyStoreClassification([future],classificationIndex([product,product]))[0],future,'ambiguous SKU stays blocked');
 const conflicting={...future,techSpecs:{specs:[{items:[{label:'מותג',value:'Samsonite'}]}],colors:[]}};
 assert.equal(applyStoreClassification([conflicting],index)[0],conflicting,'never overwrite an explicit different brand');
 for(const changed of [
   {...product,handle:'wrong-handle'},
   {...product,handle:undefined},
   {...product,handle:'https://untrusted.invalid'},
   {...product,variants:[{sku:'FUTURE-991',id:'not-an-id'}]},
   {...product,vendor:'Unverified vendor'},
 ]) assert.equal(applyStoreClassification([future],classificationIndex([changed]))[0],future);
});

test('three verified MD20 color projections remain public and enter the exact MD20 series without a brand spec',()=>{
 const skus=['P10QMMM1651','P10QMMM1465','P10QMMM109K'];
 const projections=skus.map(sku=>({id:sku,catalogNumber:sku,isActive:true,techSpecs:{specs:[],colors:[]}}));
 const before=structuredClone(projections);
 const product={vendor:'Mandarina Duck',product_type:'פאוץ׳',tags:['tt-series:mandarina-duck-md20'],variants:skus.map(sku=>({sku}))};
 const updated=applyStoreClassification(projections,classificationIndex([product]));
 assert.equal(publicCollectionItems(updated).length,3);
 assert.equal(filterBySeries(updated,'mandarina-duck-md20').length,3);
 for(const projection of projections) assert.equal(seriesForItem(projection)?.key,'mandarina-duck-md20');
 assert.deepEqual(projections,before,'classification must not modify persisted projection data');
 assert.equal(publicCollectionItems([{...projections[0],catalogNumber:'P10QMMM1UNKNOWN'}]).length,0);
 assert.equal(publicCollectionItems([{...projections[0],isActive:false}]).length,0);
 const conflicting={...projections[0],techSpecs:{specs:[{items:[{label:'מותג',value:'Mandarina Duck'},{label:'Brand',value:"Bric's"}]}]}};
 assert.equal(publicCollectionItems([conflicting]).length,0);
});
test('live store classification overrides a reviewed fallback and follows explicit tags',()=>{
 const [sku,s]=Object.entries(map).find(([,s])=>s.brand==='samsonite');
 const product={vendor:'Samsonite',product_type:'תיק גב למחשב',tags:[`tt-series:${s.key}`],variants:[{sku}]};
 const p=item(sku,s.brand);
 const [updated]=applyStoreClassification([p],classificationIndex([product]));
 assert.deepEqual(seriesForItem(updated),s);
 assert.equal(updated.techSpecs.category,'laptop-bags');
 const [cleared]=applyStoreClassification([p],classificationIndex([{...product,tags:[]}]));
 assert.equal(seriesForItem(cleared),null);
 assert.equal(applyStoreClassification([p],null)[0],p);
 assert.equal(applyStoreClassification([p],classificationIndex([product,product]))[0],p);
 assert.equal(applyStoreClassification([p],classificationIndex([{...product,vendor:"Bric's"}]))[0],p);
});

test('verified WEEK-END medium suitcase has a separate series and never enters Mellow Leather',()=>{
 const p=item('P10JLV03651','mandarina-duck');
 assert.equal(seriesForItem(p).key,'mandarina-duck-weekend');
 assert.deepEqual(filterBySeries([p],'mandarina-duck-mellow-leather'),[]);
 assert.deepEqual(filterBySeries([p],'mandarina-duck-weekend'),[p]);
});

test('three SJT03 colors belong to MD Urban, never Mellow Urban, and unknown colors are not inferred',()=>{
 const skus=['P10SJT0306I','P10SJT0318O','P10SJT03651'];
 const expected={key:'mandarina-duck-md-urban',label:'MD URBAN',brand:'mandarina-duck'};
 const items=skus.map(sku=>item(sku,'mandarina-duck'));
 for(const p of items) assert.deepEqual(seriesForItem(p),expected);
 assert.deepEqual(filterBySeries(items,'mandarina-duck-md-urban'),items);
 assert.deepEqual(filterBySeries(items,'mandarina-duck-mellow-urban'),[]);
 assert.equal(seriesForItem(item('P10SJT03UNKNOWN','mandarina-duck')),null);
 assert.equal(seriesForItem(item(skus[0],"brics")),null);
 const index=classificationIndex(skus.map(sku=>({vendor:'Mandarina Duck',product_type:'תיק צד',tags:['tt-series:mandarina-duck-md-urban'],variants:[{sku}]})));
 for(const p of applyStoreClassification(items,index)) assert.deepEqual(seriesForItem(p),expected);
 const unbranded={id:skus[0],catalogNumber:skus[0],isActive:true,techSpecs:{specs:[],colors:[]}};
 assert.equal(seriesForItem(unbranded),null,'series mapping must not invent a gallery brand');
 assert.deepEqual(publicCollectionItems(applyStoreClassification([unbranded],index)),[]);
});
