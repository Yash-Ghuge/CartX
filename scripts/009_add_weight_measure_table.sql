-- Create weight_measure table for ESP32 weight sensor data
create table if not exists weight_measure (
  id bigserial primary key,
  weight_measured numeric(10,2) not null,
  timestamp timestamptz not null default now()
);

-- Create indexes
create index idx_weight_measure_time on weight_measure(timestamp desc);

-- Disable RLS for demo access
alter table weight_measure disable row level security;

-- Enable Realtime
alter publication supabase_realtime add table weight_measure;
