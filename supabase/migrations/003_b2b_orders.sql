-- B2B Orders schema for Aarohan Microgreens
-- Run this migration in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- B2B Orders table
CREATE TABLE b2b_orders (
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

-- B2B Order items table
CREATE TABLE b2b_order_items (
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

-- Indexes for better query performance
CREATE INDEX idx_b2b_orders_status ON b2b_orders(status);
CREATE INDEX idx_b2b_orders_created_at ON b2b_orders(created_at DESC);
CREATE INDEX idx_b2b_order_items_order_id ON b2b_order_items(order_id);
CREATE INDEX idx_b2b_order_items_variety_id ON b2b_order_items(variety_id);
CREATE INDEX idx_b2b_orders_business_name ON b2b_orders(business_name);
CREATE INDEX idx_b2b_orders_phone_number ON b2b_orders(phone_number);

-- Updated_at trigger function (reuse existing function)
CREATE TRIGGER update_b2b_orders_updated_at
  BEFORE UPDATE ON b2b_orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) Policies

-- Enable RLS on all tables
ALTER TABLE b2b_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE b2b_order_items ENABLE ROW LEVEL SECURITY;

-- B2B Orders: No public read access (prevents exposure of business info)
-- Orders can only be created via validated server-side API (service role)
-- Admin access will be handled by service role in server-side code

-- B2B Order Items: No public read access (linked to B2B orders)
-- Admin access will be handled by service role in server-side code

-- Service role has full access (for server-side API operations)
-- This is handled by using SUPABASE_SERVICE_ROLE_KEY in server-side code