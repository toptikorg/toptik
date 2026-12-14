import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
test('mobile purchase overlay yields to either measurement choice, regardless of sibling order', () => {
  const bar = source('src/components/commerce/mobile-store-bar.ts');
  const style = source('src/components/commerce/MobileStoreBar.module.css');
  const prompt = source('src/components/GalleryAnalytics.tsx');
  const layout = source('src/app/layout.tsx');
  assert.match(bar, /document\.body\.appendChild\(bar\)/);
  assert.match(layout, /\{children\}\s*<GalleryAnalytics \/>\s*<\/body>/);
  assert.match(prompt, /visible && <section className="gallery-measurement-prompt"/);
  assert.match(style, /:global\(body\):has\(> :global\(\.gallery-measurement-prompt\)\) > \.bar\s*\{\s*display:\s*none !important;/);
  assert.match(style, /:global\(body\):has\(> \.bar:not\(\[hidden\]\)\) \{ padding-bottom:/);
  assert.match(bar, /link\.href = original\.href/);
});
