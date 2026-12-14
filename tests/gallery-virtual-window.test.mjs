import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SwiperSlide } from 'swiper/react';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const grid = read('src/components/carousel/CarouselGrid.tsx');
const page = read('src/app/carousel/CarouselPageClient.tsx');

test('a virtual page creates its card children only when Swiper renders that page', () => {
  assert.match(grid, /<SwiperSlide [^>]+virtualIndex=\{pageIndex\}>\s*\{\(\) => \([\s\S]*?\{page\.map\(\(item\) => \(\s*<CatalogCard/);
  assert.match(grid, /key=\{productImageIdentity\(item\)\}/);
  assert.match(grid, /unavailableImages\.size === 0\s*\? items\s*: items\.filter/);
  const renders = [];
  const slides = Array.from({length: 159}, (_, index) => createElement(
    SwiperSlide, {key: index, virtualIndex: index},
    () => { renders.push(index); return createElement('article', null, index); },
  ));
  assert.deepEqual(renders, []);
  const html = renderToStaticMarkup(createElement('section', null, slides.slice(0, 2)));
  assert.deepEqual(renders, [0, 1]);
  assert.equal(html.match(/<article>/g).length, 2);
  renderToStaticMarkup(slides.at(-1));
  assert.deepEqual(renders, [0, 1, 158]);
});

test('initial colours come from the server when complete and the open dialog still uses all active products', () => {
  assert.match(grid, /visibleItems\.every\(item => Array\.isArray\(initialSwatches\[item\.id\]\)\)/);
  assert.match(grid, /return buildModelSiblingSwatches\(visibleItems\)/);
  assert.match(grid, /Array\.isArray\(initialSwatches\?\.\[item\.id\]\)\s*\? initialSwatches\[item\.id\]\s*: resolveItemSwatches\(modelSiblings\?\.get\(item\.id\)\)/);
  assert.match(page, /showProduct = selectedItem !== null/);
  assert.match(page, /showProduct \? buildModelSiblingSwatches\(payload\.items\.filter\(i => i\.isActive\)\) : null/);
  assert.match(page, /modelSiblings\?\.get\(selectedItem\.id\)/);
});

test('gallery uses the core Swiper CSS with custom navigation and retains keyboard and accessibility', () => {
  assert.match(grid, /import "swiper\/css";/);
  assert.doesNotMatch(grid, /import "swiper\/css\/(navigation|pagination)"/);
  assert.match(grid, /modules=\{\[Keyboard, A11y, Virtual\]\}/);
  assert.match(grid, /navigation=\{false\}\s+pagination=\{false\}/);
});
