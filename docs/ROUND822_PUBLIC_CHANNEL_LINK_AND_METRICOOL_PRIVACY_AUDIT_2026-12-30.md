# Round822 — public-channel link correction and Metricool privacy audit

**Date:** 30 December 2026  
**Scope:** 24 public HTML pages, canonical marketing/account-register documents, and public documentation CI.

## Findings and corrections

- Reviewed all 24 files in `docs/public/`. Each contains a development-stage disclosure. No reviewed page claimed that live matchmaking/member registration was operational, solicited member payments, or promised financial returns.
- Found a legacy Telegram channel URL variant in four public pages and four marketing documents. Replaced it with the owner-supplied channel URL and normalized the TikTok profile URL.
- Added the owner-supplied Telegram community and YouTube links to the four public destinations (landing page, community, FAQ and participation page). Added YouTube to the marketing register, launch copy, community guidance and social bios. The YouTube handle is marked owner-supplied and not independently verified.
- Kept the Telegram bot link out of public pages because MAC vault provisioning and bot activation remain unverified.
- Removed the Metricool account-owner email from `METRICOOL_CONNECTION_STATUS.md`. The brand identifier and network-connection evidence remain; no passwords, tokens or session credentials are recorded.

## CI guard

Added `scripts/validate-public-channel-links.mjs` to the documentation-library workflow. It checks every public HTML page for a development-stage disclosure, checks the four public destinations for the exact owner-supplied community/channel/TikTok/YouTube URLs, rejects the stale Telegram channel URL variant in public/marketing docs, verifies the social strategy register and prevents a personal email from returning to the Metricool repository record.

## Verification boundary

The links are matched against the URLs supplied by the project owner. Telegram invite destinations could not be independently opened through the available web verification path; account ownership, current public visibility and availability are therefore not asserted. The CI guard checks repository consistency, not external destination validity.

No Telegram secret values were requested, generated, read, stored or exposed. No account connection or publication action was performed. AMMB remains in development; no live matchmaking, registration, payment or financial-return programme is represented. Production remains **NO-GO**.