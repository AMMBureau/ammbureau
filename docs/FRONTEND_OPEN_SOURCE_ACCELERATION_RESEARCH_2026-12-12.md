# AMMB Frontend Open-Source Acceleration Research
Date: 2026-12-12
Target: Africa Muslim Marriage Bureau (AMMB)
Repository: https://github.com/AMMBureau/ammbureau
Status: research baseline; candidate integrations require compatibility, license, security and runtime review before adoption.

## Executive decision

Use an incremental reuse strategy. Keep AMMB's existing React/TypeScript/Vite direction until the recovered Round23 application and Iteration16 security/backend contracts are reconciled. Reuse maintained component primitives and focused libraries; do not replace the application with a generic dating-app template or a separate admin product. The public repositories reviewed are building blocks, not a complete AMMB application.

## Shortlist and intended use

| Source | License / status observed | Reuse opportunity | AMMB guardrail |
|---|---|---|---|
| https://github.com/shadcn-ui/ui | MIT | Accessible, customizable React UI components copied into the project; dialogs, forms, menus, tables, navigation and layout primitives. | Preserve MIT notices. Adopt components selectively; align Tailwind version and existing styles first. |
| https://github.com/shadcndashboard/shadcndashboard | MIT, React + Vite + TypeScript dashboard | Layout, dashboard patterns, charts, data tables and admin information architecture. | Its data layer is mock-worker/random-data based. Replace all mock services; never treat demo data as live AMMB records. |
| https://github.com/satnaing/shadcn-admin | MIT (verify exact upstream LICENSE at adoption) | Admin dashboard patterns and responsive shell. | Use as visual/reference source only until exact dependencies and source license are checked. Avoid wholesale app replacement. |
| https://github.com/tanstack/query | MIT | API state, caching, invalidation, pagination, optimistic update patterns. | Configure tenant-aware query keys; clear cache on logout/tenant switch; never put secrets in browser cache. |
| https://github.com/tanstack/table | MIT | Searchable, sortable, paginated admin/member tables. | Server-side authorization and filtering remain mandatory; client filters are not security boundaries. |
| https://github.com/tanstack/form | MIT | Complex profile, onboarding, verification and moderation forms with validation. | Validate again on server; avoid persisting sensitive form values to browser storage. |
| https://github.com/i18next/react-i18next | Open-source MIT ecosystem | Translation namespaces, locale switching, pluralization and RTL-ready localization architecture. | Human-review translations for sensitive marriage, consent, religious and legal terminology. |
| https://github.com/livekit/components-js | Apache-2.0 | React UI components and examples for WebRTC audio/video experiences. | Requires compatible LiveKit server/token issuance, consent, abuse controls, recording policy and security review. |
| https://github.com/livekit/livekit | Apache-2.0 server | Self-hostable real-time media infrastructure option. | Infrastructure/operations work required; do not expose API secrets or grant arbitrary room access. |
| https://github.com/matrix-org/matrix-js-sdk | Check exact current LICENSE and maintenance status before adoption | Browser/Node Matrix client-server SDK; possible secure messaging protocol integration. | Evaluate federation, homeserver operations, identity mapping, tenant boundaries, retention and end-to-end encryption. |
| https://github.com/element-hq/element-call | Review its current license and React embedding status before adoption | MatrixRTC/LiveKit voice/video reference; standalone, widget and experimental React component modes noted in upstream README. | React component embedding is described as experimental; validate compatibility before selecting. |
| https://github.com/officialmwanzu/OpenHeart-Dating-App | MIT | Limited UX inspiration for profile cards and discovery interaction. | Upstream description documents static mock profiles and simulated random matching/chat. Do not reuse as production matching or messaging logic. |
| https://github.com/medusajs/medusa | MIT core; identified enterprise packages have commercial licensing | Commerce primitives for products, carts, orders and marketplace-like workflows. | Separate service marketplace needs may not fit commerce semantics; review enterprise package boundaries and backend integration cost. |
| https://github.com/saleor/saleor | BSD-3-Clause core; storefront Paper has FSL-1.1-ALv2 | Alternative headless commerce backend/dashboard/storefront. | Do not assume all Saleor ecosystem parts share one permissive license; Paper's FSL license needs separate legal review. |

## Research findings

### 1. Dashboard and design system
- shadcn/ui is the strongest default component source because it is MIT-licensed, composable and intended to be customized in the consuming repository.
- shadcndashboard is a useful Vite/React/TypeScript dashboard reference, but its public description indicates a mock service worker/random-data model. Treat the UI as a layout/component reference only until all data access is replaced.
- Keep AMMB's own design tokens, branding, navigation, tenant switcher and responsive behavior. Do not import another project's demo API or random member generator.

### 2. Data, tables and forms
- TanStack Query, Table and Form are a coherent MIT-licensed toolkit for API caching, large tables and multi-step forms.
- Query keys must include tenant and relevant chapter scope; logout, membership changes and tenant switching must invalidate sensitive cached state.
- All permission decisions, validation, pagination constraints and tenant filtering must be enforced by server APIs.

### 3. Messaging and real-time media
- LiveKit's official React components and server are Apache-2.0 and are credible building blocks for calls, but do not supply AMMB's member authorization, consent or safeguarding policies.
- Matrix JS SDK is a possible messaging protocol option, but adopting Matrix is an architecture decision involving homeserver operations, federation policy, identity lifecycle and data retention.
- Element Call's README describes React embedding as experimental. It should not be selected as a drop-in component without a spike.
- Avoid combining multiple chat protocols prematurely. First define the AMMB conversation model: member-to-member, Wali/chaperone group, moderator escalation, consent, evidence retention, blocking/reporting and tenant isolation.

### 4. Discovery and matching
- The OpenHeart public project is MIT but its own description says profile data is static and match/chat behavior is simulated. It is useful only for interaction inspiration.
- No public dating-app template reviewed provides AMMB's required eligibility, wali/family consent, safeguarding, chapter scope, moderation and privacy lifecycle. Keep matching decisions in AMMB's backend domain services; use frontend components only for presentation and user input.

### 5. Localization
- react-i18next is a practical localization foundation. Start with English plus locale infrastructure, then add reviewed language packs and RTL layout tests.
- Never machine-publish sensitive religious, marriage, consent, identity or legal translations without human review.

### 6. Commerce and services
- Medusa provides MIT core commerce modules; Saleor core is BSD-3-Clause, while its Paper storefront has a distinct FSL-1.1-ALv2 license.
- Before adoption, decide whether AMMB Services is a directory/lead marketplace, a booking system, or a full catalog/checkout marketplace. Avoid deploying an entire commerce platform if AMMB only needs provider discovery and referrals.

## Recommended architecture for shortest safe delivery

1. **Preserve and recover:** reconcile Round23 frontend source with Iteration16 security/backend source file-by-file. Do not overlay either snapshot wholesale.
2. **Foundation:** standardize on one React + TypeScript + Vite build; introduce shadcn/ui selectively; adopt TanStack Query/Table/Form only where they solve existing needs.
3. **API contract layer:** one typed API client; centralized error handling; CSRF/session handling consistent with backend; tenant/chapter context derived from authenticated server claims, never from UI role selector.
4. **Feature modules:** member profile/onboarding; discovery; introductions; Wali/family; verification/documents; notifications; services/chapters/events; MAC/MAD; moderation; audit; platform settings; help/support.
5. **Real-time spike:** compare LiveKit and Matrix against a written threat model and backend capabilities before choosing a provider. Keep messaging and calling behind adapters.
6. **Localization/accessibility:** i18next namespaces, RTL layout tests, keyboard navigation, screen-reader labels and reduced-motion support.
7. **Quality gates:** install from a committed lockfile; typecheck; lint; unit/contract tests; component tests; browser E2E; tenant/chapter negative tests; accessibility checks; dependency/license/SCA scans.
8. **Rollout:** merge reviewed slices behind feature flags. Keep demo data isolated, MAC-controlled, clearly labelled and removable. Never expose demo fixtures to production tenants.

## Explicit exclusions

- Do not copy a whole unrelated dating app and relabel it AMMB.
- Do not import random/mock member data, simulated matching, fake chat responses or fake payment success.
- Do not copy code with missing/unclear licenses into production.
- Do not adopt AGPL/FSL/commercially restricted components without a deliberate license decision.
- Do not trust client-side role selectors or hidden buttons as authorization.
- Do not claim a feature is operational until its backend contract, permissions, runtime and browser tests pass.

## Delivery order

**P0 — unblock the source:** canonical source reconciliation, package/lockfile recovery, build and route map.
**P1 — complete core member journey:** authentication/session UX, onboarding/profile, preferences, discovery, introductions, Wali/family, verification, notifications.
**P2 — safety and administration:** moderation, reporting, appeals, MAC/MAD, audit, chapter/tenant controls, support.
**P3 — ecosystem:** services marketplace, events, subscription/billing UI, localization/RTL, offline/mobile refinements.
**P4 — real-time:** secure messaging, Wali group conversations, voice/video, voice notes after protocol and safeguarding decisions.

## Source references

- shadcn/ui repository and MIT license: https://github.com/shadcn-ui/ui
- shadcn dashboard reference: https://github.com/shadcndashboard/shadcndashboard
- shadcn-admin reference: https://github.com/satnaing/shadcn-admin
- TanStack organization and libraries: https://github.com/TanStack
- TanStack Query: https://github.com/TanStack/query
- TanStack Table: https://github.com/TanStack/table
- TanStack Form: https://github.com/TanStack/form
- react-i18next: https://github.com/i18next/react-i18next
- LiveKit React components: https://github.com/livekit/components-js
- LiveKit server: https://github.com/livekit/livekit
- Matrix JS SDK: https://github.com/matrix-org/matrix-js-sdk
- Element Call: https://github.com/element-hq/element-call
- OpenHeart dating-app reference: https://github.com/officialmwanzu/OpenHeart-Dating-App
- Medusa: https://github.com/medusajs/medusa
- Saleor: https://github.com/saleor/saleor
- Saleor storefront: https://github.com/saleor/storefront

## Current caveat

This research was performed from public repository descriptions and project documentation surfaced on 2026-12-12. Before copying source files or adding dependencies, inspect the exact upstream commit, LICENSE, NOTICE, package license metadata, security advisories, dependency graph and compatibility with AMMB's existing source. This document is not legal advice and does not replace that verification.
