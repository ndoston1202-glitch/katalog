// Admin panel: mahsulotlar, kategoriyalar, foydalanuvchilar, sozlamalar.
// Manzillar: #/admin, #/admin/p/<id|new>, #/admin/cats, #/admin/users, #/admin/settings
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const app = document.getElementById("app");
  const { state, esc, toast } = window.K;
  const uz = (v) => (v && (v.uz || v.ru || v.en)) || "";
  const emo = (c) => (/^(svg|img):/.test(c.icon || "") ? "" : (c.icon || "") + " ");

  function slug(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[ʻʼ'`‘’]/g, "")
      .replace(/[^a-z0-9а-яё]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "item";
  }
  const rnd = () => Math.random().toString(36).slice(2, 6);

  function tabs(active) {
    const t = (id, href, label) => `<a class="admin-tab ${active === id ? "active" : ""}" href="${href}">${label}</a>`;
    return `<div class="admin-head">
      <h2 class="page-title">Admin panel</h2>
      <nav class="admin-tabs">
        ${t("products", "#/admin", "Mahsulotlar")}
        ${t("cats", "#/admin/cats", "Kategoriyalar")}
        ${t("users", "#/admin/users", "Foydalanuvchilar")}
        ${t("settings", "#/admin/settings", "Sozlamalar")}
      </nav>
    </div>`;
  }

  async function busy(btn, fn) {
    const old = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Saqlanmoqda...";
    try {
      await fn();
    } catch (err) {
      console.error(err);
      toast(err.message || String(err), true);
    } finally {
      btn.disabled = false;
      btn.textContent = old;
    }
  }

  // =============== MAHSULOTLAR RO'YXATI ===============
  let listQuery = "";
  let listCat = "";
  function renderProducts() {
    const cats = state.data.categories;
    const q = listQuery.toLowerCase();
    const items = state.data.products.filter((p) =>
      (!listCat || p.category === listCat) &&
      (!q || [p.name.uz, p.name.ru, p.name.en].some((s) => s && s.toLowerCase().includes(q)))
    );
    app.innerHTML = `
      <section class="panel">
        ${tabs("products")}
        <div class="admin-toolbar">
          <input type="search" id="aSearch" placeholder="Qidirish..." value="${esc(listQuery)}">
          <select id="aCat">
            <option value="">Barcha kategoriyalar</option>
            ${cats.map((c) => `<option value="${esc(c.id)}" ${c.id === listCat ? "selected" : ""}>${esc(emo(c) + uz(c.name))}</option>`).join("")}
          </select>
          <a class="btn" href="#/admin/p/new" id="newBtn">+ Yangi mahsulot</a>
        </div>
        ${!cats.length ? `<p class="hint">Avval "Kategoriyalar" bo'limida kamida bitta kategoriya yarating.</p>` : ""}
        <p class="section-title">${items.length} ta mahsulot</p>
        <div class="admin-list">
          ${items.map((p) => {
            const c = window.K.catById(p.category);
            return `<a class="admin-row" href="#/admin/p/${esc(p.id)}">
              <img src="${esc(window.K.imagesOf(p)[0])}" alt="" loading="lazy">
              <div class="grow">
                <div class="row-title">${esc(uz(p.name))} ${p.active ? "" : `<span class="badge-hidden">yashirin</span>`}</div>
                <div class="muted">${c ? esc(emo(c) + uz(c.name)) : "—"} · ${p.images.length} ta rasm</div>
              </div>
              <div class="row-price">${p.price != null ? esc(window.K.fmtPrice(p.price)) : ""}</div>
            </a>`;
          }).join("") || `<div class="empty">Mahsulot yo'q</div>`}
        </div>
      </section>`;
    const s = $("#aSearch");
    s.addEventListener("input", () => {
      listQuery = s.value.trim();
      const pos = s.selectionStart;
      renderProducts();
      const s2 = $("#aSearch");
      s2.focus();
      s2.setSelectionRange(pos, pos);
    });
    $("#aCat").addEventListener("change", (e) => { listCat = e.target.value; renderProducts(); });
    if (!cats.length) $("#newBtn").classList.add("disabled");
  }

  // =============== MAHSULOT FORMASI ===============
  // Rasm: { path } — saqlangan; { blob, preview } — hali yuklanmagan
  let form = null;

  async function resizeImage(file, MAX = 1400, type = "image/jpeg") {
    let bmp;
    try {
      bmp = await createImageBitmap(file);
    } catch (_) {
      const url = URL.createObjectURL(file);
      bmp = await new Promise((res, rej) => {
        const im = new Image();
        im.onload = () => res(im);
        im.onerror = () => rej(new Error("Rasmni o'qib bo'lmadi: " + file.name));
        im.src = url;
      });
    }
    const w0 = bmp.width, h0 = bmp.height;
    const k = Math.min(1, MAX / Math.max(w0, h0));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(w0 * k);
    canvas.height = Math.round(h0 * k);
    const ctx = canvas.getContext("2d");
    if (type === "image/jpeg") {
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return new Promise((res) => canvas.toBlob((b) => res(b), type, 0.85));
  }

  function renderProductForm(id) {
    const cats = state.data.categories;
    if (!cats.length) { location.hash = "#/admin/cats"; return; }
    const existing = id !== "new" ? window.K.prodById(id) : null;
    if (id !== "new" && !existing) { location.hash = "#/admin"; return; }

    if (!form || form.forId !== id) {
      const p = existing || {
        id: "", name: { uz: "", ru: "", en: "" }, description: { uz: "", ru: "", en: "" },
        category: listCat || cats[0].id, tags: [], price: null, oldPrice: null, volume: "",
        isNew: false, active: true, images: [], spin: [], model: "", sort: Date.now(),
      };
      form = {
        forId: id,
        p: JSON.parse(JSON.stringify(p)),
        images: p.images.map((path) => ({ path })),
        removed: [],
        spinNew: null,      // yangi 360° kadrlar (Blob[])
        spinPreview: null,
        modelNew: null,     // yangi 3D fayl (File)
      };
    }
    const p = form.p;
    const cat = window.K.catById(p.category) || cats[0];
    const L = (field, lang, label, multiline) => {
      const v = esc((p[field] && p[field][lang]) || "");
      const name = `${field}.${lang}`;
      return multiline
        ? `<label>${label}<textarea name="${name}" rows="4">${v}</textarea></label>`
        : `<label>${label}<input name="${name}" value="${v}" ${lang === "uz" && field === "name" ? "required" : ""}></label>`;
    };

    app.innerHTML = `
      <section class="panel narrow">
        <div class="detail-top"><a class="back" href="#/admin">← Mahsulotlar</a></div>
        <h2 class="page-title">${existing ? "Mahsulotni tahrirlash" : "Yangi mahsulot"}</h2>
        <form class="form" id="pForm">
          <fieldset>
            <legend>Rasmlar</legend>
            <div class="img-list" id="imgList"></div>
            <label class="btn-ghost file-btn">+ Rasm qo'shish
              <input type="file" id="imgInput" accept="image/*" multiple hidden>
            </label>
            <p class="hint">Birinchi rasm asosiy rasm bo'ladi. Rasmlar avtomatik kichraytiriladi.</p>
          </fieldset>

          <fieldset>
            <legend>360° va 3D ko'rinish (ixtiyoriy)</legend>
            <div class="file-row">
              <label class="btn-ghost file-btn">360° kadrlar tanlash
                <input type="file" id="spinInput" accept="image/*" multiple hidden>
              </label>
              <span id="spinInfo"></span>
            </div>
            <p class="hint">Mahsulotni aylantirib, har 10–15° da bittadan (24–36 ta) rasmga oling. Barcha rasmlarni birga tanlang — fayl nomi bo'yicha tartiblanadi.</p>
            <div class="file-row">
              <label class="btn-ghost file-btn">3D model (.glb) tanlash
                <input type="file" id="modelInput" accept=".glb,model/gltf-binary" hidden>
              </label>
              <span id="modelInfo"></span>
            </div>
            <p class="hint">3D modelni telefonda Polycam, KIRI Engine yoki Luma kabi ilova bilan skanerlab, GLB formatida eksport qiling (50 MB gacha).</p>
          </fieldset>

          <fieldset>
            <legend>Nomi</legend>
            ${L("name", "uz", "O'zbekcha *")}
            ${L("name", "ru", "Ruscha")}
            ${L("name", "en", "Inglizcha")}
          </fieldset>

          <fieldset>
            <legend>Kategoriya</legend>
            <label>Kategoriya
              <select name="category" id="catSel">
                ${cats.map((c) => `<option value="${esc(c.id)}" ${c.id === cat.id ? "selected" : ""}>${esc(emo(c) + uz(c.name))}</option>`).join("")}
              </select>
            </label>
            <div class="checks">
              ${cat.subcategories.map((s) => `<label class="check"><input type="checkbox" name="tag" value="${esc(s.id)}" ${p.tags.includes(s.id) ? "checked" : ""}> ${esc(uz(s.name))}</label>`).join("") || `<span class="hint">Bu kategoriyada ichki kategoriya yo'q</span>`}
            </div>
          </fieldset>

          <fieldset>
            <legend>Narx va hajm</legend>
            <div class="two">
              <label>Narxi (so'm)<input name="price" type="number" min="0" step="any" inputmode="numeric" value="${p.price ?? ""}"></label>
              <label>Eski narxi (chegirma uchun)<input name="oldPrice" type="number" min="0" step="any" inputmode="numeric" value="${p.oldPrice ?? ""}"></label>
            </div>
            <label>Hajmi / og'irligi<input name="volume" placeholder="masalan: 0.5 L, 250 g" value="${esc(p.volume)}"></label>
            <label class="check"><input type="checkbox" name="isNew" ${p.isNew ? "checked" : ""}> "Yangi" belgisini ko'rsatish</label>
            <label class="check"><input type="checkbox" name="active" ${p.active ? "checked" : ""}> Katalogda ko'rsatish</label>
          </fieldset>

          <fieldset>
            <legend>Tavsif</legend>
            ${L("description", "uz", "O'zbekcha", true)}
            ${L("description", "ru", "Ruscha", true)}
            ${L("description", "en", "Inglizcha", true)}
          </fieldset>

          <div class="form-actions">
            <button class="btn" type="submit" id="saveBtn">Saqlash</button>
            ${existing ? `<button class="btn danger-outline" type="button" id="delBtn">O'chirish</button>` : ""}
          </div>
        </form>
      </section>`;

    renderImages();
    renderExtras();

    const f = $("#pForm");
    // Kiritilgan qiymatlarni form.p ga yozib borish (qayta chizilganda yo'qolmasin)
    const collect = () => {
      const fd = new FormData(f);
      ["uz", "ru", "en"].forEach((l) => {
        p.name[l] = (fd.get(`name.${l}`) || "").trim();
        p.description[l] = (fd.get(`description.${l}`) || "").trim();
      });
      p.category = fd.get("category");
      p.tags = fd.getAll("tag");
      const num = (k) => { const v = String(fd.get(k) || "").trim(); return v === "" ? null : Number(v); };
      p.price = num("price");
      p.oldPrice = num("oldPrice");
      p.volume = (fd.get("volume") || "").trim();
      p.isNew = fd.get("isNew") === "on";
      p.active = fd.get("active") === "on";
    };
    f.addEventListener("input", collect);
    $("#catSel").addEventListener("change", () => {
      collect();
      p.tags = [];
      renderProductForm(id);
    });

    $("#imgInput").addEventListener("change", async (e) => {
      const files = [...e.target.files];
      e.target.value = "";
      for (const file of files) {
        try {
          const blob = await resizeImage(file);
          form.images.push({ blob, preview: URL.createObjectURL(blob) });
        } catch (err) {
          toast(err.message, true);
        }
      }
      renderImages();
    });

    $("#spinInput").addEventListener("change", async (e) => {
      const files = [...e.target.files].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
      e.target.value = "";
      if (files.length < 2) return toast("360° uchun kamida 2 ta (yaxshisi 24–36 ta) rasm tanlang", true);
      $("#spinInfo").textContent = "Tayyorlanmoqda...";
      try {
        const blobs = [];
        for (const file of files) blobs.push(await resizeImage(file, 1000));
        form.spinNew = blobs;
        form.spinPreview = URL.createObjectURL(blobs[0]);
      } catch (err) {
        toast(err.message, true);
      }
      renderExtras();
    });
    $("#modelInput").addEventListener("change", (e) => {
      const file = e.target.files[0];
      e.target.value = "";
      if (!file) return;
      if (!/\.glb$/i.test(file.name)) return toast("Faqat .glb formatdagi fayl", true);
      if (file.size > 50 * 1024 * 1024) return toast("Fayl 50 MB dan katta", true);
      form.modelNew = file;
      renderExtras();
    });

    f.addEventListener("submit", (e) => {
      e.preventDefault();
      collect();
      if (!p.name.uz) return toast("O'zbekcha nomini kiriting", true);
      busy($("#saveBtn"), async () => {
        if (!p.id) {
          let base = slug(p.name.uz);
          p.id = window.K.prodById(base) ? `${base}-${rnd()}` : base;
        }
        // 1) yangi rasmlarni yuklash
        const paths = [];
        for (let i = 0; i < form.images.length; i++) {
          const im = form.images[i];
          if (im.path) { paths.push(im.path); continue; }
          const path = `${p.id}/${Date.now()}-${i}-${rnd()}.jpg`;
          await API.uploadImage(path, im.blob);
          im.path = path;
          paths.push(path);
        }
        p.images = paths;
        // 360° kadrlar
        if (form.spinNew) {
          const ts = Date.now();
          const spin = [];
          for (let i = 0; i < form.spinNew.length; i++) {
            spin.push(await API.uploadImage(`${p.id}/spin/${ts}-${String(i).padStart(3, "0")}.jpg`, form.spinNew[i]));
          }
          form.removed.push(...(p.spin || []));
          p.spin = spin;
        }
        // 3D model
        if (form.modelNew) {
          const path = await API.uploadFile(`${p.id}/model-${Date.now()}.glb`, form.modelNew, "model/gltf-binary");
          if (p.model) form.removed.push(p.model);
          p.model = path;
        }
        // 2) mahsulotni saqlash
        await API.saveProduct(p);
        // 3) olib tashlangan rasmlarni o'chirish
        try { await API.removeImages(form.removed); } catch (_) { /* muhim emas */ }
        form = null;
        await window.K.reloadData();
        toast("Saqlandi ✓");
        location.hash = "#/admin";
      });
    });

    const del = $("#delBtn");
    if (del) del.addEventListener("click", () => {
      if (!confirm(`"${uz(p.name)}" mahsulotini o'chirasizmi? Bu amalni qaytarib bo'lmaydi.`)) return;
      busy(del, async () => {
        await API.deleteProduct(p.id);
        try {
          await API.removeImages(existing.images.concat(existing.spin || [], existing.model ? [existing.model] : [], form.removed));
        } catch (_) { /* ignore */ }
        form = null;
        await window.K.reloadData();
        toast("O'chirildi");
        location.hash = "#/admin";
      });
    });
  }

  function renderExtras() {
    const p = form.p;
    const si = $("#spinInfo");
    if (si) {
      const n = form.spinNew ? form.spinNew.length : (p.spin || []).length;
      si.innerHTML = n
        ? `<img src="${esc(form.spinPreview || API.imageUrl(p.spin[0]))}" alt="" class="thumb-sm"> ${n} ta kadr${form.spinNew ? " (yangi)" : ""}
           <button type="button" class="btn-ghost sm danger" id="spinClear">O'chirish</button>`
        : `<span class="muted">Yo'q</span>`;
      const c = $("#spinClear");
      if (c) c.addEventListener("click", () => {
        if (form.spinNew) { form.spinNew = null; form.spinPreview = null; }
        else { form.removed.push(...p.spin); p.spin = []; }
        renderExtras();
      });
    }
    const mi = $("#modelInfo");
    if (mi) {
      const name = form.modelNew ? `${form.modelNew.name} (${(form.modelNew.size / 1048576).toFixed(1)} MB, yangi)` : p.model ? p.model.split("/").pop() : "";
      mi.innerHTML = name
        ? `🧊 ${esc(name)} <button type="button" class="btn-ghost sm danger" id="modelClear">O'chirish</button>`
        : `<span class="muted">Yo'q</span>`;
      const c = $("#modelClear");
      if (c) c.addEventListener("click", () => {
        if (form.modelNew) form.modelNew = null;
        else { form.removed.push(p.model); p.model = ""; }
        renderExtras();
      });
    }
  }

  function renderImages() {
    const box = $("#imgList");
    if (!box) return;
    box.innerHTML = form.images.map((im, i) => `
      <div class="img-item">
        <img src="${esc(im.preview || API.imageUrl(im.path))}" alt="">
        ${i === 0 ? `<span class="img-main">Asosiy</span>` : ""}
        <div class="img-actions">
          <button type="button" data-act="left" data-i="${i}" ${i === 0 ? "disabled" : ""} aria-label="Chapga">‹</button>
          <button type="button" data-act="del" data-i="${i}" aria-label="O'chirish">✕</button>
          <button type="button" data-act="right" data-i="${i}" ${i === form.images.length - 1 ? "disabled" : ""} aria-label="O'ngga">›</button>
        </div>
      </div>`).join("") || `<div class="hint">Hozircha rasm yo'q</div>`;
    box.querySelectorAll("button[data-act]").forEach((b) =>
      b.addEventListener("click", () => {
        const i = Number(b.dataset.i);
        const arr = form.images;
        if (b.dataset.act === "del") {
          const [im] = arr.splice(i, 1);
          if (im.path) form.removed.push(im.path);
        } else {
          const j = b.dataset.act === "left" ? i - 1 : i + 1;
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        renderImages();
      })
    );
  }

  // =============== KATEGORIYALAR ===============
  let catDraft = null;
  function renderCats() {
    if (!catDraft) {
      catDraft = { list: JSON.parse(JSON.stringify(state.data.categories)), removed: [], removedTags: [] };
    }
    const list = catDraft.list;
    const nameInputs = (path, name) => ["uz", "ru", "en"].map((l) =>
      `<input data-path="${path}.${l}" value="${esc((name && name[l]) || "")}" placeholder="${l.toUpperCase()}${l === "uz" ? " *" : ""}">`).join("");

    app.innerHTML = `
      <section class="panel">
        ${tabs("cats")}
        <p class="hint">Har bir nom uchun o'zbekcha (majburiy), ruscha va inglizcha variant yozing. O'zgarishlar "Saqlash" bosilgandan keyin kuchga kiradi.</p>
        <div class="cat-editor">
          ${list.map((c, ci) => `
            <div class="cat-box">
              <div class="cat-head">
                <button type="button" class="icon-pick" data-act="icon" data-ci="${ci}" aria-label="Ikonkani tanlash">${window.iconHtml(c.icon, API.imageUrl)}</button>
                <div class="names">${nameInputs(`${ci}.name`, c.name)}</div>
                <div class="cat-btns">
                  <button type="button" class="btn-ghost sm" data-act="up" data-ci="${ci}" ${ci === 0 ? "disabled" : ""}>↑</button>
                  <button type="button" class="btn-ghost sm" data-act="down" data-ci="${ci}" ${ci === list.length - 1 ? "disabled" : ""}>↓</button>
                  <button type="button" class="btn-ghost sm danger" data-act="delcat" data-ci="${ci}">O'chirish</button>
                </div>
              </div>
              <div class="sub-list">
                <div class="muted small">Ichki kategoriyalar:</div>
                ${c.subcategories.map((s, si) => `
                  <div class="sub-row">
                    <div class="names">${nameInputs(`${ci}.sub.${si}`, s.name)}</div>
                    <button type="button" class="btn-ghost sm danger" data-act="delsub" data-ci="${ci}" data-si="${si}" aria-label="O'chirish">✕</button>
                  </div>`).join("")}
                <button type="button" class="btn-ghost sm" data-act="addsub" data-ci="${ci}">+ Ichki kategoriya</button>
              </div>
            </div>`).join("")}
        </div>
        <div class="form-actions">
          <button type="button" class="btn-ghost" id="addCat">+ Yangi kategoriya</button>
          <button type="button" class="btn" id="saveCats">Saqlash</button>
          <button type="button" class="btn-ghost" id="cancelCats">Bekor qilish</button>
        </div>
      </section>`;

    app.querySelectorAll("input[data-path]").forEach((inp) =>
      inp.addEventListener("input", () => {
        const [ci, kind, a, b] = inp.dataset.path.split(".");
        const c = list[Number(ci)];
        if (kind === "icon") c.icon = inp.value;
        else if (kind === "name") c.name[a] = inp.value;
        else if (kind === "sub") c.subcategories[Number(a)].name[b] = inp.value;
      })
    );
    app.querySelectorAll("button[data-act]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const ci = Number(btn.dataset.ci);
        const c = list[ci];
        const act = btn.dataset.act;
        if (act === "icon") return openIconPicker(c);
        if (act === "up" || act === "down") {
          const j = act === "up" ? ci - 1 : ci + 1;
          [list[ci], list[j]] = [list[j], list[ci]];
        } else if (act === "delcat") {
          const used = state.data.products.filter((p) => p.category === c.id).length;
          if (used) return toast(`Bu kategoriyada ${used} ta mahsulot bor. Avval ularni boshqa kategoriyaga o'tkazing yoki o'chiring.`, true);
          if (!confirm(`"${uz(c.name) || "Nomsiz"}" kategoriyasini o'chirasizmi?`)) return;
          list.splice(ci, 1);
          if (!c._new) catDraft.removed.push(c.id);
        } else if (act === "addsub") {
          c.subcategories.push({ id: "", name: { uz: "", ru: "", en: "" }, _new: true });
        } else if (act === "delsub") {
          const si = Number(btn.dataset.si);
          const s = c.subcategories[si];
          const used = state.data.products.filter((p) => p.category === c.id && p.tags.includes(s.id)).length;
          if (used && !confirm(`"${uz(s.name)}" ${used} ta mahsulotda belgilangan. O'chirilsa, bu mahsulotlardan ham olib tashlanadi. Davom etasizmi?`)) return;
          c.subcategories.splice(si, 1);
          if (s.id) catDraft.removedTags.push({ cat: c.id, tag: s.id });
        }
        renderCats();
      })
    );
    $("#addCat").addEventListener("click", () => {
      list.push({ id: "", icon: "svg:box", name: { uz: "", ru: "", en: "" }, subcategories: [], _new: true });
      renderCats();
    });
    $("#cancelCats").addEventListener("click", () => { catDraft = null; renderCats(); });
    $("#saveCats").addEventListener("click", (e) => {
      // tekshirish va id berish
      const ids = new Set(list.filter((c) => c.id).map((c) => c.id));
      for (const c of list) {
        if (!c.name.uz.trim()) return toast("Har bir kategoriyaning o'zbekcha nomini yozing", true);
        if (!c.id) {
          let id = slug(c.name.uz);
          while (ids.has(id)) id = `${slug(c.name.uz)}-${rnd()}`;
          c.id = id;
          ids.add(id);
        }
        const sids = new Set(c.subcategories.filter((s) => s.id).map((s) => s.id));
        for (const s of c.subcategories) {
          if (!s.name.uz.trim()) return toast(`"${c.name.uz}" ichidagi har bir ichki kategoriyaning o'zbekcha nomini yozing`, true);
          if (!s.id) {
            let id = slug(s.name.uz);
            while (sids.has(id)) id = `${slug(s.name.uz)}-${rnd()}`;
            s.id = id;
            sids.add(id);
          }
        }
      }
      busy(e.target, async () => {
        const clean = list.map((c) => ({
          id: c.id, icon: String(c.icon || "").trim() || "svg:box",
          name: c.name,
          subcategories: c.subcategories.map((s) => ({ id: s.id, name: s.name })),
        }));
        await API.saveCategories(clean, catDraft.removed);
        // o'chirilgan ichki kategoriyalarni mahsulotlardan olib tashlash
        if (catDraft.removedTags.length) {
          const changed = state.data.products
            .filter((p) => catDraft.removedTags.some((r) => r.cat === p.category && p.tags.includes(r.tag)))
            .map((p) => Object.assign({}, p, {
              tags: p.tags.filter((t) => !catDraft.removedTags.some((r) => r.cat === p.category && r.tag === t)),
            }));
          await API.saveProductsTags(changed);
        }
        catDraft = null;
        await window.K.reloadData();
        toast("Kategoriyalar saqlandi ✓");
        renderCats();
      });
    });
  }

  function openIconPicker(c) {
    const bg = document.createElement("div");
    bg.className = "modal-bg";
    bg.innerHTML = `
      <div class="modal" role="dialog" aria-label="Ikonka tanlash">
        <h3>Ikonka tanlang</h3>
        <div class="icon-grid">
          ${Object.entries(window.ICONS).map(([k, v]) => `
            <button type="button" data-icon="svg:${k}" class="${c.icon === "svg:" + k ? "on" : ""}">
              ${window.iconHtml("svg:" + k, API.imageUrl)}<span>${esc(v.label)}</span>
            </button>`).join("")}
        </div>
        <div class="modal-actions">
          <label class="btn-ghost file-btn">📷 O'z rasmingizni yuklash
            <input type="file" accept="image/*" id="iconFile" hidden>
          </label>
          <button type="button" class="btn-ghost" id="iconEmoji">Emoji yozish</button>
          <button type="button" class="btn-ghost" id="iconClose">Yopish</button>
        </div>
      </div>`;
    document.body.appendChild(bg);
    const close = () => { bg.remove(); renderCats(); };
    bg.addEventListener("click", (e) => { if (e.target === bg) close(); });
    bg.querySelector("#iconClose").addEventListener("click", close);
    bg.querySelectorAll("[data-icon]").forEach((b) =>
      b.addEventListener("click", () => { c.icon = b.dataset.icon; close(); }));
    bg.querySelector("#iconEmoji").addEventListener("click", () => {
      const v = prompt("Emoji kiriting (masalan 🥤):", /^(svg|img):/.test(c.icon) ? "" : c.icon);
      if (v && v.trim()) { c.icon = v.trim().slice(0, 4); close(); }
    });
    bg.querySelector("#iconFile").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const label = e.target.parentElement;
      label.firstChild.textContent = "Yuklanmoqda... ";
      try {
        const blob = await resizeImage(file, 256, "image/png");
        const path = await API.uploadFile(`categories/${Date.now()}-${rnd()}.png`, blob, "image/png");
        c.icon = "img:" + path;
        close();
      } catch (err) {
        toast(err.message || String(err), true);
        label.firstChild.textContent = "📷 O'z rasmingizni yuklash ";
      }
    });
  }

  // =============== FOYDALANUVCHILAR ===============
  async function renderUsers() {
    app.innerHTML = `
      <section class="panel">
        ${tabs("users")}
        <form class="form user-form" id="uForm">
          <h3>Yangi foydalanuvchi</h3>
          <div class="two">
            <label>Login *<input name="username" required autocapitalize="none" spellcheck="false" pattern="[a-zA-Z0-9._\\-]{3,32}" title="3-32 ta belgi: lotin harflari, raqam, . _ -"></label>
            <label>Ism-familiya<input name="full_name"></label>
          </div>
          <div class="two">
            <label>Parol *<input name="password" type="text" required minlength="6" autocomplete="off"></label>
            <label>Roli
              <select name="role"><option value="staff">Xodim (faqat ko'radi)</option><option value="admin">Admin (tahrirlaydi)</option></select>
            </label>
          </div>
          <button class="btn" type="submit" id="uBtn">Yaratish</button>
          <p class="hint">Login va parolni xodimga o'zingiz bering. U kirgandan keyin "Profil" bo'limida parolini o'zgartira oladi.</p>
        </form>
        <h3 class="list-title">Foydalanuvchilar</h3>
        <div class="admin-list" id="uList"><div class="empty">Yuklanmoqda...</div></div>
      </section>`;

    $("#uForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      busy($("#uBtn"), async () => {
        await API.users("create", {
          username: String(fd.get("username")).trim().toLowerCase(),
          full_name: String(fd.get("full_name") || "").trim(),
          password: String(fd.get("password")),
          role: fd.get("role"),
        });
        toast(`"${fd.get("username")}" yaratildi ✓`);
        e.target.reset();
        await loadUsers();
      });
    });
    await loadUsers();
  }

  async function loadUsers() {
    const box = $("#uList");
    if (!box) return;
    let users;
    try {
      users = (await API.users("list")).users || [];
    } catch (err) {
      box.innerHTML = `<div class="empty">Ro'yxatni olib bo'lmadi: ${esc(err.message)}<br><small>"admin-users" funksiyasi o'rnatilganini tekshiring (SETUP.md).</small></div>`;
      return;
    }
    const meId = state.profile.id;
    box.innerHTML = users.map((u) => `
      <div class="admin-row static">
        <div class="avatar sm">${esc((u.full_name || u.username).slice(0, 1).toUpperCase())}</div>
        <div class="grow">
          <div class="row-title">${esc(u.full_name || u.username)} ${u.id === meId ? `<span class="muted">(siz)</span>` : ""}</div>
          <div class="muted">@${esc(u.username)} · ${u.role === "admin" ? "Admin" : "Xodim"}</div>
        </div>
        <div class="row-btns">
          <button type="button" class="btn-ghost sm" data-act="pw" data-id="${esc(u.id)}" data-name="${esc(u.username)}">Parol</button>
          ${u.id !== meId ? `
            <button type="button" class="btn-ghost sm" data-act="role" data-id="${esc(u.id)}" data-role="${u.role}">${u.role === "admin" ? "Xodim qilish" : "Admin qilish"}</button>
            <button type="button" class="btn-ghost sm danger" data-act="del" data-id="${esc(u.id)}" data-name="${esc(u.username)}">O'chirish</button>` : ""}
        </div>
      </div>`).join("") || `<div class="empty">Foydalanuvchi yo'q</div>`;

    box.querySelectorAll("button[data-act]").forEach((b) =>
      b.addEventListener("click", () => {
        const id = b.dataset.id;
        if (b.dataset.act === "pw") {
          const pw = prompt(`"${b.dataset.name}" uchun yangi parol (kamida 6 ta belgi):`);
          if (pw == null) return;
          if (pw.length < 6) return toast("Parol kamida 6 ta belgi bo'lsin", true);
          busy(b, async () => { await API.users("update", { id, password: pw }); toast("Parol o'zgartirildi ✓"); });
        } else if (b.dataset.act === "role") {
          const role = b.dataset.role === "admin" ? "staff" : "admin";
          busy(b, async () => { await API.users("update", { id, role }); toast("Rol o'zgartirildi ✓"); await loadUsers(); });
        } else if (b.dataset.act === "del") {
          if (!confirm(`"${b.dataset.name}" foydalanuvchisini o'chirasizmi? U endi tizimga kira olmaydi.`)) return;
          busy(b, async () => { await API.users("delete", { id }); toast("O'chirildi"); await loadUsers(); });
        }
      })
    );
  }

  // =============== SOZLAMALAR ===============
  function renderSettings() {
    const name = state.data.settings.companyName || "Katalog";
    app.innerHTML = `
      <section class="panel narrow">
        ${tabs("settings")}
        <form class="form" id="sForm">
          <label>Tashkilot / katalog nomi (tepada ko'rinadi)<input name="companyName" value="${esc(name)}" required></label>
          <button class="btn" type="submit" id="sBtn">Saqlash</button>
        </form>
      </section>`;
    $("#sForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const v = new FormData(e.target).get("companyName").trim();
      busy($("#sBtn"), async () => {
        await API.saveSetting("companyName", v);
        await window.K.reloadData();
        window.K.renderHeader();
        toast("Saqlandi ✓");
      });
    });
  }

  window.KAdmin = {
    render(parts) {
      const [section, id] = parts;
      if (section !== "p") form = null;
      if (section !== "cats") catDraft = null;
      if (section === "p" && id) return renderProductForm(id);
      if (section === "cats") return renderCats();
      if (section === "users") return renderUsers();
      if (section === "settings") return renderSettings();
      return renderProducts();
    },
  };
})();
