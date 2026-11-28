-- =============================================================
--  KATALOG — Supabase uchun BITTA sozlash fayli
--  Supabase → SQL Editor → shu faylning HAMMASINI qo'yib → "Run".
--  Bir necha marta ishga tushirsa ham zarar qilmaydi.
-- =============================================================

-- ---------- Foydalanuvchi profillari ----------
create table if not exists public.profiles (
  id         uuid primary key references auth.users on delete cascade,
  username   text unique not null,
  full_name  text not null default '',
  role       text not null default 'staff' check (role in ('admin', 'staff')),
  created_at timestamptz not null default now()
);

-- Joriy foydalanuvchi adminmi?
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Joriy foydalanuvchining profili bormi? (katalogni ko'rish huquqi)
create or replace function public.is_member()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid());
$$;

-- Eski versiyadan qolgan avtomatik profil triggeri (agar bo'lsa) olib tashlanadi:
-- endi profilni faqat admin yaratadi, begona ro'yxatdan o'tganlar katalogni ko'ra olmaydi.
drop trigger if exists on_auth_user_created on auth.users;

alter table public.profiles enable row level security;
drop policy if exists "profiles: o'zi yoki admin ko'radi" on public.profiles;
create policy "profiles: o'zi yoki admin ko'radi" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());

-- ---------- Kategoriyalar ----------
create table if not exists public.categories (
  id            text primary key,
  icon          text not null default 'svg:box',  -- "svg:<nom>", "img:<yo'l>" yoki emoji
  name          jsonb not null,                 -- {"uz": "...", "ru": "...", "en": "..."}
  subcategories jsonb not null default '[]',    -- [{"id": "...", "name": {...}}]
  sort          int not null default 0
);

-- ---------- Mahsulotlar ----------
create table if not exists public.products (
  id          text primary key,
  name        jsonb not null,
  description jsonb not null default '{}',
  category    text not null references public.categories (id) on update cascade,
  tags        text[] not null default '{}',
  price       numeric,
  old_price   numeric,
  volume      text not null default '',
  is_new      boolean not null default false,
  active      boolean not null default true,
  images      text[] not null default '{}',     -- rasmlar yo'li (product-images bucket ichida)
  spin        text[] not null default '{}',     -- 360° aylantirish uchun rasmlar ketma-ketligi
  model       text not null default '',         -- 3D model (.glb) yo'li
  sort        bigint not null default 0,
  updated_at  timestamptz not null default now()
);

-- Eski bazani yangilash uchun (agar jadval avval yaratilgan bo'lsa)
alter table public.products add column if not exists spin  text[] not null default '{}';
alter table public.products add column if not exists model text   not null default '';

-- ---------- Sozlamalar ----------
create table if not exists public.settings (
  key   text primary key,
  value jsonb
);

-- ---------- Huquqlar: hamma xodim ko'radi, faqat admin o'zgartiradi ----------
do $$
declare t text;
begin
  foreach t in array array['categories', 'products', 'settings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "read" on public.%I', t);
    execute format('drop policy if exists "admin write" on public.%I', t);
    execute format('create policy "read" on public.%I for select to authenticated using (public.is_member())', t);
    execute format('create policy "admin write" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- ---------- Rasmlar uchun ombor (Storage) ----------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "product-images: admin yuklaydi" on storage.objects;
drop policy if exists "product-images: admin yangilaydi" on storage.objects;
drop policy if exists "product-images: admin o'chiradi" on storage.objects;
create policy "product-images: admin yuklaydi" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images' and public.is_admin());
create policy "product-images: admin yangilaydi" on storage.objects
  for update to authenticated using (bucket_id = 'product-images' and public.is_admin());
create policy "product-images: admin o'chiradi" on storage.objects
  for delete to authenticated using (bucket_id = 'product-images' and public.is_admin());

-- =============================================================
--  Foydalanuvchilarni boshqarish (faqat admin)
-- =============================================================
create extension if not exists pgcrypto with schema extensions;

-- Ichki yordamchi: auth tizimida login yaratadi (to'g'ridan-to'g'ri chaqirib bo'lmaydi)
create or replace function public._create_auth_user(p_id uuid, p_email text, p_password text)
returns void language plpgsql security definer set search_path = public, auth, extensions as $$
begin
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, email_change, email_change_token_new, recovery_token
  ) values (
    '00000000-0000-0000-0000-000000000000', p_id, 'authenticated', 'authenticated', p_email,
    extensions.crypt(p_password, extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(),
    '', '', '', ''
  );
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (
    gen_random_uuid(), p_id, p_id::text,
    jsonb_build_object('sub', p_id::text, 'email', p_email, 'email_verified', true),
    'email', now(), now(), now()
  );
end $$;
revoke all on function public._create_auth_user(uuid, text, text) from public, anon, authenticated;

create or replace function public.admin_create_user(p_username text, p_password text, p_full_name text default '', p_role text default 'staff')
returns uuid language plpgsql security definer set search_path = public, extensions as $$
declare
  uid uuid := gen_random_uuid();
begin
  if not public.is_admin() then raise exception 'Bu amal faqat admin uchun'; end if;
  p_username := lower(trim(p_username));
  if p_username !~ '^[a-z0-9._-]{3,32}$' then
    raise exception 'Login 3-32 ta belgi bo''lsin: lotin harflari, raqam, . _ -';
  end if;
  if length(coalesce(p_password, '')) < 6 then raise exception 'Parol kamida 6 ta belgi bo''lsin'; end if;
  if exists (select 1 from public.profiles where username = p_username)
     or exists (select 1 from auth.users where email = p_username || '@katalog.local') then
    raise exception 'Bu login band';
  end if;
  perform public._create_auth_user(uid, p_username || '@katalog.local', p_password);
  insert into public.profiles (id, username, full_name, role)
  values (uid, p_username, coalesce(trim(p_full_name), ''), case when p_role = 'admin' then 'admin' else 'staff' end);
  return uid;
end $$;

create or replace function public.admin_set_password(p_id uuid, p_password text)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.is_admin() then raise exception 'Bu amal faqat admin uchun'; end if;
  if length(coalesce(p_password, '')) < 6 then raise exception 'Parol kamida 6 ta belgi bo''lsin'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')), updated_at = now()
  where id = p_id;
end $$;

create or replace function public.admin_set_role(p_id uuid, p_role text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Bu amal faqat admin uchun'; end if;
  if p_id = auth.uid() and p_role <> 'admin' then raise exception 'O''zingizni adminlikdan chiqara olmaysiz'; end if;
  update public.profiles set role = case when p_role = 'admin' then 'admin' else 'staff' end where id = p_id;
end $$;

create or replace function public.admin_delete_user(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Bu amal faqat admin uchun'; end if;
  if p_id = auth.uid() then raise exception 'O''zingizni o''chira olmaysiz'; end if;
  delete from auth.users where id = p_id;
end $$;

revoke all on function public.admin_create_user(text, text, text, text) from public, anon;
revoke all on function public.admin_set_password(uuid, text) from public, anon;
revoke all on function public.admin_set_role(uuid, text) from public, anon;
revoke all on function public.admin_delete_user(uuid) from public, anon;
grant execute on function public.admin_create_user(text, text, text, text) to authenticated;
grant execute on function public.admin_set_password(uuid, text) to authenticated;
grant execute on function public.admin_set_role(uuid, text) to authenticated;
grant execute on function public.admin_delete_user(uuid) to authenticated;

-- =============================================================
--  Namuna ma'lumotlar (keyin admin paneldan o'chirib, o'zingiznikini qo'shasiz)
-- =============================================================
insert into public.categories (id, icon, name, subcategories, sort) values ('ichimliklar', 'svg:bottle', '{"uz":"Ichimliklar","ru":"Напитки","en":"Drinks"}'::jsonb, '[{"id":"gazli","name":{"uz":"Gazli","ru":"Газированные","en":"Sparkling"}},{"id":"gazsiz","name":{"uz":"Gazsiz","ru":"Негазированные","en":"Still"}},{"id":"spirtli","name":{"uz":"Spirtli","ru":"Алкогольные","en":"Alcoholic"}},{"id":"bankali","name":{"uz":"Bankali","ru":"В банке","en":"Canned"}},{"id":"shishali","name":{"uz":"Shishali","ru":"В бутылке","en":"Bottled"}}]'::jsonb, 0) on conflict (id) do nothing;
insert into public.categories (id, icon, name, subcategories, sort) values ('shirinliklar', 'svg:chocolate', '{"uz":"Shirinliklar","ru":"Сладости","en":"Sweets"}'::jsonb, '[{"id":"shokolad","name":{"uz":"Shokolad","ru":"Шоколад","en":"Chocolate"}},{"id":"pechenye","name":{"uz":"Pechenye","ru":"Печенье","en":"Cookies"}},{"id":"konfet","name":{"uz":"Konfet","ru":"Конфеты","en":"Candy"}}]'::jsonb, 1) on conflict (id) do nothing;
insert into public.categories (id, icon, name, subcategories, sort) values ('sut', 'svg:milk', '{"uz":"Sut mahsulotlari","ru":"Молочные продукты","en":"Dairy"}'::jsonb, '[{"id":"sut-ichimlik","name":{"uz":"Sut","ru":"Молоко","en":"Milk"}},{"id":"qatiq","name":{"uz":"Qatiq","ru":"Катык","en":"Yogurt"}},{"id":"pishloq","name":{"uz":"Pishloq","ru":"Сыр","en":"Cheese"}}]'::jsonb, 2) on conflict (id) do nothing;

insert into public.products (id, name, description, category, tags, price, old_price, volume, is_new, active, images, sort) values ('kola-banka', '{"uz":"Kola","ru":"","en":""}'::jsonb, '{"uz":"Klassik ta''mli gazli ichimlik. Sovuq holda iste''mol qilish tavsiya etiladi. Alyumin bankada.","ru":"","en":""}'::jsonb, 'ichimliklar', array['gazli', 'bankali']::text[], 7000, 8500, '0.33 L', false, true, '{}', 0) on conflict (id) do nothing;
insert into public.products (id, name, description, category, tags, price, old_price, volume, is_new, active, images, sort) values ('limonad-shisha', '{"uz":"Limonad","ru":"","en":""}'::jsonb, '{"uz":"Tabiiy limon sharbati qo''shilgan gazli limonad. Shisha idishda — ta''mi uzoq saqlanadi.","ru":"","en":""}'::jsonb, 'ichimliklar', array['gazli', 'shishali']::text[], 9000, null, '0.5 L', false, true, '{}', 1) on conflict (id) do nothing;
insert into public.products (id, name, description, category, tags, price, old_price, volume, is_new, active, images, sort) values ('mineral-suv', '{"uz":"Mineral suv (gazli)","ru":"","en":""}'::jsonb, '{"uz":"Tog'' bulog''idan olingan tabiiy mineral suv. Tarkibida foydali minerallar mavjud.","ru":"","en":""}'::jsonb, 'ichimliklar', array['gazli', 'shishali']::text[], 6000, null, '1 L', false, true, '{}', 2) on conflict (id) do nothing;
insert into public.products (id, name, description, category, tags, price, old_price, volume, is_new, active, images, sort) values ('toza-suv', '{"uz":"Toza ichimlik suvi","ru":"","en":""}'::jsonb, '{"uz":"Ko''p bosqichli filtrlangan gazsiz ichimlik suvi.","ru":"","en":""}'::jsonb, 'ichimliklar', array['gazsiz']::text[], 3000, null, '1.5 L', false, true, '{}', 3) on conflict (id) do nothing;
insert into public.products (id, name, description, category, tags, price, old_price, volume, is_new, active, images, sort) values ('olma-sharbat', '{"uz":"Olma sharbati","ru":"","en":""}'::jsonb, '{"uz":"100% tabiiy olma sharbati, shakar qo''shilmagan. Vitaminlarga boy.","ru":"","en":""}'::jsonb, 'ichimliklar', array['gazsiz', 'shishali']::text[], 15000, null, '1 L', true, true, '{}', 4) on conflict (id) do nothing;
insert into public.products (id, name, description, category, tags, price, old_price, volume, is_new, active, images, sort) values ('muzli-choy', '{"uz":"Muzli choy (limonli)","ru":"","en":""}'::jsonb, '{"uz":"Qora choy va limon ta''mli yengil, gazsiz ichimlik.","ru":"","en":""}'::jsonb, 'ichimliklar', array['gazsiz', 'bankali']::text[], 8000, null, '0.45 L', false, true, '{}', 5) on conflict (id) do nothing;
insert into public.products (id, name, description, category, tags, price, old_price, volume, is_new, active, images, sort) values ('pivo-banka', '{"uz":"Pivo (och rangli)","ru":"","en":""}'::jsonb, '{"uz":"Och rangli pivo, spirt miqdori 4.5%. Faqat 18 yoshdan katta shaxslarga sotiladi.","ru":"","en":""}'::jsonb, 'ichimliklar', array['spirtli', 'bankali']::text[], 14000, null, '0.5 L', false, true, '{}', 6) on conflict (id) do nothing;
insert into public.products (id, name, description, category, tags, price, old_price, volume, is_new, active, images, sort) values ('vino-shisha', '{"uz":"Qizil vino (quruq)","ru":"","en":""}'::jsonb, '{"uz":"Mahalliy uzumdan tayyorlangan quruq qizil vino, spirt miqdori 12%. Faqat 18 yoshdan katta shaxslarga sotiladi.","ru":"","en":""}'::jsonb, 'ichimliklar', array['spirtli', 'shishali']::text[], 85000, null, '0.75 L', false, true, '{}', 7) on conflict (id) do nothing;
insert into public.products (id, name, description, category, tags, price, old_price, volume, is_new, active, images, sort) values ('sutli-shokolad', '{"uz":"Sutli shokolad","ru":"","en":""}'::jsonb, '{"uz":"Yumshoq ta''mli sutli shokolad plitkasi.","ru":"","en":""}'::jsonb, 'shirinliklar', array['shokolad']::text[], 18000, 21000, '100 g', false, true, '{}', 8) on conflict (id) do nothing;
insert into public.products (id, name, description, category, tags, price, old_price, volume, is_new, active, images, sort) values ('achchiq-shokolad', '{"uz":"Achchiq shokolad 70%","ru":"","en":""}'::jsonb, '{"uz":"Tarkibida 70% kakao bo''lgan achchiq shokolad.","ru":"","en":""}'::jsonb, 'shirinliklar', array['shokolad']::text[], 22000, null, '90 g', true, true, '{}', 9) on conflict (id) do nothing;
insert into public.products (id, name, description, category, tags, price, old_price, volume, is_new, active, images, sort) values ('sariyog-pechenye', '{"uz":"Sariyog''li pechenye","ru":"","en":""}'::jsonb, '{"uz":"Choy bilan ajoyib mos keladigan mayin sariyog''li pechenye.","ru":"","en":""}'::jsonb, 'shirinliklar', array['pechenye']::text[], 12000, null, '250 g', false, true, '{}', 10) on conflict (id) do nothing;
insert into public.products (id, name, description, category, tags, price, old_price, volume, is_new, active, images, sort) values ('karamel-konfet', '{"uz":"Karamel konfet","ru":"","en":""}'::jsonb, '{"uz":"Turli mevali ta''mlardagi karamel konfetlar aralashmasi.","ru":"","en":""}'::jsonb, 'shirinliklar', array['konfet']::text[], 25000, null, '1 kg', false, true, '{}', 11) on conflict (id) do nothing;
insert into public.products (id, name, description, category, tags, price, old_price, volume, is_new, active, images, sort) values ('sut-1l', '{"uz":"Sut 3.2%","ru":"","en":""}'::jsonb, '{"uz":"Pasterizatsiyalangan sigir suti, yog''liligi 3.2%.","ru":"","en":""}'::jsonb, 'sut', array['sut-ichimlik']::text[], 11000, null, '1 L', false, true, '{}', 12) on conflict (id) do nothing;
insert into public.products (id, name, description, category, tags, price, old_price, volume, is_new, active, images, sort) values ('qatiq', '{"uz":"Qatiq","ru":"","en":""}'::jsonb, '{"uz":"An''anaviy usulda tayyorlangan tabiiy qatiq.","ru":"","en":""}'::jsonb, 'sut', array['qatiq']::text[], 9000, null, '0.5 L', false, true, '{}', 13) on conflict (id) do nothing;
insert into public.products (id, name, description, category, tags, price, old_price, volume, is_new, active, images, sort) values ('pishloq', '{"uz":"Qattiq pishloq","ru":"","en":""}'::jsonb, '{"uz":"Yetiltirilgan qattiq pishloq, yog''liligi 45%.","ru":"","en":""}'::jsonb, 'sut', array['pishloq']::text[], 45000, null, '300 g', false, true, '{}', 14) on conflict (id) do nothing;

insert into public.settings (key, value) values ('companyName', '"Katalog"'::jsonb) on conflict (key) do nothing;

-- =============================================================
--  Birinchi admin:  login: admin   parol: admin123
--  (Kirgandan keyin "Profil" bo'limida parolni albatta o'zgartiring!)
-- =============================================================
do $$
declare uid uuid := gen_random_uuid();
begin
  if not exists (select 1 from public.profiles where username = 'admin')
     and not exists (select 1 from auth.users where email = 'admin@katalog.local') then
    perform public._create_auth_user(uid, 'admin@katalog.local', 'admin123');
    insert into public.profiles (id, username, full_name, role) values (uid, 'admin', 'Bosh admin', 'admin');
  end if;
end $$;
