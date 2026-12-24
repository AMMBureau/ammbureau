export function assertAppendOnlyRecordMutationAllowed(isNew) {
  if (isNew !== true) throw new Error('APPEND_ONLY_RECORD_MUTATION_FORBIDDEN');
  return true;
}
export function assertAppendOnlyRecordMutationForbidden() {
  throw new Error('APPEND_ONLY_RECORD_MUTATION_FORBIDDEN');
}
