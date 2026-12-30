const CONTEXT_FIELDS = new Set([
  "decisionId", "requestId", "tenantId", "actorType", "actorId",
  "action", "resourceType", "resourceId", "module", "purpose",
  "facts", "requestedAt",
]);
const FACT_FIELDS = new Set([
  "kind", "jurisdictionCode", "sourceType", "sourceReference",
  "confidence", "observedAt", "purpose",
]);
const MAX_FACTS = 64;
const MAX_TEXT = 256;
const ERROR = "INVALID_JURISDICTION_CONTEXT";

function invalid() {
  return new TypeError(ERROR);
}

function ownDataRecord(value) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw invalid();
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw invalid();
    const snapshot = Object.create(null);
    for (const key of Reflect.ownKeys(value)) {
      if (typeof key !== "string") throw invalid();
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw invalid();
      Object.defineProperty(snapshot, key, {
        value: descriptor.value, enumerable: true, writable: false, configurable: false,
      });
    }
    return snapshot;
  } catch {
    throw invalid();
  }
}

function exactFields(record, allowed) {
  for (const key of Reflect.ownKeys(record)) {
    if (typeof key !== "string" || !allowed.has(key)) throw invalid();
  }
}

function requiredText(record, key, pattern = null) {
  const descriptor = Object.getOwnPropertyDescriptor(record, key);
  if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw invalid();
  const value = descriptor.value;
  if (typeof value !== "string" || value.length < 1 || value.length > MAX_TEXT ||
      value !== value.trim() || (pattern && !pattern.test(value))) throw invalid();
  return value;
}

function isoDate(value) {
  if (typeof value !== "string" || value.length > 40) throw invalid();
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString() !== value) throw invalid();
  return value;
}

/**
 * Validate and snapshot a purpose-limited jurisdiction decision context.
 * This is a data-contract guard only: it does not resolve applicable law,
 * establish legal permission, evaluate a policy bundle, or authorize an action.
 * Callers must obtain facts from trusted, permitted sources and invoke a
 * fail-closed policy decision point before any material side effect.
 */
function normalizeJurisdictionContextInternal(input) {
  const context = ownDataRecord(input);
  exactFields(context, CONTEXT_FIELDS);

  const normalized = {
    decisionId: requiredText(context, "decisionId", /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/),
    requestId: requiredText(context, "requestId", /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/),
    tenantId: requiredText(context, "tenantId", /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/),
    actorType: requiredText(context, "actorType", /^(user|service|agent|operator)$/),
    actorId: requiredText(context, "actorId", /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/),
    action: requiredText(context, "action", /^[a-z][a-z0-9._:-]{1,127}$/),
    resourceType: requiredText(context, "resourceType", /^[a-z][a-z0-9._:-]{1,63}$/),
    resourceId: requiredText(context, "resourceId", /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/),
    module: requiredText(context, "module", /^[a-z][a-z0-9-]{1,63}$/),
    purpose: requiredText(context, "purpose", /^[a-z][a-z0-9._:-]{1,127}$/),
    requestedAt: isoDate(context.requestedAt),
  };

  const facts = context.facts;
  if (!Array.isArray(facts) || Object.getPrototypeOf(facts) !== Array.prototype ||
      facts.length > MAX_FACTS) throw invalid();

  const factDescriptors = Object.getOwnPropertyDescriptors(facts);
  for (const key of Reflect.ownKeys(facts)) {
    if (key === "length") continue;
    if (typeof key !== "string" || !/^(0|[1-9][0-9]*)$/.test(key) ||
        Number(key) >= facts.length) throw invalid();
  }
  const normalizedFacts = [];
  for (let i = 0; i < facts.length; i += 1) {
    const itemDescriptor = factDescriptors[String(i)];
    if (!itemDescriptor || !Object.hasOwn(itemDescriptor, "value") || !itemDescriptor.enumerable) throw invalid();
    const fact = ownDataRecord(itemDescriptor.value);
    exactFields(fact, FACT_FIELDS);
    const confidence = fact.confidence;
    if (typeof confidence !== "number" || !Number.isFinite(confidence) ||
        confidence < 0 || confidence > 1) throw invalid();
    const factPurpose = requiredText(fact, "purpose", /^[a-z][a-z0-9._:-]{1,127}$/);
    if (factPurpose !== normalized.purpose) throw invalid();
    normalizedFacts.push(Object.freeze({
      kind: requiredText(fact, "kind", /^[a-z][a-z0-9._:-]{1,63}$/),
      jurisdictionCode: requiredText(fact, "jurisdictionCode", /^[A-Z0-9][A-Z0-9-]{1,15}$/),
      sourceType: requiredText(fact, "sourceType", /^(verified-record|user-declared|provider-record|official-register|contract|operator-attested)$/),
      sourceReference: requiredText(fact, "sourceReference"),
      confidence,
      observedAt: isoDate(fact.observedAt),
      purpose: factPurpose,
    }));
  }

  normalized.facts = Object.freeze(normalizedFacts);
  return Object.freeze(normalized);
}


export function normalizeJurisdictionContext(input) {
  try {
    return normalizeJurisdictionContextInternal(input);
  } catch {
    // Normalize nested-array and Proxy reflection failures to one stable denial.
    throw invalid();
  }
}
