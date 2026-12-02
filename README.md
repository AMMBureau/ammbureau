# Africa Muslim Marriage Bureau (AMMB)

## Repository recovery notice — 2026-11-29

The project source was recovered from the ChatGPT Library archive **AMMB Iteration 16**. The recovered workspace contains the Vite/React frontend, Express/TypeScript backend, MongoDB/Mongoose models, scripts, documentation, Docker files, and CI workflow.

**Important:** this repository was previously empty. This recovery bootstrap commit is not yet the complete source-code import. The full recovered archive is available in the ChatGPT conversation as **AMMBureau_iteration16_recovery_2026-11-29.zip** (SHA-256 below). The GitHub connector available during this recovery work can create/edit text files but cannot upload the complete local ZIP or bulk-push binary/source files. No claim is made that the entire project is now on GitHub.

Archive SHA-256:
`86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4`

## Recovered baseline (dated 2026-11-29)

- Iteration 16 recovery snapshot
- 163 files in archive; 2,229,588 uncompressed bytes
- 79 Express routes inventoried
- Offline contract suite: 126/126 passed in that recovery verification
- Full install/build, Vitest, MongoDB integration, E2E, deployment, and remote CI were unverified in that snapshot

Later Library evidence includes audit/remediation rounds through Round 20. Round 20 records 244 offline tests passing but also a blocked production build, dependency preflight 0/15, and open live runtime checks. Those later reports have not yet been reproduced against a canonical GitHub source commit. See [Documentation Audit Register](docs/DOCUMENTATION_AUDIT_REGISTER.md).

## Documentation

- [Documentation Index](docs/INDEX.md)
- [UMMB Learnings and AMMB Product Requirements](docs/UMMB_LEARNINGS_AND_AMMB_PRODUCT_REQUIREMENTS.md)
- [Documentation Audit Register](docs/DOCUMENTATION_AUDIT_REGISTER.md)
- [Recovery Status](RECOVERY_STATUS.md)

## Next required step

Import the verified canonical source workspace at repository root, preserving its files and excluding real secrets, dependency folders, generated build outputs, and environment files. Then verify tree/file count, commit, push, CI, build, tests, and deployment connection. Do not treat this documentation bootstrap as the full source import.

## Security

Never commit real credentials, production environment files, tokens, database passwords, private keys, or personal data. Use example placeholders only.
