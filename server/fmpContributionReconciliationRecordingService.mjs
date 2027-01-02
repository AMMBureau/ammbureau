import { createHash } from "node:crypto";
import { commitTenantMutation } from "./tenantMutationTransaction.mjs";
import { assertContributionReconciliation } from "./fmpContributionIntakePolicy.mjs";
import { normalizeTenantScope } from "./tenantScope.mjs";

const INPUT_KEYS = ["tenantScope", "actorId", "contributionId", "evidenceRef", "evidenceVersion", "evidenceSha256", "idempotencyKey", "signal"];
const DEPENDENCY_KEYS = ["connection", "runWithTenant", "AuditLog", "NotificationOutbox", "FmpContributionRecord", "FmpContributionReconciliationDecision", "verifyStatementEvidence", "evidenceVerifierTimeoutMs"];
const OBJECT_ID = /^[a-fA-F0-9]{24}$/;
const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const IDEMPOTENCY = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,179}$/;
const SHA256 = /^[a-f0-9]{64}$/;
const DEFAULT_EVIDENCE_VERIFIER_TIMEOUT_MS = 10_000;
const MAX_EVIDENCE_VERIFIER_TIMEOUT_MS = 30_000;

async function runVerifierWithDeadline(verifier, context, timeoutMs, callerSignal) {
  const controller = new AbortController();
  const timeoutError = new Error("FMP_ACC_EVIDENCE_VERIFIER_TIMEOUT");
  let timedOut = false;
  let timer;
  let removeCallerAbort = () => {};
  if (callerSignal?.aborted) throw callerSignal.reason ?? new DOMException("The operation was aborted.", "AbortError");
  const operation = Promise.resolve().then(() => verifier({ ...context, signal: controller.signal }));
  const deadline = new Promise((resolve, reject) => {
    timer = setTimeout(() => {
      timedOut = true;
      controller.abort(timeoutError);
      reject(timeoutError);
    }, timeoutMs);
  });
  const callerAbort = new Promise((resolve, reject) => {
    if (!callerSignal) return;
    const onAbort = () => {
      const reason = callerSignal.reason ?? new DOMException("The operation was aborted.", "AbortError");
      controller.abort(reason);
      reject(reason);
    };
    callerSignal.addEventListener("abort", onAbort, { once: true });
    removeCallerAbort = () => callerSignal.removeEventListener("abort", onAbort);
    if (callerSignal.aborted) onAbort();
  });
  try {
    return await Promise.race([operation, deadline, callerAbort]);
  } catch (error) {
    if (timedOut) throw timeoutError;
    throw error;
  } finally {
    clearTimeout(timer);
    removeCallerAbort();
  }
}

function throwIfAborted(signal) {
  if (signal?.aborted) throw signal.reason ?? new DOMException("The operation was aborted.", "AbortError");
}

// Financial acceptance remains disabled until provider and jurisdiction gates pass.

function snapshot(value, keys, code, optionalKeys = []) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new Error();
    const ownKeys = Reflect.ownKeys(value);
    const requiredKeys = keys.filter(key => !optionalKeys.includes(key));
    if (ownKeys.some(key => typeof key !== "string" || !keys.includes(key)) ||
        requiredKeys.some(key => !ownKeys.includes(key))) throw new Error();
    const output = Object.create(null);
    for (const key of ownKeys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      output[key] = descriptor.value;
    }
    return output;
  } catch {
    throw new TypeError(code);
  }
}

/**
 * Append one independent ACC reconciliation decision. The evidence verifier
 * must resolve the exact tenant-scoped immutable evidence version and verify
 * its bytes/provider provenance inside the supplied MongoDB session. This
 * service never edits the intake claim or creates receipts, entitlements,
 * ledger entries or payouts.
 */
export async function recordFmpContributionReconciliation(input, dependencies) {
  const args = snapshot(input, INPUT_KEYS, "FMP_ACC_RECONCILIATION_RECORD_INPUT_INVALID", ["signal"]);
  const deps = snapshot(dependencies, DEPENDENCY_KEYS, "FMP_ACC_RECONCILIATION_RECORD_DEPENDENCIES_INVALID", ["evidenceVerifierTimeoutMs"]);
  if (typeof args.actorId !== "string" || !OBJECT_ID.test(args.actorId) ||
      typeof args.contributionId !== "string" || !IDENTIFIER.test(args.contributionId) ||
      typeof args.evidenceRef !== "string" || !IDENTIFIER.test(args.evidenceRef) ||
      !Number.isSafeInteger(args.evidenceVersion) || args.evidenceVersion < 1 ||
      typeof args.evidenceSha256 !== "string" || !SHA256.test(args.evidenceSha256) ||
      typeof args.idempotencyKey !== "string" || !IDEMPOTENCY.test(args.idempotencyKey) ||
      (args.signal !== undefined && !(args.signal instanceof AbortSignal)) ||
      typeof deps.verifyStatementEvidence !== "function" ||
      (deps.evidenceVerifierTimeoutMs !== undefined &&
        (!Number.isSafeInteger(deps.evidenceVerifierTimeoutMs) || deps.evidenceVerifierTimeoutMs < 1 ||
          deps.evidenceVerifierTimeoutMs > MAX_EVIDENCE_VERIFIER_TIMEOUT_MS)) ||
      typeof deps.FmpContributionRecord?.findOne !== "function" ||
      typeof deps.FmpContributionReconciliationDecision?.findOne !== "function" ||
      typeof deps.FmpContributionReconciliationDecision !== "function") {
    throw new TypeError("FMP_ACC_RECONCILIATION_RECORD_ARGUMENTS_INVALID");
  }
  throwIfAborted(args.signal);
  const scope = normalizeTenantScope(args.tenantScope);
  const evidenceVerifierTimeoutMs = deps.evidenceVerifierTimeoutMs ?? DEFAULT_EVIDENCE_VERIFIER_TIMEOUT_MS;
  const canonicalRequest = {
    tenantId: scope.tenantId,
    contributionId: args.contributionId,
    evidenceRef: args.evidenceRef,
    evidenceVersion: args.evidenceVersion,
    evidenceSha256: args.evidenceSha256,
  };
  const requestHash = createHash("sha256").update(JSON.stringify(canonicalRequest), "utf8").digest("hex");

  return commitTenantMutation({
    tenantScope: scope,
    actorId: args.actorId,
    action: "finance.contribution.reconciliation_decision_recorded",
    targetType: "FmpContributionReconciliationDecision",
    targetId: args.contributionId,
    metadata: {
      contributionId: args.contributionId,
      evidenceRef: args.evidenceRef,
      evidenceVersion: args.evidenceVersion,
      evidenceSha256: args.evidenceSha256,
      requestHash,
      outcome: "decision_persisted_or_replayed",
      evidenceVerified: true,
      reconciliationVerified: true,
      liveFundsAcceptanceEnabled: false,
      receiptIssued: false,
      entitlementCreated: false,
      ledgerPostingCreated: false,
      payoutInstructionCreated: false,
    },
    notifications: [],
    signal: args.signal,
    mutate: async ({ session, tenantId, actorId, signal }) => {
      throwIfAborted(signal);
      const decisionQuery = deps.FmpContributionReconciliationDecision.findOne({
        tenantId,
        $or: [{ idempotencyKey: args.idempotencyKey }, { contributionId: args.contributionId }],
      });
      if (!decisionQuery || typeof decisionQuery.select !== "function" || typeof decisionQuery.maxTimeMS !== "function" || typeof decisionQuery.session !== "function" || typeof decisionQuery.lean !== "function") {
        throw new TypeError("FMP_ACC_RECONCILIATION_DECISION_QUERY_INVALID");
      }
      const existingDecision = await decisionQuery
        .select({ tenantId: 1, contributionId: 1, idempotencyKey: 1, requestHash: 1, decisionHash: 1 })
        .maxTimeMS(10_000).session(session).lean();
      throwIfAborted(signal);
      if (existingDecision) {
        if (existingDecision.idempotencyKey !== args.idempotencyKey ||
            existingDecision.contributionId !== args.contributionId ||
            existingDecision.requestHash !== requestHash) {
          throw new Error("FMP_ACC_RECONCILIATION_IDEMPOTENCY_CONFLICT");
        }
        return Object.freeze({
          contributionId: args.contributionId,
          decisionHash: existingDecision.decisionHash,
          persisted: true,
          duplicate: true,
          evidenceVerified: true,
          reconciliationVerified: true,
          liveFundsAcceptanceEnabled: false,
          receiptIssued: false,
          entitlementCreated: false,
          ledgerPostingCreated: false,
          payoutInstructionCreated: false,
        });
      }

      throwIfAborted(signal);
      const contributionQuery = deps.FmpContributionRecord.findOne({
        tenantId,
        contributionId: args.contributionId,
        status: "received_unreconciled",
      });
      if (!contributionQuery || typeof contributionQuery.select !== "function" || typeof contributionQuery.maxTimeMS !== "function" || typeof contributionQuery.session !== "function" || typeof contributionQuery.lean !== "function") {
        throw new TypeError("FMP_ACC_CONTRIBUTION_QUERY_INVALID");
      }
      const contribution = await contributionQuery
        .select({ tenantId: 1, contributionId: 1, status: 1, amountMinor: 1, currency: 1, sourceReference: 1, evidenceRefs: 1, createdBy: 1 })
        .maxTimeMS(10_000).session(session).lean();
      throwIfAborted(signal);
      if (!contribution) throw new Error("FMP_ACC_CONTRIBUTION_NOT_RECONCILABLE");
      if (!Array.isArray(contribution.evidenceRefs) || !contribution.evidenceRefs.includes(args.evidenceRef)) {
        throw new Error("FMP_ACC_STATEMENT_EVIDENCE_NOT_LINKED_TO_INTAKE");
      }
      if (typeof contribution.createdBy !== "string" && !contribution.createdBy?.toString) {
        throw new Error("FMP_ACC_INTAKE_ACTOR_INVALID");
      }
      const recordedBy = String(contribution.createdBy);
      if (!OBJECT_ID.test(recordedBy)) throw new Error("FMP_ACC_INTAKE_ACTOR_INVALID");
      if (recordedBy === actorId) throw new Error("FMP_ACC_INDEPENDENT_RECONCILER_REQUIRED");

      throwIfAborted(signal);
      const verifiedEvidence = snapshot(await runVerifierWithDeadline(deps.verifyStatementEvidence, Object.freeze({
        tenantId,
        evidenceRef: args.evidenceRef,
        version: args.evidenceVersion,
        sha256: args.evidenceSha256,
        session,
      }), evidenceVerifierTimeoutMs, args.signal), ["tenantId", "evidenceRef", "version", "sha256", "verificationStatus", "currency", "amountMinor", "sourceReference"], "FMP_ACC_VERIFIED_EVIDENCE_INVALID");
      throwIfAborted(signal);
      if (verifiedEvidence.tenantId !== tenantId ||
          verifiedEvidence.evidenceRef !== args.evidenceRef ||
          verifiedEvidence.version !== args.evidenceVersion ||
          verifiedEvidence.sha256 !== args.evidenceSha256 ||
          verifiedEvidence.verificationStatus !== "verified") {
        throw new Error("FMP_ACC_EVIDENCE_VERSION_OR_INTEGRITY_MISMATCH");
      }
      if (verifiedEvidence.currency !== contribution.currency) {
        throw new Error("FMP_ACC_CURRENCY_MISMATCH");
      }
      const decision = assertContributionReconciliation({
        tenantId,
        contributionId: args.contributionId,
        contributionStatus: contribution.status,
        currency: verifiedEvidence.currency,
        expectedAmountMinor: contribution.amountMinor,
        observedAmountMinor: verifiedEvidence.amountMinor,
        sourceReference: contribution.sourceReference,
        statementEvidenceRef: args.evidenceRef,
        recordedBy,
        reconciledBy: actorId,
      });
      if (verifiedEvidence.sourceReference !== contribution.sourceReference) {
        throw new Error("FMP_ACC_SOURCE_REFERENCE_MISMATCH");
      }
      const decisionPayload = {
        ...decision,
        evidenceVersion: args.evidenceVersion,
        evidenceSha256: args.evidenceSha256,
        recordedBy,
        reconciledBy: actorId,
        requestHash,
        idempotencyKey: args.idempotencyKey,
      };
      const decisionHash = createHash("sha256").update(JSON.stringify(decisionPayload), "utf8").digest("hex");
      // A disconnected caller must not persist a newly verified decision after its verifier returns.
      throwIfAborted(signal);
      const document = new deps.FmpContributionReconciliationDecision({
        ...decisionPayload,
        decisionHash,
        evidenceVerified: true,
        reconciliationVerified: true,
        liveFundsAcceptanceEnabled: false,
        receiptIssued: false,
        entitlementCreated: false,
        ledgerPostingCreated: false,
        payoutInstructionCreated: false,
      });
      await document.save({ session });
      throwIfAborted(signal);
      return Object.freeze({
        contributionId: args.contributionId,
        decisionHash,
        persisted: true,
        duplicate: false,
        evidenceVerified: true,
        reconciliationVerified: true,
        liveFundsAcceptanceEnabled: false,
        receiptIssued: false,
        entitlementCreated: false,
        ledgerPostingCreated: false,
        payoutInstructionCreated: false,
      });
    },
  }, {
    connection: deps.connection,
    runWithTenant: deps.runWithTenant,
    AuditLog: deps.AuditLog,
    NotificationOutbox: deps.NotificationOutbox,
  });
}
