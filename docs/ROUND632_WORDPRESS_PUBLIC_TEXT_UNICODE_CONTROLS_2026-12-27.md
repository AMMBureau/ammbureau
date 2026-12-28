# Round632 — AMMB Connect public-text Unicode controls — 27 December 2026

## Merged increment

- PR #848 merged as `b8782e6b7da7b99d0b30837aef976cf617425fab`.
- AMMB Connect public shortcode/block text normalization rejects C1 control characters, explicit bidirectional formatting controls, and Unicode line/paragraph separators.
- The denylist is precise and preserves legitimate U+200D zero-width joiners in international names.
- Regression tests cover C1, bidi, line and paragraph separators, accepted U+200D, and existing fallback/size cases.

## Exact-head verification

All pre-merge checks passed on PR head `0aeae6ec2b2a7fb88f5696aae46a177b51b79e6d`:

- PHP compatibility checks 7.4, 8.2, 8.3, 8.4, 8.5 and 8.6: run 52203128756.
- Tenant isolation/privacy contracts, recovery documentation invariants and Round118/Round123 recovery artifact integrity: run 52203128743.
- Disposable WordPress runtime, real registration/rendering, official Plugin Check and uninstall isolation: run 52203128756.

## Post-merge verification

Post-merge checks for `b8782e6b7da7b99d0b30837aef976cf617425fab` were queued. At the time this report was prepared, PHP, tenant/privacy, recovery and artifact checks had passed; the post-merge disposable WordPress runtime job remained in progress. Do not treat the post-merge runtime job as complete until its result is confirmed.

## Scope boundary

This is a text-normalization safeguard for the local-only WordPress connector shell. It does not add account linking, authenticated AMMB API calls, WooCommerce integration, member-data synchronization, multisite acceptance, accessibility/localization acceptance, or production readiness. Production remains **NO-GO**.
