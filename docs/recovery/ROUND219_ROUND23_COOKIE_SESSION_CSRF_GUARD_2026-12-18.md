# Round219 — Round23 cookie-session CSRF origin guard

Date: 18 December 2026
Status: recovered-candidate patch; **not merged into canonical application source**.

## Parent and exact replay

- Parent archive: `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip`
- Parent archive SHA-256: `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`
- Patch: `recovery/patches/ROUND219_ROUND23_COOKIE_SESSION_CSRF_GUARD.patch`
- Patch SHA-256: `859491ceecd5153d78b7e5449d6621f1fbc0bded63024b3befdc7b4db75933de`
- Patch size: 12,139 bytes; 144 lines.
- Applied with `git apply --check` and `git apply` to a fresh extraction of the exact Round23 archive. The five resulting paths were byte-compared with the prepared candidate. **Replay passed.**

## Candidate behavior

The Round23 candidate already rejects an explicitly mismatched Origin, but did not fail closed when a browser-cookie-authenticated mutation omitted Origin. This patch adds a small pure helper and Express middleware for that gap:

- Applies to POST, PUT, PATCH and DELETE only.
- Detects the existing `ammb_session` ambient session cookie.
- Requires exact match with configured `CLIENT_ORIGIN` using Origin, or Referer origin when Origin is absent.
- Missing or malformed Origin/Referer fails closed for cookie-session mutations.
- Requests without the ambient session cookie (including explicit bearer-token clients) are not treated as cookie-authenticated CSRF candidates.
- Middleware runs before JSON body parsing.
- Adds the helper's `.d.mts` TypeScript declaration and runtime build-artifact coverage through the existing `server/*.mjs` copy contract.
- Adds `test:csrf` and includes the new test file in `test:offline`.

## Verification

- Focused CSRF helper and middleware-order tests: **6 passed, 0 failed**.
- Full Round23 candidate offline suite after patch: **252 passed, 0 failed, 0 skipped**.
- Full suite rerun after applying the preserved patch to a second fresh exact archive extraction: **252 passed, 0 failed, 0 skipped**.
- Exact patch replay and byte comparison: passed.

## Limitations and promotion gate

These are dependency-free helper/contract tests, not a live Express HTTP test. The complete candidate TypeScript/Vite production build, npm clean install, MongoDB/API runtime, browser authentication E2E and deployment remain unverified. The canonical repository still does not contain the complete recovered product application entrypoint. This patch is preserved as a candidate artifact for sequential reconciliation; it must not be blindly applied to the canonical preview workspace or promoted without source-lineage review and full runtime acceptance. Production remains **NO-GO**.
