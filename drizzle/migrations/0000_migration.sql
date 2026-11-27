create type public.app_role as enum ('admin','user');
create table public.user_roles (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade not null, role app_role not null, unique(user_id, role));
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "own roles" on public.user_roles for select to authenticated using (auth.uid() = user_id);
create or replace function public.has_role(_user_id uuid, _role app_role) returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.user_roles where user_id=_user_id and role=_role) $$;

create table public.metal_rates (
  id int primary key default 1 check (id = 1),
  gold_24k_buy numeric not null default 0, gold_24k_sell numeric not null default 0,
  gold_22k_buy numeric not null default 0, gold_22k_sell numeric not null default 0,
  gold_18k_buy numeric not null default 0, gold_18k_sell numeric not null default 0,
  silver_buy numeric not null default 0, silver_sell numeric not null default 0,
  updated_at timestamptz not null default now()
);
grant select on public.metal_rates to anon, authenticated;
grant update on public.metal_rates to authenticated;
grant all on public.metal_rates to service_role;
alter table public.metal_rates enable row level security;
create policy "public read rates" on public.metal_rates for select to anon, authenticated using (true);
create policy "admin update rates" on public.metal_rates for update to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
insert into public.metal_rates (id, gold_24k_buy, gold_24k_sell, gold_22k_buy, gold_22k_sell, gold_18k_buy, gold_18k_sell, silver_buy, silver_sell) values (1, 7200, 7400, 6600, 6800, 5400, 5600, 90, 95);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  section text not null default 'Featured',
  image_url text not null,
  metal text not null default 'gold_22k' check (metal in ('gold_24k','gold_22k','gold_18k','silver')),
  weight_g numeric not null default 0,
  making_charge numeric not null default 0,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "public read products" on public.products for select to anon, authenticated using (true);
create policy "admin write products" on public.products for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.silver_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  phone text not null check (char_length(phone) between 6 and 20),
  email text check (email is null or char_length(email) <= 255),
  city text check (city is null or char_length(city) <= 100),
  message text check (message is null or char_length(message) <= 1000),
  created_at timestamptz not null default now()
);
grant insert on public.silver_inquiries to anon, authenticated;
grant select, delete on public.silver_inquiries to authenticated;
grant all on public.silver_inquiries to service_role;
alter table public.silver_inquiries enable row level security;
create policy "anyone submit" on public.silver_inquiries for insert to anon, authenticated with check (true);
create policy "admin read" on public.silver_inquiries for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin delete" on public.silver_inquiries for delete to authenticated using (public.has_role(auth.uid(),'admin'));

alter publication supabase_realtime add table public.metal_rates;
alter publication supabase_realtime add table public.products;