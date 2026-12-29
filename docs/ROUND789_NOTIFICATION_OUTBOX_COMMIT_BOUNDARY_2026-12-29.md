# Round789 — Notification outbox commit-boundary regression

**Date:** 29 December 2026  
**Status:** Email outbox worker transition test hardening.

## Change

Add a transaction-commit failure regression to the tenant-scoped notification outbox worker service. A claim transition and its audit record may be prepared inside the transaction callback, but the service must reject rather than return a successful transition if the transaction commit fails. The test also verifies abort handling and session cleanup.

## Limits

This is an in-memory transaction harness test. It does not prove replica-set durability, provider delivery, SMTP configuration, scheduler availability, or end-to-end email delivery. The worker remains subject to staging and runtime acceptance.
