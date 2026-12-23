# Retired Urbify bag: collection intro review

Status: PR candidate only. No Shopify theme, collection SEO, price, inventory, URL, or publication changes are authorized by this PR. Merging does not apply the Shopify theme change.

## Source and scope

- Base: `fbed5a9ac230aaf9dc22559efd0a62418681f821`, fetched from `toptikorg/toptik` master on 2026-12-23.
- Live source: MAIN theme `188831006970`, `snippets/tt-collection-intro.liquid`, read through Shopify Admin and reread unchanged before opening the PR.
- Snapshot commit `3968ef8a2a622d3bf29031736c1332b40a2ff856` imports that previously untracked snippet. Its content matches the live source after CRLF-to-LF normalization, including trailing newlines.
- Snapshot SHA-256 after newline normalization: `44e8016cf8a1aa4df614ceb88a21a868e87a32154ab8b6f819a05337054e980c`.
- Candidate SHA-256: `ad3e8e123909b411ea27339ce1d7d2f0391c6822c738701f5946376dc54c8434`.

The second commit changes exactly three text lines relative to the snapshot:

1. `תיקי-נסיעות`: remove the offer for the Urbify 3-way bag; retain the existing Revival bag copy.
2. `samsonite-urbify`: remove the 3-way underseater from the offer; retain the suitcases and 55 cm trolley.
3. `תיקי-סמסונייט`: remove “לצד תיקי הנסיעות Urbify”.

No Liquid conditions, markup, links, historical comparisons, shipping wording, product data, prices, inventory, or URLs change. The remaining color-count and shipping statements are inherited from the live source; this narrow change does not revalidate or broaden them. A second copy reader confirmed that the proposed copy no longer offers the 3-way Urbify bag.

Verified source state: KO709011 is ARCHIVED; KO701011 and KO704011 are DRAFT, all with null onlineStoreUrl. The existing Urbify collection's ten ACTIVE products are suitcases/trolleys. The previously authorized archive is a separate completed change.

## Validation and limits

- `npm test`: 2,745 passed, 66 skipped, zero failures.
- `npm run lint`: zero errors, two existing warnings in `scripts/verify-existing-media-25mp-sql.mjs`.
- `npm run build`: completed successfully on the isolated worktree without production credentials.
- Liquid validator: valid with 13 existing hardcoded-route warnings on unchanged lines 113 and 117. The repository is a partial theme snapshot and lacks `shopify/locales`; the validator reports resource-loading warnings. This is not a full-theme Theme Check acceptance.
- Isolated LiquidJS rendering: 52 handle contexts, exactly the requested three changed, 49 unchanged, identical anchor destinations for every context.
- Isolated headless Edge renders: before/after at 1440 and 390 CSS pixels for all three affected contexts, 12 screenshots, no horizontal overflow. Six after screenshots inspected. These use a local RTL container, not the complete Shopify theme, product grids, navigation, or checkout.
- No Shopify draft was created or changed. No store/Shopify Preview is claimed. A Vercel Preview does not exercise this Liquid snippet.
- The previous direct public collection requests returned HTTP 403. Public HTML, actual store desktop/mobile behavior, and any physical phone remain NOT TESTED for this proposed change.

Evidence is kept outside Git at `work/ko709011-removal-20261223/copy-audit/` in the TopTik project workspace: source JSON/snapshot, `render-preview.cjs`, `render-acceptance.json`, before/after HTML and screenshots, and npm/Liquid logs. Only this release note and the candidate snippet are part of the PR.

## Separate SEO proposal, not applied

Collection `512036077818`, handle `samsonite-urbify`:

- Proposed title: מזוודות סמסונייט אורביפיי (Samsonite Urbify): מזוודות בד וטרולי 55 ס״מ
- Proposed description: מזוודות רכות וטרולי סמסונייט Urbify במבחר גדלים וצבעים. השוו בין הדגמים והמשיכו לרכישה עם משלוח חינם לכל הארץ.

If separately authorized, back up both current SEO fields, update them together through Shopify's collection SEO interface/API, then reread both fields and inspect the public title/meta description, canonical, and unchanged collection URL. Do not replace the collection body or infer that a Git merge applies these fields.

## Before any future Shopify release

1. Obtain approval for the specific PR/release and the separate Shopify write scope. Current authorization is to open this PR only, not merge or publish it.
2. Reread the current MAIN theme ID and the exact snippet; compare against the snapshot. If any unrelated source changed, reconcile only these three clauses rather than uploading the old full file.
3. Back up the then-current snippet, apply the three replacements only in an authorized unpublished theme, and inspect the actual three collection pages on desktop and mobile. Keep the current collection/product URLs and all other theme files intact.
4. Publish only after the matching approval and verify those same pages. Never publish an entire stale theme to apply this snippet.
5. Roll back only the three clauses using the fresh pre-release backup if authorized. Do not reverse the archived product status or restore old prices/inventory.
