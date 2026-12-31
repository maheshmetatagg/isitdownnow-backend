-- Supabase (Postgres) - Run in SQL Editor if you want persistent DB instead of in-memory
create table if not exists services (id bigint generated always as identity primary key, name text unique, url text, category text, baseline int default 20, created_at timestamptz default now());
create table if not exists reports (id bigint generated always as identity primary key, service text, url text, problem text, city text, category text, comment text, created_at timestamptz default now());
create table if not exists categories (name text primary key);
create table if not exists cities (name text primary key);
-- Enable RLS + open read, insert only (adjust for production)
alter table services enable row level security;
alter table reports enable row level security;
create policy "public read services" on services for select using (true);
create policy "public read reports" on reports for select using (true);
create policy "public insert reports" on reports for insert with check (true);
