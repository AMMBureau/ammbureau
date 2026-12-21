import { assertPlainDataRecord } from "./plainDataContract.mjs";
const CHANNELS = new Set(["email", "push", "sms", "in_app"]);
const CATEGORIES = new Set(["marketing", "product_updates", "introductions", "messages", "chapter_events", "billing", "security", "safety", "legal"]);
const ESSENTIAL = new Set(["billing", "security", "safety", "legal"]);
function text(value, field) { if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`); }
function audit(context) { text(context.auditEventId, "audit_event_id"); }
function timestamp(value) {
  if (typeof value !== "string" || !Number.isFinite(Date.parse(value))) throw new TypeError("INVALID_NOW");
  return value;
}

/**
 * Member notification channel preferences. Essential billing/security/safety/
 * legal notices must retain at least one enabled channel. Provider delivery,
 * lawful notice obligations, quiet hours, suppression and transactional outbox
 * persistence are enforced by trusted server services.
 */
export function updateNotificationPreference(record, command, actor, context = {}) {
  assertPlainDataRecord(record, "notification_preferences");
  assertPlainDataRecord(command, "notification_command");
  assertPlainDataRecord(actor, "notification_actor");
  assertPlainDataRecord(context, "notification_context");
  for (const key of ["id", "tenantId", "memberId"]) text(record[key], key);
  text(actor.id, "actor_id"); text(actor.tenantId, "actor_tenant_id");
  if (actor.tenantId !== record.tenantId) throw new Error("TENANT_SCOPE_MISMATCH");
  if (actor.id !== record.memberId) throw new Error("PREFERENCE_OWNER_REQUIRED");
  if (!CATEGORIES.has(command.category)) throw new Error("INVALID_NOTIFICATION_CATEGORY");
  if (!CHANNELS.has(command.channel)) throw new Error("INVALID_NOTIFICATION_CHANNEL");
  if (typeof command.enabled !== "boolean") throw new TypeError("INVALID_ENABLED_VALUE");
  audit(context);
  const current = record.channelsByCategory ?? {};
  assertPlainDataRecord(current, "notification_channels");
  const existingCategoryPrefs = current[command.category] ?? {};
  assertPlainDataRecord(existingCategoryPrefs, "notification_category_channels");
  const categoryPrefs = { ...existingCategoryPrefs };
  categoryPrefs[command.channel] = command.enabled;
  const enabledChannels = [...CHANNELS].filter((channel) => categoryPrefs[channel] === true);
  if (ESSENTIAL.has(command.category) && enabledChannels.length === 0) throw new Error("ESSENTIAL_CHANNEL_REQUIRED");
  const now = timestamp(context.now ?? new Date().toISOString());
  return {
    ...record,
    channelsByCategory: { ...current, [command.category]: categoryPrefs },
    updatedAt: now,
    lastAuditEventId: context.auditEventId,
  };
}

export function shouldDeliverNotification(record, category, channel) {
  if (!CATEGORIES.has(category) || !CHANNELS.has(channel)) return false;
  const enabled = record?.channelsByCategory?.[category]?.[channel] === true;
  return enabled;
}

export function hasEssentialDeliveryChannel(record, category) {
  return ESSENTIAL.has(category) &&
    [...CHANNELS].some((channel) => record?.channelsByCategory?.[category]?.[channel] === true);
}
