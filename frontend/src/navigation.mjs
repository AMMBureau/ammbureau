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

/** Filter visible navigation items by a trimmed, case-insensitive label query. */
export function filterNavigationItems(items, query) {
  if (!Array.isArray(items)) return [];
  const normalized = String(query ?? "").trim().toLocaleLowerCase();
  if (!normalized) return [...items];
  return items.filter((item) => typeof item?.label === "string" && item.label.toLocaleLowerCase().includes(normalized));
}
