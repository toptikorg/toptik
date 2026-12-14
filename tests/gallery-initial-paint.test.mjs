import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import Swiper from 'swiper';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const interaction = stripTypeScriptTypes(read('src/lib/carousel/slide-interaction.ts'));
const { syncSlideHeight, scheduleImageHeight } = await import(`data:text/javascript;base64,${Buffer.from(interaction).toString('base64')}`);
const grid = read('src/components/carousel/CarouselGrid.tsx');
const body = read('src/app/carousel/CarouselPageClient.tsx');
const css = read('src/app/globals.css');

test('the grid starts with its actual viewport and keeps the immediate neighbouring pages', () => {
  assert.match(grid, /useState\(\(\) =>\s*typeof window !== "undefined" && window\.matchMedia\("\(max-width: 767px\)"\)\.matches \? 2 : 4/);
  assert.match(grid, /mq\.addEventListener\("change", apply\)/);
  assert.match(grid, /mq\.removeEventListener\("change", apply\)/);
  assert.match(grid, /virtual=\{\{ enabled: true, cache: false, addSlidesBefore: 0, addSlidesAfter: 0 \}\}/);
  assert.match(grid, /slidesPerView=\{1\}/);
  assert.match(body, /isLoading \|\| !firstPageMatches \? \([\s\S]+<CarouselGrid/);
});

test('page paint prioritizes fresh selection and leaves playback and article/video sources intact', () => {
  const page = read('src/app/carousel/page.tsx');
  assert.ok(page.indexOf('__html: firstPagePreload') >= 0 && page.indexOf('__html: firstPagePreload') < page.indexOf('<CarouselPageClient'));
  const films = read('src/lib/editorial/SamsoniteFilms.tsx');
  assert.match(films, /<video controls playsInline preload="none".*!slug && \{ loading: "lazy", width: 1080, height: 1920 \}/);
  assert.doesNotMatch(films, /autoPlay/);
  assert.match(films, /<track default kind="captions"/);
});

test('restored scroll reserves both rows until measured, with no minimum on loaded or empty pages', () => {
  const waiting = '.carousel-loading--pending,\n.carousel-page-body:has(.catalog-carousel .carousel-navrow):not(:has(.swiper[data-catalog-measured]))';
  assert.match(grid, /pages\.length > 0 && <>\s*<div className="carousel-navrow"/);
  assert.match(grid, /onSlidesUpdated=\{\(s\) => syncSlideHeight\(s, "slides"\)\}/);
  assert.match(grid, /onImageReady=[\s\S]+scheduleImageHeight\(swiperInstance\)/);
  assert.ok(css.replace(/\r\n/g, '\n').includes(waiting + ' {\n  min-height: var(--catalog-initial-height);'));
  assert.equal(css.split('min-height: var(--catalog-initial-height)').length, 2);
  assert.match(css, /\.carousel-page \{\s*--catalog-initial-height: 1800px;/);
  assert.match(css, /--catalog-initial-height: clamp\(920px, calc\(1340px - 104vw\), 960px\)/);
  assert.match(css, /--catalog-initial-height: clamp\(1030px, calc\(1550px - 140vw\), 1100px\)/);
  assert.doesNotMatch(css, /\.carousel-page-body\s*\{[^}]*min-height: var\(--catalog-initial-height\)/);
});

test('coalesce ready events within one frame, preserving subsequent frames and replacement instances', t => {
  const queue = [];
  const original = globalThis.requestAnimationFrame;
  globalThis.requestAnimationFrame = cb => queue.push(cb);
  t.after(() => {
    if (original === undefined) delete globalThis.requestAnimationFrame;
    else globalThis.requestAnimationFrame = original;
  });
  const measured = [];
  const make = name => ({
    el: {dataset:{}}, slides: [{dataset:{swiperSlideIndex:'0'}}], activeIndex:0,
    wrapperEl: {style:{height:'0px'}}, updateAutoHeight() { measured.push(name); }
  });
  const first = make('first'), replacement = make('replacement');
  for (let i = 0; i < 8; i++) scheduleImageHeight(first);
  assert.equal(queue.length, 1);
  queue.shift()();
  assert.deepEqual(measured, ['first']);
  assert.equal(first.el.dataset.catalogMeasured, undefined);
  first.wrapperEl.style.height = '710px';
  scheduleImageHeight(first);
  queue.shift()();
  assert.equal(first.el.dataset.catalogMeasured, 'true');
  scheduleImageHeight(first);
  first.destroyed = true;
  scheduleImageHeight(replacement);
  scheduleImageHeight(replacement);
  assert.equal(queue.length, 2);
  for (const callback of queue.splice(0)) callback();
  assert.deepEqual(measured, ['first', 'first', 'replacement']);
});

test('a virtual active slide cannot release the reservation at zero height or wait for its image', () => {
  // Use Swiper's real height writer with only the rendered DOM dimensions stubbed.
  const swiper = {
    el: { dataset: {} }, wrapperEl: { style: {} }, slides: [], activeIndex: 0,
    virtual: {}, params: { virtual: { enabled: true }, slidesPerView: 1 },
    getSlideIndexByData(index) { return this.slides.findIndex(s => s.dataset.swiperSlideIndex === String(index)); },
    updateAutoHeight: Swiper.prototype.updateAutoHeight,
  };
  swiper.updateAutoHeight();
  assert.equal(swiper.wrapperEl.style.height, '0px');
  swiper.slides.push({ dataset: { swiperSlideIndex: '1' }, offsetHeight: 980 });
  syncSlideHeight(swiper, 'slides');
  assert.equal(swiper.el.dataset.catalogMeasured, undefined);
  const first = { dataset: { swiperSlideIndex: '0' }, offsetHeight: 0 };
  swiper.slides.unshift(first);
  syncSlideHeight(swiper, 'slides');
  assert.equal(swiper.el.dataset.catalogMeasured, undefined);
  first.offsetHeight = 713;
  syncSlideHeight(swiper, 'slides');
  assert.equal(swiper.wrapperEl.style.height, '713px');
  assert.equal(swiper.el.dataset.catalogMeasured, 'true');
  // The full catalog arrives, then an image changes the measured content.
  first.offsetHeight = 685;
  syncSlideHeight(swiper, 'slides');
  assert.equal(swiper.wrapperEl.style.height, '713px');
  syncSlideHeight(swiper, 'image');
  assert.equal(swiper.wrapperEl.style.height, '685px');
  // A new filter gets a fresh Swiper, even for a single short card.
  const filtered = { ...swiper, el: { dataset: {} }, slides: [{ ...first, offsetHeight: 312 }] };
  syncSlideHeight(filtered, 'slides');
  assert.equal(filtered.wrapperEl.style.height, '312px');
  syncSlideHeight({ destroyed: true }, 'image');
});

test('stitchable background filters run on bounded tiles and stay out of the full viewport paint', () => {
  assert.doesNotMatch(body, /feTurbulence|feDiffuseLighting/);
  for (const name of ['grain', 'pores']) {
    const asset = 'gallery-' + name + '.svg';
    const svg = read('public/' + asset);
    assert.ok(css.includes('url("/' + asset + '") repeat'));
    assert.match(svg, /viewBox="0 0 256 256"/);
    assert.match(svg, /<feTurbulence .*stitchTiles="stitch"/);
    assert.match(svg, /lighting-color="#[a-f0-9]{6}"/);
    assert.doesNotMatch(svg, /lightingColor|<script|href=|<foreignObject/);
  }
});

test('only the home page preloads the display faces used exclusively there', () => {
  const home = read('src/app/page.tsx');
  const root = read('src/app/layout.tsx');
  for (const name of ['greatVibes', 'playfair']) {
    assert.ok(home.includes('const ' + name + ' = localFont('));
    assert.ok(home.includes(name + '.variable'));
    assert.ok(!root.includes(name));
  }
});
