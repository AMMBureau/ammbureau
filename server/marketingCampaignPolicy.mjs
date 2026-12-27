const OBJECTIVES = new Set(["awareness", "education", "event_information", "service_information", "public_launch"]);
const CHANNELS = new Set(["website", "telegram", "email", "tiktok", "instagram", "youtube", "facebook", "linkedin"]);
const CONTEXTS = new Set(["public_launch", "community_education", "chapter_awareness"]);
const CAMPAIGN_KEYS = [
  "id", "tenantId", "ownerActorId", "name", "objective", "startAt", "endAt",
  "markets", "channels", "audienceSegments", "destinationUrl", "currency",
  "totalBudgetMinor", "dailyBudgetMinor",
];
const SEGMENT_KEYS = ["kind", "value"];

function isPlainRecord(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function readDataProperties(value, allowedKeys) {
  if (!isPlainRecord(value)) return null;
  const keys = Reflect.ownKeys(value);
  if (keys.length !== allowedKeys.length || keys.some((key) => typeof key !== "string" || !allowedKeys.includes(key))) return null;
  const output = Object.create(null);
  for (const key of allowedKeys) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) return null;
    output[key] = descriptor.value;
  }
  return output;
}

function isText(value, maxLength = 160) {
  return typeof value === "string" && value.trim().length > 0 && value.length <= maxLength && value === value.trim();
}

function isIdentifier(value) {
  return isText(value, 128) && /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value);
}

function isCountryCode(value) {
  return typeof value === "string" && /^[A-Z]{2}$/.test(value) ? value : null;
}

function isLanguageTag(value) {
  return typeof value === "string" && /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(value) ? value : null;
}

function readDenseArray(value, validator, maxItems = 50) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return null;
  // Snapshot array shape and entries from own descriptors. Do not invoke
  // caller-controlled Proxy get traps for length or numeric indexes.
  const lengthDescriptor = Object.getOwnPropertyDescriptor(value, "length");
  if (!lengthDescriptor || !Object.hasOwn(lengthDescriptor, "value") ||
      !Number.isSafeInteger(lengthDescriptor.value) || lengthDescriptor.value < 1 ||
      lengthDescriptor.value > maxItems) return null;
  const length = lengthDescriptor.value;
  const keys = Reflect.ownKeys(value);
  if (keys.length !== length + 1 ||
      keys.some((key) => key !== "length" &&
        (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key) || Number(key) >= length))) return null;
  const result = [];
  for (let index = 0; index < length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
    if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) return null;
    const item = validator(descriptor.value);
    if (item === null) return null;
    result.push(item);
  }
  if (new Set(result.map((item) => typeof item === "string" ? item : JSON.stringify(item))).size !== result.length) return null;
  return result;
}
function validInstant(value) {
  if (!isText(value, 32)) return false;
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString() === value;
}

function validDestination(value) {
  if (!isText(value, 2048)) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.search && !url.hash;
  } catch {
    return false;
  }
}

/**
 * Validates and normalizes a manual-only AMG campaign draft.
 *
 * This is a pure policy boundary: it does not persist data, authorize an actor,
 * create an audit event, call a provider, publish content, or spend money.
 * Callers must perform canonical AMMB authentication, tenant authorization,
 * audit persistence and approval checks before using this result.
 */
export function createMarketingCampaignDraft(input) {
  try {
    const record = readDataProperties(input, CAMPAIGN_KEYS);
    if (!record) return { ok: false, code: "invalid_record_shape" };

    if (![record.id, record.tenantId, record.ownerActorId].every(isIdentifier)) {
      return { ok: false, code: "invalid_identity" };
    }
    if (!isText(record.name, 120) || !OBJECTIVES.has(record.objective)) {
      return { ok: false, code: "invalid_campaign_details" };
    }
    if (!validInstant(record.startAt) || !validInstant(record.endAt) ||
        new Date(record.endAt).getTime() <= new Date(record.startAt).getTime()) {
      return { ok: false, code: "invalid_campaign_window" };
    }

    const markets = readDenseArray(record.markets, isCountryCode, 30);
    const channels = readDenseArray(record.channels, (value) => CHANNELS.has(value) ? value : null, 12);
    const audienceSegments = readDenseArray(record.audienceSegments, (value) => {
      const segment = readDataProperties(value, SEGMENT_KEYS);
      if (!segment) return null;
      if (segment.kind === "market" && isCountryCode(segment.value)) return { kind: "market", value: segment.value };
      if (segment.kind === "language" && isLanguageTag(segment.value)) return { kind: "language", value: segment.value };
      if (segment.kind === "campaign_context" && CONTEXTS.has(segment.value)) return { kind: "campaign_context", value: segment.value };
      return null;
    }, 20);

    if (!markets || !channels || !audienceSegments) {
      return { ok: false, code: "invalid_aggregate_targeting" };
    }
    if (!validDestination(record.destinationUrl)) return { ok: false, code: "invalid_public_destination" };
    if (typeof record.currency !== "string" || !/^[A-Z]{3}$/.test(record.currency)) return { ok: false, code: "invalid_currency" };
    if (!Number.isSafeInteger(record.totalBudgetMinor) || record.totalBudgetMinor < 0 ||
        !Number.isSafeInteger(record.dailyBudgetMinor) || record.dailyBudgetMinor < 0 ||
        record.dailyBudgetMinor > record.totalBudgetMinor) {
      return { ok: false, code: "invalid_budget" };
    }

    const campaign = Object.freeze({
      schemaVersion: 1,
      id: record.id,
      tenantId: record.tenantId,
      ownerActorId: record.ownerActorId,
      name: record.name,
      objective: record.objective,
      status: "draft",
      approvalState: "not_requested",
      startAt: record.startAt,
      endAt: record.endAt,
      markets: Object.freeze(markets),
      channels: Object.freeze(channels),
      audienceSegments: Object.freeze(audienceSegments.map((segment) => Object.freeze(segment))),
      destinationUrl: record.destinationUrl,
      currency: record.currency,
      totalBudgetMinor: record.totalBudgetMinor,
      dailyBudgetMinor: record.dailyBudgetMinor,
      providerActionsEnabled: false,
    });
    return { ok: true, campaign };
  } catch {
    // Hostile Proxy traps, accessors and malformed object behavior must deny.
    return { ok: false, code: "invalid_record_shape" };
  }
}
