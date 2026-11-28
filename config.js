// =============================================================
//  SOZLAMALAR — Supabase loyihangiz ma'lumotlarini shu yerga yozing.
//  Supabase → Project Settings → API (yoki "API Keys"):
//    SUPABASE_URL      — "Project URL"
//    SUPABASE_ANON_KEY — "anon public" yoki "publishable" kalit
//  Bu ikkalasi maxfiy emas, ularni bu yerga yozish xavfsiz.
//  ("service_role" / "secret" kalitni HECH QACHON bu yerga yozmang!)
// =============================================================
window.CONFIG = {
  SUPABASE_URL: "https://SIZNING-LOYIHA.supabase.co",
  SUPABASE_ANON_KEY: "SIZNING-ANON-KALITINGIZ",
  // Login "ali" bo'lsa, Supabase'da "ali@katalog.local" sifatida saqlanadi.
  EMAIL_DOMAIN: "katalog.local",
};
