# Product selection before tag readiness

Candidate only. Coordinated release with the product layout of theme 188831006970.
Do not publish either side before owner approval for the exact versions.

## Boundaries

* When a public journal or carousel link is activated before the landing tag responds to get, an inline capture listener adds the usual public origin and an ephemeral fragment. It never cancels the click. The hydrated listener ignores that same event. A ready tag keeps the existing path.
* Only a real product navigation from the landing origin can consume the marker. The store restores the original fragment with replaceState before its other scripts. No shopper, analytics ID or consent value goes into the URL. Private pages, previews, direct traffic, reload and Back are not sources.
* The product sends the public fields once to a short-lived frame on the landing origin. It uses origin and window checks in both directions. This keeps landing analytics storage and advertising restrictions isolated from the Shopify Google integration. No extra page_view. A missing or negative privacy signal defaults to denied. The product page itself never calls gtag or modifies consent. Receipt depends on successful product navigation with referrer, working scripts and tag availability. There is no retry or claim of guaranteed network delivery.
* A ready visitor uses the existing source tag. An early visitor who never reaches the store cannot be counted by this fallback. Continue to count shop page views separately from selections.

## Release and rollback

1. Confirm live base, no unrelated pending Shopify edits and unchanged theme layout. In the product page head immediately after charset and before content_for_header render the snippet from this directory only on product pages outside the editor.
2. After approval, publish and verify that consumer first. It is inert without a marker. Then release the approved landing commit including the static frame and sender. Check the exact production build and the store first on desktop and touch. Check article, promoted link, gallery, regular and delayed script, consent, fragment restoration, Back and reload. One select_item per working selection, one existing Shopify page_view per arrival. No additional scroll from the frame. Stop on rate limit or missing product data. Do not make a purchase.
3. Roll back sender first, then the product-only render and snippet once old clients have drained. Keep all unrelated changes. No store edits to price, inventory, payments, sync or configuration.
