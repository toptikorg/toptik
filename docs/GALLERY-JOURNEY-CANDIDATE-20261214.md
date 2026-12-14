# Gallery speed and measurement candidate, 14 December 2026

Base: production `ffbf4dd755048a11cea9820be8bd281af96dd285`.
Status: unpublished candidate. Tal must approve the exact final head.

## Scope and transitions

* First-page public angle identity projection: serial pages become bounded parallel fresh reads. Existing count, duplicate and completeness validation remains authoritative. Selected actual angle reads and exact-SKU decode gate remain unchanged. Full public catalog and raw admin use their original reader. No database, synchronization, inventory, price, worker, scheduler or cache changes.
* Loading to first cards: reserve a viewport-sized loading region with the real body's width/top edge. No product geometry changes. Loading, empty, unavailable and loaded states must remain usable at desktop and mobile widths.
* Partial to complete catalog: retain the status row and its minimum height. Failed full read keeps its retry control; successful full read clears only the text. Cards and Swiper must remain mounted.
* Analytics on public landing routes: use the Shopify web stream `G-PEB07Y1DRC`, with explicit `send_to` for each event, rather than dual sending. Consent choice, advertising denial, public-host guard and sanitized parameters remain unchanged. No analytics in Preview.

## Measurement migration

The property stays `558382485`. The old gallery stream and all historical events are retained. Historical property-level reports can include both streams; stream-specific reports must account for the release boundary. Do not merge or rewrite historical events, delete the old stream, add internal UTMs, fabricate purchases, or loosen consent to test this.

Read-only live desktop and mobile navigation verified the same client ID but different session IDs across the two existing streams. This is expected with separate stream cookies, not evidence that the store has no analytics. Store collection was observed at `https://analytics.google.com/g/collect`; the earlier google-analytics.com-only diagnostic was insufficient. Google recommends one web stream for a consistent journey: https://support.google.com/analytics/answer/9679158 and https://support.google.com/analytics/answer/10071811 .

The candidate can be checked offline for event destination, single initialization, consent and parameter minimization. Actual shared-session collection and processed purchase attribution remain pending the approved production release and genuine customer data. A successful collect request or a historical revenue total is not attribution proof.

## Acceptance and limitations

Before approval: tests, lint, build, protected Preview, default/filtered catalog, first/full transition, first-page failure/full fallback, angles, purchase/back, status geometry, desktop and mobile viewport. Claude reviews the performance changes read-only.

After approval only: exact master head, ready Production deployment and public domain; repeat acceptance, verify single intended event destinations and client/session continuity without persisting identifiers; later inspect processed data. Public PageSpeed LCP/CLS require repeat comparable runs. Do not claim an LCP gain from hidden-window timing or server concurrency alone.

External evidence: `toptik-co-il/work/seo-fixes-20261214/next-performance/`. No personal identifiers are stored.
