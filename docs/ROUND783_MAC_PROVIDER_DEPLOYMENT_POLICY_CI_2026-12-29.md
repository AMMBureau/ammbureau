# Round783 — MAC provider and deployment policy CI coverage

**Date:** 29 December 2026  
**Status:** CI coverage correction.

## Finding

The dedicated MAC secret-injection workflow executed the approval-evidence and secret-reference access test suites, but its path filters omitted those test files. The workflow also did not run the provider-capability negotiation or disconnected deployment dry-run suites, despite those being part of the MAC security and deployment-planning surface.

As a result, changes to important test suites could fail to trigger the workflow, and provider/deployment policy regressions were not covered by this dedicated gate.

## Changes

- Add approval-evidence and secret-reference access test files to both push and pull-request path filters.
- Add provider capability policy and disconnected deployment dry-run implementation/test files to both triggers.
- Execute provider capability and deployment dry-run tests alongside composed secret-injection, approval-evidence and reference-access suites.
- Document and index this correction.

## Boundary

This adds automated policy coverage only. It does not connect a provider, read or write vault secrets, consume approval nonces, synchronize environment variables, deploy workloads or execute a release. MAC remains a partially implemented control plane until durable vault/provider adapters and runtime acceptance are completed.
