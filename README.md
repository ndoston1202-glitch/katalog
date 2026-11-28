# Katalog

Yetkazib beruvchi tashkilot uchun mahsulotlar katalogi: veb-sayt va Android ilova (APK).

- Kirish login va parol bilan. **Admin** mahsulot, kategoriya va xodimlarni boshqaradi, **xodimlar** katalogni faqat ko'radi.
- Kategoriyalar, ichki kategoriyalar, qidiruv, saralash, narx bo'yicha filtr, sevimlilar.
- Bir nechta rasm, **360° aylantirish**, **3D model** (aylantirish va kattalashtirish).
- Chegirma va "Yangi" belgilari, 3 til (o'zbek, rus, ingliz), tungi rejim.
- PWA: kompyuter yoki telefonga o'rnatiladi, internetsiz oxirgi ma'lumotni ko'rsatadi.

**Sozlash:** [SETUP.md](SETUP.md)

## Tuzilishi
| Fayl | Vazifasi |
|---|---|
| `index.html`, `style.css` | sahifa va ko'rinish |
| `app.js` | katalog, kirish, profil |
| `admin.js` | admin panel |
| `api.js` | Supabase bilan ishlash |
| `config.js` | Supabase manzili va kaliti |
| `demo.js` | sozlanmagan holatdagi demo rejim |
| `i18n.js`, `icons.js` | tarjimalar, kategoriya ikonkalari |
| `supabase/` | baza sxemasi, namuna ma'lumotlar, `admin-users` funksiyasi |
| `.github/workflows/android.yml` | APK'ni avtomatik yig'ish |
