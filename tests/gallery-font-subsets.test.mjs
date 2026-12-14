import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import fontkit from '@pdf-lib/fontkit';

const bytes = path => readFileSync(new URL('../src/' + path, import.meta.url));
const text = path => bytes(path).toString('utf8');
const css = text('app/carousel/gallery-fonts.css');

test('gallery fonts are route-scoped and keep the full font as fallback after navigation', () => {
  assert.match(text('app/carousel/page.tsx'), /import "\.\/gallery-fonts\.css"/);
  assert.doesNotMatch(text('app/layout.tsx'), /gallery-fonts/);
  assert.match(css, /body:has\(> \.carousel-page\) > :is\(\.carousel-page, \[aria-labelledby="gallery-journal-heading"\]\)/);
  assert.equal(css.match(/font-display: swap;/g)?.length, 2);
  assert.match(css, /"Gallery Rubik", var\(--font-rubik\)/);
  for (const key of ['rubik', 'heebo']) {
    assert.ok(css.includes('--gallery-full-' + key + ': var(--font-' + key + ')'));
    assert.ok(css.includes('var(--gallery-full-' + key + ')'));
    assert.ok(css.includes('url("./gallery-' + key + '.woff2")'));
  }
});

test('gallery fonts cover the visible heading, editorial links and common card labels with original metrics', () => {
  const heading = text('lib/seo/site.ts').match(/CAROUSEL_VISIBLE_HEADING\s*=\s*"([^"]+)"/)[1];
  const teasers = text('components/carousel/GalleryContentSections.tsx');
  const titles = [...teasers.matchAll(/title: "([^"]+)"/g)].map(match => match[1]);
  assert.ok(titles.length >= 1);
  const labels = [heading, ...titles, teasers.match(/<h2 id="gallery-journal-heading">([^<]+)</)[1], 'כל המותגים'];
  let weight = 0;
  for (const name of ['Heebo', 'Rubik']) {
    const original = fontkit.create(bytes('app/fonts/' + name + '[wght].woff2'));
    const data = bytes('app/carousel/gallery-' + name.toLowerCase() + '.woff2');
    const face = fontkit.create(data);
    weight += data.length;
    assert.deepEqual(face.variationAxes, original.variationAxes);
    for (const prop of ['unitsPerEm', 'ascent', 'descent', 'lineGap']) {
      assert.equal(face[prop], original[prop]);
    }
    const rows = name === 'Heebo' ? labels : [...labels, 'מספר קטלוגי: P10JNV05465', '₪ 1,234.50', 'Smile & Go', 'Bric’s'];
    for (const letter of new Set(rows.join(''))) {
      const point = letter.codePointAt(0);
      if (original.hasGlyphForCodePoint(point)) {
        assert.ok(face.hasGlyphForCodePoint(point), name + ' needs ' + letter + ', rebuild with scripts/gallery-fonts.py --write');
      }
    }
  }
  assert.ok(weight < 48000, 'the two compact files together should be smaller than the original Heebo face');
});
