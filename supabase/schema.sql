-- SmartShelf AI - Supabase schema
-- Run this in Supabase SQL Editor

create table if not exists products (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  product_name text not null,
  category text not null,
  quantity integer not null default 1 check (quantity >= 0),
  expiry_date date not null,
  created_at timestamptz default now() not null
);

create index if not exists products_user_id_idx on products(user_id);
create index if not exists products_expiry_date_idx on products(expiry_date);

alter table products enable row level security;

create policy "Users can view own products"
  on products for select
  using (auth.uid() = user_id);

create policy "Users can insert own products"
  on products for insert
  with check (auth.uid() = user_id);

create policy "Users can update own products"
  on products for update
  using (auth.uid() = user_id);

create policy "Users can delete own products"
  on products for delete
  using (auth.uid() = user_id);
