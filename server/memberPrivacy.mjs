/** Explicit allowlist for member discovery responses. */
const DISCOVERY_FIELDS = ['age', 'gender', 'country', 'region', 'language', 'bio', 'deenValues', 'familyBackground', 'marriageGoals'];
const hasOwn = (value, key) => value !== null && (typeof value === 'object' || typeof value === 'function') && Object.hasOwn(value, key);

export function projectDiscoverableMember(member) {
  const source = typeof member?.toObject === 'function' ? member.toObject() : member ?? {};
  // Visibility and consent must be explicit persisted properties. Inherited
  // values are never evidence of a member's privacy choice.
  if (!hasOwn(source, 'profileVisibility') || source.profileVisibility !== 'members') return null;

  const visibility = hasOwn(source, 'discoveryFieldVisibility') && source.discoveryFieldVisibility && typeof source.discoveryFieldVisibility === 'object'
    ? source.discoveryFieldVisibility
    : {};
  const legacy = {
    bio: hasOwn(source, 'discoveryBioVisible') && source.discoveryBioVisible === true,
    deenValues: hasOwn(source, 'discoveryDeenVisible') && source.discoveryDeenVisible === true,
    familyBackground: hasOwn(source, 'discoveryFamilyVisible') && source.discoveryFamilyVisible === true,
    marriageGoals: hasOwn(source, 'discoveryGoalsVisible') && source.discoveryGoalsVisible === true,
  };

  // Identity is also copied only from own data properties. Internal account
  // identifiers are deliberately excluded from public discovery output.
  const result = {
    _id: hasOwn(source, '_id') ? source._id : undefined,
    displayName: hasOwn(source, 'displayName') ? source.displayName : undefined,
  };
  for (const field of DISCOVERY_FIELDS) {
    // Only an own, explicit field-level setting may override the legacy
    // consent fallback. Inherited values are not member consent or profile data.
    const hasFieldSetting = hasOwn(visibility, field);
    const optedIn = hasFieldSetting ? visibility[field] === true : legacy[field] === true;
    if (optedIn && hasOwn(source, field) && source[field] !== undefined) result[field] = source[field];
  }
  return Object.fromEntries(Object.entries(result).filter(([, value]) => value !== undefined));
}
export function escapeDiscoveryFilter(value) {
  return String(value).replace(/[.*+?^{}()|[\\]\\\\$]/g, '\\\\$&');
}
