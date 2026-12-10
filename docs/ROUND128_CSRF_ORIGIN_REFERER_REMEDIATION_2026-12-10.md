# Round128 — Cookie-session CSRF Origin/Referer Guard

**Date:** 10 December 2026  
**Project:** AMMB / Africa Muslim Marriage Bureau  
**Repository:** `AMMBureau/ammbureau`  
**Status:** Isolated source candidate; not merged into canonical `main`; not deployed.

## Finding

The candidate API had a global check that rejected an explicit `Origin` value different from `CLIENT_ORIGIN`, but it accepted unsafe cookie-authenticated requests when the `Origin` header was absent. It did not use `Referer` as a fallback. This left a CSRF gap for browser session-cookie mutations when both headers were missing.

## Remediation

- Added `server/csrfOrigin.mjs` and its TypeScript declaration.
- Applied the guard immediately after CORS and before API routes/body parsing.
- For cookie-authenticated `POST`, `PUT`, `PATCH`, and `DELETE`, require an exact configured `Origin`; when `Origin` is absent, require a valid same-origin HTTP(S) `Referer`.
- Fail closed for missing, malformed, opaque, or cross-origin origin evidence.
- Continue rejecting explicit mismatched `Origin` values for all methods, including bearer-token requests.
- Do not require browser origin headers for bearer-only state-changing requests.
- Keep `GET`, `HEAD`, and `OPTIONS` exempt from the mutation check.
- Match the configured session cookie name exactly; an empty bearer value does not bypass the cookie guard.
- Added ten focused tests covering configuration, valid Origin, Referer fallback, missing/malformed/mismatched headers, bearer-only clients, safe methods, cookie-name boundaries, and middleware registration order.
- Added the focused suite to `npm run test:offline`.

## Verification

- Full offline candidate suite: **268 passed, 0 failed, 0 skipped**.
- Fresh sequential replay: Round125, Round126, Round127, then Round128 all applied cleanly to the recovered Round23 archive.
- The five Round128-changed files were byte-identical after replay.
- JavaScript syntax: **75 .js/.mjs files passed**.
- `git diff --cached --check`: passed.
- Round128 patch SHA-256: `0452305156a6faa9a9a5cac7425253d27d51e626b326a3431d47dba8943f4fe4` (15,351 bytes).

## Provenance

- Recovered Round23 candidate archive: `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip`.
- Archive SHA-256: `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`.
- Round23 manifest identifies the Round20 parent archive SHA-256 as `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`.
- Applied prior candidate patches in sequence: Round125 `22edc10121f87d4a874c99366d5813124df81bf33ea1ec686cf094539eb619e2`; Round126 `e2ff8bcacd1e19544d4aa29b2847a06fe78a69373eaaf8a00531f84a8fdad448`; Round127 `1ee20ab0c2cdd436fac95f9b432b4342a12c0ed0b408935f6b469200a65eb604`.

## Environment and release blockers

- Runtime preflight remains **0/15 passed; 15 blocked**: required local dependencies and lockfile are absent; Docker, Podman, MongoDB tools and ClamAV are unavailable; npm registry DNS returns `ECONNREFUSED`.
- Build attempt remains blocked at `TS2688: Cannot find type definition file for 'vite/client'`.
- No live HTTP/browser CSRF integration test, live MongoDB/API test, dependency installation, TypeScript/Vite build, or deployment is claimed.
- This patch is a candidate artifact only. It has not been applied to canonical application source in GitHub `main`, merged, or deployed.
- Production remains **NO-GO** until source lineage is reconciled, the dependency/build/runtime pipeline is restored, and all release security/privacy acceptance gates pass.
