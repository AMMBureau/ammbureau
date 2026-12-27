import { assertPlainDataRecord } from "./plainDataContract.mjs";
const FILTERS = new Set(["countryCodes", "regionCodes", "ageRange", "languages", "maritalStatuses", "educationLevels", "occupationCategories"]);
function snapshotRecord(value, field) {
  assertPlainDataRecord(value, field);
  try {
    const snapshot = Object.create(null);
    for (const key of Reflect.ownKeys(value)) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (typeof key !== "string" || !descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
        throw new TypeError("INVALID_" + field.toUpperCase());
      }
      Object.defineProperty(snapshot, key, { value: descriptor.value, enumerable: true, writable: false, configurable: false });
    }
    return snapshot;
  } catch {
    throw new TypeError("INVALID_" + field.toUpperCase());
  }
}
function snapshotDenseArray(value, field) {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) throw new TypeError();
    const lengthDescriptor = Object.getOwnPropertyDescriptor(value, "length");
    if (!lengthDescriptor || !Object.hasOwn(lengthDescriptor, "value") ||
        !Number.isSafeInteger(lengthDescriptor.value) || lengthDescriptor.value < 0) throw new TypeError();
    const length = lengthDescriptor.value;
    const keys = Reflect.ownKeys(value);
    if (keys.length !== length + 1 || !keys.includes("length")) throw new TypeError();
    const result = [];
    for (let index = 0; index < length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new TypeError();
      result.push(descriptor.value);
    }
    return result;
  } catch {
    throw new TypeError("INVALID_" + field.toUpperCase());
  }
}
function text(value, field) { if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`); }
function audit(context) { text(context.auditEventId, "audit_event_id"); }
function timestamp(value) {
  if (typeof value !== "string") throw new TypeError("INVALID_NOW");
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed) || new Date(parsed).toISOString() !== value) throw new TypeError("INVALID_NOW");
  return value;
}
function normalizeCriteria(criteria) {
  criteria = snapshotRecord(criteria, "search_criteria");
  const keys = Object.keys(criteria);
  if (!keys.length || keys.some((key) => !FILTERS.has(key))) throw new Error("SEARCH_FILTER_NOT_ALLOWED");
  const normalized = {};
  for (const key of keys) {
    if (key === "ageRange") {
      const range = criteria.ageRange;
      const safeRange = snapshotRecord(range, "search_age_range");
      if (!Number.isInteger(safeRange.min) || !Number.isInteger(safeRange.max) ||
          safeRange.min < 18 || safeRange.max > 100 || safeRange.min > safeRange.max) throw new Error("INVALID_AGE_RANGE");
      normalized.ageRange = { min: safeRange.min, max: safeRange.max };
      continue;
    }
    const values = snapshotDenseArray(criteria[key], "search_filter_values");
    if (values.length === 0 || values.length > 100 ||
        values.some((value) => typeof value !== "string" || value.trim() === "")) throw new Error("INVALID_SEARCH_FILTER_VALUES");
    const unique = [...new Set(values.map((value) => value.trim()))];
    if (key === "countryCodes" && unique.some((value) => !/^[A-Z]{2}$/.test(value))) throw new Error("INVALID_COUNTRY_CODE");
    if (key === "languages" && unique.some((value) => !/^[a-z]{2,3}(-[A-Z]{2})?$/.test(value))) throw new Error("INVALID_LANGUAGE_CODE");
    normalized[key] = unique;
  }
  return normalized;
}

/**
 * Private saved-search lifecycle. This deliberately rejects unspecified/sensitive
 * filter keys; adding new dimensions requires privacy/legal review and explicit
 * product approval. The API must persist consent, enforce quota and audit atomically.
 */
export function createSavedSearch(command, actor, context = {}) {
  command = snapshotRecord(command, "saved_search_command");
  actor = snapshotRecord(actor, "saved_search_actor");
  context = snapshotRecord(context, "saved_search_context");
  text(actor.id, "actor_id"); text(actor.tenantId, "actor_tenant_id");
  if (actor.role !== "member" || context.memberStatus !== "active") throw new Error("ACTIVE_MEMBER_REQUIRED");
  if (context.discoveryConsentActive !== true) throw new Error("DISCOVERY_CONSENT_REQUIRED");
  if (!Number.isInteger(context.currentSearchCount) || !Number.isInteger(context.maxSearches) ||
      context.currentSearchCount < 0 || context.maxSearches < 1 || context.currentSearchCount >= context.maxSearches) throw new Error("SAVED_SEARCH_QUOTA_EXCEEDED");
  text(command.id, "search_id"); text(command.name, "search_name"); text(command.idempotencyKey, "idempotency_key");
  audit(context);
  if (context.now === undefined) throw new TypeError("SAVED_SEARCH_NOW_REQUIRED");
  const now = timestamp(context.now);
  return { id: command.id, tenantId: actor.tenantId, ownerId: actor.id, name: command.name.trim().slice(0, 80),
    criteria: normalizeCriteria(command.criteria), status: "active", visibility: "private",
    version: 1, idempotencyKey: command.idempotencyKey, createdAt: now, updatedAt: now,
    lastAuditEventId: context.auditEventId };
}
export function transitionSavedSearch(record, command, actor, context = {}) {
  record = snapshotRecord(record, "saved_search_record");
  command = snapshotRecord(command, "saved_search_command");
  actor = snapshotRecord(actor, "saved_search_actor");
  context = snapshotRecord(context, "saved_search_context");
  for (const key of ["id", "tenantId", "ownerId", "status"]) text(record[key], key);
  text(actor.id, "actor_id"); text(actor.tenantId, "actor_tenant_id");
  if (actor.tenantId !== record.tenantId) throw new Error("TENANT_SCOPE_MISMATCH");
  if (actor.id !== record.ownerId || actor.role !== "member") throw new Error("SAVED_SEARCH_OWNER_REQUIRED");
  audit(context);
  if (context.now === undefined) throw new TypeError("SAVED_SEARCH_NOW_REQUIRED");
  const now = timestamp(context.now);
  const next = { ...record, updatedAt: now, lastAuditEventId: context.auditEventId };
  switch (command.type) {
    case "update":
      if (record.status !== "active" && record.status !== "paused") throw new Error("SAVED_SEARCH_NOT_EDITABLE");
      text(command.name, "search_name");
      next.name = command.name.trim().slice(0, 80);
      next.criteria = normalizeCriteria(command.criteria);
      next.version = (Number.isInteger(record.version) && record.version > 0 ? record.version : 0) + 1; break;
    case "pause":
      if (record.status !== "active") throw new Error("SAVED_SEARCH_NOT_ACTIVE");
      next.status = "paused"; next.pausedAt = now; break;
    case "resume":
      if (record.status !== "paused") throw new Error("SAVED_SEARCH_NOT_PAUSED");
      if (context.discoveryConsentActive !== true) throw new Error("DISCOVERY_CONSENT_REQUIRED");
      next.status = "active"; next.resumedAt = now; break;
    case "delete":
      if (record.status === "deleted") throw new Error("SAVED_SEARCH_ALREADY_DELETED");
      next.status = "deleted"; next.deletedAt = now; next.criteria = null; break;
    default: throw new Error("UNKNOWN_SAVED_SEARCH_COMMAND");
  }
  return next;
}
export function isSavedSearchRunnable(record, context = {}) {
  try {
    const safeRecord = snapshotRecord(record, "saved_search_record");
    const safeContext = snapshotRecord(context, "saved_search_context");
    return safeRecord.status === "active" && safeRecord.visibility === "private" &&
      safeContext.discoveryConsentActive === true;
  } catch {
    return false;
  }
}
