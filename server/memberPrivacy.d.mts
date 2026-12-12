export function projectDiscoverableMember<T extends Record<string, any>>(member: T | { toObject(): T }): Record<string, any>;
export function escapeDiscoveryFilter(value: string): string;
