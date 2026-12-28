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
    throw new TypeError(`Each account-integrity signal requires an own data property: ${key} (enumerable required).`);
  }
  return descriptor.value;
}

function snapshotSignalArray(value) {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) {
      throw new TypeError("Account-integrity signals must be a plain array.");
    }
    const lengthDescriptor = Object.getOwnPropertyDescriptor(value, "length");
    if (!lengthDescriptor || !Object.hasOwn(lengthDescriptor, "value") ||
        !Number.isSafeInteger(lengthDescriptor.value) || lengthDescriptor.value < 0 ||
        lengthDescriptor.value > 64) {
      throw new TypeError("Account-integrity signals array fields are invalid.");
    }
    const length = lengthDescriptor.value;
    const keys = Reflect.ownKeys(value);
    if (keys.length !== length + 1) {
      throw new TypeError("Account-integrity signals array fields are invalid.");
    }
    for (const key of keys) {
      if (key === "length") continue;
      if (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key) || Number(key) >= length) {
        throw new TypeError("Account-integrity signals array fields are invalid.");
      }
    }
    const snapshot = [];
    for (let index = 0; index < length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
        throw new TypeError("Each account-integrity signal must be an own data element.");
      }
      snapshot.push(descriptor.value);
    }
    return snapshot;
  } catch (error) {
    if (error instanceof TypeError && (
      error.message === "Account-integrity signals must be a plain array." ||
      error.message === "Account-integrity signals array fields are invalid." ||
      error.message === "Each account-integrity signal must be an own data element."
    )) throw error;
    throw new TypeError("Account-integrity signals must be a plain array.");
  }
}

export function evaluateAccountAbuseRisk(input = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new TypeError('Account-integrity context must be a plain record.');
  }
  const inputPrototype = Object.getPrototypeOf(input);
  if (inputPrototype !== Object.prototype && inputPrototype !== null) {
    throw new TypeError('Account-integrity context must be a plain record.');
  }
  for (const key of Reflect.ownKeys(input)) {
    const descriptor = Object.getOwnPropertyDescriptor(input, key);
    if (key !== 'signals' || typeof key !== 'string' || !descriptor
      || !Object.hasOwn(descriptor, 'value') || !descriptor.enumerable) {
      throw new TypeError('Account-integrity context fields are invalid.');
    }
  }
  const signalsDescriptor = Object.getOwnPropertyDescriptor(input, 'signals');
  const signals = signalsDescriptor ? signalsDescriptor.value : [];
  const signals = signalsDescriptor ? snapshotSignalArray(signalsDescriptor.value) : [];

  const accepted = new Map();
  for (let index = 0; index < signals.length; index += 1) {
    const signalDescriptor = Object.getOwnPropertyDescriptor(signals, String(index));
    if (!signalDescriptor || !Object.hasOwn(signalDescriptor, 'value') || !signalDescriptor.enumerable) {
      throw new TypeError('Each account-integrity signal must be an own data element.');
    }
    const signal = signalDescriptor.value;
    if (!signal || typeof signal !== 'object' || Array.isArray(signal)) {
      throw new TypeError('Each account-integrity signal must be an object.');
    }
    const prototype = Object.getPrototypeOf(signal);
    if (prototype !== Object.prototype && prototype !== null) {
      throw new TypeError('Each account-integrity signal must be a plain record.');
    }
    const signalFields = new Set(['code', 'corroborated', 'evidenceRef']);
    for (const key of Reflect.ownKeys(signal)) {
      if (typeof key !== 'string' || !signalFields.has(key)) {
        throw new TypeError('Each account-integrity signal has unknown fields.');
      }
    }

    // Do not accept inherited fields or accessors for security decisions.
    // Reading only own data properties prevents prototype pollution and
    // getter side effects from silently supplying evidence or corroboration.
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
