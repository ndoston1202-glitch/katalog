// Katalog ilovasi: kirish, kategoriyalar, qidiruv, filtr, sevimlilar, mahsulot sahifasi.
// Manzillar:
//   #/c/<kategoriya>[/<ichki>]  — kategoriya
//   #/p/<mahsulot>              — mahsulot sahifasi
//   #/fav                       — sevimlilar
//   #/me                        — profil
//   #/admin...                  — admin panel (admin.js)
(function () {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const app = $("#app");

  // ---------- localStorage (xatoga chidamli) ----------
  const LS = {
    get(k, d) {
      try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (_) { return d; }
    },
    set(k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* ignore */ }
    },
  };

  const state = {
    session: null,
    profile: null,
    data: { settings: {}, categories: [], products: [] },
    lang: LS.get("lang", "uz"),
    theme: LS.get("theme", "auto"),
    favs: new Set(LS.get("favs", [])),
    query: "",
    sort: "default",
    minPrice: "",
    maxPrice: "",
    onlyNew: false,
    onlyDiscount: false,
    filterOpen: false,
  };
  if (!I18N[state.lang]) state.lang = "uz";

  // ---------- yordamchilar ----------
  const T = () => I18N[state.lang];
  const tr = (v) =>
    v == null ? "" : typeof v === "string" ? v : v[state.lang] || v.uz || v.ru || v.en || "";
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch])
    );
  const fmtNum = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const fmtPrice = (n) => (n == null || n === "" ? "" : `${fmtNum(n)} ${T().currency}`);
  const isAdmin = () => !!(state.profile && state.profile.role === "admin");

  const catById = (id) => state.data.categories.find((c) => c.id === id);
  const prodById = (id) => state.data.products.find((p) => p.id === id);
  const visibleProducts = () => state.data.products.filter((p) => p.active || isAdmin());

  function hue(str) {
    let h = 0;
    for (const ch of String(str)) h = (h * 31 + ch.charCodeAt(0)) % 360;
    return h;
  }
  function placeholder(p) {
    const cat = catById(p.category);
    const h = hue(p.id);
    const inner = window.iconSvgInner(cat ? cat.icon : "svg:box");
    const art = inner
      ? `<g transform="translate(110 110) scale(3.75)">${inner}</g>`
      : `<text x="200" y="235" font-size="150" text-anchor="middle">${esc(cat ? cat.icon : "📦")}</text>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h},55%,92%)"/><stop offset="1" stop-color="hsl(${(h + 40) % 360},55%,80%)"/></linearGradient></defs><rect width="400" height="400" fill="url(#g)"/>${art}</svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  const imagesOf = (p) => (p.images && p.images.length ? p.images.map(API.imageUrl) : [placeholder(p)]);
  const discount = (p) =>
    p.oldPrice && p.price && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;

  let toastTimer;
  function toast(msg, isError) {
    const el = $("#toast");
    el.textContent = msg;
    el.className = "toast show" + (isError ? " error" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.className = "toast"), 3200);
  }

  // ---------- tema ----------
  function applyTheme() {
    if (state.theme === "auto") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", state.theme);
  }
  function currentDark() {
    if (state.theme !== "auto") return state.theme === "dark";
    return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches;
  }

  // ---------- tepa panel ----------
  function renderHeader() {
    const name = (state.data.settings && state.data.settings.companyName) || "Katalog";
    $("#brand").textContent = name;
    document.title = name;
    document.documentElement.lang = state.lang;
    $("#langSel").value = state.lang;
    $("#search").placeholder = T().search;
    $("#themeBtn").title = T().theme;
    $("#favLink").title = T().favorites;
    $("#meLink").title = T().profile;
    $("#adminLink").hidden = !isAdmin();
    updateFavCount();
  }
  function updateFavCount() {
    const ids = [...state.favs].filter((id) => prodById(id));
    const b = $("#favCount");
    b.hidden = !ids.length;
    b.textContent = ids.length;
  }
  function renderNav(activeCatId) {
    const nav = $("#categories");
    if (!state.data.categories.length) { nav.innerHTML = ""; return; }
    nav.innerHTML = state.data.categories
      .map((c) => `<a class="cat-tab ${c.id === activeCatId ? "active" : ""}" href="#/c/${esc(c.id)}">
          ${window.iconHtml(c.icon, API.imageUrl)}<span>${esc(tr(c.name))}</span></a>`)
      .join("");
    const active = nav.querySelector(".active");
    if (active && active.scrollIntoView) active.scrollIntoView({ block: "nearest", inline: "center" });
  }
  function setChrome(mode) {
    // mode: "catalog" | "plain"
    $("#searchWrap").hidden = mode !== "catalog";
    $("#categories").hidden = mode !== "catalog";
  }

  function bindHeader() {
    $("#langSel").addEventListener("change", (e) => {
      state.lang = e.target.value;
      LS.set("lang", state.lang);
      renderHeader();
      route(false);
    });
    $("#themeBtn").addEventListener("click", () => {
      state.theme = currentDark() ? "light" : "dark";
      LS.set("theme", state.theme);
      applyTheme();
    });
    $("#search").addEventListener("input", (e) => {
      state.query = e.target.value.trim();
      route(false);
    });
    $("#categories").addEventListener("click", (e) => {
      const a = e.target.closest("a");
      if (!a) return;
      clearSearch();
      if (a.getAttribute("href") === location.hash) { e.preventDefault(); route(true); }
    });
    $("#brand").addEventListener("click", clearSearch);

    // Sevimlilar tugmasi (ro'yxatda ham, mahsulot sahifasida ham)
    app.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-fav]");
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      toggleFav(btn.getAttribute("data-fav"));
    });
  }
  function clearSearch() {
    state.query = "";
    $("#search").value = "";
  }

  function toggleFav(id) {
    if (state.favs.has(id)) state.favs.delete(id);
    else state.favs.add(id);
    LS.set("favs", [...state.favs]);
    updateFavCount();
    if (location.hash === "#/fav") return route(false);
    document.querySelectorAll(`[data-fav="${CSS.escape(id)}"]`).forEach((b) => {
      const on = state.favs.has(id);
      b.classList.toggle("on", on);
      b.setAttribute("aria-label", on ? T().removeFav : T().addFav);
      const label = b.querySelector(".fav-label");
      if (label) label.textContent = on ? T().removeFav : T().addFav;
    });
  }
  const heart = `<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.1 0 3.6 1.2 5.2 3 1.6-1.8 3.1-3 5.2-3 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z"/></svg>`;

  // ---------- ro'yxat ----------
  function applyFilters(list) {
    const min = parseFloat(state.minPrice);
    const max = parseFloat(state.maxPrice);
    let out = list.filter((p) =>
      (isNaN(min) || (p.price != null && p.price >= min)) &&
      (isNaN(max) || (p.price != null && p.price <= max)) &&
      (!state.onlyNew || p.isNew) &&
      (!state.onlyDiscount || discount(p) > 0)
    );
    const name = (p) => tr(p.name).toLowerCase();
    if (state.sort === "priceAsc") out = out.slice().sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    if (state.sort === "priceDesc") out = out.slice().sort((a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity));
    if (state.sort === "name") out = out.slice().sort((a, b) => name(a).localeCompare(name(b)));
    return out;
  }
  const filtersActive = () =>
    state.minPrice !== "" || state.maxPrice !== "" || state.onlyNew || state.onlyDiscount;

  function card(p) {
    const d = discount(p);
    const fav = state.favs.has(p.id);
    const badges = [
      d ? `<span class="badge-sale">−${d}%</span>` : "",
      p.isNew ? `<span class="badge-new">${esc(T().isNew)}</span>` : "",
      p.model ? `<span class="badge-3d">3D</span>` : p.spin && p.spin.length > 1 ? `<span class="badge-3d">360°</span>` : "",
      !p.active ? `<span class="badge-hidden">yashirin</span>` : "",
    ].join("");
    return `<a class="card ${p.active ? "" : "inactive"}" href="#/p/${esc(p.id)}">
      <div class="card-img">
        <img src="${esc(imagesOf(p)[0])}" alt="${esc(tr(p.name))}" loading="lazy">
        <div class="badges">${badges}</div>
        <button class="fav-btn ${fav ? "on" : ""}" data-fav="${esc(p.id)}" type="button" aria-label="${esc(fav ? T().removeFav : T().addFav)}">${heart}</button>
      </div>
      <div class="card-body">
        <p class="card-name">${esc(tr(p.name))}</p>
        ${p.volume ? `<div class="card-volume">${esc(p.volume)}</div>` : ""}
        <div class="price-row">
          ${p.price != null ? `<span class="price">${fmtPrice(p.price)}</span>` : ""}
          ${d ? `<s class="old-price">${fmtPrice(p.oldPrice)}</s>` : ""}
        </div>
      </div>
    </a>`;
  }

  function toolbar() {
    const t = T();
    const opt = (v, label) => `<option value="${v}" ${state.sort === v ? "selected" : ""}>${esc(label)}</option>`;
    return `<div class="toolbar">
      <select id="sortSel" aria-label="Saralash">
        ${opt("default", t.sortDefault)}${opt("priceAsc", t.sortPriceAsc)}${opt("priceDesc", t.sortPriceDesc)}${opt("name", t.sortName)}
      </select>
      <button type="button" class="btn-ghost ${filtersActive() ? "active" : ""}" id="filterBtn">${esc(t.filter)}${filtersActive() ? " •" : ""}</button>
    </div>
    <div class="filter-panel" id="filterPanel" ${state.filterOpen ? "" : "hidden"}>
      <label>${esc(t.priceFrom)}<input type="number" inputmode="numeric" min="0" id="minPrice" value="${esc(state.minPrice)}"></label>
      <label>${esc(t.priceTo)}<input type="number" inputmode="numeric" min="0" id="maxPrice" value="${esc(state.maxPrice)}"></label>
      <label class="check"><input type="checkbox" id="onlyNew" ${state.onlyNew ? "checked" : ""}> ${esc(t.onlyNew)}</label>
      <label class="check"><input type="checkbox" id="onlyDiscount" ${state.onlyDiscount ? "checked" : ""}> ${esc(t.onlyDiscount)}</label>
      <button type="button" class="btn-ghost" id="resetFilters">${esc(t.reset)}</button>
    </div>`;
  }
  function bindToolbar() {
    const rerender = () => route(false);
    $("#sortSel").addEventListener("change", (e) => { state.sort = e.target.value; rerender(); });
    $("#filterBtn").addEventListener("click", () => {
      state.filterOpen = !state.filterOpen;
      $("#filterPanel").hidden = !state.filterOpen;
    });
    const num = (id, key) => $(id).addEventListener("change", (e) => { state[key] = e.target.value; rerender(); });
    num("#minPrice", "minPrice");
    num("#maxPrice", "maxPrice");
    $("#onlyNew").addEventListener("change", (e) => { state.onlyNew = e.target.checked; rerender(); });
    $("#onlyDiscount").addEventListener("change", (e) => { state.onlyDiscount = e.target.checked; rerender(); });
    $("#resetFilters").addEventListener("click", () => {
      Object.assign(state, { minPrice: "", maxPrice: "", onlyNew: false, onlyDiscount: false, sort: "default" });
      rerender();
    });
  }

  function renderList({ head = "", items, emptyText }) {
    const list = applyFilters(items);
    app.innerHTML = `
      ${head}
      ${toolbar()}
      <p class="section-title">${esc(T().count(list.length))}</p>
      ${list.length ? `<div class="grid">${list.map(card).join("")}</div>`
                    : `<div class="empty">${esc(emptyText || T().empty)}</div>`}`;
    bindToolbar();
  }

  function renderCategory(catId, subId) {
    setChrome("catalog");
    const cats = state.data.categories;
    if (!cats.length) {
      renderNav(null);
      app.innerHTML = `<div class="empty">${esc(T().noCategories)}</div>`;
      return;
    }
    const cat = catById(catId) || cats[0];
    renderNav(cat.id);
    const chips = [`<a class="chip ${!subId ? "active" : ""}" href="#/c/${esc(cat.id)}">${esc(T().all)}</a>`]
      .concat(cat.subcategories.map((s) =>
        `<a class="chip ${s.id === subId ? "active" : ""}" href="#/c/${esc(cat.id)}/${esc(s.id)}">${esc(tr(s.name))}</a>`))
      .join("");
    renderList({
      head: `<div class="subcats">${chips}</div>`,
      items: visibleProducts().filter((p) => p.category === cat.id && (!subId || p.tags.includes(subId))),
    });
  }

  function renderSearch() {
    setChrome("catalog");
    renderNav(null);
    const q = state.query.toLowerCase();
    const items = visibleProducts().filter((p) =>
      [p.name.uz, p.name.ru, p.name.en, tr(p.description), p.volume]
        .some((s) => s && String(s).toLowerCase().includes(q))
    );
    renderList({ head: `<h2 class="page-title">${esc(T().results(state.query))}</h2>`, items });
  }

  function renderFavs() {
    setChrome("catalog");
    renderNav(null);
    renderList({
      head: `<h2 class="page-title">${esc(T().favorites)}</h2>`,
      items: visibleProducts().filter((p) => state.favs.has(p.id)),
      emptyText: T().favEmpty,
    });
  }

  // ---------- mahsulot sahifasi ----------
  function renderProduct(id) {
    const p = prodById(id);
    if (!p || (!p.active && !isAdmin())) return renderCategory(null);
    setChrome("plain");
    const cat = catById(p.category);
    renderNav(p.category);
    const imgs = imagesOf(p);
    const d = discount(p);
    const fav = state.favs.has(p.id);
    const views = ["photos"];
    if (p.spin && p.spin.length > 1) views.push("spin");
    if (p.model) views.push("model");
    const viewLabel = { photos: T().viewPhotos, spin: T().view360, model: T().view3d };
    let view = views.includes(productView) ? productView : "photos";
    const tags = p.tags
      .map((t) => {
        const s = cat && cat.subcategories.find((x) => x.id === t);
        return s ? `<a class="tag" href="#/c/${esc(cat.id)}/${esc(s.id)}">${esc(tr(s.name))}</a>` : "";
      })
      .join("");

    app.innerHTML = `
      <article class="detail">
        <div class="detail-top">
          <a class="back" href="#/c/${esc(p.category)}" id="back">← ${esc(T().back)}</a>
          ${isAdmin() ? `<a class="back" href="#/admin/p/${esc(p.id)}">✎ Tahrirlash</a>` : ""}
        </div>
        ${views.length > 1 ? `<div class="view-tabs">${views.map((v) =>
          `<button type="button" class="chip ${v === view ? "active" : ""}" data-view="${v}">${esc(viewLabel[v])}</button>`).join("")}</div>` : ""}
        <div class="gallery-wrap" id="viewer"></div>
        <div class="detail-body">
          <h1 class="detail-name">${esc(tr(p.name))}</h1>
          <div class="price-row big">
            ${p.price != null ? `<span class="price">${fmtPrice(p.price)}</span>` : ""}
            ${d ? `<s class="old-price">${fmtPrice(p.oldPrice)}</s>` : ""}
            ${p.volume ? `<span class="volume">${esc(p.volume)}</span>` : ""}
          </div>
          ${tags ? `<div class="detail-tags">${tags}</div>` : ""}
          <button class="fav-wide ${fav ? "on" : ""}" data-fav="${esc(p.id)}" type="button">${heart}<span class="fav-label">${esc(fav ? T().removeFav : T().addFav)}</span></button>
          ${tr(p.description) ? `<h2 class="detail-desc-title">${esc(T().description)}</h2>
          <p class="detail-desc">${esc(tr(p.description)).replace(/\n/g, "<br>")}</p>` : ""}
        </div>
      </article>`;

    $("#back").addEventListener("click", (e) => {
      if (cameFromList) { e.preventDefault(); history.back(); }
    });
    const badgesHtml = `<div class="badges big">
        ${d ? `<span class="badge-sale">−${d}%</span>` : ""}
        ${p.isNew ? `<span class="badge-new">${esc(T().isNew)}</span>` : ""}
      </div>`;
    const showView = (v) => {
      view = v;
      productView = v;
      app.querySelectorAll("[data-view]").forEach((b) => b.classList.toggle("active", b.dataset.view === v));
      const box = $("#viewer");
      if (v === "spin") return mountSpin(box, p.spin.map(API.imageUrl));
      if (v === "model") return mountModel(box, API.imageUrl(p.model), imgs[0], tr(p.name));
      box.innerHTML = `
        <div class="gallery" id="gallery">
          ${imgs.map((src, i) => `<img src="${esc(src)}" alt="${esc(tr(p.name))} ${i + 1}">`).join("")}
        </div>
        ${badgesHtml}
        ${imgs.length > 1 ? `<div class="dots" id="dots">${imgs.map((_, i) => `<span class="${i ? "" : "on"}"></span>`).join("")}</div>` : ""}`;
      const g = $("#gallery");
      const dots = $("#dots");
      if (dots) {
        g.addEventListener("scroll", () => {
          const i = Math.round(g.scrollLeft / g.clientWidth);
          dots.querySelectorAll("span").forEach((s, k) => s.classList.toggle("on", k === i));
        }, { passive: true });
      }
    };
    app.querySelectorAll("[data-view]").forEach((b) => b.addEventListener("click", () => showView(b.dataset.view)));
    showView(view);
  }
  let productView = "photos";

  // ---------- 360° aylantirish ----------
  function mountSpin(box, frames) {
    box.innerHTML = `<div class="spin" id="spin"><img id="spinImg" src="${esc(frames[0])}" alt="" draggable="false"><span class="spin-hint">${esc(T().spinHint)}</span></div>`;
    frames.forEach((src) => { const im = new Image(); im.src = src; }); // oldindan yuklash
    const el = $("#spin");
    const img = $("#spinImg");
    let idx = 0, startX = 0, startIdx = 0, dragging = false;
    const step = () => Math.max(4, el.clientWidth / frames.length / 1.2); // necha pikselda bitta kadr
    const set = (i) => { idx = ((i % frames.length) + frames.length) % frames.length; img.src = frames[idx]; };
    el.addEventListener("pointerdown", (e) => {
      dragging = true; startX = e.clientX; startIdx = idx;
      el.setPointerCapture(e.pointerId);
      const hint = el.querySelector(".spin-hint");
      if (hint) hint.remove();
    });
    el.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      set(startIdx - Math.round((e.clientX - startX) / step()));
    });
    const stop = () => { dragging = false; };
    el.addEventListener("pointerup", stop);
    el.addEventListener("pointercancel", stop);
  }

  // ---------- 3D model (model-viewer) ----------
  let modelViewerLoading = null;
  function loadModelViewer() {
    if (window.customElements && customElements.get("model-viewer")) return Promise.resolve();
    if (!modelViewerLoading) {
      modelViewerLoading = new Promise((res, rej) => {
        const s = document.createElement("script");
        s.type = "module";
        s.src = "https://cdn.jsdelivr.net/npm/@google/model-viewer@3.5.0/dist/model-viewer.min.js";
        s.onload = res;
        s.onerror = () => { modelViewerLoading = null; rej(new Error("3D")); };
        document.head.appendChild(s);
      });
    }
    return modelViewerLoading;
  }
  function mountModel(box, src, poster, alt) {
    box.innerHTML = `<div class="viewer3d"><div class="empty">${esc(T().modelLoading)}</div></div>`;
    loadModelViewer().then(() => {
      if (!box.isConnected) return;
      box.innerHTML = `<div class="viewer3d">
        <model-viewer src="${esc(src)}" poster="${esc(poster)}" alt="${esc(alt)}"
          camera-controls touch-action="pan-y" auto-rotate auto-rotate-delay="1500"
          shadow-intensity="1" exposure="1" ar ar-modes="webxr scene-viewer quick-look"
          interaction-prompt="auto"></model-viewer>
        <span class="viewer-hint">${esc(T().modelHint)}</span>
      </div>`;
    }).catch(() => {
      box.innerHTML = `<div class="viewer3d"><div class="empty">${esc(T().loadError)}</div></div>`;
    });
  }

  // ---------- profil ----------
  function renderMe() {
    setChrome("plain");
    renderNav(null);
    const t = T();
    const p = state.profile;
    app.innerHTML = `
      <section class="panel narrow">
        <h2 class="page-title">${esc(t.profile)}</h2>
        <div class="me-card">
          <div class="avatar">${esc((p.full_name || p.username || "?").slice(0, 1).toUpperCase())}</div>
          <div>
            <div class="me-name">${esc(p.full_name || p.username)}</div>
            <div class="muted">@${esc(p.username)} · ${esc(p.role === "admin" ? t.roleAdmin : t.roleStaff)}</div>
          </div>
        </div>
        <form id="pwForm" class="form">
          <h3>${esc(t.changePassword)}</h3>
          <label>${esc(t.newPassword)}<input type="password" id="pw1" autocomplete="new-password" required></label>
          <label>${esc(t.repeatPassword)}<input type="password" id="pw2" autocomplete="new-password" required></label>
          <button class="btn" type="submit">${esc(t.save)}</button>
        </form>
        <button class="btn danger-outline" id="logoutBtn" type="button">${esc(t.logout)}</button>
      </section>`;
    $("#pwForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const a = $("#pw1").value, b = $("#pw2").value;
      if (a.length < 6) return toast(t.passwordShort, true);
      if (a !== b) return toast(t.passwordsDiffer, true);
      try {
        await API.changePassword(a);
        e.target.reset();
        toast(t.passwordChanged);
      } catch (err) {
        toast(err.message, true);
      }
    });
    $("#logoutBtn").addEventListener("click", async () => {
      await API.logout();
      showLogin();
    });
  }

  // ---------- kirish oynasi ----------
  function showLogin(errorText) {
    $("#topbar").hidden = true;
    $("#offlineBar").hidden = true;
    state.session = null;
    state.profile = null;
    const t = T();
    const langs = ["uz", "ru", "en"]
      .map((l) => `<button type="button" class="chip ${l === state.lang ? "active" : ""}" data-lang="${l}">${l.toUpperCase()}</button>`)
      .join("");
    app.innerHTML = `
      <section class="login">
        <form class="login-card" id="loginForm">
          <img class="login-logo" src="icons/icon-192.png" alt="">
          <h1>${esc(t.loginTitle)}</h1>
          <div class="login-langs">${langs}</div>
          <label>${esc(t.username)}<input id="lgUser" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>
          <label>${esc(t.password)}<input id="lgPass" type="password" autocomplete="current-password" required></label>
          <p class="form-error" id="lgErr">${esc(errorText || "")}</p>
          <button class="btn" type="submit" id="lgBtn">${esc(t.signIn)}</button>
          ${API.demo ? `<p class="hint demo-note">DEMO rejim — ma'lumotlar faqat shu qurilmada saqlanadi.<br>Admin: <b>admin</b> / <b>admin123</b> · Xodim: <b>ali</b> / <b>ali123</b></p>` : ""}
        </form>
      </section>`;
    app.querySelectorAll("[data-lang]").forEach((b) =>
      b.addEventListener("click", () => {
        state.lang = b.dataset.lang;
        LS.set("lang", state.lang);
        showLogin(errorText);
      })
    );
    if (!API.configured) {
      $("#lgErr").textContent = t.notConfigured;
      $("#lgBtn").disabled = true;
      return;
    }
    $("#loginForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = $("#lgBtn");
      btn.disabled = true;
      $("#lgErr").textContent = "";
      try {
        const session = await API.login($("#lgUser").value, $("#lgPass").value);
        if (/^#\/(me|admin)/.test(location.hash)) history.replaceState(null, "", "#/");
        await afterLogin(session);
      } catch (err) {
        const bad = /invalid|credentials/i.test(err.message || "");
        $("#lgErr").textContent = bad ? t.wrongCreds : err.message || t.wrongCreds;
        btn.disabled = false;
      }
    });
  }

  // ---------- ma'lumotlarni yuklash ----------
  async function reloadData() {
    try {
      state.data = await API.loadCatalog();
      LS.set("catalogCache", state.data);
      $("#offlineBar").hidden = true;
    } catch (err) {
      const cached = LS.get("catalogCache", null);
      if (!cached) throw err;
      state.data = cached;
      const bar = $("#offlineBar");
      bar.textContent = T().offline;
      bar.hidden = false;
    }
  }

  async function afterLogin(session) {
    state.session = session;
    app.innerHTML = `<div class="empty">${esc(T().loading)}</div>`;
    let profile = null;
    try {
      profile = await API.profile(session.user.id);
      LS.set("profileCache", profile);
    } catch (_) {
      profile = LS.get("profileCache", null); // internet yo'q bo'lsa
    }
    if (!profile) {
      await API.logout();
      return showLogin(T().noProfile);
    }
    state.profile = profile;
    try {
      await reloadData();
    } catch (_) {
      app.innerHTML = `<div class="empty">${esc(T().loadError)}</div>`;
      return;
    }
    $("#topbar").hidden = false;
    renderHeader();
    route(true);
  }

  // ---------- yo'naltirish ----------
  let cameFromList = false;
  let onList = false;
  function route(scrollTop) {
    if (!state.session) return;
    const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
    renderHeader();
    try {
      if (parts[0] === "admin") {
        onList = false;
        setChrome("plain");
        renderNav(null);
        if (!isAdmin()) { location.hash = "#/"; return; }
        window.KAdmin.render(parts.slice(1));
      } else if (parts[0] === "p" && parts[1]) {
        cameFromList = onList;
        onList = false;
        renderProduct(parts[1]);
      } else if (parts[0] === "me") {
        onList = false;
        renderMe();
      } else {
        onList = true;
        if (state.query) renderSearch();
        else if (parts[0] === "fav") renderFavs();
        else renderCategory(parts[0] === "c" ? parts[1] : null, parts[0] === "c" ? parts[2] : null);
      }
    } catch (err) {
      console.error(err);
      app.innerHTML = `<div class="empty">${esc(err.message)}</div>`;
    }
    if (scrollTop) window.scrollTo(0, 0);
  }

  // admin.js uchun umumiy funksiyalar
  window.K = { state, T, tr, esc, fmtPrice, toast, placeholder, imagesOf, reloadData, renderHeader, route, catById, prodById };

  // ---------- ishga tushirish ----------
  async function boot() {
    applyTheme();
    bindHeader();
    window.addEventListener("hashchange", () => route(true));
    if ("serviceWorker" in navigator && location.protocol === "https:" && !window.Capacitor) {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }
    if (!API.configured) return showLogin();
    API.onSignedOut(() => { if (state.session) showLogin(); });
    let session = null;
    try { session = await API.session(); } catch (_) { /* ignore */ }
    if (session) await afterLogin(session);
    else showLogin();
  }
  boot();
})();
