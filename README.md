# Africa Muslim Marriage Bureau (AMMB)

## Repository recovery and verification status — 2 December 2026

The project has multiple recovered source archives. The Iteration 16 recovery archive contains 163 files (2,229,588 uncompressed bytes; SHA-256 `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4`). The Round 20 archive contains 233 files (2,063,948 uncompressed bytes; SHA-256 `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`).

These archives are materially divergent: 114 shared relative paths, 66 changed shared files, 119 Round 20-only paths and 49 Iteration 16-only paths. Do not overwrite one archive with the other or assume the latest filename is canonical. See [Archive Comparison and Reproduced Tests](docs/ARCHIVE_COMPARISON_AND_REPRODUCED_TESTS.md).

**The complete application source is not yet verified in this GitHub repository.** This repository currently contains recovery documentation and audit records, not the verified full application tree. The connected GitHub file operations can edit individual text files but cannot bulk-push the recovered source archives.

## Reproduced offline test result

The Round 20 archive was extracted and `npm run test:offline` was independently executed using Node.js v22.16.0 and npm v10.9.2:

- 244 passed
- 0 failed
- 0 skipped

This is an offline source/contract test result only. It does not establish a successful production build, live MongoDB/API operation, browser E2E, or production readiness.

## Outstanding release blockers

The Round 20 build log reports missing `vite/client` type definitions. Its runtime preflight reports 0/15 passed: required packages and lockfile are missing, container/MongoDB/ClamAV tools are unavailable, and registry DNS was refused. Live integration verification remains outstanding.

**Production status: NO-GO** pending canonical source reconciliation/import, reproducible dependencies, successful build, live database/API/browser tests, and security/privacy/operations release gates.

## Documentation

- [Documentation Index](docs/INDEX.md)
- [UMMB Learnings and AMMB Product Requirements](docs/UMMB_LEARNINGS_AND_AMMB_PRODUCT_REQUIREMENTS.md)
- [Documentation Audit Register](docs/DOCUMENTATION_AUDIT_REGISTER.md)
- [Archive Comparison and Reproduced Tests](docs/ARCHIVE_COMPARISON_AND_REPRODUCED_TESTS.md)
- [Recovery Status](RECOVERY_STATUS.md)

## Security

Never commit real credentials, production environment files, tokens, database passwords, private keys, or personal data. Use example placeholders only.
