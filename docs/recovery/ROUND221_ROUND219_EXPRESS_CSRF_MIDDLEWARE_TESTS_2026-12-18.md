# Round221 — Express CSRF middleware behavior tests

Date: 18 December 2026
Status: sequential recovered-candidate patch; **not canonical application integration**.

## Exact lineage

- Base candidate: exact Round23 archive SHA-256 `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` plus Round219 patch SHA-256 `859491ceecd5153d78b7e5449d6621f1fbc0bded63024b3befdc7b4db75933de`.
- Round221 patch: `recovery/patches/ROUND221_ROUND219_EXPRESS_CSRF_MIDDLEWARE_TESTS.patch`.
- Locally replay-tested patch SHA-256: `a0424725523c5e3695b40f277ec765c8c19b7100d465cb1172eab4127705c823`; 6,591 bytes.
- Locally replay-tested patch Git blob SHA: `71b629fb60e8865fc06ea11b45b5f8a6fcd76503`.
- Current repository-stored patch blob SHA: `60038d8bee315ab3f3b73c087a6693c643a183df`. It differs from the local replay-tested blob. Exact stored-artifact replay is therefore **not verified**.
- The locally generated patch passed incremental `git apply --check` and `git apply` after Round219 on a second fresh exact Round23 extraction; four changed paths were byte-compared against the prepared candidate.
- PR #149 remains a draft integrity hold. Do not merge or promote until the repository blob is byte-identical to the local patch and independently replayed.

## Implementation and test improvement

Round219 tested the pure CSRF origin decision helper and asserted middleware placement. Round221 extracts the Express middleware factory into the same dependency-free module and directly exercises it with Express-compatible request/response stubs.

Coverage now verifies:
- cookie-authenticated mutation with missing Origin returns HTTP 403, emits the CSRF error body and does not call `next`;
- valid cookie-session Origin calls `next`;
- safe GET and bearer-only requests call `next`;
- middleware remains registered before JSON body parsing.

## Verification

- Focused CSRF tests: **9 passed, 0 failed**.
- Full Round23 candidate offline suite after Round219 + Round221: **255 passed, 0 failed, 0 skipped**.
- Replayed Round219 and Round221 sequentially onto a second fresh exact Round23 archive extraction, byte-compared all four Round221 paths and reran the full suite: **255 passed, 0 failed, 0 skipped**.
- This test invokes the middleware function directly; it is not a live Express server or network HTTP integration test.

## Promotion boundary

Round221 is a patch-on-patch candidate. Apply only after the exact Round219 patch to the exact Round23 archive. It must not be applied to a different source snapshot or canonical preview workspace. Full dependency install, TypeScript/Vite/server build, live Express/MongoDB, authenticated browser E2E and deployment remain outstanding. Production remains **NO-GO**.


## Repository artifact integrity caveat

The local patch SHA-256 and Git blob SHA above identify the locally generated, sequentially replay-tested patch. The GitHub-stored patch blob currently has a different Git blob SHA. The repository artifact must be replaced with byte-identical bytes and independently replayed before promotion. PR #149 remains a draft and must not be merged in its current state.
