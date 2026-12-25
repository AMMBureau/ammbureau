# AMMB Global Search and Discovery — Product, Research and Technical Specification

**Status:** Product requirement and architecture baseline; implementation not yet integrated  
**Date:** 25 December 2026  
**Canonical repository:** `AMMBureau/ammbureau`

## Product requirement

AMMB search is an **autonomous global search and discovery capability** across the eligible AMMB network. "Global" means members can discover eligible, consenting and visible profiles across participating countries and regions—not that every profile or every data field is exposed to every user. Search must not silently default to the member's country or chapter. Geographic scope is a user-controlled refinement, not a hard-coded boundary.

The 249-entry ISO country/territory catalogue is reference data and a filter dimension. It is not the searchable member corpus, an index, a profile API or proof of global coverage.

## Search surfaces

1. **Global member discovery:** eligible member profiles across permitted countries/regions.
2. **Profile and attribute search:** only explicitly approved, member-visible, non-sensitive search fields.
3. **Geographic discovery:** country, region, city/area where safe, distance/radius where lawful and consented, and diaspora/relocation intent where members choose to disclose it.
4. **Community discovery:** chapters, events and approved services, kept as separate result types with their own visibility and authorization.
5. **Saved searches and alerts:** private, owner-bound, consent-gated, quota-limited and revocable.
6. **Natural-language query assistance:** optional query parsing/synonym expansion; it may translate a query or propose filters but must not invent facts or bypass exact eligibility and authorization filters.

## Core search behavior

- Global network is the default scope. Country, region, chapter and radius filters narrow the scope only when explicitly selected or required by applicable legal/data-residency policy.
- Support exact and partial text, typo tolerance, normalization, synonyms, stemming/diacritics where appropriate, language detection, Unicode and transliteration across supported scripts.
- Search supports structured filters (country/region, language, age range 18+, member-selected marital status/education/occupation where approved, profile completeness/verification signals where policy allows, availability/relocation intent only when volunteered).
- Age eligibility, active account, discovery consent, profile visibility, tenant/market rules, bilateral blocks, safety restrictions and access policy are hard pre-filters. They must run before ranking, semantic retrieval, snippets, facets or AI reranking.
- Do not use religion, ethnicity, race, health, disability, sexual orientation, political beliefs, precise location, identity evidence, private messages, Wali notes or safety-case content as query or ranking features unless a separate lawful, explicit and approved product requirement permits it. The saved-search filter allowlist intentionally rejects unapproved dimensions.
- Ranking should be explainable and quality-measured. Relevance may consider query match and member-approved compatibility preferences; popularity, payment status or paid boosts must not override safety/eligibility or covertly disadvantage protected groups.
- Show a concise explanation of why a result matched, the location granularity being displayed and any profile visibility constraints. Avoid exposing exact addresses or sensitive metadata.
- Provide safe empty states, clear filters, report/block actions and user control over search history/personalization.

## Reference architecture

1. **Source of truth:** canonical member/profile/chapter records remain in the primary application database. The search index is a derived, rebuildable projection—not a source of truth.
2. **Eligibility and consent projection:** a server-side projection includes only records currently eligible for discovery, with a minimal allowlisted set of searchable fields and a versioned visibility/consent state.
3. **Indexing pipeline:** transactional outbox/change stream -> idempotent indexer -> region-aware index shards. Handle create/update/visibility change/block/consent revoke/verification change/suspension/erasure and reindex/rebuild. Track freshness lag and dead-letter/reconciliation.
4. **Query gateway:** authenticated request -> server-derived actor/tenant/market -> input validation/rate limits -> policy/eligibility filters -> retrieval -> optional rerank -> response projection. Never trust client-supplied tenant/member IDs or role.
5. **Search engine adapter:** keep provider-neutral contract so a managed engine or self-hosted OpenSearch/Elasticsearch/Typesense/Meilisearch-class system can be evaluated against privacy, residency, language, latency, cost and operational constraints. Do not select a vendor before a documented benchmark and data-processing review.
6. **Regional topology:** use regional indexes or federated query routing where transfer rules or data residency require it. A global user experience does not require a single global copy of all personal data. Query routing must apply country rules before cross-region retrieval; return only permitted minimal result projections.
7. **Semantic/AI stage:** optional and bounded. Embeddings are personal-data-bearing derived data when linkable to a person; govern region, retention, access, deletion, model-provider terms and prompt injection. Apply all access and eligibility filters before any reranker or model sees candidates.
8. **Deletion and revocation:** consent withdrawal, profile hiding, block, suspension, account closure and erasure must invalidate index documents, vectors, caches, saved-search alerts and derived snippets. Legal holds must be explicit, scoped and auditable.
9. **Observability:** measure p50/p95/p99 latency, index freshness, zero-result rate, reformulation rate, result usefulness, report/block rates, privacy-filter rejections, regional routing, deletion propagation and ranking/fairness metrics. Avoid logging raw sensitive queries or profile text by default.

## Privacy and security requirements

- Server-derived identity and tenant scope; no client-supplied trust headers.
- Document-level authorization and bilateral block filtering at query time, even if index filters are also present.
- Consent and visibility checks at query time to cover index propagation delay.
- Least-data indexing; pseudonymous internal IDs; encryption in transit/at rest; scoped index credentials; separate operational/admin access.
- Rate limits, abuse detection, scraping resistance, pagination caps and no unrestricted bulk export.
- Safe query logging, retention limits, audit of admin/index/schema/ranking changes.
- Erasure and rectification propagation across primary DB, index replicas, vectors, caches, backups as legally applicable and provider subprocessors.
- Region-aware routing and documented transfer impact/contract controls before data crosses borders.

## Search quality and acceptance plan

Build anonymized/synthetic benchmark queries across languages and markets. Evaluate exact/partial recall, precision@k, nDCG@k, typo/synonym success, transliteration, language-specific relevance, filter correctness, latency, freshness and fairness. Use human relevance judgments and red-team queries. Do not train or tune on sensitive personal data without a separately approved lawful basis.

Acceptance gates:
- No result outside the actor's server-derived tenant/market policy or member visibility.
- No blocked pair, suspended/ineligible profile, under-18 profile or withdrawn-consent profile is discoverable.
- Revocation/hide/block/erasure propagation meets a defined measurable SLA and is also rechecked at query time.
- Global default is demonstrably not constrained to one country; explicit filters narrow it.
- Multilingual/Unicode and transliteration tests cover launch languages.
- Ranking is explainable, auditable and fairness-tested.
- Search endpoint passes authorization, scraping, injection, rate-limit and privacy tests.
- Regional transfer/residency rules are enforced before retrieval, not after data has crossed a boundary.

## Current implementation evidence and gaps

Existing foundations on main:
- `countries.mjs`: 249 assigned ISO country/territory entries and country lookup/search.
- `discoveryPreferences.mjs`: browser-local country preference persistence for preview UI.
- `savedSearchLifecycle.mjs`: private, consent-gated, quota-limited saved-search lifecycle contract with tenant ownership, audit reference and an explicit allowlist of country, region, adult age range, language, marital status, education and occupation filter keys.
- `apiClient.mjs`: same-origin JSON transport contract with CSRF/idempotency and safe path/body validation; transport alone is not an authenticated search endpoint.

Not established:
- Global profile index or indexer.
- Authenticated global search endpoint/query gateway.
- Server-derived tenant/market scope and query-time visibility/consent/block enforcement.
- Cross-region query router and residency controls.
- Multilingual analyzers, transliteration/synonym sets or semantic search.
- Ranking/evaluation benchmark and fairness monitoring.
- Search alerts worker, revocation/deletion propagation and operational freshness SLO.
- Connected UI consuming live global results.

**Status:** global search is a product requirement and research/architecture baseline, not an implemented live feature. The country catalogue and saved-search lifecycle are supporting foundations only.

## Research references

- Open Guides, Search Engineering: https://github.com/open-guides/og-search-engineering
- Algolia, Search and Discovery architecture: https://www.algolia.com/blog/product/how-technology-matchmaking-works-with-a-sharable-composable-architecture
- Algolia, AI search data foundations and security: https://www.algolia.com/resources/asset/architecture-data-foundations-for-ai-powered-search
- W3C Spatial Data on the Web Best Practices: https://www.w3.org/TR/sdw-bp/
- OWASP ASVS/API Security and WCAG 2.2 remain applicable cross-cutting assurance baselines.
