import { createHash } from "node:crypto";
import { commitTenantMutation } from "./tenantMutationTransaction.mjs";
import { normalizeTenantScope } from "./tenantScope.mjs";
import { assertPartnerSupportContract } from "./partnerSupportContractPolicy.mjs";

const INPUT_KEYS = [
  "tenantScope", "actorId", "packageId", "expectedVersion", "category", "title",
  "deliverables", "restriction", "expiresAt", "receiptRequired", "reportingCadence",
  "financialReturnPromised", "repaymentTermsDocumented", "memberDataAccess",
  "safetyInfluence", "moderationInfluence", "verificationInfluence", "matchingInfluence", "signal",
];
const DEPENDENCY_KEYS = [
  "connection", "runWithTenant", "AuditLog", "NotificationOutbox",
  "PartnerSupportPackage", "authorizePackageManagement",
];
const OBJECT_ID = /^[a-fA-F0-9]{24}$/;
const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;

function snapshotRecord(value, allowed, code, required = allowed) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.some(key => typeof key !== "string" || !allowed.includes(key)) ||
      required.some(key => !keys.includes(key))) throw new Error();
    const output = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      Object.defineProperty(output, key, { value: descriptor.value, enumerable: true });
    }
    return output;
  } catch {
    throw new TypeError(code);
  }
}

/**
 * Append one tenant-scoped, immutable, non-return support-package definition.
 *
 * The expected-version compare-and-set and package insert share the audit
 * transaction. The unique tenant/package/version index is the concurrent
 * writer guard. This service records internal definitions only: it does not
 * publish an offer, accept or acknowledge funds, issue receipts, create
 * partner entitlements, post ledger entries or initiate payments.
 *
 * The application composition root must derive tenantScope/actorId from an
 * authenticated request and mount this service behind an authorized route.
 */
export async function recordPartnerSupportPackageDefinition(input, dependencies) {
  const args = snapshotRecord(input, INPUT_KEYS, "FMP_SUPPORT_PACKAGE_RECORD_INPUT_INVALID", INPUT_KEYS.filter(key => key !== "signal"));
  const deps = snapshotRecord(dependencies, DEPENDENCY_KEYS, "FMP_SUPPORT_PACKAGE_RECORD_DEPENDENCIES_INVALID");
  if ((args.signal !== undefined && !(typeof AbortSignal !== "undefined" && args.signal instanceof AbortSignal)) ||
      typeof args.actorId !== "string" || !OBJECT_ID.test(args.actorId) ||
      typeof args.packageId !== "string" || !IDENTIFIER.test(args.packageId) ||
      !Number.isSafeInteger(args.expectedVersion) || args.expectedVersion < 0 ||
      typeof deps.PartnerSupportPackage !== "function" ||
      typeof deps.PartnerSupportPackage.findOne !== "function" ||
      typeof deps.authorizePackageManagement !== "function") {
    throw new TypeError("FMP_SUPPORT_PACKAGE_RECORD_ARGUMENTS_INVALID");
  }
  if (args.signal?.aborted) {
    throw args.signal.reason ?? new DOMException("The operation was aborted.", "AbortError");
  }
  const version = args.expectedVersion + 1;
  if (!Number.isSafeInteger(version) || version < 1) {
    throw new RangeError("FMP_SUPPORT_PACKAGE_VERSION_OVERFLOW");
  }
  const definition = assertPartnerSupportContract({
    packageId: args.packageId,
    version,
    category: args.category,
    title: args.title,
    deliverables: args.deliverables,
    restriction: args.restriction,
    expiresAt: args.expiresAt,
    receiptRequired: args.receiptRequired,
    reportingCadence: args.reportingCadence,
    financialReturnPromised: args.financialReturnPromised,
    repaymentTermsDocumented: args.repaymentTermsDocumented,
    memberDataAccess: args.memberDataAccess,
    safetyInfluence: args.safetyInfluence,
    moderationInfluence: args.moderationInfluence,
    verificationInfluence: args.verificationInfluence,
    matchingInfluence: args.matchingInfluence,
  });
  const scope = normalizeTenantScope(args.tenantScope);
  const payloadHash = createHash("sha256").update(JSON.stringify(definition), "utf8").digest("hex");

  return commitTenantMutation({
    tenantScope: scope,
    actorType: "user",
    actorId: args.actorId,
    action: "finance.support_package.version_recorded",
    targetType: "PartnerSupportPackage",
    targetId: args.packageId + ":" + version,
    metadata: {
      packageId: args.packageId,
      version,
      category: definition.category,
      payloadHash,
      published: false,
      fundsAccepted: false,
    },
    notifications: [],
    signal: args.signal,
    mutate: async ({ session, tenantId, actorId, signal }) => {
      const authorized = await deps.authorizePackageManagement({
        session, tenantId, actorId, packageId: args.packageId, action: "record_version", signal,
      });
      if (signal?.aborted) throw signal.reason ?? new DOMException("The operation was aborted.", "AbortError");
      if (authorized !== true) throw new Error("FMP_SUPPORT_PACKAGE_NOT_AUTHORIZED");

      const query = deps.PartnerSupportPackage.findOne({
        tenantId, packageId: args.packageId,
      });
      if (!query || typeof query.sort !== "function" || typeof query.maxTimeMS !== "function" || typeof query.session !== "function") {
        throw new TypeError("FMP_SUPPORT_PACKAGE_QUERY_INVALID");
      }
      const latest = await query.sort({ version: -1 }).maxTimeMS(10_000).session(session);
      if (latest && (String(latest.tenantId) !== tenantId ||
          String(latest.packageId) !== args.packageId ||
          !Number.isSafeInteger(latest.version) || latest.version < 1)) {
        throw new Error("FMP_SUPPORT_PACKAGE_SCOPE_OR_VERSION_INVALID");
      }
      const currentVersion = latest?.version ?? 0;
      if (currentVersion !== args.expectedVersion) {
        throw new Error("FMP_SUPPORT_PACKAGE_VERSION_CONFLICT");
      }

      const document = new deps.PartnerSupportPackage({
        tenantId,
        createdBy: actorId,
        ...definition,
      });
      await document.save({ session });
      return Object.freeze({
        packageId: args.packageId,
        version,
        payloadHash,
        persisted: true,
        duplicate: false,
        published: false,
        fundsAccepted: false,
        receiptIssued: false,
        partnerEntitlementCreated: false,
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
