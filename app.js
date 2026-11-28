// Katalog ilovasi: kategoriyalar -> ichki kategoriyalar -> mahsulotlar -> mahsulot sahifasi.
// Sahifalar manzili (#...) orqali almashadi, shuning uchun telefondagi "orqaga" tugmasi ham ishlaydi.
//   #/c/<kategoriya>            — kategoriya, barcha mahsulotlar
//   #/c/<kategoriya>/<ichki>    — ichki kategoriya bo'yicha filtr
//   #/p/<mahsulot>              — mahsulot sahifasi

(function () {
  const { categories, products } = CATALOG;
  const app = document.getElementById("app");
  const nav = document.getElementById("categories");

  const catById = Object.fromEntries(categories.map((c) => [c.id, c]));
  const prodById = Object.fromEntries(products.map((p) => [p.id, p]));

  // ---------- yordamchi funksiyalar ----------
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch])
    );

  const formatPrice = (n) =>
    n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " so'm";

  function hue(str) {
    let h = 0;
    for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) % 360;
    return h;
  }

  // Rasm berilmagan mahsulot uchun chiroyli o'rinbosar rasm
  function placeholder(p) {
    const cat = catById[p.category];
    const h = hue(p.id);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="hsl(${h},70%,88%)"/>
        <stop offset="1" stop-color="hsl(${(h + 40) % 360},70%,75%)"/>
      </linearGradient></defs>
      <rect width="400" height="400" fill="url(#g)"/>
      <text x="200" y="230" font-size="150" text-anchor="middle">${cat ? cat.icon : "📦"}</text>
    </svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  const imageOf = (p) => (p.image ? p.image : placeholder(p));

  function subName(cat, tagId) {
    const s = cat && cat.subcategories.find((x) => x.id === tagId);
    return s ? s.name : tagId;
  }

  // ---------- tepa panel: kategoriyalar ----------
  function renderNav(activeCatId) {
    nav.innerHTML = categories
      .map(
        (c) => `<a class="cat-tab ${c.id === activeCatId ? "active" : ""}" href="#/c/${c.id}">
          <span>${c.icon}</span><span>${esc(c.name)}</span></a>`
      )
      .join("");
    const active = nav.querySelector(".active");
    if (active) active.scrollIntoView({ block: "nearest", inline: "center" });
  }

  // ---------- kategoriya sahifasi ----------
  function renderCategory(catId, subId) {
    const cat = catById[catId] || categories[0];
    renderNav(cat.id);

    const chips = [`<a class="chip ${!subId ? "active" : ""}" href="#/c/${cat.id}">Hammasi</a>`]
      .concat(
        cat.subcategories.map(
          (s) =>
            `<a class="chip ${s.id === subId ? "active" : ""}" href="#/c/${cat.id}/${s.id}">${esc(s.name)}</a>`
        )
      )
      .join("");

    const list = products.filter(
      (p) => p.category === cat.id && (!subId || (p.tags || []).includes(subId))
    );

    const cards = list
      .map(
        (p) => `<a class="card" href="#/p/${p.id}">
          <img src="${esc(imageOf(p))}" alt="${esc(p.name)}" loading="lazy">
          <div class="card-body">
            <p class="card-name">${esc(p.name)}</p>
            ${p.volume ? `<div class="card-volume">${esc(p.volume)}</div>` : ""}
            <div class="card-price">${formatPrice(p.price)}</div>
          </div>
        </a>`
      )
      .join("");

    app.innerHTML = `
      <div class="subcats">${chips}</div>
      <p class="section-title">${list.length} ta mahsulot</p>
      ${list.length ? `<div class="grid">${cards}</div>` : `<div class="empty">Bu bo'limda hozircha mahsulot yo'q</div>`}
    `;
  }

  // ---------- mahsulot sahifasi ----------
  function renderProduct(prodId) {
    const p = prodById[prodId];
    if (!p) return renderCategory(categories[0].id);
    const cat = catById[p.category];
    renderNav(p.category);

    const tags = (p.tags || [])
      .map((t) => `<span class="tag">${esc(subName(cat, t))}</span>`)
      .join("");

    app.innerHTML = `
      <article class="detail">
        <a class="back" href="#/c/${p.category}" id="back">← Orqaga</a>
        <img class="detail-image" src="${esc(imageOf(p))}" alt="${esc(p.name)}">
        <div class="detail-body">
          <h1 class="detail-name">${esc(p.name)}</h1>
          <div class="detail-meta">
            <span class="detail-price">${formatPrice(p.price)}</span>
            ${p.volume ? `<span class="detail-volume">${esc(p.volume)}</span>` : ""}
          </div>
          ${tags ? `<div class="detail-tags">${tags}</div>` : ""}
          <h2 class="detail-desc-title">Tavsif</h2>
          <p class="detail-desc">${esc(p.description)}</p>
        </div>
      </article>
    `;

    // Ro'yxatdan kirilgan bo'lsa, "Orqaga" aynan avvalgi filtrga qaytaradi
    document.getElementById("back").addEventListener("click", (e) => {
      if (cameFromList) {
        e.preventDefault();
        history.back();
      }
    });
  }

  // ---------- yo'naltirish ----------
  let cameFromList = false;
  let onList = false;
  function route() {
    const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
    try {
      if (parts[0] === "p" && parts[1]) {
        cameFromList = onList;
        onList = false;
        renderProduct(parts[1]);
      } else {
        onList = true;
        renderCategory(parts[0] === "c" ? parts[1] : categories[0].id, parts[0] === "c" ? parts[2] : null);
      }
    } catch (_) {
      renderCategory(categories[0].id);
    }
    window.scrollTo(0, 0);
  }

  window.addEventListener("hashchange", route);
  route();
})();
