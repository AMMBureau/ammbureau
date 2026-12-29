import test from "node:test";
import assert from "node:assert/strict";
import { updateNotificationPreference, shouldDeliverNotification, hasEssentialDeliveryChannel } from "./notificationPreferenceLifecycle.mjs";
const actor = { id: "member-1", tenantId: "tenant-1", role: "member" };
const context = { now: "2026-12-20T12:00:00.000Z", auditEventId: "audit-1" };
const base = () => ({ id: "pref-1", tenantId: "tenant-1", memberId: "member-1", channelsByCategory: { security: { email: true, in_app: true }, marketing: { email: true } } });
const step = (record, category, channel, enabled, who = actor, ctx = context) => updateNotificationPreference(record, { category, channel, enabled, expectedVersion: record.version ?? 0 }, who, ctx);
test("members control marketing and product notification channels", () => {
  const updated = step(base(), "marketing", "email", false);
  assert.equal(shouldDeliverNotification(updated, "marketing", "email"), false);
  assert.equal(updated.lastAuditEventId, "audit-1");
  assert.equal(updated.version, 1);
});
test("essential categories retain at least one delivery channel", () => {
  const oneChannel = step(base(), "security", "email", false);
  assert.equal(shouldDeliverNotification(oneChannel, "security", "in_app"), true);
  assert.equal(shouldDeliverNotification(oneChannel, "security", "email"), false);
  assert.equal(hasEssentialDeliveryChannel(oneChannel, "security"), true);
  assert.throws(() => step(oneChannel, "security", "in_app", false), /ESSENTIAL_CHANNEL_REQUIRED/);
});
test("preference writes enforce tenant and member ownership", () => {
  assert.throws(() => step(base(), "marketing", "email", false, { ...actor, id: "other" }), /PREFERENCE_OWNER_REQUIRED/);
  assert.throws(() => step(base(), "marketing", "email", false, { ...actor, tenantId: "tenant-2" }), /TENANT_SCOPE_MISMATCH/);
});
test("unknown categories and channels fail closed", () => {
  assert.throws(() => updateNotificationPreference(base(), { category: "all", channel: "email", enabled: false, expectedVersion: 0 }, actor, context), /INVALID_NOTIFICATION_CATEGORY/);
  assert.throws(() => updateNotificationPreference(base(), { category: "marketing", channel: "fax", enabled: false, expectedVersion: 0 }, actor, context), /INVALID_NOTIFICATION_CHANNEL/);
});
test("timestamps reject coercible objects and boxed strings without invoking hooks", () => {
  let calls = 0;
  const hostile = Object.defineProperty({}, "toString", { enumerable: true, get() { calls += 1; return () => { calls += 1; return context.now; }; } });
  assert.throws(() => step(base(), "marketing", "email", false, actor, { ...context, now: hostile }), /INVALID_NOW/);
  assert.throws(() => step(base(), "marketing", "email", false, actor, { ...context, now: new String(context.now) }), /INVALID_NOW/);
  assert.equal(calls, 0);
});
test("record and nested preference accessors are rejected without invoking getters", () => {
  let calls = 0;
  const record = base();
  Object.defineProperty(record, "memberId", { enumerable: true, get() { calls += 1; return actor.id; } });
  assert.throws(() => step(record, "marketing", "email", false), /ACCESSOR_NOTIFICATION_PREFERENCES_REJECTED/);
  const nested = base();
  Object.defineProperty(nested.channelsByCategory.marketing, "email", { enumerable: true, get() { calls += 1; return true; } });
  assert.throws(() => step(nested, "marketing", "email", false), /ACCESSOR_NOTIFICATION_CATEGORY_CHANNELS_REJECTED/);
  assert.equal(calls, 0);
});


test("notification preference writes require explicit canonical caller time and detached inputs", () => {
  assert.throws(() => updateNotificationPreference(base(), { category: "marketing", channel: "email", enabled: false, expectedVersion: 0 }, actor, { auditEventId: "audit-1" }), /NOTIFICATION_PREFERENCE_NOW_REQUIRED/);
  assert.throws(() => step(base(), "marketing", "email", false, actor, { ...context, now: "2026-12-20T12:00:00Z" }), /INVALID_NOW/);
  let calls = 0;
  const hostileActor = Object.defineProperty({ id: "member-1", tenantId: "tenant-1" }, "id", { enumerable: true, get() { calls += 1; return "member-1"; } });
  assert.throws(() => step(base(), "marketing", "email", false, hostileActor), /ACCESSOR_NOTIFICATION_ACTOR_REJECTED/);
  assert.equal(calls, 0);
});


test("notification preference writes require the version read and reject stale updates", () => {
  const current = base();
  assert.throws(() => updateNotificationPreference(current, { category: "marketing", channel: "email", enabled: false }, actor, context), /EXPECTED_PREFERENCE_VERSION_REQUIRED/);
  assert.throws(() => updateNotificationPreference(current, { category: "marketing", channel: "email", enabled: false, expectedVersion: 1 }, actor, context), /PREFERENCE_VERSION_CONFLICT/);
  const next = step(current, "marketing", "email", false);
  assert.equal(next.version, 1);
  assert.equal(current.version, undefined);
});
