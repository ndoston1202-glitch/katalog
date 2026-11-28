# Katalogni ishga tushirish — oddiy yo'riqnoma

Sayt va APK tayyor. Hozir ular **demo rejimda** ishlaydi: ma'lumotlar faqat o'sha qurilmada saqlanadi.
Haqiqiy ishlatish uchun bepul **Supabase** hisobi kerak. U yerda mahsulotlar, rasmlar va loginlar saqlanadi.

Sizdan faqat **3 ta qadam** talab qilinadi, taxminan 10 daqiqa.

---

### 1-qadam. Supabase'da loyiha oching

1. **https://supabase.com** saytini oching va **Start your project** tugmasini bosing.
2. **Continue with GitHub** tugmasini bosing (GitHub hisobingiz bor, boshqa ro'yxatdan o'tish shart emas).
3. **New project** tugmasini bosing:
   - **Name:** `katalog`
   - **Database Password:** istalgan kuchli parol (uni yozib qo'ying)
   - **Region:** `Central EU (Frankfurt)`
   - **Create new project** tugmasini bosing va 1–2 daqiqa kuting.

### 2-qadam. Bitta faylni ishga tushiring

1. Chap menyudan **SQL Editor** ni oching (`>_` belgisi).
2. Shu faylni oching va **hammasini nusxalang:**
   https://github.com/ndoston1202-glitch/katalog/blob/main/supabase/setup.sql
   (fayl sahifasining o'ng tepasidagi 📋 **Copy raw file** tugmasi)
3. Nusxani SQL Editor'ga qo'ying va pastdagi yashil **Run** tugmasini bosing.
4. `Success` yozuvi chiqsa, tayyor.

### 3-qadam. Ikkita qiymatni menga yuboring

1. Chap pastdagi ⚙️ **Project Settings → API** (yoki **Data API**) bo'limini oching.
2. Quyidagi ikkitasini nusxalab, menga chatda yuboring:
   - **Project URL**, masalan `https://abcdxyz.supabase.co`
   - **anon public** kalit (`eyJ...` bilan boshlanadi) yoki **publishable** kalit (`sb_publishable_...`)

   Bu ikkalasi maxfiy emas, ularni yuborish xavfsiz.
   ⚠️ **service_role** yoki **secret** kalitni hech kimga yubormang.

Qolganini men qilaman: dasturni ulayman, sayt va APK yangilanadi.

---

## Keyin

- **Kirish:** login `admin`, parol `admin123`. Kirgandan keyin darhol 👤 **Profil** bo'limida parolni almashtiring.
- **Xodim qo'shish:** ⚙️ **Admin panel → Foydalanuvchilar** bo'limida login va parol yarating hamda xodimga bering.
- **Mahsulot qo'shish:** ⚙️ **Admin panel → Mahsulotlar → + Yangi mahsulot**. Namuna mahsulotlarni o'chirib, o'zingiznikini qo'shing.

## Havolalar

- **Kompyuter uchun:** https://ndoston1202-glitch.github.io/katalog/
- **Telefon uchun APK:** https://github.com/ndoston1202-glitch/katalog/releases/latest → `Katalog.apk`
  (o'rnatishda "Noma'lum manbalardan o'rnatish"ga ruxsat bering)

## 3D va 360° rasmlar

- **360°:** mahsulotni aylantirib, har 10–15° da bittadan rasmga oling (24–36 ta). Admin panelda "360° kadrlar tanlash" orqali hammasini birga yuklang.
- **3D:** telefonda **Polycam** yoki **KIRI Engine** ilovasi bilan mahsulotni skanerlang va **GLB** formatida saqlang. Faylni "3D model (.glb) tanlash" orqali yuklang.
