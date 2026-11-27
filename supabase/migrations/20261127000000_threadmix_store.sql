create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sku text not null unique,
  category text not null,
  description text not null default '',
  price numeric(10,2) not null check (price >= 0),
  image_url text not null default '',
  alt_text text not null default '',
  color_variants text[] not null default '{}',
  inventory_count integer not null default 0 check (inventory_count >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  status text not null default 'preparing' check (status in ('preparing', 'shipped', 'delivered', 'cancelled')),
  customer_name text not null,
  customer_email text not null,
  address jsonb not null default '{}'::jsonb,
  subtotal numeric(10,2) not null check (subtotal >= 0),
  discount_amount numeric(10,2) not null default 0 check (discount_amount >= 0),
  delivery_amount numeric(10,2) not null default 0 check (delivery_amount >= 0),
  total_amount numeric(10,2) not null check (total_amount >= 0),
  item_count integer not null default 1 check (item_count > 0),
  created_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10,2) not null check (unit_price >= 0)
);

create table public.saved_outfits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  product_ids uuid[] not null default '{}',
  created_at timestamptz not null default now()
);

create index products_active_created_idx on public.products (is_active, created_at desc);
create index orders_user_created_idx on public.orders (user_id, created_at desc);
create index order_items_order_idx on public.order_items (order_id);
create index saved_outfits_user_created_idx on public.saved_outfits (user_id, created_at desc);

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;
revoke all on function private.is_admin() from public, anon, authenticated;
grant execute on function private.is_admin() to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
revoke all on function public.handle_new_user() from public, anon, authenticated;

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.saved_outfits enable row level security;

create policy "Profiles visible to owner or admins"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));

create policy "Active products are public"
  on public.products for select to anon, authenticated
  using (is_active);
create policy "Admins can read all products"
  on public.products for select to authenticated
  using ((select private.is_admin()));
create policy "Admins insert products"
  on public.products for insert to authenticated
  with check ((select private.is_admin()));
create policy "Admins update products"
  on public.products for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins delete products"
  on public.products for delete to authenticated
  using ((select private.is_admin()));

create policy "Customers and admins read orders"
  on public.orders for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy "Admins update orders"
  on public.orders for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "Order items visible to their owner or admins"
  on public.order_items for select to authenticated
  using (
    (select private.is_admin()) or exists (
      select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())
    )
  );
create policy "Customers add items to their own orders"
  on public.order_items for insert to authenticated
  with check (exists (
    select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())
  ));

create policy "Customers manage their own saved outfits"
  on public.saved_outfits for all to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()))
  with check (user_id = (select auth.uid()) or (select private.is_admin()));

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select, update on public.orders to authenticated;
grant select on public.order_items to authenticated;
grant select, insert, update, delete on public.saved_outfits to authenticated;
grant select on public.profiles to authenticated;

insert into public.products (name, slug, sku, category, description, price, image_url, alt_text, color_variants, inventory_count)
values
  ('The Everyday Linen Shirt', 'the-everyday-linen-shirt', 'TM-101', 'Tops', 'Airy European linen with a relaxed fit.', 68, '/images/linen-shirt.png', 'Ivory linen shirt', array['Ivory','Sand','Ink'], 42),
  ('The Tailored Wide Leg', 'the-tailored-wide-leg', 'TM-102', 'Bottoms', 'Easy tailored trousers in soft sand.', 89, '/images/tailored-trousers.png', 'Sand tailored trousers', array['Sand','Ink'], 2),
  ('The Everyday Sneaker', 'the-everyday-sneaker', 'TM-103', 'Shoes', 'A clean everyday sneaker in chalk.', 110, '/images/everyday-sneakers.png', 'White everyday sneakers', array['Chalk','Cream'], 18),
  ('The City Leather Tote', 'the-city-leather-tote', 'TM-104', 'Accessories', 'An everyday tote in espresso leather.', 125, '/images/leather-tote.png', 'Espresso leather tote', array['Espresso'], 6),
  ('The Essential Rib Tank', 'the-essential-rib-tank', 'TM-105', 'Tops', 'A soft ribbed tank in rich cocoa.', 38, '/images/ribbed-tank.png', 'Cocoa ribbed tank', array['Cocoa','Ivory','Clay','Ink'], 36),
  ('The Soft Knit Cardigan', 'the-soft-knit-cardigan', 'TM-106', 'Tops', 'A soft layer in warm clay.', 92, '/images/soft-cardigan.png', 'Clay knit cardigan', array['Clay','Ivory','Sand'], 9)
on conflict (slug) do update set
  name = excluded.name,
  sku = excluded.sku,
  category = excluded.category,
  description = excluded.description,
  price = excluded.price,
  image_url = excluded.image_url,
  alt_text = excluded.alt_text,
  color_variants = excluded.color_variants,
  inventory_count = excluded.inventory_count;

-- After the first admin signs in, promote that user's profile from the Supabase SQL Editor:
-- update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'you@example.com');
