# Routine media review holds

The daily `recover_toptik_media_work` safety sweep used `enqueue_routine` to turn both `done` and `review` rows into fresh `pending` work. A product parked at `MEDIA_REVIEW_REQUIRED` therefore lost its visible error and was attempted again without a new event or review. The exact old SQL reproduces this in six regression cases.

The forward migration changes only the private routine helper: create a missing row or requeue a completed row. Preserve review, pending, processing and failed rows byte-for-byte, including evidence, generation, timestamps, claims and counters. Return true only when the insert/update actually queued work. Keep its invoker/search_path/ACL contract.

Normal event and signed-review entry points are unchanged. A newly validated event or server-verified review can still enqueue a held product, and ordinary reconciliation must still pass identity, publication, exact-media review and all transport gates. The migration does not approve photos, resolve JNV05, publish hidden products, replay queues, upload/delete files or resume the held legacy color warmer.

Validation: real offline PGlite journal/queue SQL; 14 tests, including six failures against the old function and successful event/review recovery, disabled eligibility and ACL preservation. Historical queue suites also run against the forward migration via `npm run test:media-queue-upgrade`. No hosted DB was modified during development.

Deployment: owner approval for this release and its SQL migration is required. After approval, capture queue status/generation/evidence and the existing function definition before applying this single migration. Read back the definition and ACL; verify held rows remain unchanged. Do not call a worker/recovery merely to demonstrate the fix while the coordination hold applies. The next scheduled sweep is checked read-only for hold preservation.

Rollback reference: the prior function is in `20261008_media_queue_priority.sql`; reverting it reinstates the unwanted daily review retries. Prefer a forward correction if a deployment issue occurs. No queue rows or signed reviews are deleted by this release.
