-- Apply after the base schema and rates-and-callbacks.sql on standalone Supabase.
begin;

create or replace function public.is_verified_customer()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from auth.users as u
    where u.id = (select auth.uid())
      and nullif(u.phone, '') is not null
      and u.phone_confirmed_at is not null
  );
$$;

revoke all on function public.is_verified_customer() from public, anon;
grant execute on function public.is_verified_customer() to authenticated;

revoke insert on public.silver_inquiries from anon;
drop policy if exists "inquiries require verified customer" on public.silver_inquiries;
create policy "inquiries require verified customer"
  on public.silver_inquiries as restrictive for insert to authenticated
  with check ((select public.is_verified_customer()));

create or replace function public.customer_activity(page_number integer)
returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  today_start timestamptz := date_trunc('day', now(), 'Asia/Kolkata');
  result jsonb;
begin
  if not public.has_role((select auth.uid()), 'admin'::public.app_role) then
    raise exception 'Admin access required' using errcode = '42501';
  end if;

  with customers as (
    select u.id, left(u.raw_user_meta_data ->> 'full_name', 100) as name,
      u.phone, u.created_at, u.last_sign_in_at
    from auth.users as u
    where nullif(u.phone, '') is not null
      and u.phone_confirmed_at is not null
      and not exists (
        select 1 from public.user_roles as r where r.user_id = u.id and r.role = 'admin'::public.app_role
      )
  ), page as (
    select * from customers
    order by created_at desc, id desc
    limit 25 offset (greatest(coalesce(page_number, 0), 0)::bigint * 25)
  )
  select jsonb_build_object(
    'total', (select count(*) from customers),
    'signed_in_today', (select count(*) from customers where last_sign_in_at >= today_start),
    'customers', coalesce(
      (select jsonb_agg(to_jsonb(page) order by created_at desc, id desc) from page), '[]'::jsonb
    )
  ) into result;
  return result;
end;
$$;

revoke all on function public.customer_activity(integer) from public, anon;
grant execute on function public.customer_activity(integer) to authenticated;

commit;
