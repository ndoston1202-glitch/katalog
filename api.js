// Supabase bilan ishlash qatlami. Ilovaning qolgan qismi faqat shu API orqali ishlaydi.
(function () {
  "use strict";
  const cfg = window.CONFIG || {};
  const configured =
    /^https:\/\/.+/.test(cfg.SUPABASE_URL || "") &&
    !/SIZNING/.test(cfg.SUPABASE_URL + cfg.SUPABASE_ANON_KEY);

  const demo = !configured && !!window.DEMO;
  const sb = configured && window.supabase
    ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY)
    : demo ? window.DEMO.client : null;

  const BUCKET = "product-images";
  const domain = cfg.EMAIL_DOMAIN || "katalog.local";
  const toEmail = (u) => `${String(u).trim().toLowerCase()}@${domain}`;

  const check = ({ data, error }) => {
    if (error) throw error;
    return data;
  };

  // Bazadagi qatorni ilovadagi ko'rinishga o'tkazish
  const fromRow = (r) => ({
    id: r.id,
    name: r.name || {},
    description: r.description || {},
    category: r.category,
    tags: r.tags || [],
    price: r.price == null ? null : Number(r.price),
    oldPrice: r.old_price == null ? null : Number(r.old_price),
    volume: r.volume || "",
    isNew: !!r.is_new,
    active: r.active !== false,
    images: r.images || [],
    spin: r.spin || [],
    model: r.model || "",
    sort: Number(r.sort) || 0,
  });
  const toRow = (p) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    category: p.category,
    tags: p.tags,
    price: p.price,
    old_price: p.oldPrice,
    volume: p.volume,
    is_new: p.isNew,
    active: p.active,
    images: p.images,
    spin: p.spin || [],
    model: p.model || "",
    sort: p.sort,
    updated_at: new Date().toISOString(),
  });

  window.API = {
    configured: !!sb,
    demo,

    imageUrl(path) {
      if (!path) return "";
      if (/^(https?:|data:|blob:)/.test(path)) return path;
      if (demo) return window.DEMO.file(path);
      return `${cfg.SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`;
    },

    // ---------- kirish ----------
    async session() {
      const { data } = await sb.auth.getSession();
      return data.session;
    },
    async login(username, password) {
      const data = check(await sb.auth.signInWithPassword({ email: toEmail(username), password }));
      return data.session;
    },
    async logout() {
      await sb.auth.signOut();
    },
    onSignedOut(cb) {
      sb.auth.onAuthStateChange((event) => {
        if (event === "SIGNED_OUT") cb();
      });
    },
    async changePassword(password) {
      check(await sb.auth.updateUser({ password }));
    },
    async profile(userId) {
      const { data, error } = await sb.from("profiles").select("*").eq("id", userId).maybeSingle();
      if (error) throw error;
      return data;
    },

    // ---------- katalog ----------
    async loadCatalog() {
      const [cats, prods, sets] = await Promise.all([
        sb.from("categories").select("*").order("sort", { ascending: true }),
        sb.from("products").select("*").order("sort", { ascending: true }),
        sb.from("settings").select("*"),
      ]);
      const settings = {};
      (check(sets) || []).forEach((s) => (settings[s.key] = s.value));
      return {
        settings,
        categories: (check(cats) || []).map((c) => ({
          id: c.id,
          icon: c.icon,
          name: c.name || {},
          subcategories: c.subcategories || [],
          sort: c.sort || 0,
        })),
        products: (check(prods) || []).map(fromRow),
      };
    },

    // ---------- admin: mahsulotlar ----------
    async saveProduct(p) {
      check(await sb.from("products").upsert(toRow(p)));
    },
    async deleteProduct(id) {
      check(await sb.from("products").delete().eq("id", id));
    },
    async uploadImage(path, blob) {
      return this.uploadFile(path, blob, "image/jpeg");
    },
    async uploadFile(path, blob, contentType) {
      check(await sb.storage.from(BUCKET).upload(path, blob, { contentType, upsert: true }));
      return path;
    },
    async removeImages(paths) {
      const own = (paths || []).filter((p) => p && !/^(https?:|data:|blob:)/.test(p));
      if (own.length) check(await sb.storage.from(BUCKET).remove(own));
    },

    // ---------- admin: kategoriyalar va sozlamalar ----------
    async saveCategories(categories, removedIds) {
      if (categories.length) {
        check(await sb.from("categories").upsert(
          categories.map((c, i) => ({
            id: c.id, icon: c.icon, name: c.name, subcategories: c.subcategories, sort: i,
          }))
        ));
      }
      if (removedIds && removedIds.length) {
        check(await sb.from("categories").delete().in("id", removedIds));
      }
    },
    async saveProductsTags(products) {
      if (products.length) check(await sb.from("products").upsert(products.map(toRow)));
    },
    async saveSetting(key, value) {
      check(await sb.from("settings").upsert({ key, value }));
    },

    // ---------- admin: foydalanuvchilar (bazadagi xavfsiz funksiyalar orqali) ----------
    async users(action, p) {
      p = p || {};
      if (action === "list") {
        const users = check(await sb.from("profiles").select("*").order("created_at", { ascending: true }));
        return { users };
      }
      if (action === "create") {
        check(await sb.rpc("admin_create_user", {
          p_username: p.username, p_password: p.password, p_full_name: p.full_name || "", p_role: p.role || "staff",
        }));
      } else if (action === "update") {
        if (p.password) check(await sb.rpc("admin_set_password", { p_id: p.id, p_password: p.password }));
        if (p.role) check(await sb.rpc("admin_set_role", { p_id: p.id, p_role: p.role }));
      } else if (action === "delete") {
        check(await sb.rpc("admin_delete_user", { p_id: p.id }));
      }
      return { ok: true };
    },
  };
})();
