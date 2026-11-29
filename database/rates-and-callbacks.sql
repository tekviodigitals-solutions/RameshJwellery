-- Apply to the standalone Supabase project after the base schema.
begin;

alter table public.metal_rates
  add column if not exists gold_24k_daily numeric check (gold_24k_daily >= 0),
  add column if not exists gold_22k_daily numeric check (gold_22k_daily >= 0),
  add column if not exists gold_18k_daily numeric check (gold_18k_daily >= 0),
  add column if not exists silver_daily numeric check (silver_daily >= 0);

alter table public.silver_inquiries
  add column if not exists preferred_date date,
  add column if not exists preferred_time time without time zone;

-- Require a callback slot on new storefront submissions and preserve existing inquiries.
drop policy if exists "inquiries require callback slot" on public.silver_inquiries;
create policy "inquiries require callback slot"
  on public.silver_inquiries as restrictive for insert to anon, authenticated
  with check (preferred_date is not null and preferred_time is not null);

commit;
