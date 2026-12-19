# Round191 — fail-closed member profile visibility — 19 December 2026

**Scope:** member-discovery privacy projection only.  
**Status:** source/test patch on a clean branch; pending exact-head CI and merge.

## Finding

The Round189 projection excluded an explicitly private profile, but treated an absent or unrecognized profileVisibility value as discoverable. New Mongoose records receive the schema default of members, but legacy/plain-object records without that value could still expose identity fields in the projection. The safe behavior is to require an explicit members visibility value.

## Change

- Changed projectDiscoverableMember to return null unless profileVisibility is exactly members.
- Updated the shared discovery test fixture to explicitly declare members visibility.
- Added regression coverage for missing and unknown visibility values.
- Existing field-level consent remains default-deny; internal account identifiers and non-allowlisted fields remain excluded.

## Validation

The tenant-query safety workflow runs the dependency-free member privacy and tenant contract suite. The final PR head must pass this workflow and recovery documentation governance before merge.

## Boundary

This is a privacy projection hardening, not route/UI integration. Authenticated discovery routes, tenant/chapter authorization at route level, audit/outbox, frontend consent controls, live MongoDB/API tests and browser E2E remain outstanding. Production remains NO-GO.
