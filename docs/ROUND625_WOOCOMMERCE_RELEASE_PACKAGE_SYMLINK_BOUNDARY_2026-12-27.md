# Round625 — WooCommerce release-package symlink boundary — 27 December 2026

## Merged increment

- PR #833 merged as `55681cd76d02ee23e762c5e9dcb5c10cfa7a5061`.
- The deterministic package builder now rejects source-tree symlinks before reading release files, preventing a symlink under the plugin tree from pulling bytes from outside the plugin directory.
- The package verifier now rejects unsafe path forms, encrypted entries, directory entries and non-regular archive entries, including symlinks.
- Added regression coverage for a clean package, a source-tree symlink injection and a crafted ZIP symlink entry.
- Added the regression test to the WooCommerce package CI job.

## Verification

- Exact PR-head workflow `AMMB WooCommerce plugin foundation` run [52162425597](https://github.com/AMMBureau/ammbureau/actions/runs/52162425597) completed successfully.
- Package trust-boundary regression, deterministic double-build comparison, package verification, PHP 7.4/8.3/8.5 lint and WordPress Coding Standards checks passed.
- Post-merge workflows were queued at the time this report was prepared; their completion is not claimed here.

## Scope boundary

This is release artifact integrity hardening only. It does not implement the WooCommerce API connection, authenticated webhook receiver, durable inbox/outbox, registered store-to-tenant mapping, MAC vault credential retrieval, credential rotation/revocation, order/refund/entitlement mappings or live store synchronization. The extension remains a local-only foundation, not a production-ready integration.

The separate WordPress AMMB Connect plugin still requires its own real-core compatibility, multisite, Plugin Check, accessibility, localization, packaging and distribution acceptance. Developer Platform APIs, OAuth lifecycle, sandbox and app publication also remain incomplete.

## Programme and release status

Continue the whole-ecosystem workstreams in parallel. Do not treat this increment as completion of WooCommerce, WordPress, Developer Platform or the full AMMB application. Root full-application build, authenticated API/server runtime, source-lineage reconciliation, live MongoDB/API/browser acceptance, MAC/MAD operations, global audit/outbox and production deployment gates remain open. Production remains **NO-GO**.
