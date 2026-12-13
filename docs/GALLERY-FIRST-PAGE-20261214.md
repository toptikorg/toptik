# First gallery page, 14 December 2026

Base: PR260, production merge `46b6ad356521e73503e9b8c6017d71cd7011dc8f`.
Owner requested this separate Preview after Claude's V2 performance review. Production release still needs approval of the exact head.

## Data path and boundaries

`GET /api/carousel/first-page` uses the public anon/RLS reader. A fresh card/filter projection includes inactive records and complete thin angle identities (`id,item_id`), so supplements cannot revive a manual hide and deduplication makes the same choice as `orderedPublicItems`. The shared public overlays, brand, series and category functions select at most twelve records. One bounded additional read returns the real complete angle paths for only those selected database IDs, and rejects a changed angle count. Synthetic reviewed supplements retain their existing approved source. No full-row hydration round trip is added.

The response uses an explicit card-field allowlist and `no-store`. It has no price or inventory fields, no HTML or SEO source, no new data cache, and no service-role path. Missing/incomplete reads fail closed and leave the existing full read as fallback. No migration, write, queue, sync or paid service is involved. As with the existing API, a read is a fresh snapshot, not a transaction spanning every source.

The client starts the existing complete read concurrently, so a slow/failed first-page read cannot delay it. A complete response wins over a late partial response; unmount aborts both. The first-page timeout is three seconds. A failed full read retains a successfully loaded first page with an explicit retry message. The total comes from the full fresh selection, not twelve. Filters, pagination and modal/colour controls stay disabled until the complete payload arrives, but card controls remain rendered at the same dimensions. Layout-only swatches for those first cards are derived from the complete filtered identity projection, with the same verified colour labels/hex/cover paths as the complete response. Purchase links work immediately. Exact-SKU decoding and complete same-item angle fallbacks are unchanged. A query change via browser history cannot display the previous filtered subset, and Back restores scroll only after the complete read.

The Swiper now has a selection-based key for this gallery client. Expanding twelve records to the complete selection does not recreate the Swiper, the keyed cards or the image owners. A filter, viewport page size or unavailable-media change still resets it; other consumers retain their previous key behavior. Real first-page angle paths preserve `productImageIdentity`, so the image frame is not reset merely because more products arrive.

## Impact matrix

| Consumer | Change | Required acceptance |
| --- | --- | --- |
| Gallery default | Early bounded response, then original full response | Exact initial twelve, same first image, complete total, one complete fetch, decoding, desktop/mobile |
| Brand/category/series URLs | Existing selection functions reused | Exact ordered IDs against full response, invalid filter fallback, empty results |
| Pagination and filters | Temporary disabled state only during partial load | Full controls restored, next/previous, filters, reload |
| Product modal and store navigation | Same hydrated exact records | Angles, color SKU, specs and exact shop variant, Back |
| Shared `CategoryNav` / `CarouselGrid` | Optional props default to old behavior | Other consumers unchanged, no CSS changes |
| Full public API and authenticated admin | Default read behavior retained | Existing tests, no partial admin snapshot |

## Validation status

Unit tests cover twelve-item ordering, angle-count duplicate choice, filters, incomplete thin reads, manual inactivity/publication checks and exclusion of commerce/source HTML fields. Existing tests protect public read isolation, manual hides, purchase links and decoding. Preview browser acceptance and Claude's read-only timing review are required before requesting release. A successful build alone is not performance evidence.

Claude's review of `0bbf7ab` verified two regressions: the first image was removed/recreated when the full data arrived, and its height grew by35px. The card key/owner changed because the initial response had no angles; the parent Swiper key also changed when the item list expanded. Removing controls during pending changed the box height. The current revision addresses all three causes: real selected angle paths, stable selection key, and disabled controls with the complete swatch layout. Release acceptance must verify same DOM image node, no return to hidden, identical image rectangle, no transition layout shift and no later product LCP caused by the full response. Do not claim this from unit tests alone.

The first prototype `e8d939d` was not accepted for performance: warm first-page TTFB was about 2.44 seconds, including 0.97 seconds for a correlated aggregate query and 0.74 seconds for a second hydration read. The full API won that race. The revision replaces the correlated aggregate with complete thin angle identities and removes the second round trip. That revision alone still lost: `8cd0933` first-page TTFB was 2.70 seconds versus 0.86 seconds for the full API. Response headers proved the first-page function ran in `iad1`, whereas the existing full API ran in `syd1` near the database. The new public read is now configured for the same existing `syd1` location. No held synchronization function, cron, queue, database or worker region was changed. A regression assertion protects this public read colocation. Do not cite either earlier prototype as a speed improvement; remeasure the colocated revision.

Compare Preview timing under the same conditions as PR260. Record first-page/full API durations and sizes, first card paint and LCP separately. An improved discovery time is not proof of mobile LCP improvement. Physical iPhone testing is separate from browser mobile width. Preview authentication must remain enabled.

Rollback: keep production on PR260; do not merge this branch without exact-release approval.
