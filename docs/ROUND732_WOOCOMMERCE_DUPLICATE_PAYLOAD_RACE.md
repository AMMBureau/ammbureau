# Round732 — WooCommerce duplicate receipt payload race safety

## Defect addressed

The webhook receipt service previously deleted its newly persisted encrypted payload immediately after a MongoDB unique-key conflict, before checking the winning receipt. If an encrypted-payload adapter deduplicates storage by the same delivery key, both attempts may return the same object reference. Deleting the losing attempt's reference would then delete the encrypted object still referenced by the committed receipt.

## Change

On duplicate-key conflicts, the service now loads the winning tenant-scoped receipt first. If the winner references the same encrypted object, the service preserves it. If the losing attempt created a distinct object, it cleans up only that distinct object. A conflicting delivery identity still fails closed; shared object references are not deleted. If no winning receipt can be found, the newly created payload is cleaned up before the original persistence error is rethrown.

## Tests

Added race-path tests for same-reference preservation, distinct losing-object cleanup, and collision preservation. Existing failure-cleanup tests remain in place.

## Boundaries

This protects encrypted object lifecycle around the receipt unique-key race. It does not implement the downstream WooCommerce event processor, order/product synchronization, route mounting, or MAC vault adapter. Those remain separate acceptance gates.


## Merge and CI evidence

- PR #997 merged to `main` at `4ad5eb50c30ed04da140a38d08c1b6f98accff30`.
- All four PR-head checks passed: recovery documentation invariants, tenant isolation/privacy contracts, Round118/Round123 recovery artifact integrity, and frontend build.
- Post-merge checks were queued at the time this evidence note was prepared; verify them before release acceptance.
