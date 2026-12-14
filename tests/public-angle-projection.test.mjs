import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import vm from 'node:vm';

const read = name => stripTypeScriptTypes(readFileSync(new URL(`../src/lib/carousel/${name}.ts`, import.meta.url), 'utf8').replace(/^import .*;\r?\n/gm, '').replace(/export /g, ''));
const context = vm.createContext({ Map, Promise, Math, Number, Error });
vm.runInContext(read('read-complete-pages') + read('read-public-angle-projection'), context);
const project = vm.runInContext('readPublicAngleProjection', context);

test('projection overlaps later fresh reads but retains order and complete validation', async () => {
  const calls = [];
  let releaseSecond;
  const second = new Promise(resolve => { releaseSecond = resolve; });
  const result = project(async (from, to) => {
    calls.push([from, to]);
    if (from === 2) await second;
    if (from === 4) releaseSecond();
    return { data: Array.from({ length: Math.min(2, 6 - from) }, (_, n) => ({ id: String(from + n) })), error: null, count: 6 };
  }, 2);
  assert.deepEqual(Array.from(await result, r => r.id), ['0', '1', '2', '3', '4', '5']);
  assert.deepEqual(calls, [[0,1], [2,3], [4,5]]);
});

for (const failure of ['count-change', 'duplicate', 'missing', 'reject']) {
  test(`projection rejects ${failure} rather than exposing a partial catalog`, async () => {
    await assert.rejects(project(async from => {
      if (from && failure === 'reject') throw new Error('read failed');
      return { data: from && failure === 'missing' ? [] : [{ id: from && failure === 'duplicate' ? '0' : String(from) }], error: null, count: from && failure === 'count-change' ? 3 : 2 };
    }, 1), /GALLERY_READ_INCOMPLETE/);
  });
}

test('invalid initial count launches no speculative requests', async () => {
  let calls = 0;
  await assert.rejects(project(async () => { calls++; return { data: [{id:'0'}], error:null, count:100001 }; }, 1), /GALLERY_READ_INCOMPLETE/);
  assert.equal(calls, 1);
});
