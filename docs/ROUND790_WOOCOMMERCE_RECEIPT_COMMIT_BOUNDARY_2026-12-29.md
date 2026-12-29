# Round790 — WooCommerce webhook receipt commit-boundary regression

**Date:** 29 December 2026  
**Status:** Webhook receipt inbox test hardening.

## Change

Add a transaction-commit failure regression for WooCommerce webhook receipt ingestion. The test exercises the case where encrypted payload storage, receipt insertion and audit preparation occur, but the tenant transaction fails at commit. The request must reject, abort, clean up the encrypted payload object and end the session.

## Limits

This is an in-memory transaction harness. It does not prove remote object-store deletion, MongoDB replica-set behavior, downstream order synchronization, provider retries, or live WooCommerce acceptance.
