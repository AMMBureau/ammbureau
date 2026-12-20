# Round248 — family-background discovery consent correction (19–20 December 2026)

## Summary

A focused privacy inconsistency was identified in the canonical member-discovery boundary and fixed through PR #177.

Before the fix, the Member model and profile validation accepted the legacy `discoveryFamilyVisible` consent flag, but `projectDiscoverableMember` did not include `familyBackground` in its allowlist or map that legacy flag. The structured `discoveryFieldVisibility` schema also omitted `familyBackground`. Consequently, a member's explicit family-background consent could never be reflected in discovery results.

## Integrated change

- Added `familyBackground` to the discovery projection allowlist.
- Added legacy consent mapping from `discoveryFamilyVisible === true`.
- Added structured `discoveryFieldVisibility.familyBackground` with default `false` in the Mongoose sub-schema.
- Added the matching optional boolean to the strict Zod discovery-visibility schema.
- Added regression coverage for:
  - default denial when no consent exists;
  - structured opt-in;
  - legacy opt-in;
  - explicit structured `false` overriding legacy opt-in.
- Existing private-profile exclusion and response allowlist remain unchanged.

## Pull request and CI evidence

- PR: [#177 — honor explicit family-background discovery consent](https://github.com/AMMBureau/ammbureau/pull/177)
- Branch: `fix/discovery-family-background-consent`
- PR head: `f93a0bda2919d1a90575f38f001245109d85ace8`
- Merge commit: `49a570dd83ccc6946662275fec53eaed1053999f)
- Merge method: squash
- Changed files: four; additions 19, deletions 6.
- [Tenant query safety PR check](https://github.com/AMMBureau/ammbureau/actions/runs/50578411041) — passed on the exact PR head.
- [Recovery governance PR check](https://github.com/AMMBureau/ammbureau/actions/runs/50578411118) — passed on the exact PR head.
- Canonical-main post-merge runs were triggered for the merge commit; see the Actions history for their final results.

## Scope and limitations

This change fixes only the explicit-consent discovery projection inconsistency. It does not certify the full member discovery API, authentication, route authorization, live MongoDB behavior, full application build, or production readiness. It does not make family background discoverable by default.

The whole-project integration, source archive reconciliation, complete authenticated frontend/backend, MAC, autonomous agent, Telegram, and live deployment blockers remain tracked in the existing P0/P1 issues.

## Release gate

**Production remains NO-GO.** This is a focused source-level privacy fix with successful PR-head CI, not whole-platform runtime acceptance.
