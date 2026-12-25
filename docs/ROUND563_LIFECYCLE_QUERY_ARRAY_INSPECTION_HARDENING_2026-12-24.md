# Round563 — lifecycle query-update nested-array inspection hardening

**Date:** 24 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Merged implementation:** `a8b45b6d4d5697ba0e8d6f1e52bcf89dbe7ff95c` (PR #562)

## Finding

The data-rights and erasure legal-hold lifecycle query-update policy recursively inspects update values to prevent bypassing document lifecycle validation. Its array branch previously inspected numeric elements but did not validate the array's prototype or all additional own keys. Custom properties, symbol keys and altered prototypes could therefore escape the intended recursive inspection.

## Remediation

PR #562 hardens nested array validation:
- Requires the ordinary Array prototype.
- Rejects sparse and accessor-backed elements without invoking getters.
- Rejects custom own properties and symbol keys.
- Recursively inspects each valid element for protected lifecycle fields.
- Adds regression coverage for hidden nested lifecycle fields and malformed array shapes.

## Verification

All four exact-head required checks passed before merge:
- frontend-build
- Recovery documentation invariants
- Tenant isolation and privacy contract tests
- Round118 and Round123 recovery artifact integrity

The implementation is merged to main at `a8b45b6d4d5697ba0e8d6f1e52bcf89dbe7ff95c`.

## Scope boundary

This hardens a policy helper. It does not prove that every data-rights or legal-hold write route invokes the helper, nor does it provide authenticated lifecycle services, transactional audit/outbox, live MongoDB acceptance or a complete erasure executor. Those remain separate workstreams.

## Whole ecosystem status

The global programme remains 18 research domains and 16 parallel delivery tracks. The current frontend remains a preview shell pending full product-source reconciliation and authenticated integration. Root/server bootstrap, live API and tenant acceptance, messaging, payments, privacy execution, MAC, MAD, AI/Telegram and operational release gates remain incomplete or unverified. Main branch protection remains an administrator action. All 97 requirements remain UNVERIFIED — NOT ACCEPTED. Production remains NO-GO.
