/* Иллюстрации витрины: не прайс-лист и не остатки. */
(function (w) {
  const MENU_CATS = [
    { slug: "bread", name: "Хлеб", span: "sq", image: "img/cat-bread.webp", alt: "Ассорти ремесленных хлебов на льняной скатерти" },
    { slug: "sweets", name: "Сладкое", span: "sq", image: "img/cat-sweets.webp", alt: "Пирожные и тарт с ягодами на льняной скатерти", aliases: ["Кондитерская"] },
    { slug: "seafood", name: "Рыба и морепродукты", span: "wide", image: "img/cat-seafood.webp", alt: "Копчёная рыба и креветки на деревянной доске" },
    { slug: "bakery", name: "Выпечка", span: "tall", image: "img/cat-bakery.webp", alt: "Круассаны, булочки и фокачча" },
    { slug: "table", name: "К столу", span: "wide", image: "img/cat-table.webp", alt: "Брускетты, салат и антипасти на льняной скатерти", aliases: ["Готовая еда"] },
    { slug: "breakfast", name: "Завтраки", span: "tall", image: "img/cat-breakfast.webp", alt: "Завтрак: гранола, яйца, тост и кофе" },
    { slug: "cheese", name: "Сыры", span: "sq", image: "img/cat-cheese.webp", alt: "Сырная тарелка на деревянной доске", aliases: ["Сыры и деликатесы"] },
    { slug: "gifts", name: "Подарки", span: "sq", image: "img/cat-gifts.webp", alt: "Подарочный набор с хлебом и джемом" },
    { slug: "drinks", name: "Напитки", span: "full", image: "img/cat-drinks.webp", alt: "Кофе, лимонад, комбуча и сок в ряд на светлом столе" },
  ];
  const rows = [
  [
    "roggenmischbrot",
    "Роггенмишброт",
    "Ржано-пшеничный хлеб на закваске"
  ],
  [
    "bauernbrot",
    "Бауэрнброт",
    "Немецкий хлеб с плотной корочкой"
  ],
  [
    "laugenbrezel",
    "Лаугенбрецель",
    "Немецкий брецель"
  ],
  [
    "pumpernickel",
    "Пумперникель",
    "Тёмный немецкий ржаной хлеб"
  ],
  [
    "dinkelbrot",
    "Динкельброт",
    "Немецкий хлеб из полбы"
  ]
];
  w.HLEBNO_PRODUCTS = rows.map(([id, name, descriptor]) => ({
    id, name, descriptor, image: "img/bread-collection/" + id + ".webp", alt: name,
  }));
  w.HLEBNO_CATEGORIES = MENU_CATS;
})(window);
