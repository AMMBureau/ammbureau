/** Explicit allowlist for member discovery responses. */
const DISCOVERY_FIELDS = ['age', 'gender', 'country', 'region', 'language', 'bio', 'deenValues', 'familyBackground', 'marriageGoals'];
export function projectDiscoverableMember(member) {
  const source = typeof member?.toObject === 'function' ? member.toObject() : member ?? {};
  // A private profile is never discoverable, regardless of individual field consents.
  if (source.profileVisibility !== 'members') return null;
  const visibility = source.discoveryFieldVisibility ?? {};
  const legacy = { bio: source.discoveryBioVisible === true, deenValues: source.discoveryDeenVisible === true, familyBackground: source.discoveryFamilyVisible === true, marriageGoals: source.discoveryGoalsVisible === true };
  // Internal account identifiers are deliberately excluded from public discovery output.
  const result = { _id: source._id, displayName: source.displayName };
  for (const field of DISCOVERY_FIELDS) {
    if ((visibility[field] === true || (visibility[field] === undefined && legacy[field] === true)) && source[field] !== undefined) result[field] = source[field];
  }
  return Object.fromEntries(Object.entries(result).filter(([, value]) => value !== undefined));
}
export function escapeDiscoveryFilter(value) {
  return String(value).replace(/[.*+?^{}()|[\]\\$]/g, '\\$&');
}
