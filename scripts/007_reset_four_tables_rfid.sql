create extension if not exists pgcrypto;

drop table if exists order_items cascade;
drop table if exists orders cascade;
drop table if exists rfid_scan cascade;
drop table if exists products cascade;

create table products (
  product_id text primary key,
  product_name text not null,
  buy_price numeric(10,2) not null,
  sell_price numeric(10,2) not null,
  weight text,
  quantity integer not null default 0,
  low_quantity_alert integer not null default 0,
  timestamp timestamptz not null default now(),
  rfid_uid text not null unique
);

create index if not exists idx_products_name on products (product_name);
create index if not exists idx_products_rfid on products (rfid_uid);

create table rfid_scan (
  id bigserial primary key,
  rfid_uid text not null,
  product_id text,
  product_name text,
  quantity integer not null default 1,
  price numeric(10,2),
  timestamp timestamptz not null default now(),
  constraint fk_scan_product_id foreign key (product_id) references products(product_id) on delete set null,
  constraint fk_scan_rfid foreign key (rfid_uid) references products(rfid_uid) on delete set null
);

create index if not exists idx_rfid_scan_time on rfid_scan (timestamp desc);
create index if not exists idx_rfid_scan_uid on rfid_scan (rfid_uid);

create table orders (
  order_id uuid primary key default gen_random_uuid(),
  cust_name text,
  total_amount numeric(10,2) not null default 0,
  tax_amount numeric(10,2) not null default 0,
  payment_method text check (payment_method in ('CASH','UPI','CARD')),
  timestamp timestamptz not null default now()
);

create index if not exists idx_orders_time on orders (timestamp desc);

create table order_items (
  id bigserial primary key,
  order_id uuid not null references orders(order_id) on delete cascade,
  product_id text references products(product_id),
  rfid_uid text references products(rfid_uid),
  product_name text not null,
  quantity integer not null,
  price numeric(10,2) not null,
  timestamp timestamptz not null default now()
);

alter table products disable row level security;
alter table rfid_scan disable row level security;
alter table orders disable row level security;
alter table order_items disable row level security;

do $$
begin
  begin
    alter publication supabase_realtime add table products;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table rfid_scan;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table orders;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table order_items;
  exception when duplicate_object then null;
  end;
end $$;
