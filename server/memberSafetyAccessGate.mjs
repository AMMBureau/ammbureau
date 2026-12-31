import { areAccountsBlockedByRecords } from "./memberBlockPolicy.mjs";

const OBJECT_ID = /^[a-fA-F0-9]{24}$/;
const BLOCK_ACCESS_QUERY_MAX_TIME_MS = 10_000;
const BLOCK_ACCESS_QUERY_MAX_RESULTS = 1;

function snapshotInput(value) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new Error();
    const allowed = new Set(["tenantId", "accountAId", "accountBId"]);
    const keys = Reflect.ownKeys(value);
    if (keys.length !== allowed.size || keys.some((key) => typeof key !== "string" || !allowed.has(key))) throw new Error();
    const output = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      output[key] = descriptor.value;
    }
    return output;
  } catch {
    throw new TypeError("MEMBER_SAFETY_ACCESS_INPUT_INVALID");
  }
}

function canonicalAccountId(value) {
  if (typeof value === "string" && OBJECT_ID.test(value)) return value.toLowerCase();
  if (value && typeof value === "object" && typeof value.toString === "function") {
    const result = value.toString();
    if (typeof result === "string" && OBJECT_ID.test(result)) return result.toLowerCase();
  }
  return null;
}

/**
 * Database-backed bilateral block gate for server-side member interactions.
 *
 * Call this before discovery, introductions, messaging, media access, search
 * exposure, or notification fanout. The query is tenant-scoped and checks
 * both directions. A matching block, malformed record, or database failure
 * denies the interaction. The authenticated caller must supply tenant/account
 * identities; never accept these values from an untrusted request body.
 */
export async function assertMemberInteractionAllowed(input, dependencies) {
  const args = snapshotInput(input);
  if (typeof args.tenantId !== "string" || !OBJECT_ID.test(args.tenantId)) {
    throw new TypeError("MEMBER_SAFETY_ACCESS_TENANT_INVALID");
  }
  const accountAId = canonicalAccountId(args.accountAId);
  const accountBId = canonicalAccountId(args.accountBId);
  if (!accountAId || !accountBId || accountAId === accountBId) {
    throw new TypeError("MEMBER_SAFETY_ACCESS_ACCOUNT_INVALID");
  }
  if (!dependencies || typeof dependencies !== "object" ||
      typeof dependencies.Block?.find !== "function") {
    throw new TypeError("MEMBER_SAFETY_ACCESS_DEPENDENCIES_INVALID");
  }

  const filter = {
    tenantId: args.tenantId,
    $or: [
      { blockerId: accountAId, blockedAccountId: accountBId },
      { blockerId: accountBId, blockedAccountId: accountAId },
    ],
  };
  let records;
  try {
    let query = dependencies.Block.find(filter);
    if (!query || typeof query.limit !== "function" || typeof query.maxTimeMS !== "function" ||
        typeof query.select !== "function" || typeof query.lean !== "function") {
      throw new TypeError("MEMBER_SAFETY_ACCESS_QUERY_ADAPTER_INVALID");
    }
    query = query.limit(BLOCK_ACCESS_QUERY_MAX_RESULTS);
    if (!query || typeof query.maxTimeMS !== "function") {
      throw new TypeError("MEMBER_SAFETY_ACCESS_QUERY_ADAPTER_INVALID");
    }
    query = query.maxTimeMS(BLOCK_ACCESS_QUERY_MAX_TIME_MS);
    if (!query || typeof query.select !== "function") {
      throw new TypeError("MEMBER_SAFETY_ACCESS_QUERY_ADAPTER_INVALID");
    }
    query = query.select("tenantId blockerId blockedAccountId");
    if (!query || typeof query.lean !== "function") {
      throw new TypeError("MEMBER_SAFETY_ACCESS_QUERY_ADAPTER_INVALID");
    }
    records = await query.lean();
  } catch {
    throw new Error("MEMBER_SAFETY_ACCESS_CHECK_UNAVAILABLE");
  }

  const normalized = Array.isArray(records) ? records.map((record) => {
    try {
      if (!record || typeof record !== "object") return record;
      return {
        tenantId: String(record.tenantId),
        blockerId: String(record.blockerId),
        blockedAccountId: String(record.blockedAccountId),
      };
    } catch {
      return record;
    }
  }) : records;

  if (areAccountsBlockedByRecords(normalized, args.tenantId, accountAId, accountBId)) {
    throw new Error("MEMBER_INTERACTION_BLOCKED");
  }
  return Object.freeze({ allowed: true, tenantId: args.tenantId });
}
