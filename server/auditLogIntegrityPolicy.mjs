const MUTATION_FORBIDDEN = "AUDIT_LOG_APPEND_ONLY_MUTATION_FORBIDDEN";
export function assertAuditLogMutationForbidden() {
  throw new Error(MUTATION_FORBIDDEN);
}
export function assertAuditLogSaveAllowed(isNew) {
  if (isNew !== true) throw new Error(MUTATION_FORBIDDEN);
  return true;
}
