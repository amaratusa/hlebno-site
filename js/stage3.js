/* Редизайн, этап 3: профиль, корзина с чекбоксами и «Вы смотрели», допродажи «Ничего не забыли?», одностраничное оформление. */
(function (w) {
  const H = w.HLEBNO;
  const C = w.HlebnoCart;
  if (!H || !C) return;

  const OFF_KEY = "hlebno-cart-off-v1"; /* sessionStorage: снятые галочки в корзине */
  const VIEW_KEY = "hlebno-viewed-v1"; /* localStorage: история открытых товаров */
  const OPTS_KEY = "hlebno-checkout-opts-v1"; /* sessionStorage: доставка, чаевые, оплата, тумблеры */
  const UPSELL_KEY = "hlebno-upsell-from-v1"; /* sessionStorage: товары, которые добавили на экране допродаж */
  const DEMO_BONUS = 150; /* мок-баланс для демо-профиля без входа */

  const ICO = {
    back: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    chev: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    pin: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    gift: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M5 12v9h14v-9"/><path d="M12 8s-1-5-4-5a2 2 0 0 0 0 4M12 8s1-5 4-5a2 2 0 0 1 0 4"/></svg>',
    star: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z"/></svg>',
    orders: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    heart: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2Z"/></svg>',
    gear: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg>',
    truck: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
    chat: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/></svg>',
    user: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    sbp: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 5.5 8 8v3.2L4 13.4V5.5Z" fill="#C34D25"/><path d="M9.3 8.8 13 11l-2.4 1.4v-2.1L9.3 8.8Z" fill="#F4EFE6"/><path d="M4 10.6 8 12.8 20 5.6 16 3.4 4 10.6Z" fill="currentColor" opacity=".85"/><path d="M4 13.4 16 20.6 20 18.4 8 11.2 4 13.4Z" fill="currentColor" opacity=".6"/></svg>',
    card: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/></svg>',
    cash: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/></svg>',
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function money(n) { return H.money(Math.round(n)); }
  function ssGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* мок */ } }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* мок */ } }
  function jparse(s, fb) { try { const v = JSON.parse(s); return v == null ? fb : v; } catch (e) { return fb; } }
  function plural(n, one, few, many) {
    const a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return one;
    if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return few;
    return many;
  }
  function pageName() {
    return (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
  }
  function param(name) { return new URLSearchParams(location.search).get(name); }

  /* ——— История просмотров ——— */
  function viewed() {
    const v = jparse(lsGet(VIEW_KEY), []);
    return Array.isArray(v) ? v.filter(function (id) { return H.P[id]; }) : [];
  }
  function remember(id) {
    if (!id || !H.P[id]) return;
    const list = [id].concat(viewed().filter(function (x) { return x !== id; })).slice(0, 12);
    lsSet(VIEW_KEY, JSON.stringify(list));
    refreshViewed();
  }
  /* Перерисовать блоки «Вы смотрели» на текущей странице без перезагрузки. */
  function refreshViewed() {
    if (document.querySelector("[data-cart]") && document.querySelector(".s3-viewed")) renderCart();
  }
  w.addEventListener("pageshow", function (e) { if (e.persisted) refreshViewed(); });
  w.addEventListener("storage", function (e) { if (e.key === VIEW_KEY) refreshViewed(); });
  function hookPv() {
    const S2 = w.HlebnoStage2;
    if (!S2 || !S2.openPv || S2.__s3view) return;
    const orig = S2.openPv;
    S2.openPv = function (id) { remember(id); return orig.apply(this, arguments); };
    S2.__s3view = true;
  }
  if (pageName() === "product") remember(param("id"));

  /* ——— Выбор позиций в корзине ——— */
  function offSet() {
    const v = jparse(ssGet(OFF_KEY), []);
    return Array.isArray(v) ? v : [];
  }
  function setOff(list) { ssSet(OFF_KEY, JSON.stringify(list)); }
  function isSel(id) { return offSet().indexOf(id) < 0; }
  function selLines() { return C.lines().filter(function (l) { return isSel(l.id); }); }
  function selCount() { return selLines().reduce(function (s, l) { return s + l.qty; }, 0); }
  function selSub() { return selLines().reduce(function (s, l) { return s + l.sum; }, 0); }
  function selSave() {
    return selLines().reduce(function (s, l) {
      const p = l.product;
      return s + (p.old && p.old > p.p ? (p.old - p.p) * l.qty : 0);
    }, 0);
  }

  /* ——— Шапка страницы: назад + заголовок ——— */
  function topHTML(title, backHref, backAttr) {
    return '<div class="s3-top">' +
      '<a class="s3-back" href="' + backHref + '"' + (backAttr || "") + ' aria-label="Назад">' + ICO.back + "</a>" +
      '<h1 class="s3-title">' + title + "</h1><span class=\"s3-top-sp\" aria-hidden=\"true\"></span></div>";
  }

  /* Лента карточек (быстрый просмотр шторкой, сердечко и счётчик — из карточки каталога). */
  function railHTML(title, ids, cls) {
    if (!ids.length) return "";
    return '<section class="s3-rail-sec ' + (cls || "") + '"><h2 class="s3-h2">' + title + '</h2><div class="s3-rail">' +
      ids.map(H.cardHTML).join("") + "</div></section>";
  }
  function viewedIds() {
    const v = viewed();
    if (v.length) return v.slice(0, 8);
    const mock = ["croissant", "focaccia", "cinnamon-roll", "cheese", "bruschetta", "sourdough"];
    return mock.filter(function (id) { return H.P[id]; });
  }
  function paintQuick() { if (w.HlebnoQuick) w.HlebnoQuick.paint(); }

  /* ——————————————————— 1. Профиль ——————————————————— */
  const PICO = {
    qr: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM20 14h1M14 20h1M18 18h3v3"/></svg>',
    chev: '<svg class="pf-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
    out: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>',
  };
  function pluralRu(n, one, few, many) { return plural(n, one, few, many); }
  function renderProfile() {
    const root = document.querySelector("[data-cabinet]");
    if (!root) return;
    const user = C.auth();
    const L = w.HlebnoLoyalty;
    let bonus = DEMO_BONUS, levelName = "Свой", levelPct = 5, orders = [], view = null;
    if (user) {
      if (C.ensureDemoOrders) C.ensureDemoOrders();
      if (C.settleLoyalty) C.settleLoyalty();
      view = L && L.state ? L.state(user) : null;
      bonus = view ? view.bonus || 0 : 0;
      levelName = view && view.level ? view.level.name : levelName;
      levelPct = view && view.level ? view.level.pct : levelPct;
      orders = C.orders() || [];
    }
    /* Заказ «в работе» — первый заказ, который ещё не доставлен (этап < 3). */
    const active = orders.filter(function (o) {
      return C.orderStage ? C.orderStage(o) < 3 : false;
    })[0];
    const login = function (href) { return user ? href : "login.html?next=" + encodeURIComponent(href); };

    /* Шапка профиля */
    const settingsHref = login("settings.html");
    const gearBtn = '<a class="pf-gear" href="' + settingsHref + '" aria-label="Настройки">' + ICO.gear + "</a>";
    const who = user
      ? '<div class="pf-head"><span class="pf-ava" aria-hidden="true">' + esc((user.name || "П").trim().charAt(0).toUpperCase()) + "</span>" +
        '<span class="pf-who"><b>' + esc(user.name || "Профиль") + "</b><span class=\"pf-phone\">" +
        esc(user.phone && C.formatPhone ? C.formatPhone(user.phone) : "Демо-аккаунт") + "</span>" +
        '<span class="pf-club"><i aria-hidden="true"></i>карта ладно<span class="brand-dot">.</span> · уровень ' + esc(levelName) + "</span></span>" +
        gearBtn + "</div>"
      : '<div class="pf-head"><span class="pf-ava is-guest" aria-hidden="true">' + ICO.user + "</span>" +
        '<span class="pf-who"><b>Демо-профиль</b><span class="pf-phone">Войдите, чтобы видеть заказы и бонусы</span></span>' +
        '<a class="s3-login" href="login.html?next=profile.html">Войти</a></div>';

    /* Карта лояльности «карта ладно.» */
    let progHTML;
    const SEG = 20;
    function segBar(pct) {
      const filled = pct >= 100 ? SEG : pct > 0 ? Math.max(1, Math.round(pct / 100 * SEG)) : 0;
      let h = '<span class="pf-segs" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '" aria-label="Прогресс до следующего уровня">';
      for (let i = 0; i < SEG; i++) h += '<i class="' + (i < filled ? "is-on" : "") + '"></i>';
      return h + "</span>";
    }
    if (view) {
      const pct = view.next ? Math.round(view.progress) : 100;
      progHTML = '<span class="pf-loy-prow"><span class="pf-tag">' + (view.next ? "До уровня «" + esc(view.next.name) + "»" : "Максимальный уровень") + '</span><span class="pf-loy-ppct">' + pct + "%</span></span>" +
        segBar(pct) +
        '<span class="pf-loy-hint">' + esc(view.hint) + "</span>";
    } else {
      progHTML = '<span class="pf-loy-prow"><span class="pf-tag">Прогресс</span></span>' + segBar(0) +
        '<span class="pf-loy-hint">Войдите, чтобы копить бонусы · мок</span>';
    }
    const qrBtn = user
      ? '<span class="pf-loy-qr">' + PICO.qr + "<span>QR на кассе</span></span>"
      : '<a class="pf-loy-qr" href="login.html?next=profile.html">' + PICO.qr + "<span>Войти</span></a>";
    const loyLevelId = view && view.level ? view.level.id : user ? "myakish" : "korochka";
    const loyIdx = { myakish: "01", korochka: "02", zakvaska: "03" }[loyLevelId] || "01";
    const loyTech = (function () {
      let dots = "";
      for (let y = 8; y <= 400; y += 10) for (let x = 6; x <= 640; x += 10) dots += "M" + x + " " + y + "h.01";
      let ticks = "";
      for (let x = 20; x <= 620; x += 10) ticks += "M" + x + " 0v" + (x % 50 === 20 ? 7 : 3.5);
      return '<span class="pf-loy-tech" aria-hidden="true"><svg viewBox="0 0 640 400" preserveAspectRatio="none" focusable="false">' +
        '<path class="pf-loy-dots" d="' + dots + '" stroke-width="1.2" stroke-linecap="round" fill="none"/>' +
        '<path class="pf-loy-ticks" d="' + ticks + '" stroke-width=".8" fill="none"/>' +
        '<g class="pf-loy-cross" stroke-width=".8" fill="none"><path d="M470 150h12M476 144v12"/><path d="M150 250h12M156 244v12"/></g>' +
        "</svg></span>";
    })();
    const loyChip = '<span class="pf-loy-chip" aria-hidden="true"><svg viewBox="0 0 34 26" focusable="false">' +
      '<rect class="pf-chip-body" x=".6" y=".6" width="32.8" height="24.8" rx="4.2"/>' +
      '<g class="pf-chip-lines" fill="none" stroke-width="1"><path d="M0 8.6h10.5M0 17.4h10.5M23.5 8.6H34M23.5 17.4H34"/>' +
      '<path d="M10.5 0v26M23.5 0v26"/><rect x="10.5" y="8.6" width="13" height="8.8" rx="1.6"/></g></svg></span>';
    const loyNfc = '<span class="pf-loy-nfc" aria-hidden="true"><svg viewBox="0 0 20 20" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">' +
      '<circle cx="3" cy="10" r="1.2" fill="currentColor" stroke="none"/><path d="M7 6.2a5.4 5.4 0 0 1 0 7.6"/>' +
      '<path d="M10.4 3.4a9.4 9.4 0 0 1 0 13.2"/><path d="M13.8 .8a13.2 13.2 0 0 1 0 18.4"/></svg></span>';
    const loyTag = user ? "button" : "div";
    const loyaltyCard = "<" + loyTag + (user ? ' type="button" data-s3-qr aria-label="карта ладно., уровень «' + esc(levelName) + '», демо. Показать QR для кассы"' : "") + ' class="pf-loy is-' + loyLevelId + '">' + loyTech +
      '<span class="pf-loy-top"><span class="pf-loy-brand">ладно<span class="brand-dot">.</span></span>' +
      '<span class="pf-loy-badge">' + esc(levelName) + " · " + levelPct + "%</span>" +
      '<span class="pf-loy-idx" aria-hidden="true">CARD // <b>' + loyIdx + "</b></span>" +
      (view && view.last4 ? '<span class="pf-loy-num">•••• ' + esc(view.last4) + "</span>" : '<span class="pf-loy-num">Демо</span>') + "</span>" +
      '<span class="pf-loy-hw">' + loyChip + loyNfc + '<span class="pf-loy-hwtxt">карта ладно<span class="brand-dot">.</span> · LOYALTY CARD</span></span>' +
      '<span class="pf-loy-mid"><span class="pf-loy-bal"><small>Баланс бонусов</small><b>' + money(bonus) + "</b>" +
      '<span class="pf-loy-lvl">Кешбэк ' + levelPct + "% с каждого заказа" + (user ? "" : " · мок") + "</span></span>" +
      qrBtn + "</span>" +
      '<span class="pf-loy-prog">' + progHTML + "</span>" +
      "</" + loyTag + ">";

    /* Активный заказ или промо первого заказа */
    let orderCard;
    if (active) {
      const stage = C.orderStage(active);
      const names = C.STAGES || ["Принят", "Печём", "В пути", "Доставлен"];
      const pickup = active.method === "pickup";
      let steps = '<span class="pf-steps" aria-hidden="true">';
      names.forEach(function (n, i) {
        steps += '<span class="pf-step' + (i < stage ? " is-done" : i === stage ? " is-on" : "") + '"><i></i><em><u>0' + (i + 1) + "</u>" + esc(n) + "</em></span>";
      });
      steps += "</span>";

      orderCard = '<a class="pf-order" href="order.html?id=' + encodeURIComponent(active.id) + '" aria-label="Заказ ' + esc(active.code || active.id) + ", " + esc(names[stage]) + '. Открыть">' +
        '<span class="pf-order-top"><span class="pf-tag">01 · Заказ</span><span class="pf-live"><i aria-hidden="true"></i>' + (pickup ? "Самовывоз" : "В работе") + "</span>" +
        '<span class="pf-order-go" aria-hidden="true">' + PICO.chev + "</span></span>" +
        '<span class="pf-order-main"><b class="pf-order-code">' + esc(active.code || active.id) + '</b><span class="pf-order-stage">' + esc(names[stage]) + "<small>этап " + (stage + 1) + " из " + names.length + "</small></span></span>" +
        steps + "</a>";
    } else {
      orderCard = '<a class="pf-order pf-first" href="catalog.html"><span class="pf-first-ico" aria-hidden="true">' + ICO.gift + "</span>" +
        '<span class="pf-first-txt"><b>Первый заказ</b><span>−15% по промокоду ладно. · мок</span></span>' +
        '<span class="pf-order-go" aria-hidden="true">' + PICO.chev + "</span></a>";
    }

    const favs = jparse(lsGet("hlebno-favs-v1"), []);
    const favIds = (Array.isArray(favs) ? favs : []).filter(function (id) { return H.P[id]; });
    const showFav = param("fav") === "1";
    const showOrders = param("orders") === "1";

    const tile = function (ico, label, sub, attrs, idx, badge) {
      return '<a class="pf-tile" ' + attrs + '><span class="pf-tile-top"><span class="pf-tile-ico" aria-hidden="true">' + ico + "</span>" +
        (badge ? '<span class="pf-tile-badge">' + badge + "</span>" : '<span class="pf-tile-idx">' + idx + "</span>") + "</span>" +
        '<span class="pf-tile-txt"><b>' + label + "</b><span>" + sub + "</span></span></a>";
    };
    const nOrders = orders.length;
    const bento =
      tile(ICO.orders, "Мои заказы", user ? (nOrders ? "История и повтор" : "Пока нет заказов") : "Войдите, чтобы видеть", 'href="' + login("profile.html?orders=1") + '"', "01", user && nOrders ? String(nOrders) : "") +
      tile(ICO.heart, "Избранное", favIds.length ? favIds.length + " " + pluralRu(favIds.length, "товар", "товара", "товаров") : "Пока пусто", 'href="profile.html?fav=1" data-s3-fav', "02", favIds.length ? String(favIds.length) : "") +
      tile(ICO.pin, "Адреса доставки", "Куда привезти", 'href="#" data-s3-addr role="button"', "03") +
      tile(ICO.gear, "Настройки", "Данные и вход", 'href="' + settingsHref + '"', "04");

    const row = function (ico, label, attrs, cls) {
      return '<a class="pf-row' + (cls ? " " + cls : "") + '" ' + attrs + '><span class="pf-row-ico" aria-hidden="true">' + ico + "</span><span class=\"pf-row-txt\">" + label + "</span>" + PICO.chev + "</a>";
    };
    const more =
      row(ICO.truck, "Доставка и оплата", 'href="delivery.html"') +
      row(ICO.chat, "Контакты", 'href="contacts.html"') +
      row(user ? PICO.out : ICO.user, user ? "Выйти" : "Войти", user ? 'href="index.html" data-logout' : 'href="login.html?next=profile.html"', user ? "is-exit" : "");

    let rail;
    if (showOrders && user) {
      const names = C.STAGES || ["Принят", "Печём", "В пути", "Доставлен"];
      const rows = orders.length
        ? orders.map(function (o) {
            const st = C.orderStage ? C.orderStage(o) : 3;
            const d = new Date(o.at).toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
            const n = (o.items || []).reduce(function (s, it) { return s + (it.qty || 0); }, 0);
            return '<a class="pf-orow" href="order.html?id=' + encodeURIComponent(o.id) + '">' +
              '<span class="pf-orow-code' + (st < 3 ? " is-live" : "") + '">' + esc(o.code || o.id) + "</span>" +
              '<span class="pf-orow-txt"><b>' + esc(d) + " · " + money(o.total || 0) + "</b><span>" + esc(names[st] || "") + " · " + n + " " + pluralRu(n, "позиция", "позиции", "позиций") + "</span></span>" +
              PICO.chev + "</a>";
          }).join("")
        : '<p class="s3-empty-note pf-orempty">Заказов пока нет. Когда оформите — они появятся здесь.</p>';
      rail = '<section class="s3-rail-sec pf-orders" id="orders"><div class="pf-ohead"><h2 class="s3-h2">Мои заказы</h2><a class="pf-oback" href="profile.html">← Профиль</a></div>' +
        '<div class="pf-olist">' + rows + "</div>" +
        '<p class="demo pf-odemo">История хранится в этом браузере. Демо</p></section>';
    } else if (showFav) {
      rail = favIds.length
        ? railHTML("Избранное", favIds)
        : '<section class="s3-rail-sec"><h2 class="s3-h2">Избранное</h2><p class="s3-empty-note">Пока пусто. Нажмите сердечко на карточке товара.</p></section>';
    } else {
      const rec = ["croissant-pistachio", "focaccia", "berry-tart", "sourdough", "cheese", "cinnamon-roll"].filter(function (id) { return H.P[id]; });
      rail = railHTML("Подобрали для вас", rec);
    }

    root.innerHTML =
      '<div class="s3 s3-profile pf">' + topHTML("Профиль", "index.html", " data-s3-back") +
      who +
      '<div class="pf-cols"><div class="pf-col-main">' +
      loyaltyCard +
      orderCard +
      '</div><div class="pf-col-side">' +
      '<section class="s3-psec pf-sec"><h2 class="s3-h2">Для вас</h2><div class="pf-bento">' + bento + "</div></section>" +
      '<section class="s3-psec pf-sec"><h2 class="s3-h2">Дополнительно</h2><div class="pf-list">' + more + "</div></section>" +
      "</div></div>" +
      rail +
      '<p class="s3-demo">Демо: профиль, бонусы и акции — демонстрационные.</p></div>';
    /* ui.js вешает выход до отрисовки профиля — привязываем динамическую ссылку здесь. */
    root.querySelectorAll("[data-logout]").forEach(function (a) {
      if (a.__pfLogout) return;
      a.__pfLogout = true;
      a.addEventListener("click", function (e) {
        e.preventDefault();
        C.logout();
        w.location.href = "index.html";
      });
    });
    paintQuick();
  }

  /* ——————————————————— 2. Корзина и 3. допродажи ——————————————————— */
  const STOCK = { croissant: 3, focaccia: 5, "berry-tart": 2, bruschetta: 4, cheese: 3 };
  function stockHTML(id) {
    const p = H.P[id];
    let n = STOCK[id];
    if (p && p.st === "low") n = n || 3;
    return n ? '<span class="s3-stock">Осталось ' + n + " шт</span>" : "";
  }

  function cartRowHTML(l) {
    const on = isSel(l.id);
    const id = l.id;
    return '<div class="s3-line' + (on ? "" : " is-off") + '" data-line="' + id + '">' +
      '<button type="button" class="s3-check" role="checkbox" aria-checked="' + (on ? "true" : "false") + '" data-s3-sel="' + id + '" aria-label="Выбрать: ' + esc(l.product.t) + '"><span>' + ICO.check + "</span></button>" +
      '<a class="s3-line-ph" href="product.html?id=' + id + '"><img src="' + H.img(id) + '" alt="' + esc(l.product.t) + '"></a>' +
      '<div class="s3-line-mid"><a class="s3-line-name" href="product.html?id=' + id + '">' + esc(l.product.t) + "</a>" +
      '<span class="s3-line-meta">' + esc(l.product.u || "") + "</span>" + stockHTML(id) +
      '<span class="s3-line-price"><b>' + money(l.sum) + "</b>" + (H.discount(id) ? "<s>" + money(l.product.old * l.qty) + "</s>" : "") + "</span></div>" +
      '<div class="s3-step" role="group" aria-label="Количество">' +
      '<button type="button" data-s3-q="' + id + ":" + (l.qty - 1) + '" aria-label="Убрать">−</button><b>' + l.qty + "</b>" +
      '<button type="button" data-s3-q="' + id + ":" + (l.qty + 1) + '" aria-label="Добавить">+</button></div></div>';
  }

  function stickyHTML(left, btn) {
    return '<div class="s3-sticky"><div class="s3-sticky-in">' + left + btn + "</div></div>";
  }

  function renderCart() {
    const root = document.querySelector("[data-cart]");
    if (!root) return;
    if (param("step") === "upsell" && C.lines().length) { renderUpsell(); return; }
    document.body.classList.remove("s3-upsell");
    const lines = C.lines();
    const viewedRail = railHTML(viewed().length ? "Вы смотрели" : "Вы смотрели <small>мок</small>", viewedIds(), "s3-viewed");
    if (!lines.length) {
      root.innerHTML = '<div class="s3 s3-cart">' + topHTML("Корзина", "catalog.html", " data-s3-back") +
        '<section class="s3-empty"><h2>Корзина пуста</h2><p>Добавьте хлеб или выпечку — и вернитесь сюда оформить заказ.</p><a class="btn" href="catalog.html">Смотреть каталог</a></section>' +
        viewedRail + "</div>";
      document.body.classList.remove("s3-has-sticky");
      paintQuick();
      return;
    }
    const all = lines.every(function (l) { return isSel(l.id); });
    const n = selCount();
    const sub = selSub();
    const save = selSave();
    root.innerHTML =
      '<div class="s3 s3-cart">' + topHTML("Корзина", "catalog.html", " data-s3-back") +
      '<div class="s3-selbar"><button type="button" class="s3-all" role="checkbox" aria-checked="' + (all ? "true" : "false") + '" data-s3-all>' +
      '<span class="s3-check-sm' + (all ? " is-on" : "") + '">' + ICO.check + "</span><span>Выбрать все</span></button>" +
      '<span class="s3-seln">' + (n ? "Выбрано " + n + " " + plural(n, "товар", "товара", "товаров") : "Ничего не выбрано") + "</span></div>" +
      '<div class="s3-lines">' + lines.map(cartRowHTML).join("") + "</div>" +
      '<div class="s3-sumbox"><div class="s3-row"><span>Товары (' + n + ")</span><span>" + money(sub) + "</span></div>" +
      (save ? '<div class="s3-row s3-save"><span>Скидка по акции</span><span>−' + money(save) + "</span></div>" : "") +
      '<div class="s3-row"><span>Доставка</span><span>рассчитаем при оформлении</span></div></div>' +
      viewedRail +
      stickyHTML('<div class="s3-sticky-sum"><b>' + money(sub) + "</b><span>" + (save ? "скидка −" + money(save) : n + " " + plural(n, "товар", "товара", "товаров")) + "</span></div>",
        n ? '<a class="s3-cta" href="cart.html?step=upsell" data-s3-go-upsell>Продолжить</a>' : '<span class="s3-cta is-off" aria-disabled="true">Продолжить</span>') +
      "</div>";
    document.body.classList.add("s3-has-sticky");
    paintQuick();
  }

  const COMPL = ["Выпечка", "Сладкое", "Напитки", "Сыры", "К столу", "Завтраки"];
  function upsellIds() {
    const inCart = C.items();
    const from = jparse(ssGet(UPSELL_KEY), []);
    const extra = Array.isArray(from) ? from : [];
    let ids = H.ORDER.filter(function (id) {
      const p = H.P[id];
      if (!p || p.st === "out") return false;
      if (!inCart[id] && COMPL.indexOf(p.cat) >= 0) return true;
      return extra.indexOf(id) >= 0 && !!inCart[id];
    });
    if (ids.length < 4) {
      H.ORDER.forEach(function (id) {
        const p = H.P[id];
        if (p && p.st !== "out" && !inCart[id] && ids.indexOf(id) < 0) ids.push(id);
      });
    }
    return ids;
  }
  function renderUpsell() {
    const root = document.querySelector("[data-cart]");
    if (!root) return;
    document.body.classList.add("s3-upsell");
    if (ssGet(UPSELL_KEY) == null) {
      ssSet(UPSELL_KEY, "[]");
    }
    const ids = upsellIds();
    const n = selCount();
    const sub = selSub();
    root.innerHTML =
      '<div class="s3 s3-up s3-anim">' + topHTML("Ничего не забыли?", "cart.html", " data-s3-back-cart") +
      '<p class="s3-up-lead">Добавьте к заказу выпечку, сыры или напитки</p>' +
      '<div class="grid v-grid s3-up-grid">' + ids.map(H.cardHTML).join("") + "</div>" +
      stickyHTML('<div class="s3-sticky-sum"><b data-s3-up-sum>' + money(sub) + '</b><span data-s3-up-n>' + n + " " + plural(n, "товар", "товара", "товаров") + "</span></div>",
        n ? '<a class="s3-cta" href="checkout.html">Оформить</a>' : '<span class="s3-cta is-off" aria-disabled="true">Оформить</span>') +
      "</div>";
    document.body.classList.add("s3-has-sticky");
    paintQuick();
  }
  function paintUpsellSticky() {
    const b = document.querySelector("[data-s3-up-sum]");
    if (!b) return;
    const n = selCount();
    b.textContent = money(selSub());
    const s = document.querySelector("[data-s3-up-n]");
    if (s) s.textContent = n + " " + plural(n, "товар", "товара", "товаров");
  }

  /* ——————————————————— 4. Оформление ——————————————————— */
  const TIPS = [0, 50, 100, 200];
  const PAYS = [
    { id: "sbp", t: "СБП", ico: ICO.sbp },
    { id: "card", t: "Картой онлайн", ico: ICO.card },
    { id: "cash", t: "При получении", ico: ICO.cash },
  ];
  function opts() {
    const o = jparse(ssGet(OPTS_KEY), {}) || {};
    return {
      speed: o.speed === "std" ? "std" : "fast",
      pickup: !!o.pickup,
      door: !!o.door,
      bag: o.bag !== false,
      tip: TIPS.indexOf(o.tip) >= 0 ? o.tip : 0,
      pay: PAYS.some(function (p) { return p.id === o.pay; }) ? o.pay : "sbp",
      slot: o.slot || "12:00–14:00",
      name: typeof o.name === "string" ? o.name : "",
      phone: typeof o.phone === "string" ? o.phone : "",
      comment: typeof o.comment === "string" ? o.comment : "",
    };
  }
  function saveOpts(o) { ssSet(OPTS_KEY, JSON.stringify(o)); }
  function curAddr() {
    const s = ssGet("hlebno-addr");
    return s != null && s.trim() ? s : "ул. Примерная, 10, Приморский район";
  }
  function fees(sub, o) {
    const free = sub >= (C.FREE_AT || 2000);
    return { fast: 349, std: free ? 0 : 199 };
  }
  function totals() {
    const o = opts();
    const sub = selSub();
    const f = fees(sub, o);
    const fee = o.pickup ? 0 : f[o.speed];
    const L = w.HlebnoLoyalty;
    const user = C.auth();
    if (C.settleLoyalty) C.settleLoyalty();
    const base = sub + fee + o.tip;
    const q = L && L.quoteApply ? L.quoteApply(user, base) : null;
    const redeem = q ? q.redeem || 0 : 0;
    return { o: o, sub: sub, fee: fee, fees: f, tip: o.tip, redeem: redeem, q: q, total: Math.max(0, base - redeem), save: selSave(), n: selCount(), user: user };
  }

  function renderCheckout() {
    const root = document.querySelector("[data-checkout]");
    if (!root) return;
    if (placing) return;
    if (!C.lines().length) { location.replace("cart.html"); return; }
    if (!selLines().length) { location.replace("cart.html"); return; }
    const t = totals();
    const o = t.o;
    const addr = curAddr();
    const zoneBad = !o.pickup && C.isPrimorsky && !C.isPrimorsky(addr);
    const minBad = !o.pickup && t.sub < (C.MIN_DEL || 700);
    const feeTxt = function (v) { return v === 0 ? "Бесплатно" : money(v); };

    const speedCards = o.pickup ? "" :
      '<div class="s3-speeds" role="radiogroup" aria-label="Вариант доставки">' +
      '<button type="button" class="s3-speed' + (o.speed === "fast" ? " is-on" : "") + '" role="radio" aria-checked="' + (o.speed === "fast") + '" data-s3-speed="fast"><b>Быстрая</b><span>20–35 мин</span><em>' + feeTxt(t.fees.fast) + "</em></button>" +
      '<button type="button" class="s3-speed' + (o.speed === "std" ? " is-on" : "") + '" role="radio" aria-checked="' + (o.speed === "std") + '" data-s3-speed="std"><b>Ко времени</b><span>стандарт · выберем интервал</span><em>' + feeTxt(t.fees.std) + "</em></button></div>" +
      (o.speed === "std"
        ? '<div class="s3-slots" role="radiogroup" aria-label="Интервал доставки">' + ["10:00–12:00", "12:00–14:00", "14:00–16:00", "16:00–18:00"].map(function (s) {
            return '<button type="button" class="s3-slot' + (s === o.slot ? " is-on" : "") + '" data-s3-slot="' + s + '">' + s + "</button>";
          }).join("") + "</div>"
        : "") +
      (t.fees.std === 0 ? '<p class="s3-hint">Стандартная доставка бесплатна от ' + money(C.FREE_AT || 2000) + ".</p>" : "");

    const toggle = function (key, label, on, note) {
      return '<div class="s3-tgl-row"><span class="s3-tgl-txt"><b>' + label + "</b>" + (note ? "<small>" + note + "</small>" : "") + "</span>" +
        '<button type="button" class="s3-tgl' + (on ? " is-on" : "") + '" role="switch" aria-checked="' + (on ? "true" : "false") + '" data-s3-tgl="' + key + '" aria-label="' + label + '"><i></i></button></div>';
    };

    const q = t.q;
    let bonusBlock;
    if (!t.user) {
      bonusBlock = '<div class="s3-seg" role="radiogroup" aria-label="Бонусы"><button type="button" class="is-on" role="radio" aria-checked="true">Не списывать</button>' +
        '<button type="button" role="radio" aria-checked="false" disabled>Списать бонусы</button></div>' +
        '<p class="s3-hint">Списание бонусов доступно после входа. <a href="login.html?next=checkout.html">Войти</a></p>';
    } else {
      const maxR = q ? q.maxRedeem || 0 : 0;
      const can = q && q.canRedeem;
      const on = !!(q && q.wanted && can);
      bonusBlock = '<div class="s3-seg" role="radiogroup" aria-label="Бонусы"><button type="button" class="' + (on ? "" : "is-on") + '" role="radio" aria-checked="' + (!on) + '" data-s3-bonus="0">Не списывать</button>' +
        '<button type="button" class="' + (on ? "is-on" : "") + '" role="radio" aria-checked="' + on + '" data-s3-bonus="1"' + (can ? "" : " disabled") + ">Списать " + money(can ? maxR : (q ? q.bonus || 0 : 0)) + "</button></div>" +
        '<p class="s3-hint">На карте ладно. ' + money(q ? q.bonus || 0 : 0) + " бонусов · 1 бонус = 1 ₽, не больше 30% суммы. Демо</p>";
    }

    const lines = selLines();
    const canPay = !zoneBad && !minBad && t.n > 0;
    let warn = "";
    if (zoneBad) warn = '<div class="s3-warn">Этот адрес вне зоны доставки. Возим только по Приморскому району. Демо</div>';
    else if (minBad) warn = '<div class="s3-warn">Минимальная сумма доставки ' + money(C.MIN_DEL || 700) + ". Не хватает " + money((C.MIN_DEL || 700) - t.sub) + ".</div>";

    root.innerHTML =
      '<div class="s3 s3-checkout">' + topHTML("Оформление заказа", "cart.html?step=upsell") +
      '<button type="button" class="s3-card s3-addr" data-s3-addr><span class="s3-addr-ico">' + ICO.pin + "</span>" +
      '<span class="s3-addr-txt"><small>' + (o.pickup ? "Самовывоз" : "Адрес доставки") + '</small><b data-addr-text>' + esc(o.pickup ? "Точка в Приморском районе · демо" : addr) + "</b></span>" +
      '<span class="s3-addr-chev">' + ICO.chev + "</span></button>" +
      '<div class="s3-modes" role="radiogroup" aria-label="Способ получения"><button type="button" class="' + (!o.pickup ? "is-on" : "") + '" data-s3-mode="delivery">Доставка</button><button type="button" class="' + (o.pickup ? "is-on" : "") + '" data-s3-mode="pickup">Самовывоз</button></div>' +
      warn +
      (o.pickup ? "" : '<section class="s3-card s3-sec"><h2 class="s3-h2">Доставка</h2>' + speedCards +
        '<div class="s3-tgls">' + toggle("door", "Оставить у двери", o.door, "Курьер оставит заказ у двери") + toggle("bag", "Привезти в пакете", o.bag, "") + "</div></section>") +
      '<section class="s3-card s3-sec"><h2 class="s3-h2">Чаевые курьеру</h2><div class="s3-tips" role="radiogroup" aria-label="Чаевые курьеру">' +
      TIPS.map(function (v) {
        return '<button type="button" class="s3-tip' + (o.tip === v ? " is-on" : "") + '" role="radio" aria-checked="' + (o.tip === v) + '" data-s3-tip="' + v + '">' + (v ? money(v) : "Без чаевых") + "</button>";
      }).join("") + "</div></section>" +
      '<section class="s3-card s3-sec"><h2 class="s3-h2">Способ оплаты <small>мок</small></h2><div class="s3-pays" role="radiogroup" aria-label="Способ оплаты">' +
      PAYS.map(function (p) {
        return '<button type="button" class="s3-pay' + (o.pay === p.id ? " is-on" : "") + '" role="radio" aria-checked="' + (o.pay === p.id) + '" data-s3-pay="' + p.id + '"><span class="s3-pay-ico">' + p.ico + "</span><span>" + p.t + "</span></button>";
      }).join("") + "</div></section>" +
      '<section class="s3-card s3-sec"><h2 class="s3-h2">Контакты и комментарий</h2>' +
      '<div class="s3-fields"><div class="s3-field-row">' +
      '<label class="s3-field"><span>Имя</span><input type="text" name="name" autocomplete="name" placeholder="Как к вам обращаться" data-s3-field="name" value="' + esc(o.name || (t.user && t.user.name) || "") + '"></label>' +
      '<label class="s3-field"><span>Телефон</span><input type="tel" name="phone" autocomplete="tel" placeholder="+7 999 000-00-00" data-s3-field="phone" value="' + esc(o.phone || (t.user && t.user.phone ? (C.formatPhone ? C.formatPhone(t.user.phone) : t.user.phone) : "")) + '"></label>' +
      '</div><label class="s3-field"><span>Комментарий курьеру</span><input type="text" name="comment" placeholder="Домофон, подъезд или пожелания" data-s3-field="comment" value="' + esc(o.comment || "") + '"></label></div></section>' +
      '<section class="s3-card s3-sec"><h2 class="s3-h2">Баллы и бонусы</h2>' + bonusBlock + "</section>" +
      '<section class="s3-card s3-sec s3-order"><h2 class="s3-h2">Ваш заказ · ' + t.n + " " + plural(t.n, "товар", "товара", "товаров") + "</h2>" +
      lines.map(function (l) {
        const pr = l.product;
        const d = pr.old && pr.old > pr.p ? Math.round((1 - pr.p / pr.old) * 100) : 0;
        return '<div class="s3-orow s3-oline"><span class="s3-oname">' + esc(pr.t) + ' <span class="s3-oqty">× ' + l.qty + "</span>" +
          (d ? ' <span class="s3-odisc">−' + d + "%</span>" : "") + "</span>" +
          '<span class="s3-oprice">' + (d ? "<s>" + money(pr.old * l.qty) + "</s>" : "") + "<b>" + money(l.sum) + "</b></span></div>";
      }).join("") +
      '<div class="s3-orow s3-sep"><span>Товары</span><span>' + money(t.save > 0 ? t.sub + t.save : t.sub) + "</span></div>" +
      (t.save > 0 ? '<div class="s3-orow s3-save"><span>Скидка</span><span>−' + money(t.save) + "</span></div>" : "") +
      '<div class="s3-orow"><span>' + (o.pickup ? "Самовывоз" : "Доставка") + "</span><span>" + (o.pickup ? "Бесплатно" : feeTxt(t.fee)) + "</span></div>" +
      (t.tip ? '<div class="s3-orow"><span>Чаевые курьеру</span><span>' + money(t.tip) + "</span></div>" : "") +
      (t.redeem ? '<div class="s3-orow s3-save"><span>Списано бонусами</span><span>−' + money(t.redeem) + "</span></div>" : "") +
      '<div class="s3-orow s3-total"><span>К оплате</span><span>' + money(t.total) + "</span></div>" +
      (q && q.earn ? '<p class="s3-hint">Начислим +' + q.earn + " бонусов после доставки · демо</p>" : "") +
      "</section>" +
      '<div class="s3-sticky s3-sticky-pay"><div class="s3-sticky-in s3-sticky-col">' +
      (t.save || t.redeem ? '<div class="s3-econ"><span>Ваша экономия</span><span>−' + money(t.save + t.redeem) + "</span></div>" : "") +
      (canPay
        ? '<button type="button" class="s3-cta s3-cta-full" data-s3-paynow>Оплатить · ' + money(t.total) + "</button>"
        : '<span class="s3-cta s3-cta-full is-off" aria-disabled="true">Оплатить · ' + money(t.total) + "</span>") +
      "</div></div></div>";
    document.body.classList.add("s3-has-sticky");
  }

  let placing = false;
  function placeOrder() {
    if (placing) return;
    const t = totals();
    const o = t.o;
    const addr = curAddr();
    const lines = selLines();
    if (!lines.length) return;
    const before = C.items();
    const rest = {};
    Object.keys(before).forEach(function (k) { if (!isSel(k)) rest[k] = before[k]; });
    const user = C.auth();
    const payName = (PAYS.filter(function (p) { return p.id === o.pay; })[0] || PAYS[0]).t;
    const commentStr = [
      o.pickup ? "Самовывоз" : (o.speed === "fast" ? "Быстрая 20–35 мин" : o.slot),
      o.door && !o.pickup ? "Оставить у двери" : "",
      o.bag ? "В пакете" : "Без пакета",
      o.tip ? "Чаевые курьеру " + o.tip + " ₽" : "",
      o.comment ? o.comment.trim() : "",
    ].filter(Boolean).join(". ");

    if (w.HlebnoOS) {
      const L = w.HlebnoLoyalty;
      const useBon = !!(L && L.redeemWanted && L.redeemWanted() && user);
      const payKey = o.pay === "sbp" ? "sbp" : o.pay === "cash" ? "cash" : "card";
      const btn = document.querySelector("[data-s3-paynow]");
      const prevText = btn ? btn.textContent : "";
      placing = true;
      if (btn) { btn.textContent = "Отправляем заказ…"; btn.setAttribute("aria-disabled", "true"); }
      w.HlebnoOS.createOrder({
        items: lines.map(function (l) { return { slug: l.id, qty: l.qty }; }),
        method: o.pickup ? "pickup" : "delivery",
        address: o.pickup ? "" : addr,
        name: (o.name && o.name.trim()) || (user && user.name) || "Покупатель сайта",
        phone: (o.phone && o.phone.trim()) || (user && user.phone) || "+79990000000",
        email: (user && user.email) || "",
        comment: commentStr,
        paymentMethod: payKey,
        useBonuses: useBon,
      }).then(function (res) {
        if (!res.ok) {
          placing = false;
          if (btn) { btn.textContent = prevText; btn.removeAttribute("aria-disabled"); }
          alert(res.error || "Не удалось оформить заказ");
          return;
        }
        if (L && L.setRedeemWanted) L.setRedeemWanted(false);
        lines.forEach(function (l) { C.setQty(l.id, 0); });
        Object.keys(rest).forEach(function (k) { C.setQty(k, rest[k]); });
        setOff([]);
        try { sessionStorage.removeItem(UPSELL_KEY); } catch (e) { /* ignore */ }
        location.href = "success.html";
      });
      return;
    }

    C.placeOrder({
      items: lines.map(function (l) { return { id: l.id, qty: l.qty, price: l.product.p, title: l.product.t }; }),
      method: o.pickup ? "pickup" : "delivery",
      address: o.pickup ? "" : addr,
      time: o.pickup ? "" : o.speed === "fast" ? "Быстрая 20–35 мин" : o.slot,
      pay: payName,
      comment: commentStr,
      sub: t.sub,
      fee: t.fee,
      tip: t.tip,
      total: t.sub + t.fee + t.tip,
      name: (o.name && o.name.trim()) || (user ? user.name || "" : ""),
      phone: (o.phone && o.phone.trim()) || (user && user.phone ? user.phone : ""),
      email: user && user.email ? user.email : "",
      demo: true,
    });
    placing = true;
    lines.forEach(function (l) { C.setQty(l.id, 0); });
    Object.keys(rest).forEach(function (k) { C.setQty(k, rest[k]); });
    setOff([]);
    try { sessionStorage.removeItem(UPSELL_KEY); } catch (e) { /* мок */ }
    location.href = "success.html";
  }

  document.addEventListener("input", function (e) {
    const f = e.target && e.target.closest ? e.target.closest("[data-s3-field]") : null;
    if (!f) return;
    const key = f.getAttribute("data-s3-field");
    if (key !== "name" && key !== "phone" && key !== "comment") return;
    const o = opts();
    o[key] = f.value;
    saveOpts(o);
  });

  /* ——— Общие события ——— */
  document.addEventListener("click", function (e) {
    const t = e.target;
    if (!t.closest) return;
    const back = t.closest("[data-s3-back]");
    if (back && history.length > 1 && document.referrer && document.referrer.indexOf(location.origin) === 0) {
      e.preventDefault(); history.back(); return;
    }
    const bc = t.closest("[data-s3-back-cart]");
    if (bc) { e.preventDefault(); ssRemove(UPSELL_KEY); location.href = "cart.html"; return; }
    const up = t.closest("[data-s3-go-upsell]");
    if (up) { ssRemove(UPSELL_KEY); }

    const sel = t.closest("[data-s3-sel]");
    if (sel) {
      const id = sel.getAttribute("data-s3-sel");
      const off = offSet();
      const i = off.indexOf(id);
      if (i >= 0) off.splice(i, 1); else off.push(id);
      setOff(off);
      renderCart();
      placeSticky();
      return;
    }
    if (t.closest("[data-s3-all]")) {
      const lines = C.lines();
      const all = lines.every(function (l) { return isSel(l.id); });
      setOff(all ? lines.map(function (l) { return l.id; }) : []);
      renderCart();
      placeSticky();
      return;
    }
    const qb = t.closest("[data-s3-q]");
    if (qb) {
      const parts = qb.getAttribute("data-s3-q").split(":");
      C.setQty(parts[0], Number(parts[1]));
      renderCart();
      placeSticky();
      return;
    }
    if (t.closest("[data-s3-addr]")) {
      e.preventDefault();
      if (w.HlebnoStage2 && w.HlebnoStage2.openAddr) w.HlebnoStage2.openAddr();
      return;
    }
    if (t.closest("[data-s3-fav]")) {
      e.preventDefault();
      history.replaceState(history.state, "", "profile.html?fav=1");
      renderProfile();
      return;
    }
    const qr = t.closest("[data-s3-qr]");
    if (qr && w.HlebnoLoyalty && w.HlebnoLoyalty.openQr && C.auth()) { w.HlebnoLoyalty.openQr(C.auth()); return; }

    const o = opts();
    let changed = false;
    const sp = t.closest("[data-s3-speed]");
    if (sp) { o.speed = sp.getAttribute("data-s3-speed"); changed = true; }
    const sl = t.closest("[data-s3-slot]");
    if (sl) { o.slot = sl.getAttribute("data-s3-slot"); changed = true; }
    const md = t.closest("[data-s3-mode]");
    if (md) { o.pickup = md.getAttribute("data-s3-mode") === "pickup"; changed = true; }
    const tg = t.closest("[data-s3-tgl]");
    if (tg) { const k = tg.getAttribute("data-s3-tgl"); o[k] = !o[k]; changed = true; }
    const tp = t.closest("[data-s3-tip]");
    if (tp) { o.tip = Number(tp.getAttribute("data-s3-tip")); changed = true; }
    const py = t.closest("[data-s3-pay]");
    if (py) { o.pay = py.getAttribute("data-s3-pay"); changed = true; }
    if (changed) { saveOpts(o); renderCheckout(); placeSticky(); return; }
    const bn = t.closest("[data-s3-bonus]");
    if (bn && !bn.disabled) {
      if (w.HlebnoLoyalty && w.HlebnoLoyalty.setRedeemWanted) w.HlebnoLoyalty.setRedeemWanted(bn.getAttribute("data-s3-bonus") === "1");
      renderCheckout();
      placeSticky();
      return;
    }
    if (t.closest("[data-s3-paynow]")) { placeOrder(); }
  });
  function ssRemove(k) { try { sessionStorage.removeItem(k); } catch (e) { /* мок */ } }

  w.addEventListener("hlebno:cart", function () {
    if (document.querySelector(".s3-up")) {
      const from = jparse(ssGet(UPSELL_KEY), []) || [];
      const shown = upsellIds();
      Object.keys(C.items()).forEach(function (id) { if (from.indexOf(id) < 0 && shown.indexOf(id) >= 0) from.push(id); });
      ssSet(UPSELL_KEY, JSON.stringify(from));
    }
    if (document.querySelector("[data-cart]")) {
      if (param("step") === "upsell" && document.querySelector(".s3-up")) paintUpsellSticky();
      else renderCart();
      placeSticky();
    }
  });
  w.addEventListener("hlebno:addr", function () {
    if (document.querySelector("[data-checkout]")) { renderCheckout(); placeSticky(); }
  });
  w.addEventListener("hlebno:loyalty", function () {
    if (document.querySelector("[data-checkout]")) { renderCheckout(); placeSticky(); }
    if (document.querySelector("[data-cabinet]")) setTimeout(renderProfile, 0);
  });
  w.addEventListener("hlebno:auth", function () {
    setTimeout(mount, 0);
  });

  /* На телефоне main внутри .mob-scroll получает transform, и position:fixed внутри него считается от main.
     Поэтому липкую панель на телефоне переносим прямо в body. */
  const mqNarrow = w.matchMedia("(max-width: 768px)");
  function placeSticky() {
    const inMain = document.querySelector("main .s3-sticky");
    const onPage = !!(document.querySelector("main [data-cart]") || document.querySelector("main [data-checkout]"));
    if (inMain || !onPage) document.querySelectorAll("body > .s3-sticky").forEach(function (el) { el.remove(); });
    if (inMain && mqNarrow.matches) document.body.appendChild(inMain);
    if (!mqNarrow.matches) {
      /* Вернулись на широкий экран: панель обратно в поток. */
      const b = document.querySelector("body > .s3-sticky");
      const host = document.querySelector("main .s3");
      if (b && host) host.appendChild(b); else if (b) b.remove();
    }
  }
  if (mqNarrow.addEventListener) mqNarrow.addEventListener("change", function () { mount(); });

  function mount() {
    hookPv();
    const isP = !!document.querySelector("[data-cabinet]");
    const isC = !!document.querySelector("[data-cart]");
    const isK = !!document.querySelector("[data-checkout]");
    document.body.classList.toggle("s3-page", isP || isC || isK);
    document.body.classList.toggle("s3-profile-page", isP);
    if (!isC) document.body.classList.remove("s3-upsell");
    if (!(isC || isK)) document.body.classList.remove("s3-has-sticky");
    if (isP) {
      if (document.body.dataset.needAuth) delete document.body.dataset.needAuth;
      renderProfile();
    }
    if (isC) renderCart();
    if (isK) renderCheckout();
    placeSticky();
  }
  if (w.HlebnoPages && w.HlebnoPages.mount && !w.HlebnoPages.__s3) {
    const orig = w.HlebnoPages.mount;
    w.HlebnoPages.mount = function () { const r = orig.apply(this, arguments); mount(); return r; };
    w.HlebnoPages.__s3 = true;
  }
  if (w.HlebnoCabinet && w.HlebnoCabinet.mount && !w.HlebnoCabinet.__s3) {
    const origC = w.HlebnoCabinet.mount;
    w.HlebnoCabinet.mount = function () { const r = origC.apply(this, arguments); if (document.querySelector("[data-cabinet]")) renderProfile(); return r; };
    w.HlebnoCabinet.__s3 = true;
  }
  mount();
  w.HlebnoStage3 = { remember: remember, refreshViewed: refreshViewed, mount: mount, renderCart: renderCart, renderCheckout: renderCheckout, renderProfile: renderProfile };
})(window);
