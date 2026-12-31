import { commitTenantMutation } from "./tenantMutationTransaction.mjs";

const OBJECT_ID = /^[a-fA-F0-9]{24}$/;
const BLOCK_QUERY_MAX_TIME_MS = 10_000;
function snapshotRecord(value, allowed, code) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.some((key) => typeof key !== "string" || !allowed.has(key))) throw new Error();
    const output = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      output[key] = descriptor.value;
    }
    return output;
  } catch { throw new TypeError(code); }
}

/**
 * Create or revoke a member safety block under tenant scope. Authorization,
 * target-account activity, version checks, the block mutation and audit append
 * all execute in the same MongoDB transaction. Discovery/messaging callers
 * must still invoke areAccountsBlockedByRecords as a fail-closed access gate.
 */
export async function setMemberSafetyBlock(input, dependencies) {
  const args = snapshotRecord(input, new Set([
    "tenantScope", "actorId", "targetAccountId", "operation", "expectedVersion",
  ]), "MEMBER_SAFETY_BLOCK_INPUT_INVALID");
  const deps = snapshotRecord(dependencies, new Set([
    "connection", "runWithTenant", "AuditLog", "NotificationOutbox",
    "Account", "Block", "authorizeBlock",
  ]), "MEMBER_SAFETY_BLOCK_DEPENDENCIES_INVALID");
  if (typeof args.actorId !== "string" || !OBJECT_ID.test(args.actorId) ||
      typeof args.targetAccountId !== "string" || !OBJECT_ID.test(args.targetAccountId) ||
      args.actorId === args.targetAccountId ||
      !["block", "unblock"].includes(args.operation) ||
      (args.operation === "unblock" && (!Number.isSafeInteger(args.expectedVersion) || args.expectedVersion < 0)) ||
      !deps.Account || typeof deps.Account.findOne !== "function" ||
      !deps.Block || typeof deps.Block.findOne !== "function" ||
      typeof deps.Block.create !== "function" ||
      typeof deps.authorizeBlock !== "function") {
    throw new TypeError("MEMBER_SAFETY_BLOCK_ARGUMENTS_INVALID");
  }
  return commitTenantMutation({
    tenantScope: args.tenantScope,
    actorId: args.actorId,
    action: args.operation === "block" ? "member.safety.block.requested" : "member.safety.unblock.requested",
    targetType: "Block",
    targetId: args.actorId + ":" + args.targetAccountId,
    metadata: {
      operation: args.operation,
      expectedVersion: args.expectedVersion ?? null,
    },
    notifications: [],
    mutate: async ({ session, tenantId, actorId }) => {
      const allowed = await deps.authorizeBlock({
        session, tenantId, actorId, targetAccountId: args.targetAccountId,
      });
      if (allowed !== true) throw new Error("MEMBER_SAFETY_BLOCK_NOT_AUTHORIZED");
      if (args.operation === "block") {
        const targetQuery = deps.Account.findOne({
          _id: args.targetAccountId, tenantId, active: true,
        });
        if (!targetQuery || typeof targetQuery.select !== "function" ||
            typeof targetQuery.maxTimeMS !== "function" || typeof targetQuery.session !== "function") {
          throw new TypeError("MEMBER_SAFETY_BLOCK_TARGET_QUERY_INVALID");
        }
        const target = await targetQuery.select("_id")
          .maxTimeMS(BLOCK_QUERY_MAX_TIME_MS).session(session);
        if (!target) throw new Error("MEMBER_SAFETY_BLOCK_TARGET_NOT_FOUND");
      }
      const filter = {
        tenantId,
        blockerId: actorId,
        blockedAccountId: args.targetAccountId,
      };
      const blockQuery = deps.Block.findOne(filter);
      if (!blockQuery || typeof blockQuery.maxTimeMS !== "function" || typeof blockQuery.session !== "function") {
        throw new TypeError("MEMBER_SAFETY_BLOCK_QUERY_INVALID");
      }
      const existing = await blockQuery.maxTimeMS(BLOCK_QUERY_MAX_TIME_MS).session(session);
      if (args.operation === "block") {
        if (existing) {
          return Object.freeze({ blocked: true, changed: false, version: Number.isSafeInteger(existing.version) ? existing.version : null });
        }
        const [created] = await deps.Block.create([filter], { session });
        return Object.freeze({ blocked: true, changed: true, blockId: String(created._id), version: created.version ?? 0 });
      }
      if (!existing) return Object.freeze({ blocked: false, changed: false, version: null });
      if (!Number.isSafeInteger(existing.version) || existing.version !== args.expectedVersion) {
        throw new Error("MEMBER_SAFETY_BLOCK_VERSION_CONFLICT");
      }
      await existing.deleteOne({ session });
      return Object.freeze({ blocked: false, changed: true, version: null });
    },
  }, {
    connection: deps.connection,
    runWithTenant: deps.runWithTenant,
    AuditLog: deps.AuditLog,
    NotificationOutbox: deps.NotificationOutbox,
  });
}
