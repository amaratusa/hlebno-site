/* Главная витрина (редизайн, этап 1): поиск, лента категорий, новогодний баннер, сетка и тематическая лента. */
(function (w) {
  const H = w.HLEBNO;
  if (!H) return;

  const ADDR_KEY = "hlebno-addr";
  const DEMO_ADDR = "ул. Примерная, 10";
  const ICO = {
    user: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    pin: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    chev: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    chevRight: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    bread: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13.5C4 9 7.5 6 12 6s8 3 8 7.5V17a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17Z"/><path d="m9 9.5-1 3M13 9l-1 3.5"/></svg>',
    croissant: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 15.5C5 9.5 8.2 6.5 12 6.5s7 3 8.5 9c-2.2-1.4-3.6-1.2-5-.2-1.2-1.6-5.8-1.6-7 0-1.4-1-2.8-1.2-5 .2Z"/><path d="M9.5 7.2 8.8 14M14.5 7.2l.7 6.8"/></svg>',
    cake: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5h16"/><path d="M5.5 19.5V12a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v7.5"/><path d="M5.5 14.5c1.3 1 2.4 1 3.3 0s2-.9 3.2 0 2.3 1 3.3 0 2-.9 3.2 0"/><path d="M12 10V7"/><path d="M12 4.5v.5"/></svg>',
    plate: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/></svg>',
    cup: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 9h12v5.5a4.5 4.5 0 0 1-4.5 4.5H9a4.5 4.5 0 0 1-4.5-4.5Z"/><path d="M16.5 10.5h1.2a2.3 2.3 0 0 1 0 4.6h-1.4"/><path d="M8 6V4.5M12 6V4"/></svg>',
    fish: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12c3-4.5 7-6.5 11-6 3 .4 5.3 2.6 7 6-1.7 3.4-4 5.6-7 6-4 .5-8-1.5-11-6Z"/><path d="m3 12-1-3.5M3 12l-1 3.5"/><circle cx="16.5" cy="11" r=".6" fill="currentColor"/></svg>',
    cheese: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 16.5 14 6.5l6.5 3.5v6.5Z"/><path d="M3.5 16.5 20.5 13"/><circle cx="10" cy="15.3" r="1"/><circle cx="16" cy="15.6" r=".8"/></svg>',
    gift: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="9" width="17" height="4" rx="1"/><path d="M5 13v6.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V13M12 9v11.5"/><path d="M12 9c-1.5-3.8-5.5-3.8-5.5-1.5C6.5 9 9.5 9 12 9Zm0 0c1.5-3.8 5.5-3.8 5.5-1.5C17.5 9 14.5 9 12 9Z"/></svg>',
    tag: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7a1 1 0 0 1 .7.3l7.3 7.3a1 1 0 0 1 0 1.4l-7.7 7.7a1 1 0 0 1-1.4 0L3.8 12.9a1 1 0 0 1-.3-.7Z"/><circle cx="8" cy="8" r="1.4"/></svg>',
    drink: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 4h11l-1.3 15.2a1.5 1.5 0 0 1-1.5 1.3H9.3a1.5 1.5 0 0 1-1.5-1.3Z"/><path d="M7.2 10h9.6"/><path d="m13.5 4 1.5-2"/></svg>',
  };

  const CATS = [
    { slug: "sale", name: "Скидки", img: "img/cat-tiles/sale.webp", sale: true },
    { slug: "bread", name: "Хлеб", img: "img/cat-tiles/bread.webp" },
    { slug: "bakery", name: "Выпечка", img: "img/cat-tiles/bakery.webp" },
    { slug: "sweets", name: "Сладкое", img: "img/cat-tiles/sweets.webp" },
    { slug: "breakfast", name: "Завтраки", img: "img/cat-tiles/breakfast.webp" },
    { slug: "table", name: "К столу", img: "img/cat-tiles/table.webp" },
    { slug: "seafood", name: "Рыба", img: "img/cat-tiles/seafood.webp" },
    { slug: "cheese", name: "Сыры", img: "img/cat-tiles/cheese.webp" },
    { slug: "gifts", name: "Подарки", img: "img/cat-tiles/gifts.webp" },
    { slug: "drinks", name: "Напитки", img: "img/cat-tiles/drinks.webp" },
  ];

  /* Мок-подборки витрины: только существующие товары каталога. */
  const RAIL_A = ["sourdough", "roggenmischbrot", "bauernbrot", "dinkelbrot", "pumpernickel", "laugenbrezel"];
  const GRID_1 = ["focaccia", "croissant-pistachio", "croissant", "cinnamon-roll"];
  const RAIL_B = ["bruschetta", "salad", "cheese", "breakfast", "trout-smoked", "shrimp-grilled", "salmon-gravlax"];
  const GRID_2 = ["berry-tart", "trout-smoked", "gift", "salmon-gravlax", "shrimp-grilled", "cheese"];

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  }
  function norm(s) {
    return String(s).toLowerCase().replace(/ё/g, "е");
  }
  function curAddr() {
    try {
      const s = sessionStorage.getItem(ADDR_KEY);
      if (s != null && s.trim()) return s.replace(/,?\s*Приморский район\s*$/i, "");
    } catch (e) { /* без хранилища показываем мок-адрес */ }
    return DEMO_ADDR;
  }
  function exists(id) {
    return !!H.P[id];
  }

  function railHTML(title, sub, ids, href) {
    ids = ids.filter(exists);
    if (!ids.length) return "";
    return (
      '<section class="rail-sec"><div class="rail-head"><div><h2>' + title + "</h2><p>" + sub + "</p></div>" +
      (href ? '<a class="rail-all" href="' + href + '">Все</a>' : "") +
      '</div><div class="rail">' + ids.map(H.cardHTML).join("") + "</div></section>"
    );
  }
  function gridHTML(title, ids) {
    ids = ids.filter(exists);
    if (!ids.length) return "";
    return '<section class="v-sec"><h2 class="sec-h">' + title + '</h2><div class="grid v-grid">' + ids.map(H.cardHTML).join("") + "</div></section>";
  }

  function showcaseHTML() {
    const chips = CATS.map(function (c) {
      const href = c.sale ? "#sale" : "catalog.html?cat=" + c.slug;
      return (
        '<a class="cat-chip' + (c.sale ? " is-sale" : "") + '" href="' + href + '"' + (c.sale ? ' data-sale-jump' : "") + ">" +
        '<span class="cat-ico"><img src="' + c.img + '" alt="" aria-hidden="true" loading="lazy" decoding="async">' + (c.sale ? '<span class="cat-sale-badge" aria-hidden="true">%</span>' : "") + '</span><span class="cat-name">' + c.name + "</span></a>"
      );
    }).join("");
    const saleIds = H.ORDER.filter(function (id) {
      return H.P[id] && H.discount(id) && H.P[id].st !== "out";
    });
    return (
      '<div class="v-strip-wrap"><nav class="cat-strip" aria-label="Категории">' + chips + "</nav></div>" +
      '<div class="ny-hero" role="note" aria-label="Новогоднее поздравление от ладно.">' +
      '<img src="img/banner-ny-ladno.webp" alt="" aria-hidden="true" decoding="async">' +
      '<span class="ny-hero-txt"><span class="ny-hero-k">ладно. · с наступающим</span>' +
      "<b>Пусть в этом году всё сложится — ладно.</b>" +
      "<span>Пусть рядом будут близкие, а в доме — тепло и уют.</span></span></div>" +
      railHTML("Тёплый хлеб из печи", "Мок-подборка из каталога", RAIL_A, "catalog.html?cat=bread") +
      gridHTML("Выпечка и сладкое", GRID_1) +
      (saleIds.length ? '<div id="sale">' + railHTML("Скидки недели", "Цены уже со скидкой", saleIds, "") + "</div>" : "") +
      railHTML("К столу", "Мок-подборка из каталога", RAIL_B, "catalog.html?cat=table") +
      gridHTML("Всё для вас", GRID_2) +
      '<p class="demo v-demo">Демо-версия: цены, рейтинги, подборки и адрес — мок-данные.</p>'
    );
  }

  function mountShowcase() {
    const root = document.querySelector("main.home-main");
    if (!root || !document.body.classList.contains("home")) return;
    root.setAttribute("data-vitrina", "");
    root.innerHTML =
      '<div class="vitrina">' +
      '<div class="v-search-wrap"><label class="v-search">' + ICO.search +
      '<input type="search" data-v-in placeholder="Искать хлеб и выпечку" aria-label="Искать хлеб и выпечку" autocomplete="off" enterkeyhint="search">' +
      '<button type="button" class="v-search-x" data-v-x aria-label="Очистить поиск" hidden>×</button></label></div>' +
      '<div data-v-base>' + showcaseHTML() + "</div>" +
      '<section class="v-res" data-v-res hidden></section>' +
      "</div>";

    const inp = root.querySelector("[data-v-in]");
    const clear = root.querySelector("[data-v-x]");
    const base = root.querySelector("[data-v-base]");
    const res = root.querySelector("[data-v-res]");
    function run() {
      const q = norm(inp.value).trim();
      clear.hidden = !inp.value;
      if (!q) {
        res.hidden = true;
        res.innerHTML = "";
        base.hidden = false;
        return;
      }
      const ids = H.ORDER.filter(function (id) {
        const p = H.P[id];
        return p && norm(p.t + " " + (p.nameDe || "") + " " + (p.s || "") + " " + (p.cat || "")).indexOf(q) >= 0;
      });
      base.hidden = true;
      res.hidden = false;
      res.innerHTML =
        '<p class="lead find-count">' +
        (ids.length ? "Найдено: " + ids.length : "Ничего не нашли по запросу «" + esc(inp.value.trim()) + "»") +
        "</p>" +
        (ids.length ? '<div class="grid v-grid">' + ids.map(H.cardHTML).join("") + "</div>" : "");
      if (w.HlebnoQuick) w.HlebnoQuick.paint();
    }
    inp.addEventListener("input", run);
    clear.addEventListener("click", function () {
      inp.value = "";
      run();
      inp.focus();
    });
    const jump = root.querySelector("[data-sale-jump]");
    if (jump) {
      jump.addEventListener("click", function (e) {
        const t = root.querySelector("#sale");
        if (!t) return;
        e.preventDefault();
        t.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
    if (w.HlebnoQuick) w.HlebnoQuick.paint();
  }

  /* Мобильная шапка главной и каталога: слева крупное «ладно.» и под ним подпись адреса, справа пусто — строка адреса занимает всю ширину. */
  function mountHeader() {
    const hdr = document.querySelector("header.hdr .hdr-in");
    if (!hdr) return;
    const home = document.body.classList.contains("home") || !!document.querySelector("[data-menu]");
    let brand = hdr.querySelector(".v-brand");
    let pill = hdr.querySelector(".v-addr");
    if (home && !brand) {
      brand = document.createElement("div");
      brand.className = "v-brand";
      const logo = document.createElement("a");
      logo.className = "logo v-logo";
      logo.href = "index.html";
      logo.innerHTML = 'ладно<span class="brand-dot">.</span>';
      pill = document.createElement("a");
      pill.href = "delivery.html";
      pill.className = "v-addr";
      pill.setAttribute("aria-label", "Адрес доставки, мок");
      brand.appendChild(logo);
      brand.appendChild(pill);
      hdr.insertBefore(brand, hdr.firstChild);
    }
    if (pill) {
      pill.innerHTML =
        '<span class="v-addr-a">' + ICO.pin + "<span>" + esc(curAddr()) + "</span>" +
        '<span class="v-addr-m" aria-hidden="true">· 15–30 мин · мок</span>' + ICO.chev + "</span>";
    }
    mountActiveOrder();
  }

  /* Компактный Liquid Glass индикатор активного заказа в правом верхнем углу главной */
  let activeOrderBound = false;
  function isOrderActive(o) {
    if (!o) return false;
    const C = w.HlebnoCart;
    const osSt = String(o.osStatus || o.status || "").toUpperCase();
    if (o.cancelled || osSt === "CANCELLED" || osSt === "DONE") return false;
    const st = C && C.orderStage ? C.orderStage(o) : (typeof o.stage === "number" ? o.stage : 3);
    return st >= 0 && st < 3;
  }
  function findActiveOrder() {
    const C = w.HlebnoCart;
    if (!C) return null;
    const list = (C.orders ? C.orders() : []) || [];
    const candidates = list.slice();
    const last = C.lastOrder ? C.lastOrder() : null;
    if (last && !candidates.some(function (x) {
      return x && String(x.osId || x.id) === String(last.osId || last.id);
    })) {
      candidates.push(last);
    }
    const active = candidates.filter(isOrderActive);
    if (!active.length) return null;
    active.sort(function (a, b) { return (Number(b.at) || 0) - (Number(a.at) || 0); });
    return active[0];
  }
  function shortOrderStatus(order) {
    const C = w.HlebnoCart;
    const st = C && C.orderStage ? C.orderStage(order) : (typeof order.stage === "number" ? order.stage : 0);
    if (st <= 0) return "Принят";
    if (st === 1) return "Печём";
    if (st === 2) {
      const lbl = String(order.osStatusLabel || "");
      if (order.method === "pickup" || /готов/i.test(lbl)) return "Готов";
      return "В пути";
    }
    return "В работе";
  }
  function mountActiveOrder() {
    const hdr = document.querySelector("header.hdr .hdr-in");
    if (!hdr) return;
    const isHome = document.body.classList.contains("home");
    const order = isHome ? findActiveOrder() : null;
    const existingMob = hdr.querySelector('[data-home-active-order="mob"]');
    const existingDesk = hdr.querySelector('[data-home-active-order="desk"]');
    if (!activeOrderBound) {
      activeOrderBound = true;
      w.addEventListener("hlebno:orders", mountActiveOrder);
      w.addEventListener("hlebno:auth", mountActiveOrder);
      w.addEventListener("storage", function (e) {
        if (!e || !e.key || e.key === "hlebno-orders-by-user-v1" || e.key === "hlebno-auth-v1") {
          mountActiveOrder();
        }
      });
    }
    if (!order) {
      if (existingMob) existingMob.remove();
      if (existingDesk) existingDesk.remove();
      hdr.classList.remove("has-active-ord");
      return;
    }
    const href = "order.html?id=" + encodeURIComponent(order.id);
    const status = shortOrderStatus(order);
    const code = String(order.code || ("#" + order.id));
    const aria = "Активный заказ " + code + ": " + status + ". Открыть статус";

    let mob = existingMob;
    if (!mob) {
      mob = document.createElement("a");
      mob.className = "v-ord-pill v-ord-pill--mob";
      mob.setAttribute("data-home-active-order", "mob");
      hdr.appendChild(mob);
    }
    mob.href = href;
    mob.setAttribute("aria-label", aria);
    mob.innerHTML =
      '<span class="v-ord-dot" aria-hidden="true"></span>' +
      '<span class="v-ord-txt">' + esc(status) + "</span>" +
      ICO.chevRight;
    hdr.classList.add("has-active-ord");

    const tools = hdr.querySelector(".tools");
    if (tools) {
      let desk = existingDesk;
      if (!desk) {
        desk = document.createElement("a");
        desk.className = "v-ord-pill v-ord-pill--desk";
        desk.setAttribute("data-home-active-order", "desk");
        tools.insertBefore(desk, tools.firstChild);
      }
      desk.href = href;
      desk.setAttribute("aria-label", aria);
      desk.innerHTML =
        '<span class="v-ord-dot" aria-hidden="true"></span>' +
        '<span class="v-ord-txt">' + esc(status) + "</span>" +
        '<span class="v-ord-sep" aria-hidden="true">·</span>' +
        '<span class="v-ord-code">' + esc(code) + "</span>" +
        ICO.chevRight;
    }

  }

  /* Верхний поиск прячется при прокрутке вниз и появляется при прокрутке вверх.
     Главная прокручивается окном, каталог на телефоне — внутри .mob-scroll.
     Нижняя навигация меняет страницы без перезагрузки, а .mob-scroll создаётся или снимается
     уже ПОСЛЕ mount(), поэтому контейнер прокрутки нельзя запоминать один раз: слушаем scroll
     на document в фазе перехвата (scroll не всплывает) и каждый раз берём текущий контейнер. */
  let searchHideBound = false;
  let searchWrap = null;
  let lastY = 0;
  let ticking = false;
  function currentSearchWrap() {
    if (document.body.classList.contains("home")) return document.querySelector(".v-search-wrap");
    return document.querySelector("[data-menu]") ? document.querySelector("[data-find]") : null;
  }
  function scrollPos(wrap) {
    const ms = document.querySelector(".mob-scroll");
    if (ms && wrap && ms.contains(wrap) && getComputedStyle(ms).overflowY !== "visible") return ms.scrollTop;
    return window.scrollY || window.pageYOffset || 0;
  }
  function busy(wrap) {
    const b = document.body.classList;
    if (b.contains("s2-search-open") || b.contains("s2-lock") || b.contains("sheet-open") || b.contains("nav-open") || b.contains("cab-sheet-open")) return true;
    const a = document.activeElement;
    return !!(a && wrap.contains(a));
  }
  function updateSearchHide() {
    ticking = false;
    const wrap = currentSearchWrap();
    if (!wrap) return;
    if (wrap !== searchWrap) { /* страница сменилась без перезагрузки */
      searchWrap = wrap;
      lastY = Math.max(0, scrollPos(wrap));
      wrap.classList.remove("is-search-hidden");
      return;
    }
    const raw = scrollPos(wrap);
    if (raw < 0) { wrap.classList.remove("is-search-hidden"); lastY = 0; return; } /* резиновая прокрутка iOS */
    const y = raw;
    const dy = y - lastY;
    if (busy(wrap) || y <= 12) { wrap.classList.remove("is-search-hidden"); lastY = y; return; }
    if (dy > 6 && y > 24) { wrap.classList.add("is-search-hidden"); lastY = y; }
    else if (dy < -6) { wrap.classList.remove("is-search-hidden"); lastY = y; }
    /* мелкие сдвиги копим, lastY не меняем */
  }
  const onSearchScroll = function (e) {
    const t = e.target;
    /* прокрутка внутри шторок, меню и каруселей не считается */
    if (t && t !== document && t !== window && !(t.classList && t.classList.contains("mob-scroll")) && t !== document.scrollingElement) return;
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updateSearchHide);
  };
  function mountSearchHide() {
    const wrap = currentSearchWrap();
    if (wrap && wrap !== searchWrap) {
      searchWrap = wrap;
      wrap.classList.remove("is-search-hidden");
      lastY = Math.max(0, scrollPos(wrap));
    }
    if (searchHideBound) return;
    searchHideBound = true;
    document.addEventListener("scroll", onSearchScroll, { passive: true, capture: true });
    window.addEventListener("pageshow", function () {
      const w2 = currentSearchWrap();
      if (!w2) return;
      searchWrap = w2;
      lastY = Math.max(0, scrollPos(w2));
      if (lastY <= 12) w2.classList.remove("is-search-hidden");
    });
    document.addEventListener("focusin", function (e) {
      const w2 = currentSearchWrap();
      if (w2 && w2.contains(e.target)) w2.classList.remove("is-search-hidden");
    });
  }
  function mount() {
    mountHeader();
    mountShowcase();
    mountSearchHide();
    if (document.body.classList.contains("home") && w.HlebnoOS && w.HlebnoOS.startOrderPolling) {
      w.HlebnoOS.startOrderPolling();
    }
  }
  w.HlebnoHome = { mount: mount };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountHeader);
  else mountHeader();
  mountShowcase();
  mountSearchHide();
})(window);
