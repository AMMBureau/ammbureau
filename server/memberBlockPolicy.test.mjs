import test from "node:test";
import assert from "node:assert/strict";
import { areAccountsBlockedByRecords } from "./memberBlockPolicy.mjs";

const tenantId = "tenant-1";
const accountAId = "account-a";
const accountBId = "account-b";
const record = (overrides = {}) => ({
  tenantId,
  blockerId: accountAId,
  blockedAccountId: accountBId,
  ...overrides,
});

test("no records means no block when the query result is valid", () => {
  assert.equal(areAccountsBlockedByRecords([], tenantId, accountAId, accountBId), false);
});

test("a persisted block denies access in either direction", () => {
  assert.equal(areAccountsBlockedByRecords([record()], tenantId, accountAId, accountBId), true);
  assert.equal(
    areAccountsBlockedByRecords([record({ blockerId: accountBId, blockedAccountId: accountAId })], tenantId, accountAId, accountBId),
    true,
  );
});

test("multiple valid same-tenant records are evaluated without treating numeric indices as malformed", () => {
  const unrelated = record({ blockerId: "account-c", blockedAccountId: "account-d" });
  const unrelatedAgain = record({ blockerId: "account-e", blockedAccountId: "account-f" });
  assert.equal(areAccountsBlockedByRecords([unrelated, unrelatedAgain], tenantId, accountAId, accountBId), false);
  assert.equal(areAccountsBlockedByRecords([unrelated, record()], tenantId, accountAId, accountBId), true);
  assert.equal(
    areAccountsBlockedByRecords([unrelated, record({ blockerId: accountBId, blockedAccountId: accountAId })], tenantId, accountAId, accountBId),
    true,
  );
});

test("unrelated records in the same tenant do not block this pair", () => {
  assert.equal(
    areAccountsBlockedByRecords([record({ blockerId: "account-c", blockedAccountId: "account-d" })], tenantId, accountAId, accountBId),
    false,
  );
});

test("tenant mismatch is a deny result, not evidence of clearance", () => {
  assert.equal(areAccountsBlockedByRecords([record({ tenantId: "tenant-2" })], tenantId, accountAId, accountBId), true);
});

test("malformed arguments and malformed records fail closed", () => {
  assert.equal(areAccountsBlockedByRecords(null, tenantId, accountAId, accountBId), true);
  assert.equal(areAccountsBlockedByRecords([], "", accountAId, accountBId), true);
  assert.equal(areAccountsBlockedByRecords([null], tenantId, accountAId, accountBId), true);
  assert.equal(areAccountsBlockedByRecords([record({ blockerId: undefined })], tenantId, accountAId, accountBId), true);
  assert.equal(areAccountsBlockedByRecords([record({ blockedAccountId: "" })], tenantId, accountAId, accountBId), true);
});

test("sparse arrays and accessor-backed evidence fail closed without invoking getters", () => {
  const sparse = [];
  sparse.length = 1;
  assert.equal(areAccountsBlockedByRecords(sparse, tenantId, accountAId, accountBId), true);

  let getterCalls = 0;
  const accessorRecord = {
    tenantId,
    blockedAccountId: accountBId,
    get blockerId() {
      getterCalls += 1;
      return accountAId;
    },
  };
  assert.equal(areAccountsBlockedByRecords([accessorRecord], tenantId, accountAId, accountBId), true);
  assert.equal(getterCalls, 0);
});

test("inherited and custom-prototype records fail closed", () => {
  const inherited = Object.assign(Object.create({ blockerId: accountAId }), {
    tenantId,
    blockedAccountId: accountBId,
  });
  assert.equal(areAccountsBlockedByRecords([inherited], tenantId, accountAId, accountBId), true);
});

test("does not invoke proxy get traps when reading block record array length", () => {
  let getCalls = 0;
  const records = new Proxy([record()], {
    get(target, key, receiver) {
      getCalls += 1;
      return Reflect.get(target, key, receiver);
    },
  });
  assert.equal(areAccountsBlockedByRecords(records, tenantId, accountAId, accountBId), true);
  assert.equal(getCalls, 0);
});

test("rejects arrays with extra keys and hostile length descriptors", () => {
  const extraKey = [record()];
  Object.defineProperty(extraKey, "extra", { value: true, enumerable: true });
  assert.equal(areAccountsBlockedByRecords(extraKey, tenantId, accountAId, accountBId), true);
  const hostileLength = new Proxy([record()], {
    getOwnPropertyDescriptor(target, key) {
      if (key === "length") throw new Error("length descriptor trap");
      return Reflect.getOwnPropertyDescriptor(target, key);
    },
  });
  assert.equal(areAccountsBlockedByRecords(hostileLength, tenantId, accountAId, accountBId), true);
});

test("hostile and revoked Proxy traps fail closed without escaping the block gate", () => {
  const valid = record();
  const handlers = [
    { getPrototypeOf() { throw new Error("prototype trap"); } },
    { ownKeys() { throw new Error("ownKeys trap"); } },
    { getOwnPropertyDescriptor() { throw new Error("descriptor trap"); } },
  ];
  for (const handler of handlers) {
    assert.equal(
      areAccountsBlockedByRecords([new Proxy(valid, handler)], tenantId, accountAId, accountBId),
      true,
    );
    assert.equal(
      areAccountsBlockedByRecords(new Proxy([valid], handler), tenantId, accountAId, accountBId),
      true,
    );
  }
  const revokedRecord = Proxy.revocable(valid, {});
  revokedRecord.revoke();
  assert.equal(areAccountsBlockedByRecords([revokedRecord.proxy], tenantId, accountAId, accountBId), true);
  const revokedArray = Proxy.revocable([valid], {});
  revokedArray.revoke();
  assert.equal(areAccountsBlockedByRecords(revokedArray.proxy, tenantId, accountAId, accountBId), true);
});
