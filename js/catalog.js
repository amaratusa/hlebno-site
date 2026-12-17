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
      image: "img/bread-collection/roggenmischbrot.webp",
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
      image: "img/bread-collection/bauernbrot.webp",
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
      image: "img/bread-collection/laugenbrezel.webp",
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
      image: "img/bread-collection/pumpernickel.webp",
      alt: "Пумперникель — тёмный плотный ржаной хлеб с тонкими ломтями",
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
      image: "img/bread-collection/dinkelbrot.webp",
      alt: "Динкельброт — золотистый хлеб из полбы с отрезанным ломтем",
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
      video: "video/sourdough-slice.mp4", /* живое фото: надрез хлеба, первый слайд карточки */
    },
    focaccia: {
      t: "Фокачча с вялеными томатами",
      s: "Оливковое масло, розмарин",
      p: 256,
      old: 320,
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
      p: 312,
      old: 390,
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
      story: "Мягкая булочка с корицей и крем-чизом. Демо-текст",
      compound: "Мука, масло, корица, сахар, сливочный сыр. Демо",
    },
    "berry-tart": {
      t: "Тарт с сезонными ягодами",
      s: "Ванильный крем, ягоды",
      p: 360,
      u: "140 г",
      b: "NEW",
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
      p: 360,
      old: 450,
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
      video: "video/shrimp-grilled.mp4", /* живое фото: перекладывание креветки с доски на сковороду, первый слайд карточки */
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
  ];

  const MENU_CATS = [
    { slug: "bread", name: "Хлеб", span: "sq", image: "img/cat-tiles/bread.webp", alt: "Круглый ремесленный каравай на закваске" },
    { slug: "sweets", name: "Сладкое", span: "sq", image: "img/cat-tiles/sweets.webp", alt: "Ягодная тарталетка с черникой и малиной", aliases: ["Кондитерская"] },
    { slug: "seafood", name: "Рыба и морепродукты", span: "wide", image: "img/cat-tiles/seafood.webp", alt: "Ломтики слабосолёного лосося с укропом на тарелке" },
    { slug: "bakery", name: "Выпечка", span: "tall", image: "img/cat-tiles/bakery.webp", alt: "Слоёный круассан" },
    { slug: "table", name: "К столу", span: "wide", image: "img/cat-tiles/table.webp", alt: "Миска со свежим салатом", aliases: ["Готовая еда"] },
    { slug: "breakfast", name: "Завтраки", span: "tall", image: "img/cat-tiles/breakfast.webp", alt: "Скрэмбл и тост на закваске на тарелке" },
    { slug: "cheese", name: "Сыры", span: "sq", image: "img/cat-tiles/cheese.webp", alt: "Кусок выдержанного ремесленного сыра", aliases: ["Сыры и деликатесы"] },
    { slug: "gifts", name: "Подарки", span: "sq", image: "img/cat-tiles/gifts.webp", alt: "Крафтовая подарочная коробка, перевязанная бечёвкой" },
    { slug: "drinks", name: "Напитки", span: "full", image: "img/cat-tiles/drinks.webp", alt: "Чашка латте" },
  ];

  function findCat(query) {
    if (!query) return null;
    const q = String(query).trim().toLowerCase();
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
    return ORDER.filter(function (id) {
      const p = P[id];
      return !!(p && p.cat === name);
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

  /* Скидки и метки (мок). old — цена до скидки, p — текущая цена; в корзину всегда идёт p. */
  function discount(id) {
    const p = P[id];
    return p && p.old && p.old > p.p ? Math.round((1 - p.p / p.old) * 100) : 0;
  }
  const BADGE_TEXT = { NEW: "Новинка", "ХИТ": "Хит", "СЕЗОН": "Сезон" };
  function badgesHTML(id) {
    const p = P[id];
    if (!p) return "";
    const out = [];
    const d = discount(id);
    if (d && p.st !== "out") out.push('<span class="bd sale">−' + d + "%</span>");
    if (p.b) {
      const cls = p.st === "out" ? " out" : p.b === "NEW" ? " new" : "";
      out.push('<span class="bd' + cls + '">' + (BADGE_TEXT[p.b] || p.b) + "</span>");
    }
    return out.length ? '<span class="bds">' + out.join("") + "</span>" : "";
  }
  function priceHTML(id) {
    const p = P[id];
    if (!p) return "";
    return '<span class="now">' + money(p.p) + "</span>" + (discount(id) ? ' <s class="old">' + money(p.old) + "</s>" : "");
  }

  /* Карточка товара в стиле витрины: фото, метки, избранное, круглая кнопка корзины. */
  const FAV_KEY = "hlebno-favs-v1";
  /* Мок-рейтинги: демонстрационные значения, отзывов на сайте пока нет. */
  const RATING = {
    roggenmischbrot: "4.9", bauernbrot: "4.8", laugenbrezel: "4.7", pumpernickel: "4.6", dinkelbrot: "4.8",
    sourdough: "4.9", focaccia: "4.8", "croissant-pistachio": "4.9", croissant: "4.7", "cinnamon-roll": "4.8",
    "berry-tart": "4.9", bruschetta: "4.6", breakfast: "4.7", salad: "4.6", cheese: "4.8",
    "trout-smoked": "4.8", "shrimp-grilled": "4.7", "salmon-gravlax": "4.9", gift: "5.0", drink: "4.5",
  };
  const HEART =
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2Z"/></svg>';
  function favList() {
    try {
      const v = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
      return Array.isArray(v) ? v : [];
    } catch (e) {
      return [];
    }
  }
  function isFav(id) {
    return favList().indexOf(id) >= 0;
  }
  function toggleFav(id) {
    const list = favList();
    const i = list.indexOf(id);
    if (i >= 0) list.splice(i, 1);
    else list.push(id);
    try { localStorage.setItem(FAV_KEY, JSON.stringify(list)); } catch (e) { /* без хранилища избранное живёт до перезагрузки */ }
    return i < 0;
  }
  function escAttr(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  }
  function cardHTML(id) {
    const p = P[id];
    if (!p) return "";
    const out = p.st === "out";
    const href = "product.html?id=" + id;
    const fav = isFav(id);
    let note = "";
    if (p.st === "out") note = " · нет в наличии";
    else if (p.st === "low") note = " · осталось мало";
    else if (p.st === "pre") note = " · предзаказ";
    return (
      '<article class="card pc' + (out ? " is-out" : "") + '" data-cat="' + escAttr(p.cat) + '" data-id="' + id + '">' +
      '<div class="ph-wrap"><a class="ph" href="' + href + '" tabindex="-1" aria-hidden="true">' +
      badgesHTML(id) +
      '<img src="' + img(id) + '" alt="" loading="lazy"></a>' +
      '<button type="button" class="fav' + (fav ? " is-on" : "") + '" data-fav="' + id + '" aria-pressed="' + (fav ? "true" : "false") +
      '" aria-label="Избранное: ' + escAttr(p.t) + '">' + HEART + "</button>" +
      (out ? '<span class="pc-out">Нет в наличии</span>' : '<div class="quick quick-fab" data-quick="' + id + '"></div>') +
      "</div>" +
      '<div class="pc-price"><span class="now">' + money(p.p) + "</span>" +
      (discount(id) ? '<s class="old">' + money(p.old) + "</s>" : "") +
      (p.examplePrice ? '<span class="example">пример</span>' : "") +
      "</div>" +
      '<h3 class="pc-name"><a href="' + href + '">' + p.t + "</a></h3>" +
      '<p class="pc-meta"><span>' + escAttr(p.u) + note + '</span><span class="pc-rate" title="Мок-рейтинг"><svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="m12 2.6 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9Z"/></svg>' +
      (RATING[id] || "4.8") + "</span></p>" +
      "</article>"
    );
  }
  document.addEventListener("click", function (e) {
    const b = e.target.closest && e.target.closest("[data-fav]");
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    const id = b.getAttribute("data-fav");
    const on = toggleFav(id);
    document.querySelectorAll('[data-fav="' + id + '"]').forEach(function (el) {
      el.classList.toggle("is-on", on);
      el.setAttribute("aria-pressed", on ? "true" : "false");
    });
  });

  w.HLEBNO = { cardHTML: cardHTML, isFav: isFav, rating: RATING, discount: discount, badgesHTML: badgesHTML, priceHTML: priceHTML, P: P, ORDER: ORDER, MENU_CATS: MENU_CATS, findCat: findCat, catIds: catIds, positions: positions, ST_LABEL: ST_LABEL, ST_PAGE: ST_PAGE, money: money, img: img };
  w.HLEBNO_PRODUCTS = PRODUCTS;
})(window);
