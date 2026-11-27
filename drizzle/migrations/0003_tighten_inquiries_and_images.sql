drop policy "anyone submit" on public.silver_inquiries;
create policy "anyone submit valid inquiry" on public.silver_inquiries for insert to anon, authenticated
with check (char_length(btrim(name)) between 1 and 100 and phone ~ '^[0-9+ -]{6,20}$');
drop policy "read product images" on storage.objects;
create policy "admin read product images" on storage.objects for select to authenticated
using (bucket_id = 'product-images' and public.has_role(auth.uid(), 'admin'));