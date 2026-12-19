# Round221 — Express CSRF middleware behavior tests

Date: 18 December 2026
Status: sequential recovered-candidate patch; **not canonical application integration**.

## Exact lineage

- Base candidate: exact Round23 archive SHA-256 `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` plus Round219 patch SHA-256 `859491ceecd5153d78b7e5449d6621f1fbc0bded63024b3befdc7b4db75933de`.
- Round221 patch: `recovery/patches/ROUND221_ROUND219_EXPRESS_CSRF_MIDDLEWARE_TESTS.patch`
- Patch SHA-256: `bba469f09705625ea4a5928d3cea3b44a601ff0b2ac6700aa9ef98eed51d54df`
- Size: 6,593 bytes; 132 lines.
- Incremental application after Round219 passed `git apply --check` and `git apply` on a second fresh exact Round23 extraction.
- Four changed paths were byte-compared against the prepared candidate after sequential replay.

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

The locally generated Round221 patch passed sequential `git apply --check`, application, four-path byte comparison and the 255-test rerun. However, the GitHub-preserved patch blob currently has Git blob SHA `6f572ed7e8ead8611b92653598f7fcc52ce48d07`, while the local patch file's Git blob SHA is `20503a1fe43d5bc21d1e44107c5fdabc2c68431e`. These do not match. Therefore the exact repository-stored patch bytes have **not** passed replay verification and must not be promoted. The SHA-256 above identifies the local generated patch, not the current repository blob. PR #149 remains open pending replacement with a byte-identical artifact and independent replay.
