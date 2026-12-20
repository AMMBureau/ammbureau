# Round261 — frontend preview-role authorization disclosure

Date: 20 December 2026

## Change

The preview workspace exposes a role selector so reviewers can inspect role-specific navigation. The selector previously had the accessible name `Preview role`, which did not itself explain that the control was only a local preview affordance. It now has an explicit accessible name stating that changing the preview role changes navigation preview only and does not grant permissions.

A focused frontend contract test guards this wording. No authentication, role assignment, authorization, tenant membership, or server permission behavior is implemented or implied by this UI change.

## Verification boundary

- This is a narrow UI-truthfulness and accessibility-label correction.
- The frontend remains a preview workspace; the role selector is not an identity or authorization control.
- The dedicated frontend build/navigation workflows and recovery-governance workflow must pass on the PR head and after merge.
- No live API, authenticated browser session, backend authorization, or production readiness is claimed.
- Production remains **NO-GO** pending complete source integration and full-stack/runtime acceptance.
