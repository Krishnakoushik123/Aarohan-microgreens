-- Migration: Add inventory tracking to varieties table
-- Run this migration in Supabase SQL Editor

-- Add stock_quantity column to varieties table
ALTER TABLE varieties 
ADD COLUMN IF NOT EXISTS stock_quantity INTEGER NOT NULL DEFAULT 0;

-- Add index for stock queries
CREATE INDEX IF NOT EXISTS idx_varieties_stock_quantity ON varieties(stock_quantity);

-- Update RLS policy for admin access (service role already has full access)
-- Public can read available varieties with stock info
DROP POLICY IF EXISTS "Public can read available varieties" ON varieties;
CREATE POLICY "Public can read available varieties"
  ON varieties
  FOR SELECT
  USING (is_available = true);

-- Enable realtime for varieties table (optional)
-- ALTER PUBLICATION supabase_realtime ADD TABLE varieties;