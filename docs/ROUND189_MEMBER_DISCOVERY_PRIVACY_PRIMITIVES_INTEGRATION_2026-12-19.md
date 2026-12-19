# Round189 — member discovery privacy primitives integrated on canonical main

**Date:** 19 December 2026  
**Repository:** `AMMBureau/ammbureau`  
**Canonical base:** `a0bb17ae3ce8e1d4a86555b9233af54e9f753a21`  
**Status:** source primitives integrated; route, frontend and live runtime integration remain outstanding.

## Change merged

PR [#114](https://github.com/AMMBureau/ammbureau/pull/114) rebuilt the privacy-only portion of the former PR #88 on a clean branch from current `main`. It deliberately did not copy the old branch's stale tenant/model source tree.

Merge commit: `a0bb17ae3ce8e1d4a86555b9233af54e9f753a21`.

The merged files are:
- `server/memberPrivacy.mjs`: explicit discovery-field allowlist, private-profile exclusion, default-deny field projection and literal-safe filter escaping.
- `server/memberPrivacy.d.mts`: TypeScript declarations for the privacy projection and filter helpers.
- `server/validation.ts`: registration/login/profile validation and a separate partial profile-update schema.
- `scripts/tenant-query-safety-tests.mjs`: dependency-free regression tests added to the existing current-main workflow entry point.

The privacy projection exposes identity fields plus only individually consented discoverable fields. It excludes internal account identifiers and private/moderation/tenant fields. Legacy consent is limited to the previously defined bio, deen-values and marriage-goals fields. Private profiles remain excluded regardless of individual field flags.

## Exact-head validation

- Tenant query safety workflow [#50428430552](https://github.com/AMMBureau/ammbureau/actions/runs/50428430552): **25 passed, 0 failed** on PR #114 final head.
- Recovery governance workflow [#50428430556](https://github.com/AMMBureau/ammbureau/actions/runs/50428430556): **passed**.
- Current-main recovery governance workflow [#50428492888](https://github.com/AMMBureau/ammbureau/actions/runs/50428492888): **passed** after merge.
- The final PR head was `904cb868b96c368d76b004ea75d0ae41a1fd0e6a`; merge commit is `a0bb17ae3ce8e1d4a86555b9233af54e9f753a21`.

An intermediate test assertion failed because it expected the visibility flags at the wrong schema level. The assertion was corrected and the exact final head passed 25/25. This history is not counted as a current failure.

## Explicit non-claims and remaining integration

This change does **not** make member discovery operational. Still outstanding:
1. Wire the projection into authenticated member discovery/list/search API routes.
2. Enforce server-derived tenant/chapter scope and authorization on every query and response.
3. Integrate profile-update validation into authenticated profile routes; validate consent changes and withdrawal semantics.
4. Persist consent changes and sensitive reads through the global audit/outbox contract; address issue #32.
5. Reconcile schema/model fields and safe migrations against the full selected application source.
6. Build frontend controls for field-level discovery consent, privacy settings and clear explanations.
7. Add route-level negative tests, disposable MongoDB/API integration, browser E2E and accessibility tests.
8. Restore the complete application dependency manifest and authentic lockfile; `server/validation.ts` imports Zod and is not independently runtime-verified on the current incomplete `main`.

The old PR #88 was closed unmerged because it was based on a stale tenant branch. Its privacy-only changes were selectively rebuilt and merged as PR #114. No superseded tenant source was reintroduced.

## Canonical repository status

- PR #87 tenant-isolation source foundation: merged.
- PR #113 MAC provider-independent architecture/source-lineage records: merged; documentation only, not a live MAC implementation.
- PR #114 member-discovery privacy primitives: merged; source foundation only, not route/UI integration.
- Complete AMMB application/frontend, dependency installation/build, live API/database/browser acceptance, MAC vault/provider adapters, autonomous-agent lifecycle and authenticated staging remain outstanding.
- Production remains **NO-GO**. Offline contract-test success and documentation governance are not production certification.
