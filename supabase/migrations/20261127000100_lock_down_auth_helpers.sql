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

drop policy "Profiles visible to owner or admins" on public.profiles;
create policy "Profiles visible to owner or admins"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));

drop policy "Active products are public" on public.products;
create policy "Active products are public"
  on public.products for select to anon, authenticated
  using (is_active);
create policy "Admins can read all products"
  on public.products for select to authenticated
  using ((select private.is_admin()));
drop policy "Admins insert products" on public.products;
create policy "Admins insert products"
  on public.products for insert to authenticated
  with check ((select private.is_admin()));
drop policy "Admins update products" on public.products;
create policy "Admins update products"
  on public.products for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
drop policy "Admins delete products" on public.products;
create policy "Admins delete products"
  on public.products for delete to authenticated
  using ((select private.is_admin()));

drop policy "Customers and admins read orders" on public.orders;
create policy "Customers and admins read orders"
  on public.orders for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
drop policy "Admins update orders" on public.orders;
create policy "Admins update orders"
  on public.orders for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

drop policy "Order items visible to their owner or admins" on public.order_items;
create policy "Order items visible to their owner or admins"
  on public.order_items for select to authenticated
  using (
    (select private.is_admin()) or exists (
      select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())
    )
  );

drop policy "Customers manage their own saved outfits" on public.saved_outfits;
create policy "Customers manage their own saved outfits"
  on public.saved_outfits for all to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()))
  with check (user_id = (select auth.uid()) or (select private.is_admin()));

revoke all on function public.handle_new_user() from public, anon, authenticated;
drop function if exists public.is_admin();
