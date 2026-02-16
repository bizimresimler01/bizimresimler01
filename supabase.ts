
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://pjlidxknhbjbbyodqwtj.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBqbGlkeGtuaGJqYmJ5b2Rxd3RqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzExNzIxNTEsImV4cCI6MjA4Njc0ODE1MX0.qAfQhWzLw4nv8t5UncZx_v2N_z0ZcbKzNL3zjXK2RaA';

export const supabase = createClient(supabaseUrl, supabaseKey);

/* 
SQL SETUP (Run this in Supabase SQL Editor):

-- 1. Products Table
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,
  unit TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Suppliers Table
CREATE TABLE suppliers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,
  phone TEXT,
  person TEXT,
  email TEXT,
  address TEXT,
  categories TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Price Offers
CREATE TABLE price_offers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  supplier_id UUID REFERENCES suppliers(id) ON DELETE CASCADE,
  price NUMERIC(10,2) NOT NULL,
  brand TEXT,
  features TEXT,
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Purchase Requests
CREATE TABLE purchase_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  quantity NUMERIC(10,2) NOT NULL,
  brand TEXT,
  features TEXT,
  note TEXT,
  status TEXT DEFAULT 'beklemede',
  supplier_id UUID REFERENCES suppliers(id) ON DELETE SET NULL,
  price NUMERIC(10,2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  ordered_at TIMESTAMPTZ,
  received_at TIMESTAMPTZ
);

-- 5. Orders (Archival)
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_id UUID REFERENCES purchase_requests(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  supplier_id UUID REFERENCES suppliers(id) ON DELETE CASCADE,
  quantity NUMERIC(10,2) NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  brand TEXT,
  received_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public Access" ON products FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Access" ON suppliers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Access" ON price_offers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Access" ON purchase_requests FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Access" ON orders FOR ALL USING (true) WITH CHECK (true);
*/
