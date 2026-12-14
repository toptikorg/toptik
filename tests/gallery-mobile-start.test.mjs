import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import vm from 'node:vm';

const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const source = stripTypeScriptTypes(read('src/lib/carousel/first-page-request.ts'));
const { firstPageUrl, firstPagePreload } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));

test('one matching early hint for a fresh first page, with no unrelated query parameters', () => {
  const path = '/api/carousel/first-page';
  for (const [search, suffix] of [
    ['', ''], ['?utm_source=ignored&gclid=abcd', ''],
    ['?brand=mandarina-duck&brand=wrong&series=', '?brand=mandarina-duck'],
    ['?series=A+B&private=x&category=bags&brand=brics', '?brand=brics&category=bags&series=A+B'],
    ['?series=תיק', '?series=' + encodeURIComponent('תיק')],
    ['?brand=%3C%2Fscript%3E', '?brand=%3C%2Fscript%3E'],
  ]) {
    const hints = [];
    const document = {
      createElement: tag => ({ tag }),
      head: { appendChild: link => hints.push(link) },
    };
    vm.runInNewContext(firstPagePreload, { document, location: { search }, URLSearchParams });
    assert.equal(firstPageUrl(search), path + suffix);
    assert.deepEqual(hints, [{ tag: 'link', href: path + suffix, rel: 'preload', as: 'fetch',
      crossOrigin: 'anonymous', fetchPriority: 'high' }]);
  }
});

test('the narrow gallery prompt keeps both choices available, including when text grows', () => {
  const style = read('src/app/globals.css');
  assert.match(style, /\.carousel-page ~ \.gallery-measurement-prompt\s*\{[^}]*font-family: Arial, sans-serif;[^}]*overflow-y: auto;/);
  assert.match(style, /\.carousel-page ~ \.gallery-measurement-prompt > div > button\s*\{[^}]*flex: 1 1 0;/);
  const consent = read('src/components/GalleryAnalytics.tsx');
  assert.ok(consent.includes('className="gallery-measurement-prompt"'));
  for (const choice of ['denied','granted']) assert.ok(consent.includes('choose("' + choice + '")'));
});
