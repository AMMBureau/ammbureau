import { commitTenantMutation } from "./tenantMutationTransaction.mjs";
import { normalizeTenantScope } from "./tenantScope.mjs";
import { assertFmpAgreementTransition } from "./fmpAgreementTransitionPolicy.mjs";

const INPUT_KEYS = [
  "tenantScope", "actorId", "agreementId", "expectedVersion", "toState", "signal",
  "governanceDecisionId", "counterpartySignatureRef", "evidenceRef", "reasonCode",
];
const DEPENDENCY_KEYS = [
  "connection", "runWithTenant", "AuditLog", "NotificationOutbox", "FmpAgreement",
  "authorizeAgreementTransition", "verifyGovernanceDecision", "verifyCounterpartySignature",
  "verifyEvidenceReference", "assertAgreementActivationEligible", "verifierTimeoutMs",
];
const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const DEFAULT_VERIFIER_TIMEOUT_MS = 10_000;
const MAX_VERIFIER_TIMEOUT_MS = 30_000;

async function runVerifierWithDeadline(verifier, context, timeoutMs, callerSignal) {
  const controller = new AbortController();
  const timeoutError = new Error("FMP_AGREEMENT_VERIFIER_TIMEOUT");
  let timedOut = false;
  let timer;
  let removeCallerAbort = () => {};
  if (callerSignal?.aborted) {
    throw callerSignal.reason ?? new DOMException("The operation was aborted.", "AbortError");
  }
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
const OBJECT_ID = /^[a-fA-F0-9]{24}$/;

function throwIfAborted(signal) {
  if (signal?.aborted) {
    throw signal.reason ?? new DOMException("The operation was aborted.", "AbortError");
  }
}

function snapshotRecord(value, allowed, required, code) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(code);
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new Error(code);
    const keys = Reflect.ownKeys(value);
    if (keys.some(key => typeof key !== "string" || !allowed.includes(key)) ||
        required.some(key => !keys.includes(key))) throw new Error(code);
    const output = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error(code);
      output[key] = descriptor.value;
    }
    return output;
  } catch {
    throw new TypeError(code);
  }
}
function reference(value, code) {
  if (value !== null && (typeof value !== "string" || !IDENTIFIER.test(value))) {
    throw new TypeError(code);
  }
  return value;
}

/**
 * Apply one tenant-scoped FMP agreement lifecycle transition with an optimistic
 * compare-and-set and append-only audit event in the same MongoDB transaction.
 *
 * The model, authorization, governance, signature and evidence verifiers are
 * injected by the application composition root. This service does not sign
 * agreements, provide legal approval, accept funds, post accounting entries,
 * or initiate payouts. The caller must mount it behind authenticated routes.
 */
export async function transitionFmpAgreementLifecycle(input, dependencies) {
  const args = snapshotRecord(input, INPUT_KEYS, [
    "tenantScope", "actorId", "agreementId", "expectedVersion", "toState",
  ], "FMP_AGREEMENT_LIFECYCLE_INPUT_INVALID");
  const deps = snapshotRecord(dependencies, DEPENDENCY_KEYS,
    DEPENDENCY_KEYS.filter(key => key !== "verifierTimeoutMs"),
    "FMP_AGREEMENT_LIFECYCLE_DEPENDENCIES_INVALID");

  args.governanceDecisionId ??= null;
  args.counterpartySignatureRef ??= null;
  args.evidenceRef ??= null;
  args.reasonCode ??= null;

  if (typeof args.actorId !== "string" || !OBJECT_ID.test(args.actorId) ||
      typeof args.agreementId !== "string" || !IDENTIFIER.test(args.agreementId) ||
      !Number.isSafeInteger(args.expectedVersion) || args.expectedVersion < 1 ||
      typeof deps.FmpAgreement?.findOne !== "function" ||
      typeof deps.FmpAgreement?.findOneAndUpdate !== "function" ||
      typeof deps.authorizeAgreementTransition !== "function" ||
      typeof deps.verifyGovernanceDecision !== "function" ||
      typeof deps.verifyCounterpartySignature !== "function" ||
      typeof deps.verifyEvidenceReference !== "function" ||
      typeof deps.assertAgreementActivationEligible !== "function" ||
      (args.signal !== undefined && !(typeof AbortSignal !== "undefined" && args.signal instanceof AbortSignal)) ||
      (deps.verifierTimeoutMs !== undefined &&
        (!Number.isSafeInteger(deps.verifierTimeoutMs) || deps.verifierTimeoutMs < 1 ||
          deps.verifierTimeoutMs > MAX_VERIFIER_TIMEOUT_MS))) {
    throw new TypeError("FMP_AGREEMENT_LIFECYCLE_ARGUMENTS_INVALID");
  }

  for (const [key, code] of [
    ["governanceDecisionId", "FMP_AGREEMENT_GOVERNANCE_REFERENCE_INVALID"],
    ["counterpartySignatureRef", "FMP_AGREEMENT_SIGNATURE_REFERENCE_INVALID"],
    ["evidenceRef", "FMP_AGREEMENT_EVIDENCE_REFERENCE_INVALID"],
    ["reasonCode", "FMP_AGREEMENT_REASON_REFERENCE_INVALID"],
  ]) reference(args[key], code);
  if (args.counterpartySignatureRef !== null && args.toState !== "signed") {
    throw new TypeError("FMP_AGREEMENT_SIGNATURE_STATE_INVALID");
  }

  throwIfAborted(args.signal);
  const scope = normalizeTenantScope(args.tenantScope);
  const verifierTimeoutMs = deps.verifierTimeoutMs ?? DEFAULT_VERIFIER_TIMEOUT_MS;

  return commitTenantMutation({
    tenantScope: scope,
    actorType: "user",
    actorId: args.actorId,
    action: "finance.agreement.transition",
    targetType: "FmpAgreement",
    targetId: args.agreementId,
    metadata: {
      expectedVersion: args.expectedVersion,
      requestedState: args.toState,
      governanceDecisionId: args.governanceDecisionId,
      counterpartySignatureRef: args.counterpartySignatureRef,
      evidenceRef: args.evidenceRef,
      reasonCode: args.reasonCode,
      outcome: "transition_applied_or_rejected",
    },
    notifications: [],
    signal: args.signal,
    mutate: async ({ session, tenantId, actorId, signal }) => {
      throwIfAborted(signal);
      const authorized = await runVerifierWithDeadline(deps.authorizeAgreementTransition, {
        session, tenantId, actorId, agreementId: args.agreementId, toState: args.toState,
      }, verifierTimeoutMs, signal);
      throwIfAborted(signal);
      if (authorized !== true) throw new Error("FMP_AGREEMENT_NOT_AUTHORIZED");

      const query = deps.FmpAgreement.findOne({ tenantId, agreementId: args.agreementId });
      if (!query || typeof query.maxTimeMS !== "function" || typeof query.session !== "function") {
        throw new TypeError("FMP_AGREEMENT_QUERY_INVALID");
      }
      throwIfAborted(signal);
      const current = await query.maxTimeMS(10_000).session(session);
      throwIfAborted(signal);
      if (!current) throw new Error("FMP_AGREEMENT_NOT_FOUND");
      if (String(current.tenantId) !== tenantId || String(current.agreementId) !== args.agreementId ||
          current.partnerId === undefined || current.partnerId === null) {
        throw new Error("FMP_AGREEMENT_SCOPE_MISMATCH");
      }
      const partnerId = String(current.partnerId);

      const transition = assertFmpAgreementTransition({
        agreementId: args.agreementId,
        tenantId,
        partnerId,
        fromState: current.state,
        toState: args.toState,
        version: current.version,
        expectedVersion: args.expectedVersion,
        actorId,
        governanceDecisionId: args.governanceDecisionId,
        counterpartySignatureRef: args.counterpartySignatureRef,
        evidenceRef: args.evidenceRef,
        reasonCode: args.reasonCode,
      });

      if (transition.governanceDecisionId !== null) {
        const valid = await runVerifierWithDeadline(deps.verifyGovernanceDecision, {
          session, tenantId, agreementId: transition.agreementId,
          decisionId: transition.governanceDecisionId, actorId, toState: transition.toState,
        }, verifierTimeoutMs, signal);\n        throwIfAborted(signal);
        if (valid !== true) throw new Error("FMP_AGREEMENT_GOVERNANCE_DECISION_UNVERIFIED");
      }
      if (transition.counterpartySignatureRef !== null) {
        const valid = await runVerifierWithDeadline(deps.verifyCounterpartySignature, {
          session, tenantId, agreementId: transition.agreementId,
          signatureRef: transition.counterpartySignatureRef, partnerId: transition.partnerId,
        }, verifierTimeoutMs, signal);\n        throwIfAborted(signal);
        if (valid !== true) throw new Error("FMP_AGREEMENT_COUNTERPARTY_SIGNATURE_UNVERIFIED");
      }
      if (transition.evidenceRef !== null) {
        const valid = await runVerifierWithDeadline(deps.verifyEvidenceReference, {
          session, tenantId, agreementId: transition.agreementId,
          evidenceRef: transition.evidenceRef, partnerId: transition.partnerId,
        }, verifierTimeoutMs, signal);\n        throwIfAborted(signal);
        if (valid !== true) throw new Error("FMP_AGREEMENT_EVIDENCE_UNVERIFIED");
      }
      if (transition.toState === "active") {
        const eligible = await runVerifierWithDeadline(deps.assertAgreementActivationEligible, {
          session, tenantId, agreementId: transition.agreementId,
          partnerId: transition.partnerId, governanceDecisionId: transition.governanceDecisionId,
          evidenceRef: transition.evidenceRef,
        }, verifierTimeoutMs, signal);\n        throwIfAborted(signal);
        if (eligible !== true) throw new Error("FMP_AGREEMENT_ACTIVATION_GATE_BLOCKED");
      }

      throwIfAborted(signal);\n      const now = new Date();
      const set = {
        state: transition.toState,
        updatedAt: now,
        lastTransitionAt: now,
        lastTransitionActorId: actorId,
      };
      for (const key of ["governanceDecisionId", "counterpartySignatureRef", "evidenceRef", "reasonCode"]) {
        if (transition[key] !== null) set[key] = transition[key];
      }
      const updated = await deps.FmpAgreement.findOneAndUpdate({
        tenantId,
        agreementId: transition.agreementId,
        partnerId: transition.partnerId,
        state: transition.fromState,
        version: transition.expectedVersion,
      }, {
        $set: set,
        $inc: { version: 1 },
      }, {
        new: true,
        returnDocument: "after",
        runValidators: true,
        upsert: false,
        maxTimeMS: 10_000,
        session,
      });
      throwIfAborted(signal);
      if (!updated) throw new Error("FMP_AGREEMENT_VERSION_CONFLICT");
      if (updated.state !== transition.toState || updated.version !== transition.expectedVersion + 1) {
        throw new Error("FMP_AGREEMENT_CAS_RESULT_INVALID");
      }

      return Object.freeze({
        agreementId: transition.agreementId,
        partnerId: transition.partnerId,
        state: updated.state,
        version: updated.version,
        applied: true,
        externalSigningPerformed: false,
        paymentInitiated: false,
      });
    },
  }, {
    connection: deps.connection,
    runWithTenant: deps.runWithTenant,
    AuditLog: deps.AuditLog,
    NotificationOutbox: deps.NotificationOutbox,
  });
}
