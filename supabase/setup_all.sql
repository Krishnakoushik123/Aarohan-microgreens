-- Aarohan Microgreens: Complete Idempotent Database Setup (Migrations 001 - 005)
-- Run this entire script once in the Supabase Dashboard -> SQL Editor.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS vector;

-- 1. Varieties table (001 + 002)
CREATE TABLE IF NOT EXISTS varieties (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL DEFAULT 0,
  image_url TEXT,
  health_benefits TEXT[] DEFAULT '{}',
  is_available BOOLEAN NOT NULL DEFAULT true,
  stock_quantity INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE varieties
ADD COLUMN IF NOT EXISTS stock_quantity INTEGER NOT NULL DEFAULT 0;

-- 2. Customer orders & items (001)
CREATE TABLE IF NOT EXISTS customer_orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_reference TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  customer_type TEXT NOT NULL CHECK (customer_type IN ('individual', 'business')),
  total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Contacted', 'Confirmed', 'Completed')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES customer_orders(id) ON DELETE CASCADE,
  variety_id UUID REFERENCES varieties(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  pack_type TEXT NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  subtotal DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. B2B orders & items (003)
CREATE TABLE IF NOT EXISTS b2b_orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_reference TEXT NOT NULL UNIQUE,
  business_name TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  business_type TEXT NOT NULL CHECK (business_type IN ('restaurant', 'cafe', 'juice_shop', 'other')),
  total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Contacted', 'Confirmed', 'Completed')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS b2b_order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES b2b_orders(id) ON DELETE CASCADE,
  variety_id UUID REFERENCES varieties(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  pack_type TEXT NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  subtotal DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Wholesale enquiries (004)
CREATE TABLE IF NOT EXISTS wholesale_enquiries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  enquiry_reference TEXT NOT NULL UNIQUE,
  business_name TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  email TEXT,
  business_type TEXT NOT NULL CHECK (
    business_type IN ('restaurant', 'cafe', 'juice_shop', 'retail_hub', 'catering', 'other')
  ),
  estimated_weekly_packs INTEGER CHECK (
    estimated_weekly_packs IS NULL OR estimated_weekly_packs > 0
  ),
  preferred_varieties TEXT[] NOT NULL DEFAULT '{}',
  message TEXT,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (
    status IN ('Pending', 'Contacted', 'Confirmed', 'Completed')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Indexes
CREATE INDEX IF NOT EXISTS idx_varieties_is_available ON varieties(is_available);
CREATE INDEX IF NOT EXISTS idx_varieties_stock_quantity ON varieties(stock_quantity);
CREATE INDEX IF NOT EXISTS idx_customer_orders_status ON customer_orders(status);
CREATE INDEX IF NOT EXISTS idx_customer_orders_created_at ON customer_orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_variety_id ON order_items(variety_id);
CREATE INDEX IF NOT EXISTS idx_b2b_orders_status ON b2b_orders(status);
CREATE INDEX IF NOT EXISTS idx_b2b_orders_created_at ON b2b_orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_b2b_order_items_order_id ON b2b_order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_b2b_order_items_variety_id ON b2b_order_items(variety_id);
CREATE INDEX IF NOT EXISTS idx_b2b_orders_business_name ON b2b_orders(business_name);
CREATE INDEX IF NOT EXISTS idx_b2b_orders_phone_number ON b2b_orders(phone_number);
CREATE INDEX IF NOT EXISTS idx_wholesale_enquiries_status ON wholesale_enquiries(status);
CREATE INDEX IF NOT EXISTS idx_wholesale_enquiries_created_at ON wholesale_enquiries(created_at DESC);

-- 6. Updated_at trigger function & triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_varieties_updated_at ON varieties;
CREATE TRIGGER update_varieties_updated_at
  BEFORE UPDATE ON varieties
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_customer_orders_updated_at ON customer_orders;
CREATE TRIGGER update_customer_orders_updated_at
  BEFORE UPDATE ON customer_orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_b2b_orders_updated_at ON b2b_orders;
CREATE TRIGGER update_b2b_orders_updated_at
  BEFORE UPDATE ON b2b_orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_wholesale_enquiries_updated_at ON wholesale_enquiries;
CREATE TRIGGER update_wholesale_enquiries_updated_at
  BEFORE UPDATE ON wholesale_enquiries
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 7. Row Level Security (RLS)
ALTER TABLE varieties ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE b2b_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE b2b_order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE wholesale_enquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read available varieties" ON varieties;
CREATE POLICY "Public can read available varieties"
  ON varieties
  FOR SELECT
  USING (is_available = true);

DROP POLICY IF EXISTS "Admins can manage varieties" ON varieties;
CREATE POLICY "Admins can manage varieties"
  ON varieties
  FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Admins can manage customer_orders" ON customer_orders;
CREATE POLICY "Admins can manage customer_orders"
  ON customer_orders
  FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Admins can manage order_items" ON order_items;
CREATE POLICY "Admins can manage order_items"
  ON order_items
  FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Admins can manage b2b_orders" ON b2b_orders;
CREATE POLICY "Admins can manage b2b_orders"
  ON b2b_orders
  FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Admins can manage b2b_order_items" ON b2b_order_items;
CREATE POLICY "Admins can manage b2b_order_items"
  ON b2b_order_items
  FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Admins can manage wholesale_enquiries" ON wholesale_enquiries;
CREATE POLICY "Admins can manage wholesale_enquiries"
  ON wholesale_enquiries
  FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- 8. Seed signature varieties
INSERT INTO varieties (name, description, price, image_url, health_benefits, is_available, stock_quantity)
VALUES
  (
    'Radish',
    'Vibrant rose-tinted stems and emerald leaves offering a clean, lively peppery bite that wakes up any plate.',
    30.00,
    '/images/radish.jpg',
    ARRAY['Vitamin C', 'Vitamin B6', 'Folate'],
    true,
    40
  ),
  (
    'Broccoli',
    'Tender, delicate brassica shoots with a gentle fresh-cabbage sweetness—easy to fold into everyday Indian and global meals.',
    30.00,
    '/images/broccoli.jpg',
    ARRAY['Vitamin C', 'Vitamin K', 'Plant Compounds'],
    true,
    40
  ),
  (
    'Sunflower',
    'Substantial, juicy stems and broad green leaves with a satisfying crunch and subtle toasted-seed richness.',
    30.00,
    '/images/sunflower.jpg',
    ARRAY['Vitamin E', 'Plant Protein', 'Zinc'],
    true,
    40
  ),
  (
    'Mustard',
    'Fragrant green leaves carrying a bright, tangy warmth reminiscent of freshly ground mustard—made for bold kitchens.',
    30.00,
    '/images/mustard.jpg',
    ARRAY['Vitamin A', 'Vitamin C', 'Calcium'],
    true,
    40
  ),
  (
    'Fenugreek',
    'Beloved in Indian kitchens—young methi shoots deliver gentle herbaceous aroma without overpowering bitterness.',
    30.00,
    '/images/fenugreek.jpg',
    ARRAY['Iron', 'Dietary Fiber', 'Vitamin K'],
    true,
    40
  ),
  (
    'Pea Shoots',
    'Graceful curling tendrils with the unmistakable sweetness of freshly shelled garden peas and tender snap.',
    30.00,
    '/images/pea-shoots.jpg',
    ARRAY['Vitamin A', 'Vitamin C', 'Folate'],
    true,
    40
  )
ON CONFLICT (name) DO NOTHING;

-- Refresh PostgREST schema cache immediately
NOTIFY pgrst, 'reload schema';

-- 9. Database-driven pack pricing & pgvector RAG knowledge base (005)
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
