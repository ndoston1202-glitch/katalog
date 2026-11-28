// =============================================================
//  KATALOG MA'LUMOTLARI
//  Yangi kategoriya yoki mahsulot qo'shish uchun shu faylni tahrirlang.
//
//  Mahsulot maydonlari:
//    id          — takrorlanmas qisqa nom (lotin harflari, bo'sh joysiz)
//    name        — mahsulot nomi
//    category    — kategoriya id'si (pastdagi categories ro'yxatidan)
//    tags        — ichki kategoriyalar id'lari (bir nechta bo'lishi mumkin)
//    price       — narxi (so'mda, faqat raqam)
//    volume      — hajmi / og'irligi (ixtiyoriy)
//    image       — rasm manzili, masalan "images/kola.jpg" (bo'sh bo'lsa
//                  avtomatik rasm chiziladi)
//    description — tavsifi
// =============================================================

const CATALOG = {
  categories: [
    {
      id: "ichimliklar",
      name: "Ichimliklar",
      icon: "🥤",
      subcategories: [
        { id: "gazli", name: "Gazli" },
        { id: "gazsiz", name: "Gazsiz" },
        { id: "spirtli", name: "Spirtli" },
        { id: "bankali", name: "Bankali" },
        { id: "shishali", name: "Shishali" },
      ],
    },
    {
      id: "shirinliklar",
      name: "Shirinliklar",
      icon: "🍫",
      subcategories: [
        { id: "shokolad", name: "Shokolad" },
        { id: "pechenye", name: "Pechenye" },
        { id: "konfet", name: "Konfet" },
      ],
    },
    {
      id: "sut",
      name: "Sut mahsulotlari",
      icon: "🥛",
      subcategories: [
        { id: "sut-ichimlik", name: "Sut" },
        { id: "qatiq", name: "Qatiq" },
        { id: "pishloq", name: "Pishloq" },
      ],
    },
  ],

  products: [
    // ---------- Ichimliklar ----------
    {
      id: "kola-banka",
      name: "Kola",
      category: "ichimliklar",
      tags: ["gazli", "bankali"],
      price: 7000,
      volume: "0.33 L",
      image: "",
      description:
        "Klassik ta'mli gazli ichimlik. Sovuq holda iste'mol qilish tavsiya etiladi. Alyumin bankada.",
    },
    {
      id: "limonad-shisha",
      name: "Limonad",
      category: "ichimliklar",
      tags: ["gazli", "shishali"],
      price: 9000,
      volume: "0.5 L",
      image: "",
      description:
        "Tabiiy limon sharbati qo'shilgan gazli limonad. Shisha idishda — ta'mi uzoq saqlanadi.",
    },
    {
      id: "mineral-suv",
      name: "Mineral suv (gazli)",
      category: "ichimliklar",
      tags: ["gazli", "shishali"],
      price: 6000,
      volume: "1 L",
      image: "",
      description:
        "Tog' bulog'idan olingan tabiiy mineral suv. Tarkibida foydali minerallar mavjud.",
    },
    {
      id: "toza-suv",
      name: "Toza ichimlik suvi",
      category: "ichimliklar",
      tags: ["gazsiz"],
      price: 3000,
      volume: "1.5 L",
      image: "",
      description: "Ko'p bosqichli filtrlangan gazsiz ichimlik suvi.",
    },
    {
      id: "olma-sharbat",
      name: "Olma sharbati",
      category: "ichimliklar",
      tags: ["gazsiz", "shishali"],
      price: 15000,
      volume: "1 L",
      image: "",
      description:
        "100% tabiiy olma sharbati, shakar qo'shilmagan. Vitaminlarga boy.",
    },
    {
      id: "muzli-choy",
      name: "Muzli choy (limonli)",
      category: "ichimliklar",
      tags: ["gazsiz", "bankali"],
      price: 8000,
      volume: "0.45 L",
      image: "",
      description: "Qora choy va limon ta'mli yengil, gazsiz ichimlik.",
    },
    {
      id: "pivo-banka",
      name: "Pivo (och rangli)",
      category: "ichimliklar",
      tags: ["spirtli", "bankali"],
      price: 14000,
      volume: "0.5 L",
      image: "",
      description:
        "Och rangli pivo, spirt miqdori 4.5%. Faqat 18 yoshdan katta shaxslarga sotiladi.",
    },
    {
      id: "vino-shisha",
      name: "Qizil vino (quruq)",
      category: "ichimliklar",
      tags: ["spirtli", "shishali"],
      price: 85000,
      volume: "0.75 L",
      image: "",
      description:
        "Mahalliy uzumdan tayyorlangan quruq qizil vino, spirt miqdori 12%. Faqat 18 yoshdan katta shaxslarga sotiladi.",
    },

    // ---------- Shirinliklar ----------
    {
      id: "sutli-shokolad",
      name: "Sutli shokolad",
      category: "shirinliklar",
      tags: ["shokolad"],
      price: 18000,
      volume: "100 g",
      image: "",
      description: "Yumshoq ta'mli sutli shokolad plitkasi.",
    },
    {
      id: "achchiq-shokolad",
      name: "Achchiq shokolad 70%",
      category: "shirinliklar",
      tags: ["shokolad"],
      price: 22000,
      volume: "90 g",
      image: "",
      description: "Tarkibida 70% kakao bo'lgan achchiq shokolad.",
    },
    {
      id: "sariyog-pechenye",
      name: "Sariyog'li pechenye",
      category: "shirinliklar",
      tags: ["pechenye"],
      price: 12000,
      volume: "250 g",
      image: "",
      description: "Choy bilan ajoyib mos keladigan mayin sariyog'li pechenye.",
    },
    {
      id: "karamel-konfet",
      name: "Karamel konfet",
      category: "shirinliklar",
      tags: ["konfet"],
      price: 25000,
      volume: "1 kg",
      image: "",
      description: "Turli mevali ta'mlardagi karamel konfetlar aralashmasi.",
    },

    // ---------- Sut mahsulotlari ----------
    {
      id: "sut-1l",
      name: "Sut 3.2%",
      category: "sut",
      tags: ["sut-ichimlik"],
      price: 11000,
      volume: "1 L",
      image: "",
      description: "Pasterizatsiyalangan sigir suti, yog'liligi 3.2%.",
    },
    {
      id: "qatiq",
      name: "Qatiq",
      category: "sut",
      tags: ["qatiq"],
      price: 9000,
      volume: "0.5 L",
      image: "",
      description: "An'anaviy usulda tayyorlangan tabiiy qatiq.",
    },
    {
      id: "pishloq",
      name: "Qattiq pishloq",
      category: "sut",
      tags: ["pishloq"],
      price: 45000,
      volume: "300 g",
      image: "",
      description: "Yetiltirilgan qattiq pishloq, yog'liligi 45%.",
    },
  ],
};
