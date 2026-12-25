-- Run in Supabase Dashboard → SQL Editor to add optional chain & pendant breakdown columns

alter table public.products
  add column if not exists chain_details text not null default '',
  add column if not exists pendant_details text not null default '';
