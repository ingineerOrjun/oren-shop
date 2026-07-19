-- Enable trigram similarity for typo-tolerant search (ADR-0005).
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Trigram index on product title accelerates similarity() lookups.
-- (Full-text search computes to_tsvector at query time for the M1 catalog size;
--  a stored tsvector column + GIN index is the documented scale-up step.)
CREATE INDEX IF NOT EXISTS "Product_title_trgm_idx" ON "Product" USING GIN ("title" gin_trgm_ops);
