-- Migration 005: Database-driven pack pricing & pgvector RAG knowledge base
-- Run this migration in the Supabase Dashboard -> SQL Editor

-- 1. Enable pgvector extension for semantic RAG retrieval
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. Extend varieties table for variety-specific Individual & B2B pricing, pack weights, and premium varieties
ALTER TABLE varieties
  ADD COLUMN IF NOT EXISTS is_premium BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS individual_normal_price DECIMAL(10, 2) NOT NULL DEFAULT 30.00,
  ADD COLUMN IF NOT EXISTS individual_mixed_price DECIMAL(10, 2) NOT NULL DEFAULT 50.00,
  ADD COLUMN IF NOT EXISTS b2b_normal_price DECIMAL(10, 2) NOT NULL DEFAULT 50.00,
  ADD COLUMN IF NOT EXISTS b2b_mixed_price DECIMAL(10, 2) NOT NULL DEFAULT 70.00,
  ADD COLUMN IF NOT EXISTS individual_normal_weight_g INTEGER NOT NULL DEFAULT 20,
  ADD COLUMN IF NOT EXISTS individual_mixed_weight_g INTEGER NOT NULL DEFAULT 45,
  ADD COLUMN IF NOT EXISTS b2b_normal_weight_g INTEGER NOT NULL DEFAULT 45,
  ADD COLUMN IF NOT EXISTS b2b_mixed_weight_g INTEGER NOT NULL DEFAULT 70;

-- Ensure check constraints exist safely for non-negative prices and positive pack weights
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'varieties_prices_non_negative'
  ) THEN
    ALTER TABLE varieties
      ADD CONSTRAINT varieties_prices_non_negative
      CHECK (
        price >= 0
        AND individual_normal_price >= 0
        AND individual_mixed_price >= 0
        AND b2b_normal_price >= 0
        AND b2b_mixed_price >= 0
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'varieties_weights_positive'
  ) THEN
    ALTER TABLE varieties
      ADD CONSTRAINT varieties_weights_positive
      CHECK (
        individual_normal_weight_g > 0
        AND individual_mixed_weight_g > 0
        AND b2b_normal_weight_g > 0
        AND b2b_mixed_weight_g > 0
      );
  END IF;
END $$;

-- Sync existing non-zero variety prices onto individual_normal_price only when customized away from default 30
UPDATE varieties
SET individual_normal_price = price
WHERE price IS NOT NULL
  AND price <> 30.00
  AND individual_normal_price = 30.00;

-- 3. Knowledge base vector store for RAG Assistant
CREATE TABLE IF NOT EXISTS knowledge_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  content TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  embedding vector(768),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_knowledge_documents_category
  ON knowledge_documents(category);

CREATE INDEX IF NOT EXISTS idx_knowledge_documents_embedding
  ON knowledge_documents
  USING hnsw (embedding vector_cosine_ops);

DROP TRIGGER IF EXISTS update_knowledge_documents_updated_at ON knowledge_documents;
CREATE TRIGGER update_knowledge_documents_updated_at
  BEFORE UPDATE ON knowledge_documents
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 4. Row Level Security for knowledge_documents
ALTER TABLE knowledge_documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read knowledge documents" ON knowledge_documents;
CREATE POLICY "Public can read knowledge documents"
  ON knowledge_documents
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins can manage knowledge documents" ON knowledge_documents;
CREATE POLICY "Admins can manage knowledge documents"
  ON knowledge_documents
  FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- 5. Semantic similarity search RPC for RAG retrieval
CREATE OR REPLACE FUNCTION match_knowledge_documents(
  query_embedding vector(768),
  match_threshold FLOAT DEFAULT 0.35,
  match_count INT DEFAULT 6
)
RETURNS TABLE (
  id UUID,
  slug TEXT,
  title TEXT,
  category TEXT,
  content TEXT,
  metadata JSONB,
  similarity FLOAT
)
LANGUAGE sql
STABLE
AS $$
  SELECT
    kd.id,
    kd.slug,
    kd.title,
    kd.category,
    kd.content,
    kd.metadata,
    1 - (kd.embedding <=> query_embedding) AS similarity
  FROM knowledge_documents kd
  WHERE kd.embedding IS NOT NULL
    AND 1 - (kd.embedding <=> query_embedding) > match_threshold
  ORDER BY kd.embedding <=> query_embedding
  LIMIT LEAST(GREATEST(match_count, 1), 15);
$$;

NOTIFY pgrst, 'reload schema';
