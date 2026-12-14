import test from 'node:test';
import assert from 'node:assert/strict';
import { mountReviewWidget } from '../src/components/reviews/review-widget.mjs';

// Minimal DOM models the browser rule: hidden elements cannot receive focus.
function environment({ delayedScrollLayout = false, layoutFrames = 1 } = {}) {
  const nodes = [], frames = new Map();
  let sequence = 0, settled = true, pendingLayout = 0;
  const doc = { activeElement: null };
  class Element {
    constructor(tag) { this.tagName = tag; this.children = []; this.hidden = false; this.isConnected = true; this.listeners = {}; this.style = { getPropertyValue: () => '', getPropertyPriority: () => '', removeProperty() {}, setProperty() {} }; nodes.push(this); }
    append(...els) { for (const el of els) { el.parent = this; el.isConnected = true; this.children.push(el); } }
    insertBefore(el, ref) { if (el.parent) el.remove(); const index = this.children.indexOf(ref); if (index < 0) throw new Error('Reference is not a child'); this.children.splice(index, 0, el); el.parent = this; el.isConnected = true; }
    prepend(el) { this.children.unshift(el); }
    setAttribute() {}
    removeAttribute() {}
    contains(el) { return this === el || this.children.some(c => c.contains(el)); }
    getClientRects() { return this.hidden || !this.isConnected ? [] : [{}]; }
    getBoundingClientRect() { return { left: 0, right: 1, top: 0, bottom: 1 }; }
    focus() { if (this.getClientRects().length) doc.activeElement = this; }
    addEventListener(name, handler) { this.listeners[name] = handler; }
    showModal() { this.open = true; }
    close() { this.open = false; doc.activeElement = doc.body; this.listeners.close?.(); }
    click() { this.onclick?.({ currentTarget: this }); }
    remove() { this.isConnected = false; if (this.parent) this.parent.children = this.parent.children.filter(c => c !== this); this.parent = null; }
  }
  const win = {
    HTMLDialogElement: Element, scrollX: 0, scrollY: 250,
    getComputedStyle: () => ({ visibility: 'visible' }),
    requestAnimationFrame: cb => { frames.set(++sequence, cb); return sequence; },
    cancelAnimationFrame: id => frames.delete(id), scrollTo() { settled = !delayedScrollLayout; pendingLayout = layoutFrames; },
    addEventListener() {}, removeEventListener() {}, location: { pathname: '/' },
    MutationObserver: class { observe() {} disconnect() {} },
  };
  Object.assign(doc, { defaultView: win, body: new Element('body'), createElement: tag => new Element(tag), getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] });
  const purchase = new Element('button');
  doc.querySelectorAll = selector => selector === 'a,button,input,select,textarea' && !settled ? [purchase] : [];
  const host = new Element('div'); host.ownerDocument = doc;
  const branches = ['gan', 'ramat', 'weiz'].map(id => ({ id, name: id, address: id, verified: true, reviewUrl: `https://g.page/r/${id}/review`, qrPath: `/reviews/${id}.svg` }));
  const cleanup = mountReviewWidget(host, branches);
  return { doc, cleanup, branches, findAll: cls => nodes.filter(n => n.className === cls), find: cls => nodes.find(n => n.className === cls), flush: () => { if (--pendingLayout <= 0) settled = true; const pending = [...frames.values()]; frames.clear(); pending.forEach(cb => cb()); } };
}

test('review link enters the document only with a selected verified destination and resets between branches', () => {
  const env = environment();
  const detail = env.find('tt-review-detail'), link = env.find('tt-review-direct');
  assert.equal(detail.children.includes(link), false);
  env.find('tt-review-header').click();
  for (const [index, choice] of env.findAll('tt-review-choice').entries()) {
    choice.click();
    assert.equal(detail.children.includes(link), true);
    assert.equal(link.href, env.branches[index].reviewUrl);
    assert.equal(detail.children.filter(n => n === link).length, 1);
    env.find('tt-review-back').click();
    assert.equal(detail.children.includes(link), false);
    assert.equal(env.doc.activeElement, choice);
  }
  env.findAll('tt-review-choice')[0].click();
  env.find('tt-review-close').click(); env.flush();
  env.find('tt-review-header').click();
  assert.equal(detail.children.includes(link), false);
  env.cleanup();
});

for (const opener of ['tt-review-fab', 'tt-review-header']) {
  for (const route of ['close button', 'native close', 'backdrop']) {
    test(`${opener} restores focus after ${route}, including repeated opening`, () => {
      const env = environment();
      for (let i = 0; i < 2; i++) {
        const trigger = env.find(opener), dialog = env.find('tt-review-dialog');
        trigger.click(); env.flush();
        assert.equal(env.find('tt-review-fab').hidden, true);
        if (route === 'close button') env.find('tt-review-close').click();
        else if (route === 'backdrop') dialog.listeners.click({ target: dialog });
        else dialog.close();
        env.flush();
        assert.equal(trigger.hidden, false);
        assert.equal(env.doc.activeElement, trigger);
        env.flush(); assert.equal(env.doc.activeElement, trigger);
      }
      env.cleanup();
    });
  }
}

test('removed opener falls back to header, unmount does not focus removed controls', () => {
  const env = environment();
  env.find('tt-review-fab').click(); env.flush(); env.find('tt-review-fab').remove();
  env.find('tt-review-dialog').close(); env.flush();
  assert.equal(env.doc.activeElement, env.find('tt-review-header'));
  env.find('tt-review-header').click(); env.flush(); env.cleanup();
  assert.equal(env.doc.activeElement, env.doc.body);
});

test('scroll restoration settles before collision checks choose the focus target', () => {
  const env = environment({ delayedScrollLayout: true });
  env.find('tt-review-fab').click(); env.flush();
  env.find('tt-review-dialog').close(); env.flush();
  assert.equal(env.doc.activeElement, env.find('tt-review-fab'));
  env.cleanup();
});

test('pending focus restoration cannot steal focus from a reopened dialog', () => {
  const env = environment();
  env.find('tt-review-fab').click(); env.flush();
  env.find('tt-review-dialog').close();
  env.find('tt-review-header').click(); env.flush();
  assert.equal(env.doc.activeElement, env.find('tt-review-close'));
  env.cleanup();
});

test('transient collision on first restored frame does not redirect focus to header', () => {
  const env = environment({ delayedScrollLayout: true, layoutFrames: 2 });
  env.find('tt-review-fab').click(); env.flush();
  env.find('tt-review-dialog').close(); env.flush();
  assert.notEqual(env.doc.activeElement, env.find('tt-review-header'));
  env.flush();
  assert.equal(env.doc.activeElement, env.find('tt-review-fab'));
  env.cleanup();
});

test('persistent collision falls back after bounded frames and never covers purchase', () => {
  const env = environment({ delayedScrollLayout: true, layoutFrames: 100 });
  env.find('tt-review-fab').click(); env.flush();
  env.find('tt-review-dialog').close(); env.flush(); env.flush(); env.flush();
  assert.equal(env.find('tt-review-fab').hidden, true);
  assert.equal(env.doc.activeElement, env.find('tt-review-header'));
  env.cleanup();
});

test('closed gallery product links skip layout reads, then count as collisions immediately on opening', () => {
  const env = environment();
  const {doc} = env;
  let open = false, reads = 0;
  const link = doc.createElement('a'), list = doc.createElement('ul');
  list.append(link);
  link.getClientRects = () => { reads++; return [{}]; };
  doc.querySelector = selector => !open && selector === '[data-carousel-store-index] details:not([open]) > ul' ? list : null;
  doc.querySelectorAll = selector => selector === 'a,button,input,select,textarea' ? [link] : [];
  const refresh = () => {
    env.find('tt-review-header').click();
    env.find('tt-review-close').click();
    env.flush();
  };
  refresh();
  assert.equal(reads, 0);
  assert.equal(env.find('tt-review-fab').hidden, false);
  open = true;
  refresh();
  assert.ok(reads > 0);
  assert.equal(env.find('tt-review-fab').hidden, true);
  env.cleanup();
});
