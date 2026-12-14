import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Guard the gallery's real hit boxes, visual dot sizes and locked image clearance.
const read = path => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
const globals = read('src/app/globals.css');
const grid = read('src/components/carousel/CarouselGrid.tsx');
const marker = globals.indexOf('Mobile touch targets and readable text');
const block = marker < 0 ? '' : globals.slice(marker);
const phone = block.slice(block.indexOf('@media (max-width: 767px) {'));

test('the touch-target block exists and applies to phones only', () => {
  assert.ok(marker > 0, 'block missing');
  assert.ok(phone.startsWith('@media (max-width: 767px) {'));
  // Everything after the marker sits inside that one media query: no rule outside it.
  const outside = phone.replace(/@media \(max-width: 767px\) \{[\s\S]*\n\}\s*$/, '').trim();
  assert.equal(outside, '');
});

test('a single chooser is a sibling of the clickable image and each labelled button owns its entire target', () => {
  assert.equal(grid.split('{colorChooser}').length - 1, 1);
  assert.match(grid, /className="catalog-card-image-wrap"[\s\S]*?<\/span>\s*\)}\s*<\/div>\s*(?:\{\/\*.*?\*\/}\s*)?\{colorChooser}/);
  assert.match(grid, /aria-label=\{swatch\.name\}[\s\S]*?!swatch\.hex \? swatch\.name : \(\s*<span aria-hidden="true" style=\{colorSwatchStyle\(swatch\)\}/);
  const target = globals.match(/^\.catalog-card-color-dot \{([^}]+)}/m)?.[1] || '';
  assert.match(target, /width: var\(--swatch-target\);/);
  assert.match(target, /height: var\(--swatch-target\);/);
  assert.match(target, /flex: none;/);
  assert.match(globals, /\.catalog-card-color-dot\.is-actionable \{[^}]*pointer-events: auto;/);
  assert.match(globals, /\.catalog-card-color-dot:focus-visible \{[^}]*outline: 2px solid[^}]*outline-offset: -2px;/);
  assert.doesNotMatch(globals, /\.catalog-card-color-dot[^{]*::after/);
});

test('desktop and phone targets fit the image clearance without resizing the visible colour samples', () => {
  const sizes = [...globals.matchAll(/--swatch-target: (\d+)px;\s*--swatch-inset: (\d+)px;[^}]*margin-block: -(\d+)px (\d+)px;/g)];
  assert.equal(sizes.length, 2);
  for (const [index, match] of sizes.entries()) {
    const [size, inset, start, end] = match.slice(1).map(Number);
    const clearance = index === 0 ? 44 : 30;
    assert.ok(size >= 24, 'the button itself must meet the minimum target size');
    assert.ok(start <= clearance, 'the target does not overlap the photo');
    assert.ok(clearance - start + inset >= 4, 'visible pill stays clear of the photo');
    assert.equal(size - start + end, 0, 'a single row needs no additional card height');
  }
  const samples = [...globals.matchAll(/\.catalog-card-color-dot(\.is-current)? > span \{[^}]*?width: (\d+)px;\s*height: (\d+)px;/g)];
  assert.deepEqual(samples.map(m => [+m[2], +m[3]]), [[10, 10], [14, 14], [9, 9], [12, 12]]);
});

test('long rows grow below the image instead of shrinking hit boxes or overflowing the card', () => {
  assert.match(globals, /\.catalog-card:has\(\.catalog-card-colors\) \{[^}]*grid-auto-rows: max-content;/);
  assert.match(globals, /^\.catalog-card-colors \{[^}]*grid-row: 2;[^}]*place-self: start center;[^}]*max-width: calc\(100% - 24px\);/m);
  assert.match(globals, /\.catalog-card-colors-dots \{[^}]*min-width: 0;[^}]*flex-wrap: wrap;/);
  assert.match(globals, /\.catalog-card\.has-named-colors \.catalog-card-colors \{\s*grid-column: 1 \/ -1;/);
  assert.match(globals, /\.catalog-card\.has-named-colors \.catalog-card-color-dot \{ min-height: 44px; \}/);
});

test('small text and the two card buttons grow on phones, downward only', () => {
  assert.match(phone, /\.catalog-card-colors:not\(:has\(\.is-color-name\)\) \.catalog-card-colors-label\s*\{\s*font-size:\s*11px;\s*line-height:\s*11px;\s*\}/, 'larger label, same line box, plain pills only');
  assert.doesNotMatch(phone, /^\s*\.catalog-card-colors-label\s*\{/m, 'pills that hold name chips keep the 9px label, so they do not wrap onto another row');
  assert.match(phone, /\.catalog-card-catalog\s*\{\s*font-size:\s*12px;\s*\}/);
  assert.match(phone, /\.catalog-card-tech-btn,\s*\.catalog-card-buy-btn\s*\{[^}]*font-size:\s*12px;[^}]*height:\s*auto;[^}]*min-height:\s*36px;/);
  assert.match(phone, /\.catalog-card-tech-btn\s*\{\s*white-space:\s*normal;\s*\}/);
});

test('the locked carousel image rules are not touched by this block and are still present', () => {
  assert.doesNotMatch(block, /\.catalog-card-image(?:-wrap)?\s*\{/);
  assert.doesNotMatch(block, /transform:\s*scale|\bscale\s*:/);
  const before = globals.slice(0, marker);
  assert.ok(before.includes('padding: 52px 12px 44px;'), 'desktop image wrap padding');
  assert.ok(before.includes('padding: 36px 8px 30px;'), 'mobile image wrap padding');
  assert.ok(before.includes('mix-blend-mode: multiply;'), 'image blend');
});

test('the Videos header links and the Journal store links get a comfortable tap height on phones', () => {
  const videos = read('src/components/video-gallery/VideoGallery.module.css');
  const media720 = videos.slice(videos.indexOf('@media (max-width: 720px) {'));
  assert.match(media720.slice(0, media720.indexOf('\n}')), /\.quickLinks a\s*\{\s*display:\s*inline-flex;\s*align-items:\s*center;\s*min-height:\s*44px;\s*\}/);
  const journal = read('src/components/editorial/Journal.module.css');
  const media767 = journal.slice(journal.lastIndexOf('@media (max-width: 767px) {'));
  assert.match(media767, /\.storeGuides ul\s*\{\s*gap:\s*0;\s*\}/);
  assert.match(media767, /\.storeGuides a\s*\{\s*display:\s*inline-flex;\s*align-items:\s*center;\s*min-height:\s*40px;\s*\}/);
});

test('the magnifier and the product photo use one focusable action, separate from colour choices', () => {
  const image = grid.split('className="catalog-card-image-wrap"')[1].split('{colorChooser}')[0];
  assert.match(image, /role=\{interactive \? "button"/);
  assert.match(image, /event\.key === "Enter" \|\| event\.key === " "/);
  assert.match(image, /<span className="catalog-card-cta catalog-card-cta--icon" aria-hidden="true">/);
  assert.doesNotMatch(image, /<button|<a\s/);
  assert.match(globals, /\.catalog-card-cta--icon \{\s*pointer-events: none;/);
});
