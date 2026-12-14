import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import fontkit from '@pdf-lib/fontkit';

const bytes = path => readFileSync(new URL('../src/' + path, import.meta.url));
const text = path => bytes(path).toString('utf8');
const css = text('app/carousel/gallery-fonts.css');

test('gallery heading font is route-scoped and keeps the full font as fallback after navigation', () => {
  assert.match(text('app/carousel/page.tsx'), /import "\.\/gallery-fonts\.css"/);
  assert.doesNotMatch(text('app/layout.tsx'), /gallery-fonts/);
  assert.match(css, /body:has\(> \.carousel-page\) > :is\(\.carousel-page, \[aria-labelledby="gallery-journal-heading"\]\)/);
  assert.equal(css.match(/font-display: swap;/g)?.length, 1);
  assert.ok(css.includes('--gallery-full-heebo: var(--font-heebo)'));
  assert.ok(css.includes('"Gallery Heebo", var(--gallery-full-heebo)'));
  assert.ok(css.includes('url("./gallery-heebo.woff2")'));
  assert.doesNotMatch(css, /gallery-rubik|--font-rubik/i);
});

test('gallery subset covers header and editorial titles with the same Heebo metrics', () => {
  const heading = text('lib/seo/site.ts').match(/CAROUSEL_VISIBLE_HEADING\s*=\s*"([^"]+)"/)[1];
  const teasers = text('components/carousel/GalleryContentSections.tsx');
  const titles = [...teasers.matchAll(/title: "([^"]+)"/g)].map(match => match[1]);
  assert.ok(titles.length >= 1);
  const labels = [heading, ...titles, teasers.match(/<h2 id="gallery-journal-heading">([^<]+)</)[1], 'כל המותגים'];
  const original = fontkit.create(bytes('app/fonts/Heebo[wght].woff2'));
  const data = bytes('app/carousel/gallery-heebo.woff2');
  const face = fontkit.create(data);
  assert.deepEqual(face.variationAxes, original.variationAxes);
  for (const prop of ['unitsPerEm', 'ascent', 'descent', 'lineGap']) {
    assert.equal(face[prop], original[prop]);
  }
  for (const letter of new Set(labels.join(''))) {
    const point = letter.codePointAt(0);
    if (original.hasGlyphForCodePoint(point)) {
      assert.ok(face.hasGlyphForCodePoint(point), 'Heebo needs ' + letter + ', rebuild with scripts/gallery-fonts.py --write');
    }
  }
  assert.ok(data.length < 16000, 'keep the gallery heading face below one third of the original weight');
});
