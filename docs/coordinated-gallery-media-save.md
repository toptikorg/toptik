# Coordinated gallery edits without worker wakeups

Authenticated administrators can send `x-toptik-sync-wakeup: none` to the existing
single-image media-review POST and carousel PUT. Other values are rejected; an
absent header preserves existing behaviour.

The review still validates exact SKU/variant/item identity, stable native media,
decoded bytes, the deny list and signed private receipt. With this header it only
stores that receipt: it does not enqueue media work or call the global scheduler.
The catalog PUT still validates the reviewed sources and performs its existing
atomic version-checked save with the verified actor. It does not call either
global scheduler. Existing database outbox/queue triggers are unchanged, and
already scheduled workers are not cancelled or disabled by this header.

This is not permission to override a hold or retry a denied signing action.
Use only for explicitly authorized products and images, after backing up their
native and gallery states. Do not change synchronization flags, claim or drain
unrelated work, reset baselines or write gallery tables directly. Read the public
API and verify desktop/mobile rendering afterwards. If the existing review or
save refuses an image, retain the hold and report its exact failure.

No migration, environment change or public UI change is required. Rollback is a
focused revert of this change; existing reviews, audit history and queues remain.
