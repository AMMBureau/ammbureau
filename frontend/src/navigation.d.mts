export function parseAreaHash<T extends string>(hash: string, allowedAreas: readonly T[], fallback: T): T;

/** Filter visible navigation items by a trimmed, case-insensitive label query. */
export function filterNavigationItems<T extends { label: string }>(items: readonly T[], query: unknown): T[];
