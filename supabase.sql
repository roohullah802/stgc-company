-- Run once in Supabase: SQL Editor > New query > paste > Run
create table if not exists public.site_content (
  id int primary key,
  data jsonb not null
);
-- no public policies: only the website's server (secret key) can read or write
alter table public.site_content enable row level security;

insert into storage.buckets (id, name, public)
values ('uploads', 'uploads', true)
on conflict (id) do nothing;
