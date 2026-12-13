# Gallery performance, measurement and contextual links

Base: origin/master 96dad97. Codex owns code; Claude reviews without parallel edits.

## Root cause and implementation

The interactive catalog began fetching only after hydration. ServerCarousel now reads the existing public payload and streams the client with initial data and URL filters. A request-scoped React cache shares this same read with the crawlable store index. No persistent stale catalog cache, worker, media queue, price or availability mutation is introduced. One first card gets high fetch priority; all images retain exact-item decoding and fallback protections. Shopify CDN width selection changes only the same asset's delivery size. Locked card CSS is unchanged.

## Acceptance matrix

For desktop and mobile browser viewports, cover default Mandarina, Samsonite, Bric's, all brands and Knirps if available; category and series query filters, empty and unavailable states, first product image load/decode, product details, colour navigation, store destination, Back and restored filters. Check brand switching, filter reset and absent/unknown query values. The first image request must appear in server HTML and no post-hydration /api/carousel request may duplicate an initial payload read. No claim of physical iPhone testing.

Check /journal and /carousel have one contextual /knirps link in the guide index. Check four umbrella articles contain one relevant /knirps link. Check the reviewed Intuo related links resolve to the requested article with no duplicate related slugs. Preserve canonical/index settings.

Measurement: validate source_path/video_id custom dimensions only against their existing safe event parameters, after checking current GA4 definitions for duplicates. Do not alter consent, UTM, measurement IDs or linker settings based on a missing Shopify debug hit. Cross-stream attribution remains an independent acceptance item until a real observed hit supports comparison.

## Release status

Work in progress, not published and not verified live. Preview acceptance and explicit approval of the concrete release are required by repository AGENTS.md lines 19 through 25. Production acceptance then requires the merged commit, Ready deployment and fresh public desktop/mobile checks. Roll back through a reviewed revert of the release commit, never by restarting held synchronization.
