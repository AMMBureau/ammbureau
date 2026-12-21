# Round352 — AI-agent security standard and competitor evidence refresh

**Date:** 21 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Research scope:** AI-agent security verification, current competitor capability signals and implementation implications.  
**Release decision:** **PRODUCTION NO-GO**

## 1. New research finding: OWASP AI Security Verification Standard

OWASP's Artificial Intelligence Security Verification Standard (AISVS) 1.01 is now a concrete, testable security baseline for AI-enabled systems. OWASP's project documentation reports a stable 1.01 release and active 1.02 development; the OWASP project site describes the initial 1.0 release as June 2026, with 191 requirements across 12 chapters and three appendices.

AMMB's autonomous agent should therefore be assessed against both:
- OWASP ASVS for the surrounding web application, identity, API, authorization, session, storage and operational controls.
- OWASP AISVS for AI-specific system controls, including agent orchestration, model/data boundaries, tool execution, monitoring and lifecycle governance.

This is a research-to-backlog recommendation, not a claim that AMMB currently conforms to AISVS.

Primary references:
- https://owasp.org/www-project-artificial-intelligence-security-verification-standard-aisvs/
- https://owasp.github.io/www-project-artificial-intelligence-security-verification-standard-aisvs-docs/
- https://github.com/OWASP/AISVS

## 2. NIST AI RMF status note

NIST's AI RMF 1.0 remains a voluntary risk-management framework; the NIST AI RMF page now states that the framework is being revised as part of the U.S. AI Action Plan. NIST also published an April 7, 2026 concept note for a profile on trustworthy AI in critical infrastructure.

AMMB should pin the version and publication status of every framework used in its control register. Do not silently treat draft profiles or proposed revisions as final requirements.

Primary reference:
- https://www.nist.gov/itl/ai-risk-management-framework

## 3. Current competitor capability signals — Muzz

Current first-party marketplace listings describe Muzz features including:
- Selfie verification and optional ID verification.
- Profile and photo privacy controls, and screenshot protection.
- Optional chaperone/Wali participation in conversations.
- Detailed search filters and international discovery.
- Voice and video communications.
- Support and member-safety workflows.

The marketplace data-safety disclosure also indicates that the developer reports collection/sharing of location and personal information categories, encryption in transit, and a user data-deletion request option. These disclosures are marketplace/developer-provided statements, not an independent security audit.

Muzz's member and marriage-success figures vary between locale-specific listings and snapshots. Treat scale claims as self-reported marketing signals, not audited market measurements.

Primary marketplace references:
- https://apps.apple.com/us/app/muzz-where-muslims-marry/id969997496
- https://play.google.com/store/apps/details?id=com.muzmatch.muzmatchapp
- https://play.google.com/store/apps/details?hl=en-GB&id=com.muzmatch.muzmatchapp

## 4. AMMB product and engineering implications

### 4.1 Agent-security backlog additions

Add the following testable controls to the agent workstream and map them to the existing 97-requirement register without changing original requirement IDs:

1. Inventory every model, prompt, retrieval source, tool, connector, output sink and external side effect.
2. Enforce server-derived tenant, actor and purpose scope on every tool invocation.
3. Treat retrieved documents, emails, web pages, user files and tool output as untrusted data; do not allow them to override policy or tool schemas.
4. Use per-tool schemas, strict argument validation, allowlists and least-privilege credentials.
5. Bind approval signatures to tenant, requester, tool, arguments digest, risk, budget, expiry and idempotency key.
6. Reserve budget atomically and enforce per-run, per-tenant and global limits.
7. Prevent duplicate execution with durable idempotency and external-side-effect reconciliation.
8. Sandbox code/file/browser execution and constrain network, filesystem and credential access.
9. Maintain tamper-evident audit records for requests, policy decisions, approvals, tool calls, results, denials, cancellation and recovery.
10. Test prompt injection, indirect prompt injection, data exfiltration, cross-tenant retrieval, tool confusion, privilege escalation, replay, race conditions, runaway loops and denial-of-wallet.
11. Implement runtime monitoring, kill switches, rate limits, human escalation and incident response.
12. Verify deletion, retention and export behavior for prompts, retrieved data, traces, embeddings and tool logs.

### 4.2 Competitor-informed member experience backlog

Benchmark these as product acceptance tests, not automatic feature parity:
- Member-controlled photo visibility and consent.
- Optional, clearly scoped Wali/chaperone access.
- Separate selfie, identity-document and marital-status verification claims.
- Search filters that do not leak sensitive member attributes.
- Member-controlled communication permissions and reporting.
- Voice/video only after privacy, abuse, retention and safeguarding controls are accepted.

AMMB should retain its bureau-led, marriage-first differentiation: human matchmaker operations, family/Wali governance, local chapters and accountable introduction workflows.

## 5. Implementation boundary

The research above does not change the implementation status:
- Agent policy and lifecycle contracts are present and have focused CI coverage.
- Durable queues, authenticated worker execution, cryptographic approvals, sandboxing, atomic budget reservation, real tool adapters and operational monitoring remain unverified.
- MAC deployment planning contracts are present; secret vault, deployment registry, provider adapters, environment sync and live release orchestration remain outstanding.
- Marketplace competitor claims and framework publications do not prove AMMB implementation or compliance.

All 97 original requirements remain **UNVERIFIED — NOT ACCEPTED** until their individual source, test and appropriate runtime evidence is accepted. Production remains **NO-GO**.
