# ADR-0005 — Postgres full-text search before Meilisearch

- **Status:** Accepted
- **Date:** 2026-07-18

## Context
Product search is core to conversion, but at launch the catalog is small (hundreds to low thousands of SKUs). A dedicated search engine (Meilisearch/Elasticsearch) adds an always-on service, sync pipeline, and ops burden.

## Decision
Ship search with **Postgres full-text** (`tsvector` + GIN indexes, `websearch_to_tsquery`) plus SQL-driven faceted filters. Introduce **Meilisearch** when catalog size, typo-tolerance, or relevance-tuning needs demand it (~10k SKUs or clear relevance complaints).

## Consequences
- **+** Zero new infrastructure; search is transactional and always consistent with the catalog.
- **+** Faceted filters and search share one query layer.
- **−** Weaker typo-tolerance, synonyms, and relevance ranking than a dedicated engine.
- **Watch:** define the migration trigger now so we don't over-serve or under-serve search.

## Alternatives considered
- **Meilisearch/Elasticsearch at launch:** premature ops cost for a small catalog. Deferred.
