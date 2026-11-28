-- =============================================================
--  KATALOG — Supabase bazasi
--  Supabase → SQL Editor → New query → shu faylni to'liq qo'yib "Run" bosing.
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

-- Yangi foydalanuvchi yaratilganda profil avtomatik qo'shiladi
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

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
