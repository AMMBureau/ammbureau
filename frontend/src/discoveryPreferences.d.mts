export const DISCOVERY_COUNTRY_PREFERENCES_KEY: string;
export interface CountryPreferenceStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
export function readCountryPreferences(storage?: CountryPreferenceStorage | null): string[];
export function writeCountryPreferences(codes: string[], storage?: CountryPreferenceStorage | null): boolean;
