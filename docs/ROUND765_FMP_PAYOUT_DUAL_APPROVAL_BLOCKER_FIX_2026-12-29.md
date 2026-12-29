# Round765 — FMP payout dual-approval blocker correction

**Date:** 29 December 2026  
**Status:** Regression correction for Round763 payout readiness.

The payout readiness evaluator must return a blocked readiness result when fewer than two distinct approvers are present. It must not throw for an empty or single-approver list, because missing dual control is a readiness blocker rather than malformed evidence. The approver array parser now accepts zero through eight structurally valid identities; the evaluator then reports `independent_dual_approval_missing` unless at least two distinct identities exist.

Regression coverage includes zero approvers and the existing single/duplicate approver cases. This change does not authorize, queue or execute payments.
