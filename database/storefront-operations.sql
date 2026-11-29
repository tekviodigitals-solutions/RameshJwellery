-- Apply on a staging copy first, after the base schema and rates-and-callbacks.sql.
-- Coordinate production cutover with the guest-enquiry frontend.
begin;

alter table public.products
  add column if not exists sku text check (char_length(sku) <= 64),
  add column if not exists description text check (char_length(description) <= 2000),
  add column if not exists collection text check (char_length(collection) <= 80),
  add column if not exists video_url text check (char_length(video_url) <= 2048 and video_url ~ '^https://'),
  add column if not exists publication_status text not null default 'published'
    check (publication_status in ('draft', 'published', 'archived')),
  add column if not exists availability text not null default 'enquire'
    check (availability in ('enquire', 'available', 'sold_out')),
  add column if not exists stock_quantity integer check (stock_quantity >= 0),
  add column if not exists featured boolean not null default true,
  add column if not exists new_arrival boolean not null default false,
  add column if not exists additional_charge numeric(12,2) not null default 0 check (additional_charge >= 0),
  add column if not exists tax_percent numeric(5,2) check (tax_percent between 0 and 100),
  add column if not exists final_price_override numeric(12,2) check (final_price_override > 0),
  add column if not exists price_visibility text not null default 'estimate'
    check (price_visibility in ('full', 'expandable', 'estimate', 'enquire'));

create unique index if not exists products_sku_unique on public.products (lower(sku)) where sku is not null;
create index if not exists products_publication_order on public.products (publication_status, sort_order, created_at, id);

drop policy if exists "public read products" on public.products;
create policy "public read products" on public.products for select to anon, authenticated
  using (publication_status = 'published');

-- Operational stock counts are private. The storefront selects specific public columns.
revoke select on public.products from anon, authenticated;
grant select (id, name, section, image_url, metal, weight_g, sort_order, created_at,
  sku, description, collection, video_url, publication_status, availability, featured, new_arrival)
  on public.products to anon, authenticated;

create or replace function public.product_inventory()
returns table (product_id uuid, stock integer, making numeric, additional numeric, tax numeric, override_price numeric, visibility text)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.has_role((select auth.uid()), 'admin'::public.app_role) then
    raise exception 'Admin access required' using errcode = '42501';
  end if;
  return query select p.id, p.stock_quantity, p.making_charge, p.additional_charge, p.tax_percent,
    p.final_price_override, p.price_visibility from public.products p;
end;
$$;
revoke all on function public.product_inventory() from public, anon;
grant execute on function public.product_inventory() to authenticated;

-- Only a deliberately published breakdown can reveal restricted line items.
create or replace function public.storefront_estimates(item_ids uuid[])
returns table (product_id uuid, estimate numeric, visibility text, pre_tax boolean, breakdown jsonb)
language sql stable security definer set search_path = ''
as $$
  with items as (
    select p.*, case p.metal when 'gold_24k' then r.gold_24k_sell when 'gold_22k' then r.gold_22k_sell
      when 'gold_18k' then r.gold_18k_sell when 'silver' then r.silver_sell end as sell_rate
    from public.products p
    left join public.metal_rates r on r.id = 1
    where p.id = any(item_ids) and cardinality(item_ids) between 1 and 50 and p.publication_status = 'published'
  ), values_in_rupees as (
    select i.*,
      case when sell_rate > 0 and sell_rate < 100000000 and weight_g > 0 and weight_g < 100000000
        and making_charge >= 0 and making_charge < 100000000 then round(sell_rate * weight_g, 2) end as metal_value
    from items i
  ), subtotals as (
    select v.*, metal_value + making_charge + additional_charge as subtotal
    from values_in_rupees v
  )
  select id,
    case when price_visibility = 'enquire' then null
      when final_price_override is not null then final_price_override
      else round(subtotal * (1 + coalesce(tax_percent, 0) / 100), 2) end,
    price_visibility, final_price_override is null and tax_percent is null,
    case when price_visibility in ('full', 'expandable') and final_price_override is null and subtotal is not null
      then jsonb_build_object('metal', metal_value, 'making', making_charge, 'additional', additional_charge,
        'tax', case when tax_percent is null then null else round(subtotal * tax_percent / 100, 2) end)
      else null end
  from subtotals;
$$;
revoke all on function public.storefront_estimates(uuid[]) from public;
grant execute on function public.storefront_estimates(uuid[]) to anon, authenticated;

create table if not exists public.store_product_audit (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null,
  changed_at timestamptz not null default now(),
  changed_by uuid references auth.users(id) on delete set null,
  action text not null,
  changed_fields text[] not null
);
alter table public.store_product_audit enable row level security;
grant select on public.store_product_audit to authenticated;
drop policy if exists "admin product audit" on public.store_product_audit;
create policy "admin product audit" on public.store_product_audit for select to authenticated
  using (public.has_role((select auth.uid()), 'admin'));
create or replace function public.record_store_product_update()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare fields text[];
begin
  if tg_op = 'UPDATE' then
    select array_agg(field.key order by field.key) into fields
    from jsonb_each(to_jsonb(new)) field
    where field.value is distinct from to_jsonb(old) -> field.key;
    if fields is null then return new; end if;
  else fields := array[]::text[];
  end if;
  insert into public.store_product_audit (product_id, changed_by, action, changed_fields)
  values (case when tg_op = 'DELETE' then old.id else new.id end, auth.uid(), lower(tg_op), fields);
  return null;
end;
$$;
revoke all on function public.record_store_product_update() from public, anon, authenticated;
drop trigger if exists record_store_product_update on public.products;
create trigger record_store_product_update after insert or update or delete on public.products
  for each row execute function public.record_store_product_update();

alter table public.silver_inquiries
  add column if not exists request_type text not null default 'silver'
    check (request_type in ('silver', 'appointment', 'callback', 'custom', 'exchange', 'product')),
  add column if not exists status text not null default 'new'
    check (status in ('new', 'contacted', 'confirmed', 'completed', 'cancelled')),
  add column if not exists product_id uuid references public.products(id) on delete set null,
  add column if not exists internal_notes text check (char_length(internal_notes) <= 2000);
create index if not exists enquiries_recent on public.silver_inquiries (created_at desc);
create index if not exists enquiries_phone_recent on public.silver_inquiries (phone, created_at desc);

grant update (status, internal_notes) on public.silver_inquiries to authenticated;
drop policy if exists "admin update workflow" on public.silver_inquiries;
create policy "admin update workflow" on public.silver_inquiries for update to authenticated
  using (public.has_role((select auth.uid()), 'admin')) with check (public.has_role((select auth.uid()), 'admin'));

create or replace function public.submit_store_enquiry(
  kind text, customer_name text, customer_phone text, customer_email text,
  customer_message text, visit_date date, visit_time time, item_id uuid
)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  clean_name text := btrim(coalesce(customer_name, ''));
  digits text := regexp_replace(coalesce(customer_phone, ''), '[^0-9]', '', 'g');
  clean_phone text;
  clean_email text := nullif(btrim(coalesce(customer_email, '')), '');
  note text := nullif(btrim(coalesce(customer_message, '')), '');
begin
  clean_phone := '+' || case when length(digits) = 10 then '91' || digits else digits end;
  if kind is null or kind not in ('silver', 'appointment', 'callback', 'custom', 'exchange', 'product')
    or char_length(clean_name) not between 1 and 100
    or length(coalesce(customer_phone, '')) > 25
    or coalesce(customer_phone, '') !~ '^[+0-9 ()-]+$'
    or clean_phone !~ '^\+[1-9][0-9]{9,14}$'
    or (clean_email is not null and (length(clean_email) > 255 or clean_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'))
    or coalesce(length(note), 0) > 1000
    or (kind in ('silver', 'appointment', 'callback') and (visit_date is null or visit_time is null))
    or (visit_date is null) <> (visit_time is null)
    or (visit_date is not null and visit_date < (now() at time zone 'Asia/Kolkata')::date)
    or (kind = 'product' and item_id is null)
    or (item_id is not null and not exists (
      select 1 from public.products p where p.id = item_id and p.publication_status = 'published'
    ))
  then
    raise exception 'Invalid enquiry details' using errcode = '22023';
  end if;

  -- Bound anonymous writes across concurrent requests. This is a basic spam control.
  perform pg_catalog.pg_advisory_xact_lock(13076821);
  if exists (
    select 1 from public.silver_inquiries q
     where q.created_at > now() - interval '2 minutes'
       and q.phone = clean_phone and q.name = clean_name and q.request_type = kind
       and q.email is not distinct from clean_email and q.message is not distinct from note
       and q.preferred_date is not distinct from visit_date and q.preferred_time is not distinct from visit_time
       and q.product_id is not distinct from item_id
  ) then return; end if;
  if (select count(*) from public.silver_inquiries q where q.created_at > now() - interval '1 minute') >= 30
    or (select count(*) from public.silver_inquiries q where q.phone = clean_phone and q.created_at > now() - interval '1 hour') >= 5
  then
    raise exception 'Please wait before submitting another request' using errcode = 'P0001';
  end if;

  insert into public.silver_inquiries (request_type, name, phone, email, message, preferred_date, preferred_time, product_id)
  values (kind, clean_name, clean_phone, clean_email, note, visit_date, visit_time, item_id);
end;
$$;
revoke all on function public.submit_store_enquiry(text, text, text, text, text, date, time, uuid) from public;
grant execute on function public.submit_store_enquiry(text, text, text, text, text, date, time, uuid) to anon, authenticated;
revoke insert on public.silver_inquiries from anon, authenticated;

create table if not exists public.storefront_content (
  content_key text primary key check (char_length(content_key) between 1 and 64),
  title text not null check (char_length(title) between 1 and 150),
  body text not null default '' check (char_length(body) <= 2000),
  media_url text check (char_length(media_url) <= 2048 and (media_url ~ '^https://' or media_url ~ '^/media/')),
  updated_at timestamptz not null default now()
);
alter table public.storefront_content enable row level security;
grant select on public.storefront_content to anon, authenticated;
grant insert, update on public.storefront_content to authenticated;
drop policy if exists "public storefront content" on public.storefront_content;
create policy "public storefront content" on public.storefront_content for select to anon, authenticated using (true);
drop policy if exists "admin storefront content" on public.storefront_content;
create policy "admin storefront content" on public.storefront_content for all to authenticated
  using (public.has_role((select auth.uid()), 'admin')) with check (public.has_role((select auth.uid()), 'admin'));

-- Publish selling rates and timestamps only. Existing staff accounts still use user_roles.
revoke select on public.metal_rates from anon, authenticated;
grant select (id, gold_24k_sell, gold_22k_sell, gold_18k_sell, silver_sell, updated_at)
  on public.metal_rates to anon, authenticated;
create or replace function public.admin_store_rates()
returns setof public.metal_rates
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.has_role((select auth.uid()), 'admin'::public.app_role) then
    raise exception 'Admin access required' using errcode = '42501';
  end if;
  return query select * from public.metal_rates where id = 1;
end;
$$;
revoke all on function public.admin_store_rates() from public, anon;
grant execute on function public.admin_store_rates() to authenticated;

create table if not exists public.store_rate_history (
  id uuid primary key default gen_random_uuid(),
  changed_at timestamptz not null default now(),
  changed_by uuid references auth.users(id) on delete set null,
  rates jsonb not null
);
alter table public.store_rate_history enable row level security;
grant select on public.store_rate_history to authenticated;
drop policy if exists "admin rate history" on public.store_rate_history;
create policy "admin rate history" on public.store_rate_history for select to authenticated
  using (public.has_role((select auth.uid()), 'admin'));
create or replace function public.record_store_rate_update()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.gold_24k_sell is null or new.gold_24k_sell <= 0 or new.gold_24k_sell >= 100000000
    or new.gold_22k_sell is null or new.gold_22k_sell <= 0 or new.gold_22k_sell >= 100000000
    or new.gold_18k_sell is null or new.gold_18k_sell <= 0 or new.gold_18k_sell >= 100000000
    or new.silver_sell is null or new.silver_sell <= 0 or new.silver_sell >= 100000000
  then raise exception 'Enter valid positive selling rates' using errcode = '22023';
  end if;
  new.updated_at := statement_timestamp();
  insert into public.store_rate_history (changed_at, changed_by, rates)
  values (new.updated_at, auth.uid(), to_jsonb(new));
  return new;
end;
$$;
revoke all on function public.record_store_rate_update() from public, anon, authenticated;
drop trigger if exists record_store_rate_update on public.metal_rates;
create trigger record_store_rate_update before update on public.metal_rates
  for each row execute function public.record_store_rate_update();

commit;
