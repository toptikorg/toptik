# Gallery performance, measurement and contextual links

Base: origin/master 96dad97. Codex owns code; Claude reviews without parallel edits.

## Root cause and implementation

The first attempt at server payload hydration (3d2dc69) was rejected after Claude measured an approximately 2.2 MB HTML response and late image discovery. It is not a release candidate.

The revised implementation preloads ONLY the default first product image before rendering the gallery shell. A five-minute cache stores just that image URL hint, never a payload, price or availability. The existing catalog fetch and no-store API remain intact, as do browser URL filters; the page does not read searchParams on the server. A stale hint may prefetch an unused image but cannot render a product or override current filtering. The server hint and client use the same ordering and exact-image candidate helper. One first card gets high fetch priority; all images retain exact-item decoding and fallback protections. Shopify CDN width selection changes only the same asset's delivery size. Locked card CSS is unchanged.

## Acceptance matrix

For desktop and mobile browser viewports, cover default Mandarina, Samsonite, Bric's, all brands and Knirps if available; category and series query filters, empty and unavailable states, first product image load/decode, product details, colour navigation, store destination, Back and restored filters. Check brand switching, filter reset and absent/unknown query values. The default first image preload must appear early in server HTML, without the full catalog payload; /api/carousel remains a fresh client request. No claim of physical iPhone testing.

Check /journal and /carousel have one contextual /knirps link in the guide index. Check four umbrella articles contain one relevant /knirps link. Check the reviewed Intuo related links resolve to the requested article with no duplicate related slugs. Preserve canonical/index settings.

Measurement: validate source_path/video_id custom dimensions only against their existing safe event parameters, after checking current GA4 definitions for duplicates. Do not alter consent, UTM, measurement IDs or linker settings based on a missing Shopify debug hit. Cross-stream attribution remains an independent acceptance item until a real observed hit supports comparison.

## Release status

Work in progress, not published and not verified live. Preview acceptance and explicit approval of the concrete release are required by repository AGENTS.md lines 19 through 25. Production acceptance then requires the merged commit, Ready deployment and fresh public desktop/mobile checks. Roll back through a reviewed revert of the release commit, never by restarting held synchronization.
