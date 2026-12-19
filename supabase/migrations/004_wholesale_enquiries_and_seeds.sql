-- Migration 004: Wholesale Enquiries table, tightened RLS, and core variety seeds
-- Run this migration in Supabase SQL Editor after 001, 002, and 003

-- Wholesale Enquiries table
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

CREATE INDEX IF NOT EXISTS idx_wholesale_enquiries_status ON wholesale_enquiries(status);
CREATE INDEX IF NOT EXISTS idx_wholesale_enquiries_created_at ON wholesale_enquiries(created_at DESC);

DROP TRIGGER IF EXISTS update_wholesale_enquiries_updated_at ON wholesale_enquiries;
CREATE TRIGGER update_wholesale_enquiries_updated_at
  BEFORE UPDATE ON wholesale_enquiries
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Enable RLS on wholesale_enquiries (no public anon policies -> server-side service role only)
ALTER TABLE wholesale_enquiries ENABLE ROW LEVEL SECURITY;

-- Optional JWT-based admin read/update policies for defense in depth
-- (Server-side API routes verify admin session and use service role)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'customer_orders' AND policyname = 'Admins can manage customer_orders'
  ) THEN
    CREATE POLICY "Admins can manage customer_orders"
      ON customer_orders
      FOR ALL
      TO authenticated
      USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin')
      WITH CHECK ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'order_items' AND policyname = 'Admins can manage order_items'
  ) THEN
    CREATE POLICY "Admins can manage order_items"
      ON order_items
      FOR ALL
      TO authenticated
      USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin')
      WITH CHECK ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'b2b_orders' AND policyname = 'Admins can manage b2b_orders'
  ) THEN
    CREATE POLICY "Admins can manage b2b_orders"
      ON b2b_orders
      FOR ALL
      TO authenticated
      USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin')
      WITH CHECK ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'b2b_order_items' AND policyname = 'Admins can manage b2b_order_items'
  ) THEN
    CREATE POLICY "Admins can manage b2b_order_items"
      ON b2b_order_items
      FOR ALL
      TO authenticated
      USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin')
      WITH CHECK ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'wholesale_enquiries' AND policyname = 'Admins can manage wholesale_enquiries'
  ) THEN
    CREATE POLICY "Admins can manage wholesale_enquiries"
      ON wholesale_enquiries
      FOR ALL
      TO authenticated
      USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin')
      WITH CHECK ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'varieties' AND policyname = 'Admins can manage varieties'
  ) THEN
    CREATE POLICY "Admins can manage varieties"
      ON varieties
      FOR ALL
      TO authenticated
      USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin')
      WITH CHECK ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');
  END IF;
END $$;

-- Seed the 6 signature Aarohan Microgreens varieties idempotently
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
