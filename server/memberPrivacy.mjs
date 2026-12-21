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
    // Only an own, explicit field-level setting may override the legacy
    // consent fallback. Inherited values are not member consent.
    const hasFieldSetting = Object.hasOwn(visibility, field);
    const optedIn = hasFieldSetting ? visibility[field] === true : legacy[field] === true;
    if (optedIn && source[field] !== undefined) result[field] = source[field];
  }
  return Object.fromEntries(Object.entries(result).filter(([, value]) => value !== undefined));
}
export function escapeDiscoveryFilter(value) {
  return String(value).replace(/[.*+?^{}()|[\]\\$]/g, '\\$&');
}
