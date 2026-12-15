-- Paste into Supabase → SQL Editor → Run

alter table public.products
add column if not exists metal_type text not null default 'Gold';

update public.products
set metal_type = case
  when coalesce(metal_type, '') in ('Gold', 'Silver', 'Diamond') then metal_type
  when lower(coalesce(metal, '') || ' ' || coalesce(name, '')) like '%diamond%' then 'Diamond'
  when lower(coalesce(metal, '') || ' ' || coalesce(name, '')) like '%silver%' then 'Silver'
  when lower(coalesce(metal, '') || ' ' || coalesce(name, '')) like '%platinum%' then 'Silver'
  else 'Gold'
end
where coalesce(metal_type, '') = '' or metal_type not in ('Gold', 'Silver', 'Diamond');
