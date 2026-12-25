import test from "node:test";
import assert from "node:assert/strict";
import { assertPlainDataRecord, assertDenseDataArray } from "./plainDataContract.mjs";

test("plain data record rejects proxy traps without leaking trap exceptions", () => {
  const traps = [
    { getPrototypeOf() { throw new Error("trap"); } },
    { ownKeys() { throw new Error("trap"); } },
    { getOwnPropertyDescriptor() { throw new Error("trap"); } },
  ];
  for (const handler of traps) {
    assert.throws(() => assertPlainDataRecord(new Proxy({ id: "actor-1" }, handler), "actor"), {
      name: "TypeError", message: "INVALID_ACTOR_RECORD",
    });
  }
});

test("dense data array rejects revoked and trap-throwing proxies", () => {
  const revoked = Proxy.revocable([], {});
  revoked.revoke();
  assert.throws(() => assertDenseDataArray(revoked.proxy, "participants"), {
    name: "TypeError", message: "INVALID_PARTICIPANTS",
  });
  const proxy = new Proxy(["member-1"], {
    getOwnPropertyDescriptor() { throw new Error("trap"); },
  });
  assert.throws(() => assertDenseDataArray(proxy, "participants"), {
    name: "TypeError", message: "INVALID_PARTICIPANTS",
  });
});

test("ordinary records and dense arrays remain accepted", () => {
  const record = { id: "actor-1" };
  const array = ["member-1", "member-2"];
  assert.equal(assertPlainDataRecord(record, "actor"), record);
  assert.equal(assertDenseDataArray(array, "participants"), array);
});
