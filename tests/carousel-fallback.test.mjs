import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const moduleFrom = (source) => import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString('base64')}`);
const fallbackSource = await read('src/lib/carousel/fallback-data.ts');
const { fallbackCarouselPayload, isUnavailableCarouselPayload, CAROUSEL_UNAVAILABLE_MESSAGE } = await moduleFrom(fallbackSource);
// Public read (repository.ts) and admin save (repository-admin.ts) are separate
// modules so public routes cannot reach the service-role client.
const repository = await read('src/lib/carousel/repository.ts');
const repositoryAdmin = await read('src/lib/carousel/repository-admin.ts');
const completePages = await read('src/lib/carousel/read-complete-pages.ts');
const publicProjection = await read('src/lib/carousel/read-public-angle-projection.ts');
const readStart = repository.indexOf('export async function getCarouselPayload');
const saveStart = repositoryAdmin.indexOf('export async function saveCarouselPayload');
assert.ok(readStart > 0 && saveStart > 0);
assert.ok(!repository.includes('saveCarouselPayload'), 'save path must not live in the public read module');
const { makeReader, makeSaver, makeAngleReader } = await moduleFrom(`
  ${completePages.replace(/^export /gm, '')}
  ${publicProjection.replace(/^import .*;\r?\n/gm, '').replace(/^export /gm, '')}
  export function makeReader(deps) {
    const { hasSupabasePublicEnv, createSupabaseServerClient, fallbackCarouselPayload, applyReviewedCopy } = deps;
    ${repository.slice(readStart).replace(/^export /gm, '')}
    return getCarouselPayload;
  }
  export function makeSaver(deps) {
    const { isUnavailableCarouselPayload, adminCarouselPayloadSchema, createSupabaseServiceRoleClient, applyReviewedCopy } = deps;
    ${repositoryAdmin.slice(saveStart).replace(/^export /gm, '')}
    return saveCarouselPayload;
  }
  export function makeAngleReader(createSupabaseServerClient) {
    ${repository.slice(repository.indexOf('export async function readFirstPageAngles')).replace(/^export /gm, '')}
    return readFirstPageAngles;
  }
`);

test('unavailable fallback contains no invented products, images, angles or IDs', () => {
  assert.deepEqual(fallbackCarouselPayload.items, []);
  assert.equal(fallbackCarouselPayload.unavailable, true);
  assert.deepEqual(fallbackCarouselPayload.settings, { autoplayMs: 3500, transitionMode: 'shatter-particle' });
  assert.doesNotMatch(fallbackSource, /דגם \$|hero-web-airport|fallbackUuid|Array\.from/);
  assert.match(CAROUSEL_UNAVAILABLE_MESSAGE, /אינה זמינה כרגע/);
});

test('failure marker survives JSON but a valid empty result is not a failure', () => {
  assert.equal(isUnavailableCarouselPayload(JSON.parse(JSON.stringify(fallbackCarouselPayload))), true);
  for (const payload of [null, undefined, [], {}, { items: [] }, { unavailable: false }, { unavailable: 'true' }]) {
    assert.equal(isUnavailableCarouselPayload(payload), false);
  }
});

function readClient(itemsResult) {
  return { from(table) {
    const result = table === 'carousel_settings'
      ? { data: { autoplay_ms: 4500, transition_mode: 'curtain-fade' }, error: null }
      : itemsResult;
    const chain = {
      select() { return chain; }, order() { return chain; }, eq() { return chain; }, range() { return chain; },
      maybeSingle() { return Promise.resolve(result); },
      then(resolve, reject) { return Promise.resolve(result).then(resolve, reject); },
    };
    return chain;
  } };
}

test('missing DB and failed reads return flagged empty data; confirmed empty DB stays legitimate', async () => {
  const missing = makeReader({ hasSupabasePublicEnv: () => false, fallbackCarouselPayload,
    createSupabaseServerClient: () => { throw new Error('must not connect'); } });
  assert.equal(await missing(), fallbackCarouselPayload);
  for (const response of [{ data: null, error: new Error('offline') }, { data: null, error: null }]) {
    const get = makeReader({ hasSupabasePublicEnv: () => true, fallbackCarouselPayload,
      createSupabaseServerClient: () => readClient(response) });
    assert.equal(await get(), fallbackCarouselPayload);
  }
  const getEmpty = makeReader({ hasSupabasePublicEnv: () => true, fallbackCarouselPayload,
    createSupabaseServerClient: () => readClient({ data: [], error: null }) });
  assert.deepEqual(await getEmpty(), { items: [], settings: { autoplayMs: 4500, transitionMode: 'curtain-fade' } });
});

test('server refuses unavailable saves before parsing, client creation, or any DB calls', async () => {
  let parses = 0;
  let connections = 0;
  const save = makeSaver({ isUnavailableCarouselPayload,
    adminCarouselPayloadSchema: { parse() { parses += 1; throw new Error('must not parse'); } },
    createSupabaseServiceRoleClient() { connections += 1; throw new Error('must not write'); },
  });
  await assert.rejects(save(JSON.parse(JSON.stringify(fallbackCarouselPayload))), /Cannot save an unavailable catalog/);
  // Editing the empty placeholder in the admin must not erase the failure marker.
  await assert.rejects(save({ ...fallbackCarouselPayload, items: [{ title: 'Manual draft' }] }), /Cannot save an unavailable catalog/);
  assert.equal(parses, 0);
  assert.equal(connections, 0);
  await assert.rejects(save({ items: [], settings: fallbackCarouselPayload.settings }), /must not parse/);
  assert.equal(parses, 1, 'a legitimate manual zero-item catalog still reaches normal validation');
});

test('first-page selection counts complete thin angle identities and never downloads image paths', async () => {
  for (const exactCount of [2, null]) {
    const projections = [];
    const client = { from(table) {
      const data = table === 'carousel_settings' ? { autoplay_ms: 4500, transition_mode: 'curtain-fade' }
        : table === 'shopify_gallery_public_links' ? []
        : table === 'carousel_items' ? [{ id: 'row', title: 'Exact', cover_image_path: 'same.jpg', display_order: 0, is_active: true }]
        : [{ id: 'a', item_id: 'row' }, { id: 'b', item_id: 'row' }];
      const result = { data, error: null, count: table === 'carousel_item_angles' ? exactCount : null };
      const chain = { select(columns) { projections.push({ table, columns }); return chain; },
        order() { return chain; }, eq() { return chain; }, range() { return chain; },
        maybeSingle() { return Promise.resolve(result); }, then(resolve, reject) { return Promise.resolve(result).then(resolve, reject); } };
      return chain;
    } };
    const get = makeReader({ hasSupabasePublicEnv: () => true, fallbackCarouselPayload,
      createSupabaseServerClient: () => client, applyReviewedCopy: item => item });
    if (exactCount === 2) {
      const result = await get({ includeInactive: true, selectionOnly: true });
      assert.equal(result.items[0].angleCount, 2);
      assert.deepEqual(result.items[0].angles, []);
      assert.equal(result.items[0].coverImagePath, 'same.jpg');
    } else await assert.rejects(get({ selectionOnly: true }), /GALLERY_READ_INCOMPLETE/);
    assert.equal(projections.find(x => x.table === 'carousel_item_angles').columns, 'id,item_id');
    await assert.rejects(get({ rawAdmin: true, selectionOnly: true }), /INVALID_ADMIN_PROJECTION/);
  }
});

test('first-page angle paths are complete, scoped to selected identities and bounded to twelve items', async () => {
  const id = '0edafff6-afe3-48b1-9bb5-c71c8a0b0ca1';
  let reads = 0;
  let receivedIds;
  const rows = [{ id: 'a', item_id: id, image_path: 'exact-front.jpg', angle_key: 'front', angle_order: 0 },
    { id: 'b', item_id: id, image_path: 'exact-back.jpg', angle_key: 'back', angle_order: 1 }];
  const result = { data: rows, error: null, count: 2 };
  const reader = makeAngleReader(() => ({ from(table) {
    reads++;
    assert.equal(table, 'carousel_item_angles');
    const chain = { select() { return chain; }, in(column, ids) { assert.equal(column, 'item_id'); receivedIds = ids; return chain; },
      order() { return chain; }, range() { return chain; }, then(resolve, reject) { return Promise.resolve(result).then(resolve, reject); } };
    return chain;
  } }));
  assert.equal((await reader([])).size, 0);
  assert.equal(reads, 0);
  assert.deepEqual((await reader([id])).get(id).map(x => x.imagePath), ['exact-front.jpg', 'exact-back.jpg']);
  assert.deepEqual(receivedIds, [id]);
  await assert.rejects(reader(Array(13).fill(id)), /GALLERY_SELECTION_INVALID/);
  await assert.rejects(reader(['not-an-id']), /GALLERY_SELECTION_INVALID/);
  result.count = null;
  await assert.rejects(reader([id]), /GALLERY_READ_INCOMPLETE/);
  result.count = 2;
  rows[1].item_id = 'another-product';
  await assert.rejects(reader([id]), /GALLERY_SELECTION_INVALID/);
});

test('authorized admin GET returns 503 for unavailable data, not a saveable HTTP 200 catalog', async () => {
  const route = await read('src/app/api/admin/carousel/route.ts');
  const body = route.slice(route.indexOf('export async function GET'), route.indexOf('export async function PUT')).replace(/^export /gm, '');
  const { makeGet } = await moduleFrom(`export function makeGet(deps) {
    const { getCarouselPayload, isUnavailableCarouselPayload, CAROUSEL_UNAVAILABLE_MESSAGE } = deps;
    const visibleAdminCatalog = async value => value; // private-draft filtering is tested separately
    const requireGalleryAdmin = () => null; // authorized request (central token gate)
    const NextResponse = { json: (body, options) => ({ body, status: options?.status ?? 200 }) };
    ${body}
    return GET;
  }`);
  const failed = makeGet({ getCarouselPayload: async () => fallbackCarouselPayload, isUnavailableCarouselPayload, CAROUSEL_UNAVAILABLE_MESSAGE });
  assert.deepEqual(await failed({}), { body: { error: CAROUSEL_UNAVAILABLE_MESSAGE }, status: 503 });
  const empty = { items: [], settings: fallbackCarouselPayload.settings };
  const good = makeGet({ getCarouselPayload: async () => empty, isUnavailableCarouselPayload, CAROUSEL_UNAVAILABLE_MESSAGE });
  assert.deepEqual(await good({}), { body: empty, status: 200 });
});

test('admin initial/failed read cannot unlock the editor or send a replacement catalog', async () => {
  const admin = await read('src/app/admin/page.tsx');
  assert.match(admin, /\[authReady, setAuthReady\] = useState\(false\)/);
  assert.doesNotMatch(admin, /setAuthReady\(Boolean\(savedToken\)\)/);
  const load = admin.slice(admin.indexOf('const loadData = useCallback'), admin.indexOf('function updateItemField'));
  assert.ok(load.indexOf('setAuthReady(false)') < load.indexOf('fetch('));
  assert.ok(load.indexOf('if (isUnavailableCarouselPayload(data))') < load.indexOf('setAuthReady(true)'));
  const persist = admin.slice(admin.indexOf('async function persistPayload'), admin.indexOf('const loadData = useCallback'));
  const { makePersist } = await moduleFrom(`export function makePersist(deps) {
    const { authReady, isUnavailableCarouselPayload, CAROUSEL_UNAVAILABLE_MESSAGE, fetch } = deps;
    const token = 'not-a-real-token';
    const pendingUploadsRef = { current: 0 };
    const catalogGenerationRef = { current: 0 };
    ${persist}
    return persistPayload;
  }`);
  let requests = 0;
  const dependencies = { isUnavailableCarouselPayload, CAROUSEL_UNAVAILABLE_MESSAGE,
    fetch: async () => { requests += 1; return { ok: true }; } };
  await assert.rejects(makePersist({ ...dependencies, authReady: false })({ items: [], settings: fallbackCarouselPayload.settings }), /אינה זמינה/);
  await assert.rejects(makePersist({ ...dependencies, authReady: true })(fallbackCarouselPayload), /אינה זמינה/);
  assert.equal(requests, 0);
});

test('public client distinguishes loading, temporary unavailable, and confirmed empty results', async () => {
  const client = await read('src/app/carousel/CarouselPageClient.tsx');
  assert.match(client, /const galleryUnavailable = isUnavailableCarouselPayload\(payload\)/);
  assert.match(client, /isLoading \|\| !firstPageMatches \?[\s\S]*?: galleryUnavailable \?[\s\S]*?CAROUSEL_UNAVAILABLE_MESSAGE/);
  assert.match(client, /disabled=\{isLoading \|\| galleryUnavailable \|\| Boolean\(firstPage\)\}/);
  assert.match(client, /setPayload\(fallbackCarouselPayload\)/);
  assert.match(client, /אין כרגע מוצרים להצגה בגלריה/);
});

test('public catalog signals dependency failure with 503 and retry without caching', async () => {
  const route = await read('src/app/api/carousel/route.ts');
  const body = route.slice(route.indexOf('export async function GET')).replace(/^export /gm, '');
  const { makeGet } = await moduleFrom(`export function makeGet(getPublicCarouselPayload, isUnavailableCarouselPayload) {
    const console = { error() {} };
    const NextResponse = { json: (body, options) => ({ body, status: options?.status ?? 200, headers: options?.headers }) };
    ${body}
    return GET;
  }`);
  const failure = await makeGet(async () => fallbackCarouselPayload, isUnavailableCarouselPayload)();
  assert.equal(failure.status, 503);
  assert.equal(failure.body.unavailable, true);
  assert.equal(failure.headers['Retry-After'], '60');
  assert.match(failure.headers['Cache-Control'], /no-store/);
  for (const items of [[], [{ id: 'real-product' }]]) {
    const success = await makeGet(async () => ({ items }), isUnavailableCarouselPayload)();
    assert.equal(success.status, 200);
    assert.deepEqual(success.body.items, items);
  }
});
