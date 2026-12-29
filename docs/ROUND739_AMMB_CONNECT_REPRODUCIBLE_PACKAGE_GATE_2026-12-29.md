# Round739 — reproducible AMMB Connect package gate

**Date:** 29 December 2026  
**Workstream:** AMMB Connect WP1.1 / issue #654  
**Status:** Package build script and CI job added; exact PR-head validation pending.

## Change

Added `integrations/wordpress/package-ammb-connect.sh` and a dependent `package-artifact` job to `.github/workflows/ammb-wordpress-plugin.yml`.

The package builder:
- Requires the plugin header version and WordPress readme stable tag to match.
- Uses an explicit six-file release allowlist for the v0.1.0 alpha plugin.
- Explicitly excludes the plugin's developer README and smoke-test harness from the distributable ZIP.
- Fails closed if any new file, unclassified file or symlink appears in the plugin tree until the manifest is reviewed.
- Requires every included/excluded path to be tracked in Git.
- Normalizes file modes and timestamps, sorts archive entries, builds the ZIP twice and requires byte-for-byte equality.
- Tests ZIP integrity and exact archive entry names before copying the artifact to the requested destination.
- Uploads the verified alpha package as a short-retention CI artifact after both the PHP/WPCS and real WordPress runtime jobs pass.

## Package boundary

The archive contains only:
- `ammb-connect.php`
- `includes/class-plugin.php`
- `readme.txt`
- `uninstall.php`
- `blocks/portal/block.json`
- `blocks/portal/index.js`

It does not include tests, development configuration, repository documentation, secrets, member data or unrelated repository files.

## Acceptance boundary

This gate establishes a deterministic, explicitly bounded build artifact when CI passes. It does not establish WordPress.org manual approval, accessibility/keyboard/screen-reader acceptance, RTL/localization acceptance, OAuth/API readiness, member portal readiness or production readiness. AMMB Connect remains a local-only alpha and all remote member features remain disabled.

## Manifest hardening observed during CI

The first two package-gate runs correctly failed closed rather than silently shipping an unreviewed tree:
- CI identified a tracked regression test that was not yet classified; it was explicitly added to the excluded developer-test list.
- CI then identified an obsolete excluded path that was not tracked; the nonexistent path was removed from the manifest.

The current manifest therefore contains only tracked package inputs and tracked developer-test exclusions. The final exact-head package build and artifact upload must pass before this gate is accepted.

## Final verification handoff

PR #1007 is the fresh pull-request verification branch carrying the corrected Round739 package manifest. Acceptance still requires the WordPress runtime and reproducible package-artifact jobs to pass on that exact head; no merge or release is authorized by the package script alone.
