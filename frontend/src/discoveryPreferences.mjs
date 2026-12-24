import { COUNTRIES } from "./countries.mjs";

export const DISCOVERY_COUNTRY_PREFERENCES_KEY = "ammb.discovery.country-preferences.v1";
const VALID_CODES = new Set(COUNTRIES.map(({ code }) => code));

function getLocalStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

/** Read browser-local preview preferences. Invalid, stale or unavailable storage safely falls back to no restriction. */
export function readCountryPreferences(storage = getLocalStorage()) {
  if (!storage) return [];
  try {
    if (typeof storage.getItem !== "function") return [];
    const raw = storage.getItem(DISCOVERY_COUNTRY_PREFERENCES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((code) => typeof code === "string" && VALID_CODES.has(code)))].sort();
  } catch {
    return [];
  }
}

/** Persist only recognized ISO alpha-2 codes in browser-local storage; this is not account or server persistence. */
export function writeCountryPreferences(codes, storage = getLocalStorage()) {
  if (!storage) return false;
  try {
    if (typeof storage.setItem !== "function") return false;
    const normalized = [...new Set((Array.isArray(codes) ? codes : [])
      .filter((code) => typeof code === "string" && VALID_CODES.has(code)))].sort();
    storage.setItem(DISCOVERY_COUNTRY_PREFERENCES_KEY, JSON.stringify(normalized));
    return true;
  } catch {
    return false;
  }
}
