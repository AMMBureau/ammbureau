import test from "node:test";
import assert from "node:assert/strict";
import { claimDeveloperWebhookDelivery } from "./developerWebhookReplayClaimService.mjs";

const scope = { tenantId: "aaaaaaaaaaaaaaaaaaaaaaaa", tenantSlug: "aaaaaaaaaaaaaaaaaaaaaaaa" };
const input = (overrides = {}) => ({
  tenantScope: scope,
  providerId: "provider-a",
  endpointId: "endpoint-a",
  eventId: "event-a",
  receivedAtSeconds: 1000,
  rawBody: Buffer.from("{\"type\":\"member.updated\"}"),
  payloadRef: "encrypted-object:ref-1",
  ...overrides,
});

function deps({ duplicate = false, collision = false, commitFailure = false } = {}) {
  const state = { claims: [], audits: [], outbox: [], sessions: 0, tenantCalls: 0, sessionEnds: 0, events: [], queryOptions: [] };
  const connection = {
    async startSession() {
      state.sessions += 1;
      return {
        async withTransaction(fn) {
          const claimCount = state.claims.length;
          const auditCount = state.audits.length;
          const outboxCount = state.outbox.length;
          try {
            const result = await fn();
            if (commitFailure) throw new Error("transaction commit failed");
            state.events.push("transaction:commit");
            return result;
          } catch (error) {
            state.claims.splice(claimCount);
            state.audits.splice(auditCount);
            state.outbox.splice(outboxCount);
            state.events.push("transaction:abort");
            throw error;
          }
        },
        async endSession() { state.sessionEnds += 1; state.events.push("session:end"); },
      };
    },
  };
  const ReplayClaim = {
    async create(rows) {
      const row = rows[0];
      if (duplicate) {
        const error = new Error("duplicate");
        error.code = 11000;
        throw error;
      }
      state.claims.push(row);
      state.events.push("claim:create");
      return [{ _id: "claim-1" }];
    },
    findOne(query) {
      state.tenantCalls += 1;
      return {
        maxTimeMS(value) {
          state.queryOptions.push(value);
          return Promise.resolve(collision ? { payloadSha256: "f".repeat(64) } :
            { payloadSha256: state.claims[0]?.payloadSha256 ?? "e".repeat(64) });
        },
      };
    },
  };
  return {
    state,
    value: {
      connection,
      async runWithTenant(_scope, fn) { state.tenantCalls += 1; return fn(); },
      AuditLog: { async create(rows) { state.audits.push(...rows); state.events.push("audit"); } },
      NotificationOutbox: { async create() {} },
      WebhookDeliveryOutbox: { async create(rows) { state.outbox.push(...rows); state.events.push("outbox"); } },
      ReplayClaim,
    },
  };
}
test("atomically inserts the tenant-scoped replay claim and audit record before dispatch", async () => {
  const d = deps();
  const result = await claimDeveloperWebhookDelivery(input(), d.value);
  assert.equal(result.accepted, true);
  assert.equal(result.duplicate, false);
  assert.equal(d.state.claims.length, 1);
  assert.equal(d.state.audits.length, 1);
  assert.equal(d.state.outbox.length, 1);
  assert.equal(d.state.outbox[0].tenantId, "aaaaaaaaaaaaaaaaaaaaaaaa");
  assert.equal(d.state.outbox[0].payloadRef, "encrypted-object:ref-1");
  assert.equal(d.state.outbox[0].state, "queued");
  assert.equal(d.state.claims[0].tenantId, "aaaaaaaaaaaaaaaaaaaaaaaa");
  assert.equal(Object.hasOwn(d.state.claims[0], "rawBody"), false);
  assert.equal(d.state.claims[0].payloadSha256.length, 64);
});

test("returns a duplicate only when the existing event identity has the same payload digest", async () => {
  const d = deps({ duplicate: true });
  const original = await import("./developerWebhookReplayClaimPolicy.mjs");
  const digest = original.buildDeveloperWebhookReplayClaim({
    tenantId: "aaaaaaaaaaaaaaaaaaaaaaaa", providerId: "provider-a", endpointId: "endpoint-a",
    eventId: "event-a", receivedAtSeconds: 1000, rawBody: input().rawBody,
  }).payloadSha256;
  d.value.ReplayClaim.findOne = () => ({ maxTimeMS: async value => { d.state.queryOptions.push(value); return { payloadSha256: digest }; } });
  const result = await claimDeveloperWebhookDelivery(input(), d.value);
  assert.equal(result.accepted, true);
  assert.equal(result.duplicate, true);
  assert.deepEqual(d.state.queryOptions, [10000], "duplicate replay lookup must have a bounded server execution time");
});

test("rejects event-id collisions with a different payload digest", async () => {
  const d = deps({ duplicate: true, collision: true });
  await assert.rejects(() => claimDeveloperWebhookDelivery(input(), d.value),
    /DEVELOPER_WEBHOOK_EVENT_ID_COLLISION/);
});

test("does not accept a replay claim or retain claim/audit/outbox writes when transaction commit fails", async () => {
  const d = deps({ commitFailure: true });
  await assert.rejects(() => claimDeveloperWebhookDelivery(input(), d.value), /transaction commit failed/);
  assert.equal(d.state.claims.length, 0);
  assert.equal(d.state.audits.length, 0);
  assert.equal(d.state.outbox.length, 0);
  assert.ok(d.state.events.includes("claim:create"));
  assert.ok(d.state.events.includes("audit"));
  assert.ok(d.state.events.includes("outbox"));
  assert.ok(d.state.events.includes("transaction:abort"));
  assert.ok(!d.state.events.includes("transaction:commit"));
  assert.equal(d.state.sessionEnds, 1);
  assert.equal(d.state.events.at(-1), "session:end");
});

test("rejects malformed and oversized payloads before transaction", async () => {
  const d = deps();
  await assert.rejects(() => claimDeveloperWebhookDelivery(input({
    tenantScope: { tenantId: "bbbbbbbbbbbbbbbbbbbbbbbb", tenantSlug: "bbbbbbbbbbbbbbbbbbbbbbbb" },
    rawBody: Buffer.alloc(1_048_577),
  }), d.value), /ARGUMENTS_INVALID/);
  assert.equal(d.state.sessions, 0);
});
