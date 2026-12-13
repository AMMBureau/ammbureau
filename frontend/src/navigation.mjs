/** Parse a browser hash into a known page key. Unknown and malformed fragments use fallback. */
export function parseAreaHash(hash, allowedAreas, fallback) {
  if (typeof hash !== "string" || !Array.isArray(allowedAreas)) return fallback;
  try {
    const encoded = hash.startsWith("#/") ? hash.slice(2) : hash.startsWith("#") ? hash.slice(1) : hash;
    const requested = decodeURIComponent(encoded);
    return allowedAreas.includes(requested) ? requested : fallback;
  } catch {
    return fallback;
  }
}
