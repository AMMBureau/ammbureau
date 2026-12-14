# AMMB Whole-Project Frontend Audit — Round37

**Date:** 13 December 2026  
**Baseline:** preserved Round23 recovery candidate archive, SHA-256 `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`  
**Status:** isolated candidate remediation; not canonical GitHub application source and not production-ready.

## Source integrity and reproduced baseline

- The Round23 candidate ZIP contains 250 entries and passes ZIP integrity validation.
- Its SHA-256 was independently recomputed and matches the documented archive hash.
- A clean extraction reproduced the original offline suite: 246 passed, 0 failed, 0 skipped.
- The inspected frontend has 15 page identifiers plus a separate authentication screen. Existing workflows remain partial; missing product experiences are retained in the frontend inventory.

## Changes in this round

1. **Least-privilege MAC navigation:** restricted the MAC navigation item to `master_admin` and `admin`; removed `chapter_admin` and `event_organizer` from its visible-role allowlist.
2. **Navigation accessibility:** added an accessible mobile-menu name, `aria-expanded`, `aria-controls`, a labelled primary-navigation landmark and `aria-current="page"`.
3. **Keyboard behavior:** Escape closes the mobile menu and returns focus to its toggle.
4. **Off-canvas behavior:** closed mobile navigation is hidden from keyboard and assistive-technology navigation.
5. **Notification inbox decomposition:** extracted the inbox into `src/components/NotificationInboxPanel.tsx` with typed data and callback props. API access, tenant context and parent state remain in `App.tsx`; refresh, individual read and mark-all-read actions are preserved. The component adds an accessible labelled section, polite unread/list announcements, semantic timestamps and an empty state.
6. **Regression coverage:** added seven role/accessibility tests and three notification-inbox component tests; updated the existing notification dispatcher UI contract to validate the extracted component and callback wiring.
7. **Replayability:** retained the fail-closed Round36 replay helper and its focused tests.

## Verification

| Check | Result | Scope |
|---|---:|---|
| Original Round23 offline suite | 246/246 passed | Clean extracted archive before changes |
| Focused role/accessibility tests | 7/7 passed | After navigation changes |
| Focused notification inbox tests | 12/12 passed | Component and dispatcher contracts |
| Full offline suite | **256/256 passed** | After all changes; no failures or skips |
| TypeScript/Vite build | BLOCKED | `TS2688: Cannot find type definition file for 'vite/client'`; dependencies are not installed |
| Browser E2E / assistive technology | NOT RUN | No browser acceptance evidence |
| Live API / MongoDB / tenant isolation | NOT RUN | No disposable runtime in this environment |

## Unresolved frontend work

- Complete browser workflows and loading, empty, error, success and forbidden states for all existing modules.
- Authentication QR/TOTP enrollment and session lifecycle acceptance.
- Complete member profile, discovery, introductions, Wali/family, verification, safety, moderation, services, chapters, events, notifications, MAC, MAD, platform administration, audit and privacy workflows.
- Secure member messaging and Wali/chaperone conversations; voice notes and voice/video calling, subject to approved scope and secure infrastructure.
- Private photo galleries and consent/revocation; secure document upload, malware quarantine, retention and deletion.
- Billing, subscriptions, refunds, payment reconciliation and provider marketplace/portal.
- Localization, language selection, RTL, support-ticket centre, operations/incident dashboard, tenant branding/custom domains and offline/mobile behavior.
- Complete 97-requirement / 26-workstream traceability and requirement-specific acceptance tests.
- Canonical source reconciliation, reproducible dependency installation and genuine lockfile, full build, browser E2E, live API/database, security, privacy, backup/restore and deployment gates.

## Release and integration boundary

This round modifies only the extracted Round23 recovery candidate. It does not add application source to canonical `main`, resolve Round20/Iteration16/Round23 patch lineage, or certify the application as integrated. Do not merge or deploy application source until provenance and P0/P1 security/runtime gates are resolved. Production remains **NO-GO**.
