-- Paste into Supabase Dashboard → SQL Editor → Run

create table if not exists public.products (
  id bigint generated always as identity primary key,
  name text not null,
  category text not null,
  description text not null default '',
  sku text not null default '',
  metal text not null default '',
  metal_type text not null default 'Gold',
  net_weight text not null default '',
  gross_weight text not null default '',
  chain_details text not null default '',
  pendant_details text not null default '',
  materials text[] not null default '{}',
  sizes text[] not null default '{}',
  price numeric not null default 0,
  original_price numeric not null default 0,
  images text[] not null default '{}',
  published boolean not null default true,
  trending boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category);
create index if not exists products_published_idx on public.products (published);
create index if not exists products_trending_idx on public.products (trending)
where trending = true;

grant usage on schema public to anon, authenticated, service_role;
grant select on table public.products to anon, authenticated;
grant all on table public.products to service_role;
grant usage, select on all sequences in schema public to service_role;

alter table public.products enable row level security;

drop policy if exists "Public can read published products" on public.products;
create policy "Public can read published products"
  on public.products
  for select
  to anon, authenticated
  using (published = true);

-- Public read for product images bucket
drop policy if exists "Public read product images" on storage.objects;
create policy "Public read product images"
  on storage.objects
  for select
  to public
  using (bucket_id = 'product-images');
