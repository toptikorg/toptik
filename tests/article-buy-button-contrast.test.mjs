import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const lum = (hex) => {
  const [r, g, b] = hex.match(/[0-9a-f]{2}/gi).map((v) => parseInt(v, 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

test('the buy button inside articles keeps readable text on its gold background', async () => {
  const css = await readFile(new URL('../src/components/editorial/Journal.module.css', import.meta.url), 'utf8');
  const color = css.match(/\.articleBody :global\(a\.catalog-card-buy-btn\) \{ color: #([0-9a-f]{6}); \}/i)?.[1];
  assert.ok(color, 'article link colour must not override the buy button label');
  const ratio = (lum('d7aa6a') + 0.05) / (lum(color) + 0.05);
  assert.ok(ratio >= 4.5, `contrast ${ratio.toFixed(2)}`);
});
