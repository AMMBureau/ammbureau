# AMMB Autonomous Disbursement to Wallet (ADW)

**Decision record:** 30 December 2026  
**Parent architecture:** AMMB revised contribution and autonomous return model, 30 December 2026  
**Status:** Required fifth core component; specification only. No live wallet rail, custody, payout provider, legal authority or production operation is asserted.

## 1. Product decision

AMMB adds a fifth first-class component: **Autonomous Disbursement to Wallet (ADW)**.

ADW receives payable instructions from AROCC and autonomously disburses eligible amounts to contributors' verified nominated wallets. It is a distinct product and bounded context, not merely a button or optional sub-feature inside AROCC.

The user's operating requirement is **NO MANUAL DISBURSEMENT**. Routine payouts that satisfy pre-approved contractual, legal, compliance, liquidity and technical policies must not depend on an administrator manually initiating each transfer. No routine payment-by-payment manual approval, address copy/paste, hand calculation or manual reconciliation is part of the target workflow.

This requirement does not waive mandatory law, provider rules, sanctions controls, custody restrictions, risk controls or incident safeguards. If a legal or compliance hold is required, the system must automatically hold and report the case; it must not bypass the hold or falsely label the transfer complete. The hold is an exception state, not a manual disbursement path.

## 2. Five-component ecosystem

1. **Contribution Packages (CP):** defines contribution opportunities, package terms and eligibility.
2. **Autonomous Contribution Calculator (ACC):** captures, validates, values and reconciles actual contributions.
3. **Autonomous Return on Contribution (AROC):** governs contractual return classes, entitlements, eligibility, caps and conditions.
4. **Autonomous Return on Contribution Calculator (AROCC):** deterministically calculates amounts due and emits approved payable instructions.
5. **Autonomous Disbursement to Wallet (ADW):** automatically executes eligible wallet payouts, confirms settlement, reconciles and notifies.

End-to-end: CP → ACC → AROC → AROCC → ADW → settlement confirmation, ledger reconciliation and partner statement.

## 3. ADW responsibilities

- Maintain verified payout-destination records associated with the correct partner and agreement.
- Support only approved networks, assets, tokens, jurisdictions and payout providers.
- Receive signed, immutable, idempotent payable instructions from AROCC.
- Validate destination, network, asset, amount, limits, contract status and available distributable funds.
- Enforce automated compliance, eligibility, sanctions, tax/withholding, liquidity, velocity and fraud controls.
- Automatically submit eligible payouts through approved providers.
- Track pending, submitted, confirmed, failed, returned, held and cancelled states.
- Verify provider settlement or required on-chain finality before marking paid.
- Reconcile provider/chain transaction records with the accounting ledger.
- Notify contributors and publish receipts/transaction references.
- Retry transient failures safely without creating duplicate transfers.
- Maintain immutable audit evidence and operational metrics.

ADW does not decide a partner's contractual entitlement or invent a payout amount. AROCC is the calculation authority; ADW is the controlled execution and settlement authority.

## 4. Verified wallet registration

Before a wallet can receive funds, partner onboarding must establish:
- Partner identity and eligibility under the applicable agreement and jurisdiction.
- Wallet address, supported network/chain, asset/token and destination type.
- Cryptographic signed challenge or provider-grade ownership/control verification where technically supported.
- Address screening and risk checks as required by law and provider policy.
- Confirmation that the wallet is compatible with the intended asset and network.
- Clear display of network, asset and destination to the partner at enrolment.
- A secure change process with re-verification, out-of-band notification, cooling-off period and audit history.

A wallet address alone is not proof of identity, beneficial ownership or control. Never accept a destination change solely from an unverified email or support message. Do not store private keys or seed phrases. Prefer partner-controlled non-custodial wallets or appropriately authorised payment/CASP providers. Any custodial arrangement requires separate legal, security and governance approval.

## 5. No-manual routine payout workflow

1. AROCC creates a payable instruction containing partner, agreement, calculation snapshot, amount, currency/asset, network, verified destination reference, due date, expiry and policy version.
2. ADW validates the instruction signature, provenance, idempotency key and status.
3. ADW loads the verified wallet record; it never trusts an arbitrary address supplied in a payout request.
4. ADW rechecks supported network/asset, destination format, partner status, agreement validity, sanctions/risk results, jurisdiction permissions, limits, tax/withholding and required reserves.
5. ADW confirms funds are available and legally distributable, not pledged, restricted, unsettled or already committed.
6. ADW evaluates pre-authorised automated release policies, including per-transaction, daily, partner, network and aggregate limits.
7. If all checks pass, ADW automatically submits the transfer through the approved provider or transaction-signing infrastructure.
8. ADW records provider reference and transaction hash, then monitors settlement/finality.
9. ADW marks paid only after authoritative settlement confirmation; pending is not paid.
10. ADW reconciles the transfer, fees, FX and ledger entries; emits receipt and contributor notification.
11. If transient failure occurs, ADW applies bounded exponential backoff and idempotent retry; if permanent failure occurs, it records the reason and prevents duplicate release.
12. If any control fails or data conflicts, ADW automatically places the instruction in a machine-readable hold/exception state, alerts the responsible control owner and records the reason. No unsafe transfer occurs.

## 6. Automation policy: no routine manual intervention

The target is straight-through processing for every eligible routine payout. Human intervention must not be required for ordinary execution, settlement confirmation, bookkeeping, statement generation or notification.

Mandatory automated controls:
- Agreement and entitlement validation.
- Partner and wallet verification status.
- Network, asset and address validation.
- Available balance and reserve checks.
- Jurisdiction and product availability policy.
- Sanctions/AML and transaction monitoring where applicable.
- Tax/withholding rules approved for the relevant jurisdiction.
- Duplicate detection and idempotency.
- Transaction limits and velocity controls.
- Provider availability and fee/gas policy.
- Settlement/finality checks.
- Reconciliation, notification and audit logging.

A legally required human approval or provider-required review cannot be removed by product preference. Such a case is automatically held and excluded from the no-manual routine lane until the necessary authority is granted. The system must never silently bypass it. Large, unusual, disputed, changed-destination or anomalous payouts may be automatically held under preconfigured policy. The product should not describe a held transaction as disbursed.

## 7. Wallet and payment execution architecture

ADW must use an adapter interface so that the product is not hard-wired to a single wallet, chain or provider.

Provider adapter operations:
- validate_destination
- estimate_fee
- check_asset_and_network
- check_funds_and_limits
- submit_payout
- get_transaction_status
- verify_settlement
- get_transaction_receipt
- reconcile_statement
- handle_return_or_reversal

Each adapter must be separately approved for country, legal entity, asset, network, custody model, transaction type and provider terms. Do not enable a provider based only on technical API availability.

Signing keys must be held in an appropriately secured HSM/MPC or authorised provider-managed signing environment, never in application source, repository files, logs, ordinary environment dumps or partner records. Apply key separation, least privilege, rotation, backup/recovery and incident revocation. MAC may manage secret references and provider configuration, but must never expose key material.

## 8. Data model minimum

- payout_instruction_id: immutable unique ID.
- idempotency_key: unique across provider submissions and retries.
- partner_id, agreement_id, entitlement_id, calculation_snapshot_id.
- contribution_ids and AROCC formula/policy version.
- amount, asset, network, precision and fee policy.
- verified_wallet_id (reference, not arbitrary destination text).
- destination_verification_status and verification timestamp.
- jurisdiction_policy_version and compliance decision references.
- created_at, due_at, expires_at.
- release_policy_id, applicable limits and automated decision trace.
- provider_id, provider request/reference and transaction hash.
- status, status reason, retry count and next retry time.
- submitted_at, confirmed_at, settlement/finality evidence.
- network_fee, provider_fee, FX details and actual settled amount.
- ledger_entry_ids, reconciliation status and receipt reference.
- exception_code, alert reference and resolution event.
- Append-only event history and actor/service identity.

Never store seed phrases, private keys or signing secrets in these records.

## 9. State machine

CREATED → VALIDATING → ELIGIBLE → SUBMITTED → PENDING_SETTLEMENT → CONFIRMED → RECONCILED → NOTIFIED

Alternative controlled outcomes:
- HELD: an automated policy/legal/compliance/data condition prevents release.
- RETRY_SCHEDULED: transient provider/network failure; safe retry remains possible.
- FAILED_FINAL: non-recoverable failure; no further automatic submission.
- RETURNED: funds returned or transfer reversed; accounting correction required.
- CANCELLED: cancelled before irreversible submission under policy.
- EXPIRED: payable instruction expired before submission.

Transitions must be explicit, validated and append-only. A timeout after submission must trigger status lookup by idempotency/provider reference before any retry. Never create a second transfer because the first response was delayed.

## 10. Security, financial and operational controls

- No manual routine payout initiation; no unrestricted autonomous treasury access.
- Pre-authorised policy limits and segregated roles/services.
- Least privilege and service-to-service authentication.
- Immutable audit events and tamper-evident transaction evidence.
- Idempotency at AMMB and provider layers.
- Destination change verification and cooling-off controls.
- Address poisoning, malware, compromised partner account and social-engineering mitigations.
- Sanctions/AML, fraud, transaction monitoring and jurisdiction restrictions as applicable.
- Reserve and liquidity checks; no use of restricted grant balances or unsettled contributions.
- Fee ceilings, slippage/FX controls and network congestion policy.
- Circuit breakers for provider incidents, abnormal failure rates, compromised keys or chain instability.
- Automated alerts, dashboards, runbooks, reconciliation and recovery drills.
- Privacy minimisation; partner statements must not expose member or matchmaking data.
- Incident response, key revocation, provider suspension and controlled resumption.

## 11. Acceptance criteria

ADW is not operational until all relevant evidence exists.

1. An eligible synthetic payout flows from AROCC to a sandbox provider without a person initiating the transfer.
2. An ineligible or held instruction cannot be submitted.
3. A duplicate instruction/replayed event cannot create a duplicate payout.
4. A changed or unverified wallet is blocked.
5. Wrong network, asset, precision or malformed destination is blocked.
6. Provider timeout after submission is resolved by status lookup without duplicate payment.
7. Settlement is not reported until authoritative finality criteria are met.
8. Fees, FX, actual settled amount and ledger entries reconcile.
9. Retry exhaustion and permanent failures produce deterministic terminal states and alerts.
10. Provider outage, key compromise and abnormal activity trigger circuit breakers.
11. Role, tenant and partner isolation tests pass.
12. Recovery, key rotation/revocation and incident drills pass.
13. Country/provider/asset enablement is backed by legal and compliance approval.
14. No private key or seed phrase appears in code, repository, logs, backups or support tickets.
15. End-to-end audit evidence links package, contribution, agreement, calculation, payout, settlement and statement.

## 12. Release gates

- Design: provider/custody model, threat model, jurisdiction matrix, transaction policy and data contract approved.
- Internal demo: synthetic data only; no real wallets or funds.
- Sandbox: testnet/test assets or provider sandbox; automatic end-to-end execution and failure testing.
- Limited non-return pilot: only legally cleared contribution receipts/refunds, not partner-return payouts unless separately approved.
- Return-bearing pilot: only after instrument, entity, jurisdiction, partner eligibility, payout provider, accounting, tax and compliance approvals; automatic payout policy and controls independently tested.
- Production: security assessment, key-management review, financial-control sign-off, provider approval, monitoring, recovery drills and explicit release gate.

## 13. Revised module map

| Core component | Primary subsystem |
|---|---|
| CP | Package catalogue and terms |
| ACC | Contribution intake, valuation and ledger |
| AROC | Agreement, return policy and entitlement |
| AROCC | Deterministic return calculator and payable instruction |
| ADW | Wallet registry integration, payout orchestration, settlement, reconciliation and notification |

Shared CRM, due diligence, agreements, finance ledger, compliance, tax, audit, reporting and MAC integrations remain supporting services.

## 14. Traceability

Parent: docs/AMMB_REVISED_CONTRIBUTION_AND_AUTONOMOUS_RETURN_MODEL_2026-12-30.md  
Research baseline: Round665, 28 December 2026, including the global monetization market/funding/jurisdiction research and partner support/ROI architecture.

This document records the fifth component and the no-manual routine disbursement requirement. It does not assert that a wallet provider, custody model, live payout rail or production deployment has been selected or activated.
