# First gallery page, 14 December 2026

Base: PR260, production merge `46b6ad356521e73503e9b8c6017d71cd7011dc8f`.
Owner requested this separate Preview after Claude's V2 performance review. Production release still needs approval of the exact head.

## Data path and boundaries

`GET /api/carousel/first-page` uses the public anon/RLS reader. A fresh identity/filter projection includes inactive records and exact angle counts, so supplements cannot revive a manual hide and deduplication makes the same choice as `orderedPublicItems`. The shared public overlays, brand, series and category functions select at most twelve records. Only those database IDs have their full public rows and complete angles hydrated. Synthetic reviewed supplements retain their existing approved source.

The response uses an explicit card-field allowlist and `no-store`. It has no price or inventory fields, no HTML or SEO source, no new data cache, and no service-role path. Concurrent identity, cover, order or publication changes fail closed and leave the existing full read as fallback. No migration, write, queue, sync or paid service is involved.

The client starts the existing complete read concurrently, so a slow/failed first-page read cannot delay it. A complete response wins over a late partial response; unmount aborts both. The first-page timeout is three seconds. A failed full read retains a successfully loaded first page with an explicit retry message. The total comes from the full fresh selection, not twelve. Filters and pagination stay disabled until the complete payload arrives, avoiding incomplete options and a pagination reset during expansion. Exact-SKU image decoding is unchanged. A query change via browser history cannot display the previous filtered subset.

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

Unit tests cover twelve-item ordering, angle-count duplicate choice, filters, missing count failure, ID-scoped angle reads, concurrent withdrawal/identity/image changes and exclusion of commerce/source HTML fields. Existing tests protect public read isolation, manual hides, purchase links and decoding. Preview browser acceptance and Claude's read-only timing review are required before requesting release. A successful build alone is not performance evidence.

Compare Preview timing under the same conditions as PR260. Record first-page/full API durations and sizes, first card paint and LCP separately. An improved discovery time is not proof of mobile LCP improvement. Physical iPhone testing is separate from browser mobile width. Preview authentication must remain enabled.

Rollback: keep production on PR260; do not merge this branch without exact-release approval.
