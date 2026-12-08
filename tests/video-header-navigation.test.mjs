import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import React from 'react';
import * as jsxRuntime from 'react/jsx-runtime';
import { renderToStaticMarkup } from 'react-dom/server';

test('rendered video bag submenu exposes the approved side-bags destination once', () => {
  const source = readFileSync('src/components/video-gallery/VideoHeader.tsx', 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: {
    jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS,
  } }).outputText;
  const exports = {};
  vm.runInNewContext(compiled, { exports, require(name) {
    if (name === 'react/jsx-runtime') return jsxRuntime;
    if (name === 'next/link') return { default: 'a' };
    if (name.endsWith('.css')) return { default: {} };
    throw new Error(`Unexpected dependency: ${name}`);
  } });
  const html = renderToStaticMarkup(React.createElement(exports.VideoHeader));
  const bags = html.match(/<details[^>]*><summary aria-label="פתיחת תפריט תיקים"[^]*?<\/details>/)?.[0];
  assert.ok(bags, 'The bag submenu remains reachable through its separate control');
  assert.equal((bags.match(/href="https:\/\/www\.toptik\.co\.il\/collections\/side-bags"/g) ?? []).length, 1);
  assert.match(bags, />תיקי צד<\/a>/);
});
