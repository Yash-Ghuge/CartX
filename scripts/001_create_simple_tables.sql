-- Drop existing tables if they exist
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS products CASCADE;

-- Create products table
CREATE TABLE products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  buy_price DECIMAL(10,2) NOT NULL,
  sell_price DECIMAL(10,2) NOT NULL,
  weight TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0,
  low_quantity_alert INTEGER NOT NULL DEFAULT 5,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create orders table
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  customer_name TEXT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  tax_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  payment_method TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create order_items table
CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT REFERENCES products(id) ON DELETE CASCADE,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Disable RLS for simple access
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE order_items DISABLE ROW LEVEL SECURITY;

-- Insert sample products
INSERT INTO products (id, name, buy_price, sell_price, weight, quantity, low_quantity_alert) VALUES
('RICE001', 'Basmati Rice Premium', 80.00, 120.00, '1kg', 50, 10),
('MILK001', 'Fresh Milk Organic', 25.00, 35.00, '500ml', 30, 5),
('HONEY001', 'Pure Honey Jar', 150.00, 200.00, '250g', 20, 3),
('BREAD001', 'Whole Wheat Bread', 20.00, 30.00, '400g', 25, 5),
('SUGAR001', 'White Sugar', 35.00, 45.00, '1kg', 40, 8);
