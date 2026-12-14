import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const layout = readFileSync(new URL('../src/app/layout.tsx', import.meta.url), 'utf8');

test('only Rubik and Heebo are preloaded globally, with all faces still available on body', () => {
  const families = [...layout.matchAll(/const (\w+) = localFont\(\{([\s\S]*?)\}\);/g)];
  const preload = [];
  const body = layout.match(/<body\b[\s\S]*?>/)?.[0] ?? '';
  for (const [, family, options] of families) {
    assert.ok(body.includes(family + '.variable'), family);
    assert.ok(options.includes(`"--font-${family}"`), family);
    assert.match(options, /display:\s*"swap"/);
    if (!/preload:\s*false/.test(options)) preload.push(family);
  }
  assert.deepEqual(preload.sort(), ['heebo', 'rubik']);
  const configs = Object.fromEntries(families.map(([, name, options]) => [name, options]));
  assert.match(configs.italiana, /Italiana-Regular\.woff2"[\s\S]*weight:\s*"400"/);
  assert.match(configs.assistant, /Assistant\[wght\]\.woff2"[\s\S]*weight:\s*"300 700"/);
  for (const [face, weight] of [['Medium', 500], ['SemiBold', 600], ['Bold', 700]]) {
    assert.ok(configs.poppins.includes(`Poppins-${face}.woff2", weight: "${weight}"`));
  }
});
