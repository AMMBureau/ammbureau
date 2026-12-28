/**
 * Explainable, server-side account-integrity triage policy.
 *
 * This module never blocks, suspends, verifies or penalizes an account. It
 * returns a human-review recommendation only. Callers must supply corroborated
 * server-side evidence; member-reported allegations alone are not risk signals.
 * Never pass religion, ethnicity, gender, disability, nationality, marital
 * status, protected traits or inferred personal characteristics as signals.
 */
const SIGNAL_WEIGHTS = Object.freeze({
  credential_stuffing_pattern: 35,
  repeated_signup_fingerprint: 25,
  identity_check_inconsistency: 25,
  known_automation_signature: 25,
  high_velocity_account_actions: 20,
  duplicate_profile_content: 15,
  repeated_contact_verification_failure: 10,
  disposable_email_domain: 5,
});

const EVIDENCE_REF = /^[A-Za-z0-9._:-]{8,128}$/;

function readOwnDataProperty(record, key) {
  const descriptor = Object.getOwnPropertyDescriptor(record, key);
  if (!descriptor || !Object.hasOwn(descriptor, 'value') || descriptor.enumerable !== true) {
    throw signalRecordValidationError(`Each account-integrity signal requires an own data property: ${key} (enumerable required).`);
  }
  return descriptor.value;
}

const SIGNAL_RECORD_VALIDATION_ERRORS = new WeakSet();

function signalRecordValidationError(message) {
  const error = new TypeError(message);
  SIGNAL_RECORD_VALIDATION_ERRORS.add(error);
  return error;
}

function snapshotSignalRecord(value) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      throw signalRecordValidationError("Each account-integrity signal must be an object.");
    }
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) {
      throw signalRecordValidationError("Each account-integrity signal must be a plain record.");
    }
    const allowed = new Set(["code", "corroborated", "evidenceRef"]);
    const keys = Reflect.ownKeys(value);
    for (const key of keys) {
      if (typeof key !== "string" || !allowed.has(key)) {
        throw signalRecordValidationError("Each account-integrity signal has unknown fields.");
      }
    }
    const snapshot = Object.create(null);
    for (const key of ["code", "corroborated", "evidenceRef"]) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || descriptor.enumerable !== true) {
        throw signalRecordValidationError(`Each account-integrity signal requires an own data property: ${key} (enumerable required).`);
      }
      Object.defineProperty(snapshot, key, {
        value: descriptor.value,
        enumerable: true,
        writable: false,
        configurable: false,
      });
    }
    return snapshot;
  } catch (error) {
    if (error && (typeof error === "object" || typeof error === "function") &&
        SIGNAL_RECORD_VALIDATION_ERRORS.has(error)) throw error;
    throw new TypeError("Each account-integrity signal must be a plain record.");
  }
}

const SIGNAL_ARRAY_VALIDATION_ERRORS = new WeakSet();

function signalArrayValidationError(message) {
  const error = new TypeError(message);
  SIGNAL_ARRAY_VALIDATION_ERRORS.add(error);
  return error;
}

function snapshotSignalArray(value) {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) {
      throw signalArrayValidationError("Account-integrity signals must be a plain array.");
    }
    const lengthDescriptor = Object.getOwnPropertyDescriptor(value, "length");
    if (!lengthDescriptor || !Object.hasOwn(lengthDescriptor, "value") ||
        !Number.isSafeInteger(lengthDescriptor.value) || lengthDescriptor.value < 0 ||
        lengthDescriptor.value > 64) {
      throw signalArrayValidationError("Account-integrity signals array fields are invalid.");
    }
    const length = lengthDescriptor.value;
    const keys = Reflect.ownKeys(value);
    for (const key of keys) {
      if (key === "length") continue;
      if (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key) || Number(key) >= length) {
        throw signalArrayValidationError("Account-integrity signals array fields are invalid.");
      }
    }
    const snapshot = [];
    for (let index = 0; index < length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
        throw signalArrayValidationError("Each account-integrity signal must be an own data element.");
      }
      snapshot.push(descriptor.value);
    }
    if (keys.length !== length + 1) {
      throw signalArrayValidationError("Account-integrity signals array fields are invalid.");
    }
    return snapshot;
  } catch (error) {
    if (error && (typeof error === "object" || typeof error === "function") &&
        SIGNAL_ARRAY_VALIDATION_ERRORS.has(error)) throw error;
    throw signalArrayValidationError("Account-integrity signals must be a plain array.");
  }
}

const SIGNAL_CONTEXT_VALIDATION_ERRORS = new WeakSet();

function signalContextValidationError(message) {
  const error = new TypeError(message);
  SIGNAL_CONTEXT_VALIDATION_ERRORS.add(error);
  return error;
}

function snapshotRiskContext(value) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      throw signalContextValidationError("Account-integrity context must be a plain record.");
    }
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) {
      throw signalContextValidationError("Account-integrity context must be a plain record.");
    }
    const snapshot = Object.create(null);
    for (const key of Reflect.ownKeys(value)) {
      if (key !== "signals" || typeof key !== "string") {
        throw signalContextValidationError("Account-integrity context fields are invalid.");
      }
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
        throw signalContextValidationError("Account-integrity context fields are invalid.");
      }
      Object.defineProperty(snapshot, key, {
        value: descriptor.value,
        enumerable: true,
        writable: false,
        configurable: false,
      });
    }
    return snapshot;
  } catch (error) {
    if (error && (typeof error === "object" || typeof error === "function") &&
        SIGNAL_CONTEXT_VALIDATION_ERRORS.has(error)) throw error;
    throw signalContextValidationError("Account-integrity context must be a plain record.");
  }
}

export function evaluateAccountAbuseRisk(input = {}) {
  input = snapshotRiskContext(input);
  const signalsDescriptor = Object.getOwnPropertyDescriptor(input, "signals");
  const signals = signalsDescriptor ? snapshotSignalArray(signalsDescriptor.value) : [];

  const accepted = new Map();
  for (let index = 0; index < signals.length; index += 1) {
    const signalDescriptor = Object.getOwnPropertyDescriptor(signals, String(index));
    if (!signalDescriptor || !Object.hasOwn(signalDescriptor, 'value') || !signalDescriptor.enumerable) {
      throw new TypeError('Each account-integrity signal must be an own data element.');
    }
    // Snapshot once so hostile Proxy reflection traps cannot leak arbitrary
    // exceptions into callers or change evidence between validation steps.
    const signal = snapshotSignalRecord(signalDescriptor.value);
    const code = readOwnDataProperty(signal, 'code');
    const corroborated = readOwnDataProperty(signal, 'corroborated');
    const evidenceRef = readOwnDataProperty(signal, 'evidenceRef');

    if (typeof code !== 'string' || !Object.hasOwn(SIGNAL_WEIGHTS, code)) {
      throw new TypeError('Unknown account-integrity signal code.');
    }
    if (corroborated !== true) {
      throw new TypeError('Only corroborated server-side signals may be evaluated.');
    }
    if (typeof evidenceRef !== 'string' || !EVIDENCE_REF.test(evidenceRef)) {
      throw new TypeError('Each signal requires an opaque evidence reference.');
    }
    // One contribution per signal family per evaluation prevents repeated
    // copies of the same event from inflating a member's score.
    if (!accepted.has(code)) {
      accepted.set(code, Object.freeze({
        code,
        weight: SIGNAL_WEIGHTS[code],
        evidenceRef,
      }));
    }
  }

  const evidence = [...accepted.values()];
  const score = Math.min(100, evidence.reduce((total, item) => total + item.weight, 0));
  const level = score >= 50 ? 'expedited_human_review' : score >= 20 ? 'human_review' : 'routine';
  const recommendation = level === 'expedited_human_review'
    ? 'Prioritize trained human review; preserve evidence and allow member response.'
    : level === 'human_review'
      ? 'Queue for trained human review before any adverse account action.'
      : 'No additional review is indicated by these signals alone.';

  return Object.freeze({
    score,
    level,
    recommendation,
    action: level === 'routine' ? 'no_automated_action' : 'human_review_only',
    evidence,
    automatedEnforcement: false,
  });
}

export const accountAbuseRiskSignalCodes = Object.freeze(Object.keys(SIGNAL_WEIGHTS));
