-- Drop all existing tables and recreate them fresh
drop table if exists order_items cascade;
drop table if exists orders cascade;
drop table if exists rfid_scan cascade;
drop table if exists products cascade;

-- Create products table
create table products (
  product_id text primary key,
  product_name text not null,
  buy_price numeric(10,2) not null,
  sell_price numeric(10,2) not null,
  weight text not null,
  quantity integer not null default 0,
  low_quantity_alert integer not null default 10,
  rfid_uid text not null unique,
  timestamp timestamptz not null default now()
);

-- Create rfid_scan table
create table rfid_scan (
  id bigserial primary key,
  rfid_uid text not null references products(rfid_uid) on delete cascade,
  product_id text not null references products(product_id) on delete cascade,
  product_name text not null,
  quantity integer not null default 1,
  price numeric(10,2) not null,
  timestamp timestamptz not null default now()
);

-- Create orders table
create table orders (
  order_id text primary key default gen_random_uuid()::text,
  cust_name text not null,
  total_amount numeric(10,2) not null default 0,
  tax_amount numeric(10,2) not null default 0,
  payment_method text not null check (payment_method in ('CASH','UPI','CARD')),
  timestamp timestamptz not null default now()
);

-- Create order_items table
create table order_items (
  id bigserial primary key,
  order_id text not null references orders(order_id) on delete cascade,
  product_id text not null references products(product_id) on delete cascade,
  rfid_uid text, -- Make rfid_uid optional (nullable) to allow items without RFID
  product_name text not null,
  quantity integer not null,
  price numeric(10,2) not null,
  timestamp timestamptz not null default now()
);

-- Create indexes
create index idx_products_rfid on products(rfid_uid);
create index idx_rfid_scan_time on rfid_scan(timestamp desc);
create index idx_rfid_scan_uid on rfid_scan(rfid_uid);
create index idx_orders_time on orders(timestamp desc);
create index idx_order_items_order on order_items(order_id);

-- Disable RLS for demo access
alter table products disable row level security;
alter table rfid_scan disable row level security;
alter table orders disable row level security;
alter table order_items disable row level security;

-- Enable Realtime for all tables
alter publication supabase_realtime add table products;
alter publication supabase_realtime add table rfid_scan;
alter publication supabase_realtime add table orders;
alter publication supabase_realtime add table order_items;
