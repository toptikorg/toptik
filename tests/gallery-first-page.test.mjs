import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
const read = p => readFileSync(new URL('../src/lib/carousel/' + p, import.meta.url), 'utf8');
test('first-page read is colocated with the existing public catalog; held sync configuration is untouched', () => {
  const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  assert.deepEqual(config.functions['src/app/api/carousel/first-page/route.ts'],
    config.functions['src/app/api/carousel/route.ts']);
  assert.deepEqual(config.functions['src/app/api/carousel/route.ts'].regions, ['syd1']);
});
const modules = new Map();
function url(name) {
  if (modules.has(name)) return modules.get(name);
  let text = stripTypeScriptTypes(read(name + '.ts'));
  text = text.replace(/import reviewed from "\.\/series-reviewed.json";/,
    'const reviewed = ' + read('series-reviewed.json') + ';');
  text = text.replace(/from "\.\/([a-z-]+)"/g, (_, dep) => 'from "' + url(dep) + '"');
  const result = 'data:text/javascript;base64,' + Buffer.from(text).toString('base64');
  modules.set(name, result);
  return result;
}
const { selectFirstGalleryPage, firstPageCard } = await import(url('first-page-selection'));
const { orderedPublicItems } = await import(url('ordered-items'));
const { productImageIdentity } = await import(url('product-image'));
const { carouselRenderKey } = await import(url('render-key'));
const row = (n, brand = 'Mandarina Duck') => ({ id: String(n), title: 'Product ' + n,
  catalogNumber: 'TEST' + n, description: 'same exact product', coverImagePath: 'https://example.com/' + n + '.jpg',
  displayOrder: n, isActive: true, angles: [],
  shopifyLink: { handle: 'p' + n, variantId: String(n), isPublished: true },
  techSpecs: { specs: [{ heading: 'פרטים', items: [{ label: 'מותג', value: brand }] }], category: 'backpacks', colors: [] } });

test('first page is the exact first twelve of the original order, retaining duplicate angle-count choice', () => {
  const rows = Array.from({ length: 30 }, (_, i) => row(i + 1)).reverse();
  const duplicate = { ...row(1), id: 'preferred', angles: [{ id: 'a', imagePath: 'exact.jpg' }] };
  rows.push(duplicate, { ...row(0), isActive: false });
  const expected = orderedPublicItems(rows).slice(0, 12).map(x => x.id);
  const compact = rows.map(x => ({ ...x, angleCount: x.angles.length, angles: [] }));
  const result = selectFirstGalleryPage(compact, new URLSearchParams());
  assert.deepEqual(result.items.map(x => x.id), expected);
  assert.equal(result.items[0].id, 'preferred');
  assert.equal(result.total, 30);
  assert.equal(result.items.length, 12);
});

test('brand, category, series fallback and unknown brand use existing selection rules', () => {
  const rows = [row(1), row(2, 'Samsonite'), { ...row(3, 'Samsonite'), techSpecs: { ...row(3, 'Samsonite').techSpecs, category: 'carryon' } }];
  const result = selectFirstGalleryPage(rows, new URLSearchParams('brand=samsonite&category=backpacks&series=unknown'));
  assert.deepEqual(result.items.map(x => x.id), ['2']);
  assert.deepEqual(result.selection, { brand: 'samsonite', category: 'backpacks', series: 'all' });
  assert.deepEqual(selectFirstGalleryPage(rows, new URLSearchParams('brand=unknown')).items.map(x => x.id), ['1']);
  assert.deepEqual(selectFirstGalleryPage(rows, new URLSearchParams('brand=samsonite&category=wallets')).items, []);
});

test('inactive and withdrawn records cannot become first-page cards', () => {
  const source = row(1);
  for (const current of [{ ...source, isActive: false }, { ...source, shopifyLink: { ...source.shopifyLink, isPublished: false } }]) {
    assert.throws(() => firstPageCard(current), /GALLERY_SELECTION_CHANGED/);
  }
});

test('public card contains exact image data but no price, stock, rich HTML or angle count', () => {
  const source = row(1);
  source.angles = [{ id: '1', itemId: '1', imagePath: source.coverImagePath, angleKey: 'front', angleOrder: 0 }];
  const current = { ...source, price: 999, inventory: 100, available: true, descriptionHtml: '<private>', angleCount: 12 };
  const projected = firstPageCard(current);
  assert.deepEqual(projected.angles, source.angles);
  assert.equal(productImageIdentity(projected), productImageIdentity(source));
  assert.equal(projected.coverImagePath, source.coverImagePath);
  for (const key of ['price', 'inventory', 'available', 'descriptionHtml', 'angleCount']) assert.ok(!(key in projected), key);
});

test('partial-to-full expansion keeps the Swiper and card identities; a real selection or media failure resets', () => {
  const first = Array.from({ length: 12 }, (_, i) => row(i));
  const full = Array.from({ length: 30 }, (_, i) => row(i));
  const selection = JSON.stringify(['mandarina-duck', 'all', 'all']);
  assert.equal(carouselRenderKey(4, first, selection), carouselRenderKey(4, full, selection));
  assert.notEqual(carouselRenderKey(4, first, selection), carouselRenderKey(4, full, 'other'));
  assert.notEqual(carouselRenderKey(4, first, selection), carouselRenderKey(4, full, selection, 1));
  assert.notEqual(carouselRenderKey(4, first, selection), carouselRenderKey(2, full, selection));
  assert.notEqual(carouselRenderKey(4, first), carouselRenderKey(4, full), 'other consumers keep their existing behavior');
  for (const item of first) {
    item.angles = [{ imagePath: item.coverImagePath + '?angle=1', angleOrder: 1 }, { imagePath: item.coverImagePath + '?angle=2', angleOrder: 2 }];
    assert.equal(productImageIdentity(firstPageCard(item)), productImageIdentity(item));
  }
});

test('minimal cards retain verified new-brand identity after projection and client ordering', () => {
  const item = row(1, 'Knirps');
  item.techSpecs.specs[0].items[0].label = ' Brand : ';
  const projected = firstPageCard(item);
  assert.equal(orderedPublicItems([projected]).length, 1);
  assert.equal(projected.techSpecs.specs[0].items[0].value, 'Knirps');
});
