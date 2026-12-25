-- Paste into Supabase → SQL Editor → Run
-- Adds trending flag for homepage Trending section

alter table public.products
add column if not exists trending boolean not null default false;

create index if not exists products_trending_idx on public.products (trending)
where trending = true;
