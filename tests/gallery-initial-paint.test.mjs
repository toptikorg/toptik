import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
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
  assert.match(page, /href="\/api\/carousel\/first-page" as="fetch" crossOrigin="anonymous" fetchPriority="high"/);
  const films = read('src/lib/editorial/SamsoniteFilms.tsx');
  assert.match(films, /<video controls playsInline preload="none".*!slug && \{ loading: "lazy" \}/);
  assert.doesNotMatch(films, /autoPlay/);
  assert.match(films, /<track default kind="captions"/);
});

test('restored scroll reserves both rows until a real slide exists, with no minimum on loaded or empty pages', () => {
  const waiting = '.carousel-loading--pending,\n.carousel-page-body:has(.catalog-carousel .swiper):not(:has(.swiper-slide-active))';
  assert.ok(css.replace(/\r\n/g, '\n').includes(waiting + ' {\n  min-height: var(--catalog-initial-height);'));
  assert.equal(css.split('min-height: var(--catalog-initial-height)').length, 2);
  assert.match(css, /\.carousel-page \{\s*--catalog-initial-height: 1800px;/);
  assert.match(css, /--catalog-initial-height: clamp\(920px, calc\(1340px - 104vw\), 960px\)/);
  assert.match(css, /--catalog-initial-height: clamp\(1030px, calc\(1550px - 140vw\), 1100px\)/);
  assert.doesNotMatch(css, /\.carousel-page-body\s*\{[^}]*min-height: var\(--catalog-initial-height\)/);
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
