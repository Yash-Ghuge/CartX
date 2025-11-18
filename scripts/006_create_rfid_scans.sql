-- Create the rfid_scans table to capture each RFID scan event
create table if not exists public.rfid_scans (
  id uuid primary key default gen_random_uuid(),
  -- who/where the scan belongs to (optional, helps scoping realtime)
  session_id text,
  customer_name text,
  device_id text,

  -- the RFID tag information and linked catalog product (if known)
  tag_uid text not null,
  product_id text, -- keep as text to match your current product_id usage

  quantity integer not null default 1,

  scanned_at timestamptz not null default now()
);

-- For predictable realtime payloads on update
alter table public.rfid_scans replica identity full;

-- For your "no security issue" demo requirement, disable RLS
alter table public.rfid_scans disable row level security;

-- Make sure the table streams via Supabase Realtime
do $$
begin
  -- supabase_realtime publication exists by default in Supabase projects.
  -- If it doesn't, this will raise; safe in most environments.
  execute 'alter publication supabase_realtime add table public.rfid_scans';
exception
  when others then null;
end $$;
