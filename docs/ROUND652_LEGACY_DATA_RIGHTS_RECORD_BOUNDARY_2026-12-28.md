# Round652 — legacy data-rights record boundary — 28 December 2026

## Change

The legacy compatibility classifier now accepts only plain object records (ordinary or null prototype) and requires `requestType` and `status` to be own, enumerable data properties. It rejects class instances, inherited fields and non-enumerable hidden values. Reflection failures are normalized to a stable fail-closed error. Accessor-backed values remain rejected without invoking getters.

## Why

This classifier is a read-only/manual-review compatibility boundary. It must not infer request intent from inherited or hidden state, nor execute caller-controlled accessors while inspecting legacy records.

## Limits

This does not change the Mongoose enum, map ambiguous legacy values, migrate data, add authenticated routes or make requests actionable. The versioned migration and full backend workflow remain outstanding. Production remains NO-GO.
