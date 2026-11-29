# AMMB Source Recovery and Import Checklist

The full recovered archive must be imported into this repository. The current repository bootstrap is not the full application.

Archive integrity is verified with SHA-256:
86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4

Expected archive: AMMBureau_iteration16_recovery_2026-11-29.zip

Expected workspace: AMMBureau_iteration16_workspace

Transfer/import steps:
1. Download the archive from the recovery conversation.
2. Verify its SHA-256 matches the value above.
3. Extract workspace contents directly into repository root (do not retain the outer archive wrapper folder).
4. Review environment/example config and exclude any secrets or personal information.
5. Preserve source code, docs, tests, CI configuration, Docker configs, and scripts.
6. Commit/push the full source.
7. Verify GitHub contains the expected tree and files.
8. Run the complete CI/build/test verification and update docs with actual results.

Status: BLOCKED — connector cannot transfer local ZIP/files in bulk in this session.
