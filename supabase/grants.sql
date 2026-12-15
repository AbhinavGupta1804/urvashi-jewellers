-- Paste into Supabase → SQL Editor → Run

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
