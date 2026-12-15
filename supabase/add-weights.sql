-- Paste into Supabase → SQL Editor → Run
-- Adds net weight, gross weight, metal_type and fills defaults

alter table public.products
add column if not exists net_weight text not null default '';

alter table public.products
add column if not exists gross_weight text not null default '';

alter table public.products
add column if not exists metal_type text not null default 'Gold';

update public.products
set
  net_weight = case
    when coalesce(net_weight, '') = '' and category = 'Earrings' then '2.40 g'
    when coalesce(net_weight, '') = '' and category = 'Finger Rings' then '3.10 g'
    when coalesce(net_weight, '') = '' and category = 'Pendants' then '2.80 g'
    when coalesce(net_weight, '') = '' and category = 'Mangalsutra' then '6.50 g'
    when coalesce(net_weight, '') = '' and category = 'Bracelets' then '8.20 g'
    when coalesce(net_weight, '') = '' and category = 'Bangles' then '12.00 g'
    when coalesce(net_weight, '') = '' and category = 'Chains' then '7.50 g'
    when coalesce(net_weight, '') = '' and category = 'Long Haar' then '28.00 g'
    when coalesce(net_weight, '') = '' and category = 'Short Haar' then '18.50 g'
    when coalesce(net_weight, '') = '' and category = 'Choker Set' then '22.00 g'
    when coalesce(net_weight, '') = '' then '5.00 g'
    else net_weight
  end,
  gross_weight = case
    when coalesce(gross_weight, '') = '' and category = 'Earrings' then '2.90 g'
    when coalesce(gross_weight, '') = '' and category = 'Finger Rings' then '3.60 g'
    when coalesce(gross_weight, '') = '' and category = 'Pendants' then '3.40 g'
    when coalesce(gross_weight, '') = '' and category = 'Mangalsutra' then '7.80 g'
    when coalesce(gross_weight, '') = '' and category = 'Bracelets' then '9.50 g'
    when coalesce(gross_weight, '') = '' and category = 'Bangles' then '13.50 g'
    when coalesce(gross_weight, '') = '' and category = 'Chains' then '8.40 g'
    when coalesce(gross_weight, '') = '' and category = 'Long Haar' then '32.00 g'
    when coalesce(gross_weight, '') = '' and category = 'Short Haar' then '21.00 g'
    when coalesce(gross_weight, '') = '' and category = 'Choker Set' then '25.50 g'
    when coalesce(gross_weight, '') = '' then '5.80 g'
    else gross_weight
  end,
  metal_type = case
    when coalesce(metal_type, '') in ('Gold', 'Silver', 'Diamond') then metal_type
    when lower(coalesce(metal, '') || ' ' || coalesce(name, '')) like '%diamond%' then 'Diamond'
    when lower(coalesce(metal, '') || ' ' || coalesce(name, '')) like '%silver%' then 'Silver'
    when lower(coalesce(metal, '') || ' ' || coalesce(name, '')) like '%platinum%' then 'Silver'
    else 'Gold'
  end;
