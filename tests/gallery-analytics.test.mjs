import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import vm from 'node:vm';

const source = readFileSync(new URL('../src/components/GalleryAnalytics.tsx', import.meta.url), 'utf8');
const helpers = stripTypeScriptTypes(source.slice(source.indexOf('const ID'), source.indexOf('export function GalleryAnalytics')));
function harness(host = 'landing.toptik.co.il') {
  const scripts = [];
  const context = vm.createContext({ window: { location: { hostname: host } }, document: { title: 'כותרת עמוד מדויקת', referrer: 'https://www.google.com/search?q=private', createElement: () => ({}), head: { appendChild: s => scripts.push(s) } }, URL, Date });
  vm.runInContext(helpers, context);
  return { context, scripts, run: code => vm.runInContext(code, context) };
}
test('store selections identify the originating guide at event and item level', () => {
  const h = harness();
  h.run("startMeasurement('/journal/example', 'granted')");
  h.context.link = { href: 'https://www.toptik.co.il/products/test?private=1', dataset: {productName:'test'} };
  h.run("trackStoreSelection(link, '/journal/example')");
  const [,name,fields] = Array.from(h.run('window.dataLayer').at(-1));
  assert.equal(name, 'select_item');
  assert.equal(fields.item_list_id, 'journal/example');
  assert.equal(fields.items[0].item_list_id, fields.item_list_id);
  assert.ok(!JSON.stringify(fields).includes('private'));
});
test('only public gallery routes are eligible', () => {
  const h = harness();
  for (const p of ['/', '/carousel', '/journal/example']) assert.equal(h.run(`permitted('${p}')`), true);
  for (const p of ['/admin', '/admin/products', '/login', '/auth/callback', '/api/products', '/settings']) assert.equal(h.run(`permitted('${p}')`), false);
  assert.equal(harness('admin.toptik.co.il').run("permitted('/')"), false);
  assert.equal(harness('preview.vercel.app').run("permitted('/')"), false);
});
test('tag initializes once, pageviews are explicit and advertising stays denied', () => {
  const h = harness();
  h.run("startMeasurement('/', 'denied'); startMeasurement('/journal', 'granted');");
  assert.equal(h.scripts.length, 1);
  assert.equal(h.scripts[0].async, true);
  const events = h.run('window.dataLayer').map(a => Array.from(a));
  assert.equal(events.find(e => e[0] === 'config')[2].send_page_view, false);
  assert.equal(events.find(e => e[0] === 'config')[2].cookie_domain, 'toptik.co.il');
  assert.equal(events.find(e => e[0] === 'config')[1], 'G-PEB07Y1DRC');
  for (const event of events.filter(e => e[0] === 'event')) {
    assert.equal(event[2].send_to, 'G-PEB07Y1DRC');
  }
  assert.equal(events[0][2].analytics_storage, 'denied');
  assert.equal(events[0][2].ad_storage, 'denied');
  assert.equal(events.filter(e => e[0] === 'consent' && e[1] === 'update').at(-1)[2].analytics_storage, 'granted');
  assert.equal(events.filter(e => e[0] === 'event').length, 2);
  assert.equal(events.at(-1)[2].page_referrer, 'https://www.google.com');
  assert.equal(events.at(-1)[2].page_location, 'https://landing.toptik.co.il/journal');
  assert.equal(events.at(-1)[2].page_title, 'כותרת עמוד מדויקת');
});
test('store product clicks are recorded without query strings or variant identifiers', () => {
  assert.match(source, /"event", "select_item"/);
  assert.match(source, /url\.hostname !== "www\.toptik\.co\.il"/);
  assert.match(source, /link_url: `https:\/\/www\.toptik\.co\.il\$\{url\.pathname\}`/);
  assert.match(source, /item_list_name: path\.startsWith\("\/journal"\)/);
  assert.match(source, /document\.addEventListener\("click", onStoreClick, true\)/);
  assert.match(source, /document\.removeEventListener\("click", onStoreClick, true\)/);
});
test('video purchase clicks add a bounded video id to the existing select_item event', () => {
  const h = harness();
  h.run("startMeasurement('/videos', 'granted')");
  h.context.link = { href: 'https://www.toptik.co.il/products/km209008?utm_test=ignored', dataset: { videoId: 'samsonite-pro-dlx-6', productName: 'תיק מחשב' }, getAttribute: () => null };
  h.run("trackStoreSelection(link, '/videos')");
  const events = h.run('window.dataLayer').map(a => Array.from(a)).filter(e => e[0] === 'event' && e[1] === 'select_item');
  assert.equal(events.length, 1);
  assert.equal(events[0][2].send_to, 'G-PEB07Y1DRC');
  assert.equal(events[0][2].video_id, 'samsonite-pro-dlx-6');
  assert.equal(events[0][2].link_url, 'https://www.toptik.co.il/products/km209008');
  h.context.link.dataset.videoId = 'not valid@example.com';
  h.run("trackStoreSelection(link, '/videos')");
  const last = Array.from(h.run('window.dataLayer').at(-1));
  assert.equal(Object.hasOwn(last[2], 'video_id'), false);
});
test('consent mode defaults to cookieless measurement and keeps advertising denied', () => {
  assert.match(source, /startMeasurement\(path, choice === "granted" \? "granted" : "denied"\)/);
  assert.match(source, /analytics_storage: "denied"/);
  assert.doesNotMatch(source, /\["ga-disable-G-LHWB69CV2M"\] = true/);
  assert.match(source, /ללא עוגיות מדידה/);
  assert.match(source, /העדפות מדידה/);
  assert.match(source, /domain=toptik\.co\.il/);
});

function navigation(path, measure = true) {
  const h = harness(measure ? 'landing.toptik.co.il' : 'preview.vercel.app');
  h.context.URLSearchParams = URLSearchParams;
  const listeners = new Map(), timers = [], events = [];
  h.context.window.setTimeout = fn => timers.push(fn);
  h.context.window.location.origin = 'https://landing.toptik.co.il';
  h.context.window.gtag = (...args) => events.push(args);
  h.context.document.addEventListener = (name, fn) => listeners.set(name, fn);
  h.context.document.removeEventListener = (name, fn) => {
    assert.equal(listeners.get(name), fn);
    listeners.delete(name);
  };
  h.context.Element = class {
    constructor(href, download) { this.href = href; this.download = download; this.dataset = {}; }
    closest() { return this; }
    getAttribute(name) { return name === 'href' ? this.href : null; }
    hasAttribute(name) { return name === 'download' && this.download; }
    setAttribute(name, value) { this[name] = value; }
  };
  const dispose = h.run('observeNavigation(' + JSON.stringify(path) + ', ' + measure + ')');
  return {
    events, listeners, dispose,
    activate(href, options = {}) {
      const target = new h.context.Element(href, options.download);
      const event = { type: 'click', target, button: 0, ...options };
      listeners.get(event.type)(event);
      return target;
    },
    restore() { timers.splice(0).forEach(fn => fn()); },
  };
}

test('native navigation carries only the public source to the existing shop page_view', () => {
  const base = 'https://www.toptik.co.il/products/cream?variant=723&utm_source=a%20b&discount=one%2Btwo';
  for (const [path, marker] of [['/carousel','carousel'], ['/journal','journal'], ['/journal/guide-55','journal&tt_article=guide-55']]) {
    const n = navigation(path);
    for (const opts of [{}, {ctrlKey:true}, {metaKey:true}, {type:'auxclick',button:1}]) {
      const link = n.activate(base + '#details', opts);
      assert.equal(link.href, base + '&tt_from=' + marker + '#details');
      n.restore();
      assert.equal(link.href, base + '#details');
    }
    assert.equal(n.events.length, 4);
    for (const [,name,params] of n.events) {
      assert.equal(name,'select_item');
      assert.equal(params.source_path,path);
      assert.equal(params.link_url,'https://www.toptik.co.il/products/cream');
    }
    n.dispose();
    assert.equal(n.listeners.size,0);
  }
});

test('store entry points, stale markers and reuse do not corrupt navigation or generate product clicks', () => {
  const n = navigation('/journal/test');
  for (const route of ['/', '/collections/%D7%90', '/blogs/travel/guide', '/pages/store']) {
    const base = 'https://www.toptik.co.il' + route;
    const link = n.activate(base + '?tt_from=carousel&tt_article=old&tt_from=journal');
    assert.equal(link.href, base + '?tt_from=journal&tt_article=test');
    link.href = 'https://www.toptik.co.il/products/new';
    n.restore();
    assert.equal(link.href,'https://www.toptik.co.il/products/new');
  }
  assert.equal(n.events.length,0);
});

test('keep private paths, arbitrary origins, downloads and non-navigation buttons unmarked', () => {
  const n = navigation('/carousel'), product = 'https://www.toptik.co.il/products/ok';
  for (const url of ['mailto:a@example.test','https://www.toptik.co.il.example.com/products/ok',
    'https://name@www.toptik.co.il/products/ok','https://www.toptik.co.il:9443/products/ok',
    'https://www.toptik.co.il/cart','https://www.toptik.co.il/account','https://www.toptik.co.il/checkout',
    'https://www.toptik.co.il/search?q=personal','https://landing.toptik.co.il/carousel','not a URL']) {
    assert.equal(n.activate(url).href,url);
  }
  for (const opts of [{download:true},{defaultPrevented:true},{type:'auxclick',button:2}]) {
    assert.equal(n.activate(product,opts).href,product);
  }
  assert.equal(n.events.length,0);
  for (const path of ['/videos','/admin','/journal/guide?email=user','/journal/private/route','/journal/test%40x']) {
    assert.equal(navigation(path,false).activate(product).href,product);
  }
  const preview = navigation('/carousel',false);
  assert.equal(preview.activate(product).href,product + '?tt_from=preview_carousel');
  assert.equal(preview.events.length,0);
  n.activate('https://landing.toptik.co.il/journal/guide');
  assert.equal(n.events.length,1);
  assert.equal(n.events[0][1],'select_content');
});
