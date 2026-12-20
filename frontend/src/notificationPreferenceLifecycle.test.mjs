import test from "node:test";
import assert from "node:assert/strict";
import { updateNotificationPreference, shouldDeliverNotification, hasEssentialDeliveryChannel } from "./notificationPreferenceLifecycle.mjs";
const actor = { id: "member-1", tenantId: "tenant-1", role: "member" };
const context = { now: "2026-12-20T12:00:00.000Z", auditEventId: "audit-1" };
const base = () => ({ id: "pref-1", tenantId: "tenant-1", memberId: "member-1", channelsByCategory: { security: { email: true, in_app: true }, marketing: { email: true } } });
const step = (record, category, channel, enabled, who = actor) => updateNotificationPreference(record, { category, channel, enabled }, who, context);
test("members control marketing and product notification channels", () => {
  const updated = step(base(), "marketing", "email", false);
  assert.equal(shouldDeliverNotification(updated, "marketing", "email"), false);
  assert.equal(updated.lastAuditEventId, "audit-1");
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
  assert.throws(() => updateNotificationPreference(base(), { category: "all", channel: "email", enabled: false }, actor, context), /INVALID_NOTIFICATION_CATEGORY/);
  assert.throws(() => updateNotificationPreference(base(), { category: "marketing", channel: "fax", enabled: false }, actor, context), /INVALID_NOTIFICATION_CHANNEL/);
});
