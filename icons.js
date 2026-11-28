// Kategoriyalar uchun tayyor rangli ikonkalar (48x48).
// Kategoriya "icon" maydoni:  "svg:<nom>"  — shu to'plamdan,
//                             "img:<yo'l>" — admin yuklagan rasm,
//                             boshqa matn  — emoji.
window.ICONS = {
  bottle: { label: "Ichimlik", svg: `<path d="M20 4h8v6l3 5v27a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3V15l3-5z" fill="#38bdf8"/><path d="M17 22h14v12H17z" fill="#f8fafc"/><path d="M20 26h8v4h-8z" fill="#ef4444"/><rect x="19" y="2" width="10" height="4" rx="1" fill="#0f766e"/><path d="M22 14v26" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".45"/>` },
  can: { label: "Banka", svg: `<rect x="13" y="7" width="22" height="35" rx="4" fill="#ef4444"/><ellipse cx="24" cy="8" rx="11" ry="3" fill="#cbd5e1"/><ellipse cx="24" cy="41" rx="11" ry="3" fill="#b91c1c"/><path d="M13 19c5 3 17 3 22 0v8c-5 3-17 3-22 0z" fill="#fff"/><path d="M17 12v26" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".4"/>` },
  soda: { label: "Gazli", svg: `<path d="M12 12h24l-3 30H15z" fill="#a5f3fc"/><path d="M13.5 20h21l-2 22h-17z" fill="#78350f"/><circle cx="20" cy="27" r="1.6" fill="#fde68a"/><circle cx="27" cy="32" r="1.3" fill="#fde68a"/><circle cx="23" cy="37" r="1.1" fill="#fde68a"/><path d="M27 12l5-9" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>` },
  water: { label: "Suv", svg: `<path d="M24 5C18 14 12 21 12 29a12 12 0 0 0 24 0c0-8-6-15-12-24z" fill="#3b82f6"/><path d="M18 30a6 6 0 0 0 6 6" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/>` },
  juice: { label: "Sharbat", svg: `<path d="M14 10h20l-2 32H16z" fill="#fed7aa"/><path d="M15 18h18l-1.6 24H16.6z" fill="#f97316"/><circle cx="33" cy="12" r="7" fill="#facc15"/><path d="M33 5v14M26 12h14M28 7l10 10M38 7L28 17" stroke="#fef9c3" stroke-width="1.2"/>` },
  wine: { label: "Spirtli", svg: `<path d="M14 5h20c0 12-4 19-10 19S14 17 14 5z" fill="#e2e8f0"/><path d="M15 12h18c-1 8-4 12-9 12s-8-4-9-12z" fill="#9f1239"/><path d="M24 24v14" stroke="#cbd5e1" stroke-width="3"/><path d="M15 42h18" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>` },
  beer: { label: "Pivo", svg: `<path d="M10 13h22v27a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3z" fill="#f59e0b"/><path d="M32 18h4a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-4" stroke="#f59e0b" stroke-width="4" fill="none"/><path d="M8 13c0-4 3-7 7-7 2-3 7-3 9 0 4-1 9 2 9 7z" fill="#fff7ed"/><path d="M16 20v17M22 20v17M28 20v17" stroke="#fde68a" stroke-width="2"/>` },
  coffee: { label: "Qahva", svg: `<path d="M9 18h26v12a11 11 0 0 1-11 11h-4A11 11 0 0 1 9 30z" fill="#92400e"/><path d="M35 21h3a5 5 0 0 1 0 10h-3" stroke="#92400e" stroke-width="3.5" fill="none"/><path d="M16 6c-2 3 2 5 0 8M23 5c-2 3 2 5 0 8M30 6c-2 3 2 5 0 8" stroke="#a8a29e" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M6 43h32" stroke="#78350f" stroke-width="3" stroke-linecap="round"/>` },
  tea: { label: "Choy", svg: `<path d="M8 20h28v6a14 14 0 0 1-28 0z" fill="#16a34a"/><path d="M36 22h3a4 4 0 0 1 0 8h-4" stroke="#16a34a" stroke-width="3" fill="none"/><path d="M12 22h20" stroke="#86efac" stroke-width="2"/><path d="M22 6c6 0 9 4 9 9-6 0-9-4-9-9z" fill="#4ade80"/><path d="M22 6c2 3 4 6 9 9" stroke="#15803d" stroke-width="1.2" fill="none"/>` },
  milk: { label: "Sut", svg: `<path d="M14 14l5-8h10l5 8v28H14z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/><path d="M14 14h20v6H14z" fill="#3b82f6"/><path d="M19 6h10l-2 3h-6z" fill="#93c5fd"/><path d="M18 27c3-3 9-3 12 0v9H18z" fill="#bfdbfe"/><circle cx="24" cy="31" r="3" fill="#3b82f6"/>` },
  cheese: { label: "Pishloq", svg: `<path d="M5 30L30 12l13 9v15H5z" fill="#facc15"/><path d="M5 30h38v6H5z" fill="#eab308"/><circle cx="16" cy="26" r="2.4" fill="#ca8a04"/><circle cx="28" cy="22" r="2" fill="#ca8a04"/><circle cx="34" cy="29" r="2.6" fill="#ca8a04"/><circle cx="22" cy="31" r="1.6" fill="#ca8a04"/>` },
  yogurt: { label: "Qatiq", svg: `<path d="M11 15h26l-3 27H14z" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.5"/><rect x="9" y="10" width="30" height="6" rx="2" fill="#a855f7"/><path d="M14 26h20" stroke="#d8b4fe" stroke-width="5"/><circle cx="24" cy="33" r="3" fill="#e879f9"/>` },
  chocolate: { label: "Shokolad", svg: `<rect x="10" y="5" width="28" height="38" rx="3" fill="#78350f"/><path d="M10 15h28M10 25h28M24 5v28" stroke="#5b2a0c" stroke-width="2"/><path d="M10 26l28-6v20a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3z" fill="#dc2626"/><path d="M15 34h18" stroke="#fecaca" stroke-width="2" stroke-linecap="round"/>` },
  candy: { label: "Konfet", svg: `<ellipse cx="24" cy="24" rx="10" ry="8" fill="#ec4899"/><path d="M14 24L5 17v14zM34 24l9-7v14z" fill="#f9a8d4"/><path d="M19 18c2 4 2 8 0 12M25 17c2 4 2 10 0 14" stroke="#fbcfe8" stroke-width="2" fill="none"/>` },
  cookie: { label: "Pechenye", svg: `<circle cx="24" cy="24" r="17" fill="#d97706"/><circle cx="24" cy="24" r="17" fill="none" stroke="#b45309" stroke-width="2"/><circle cx="18" cy="18" r="2.4" fill="#451a03"/><circle cx="29" cy="20" r="2" fill="#451a03"/><circle cx="21" cy="29" r="2.2" fill="#451a03"/><circle cx="31" cy="30" r="2.6" fill="#451a03"/>` },
  cake: { label: "Tort", svg: `<path d="M8 26h32v14H8z" fill="#f9a8d4"/><path d="M8 26h32c0 4-4 4-5.3 1-1.3 3-4 3-5.4 0-1.3 3-4 3-5.3 0-1.4 3-4 3-5.4 0-1.3 3-5.3 3-5.3-1z" fill="#fff"/><path d="M11 18h26v8H11z" fill="#fbcfe8"/><path d="M24 9v9" stroke="#60a5fa" stroke-width="2.5"/><path d="M24 4c2 2 2 4 0 5-2-1-2-3 0-5z" fill="#f59e0b"/><path d="M6 41h36" stroke="#e5e7eb" stroke-width="3" stroke-linecap="round"/>` },
  icecream: { label: "Muzqaymoq", svg: `<path d="M15 22h18L24 45z" fill="#f59e0b"/><path d="M17 26l12 8M31 26l-12 8" stroke="#b45309" stroke-width="1.4"/><circle cx="19" cy="17" r="7" fill="#f9a8d4"/><circle cx="29" cy="17" r="7" fill="#a7f3d0"/><circle cx="24" cy="11" r="7" fill="#fde68a"/>` },
  bread: { label: "Non", svg: `<ellipse cx="24" cy="26" rx="19" ry="13" fill="#d97706"/><ellipse cx="24" cy="26" rx="13" ry="8" fill="#fbbf24"/><path d="M15 21l5 4M22 19l5 4M29 19l5 4" stroke="#b45309" stroke-width="2" stroke-linecap="round"/>` },
  snack: { label: "Sneklar", svg: `<path d="M12 6h24l-2 4 2 4v22l-2 4 2 4H12l2-4-2-4V14l2-4z" fill="#22c55e"/><circle cx="24" cy="25" r="8" fill="#facc15"/><path d="M19 23c3-2 7-2 10 0" stroke="#ca8a04" stroke-width="1.6" fill="none"/><path d="M12 14h24M12 36h24" stroke="#15803d" stroke-width="2"/>` },
  fruit: { label: "Meva", svg: `<circle cx="24" cy="28" r="14" fill="#ef4444"/><path d="M24 14c0-4 1-7 3-9" stroke="#78350f" stroke-width="2.5" stroke-linecap="round" fill="none"/><path d="M26 11c4-4 10-3 11 0-4 3-8 3-11 0z" fill="#22c55e"/><path d="M17 23c1-3 3-4 5-4" stroke="#fecaca" stroke-width="2.5" stroke-linecap="round" fill="none"/>` },
  meat: { label: "Go'sht", svg: `<path d="M8 22c0-10 12-15 22-11s12 15 6 21-14 8-20 5-8-8-8-15z" fill="#dc2626"/><path d="M13 22c2-6 10-9 17-6" stroke="#fca5a5" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M34 33l6 6" stroke="#f5f5f4" stroke-width="5" stroke-linecap="round"/><circle cx="41" cy="40" r="3" fill="#f5f5f4"/>` },
  cleaning: { label: "Tozalash", svg: `<path d="M17 18h14v22a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3z" fill="#06b6d4"/><path d="M20 10h8v8h-8z" fill="#0891b2"/><path d="M20 10h14v4H24" fill="#164e63"/><path d="M36 9l4-2M36 12h5M36 15l4 2" stroke="#67e8f9" stroke-width="1.8" stroke-linecap="round"/><path d="M20 26h8v8h-8z" fill="#ecfeff"/>` },
  soap: { label: "Gigiyena", svg: `<rect x="7" y="20" width="34" height="18" rx="8" fill="#a78bfa"/><path d="M13 26h14" stroke="#ede9fe" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="12" r="4" fill="none" stroke="#93c5fd" stroke-width="2"/><circle cx="27" cy="9" r="3" fill="none" stroke="#93c5fd" stroke-width="2"/><circle cx="35" cy="14" r="2.4" fill="none" stroke="#93c5fd" stroke-width="2"/>` },
  box: { label: "Boshqa", svg: `<path d="M24 5l17 9v20l-17 9-17-9V14z" fill="#d6a46c"/><path d="M7 14l17 9 17-9" stroke="#a16207" stroke-width="2" fill="none"/><path d="M24 23v20" stroke="#a16207" stroke-width="2"/><path d="M15.5 9.5l17 9v6" stroke="#fef3c7" stroke-width="3" fill="none"/>` },
};

// Ikonkani HTML ko'rinishida qaytaradi
window.iconHtml = function (icon, imageUrl) {
  const v = String(icon || "");
  if (v.startsWith("svg:") && window.ICONS[v.slice(4)]) {
    return `<span class="cat-icon"><svg viewBox="0 0 48 48" aria-hidden="true">${window.ICONS[v.slice(4)].svg}</svg></span>`;
  }
  if (v.startsWith("img:")) {
    const src = imageUrl(v.slice(4)).replace(/"/g, "&quot;");
    return `<span class="cat-icon"><img src="${src}" alt=""></span>`;
  }
  const e = v.replace(/[&<>"']/g, "") || "📦";
  return `<span class="cat-icon emoji">${e}</span>`;
};

// O'rinbosar rasm ichiga qo'yish uchun (data: URI ichida tashqi rasm ishlamaydi)
window.iconSvgInner = function (icon) {
  const v = String(icon || "");
  if (v.startsWith("svg:") && window.ICONS[v.slice(4)]) return window.ICONS[v.slice(4)].svg;
  if (v.startsWith("img:")) return window.ICONS.box.svg;
  return null;
};
