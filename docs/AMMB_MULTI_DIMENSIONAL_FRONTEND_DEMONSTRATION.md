# AMMB — Multi-dimensional frontend demonstration

**Recorded:** 2026-12-19  
**Repository:** `AMMBureau/ammbureau`  
**Inspected branch:** `main`

## Purpose

Record the current frontend capabilities shown in the ChatGPT conversation, distinguish the interactive chat demonstration from the actual React application, and track the country-coverage gap identified in Discover.

## Actual repository implementation inspected

The current `frontend/src/App.tsx` on `main` is a React dashboard/navigation shell. It defines these areas:

- Overview
- My profile
- Discover
- Introductions
- Wali & family
- Verification
- Reports
- Services
- Chapters
- Events
- Notifications
- MAC
- MAD
- Audit trail
- Platform settings
- Moderation
- Help & support

The current file provides navigation, role-preview selection (User/Admin/Super Admin), a theme toggle, and preview notices. The Overview metrics explicitly say live profile, introduction, verification, and chapter services are not connected. Non-Overview modules render a generic preview placeholder. The role selector is a UI preview, not authenticated authorization.

## Chat-native demonstration

An interactive demonstration was shown in the conversation to make the multidimensional workspace visible. It included navigation across product areas and simulated states for profile, introductions, verification, Wali connection, discovery, reports, and administrative workspaces.

**Important limitation:** the chat-native demonstration is not the deployed React/Vite application. Its state is local demonstration state only. It does not connect to live member records, APIs, authentication, tenant services, or external providers. Do not report those simulated interactions as production functionality.

## Confirmed Discover country coverage gap

Inspection of `frontend/src/App.tsx` confirms that Discover currently has no implemented country selector or live discovery workflow; it is a placeholder module.

### Required implementation

1. Add a complete searchable country selector covering the 195 commonly recognised countries (193 UN member states plus the Holy See and the State of Palestine).
2. Use ISO 3166-1 alpha-2 codes as stable stored values, with human-readable country names.
3. Support multi-select, removal of selected countries, and an explicit unrestricted/any-country state.
4. Keep territories and dependencies as a separately defined optional extension; do not silently mix them into the 195-country baseline.
5. Add tests asserting the expected country count, unique codes, searchable labels, and selection/clearing behavior.
6. Integrate the selector into the actual Discover filter UI and API contract; do not treat a static demo list as completed integration.
7. Ensure country filters combine correctly with other discovery criteria and are tenant-/authorization-safe.

## Status at time of recording

| Area | Status |
|---|---|
| Dashboard/navigation shell | Present in repository |
| 17 workspace areas | Navigation entries present |
| Role preview | Present; not authentication/authorization |
| Live API/member data | Not connected in inspected frontend shell |
| Core product workflows | Not implemented in the inspected App.tsx; placeholders |
| Chat-native demonstration | Shown; simulation only |
| Discover country selector | Missing; implementation required |
| 195-country coverage | Required acceptance target; not yet implemented |
| Production readiness | Not established by this demonstration |

## Acceptance criteria for closing the country gap

- Exactly 195 baseline country records, each with a unique ISO alpha-2 code.
- No missing entries in the agreed baseline.
- Search works by country name and code.
- Multi-select, deselect, clear-all, and any-country behavior work.
- Selected values serialize as stable country codes.
- Unit/component tests pass.
- Discover integration is verified against the actual application build and API contract.

## Next engineering action

Implement the canonical country dataset and reusable country multi-select component in the real frontend, wire it into Discover, add automated tests, and record build/test evidence. Keep this work on a dedicated branch and submit it for review; do not claim completion until the real frontend build and tests pass.
