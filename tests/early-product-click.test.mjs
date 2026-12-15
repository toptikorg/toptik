import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import vm from 'node:vm';

const read = file => readFileSync(new URL('../' + file, import.meta.url),'utf8');
const boot = read('src/lib/early-product-click.ts').split('`')[1];
const source = read('src/components/GalleryAnalytics.tsx');
const analytics = stripTypeScriptTypes(source.slice(source.indexOf('const ID'),source.indexOf('export function GalleryAnalytics')));
const script = path => read(path).split(/<script[^>]*>/)[1].split('</script>')[0];
const receive = script('integrations/shopify/snippets/toptik-early-selection.liquid');
const relay = script('public/selection-v1.html');
const landing = 'https://landing.toptik.co.il', shop = 'https://www.toptik.co.il';
const original = shop+'/products/case?variant=987&utm_source=test%20it&code=abc%2Bxyz#detail';
const target = original.replace('#detail','&tt_from=journal&tt_article=view-case#tt-pick-v1#detail');
const context = extras => {
  const map = new Map();
  const handlers = {
    addEventListener(k,f,opts){const list=map.get(k)||[];list.push({f,once:opts?.once});map.set(k,list)},
    removeEventListener(k,f){map.set(k,(map.get(k)||[]).filter(it=>it.f!==f))},
    emit(k,e){for(const {f,once} of [...(map.get(k)||[])]){f(e);if(once)handlers.removeEventListener(k,f)}},
  };
  const c=vm.createContext({URL,URLSearchParams,...handlers,...extras});
  c.window=c; c.document={...handlers, ...extras.document};
  return c;
};
function page(pathname='/journal/view-case',origin=landing) {
  const timers=[];
  class Anchor {
    constructor(href=original){this.href=href;this.dataset={productName:'case'}}
    closest(){return this}
    hasAttribute(k){return k==='download' && this.download}
    getAttribute(k){return this[k]}
    setAttribute(k,v){this[k]=v}
  }
  const c=context({location:{origin,hostname:new URL(origin).hostname,pathname},Element:Anchor,
    setTimeout:f=>timers.push(f),document:{referrer:'',title:'Test',head:{appendChild(){}},createElement:()=>({})}});
  vm.runInContext(boot,c);
  const hydrate=()=>vm.runInContext(analytics+';startMeasurement(location.pathname, "denied");observeNavigation(location.pathname,true);',c);
  const activate=(a,extra={})=>c.emit(extra.type||'click',{button:0,type:'click',target:a,...extra});
  const ready=()=>c.dataLayer.find(x=>x[0]==='get')[3]();
  return {c,hydrate,activate,ready,Anchor,flush:()=>timers.splice(0).forEach(f=>f()),
    picks:()=>Array.from(c.dataLayer||[]).filter(x=>x[1]==='select_item')};
}
test('handoff is exclusive before hydration, while queued, and at transition to ready',()=>{
  const h=page(), a=new h.Anchor();
  h.activate(a);assert.equal(a.href,target);h.flush();assert.equal(a.href,original);
  h.hydrate();
  for(const opts of [{},{ctrlKey:true},{type:'auxclick',button:1}]) {
    h.activate(a,opts);assert.equal(a.href,target);
  }
  assert.equal(h.picks().length,0);
  const mirror=new h.Anchor(a.href);
  h.ready();assert.equal(h.picks().length,0);
  h.activate(a);h.activate(mirror);
  for(const link of [a,mirror])assert.equal(link.href,target.replace('#tt-pick-v1',''));
  assert.equal(h.picks().length,2);
  h.flush();assert.equal(a.href,original);
});
test('public product links only, no private, preview, cancelled or irrelevant activations',()=>{
  for(const path of ['/admin','/journal/a/b','/login','/carousel/x','/journal/test@x','/videos']){
    const h=page(path),a=new h.Anchor();h.activate(a);assert.equal(a.href,original);
  }
  for(const url of [shop+'/cart',shop+'/collections/xxx',shop+'/products/a/more',landing+'/products/case',
    'https://www.toptik.co.il.example.com/products/a','https://name@www.toptik.co.il/products/test']){
    const h=page(),a=new h.Anchor(url);h.activate(a);assert.equal(a.href,url);
  }
  const p=page('/carousel','https://preview.vercel.app'),a=new p.Anchor();p.activate(a);assert.equal(a.href,original);
  const h=page('/carousel'),b=new h.Anchor();
  h.activate(b,{defaultPrevented:true});h.activate(b,{button:2});assert.equal(b.href,original);
  b.download=true;h.activate(b);assert.equal(b.href,original);
  b.download=false;h.activate(b);assert.match(b.href,/tt_from=carousel#tt-pick-v1#detail$/);
  b.href=shop+'/products/other';h.flush();assert.equal(b.href,shop+'/products/other');
});
function product(href=target,type='navigate',referrer=landing+'/'){
  let frame;
  const sent=[];
  const c=context({location:new URL(href),history:{state:{keep:1},replaceState(state,_,url){assert.equal(state.keep,1);c.location=new URL(url)}},
    performance:{getEntriesByType:()=>[{type}]},Shopify:{customerPrivacy:{analyticsProcessingAllowed:()=>true}},
    document:{referrer,querySelector:()=>null,createElement:()=>({style:{},setAttribute(){},addEventListener(_,f){this.loaded=f},
      contentWindow:{postMessage:(msg,to)=>sent.push({msg,to})},remove(){frame=null}}),body:{appendChild:f=>{frame=f}}}});
  c.top=c;
  for(let n=0;n<2;n++)vm.runInContext(receive,c);
  c.emit('DOMContentLoaded');frame?.loaded();
  return {c,sent,frame};
}
test('product consumes once, preserves anchor and query and rejects reload, preview and foreign sources',()=>{
  const {c,sent}=product();
  assert.equal(c.location.href,target.replace('#tt-pick-v1',''));
  assert.equal(sent.length,1);assert.equal(sent[0].to,landing);
  assert.equal(sent[0].msg.product,'/products/case');assert.equal(sent[0].msg.source,'/journal/view-case');
  assert.doesNotMatch(JSON.stringify(sent),/variant|987|utm_source|code=|detail/);
  for(const args of [[original],[target,'reload'],[target,'back_forward'],[target,'navigate','https://example.org/'],
    [target.replace('tt_from=journal','tt_from=preview_journal')],[target.replace('view-case','bad%40data')],[c.location.href]]){
    assert.equal(product(...args).sent.length,0);
  }
});
test('one isolated selection with the most restrictive consent, only the shop parent can initiate',()=>{
  for (const [choice,allows,expected] of [['granted',true,'granted'],['denied',true,'denied'],['granted',false,'denied'],[null,true,'denied']]){
    const {msg}=product().sent[0],parent={},tags=[];msg.storeAllows=allows;
    const c=context({location:new URL(landing+'/selection-v1.html'),top:parent,parent,localStorage:{getItem:()=>choice},
      document:{head:{appendChild:tag=>tags.push(tag)},createElement:()=>({})}});
    vm.runInContext(relay,c);
    const emit=(origin,data,source=parent)=>c.emit('message',{origin,data,source});
    emit(shop,msg,{});emit(landing,msg);emit(shop,{...msg,product:'/products/x?test=1'});emit(shop,{...msg,source:'/admin'});
    assert.equal(tags.length,0);emit(shop,msg);emit(shop,msg);
    assert.equal(tags.length,1);
    const commands=c.dataLayer;
    assert.equal(commands[0][2].analytics_storage,expected);assert.equal(commands[0][2].ad_storage,'denied');
    assert.equal(commands.find(v=>v[0]==='config')[2].send_page_view,false);
    const events=commands.filter(v=>v[0]==='event');
    assert.equal(events.length,1);assert.equal(events[0][1],'select_item');
    assert.equal(events[0][2].send_to,'G-PEB07Y1DRC');assert.equal(events[0][2].items[0].item_id,'case');
    assert.equal(events[0][2].page_location,landing+'/journal/view-case');
  }
});
