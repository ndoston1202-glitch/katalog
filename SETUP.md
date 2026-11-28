# Katalogni ishga tushirish — yo'riqnoma

Dastur sozlanmaguncha **demo rejimda** ishlaydi: ma'lumotlar faqat o'sha qurilmada saqlanadi.
Demo loginlar: admin uchun `admin` / `admin123`, xodim uchun `ali` / `ali123`.

Haqiqiy ishlatish uchun quyidagi bosqichlarni **bir marta** bajaring (taxminan 15 daqiqa).

---

## 1. Saytni internetga chiqarish (GitHub Pages)

1. https://github.com/ndoston1202-glitch/katalog/settings/pages sahifasini oching.
2. **Source** bo'limida: `Deploy from a branch`.
3. **Branch** bo'limida: `main` va `/ (root)` ni tanlab, **Save** tugmasini bosing.
4. 1-2 daqiqadan so'ng sayt shu manzilda ochiladi:
   **https://ndoston1202-glitch.github.io/katalog/**

## 2. Supabase loyihasini ochish (bepul)

1. https://supabase.com saytiga kiring, **Start your project** tugmasini bosing va Google yoki GitHub bilan ro'yxatdan o'ting.
2. **New project** ni bosing. Nomi `katalog`, Database Password kuchli bo'lsin (uni saqlab qo'ying), Region `Frankfurt` (yoki sizga eng yaqini).
3. Loyiha tayyor bo'lishini kuting (1–2 daqiqa).

## 3. Bazani tayyorlash

1. Chap menyudan **SQL Editor → New query** ni oching.
2. [`supabase/schema.sql`](supabase/schema.sql) faylining butun matnini nusxalab qo'ying va **Run** tugmasini bosing.
3. (Ixtiyoriy) Namuna mahsulotlar kerak bo'lsa, xuddi shunday [`supabase/seed.sql`](supabase/seed.sql) faylini ham ishga tushiring.

## 4. Begonalar ro'yxatdan o'tmasligi uchun (MUHIM)

**Authentication → Sign In / Providers** bo'limida **Allow new users to sign up** ni **o'chiring**.
Shunda hisobni faqat admin panel orqali yaratish mumkin bo'ladi.

## 5. Birinchi admin hisobi

1. **Authentication → Users → Add user → Create new user** ni bosing.
   - Email: `admin@katalog.local` (`admin` o'rniga o'zingiz xohlagan loginni yozishingiz mumkin)
   - Password: kuchli parol
   - **Auto Confirm User** belgilansin
2. **SQL Editor** ga quyidagini yozib, **Run** ni bosing:
   ```sql
   update public.profiles set role = 'admin', full_name = 'Bosh admin' where username = 'admin';
   ```

## 6. Foydalanuvchilarni boshqarish funksiyasi (Edge Function)

1. **Edge Functions → Deploy a new function → Via Editor** ni oching.
2. Funksiya nomi: **`admin-users`** (aynan shunday yozing).
3. [`supabase/functions/admin-users/index.ts`](supabase/functions/admin-users/index.ts) faylining butun matnini qo'yib, **Deploy** tugmasini bosing.

## 7. Dasturni Supabase'ga ulash

1. **Project Settings → API** (yoki **API Keys**) bo'limini oching.
2. Ikkita qiymatni nusxalang:
   - **Project URL**, masalan `https://abcd1234.supabase.co`
   - **anon public** (yoki **publishable**) kalit
3. Ularni GitHub'dagi [`config.js`](config.js) fayliga yozing. Buning uchun fayl sahifasida ✏️ tugmasini bosing, tahrirlang va **Commit changes** ni bosing.
   Yoki ikkalasini menga yuboring, men o'zim yozib qo'yaman. Bu kalitlar maxfiy emas.
   ⚠️ `service_role` yoki `secret` kalitni hech qayerga yozmang va hech kimga yubormang.

Shundan so'ng saytga `admin` login va parolingiz bilan kiring. **⚙ Admin panel → Foydalanuvchilar** bo'limida xodimlarga hisob yarating.

---

## Android ilova (APK)

`main` branchdagi har bir o'zgarishdan keyin GitHub APK'ni avtomatik yig'adi (5–8 daqiqa).

- Yuklab olish: **https://github.com/ndoston1202-glitch/katalog/releases/latest** → `Katalog.apk`
- Telefonda o'rnatishda "Noma'lum manbalardan o'rnatish"ga ruxsat bering.
- `config.js` o'zgarganda yangi APK avtomatik yig'iladi. Uni telefonlarga qayta o'rnatish kerak bo'ladi.
  Mahsulotlar esa bazadan olinadi, ular o'zgarganda APK'ni qayta o'rnatish shart emas.

## Kompyuterda

Brauzerda saytni oching: **https://ndoston1202-glitch.github.io/katalog/**
Chrome yoki Edge'da manzil qatoridagi "O'rnatish" belgisini bossangiz, sayt kompyuterga alohida ilova sifatida o'rnatiladi.

## 3D va 360° rasmlar

- **360°:** mahsulotni aylanadigan stolga qo'yib, har 10–15° da bittadan rasmga oling (jami 24–36 ta). Admin panelda "360° kadrlar tanlash" orqali hammasini birga yuklang.
- **3D model:** telefonda **Polycam**, **KIRI Engine** yoki **Luma AI** ilovasi bilan mahsulotni skanerlang va **GLB** formatida eksport qiling (50 MB gacha). Uni "3D model (.glb) tanlash" orqali yuklang.
