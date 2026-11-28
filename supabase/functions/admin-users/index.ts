// Supabase Edge Function: admin-users
// Admin xodimlar hisobini yaratadi, ro'yxatini ko'radi, parolini/rolini o'zgartiradi va o'chiradi.
// Bu kod Supabase serverida ishlaydi, maxfiy "service role" kaliti brauzerga hech qachon chiqmaydi.

import { createClient } from "jsr:@supabase/supabase-js@2";

const EMAIL_DOMAIN = "katalog.local"; // login -> login@katalog.local (config.js bilan bir xil bo'lsin)

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });

const USERNAME_RE = /^[a-z0-9._-]{3,32}$/;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

  try {
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );

    // Chaqirayotgan foydalanuvchini tekshirish
    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    const { data: { user }, error: userErr } = await admin.auth.getUser(token);
    if (userErr || !user) return json({ error: "Avval tizimga kiring" }, 401);

    const { data: me } = await admin.from("profiles").select("role").eq("id", user.id).single();
    if (me?.role !== "admin") return json({ error: "Bu amal faqat admin uchun" }, 403);

    const body = await req.json().catch(() => ({}));

    switch (body.action) {
      case "list": {
        const { data, error } = await admin
          .from("profiles")
          .select("id, username, full_name, role, created_at")
          .order("created_at", { ascending: true });
        if (error) throw error;
        return json({ users: data });
      }

      case "create": {
        const username = String(body.username ?? "").trim().toLowerCase();
        const password = String(body.password ?? "");
        const role = body.role === "admin" ? "admin" : "staff";
        const fullName = String(body.full_name ?? "").trim();
        if (!USERNAME_RE.test(username)) {
          return json({ error: "Login 3-32 ta belgi bo'lsin: lotin harflari, raqam, . _ -" }, 400);
        }
        if (password.length < 6) return json({ error: "Parol kamida 6 ta belgi bo'lsin" }, 400);

        const { data, error } = await admin.auth.admin.createUser({
          email: `${username}@${EMAIL_DOMAIN}`,
          password,
          email_confirm: true,
          user_metadata: { username, full_name: fullName },
        });
        if (error) {
          const msg = /already/i.test(error.message) ? "Bu login band" : error.message;
          return json({ error: msg }, 400);
        }
        await admin.from("profiles").update({ role, full_name: fullName }).eq("id", data.user.id);
        return json({ ok: true });
      }

      case "update": {
        const id = String(body.id ?? "");
        if (!id) return json({ error: "id kerak" }, 400);
        if (body.password) {
          if (String(body.password).length < 6) return json({ error: "Parol kamida 6 ta belgi bo'lsin" }, 400);
          const { error } = await admin.auth.admin.updateUserById(id, { password: String(body.password) });
          if (error) throw error;
        }
        const patch: Record<string, string> = {};
        if (body.role === "admin" || body.role === "staff") {
          if (id === user.id && body.role !== "admin") {
            return json({ error: "O'zingizni adminlikdan chiqara olmaysiz" }, 400);
          }
          patch.role = body.role;
        }
        if (typeof body.full_name === "string") patch.full_name = body.full_name.trim();
        if (Object.keys(patch).length) {
          const { error } = await admin.from("profiles").update(patch).eq("id", id);
          if (error) throw error;
        }
        return json({ ok: true });
      }

      case "delete": {
        const id = String(body.id ?? "");
        if (!id) return json({ error: "id kerak" }, 400);
        if (id === user.id) return json({ error: "O'zingizni o'chira olmaysiz" }, 400);
        const { error } = await admin.auth.admin.deleteUser(id);
        if (error) throw error;
        return json({ ok: true });
      }

      default:
        return json({ error: "Noma'lum amal" }, 400);
    }
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : String(e) }, 500);
  }
});
