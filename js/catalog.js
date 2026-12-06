/* Мок-каталог s2lib.P. Цены только отсюда. */
(function (w) {
  const P = {
    roggenmischbrot: {
      t: "Роггенмишброт",
      s: "Ржано-пшеничный хлеб на закваске",
      p: 320,
      u: "750 г",
      b: null,
      st: "in",
      cat: "Хлеб",
      nameDe: "Roggenmischbrot",
      examplePrice: true,
      image: "img/roggenmischbrot.webp",
      alt: "Роггенмишброт — овальный ржано-пшеничный хлеб с отрезанным ломтем",
      story: "Классический немецкий ржано-пшеничный хлеб с тёмной трещиноватой коркой и влажным мякишем. Выпекаем на закваске, без спешки. Демо-текст",
      compound: "Мука ржаная, мука пшеничная, вода, закваска, соль. Демо",
    },
    bauernbrot: {
      t: "Бауэрнброт",
      s: "Деревенский крестьянский хлеб",
      p: 340,
      u: "800 г",
      b: null,
      st: "in",
      cat: "Хлеб",
      nameDe: "Bauernbrot",
      examplePrice: true,
      image: "img/bauernbrot.webp",
      alt: "Бауэрнброт — круглый деревенский хлеб с мучной коркой",
      story: "Круглый крестьянский хлеб с толстой мучной коркой и плотным ароматным мякишем. Такой пекли в деревенских печах — сытный, с характером. Демо-текст",
      compound: "Мука ржаная, мука пшеничная, вода, закваска, соль. Демо",
    },
    laugenbrezel: {
      t: "Лаугенбрецель",
      s: "Классический баварский брецель",
      p: 90,
      u: "110 г",
      b: null,
      st: "in",
      cat: "Хлеб",
      nameDe: "Laugenbrezel",
      examplePrice: true,
      image: "img/laugenbrezel.webp",
      alt: "Лаугенбрецель — классический баварский брецель с солью",
      story: "Настоящий брецель на щёлочи: блестящая каштановая корка, крупные кристаллы соли и мягкая сердцевина. К кофе или к супу. Демо-текст",
      compound: "Мука пшеничная, вода, дрожжи, соль, пищевая щёлочь. Демо",
    },
    pumpernickel: {
      t: "Пумперникель",
      s: "Плотный цельнозерновой ржаной хлеб",
      p: 380,
      u: "700 г",
      b: null,
      st: "in",
      cat: "Хлеб",
      nameDe: "Pumpernickel",
      examplePrice: true,
      image: "img/pumpernickel.webp",
      alt: "Пумперникель — плотный тёмный цельнозерновой хлеб с ломтем",
      story: "Вестфальский цельнозерновой хлеб почти чёрного цвета, с цельными зёрнами ржи. Долгое томление даёт глубокий сладковатый вкус. Демо-текст",
      compound: "Мука ржаная цельнозерновая, зёрна ржи, вода, закваска, соль. Демо",
    },
    dinkelbrot: {
      t: "Динкельброт",
      s: "Хлеб из полбы с хрустящей коркой",
      p: 360,
      u: "750 г",
      b: null,
      st: "in",
      cat: "Хлеб",
      nameDe: "Dinkelbrot",
      examplePrice: true,
      image: "img/dinkelbrot.webp",
      alt: "Динкельброт — золотистый хлеб из полбы с мучной коркой",
      story: "Светлый хлеб из полбы с золотистой коркой и ореховым вкусом. Легче ржаного, но такой же честный и сытный. Демо-текст",
      compound: "Мука полбяная, вода, закваска, соль. Демо",
    },
    sourdough: {
      t: "Ремесленный хлеб на закваске",
      s: "Пшеничная закваска, 24 ч",
      p: 280,
      u: "550 г",
      b: null,
      st: "in",
      cat: "Хлеб",
      story: "Круглый хлеб на пшеничной закваске, с толстой коркой и влажным мякишем. Демо-текст",
      compound: "Мука пшеничная, вода, закваска, соль. Демо",
    },
    focaccia: {
      t: "Фокачча с вялеными томатами",
      s: "Оливковое масло, розмарин",
      p: 320,
      u: "250 г",
      b: "NEW",
      st: "in",
      cat: "Выпечка",
      story: "Воздушная, с хрустящей корочкой, оливковым маслом и розмарином. Хороша тёплой. Демо-текст",
      compound: "Мука, вода, оливковое масло, вяленые томаты, розмарин, соль. Демо",
    },
    "croissant-pistachio": {
      t: "Фисташковый круассан",
      s: "Крем и дроблёная фисташка",
      p: 390,
      u: "110 г",
      b: "ХИТ",
      st: "in",
      cat: "Выпечка",
      story: "Слоёный круассан с фисташковым кремом. Демо-текст",
      compound: "Сливочное масло, мука, фисташка, сахар. Демо",
    },
    croissant: {
      t: "Круассан классический",
      s: "Сливочное масло 82%",
      p: 220,
      u: "80 г",
      b: null,
      st: "low",
      cat: "Выпечка",
      story: "Классический круассан на сливочном масле. Демо-текст",
      compound: "Мука, сливочное масло 82%, молоко, дрожжи, соль, сахар. Демо",
    },
    "cinnamon-roll": {
      t: "Синнабон с корицей",
      s: "Сливочный крем-чиз",
      p: 320,
      u: "120 г",
      b: null,
      st: "in",
      cat: "Сладкое",
      winter: true,
      story: "Мягкая булочка с корицей и крем-чизом. Демо-текст",
      compound: "Мука, масло, корица, сахар, сливочный сыр. Демо",
    },
    stollen: {
      t: "Штоллен",
      s: "Рождественский кекс с цукатами и сахарной пудрой",
      p: 480,
      u: "500 г",
      b: null,
      st: "in",
      cat: "Сладкое",
      winter: true,
      winterOnly: true,
      image: "img/stollen.webp",
      alt: "Штоллен — рождественский кекс с сахарной пудрой и отрезанным ломтем",
      story: "Плотный сдобный штоллен с цукатами, изюмом и сахарной пудрой. Выпекаем к зиме. Демо-текст",
      compound: "Мука, масло, цукаты, изюм, сахар, специи. Демо",
    },
    gingerbread: {
      t: "Имбирное печенье",
      s: "Корица, имбирь, тонкая глазурь",
      p: 180,
      u: "120 г",
      b: null,
      st: "in",
      cat: "Сладкое",
      winter: true,
      winterOnly: true,
      image: "img/gingerbread.webp",
      alt: "Имбирное печенье — звёзды и круги с тонкой белой глазурью",
      story: "Хрустящее имбирное печенье с корицей и тонкой глазурью. Демо-текст",
      compound: "Мука, масло, мёд, имбирь, корица, сахар. Демо",
    },
    "berry-tart": {
      t: "Тарт с сезонными ягодами",
      s: "Ванильный крем, ягоды",
      p: 360,
      u: "140 г",
      b: null,
      st: "in",
      cat: "Сладкое",
      story: "Песочная основа, ванильный крем и ягоды. Демо-текст",
      compound: "Мука, масло, яйца, ваниль, сезонные ягоды. Демо",
    },
    bruschetta: {
      t: "Брускетта «Томатное лето»",
      s: "Рикотта, черри, базилик",
      p: 340,
      u: "2 шт",
      b: "СЕЗОН",
      st: "in",
      cat: "К столу",
      story: "Две брускетты с рикоттой и черри. Демо-текст",
      compound: "Хлеб, рикотта, томаты черри, базилик, оливковое масло. Демо",
    },
    breakfast: {
      t: "Йогурт с гранолой и ягодами",
      s: "Мёд, малина, черника",
      p: 290,
      u: "250 г",
      b: null,
      st: "pre",
      cat: "Завтраки",
      story: "Йогурт, гранола и ягоды — к самовывозу по предзаказу. Демо-текст",
      compound: "Йогурт, овсяная гранола, мёд, малина, черника. Демо",
    },
    salad: {
      t: "Боул с запечёнными овощами",
      s: "Нут, батат, руккола",
      p: 450,
      u: "320 г",
      b: null,
      st: "in",
      cat: "К столу",
      story: "Тёплый боул с запечёнными овощами. Демо-текст",
      compound: "Нут, батат, руккола, заправка. Демо",
    },
    cheese: {
      t: "Сырная тарелка «Три сыра»",
      s: "Выдержанный, голубой, мягкий",
      p: 890,
      u: "300 г",
      b: null,
      st: "in",
      cat: "Сыры",
      story: "Три сыра с фермерских поставок. Демо-текст",
      compound: "Выдержанный, голубой и мягкий сыры. Демо",
    },

    "trout-smoked": {
      t: "Форель горячего копчения",
      s: "Филе, укроп, лимон",
      p: 640,
      u: "200 г",
      b: "NEW",
      st: "in",
      cat: "Рыба и морепродукты",
      examplePrice: true,
      image: "img/trout-smoked.webp",
      alt: "Филе форели горячего копчения на деревянной доске с лимоном и укропом",
      story: "Нежное филе форели горячего копчения. К чёрному хлебу или к сырной тарелке. Демо-текст",
      compound: "Форель, соль, ольховый дым. Демо",
    },
    "shrimp-grilled": {
      t: "Креветки на гриле",
      s: "Травяное масло, лимон",
      p: 790,
      u: "200 г",
      b: null,
      st: "in",
      cat: "Рыба и морепродукты",
      examplePrice: true,
      image: "img/shrimp-grilled.webp",
      alt: "Креветки на гриле на деревянной доске с лимонной долькой и травяным маслом",
      story: "Креветки с лёгкой корочкой с гриля, подаём с травяным маслом и лимоном. Демо-текст",
      compound: "Креветки, оливковое масло, зелень, лимон, соль. Демо",
    },
    "salmon-gravlax": {
      t: "Лосось слабого посола",
      s: "Укроп, каперсы",
      p: 720,
      u: "150 г",
      b: null,
      st: "in",
      cat: "Рыба и морепродукты",
      examplePrice: true,
      image: "img/salmon-gravlax.webp",
      alt: "Тонко нарезанный лосось слабого посола с укропом и каперсами",
      story: "Тонкие ломтики лосося слабого посола с укропом и каперсами. Демо-текст",
      compound: "Лосось, соль, сахар, укроп. Демо",
    },

    gift: {
      t: "Подарочный набор «Хлебный»",
      s: "Хлеб, джем, масло, открытка",
      p: 2400,
      u: "набор",
      b: null,
      st: "in",
      cat: "Подарки",
      story: "Набор, чтобы унести пекарню с собой. Демо-текст",
      compound: "Хлеб, джем, масло, открытка. Демо",
    },
    drink: {
      t: "Холодный чай с апельсином",
      s: "Чёрный чай, цедра, мёд",
      p: 190,
      u: "330 мл",
      b: "НЕТ В НАЛИЧИИ",
      st: "out",
      cat: "Напитки",
      story: "Чай с цедрой и мёдом. Сейчас нет в наличии. Демо-текст",
      compound: "Чёрный чай, апельсин, мёд. Демо",
    },
    gluhwein: {
      t: "Безалкогольный глинтвейн",
      s: "Пряный морс, апельсин, корица",
      p: 220,
      u: "250 мл",
      b: null,
      st: "in",
      cat: "Напитки",
      winter: true,
      winterOnly: true,
      image: "img/gluhwein.webp",
      alt: "Безалкогольный глинтвейн в керамической чашке с апельсином и корицей",
      story: "Тёплый безалкогольный глинтвейн на морсе, с апельсином и корицей. Демо-текст",
      compound: "Ягодный морс, апельсин, корица, гвоздика, мёд. Демо",
    },
  };

  const ORDER = [
    "roggenmischbrot",
    "bauernbrot",
    "laugenbrezel",
    "pumpernickel",
    "dinkelbrot",
    "sourdough",
    "focaccia",
    "croissant-pistachio",
    "croissant",
    "cinnamon-roll",
    "stollen",
    "gingerbread",
    "berry-tart",
    "bruschetta",
    "breakfast",
    "salad",
    "cheese",
    "trout-smoked",
    "shrimp-grilled",
    "salmon-gravlax",
    "gift",
    "drink",
    "gluhwein",
  ];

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

  const WINTER_CAT = {
    slug: "winter",
    name: "Зимнее меню",
    image: "img/cat-winter.webp",
    alt: "Зимнее меню: штоллен, имбирное печенье и глинтвейн на льняной скатерти",
    aliases: ["зима", "зимнее"],
  };

  function winterThemeOn() {
    return !!(w.HlebnoWinter && w.HlebnoWinter.atLeast && w.HlebnoWinter.atLeast("showcase"));
  }
  function winterIds() {
    if (!winterThemeOn()) return [];
    return ORDER.filter(function (id) {
      return P[id] && P[id].winter;
    });
  }

  function findCat(query) {
    if (!query) return null;
    const q = String(query).trim().toLowerCase();
    if (q === WINTER_CAT.slug || q === WINTER_CAT.name.toLowerCase() || (WINTER_CAT.aliases || []).indexOf(q) >= 0) {
      return winterThemeOn() ? WINTER_CAT : null;
    }
    for (let i = 0; i < MENU_CATS.length; i++) {
      const c = MENU_CATS[i];
      if (c.slug === q || c.name.toLowerCase() === q) return c;
      const aliases = c.aliases || [];
      for (let j = 0; j < aliases.length; j++) {
        if (aliases[j].toLowerCase() === q) return c;
      }
    }
    return null;
  }

  function catIds(name) {
    if (name === WINTER_CAT.name) return winterIds();
    return ORDER.filter(function (id) {
      const p = P[id];
      if (!p || p.cat !== name) return false;
      if (p.winterOnly && !winterThemeOn()) return false;
      return true;
    });
  }

  function positions(n) {
    const n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return n + " позиция";
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return n + " позиции";
    return n + " позиций";
  }

  const ST_LABEL = { low: "осталось мало", pre: "предзаказ", out: "нет в наличии", in: "" };
  const ST_PAGE = { low: "Осталось мало · демо", pre: "Предзаказ · демо", out: "Нет в наличии · демо", in: "В наличии · демо" };

  function money(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0") + "\u00a0₽";
  }

  function img(id) {
    const p = P[id];
    if (p && p.image) return p.image;
    return "img/" + id + ".jpg";
  }

  /* Карусель на главной: пять немецких хлебов. Фото сгенерированы нами для проекта, не сторонний сток. */
  const CAROUSEL_IDS = [
    "roggenmischbrot",
    "bauernbrot",
    "laugenbrezel",
    "pumpernickel",
    "dinkelbrot",
  ];
  const PRODUCTS = CAROUSEL_IDS.map(function (id) {
    const p = P[id];
    return {
      id: id,
      name: p.t,
      descriptor: p.s,
      priceLabel: money(p.p),
      image: img(id),
      alt: p.alt || p.t,
    };
  });

  w.HLEBNO = { P: P, ORDER: ORDER, MENU_CATS: MENU_CATS, WINTER_CAT: WINTER_CAT, findCat: findCat, catIds: catIds, winterIds: winterIds, positions: positions, ST_LABEL: ST_LABEL, ST_PAGE: ST_PAGE, money: money, img: img };
  w.HLEBNO_PRODUCTS = PRODUCTS;
})(window);
