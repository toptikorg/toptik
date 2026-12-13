// Local visual QA only. All data and signatures are fictional; no provider calls.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import { createHash, createHmac, timingSafeEqual, randomBytes } from 'node:crypto';
import { chromium } from 'playwright';
import path from 'node:path';
const out=path.resolve(process.argv[2] || 'handoff-preview');await mkdir(out,{recursive:true});
globalThis.__previewCrypto={createHash,createHmac,timingSafeEqual,randomBytes};
async function load(file){const source=(await readFile(new URL('../'+file,import.meta.url),'utf8')).replace(/^import[^;]+;\s*$/gm,'');return import('data:text/javascript;base64,'+Buffer.from('const {createHash,createHmac,timingSafeEqual,randomBytes}=globalThis.__previewCrypto;'+stripTypeScriptTypes(source)).toString('base64'));}
const {handoffRequest,signedHandoffUrl}=await load('src/lib/orders/handoff.ts');
const {orderEmailHtml}=await load('src/lib/orders/email.ts');
const config={enabled:true,copyApproved:true,testOnly:true,secret:'LOCAL-FICTIONAL-PREVIEW-SECRET-ONLY',shop:'qa.myshopify.com',origin:'https://landing.toptik.co.il'};
const now=Date.now(),url=signedHandoffUrl(config,'123',now);
const order={id:'gid://shopify/Order/123',name:'#TEST123',customerName:'לקוח בדיקה',test:true,paid:true,cancelled:false,refunded:false,hasShipping:true,blocked:false,
  groups:[{locationId:'gid://shopify/Location/1',orders:[{fulfillmentOrderId:'gid://shopify/FulfillmentOrder/1',fulfillmentOrderLineItems:[{id:'gid://shopify/FulfillmentOrderLineItem/1',quantity:1}]}]}],
  createdAt:'2026-11-30T08:00:00Z',financialStatus:'PAID',requiresShipping:true,deliveryType:'SHIPPING',shippingMethod:'דואר ישראל',email:'test@example.invalid',phone:'0000000000',
  shippingAddress:{name:'לקוח בדיקה',address1:'כתובת בדיקה בלבד',city:'עיר בדיקה'},payment:{gateway:'בדיקה בלבד'},paymentTerms:null,
  total:{amount:'100',currencyCode:'ILS'},items:[{title:'מוצר בדיקה בלבד',sku:'TEST-ONLY',quantity:1,unitPrice:{amount:'100',currencyCode:'ILS'},totalPrice:{amount:'100',currencyCode:'ILS'}}]};
const deps={config,now:()=>now,fetchOrder:async()=>order,read:async()=>null,claim:async()=>{throw Error('PREVIEW_NO_WRITES');},save:async()=>{throw Error('PREVIEW_NO_WRITES');},fulfill:async()=>{throw Error('PREVIEW_NO_WRITES');}};
const html=await (await handoffRequest(new Request(url),deps)).text();
await writeFile(path.join(out,'confirmation.html'),html);
await writeFile(path.join(out,'operations-email.html'),orderEmailHtml(order,{type:'IR',number:'TEST-ONLY',createdAt:order.createdAt,amount:100,currency:'ILS'},url));
const browser=await chromium.launch({headless:true,channel:'chrome'});
try{for(const width of [390,1440]){const page=await browser.newPage({viewport:{width,height:1000}});
  for(const name of ['confirmation','operations-email']){await page.setContent(await readFile(path.join(out,name+'.html'),'utf8'));await page.screenshot({path:path.join(out,`${name}-${width}.png`),fullPage:true});
    if(name==='confirmation'){const box=await page.getByRole('button',{name:'כן, מסרתי לדואר'}).boundingBox();if(box.height<76||box.x<0||box.x+box.width>width)throw Error('BAD_BUTTON_LAYOUT');}}
  await page.close();}
}finally{await browser.close();}
console.log(out);
