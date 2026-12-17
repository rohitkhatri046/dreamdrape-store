-- Run this in Supabase SQL editor after creating the project.
create table if not exists admin_users (id uuid primary key references auth.users(id) on delete cascade, full_name text, role text default 'admin', created_at timestamptz default now());
create table if not exists categories (id uuid primary key default gen_random_uuid(), name text not null, slug text unique, image_url text, created_at timestamptz default now());
create table if not exists products (id uuid primary key default gen_random_uuid(), name text not null, slug text unique, description text, category_id uuid references categories(id), regular_price numeric not null, sale_price numeric, sizes text[], colors text[], stock integer default 0, featured boolean default false, is_new boolean default false, visible boolean default true, created_at timestamptz default now());
create table if not exists product_images (id uuid primary key default gen_random_uuid(), product_id uuid references products(id) on delete cascade, url text not null, position integer default 0);
create table if not exists customers (id uuid primary key default gen_random_uuid(), full_name text, phone text, email text, created_at timestamptz default now());
create table if not exists orders (id uuid primary key default gen_random_uuid(), order_number text unique not null, customer_id uuid references customers(id), status text default 'Pending', payment_method text, subtotal numeric, delivery_charges numeric, discount numeric default 0, total numeric, address text, city text, postal_code text, notes text, created_at timestamptz default now());
create table if not exists order_items (id uuid primary key default gen_random_uuid(), order_id uuid references orders(id) on delete cascade, product_id uuid references products(id), quantity integer not null, unit_price numeric not null);
create table if not exists coupons (id uuid primary key default gen_random_uuid(), code text unique not null, type text check(type in ('percentage','fixed')), amount numeric not null, expiry_date date, usage_limit integer, used_count integer default 0, active boolean default true);
create table if not exists website_settings (id integer primary key default 1, logo_url text, contact_email text, whatsapp text, instagram text, delivery_charges numeric default 250, free_shipping_threshold numeric default 7500, return_policy text);

alter table public.products add column if not exists image_url text;

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

alter table admin_users enable row level security;
alter table products enable row level security;
alter table categories enable row level security;
alter table customers enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table coupons enable row level security;
alter table website_settings enable row level security;

create policy "public can read visible products" on products for select using (visible=true);
create policy "public can read categories" on categories for select using (true);
create policy "public can read settings" on website_settings for select using (true);
create policy "admins manage products" on products for all using (exists (select 1 from admin_users where id=auth.uid())) with check (exists (select 1 from admin_users where id=auth.uid()));
create policy "customers create orders" on orders for insert with check (true);
create policy "customers create order items" on order_items for insert with check (true);
create policy "admins read all orders" on orders for select using (exists (select 1 from admin_users where id=auth.uid()));
create policy "admins manage order items" on order_items for all using (exists (select 1 from admin_users where id=auth.uid()));

drop policy if exists "public read product images" on storage.objects;
create policy "public read product images" on storage.objects for select using (bucket_id = 'product-images');
drop policy if exists "admins upload product images" on storage.objects;
create policy "admins upload product images" on storage.objects for insert to authenticated
with check (bucket_id = 'product-images' and exists (select 1 from public.admin_users where id = auth.uid() and role = 'admin'));
drop policy if exists "admins update product images" on storage.objects;
create policy "admins update product images" on storage.objects for update to authenticated
using (bucket_id = 'product-images' and exists (select 1 from public.admin_users where id = auth.uid() and role = 'admin'))
with check (bucket_id = 'product-images' and exists (select 1 from public.admin_users where id = auth.uid() and role = 'admin'));
drop policy if exists "admins delete product images" on storage.objects;
create policy "admins delete product images" on storage.objects for delete to authenticated
using (bucket_id = 'product-images' and exists (select 1 from public.admin_users where id = auth.uid() and role = 'admin'));
