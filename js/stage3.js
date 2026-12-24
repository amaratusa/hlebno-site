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

  /* ——————————————————— 1. Профиль (Вариант 1: Apple Wallet и воздух) ——————————————————— */
  const PICO = {
    qr: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM20 14h1M14 20h1M18 18h3v3"/></svg>',
    chev: '<svg class="pw-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
    gear: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    heart: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2Z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    truck: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1" y="5" width="14" height="11" rx="1.5"/><path d="M15 9h4l3 3v4h-7V9Z"/><circle cx="5.5" cy="18" r="2"/><circle cx="18.5" cy="18" r="2"/></svg>',
    phone: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.8 12.8 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.8 12.8 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    out: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  };
  const WALLET_LEVELS = [
    { id: "myakish", name: "Старт", pct: 3, minSpend: 0 },
    { id: "korochka", name: "Свой", pct: 5, minSpend: 15000 },
    { id: "zakvaska", name: "Про", pct: 10, minSpend: 50000 },
  ];
  function pluralRu(n, one, few, many) { return plural(n, one, few, many); }
  function isOrderActive(o) {
    if (!o) return false;
    const osSt = String(o.osStatus || o.status || "").toUpperCase();
    if (o.cancelled || osSt === "CANCELLED" || osSt === "DONE") return false;
    const st = C.orderStage ? C.orderStage(o) : (typeof o.stage === "number" ? o.stage : 3);
    return st >= 0 && st < 3;
  }
  function findActiveOrder(orders) {
    const candidates = (orders || []).slice();
    const last = C.lastOrder ? C.lastOrder() : null;
    if (last && !candidates.some(function (x) { return String(x.id) === String(last.id); })) {
      candidates.unshift(last);
    }
    const active = candidates.filter(isOrderActive);
    if (!active.length) return null;
    active.sort(function (a, b) { return (Number(b.at) || 0) - (Number(a.at) || 0); });
    return active[0];
  }
  function shortOrderStatus(order) {
    if (C && C.orderStatusMeta) return C.orderStatusMeta(order).shortLabel;
    return (order && order.osStatusLabel) || "Оформлен";
  }
  function orderProgressPct(order) {
    if (C && C.orderStatusMeta) return C.orderStatusMeta(order).pct;
    const st = C.orderStage ? C.orderStage(order) : 0;
    if (st <= 0) return 16;
    if (st === 1) return 42;
    return 75;
  }
  function orderItemsSummary(order) {
    const items = Array.isArray(order && order.items) ? order.items : [];
    const totalQty = items.reduce(function (s, it) { return s + (Number(it.qty) || 1); }, 0);
    const names = [];
    for (let i = 0; i < items.length && names.length < 2; i++) {
      const it = items[i];
      const p = H.P && it.id ? H.P[it.id] : null;
      const raw = String(it.t || it.title || (p && p.t) || "").trim();
      if (raw) {
        const short = raw.split(/[,.(]/)[0].trim();
        names.push(names.length === 0 ? short : short.charAt(0).toLowerCase() + short.slice(1));
      }
    }
    const left = names.length ? names.join(" и ") : "Выпечка ладно.";
    return totalQty ? left + " · " + totalQty + " поз." : left;
  }
  function buildWalletQrSvg(payload) {
    const size = 196;
    const pad = 16;
    let body = "";
    if (typeof w.qrcode === "function") {
      try {
        const qr = w.qrcode(0, "H");
        qr.addData(String(payload || "ladno:card"));
        qr.make();
        const count = qr.getModuleCount();
        const cell = (size - pad * 2) / count;
        const midLo = Math.floor(count / 2) - 3;
        const midHi = Math.ceil(count / 2) + 2;
        for (let r = 0; r < count; r++) {
          for (let c = 0; c < count; c++) {
            if (!qr.isDark(r, c)) continue;
            if (r >= midLo && r <= midHi && c >= midLo && c <= midHi) continue;
            const x = (pad + c * cell).toFixed(2);
            const y = (pad + r * cell).toFixed(2);
            const wCell = (cell + 0.12).toFixed(2);
            const rx = Math.min(cell * 0.28, 1.8).toFixed(2);
            body += '<rect x="' + x + '" y="' + y + '" width="' + wCell + '" height="' + wCell + '" rx="' + rx + '" fill="#1A120F"/>';
          }
        }
      } catch (err) {
        body = "";
      }
    }
    return '<svg viewBox="0 0 196 196" width="188" height="188" role="img" aria-label="QR-код карты ладно.">' +
      '<rect width="196" height="196" rx="18" fill="#F4EFE6"/>' +
      body +
      '<rect x="80" y="80" width="36" height="36" rx="10" fill="#F4EFE6"/>' +
      '<rect x="84" y="84" width="28" height="28" rx="8" fill="#C34D25"/>' +
      '<text x="98" y="103" text-anchor="middle" font-family="Onest, -apple-system, sans-serif" font-weight="800" font-size="14" fill="#F4EFE6">л.</text>' +
      "</svg>";
  }

  let pwQrRoot = null;
  let pwQrWake = null;
  let pwQrLastFocus = null;
  function releasePwWake() {
    if (pwQrWake) { try { pwQrWake.release(); } catch (e) {} pwQrWake = null; }
  }
  function requestPwWake() {
    if (!navigator.wakeLock || !navigator.wakeLock.request) return;
    navigator.wakeLock.request("screen").then(function (lock) {
      pwQrWake = lock;
      lock.addEventListener("release", function () { if (pwQrWake === lock) pwQrWake = null; });
    }).catch(function () {});
  }
  function closeWalletQr() {
    if (!pwQrRoot || pwQrRoot.hidden) return;
    pwQrRoot.classList.remove("is-open");
    pwQrRoot.hidden = true;
    pwQrRoot.setAttribute("aria-hidden", "true");
    document.body.classList.remove("pw-qr-open");
    releasePwWake();
    if (pwQrLastFocus && typeof pwQrLastFocus.focus === "function") {
      try { pwQrLastFocus.focus(); } catch (e) {}
    }
    pwQrLastFocus = null;
  }
  function ensureWalletQrRoot() {
    if (pwQrRoot) return pwQrRoot;
    pwQrRoot = document.createElement("div");
    pwQrRoot.className = "pw-qr-overlay";
    pwQrRoot.hidden = true;
    pwQrRoot.setAttribute("aria-hidden", "true");
    pwQrRoot.innerHTML =
      '<div class="pw-qr-backdrop" data-pw-qr-close></div>' +
      '<div class="pw-qr-sheet" role="dialog" aria-modal="true" aria-labelledby="pw-qr-title">' +
        '<div class="pw-qr-handle" aria-hidden="true"></div>' +
        '<div class="pw-qr-head">' +
          '<div><div class="pw-qr-title" id="pw-qr-title">карта ладно<span class="brand-dot">.</span></div>' +
          '<div class="pw-qr-sub">Покажите QR бариста на кассе</div></div>' +
          '<button type="button" class="pw-qr-close" data-pw-qr-close aria-label="Закрыть">' + PICO.close + "</button>" +
        "</div>" +
        '<div class="pw-qr-wrap" data-pw-qr-code></div>' +
        '<div class="pw-qr-meta" data-pw-qr-meta></div>' +
        '<div class="pw-qr-tiers" data-pw-qr-tiers></div>' +
        '<div class="pw-qr-note">Списание до 50% от суммы заказа в пекарне и онлайн</div>' +
        '<button type="button" class="pw-qr-done" data-pw-qr-close>Готово</button>' +
      "</div>";
    document.body.appendChild(pwQrRoot);
    pwQrRoot.addEventListener("click", function (e) {
      if (e.target.closest("[data-pw-qr-close]")) {
        e.preventDefault();
        closeWalletQr();
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && pwQrRoot && !pwQrRoot.hidden) {
        e.preventDefault();
        closeWalletQr();
      }
    });
    return pwQrRoot;
  }
  function openWalletQr(user) {
    if (!user) return;
    const L = w.HlebnoLoyalty;
    const view = L && L.state ? L.state(user) : null;
    const bonus = view ? (view.bonus || 0) : 0;
    const spend = view ? (view.spend || 0) : 0;
    const curLevel = (view && view.level) ? view.level : WALLET_LEVELS[0];
    const levels = (L && Array.isArray(L.LEVELS) && L.LEVELS.length) ? L.LEVELS : WALLET_LEVELS;
    const curIdx = Math.max(0, levels.findIndex(function (lv) { return lv.id === curLevel.id || lv.name === curLevel.name; }));
    const payload = (view && view.payload) || ("ladno:card:" + (user.phone || user.id || "guest"));

    const root = ensureWalletQrRoot();
    pwQrLastFocus = document.activeElement;
    const codeBox = root.querySelector("[data-pw-qr-code]");
    if (codeBox) codeBox.innerHTML = buildWalletQrSvg(payload);
    const metaBox = root.querySelector("[data-pw-qr-meta]");
    if (metaBox) {
      metaBox.innerHTML =
        '<span>Баланс: <b>' + money(bonus) + "</b></span>" +
        '<span aria-hidden="true">·</span>' +
        '<span>Уровень: <b>' + esc(curLevel.name) + " " + curLevel.pct + "%</b></span>";
    }
    const tiersBox = root.querySelector("[data-pw-qr-tiers]");
    if (tiersBox) {
      tiersBox.innerHTML = levels.map(function (lv, idx) {
        let status = "";
        if (idx === curIdx) status = "Текущий";
        else if (idx < curIdx) status = "Пройден";
        else status = "Ещё " + money(Math.max(0, lv.minSpend - spend));
        return '<div class="pw-tier-box' + (idx === curIdx ? " is-on" : "") + '">' +
          '<div class="pw-tier-n">' + esc(lv.name) + "</div>" +
          '<div class="pw-tier-p">' + lv.pct + "%</div>" +
          '<div class="pw-tier-s">' + status + "</div>" +
          "</div>";
      }).join("");
    }
    root.hidden = false;
    root.setAttribute("aria-hidden", "false");
    root.classList.add("is-open");
    document.body.classList.add("pw-qr-open");
    requestPwWake();
    const closeBtn = root.querySelector(".pw-qr-close");
    if (closeBtn) closeBtn.focus();
  }

  function renderProfile() {
    const root = document.querySelector("[data-cabinet]");
    if (!root) return;
    const user = C.auth();
    const L = w.HlebnoLoyalty;
    const favs = jparse(lsGet("hlebno-favs-v1"), []);
    const favIds = (Array.isArray(favs) ? favs : []).filter(function (id) { return H.P[id]; });
    const showFav = param("fav") === "1";

    if (!user) {
      const guestFavRail = showFav
        ? (favIds.length
            ? '<section class="pw-fav-sec"><div class="pw-fav-head"><h2 class="s3-h2">Избранное</h2><a class="pw-fav-back" href="profile.html">← Кабинет</a></div><div class="s3-rail">' + favIds.map(H.cardHTML).join("") + "</div></section>"
            : '<section class="pw-fav-sec"><div class="pw-fav-head"><h2 class="s3-h2">Избранное</h2><a class="pw-fav-back" href="profile.html">← Кабинет</a></div><p class="s3-empty-note">Пока пусто. Нажмите сердечко на карточке товара.</p></section>')
        : "";
      root.innerHTML =
        '<div class="s3 s3-profile pf pw-wrap is-guest">' +
          '<div class="pw-cols">' +
            '<div class="pw-col-main">' +
              '<section class="pw-card pw-guest-card">' +
                '<div class="pw-card-top">' +
                  '<div class="pw-card-brand">карта ладно<span class="brand-dot">.</span></div>' +
                  '<div class="pw-card-tier">+200 ₽ за вход</div>' +
                "</div>" +
                '<h1 class="pw-guest-title">Личный кабинет</h1>' +
                '<p class="pw-guest-desc">Копите кэшбэк до 10% с каждого заказа, повторяйте любимую выпечку в один тап и следите за доставкой в реальном времени.</p>' +
                '<div class="pw-guest-actions">' +
                  '<a class="pw-btn-light" href="login.html?next=profile.html">Войти</a>' +
                  '<a class="pw-btn-glass" href="register.html?next=profile.html">Создать аккаунт</a>' +
                "</div>" +
              "</section>" +
            "</div>" +
            '<div class="pw-col-side">' +
              '<div class="pw-group">' +
                '<a class="pw-row" href="profile.html?fav=1" data-s3-fav>' +
                  '<span class="pw-row-l"><span class="pw-ic">' + PICO.heart + '</span><span class="pw-row-txt"><span class="pw-row-t">Избранное</span><span class="pw-row-d">Любимая выпечка и хлеб</span></span></span>' +
                  '<span class="pw-row-r">' + (favIds.length ? '<span class="pw-cnt-txt">' + favIds.length + "</span>" : "") + PICO.chev + "</span>" +
                "</a>" +
                '<a class="pw-row" href="delivery.html">' +
                  '<span class="pw-row-l"><span class="pw-ic is-muted">' + PICO.truck + '</span><span class="pw-row-txt"><span class="pw-row-t">Доставка и оплата</span></span></span>' +
                  '<span class="pw-row-r">' + PICO.chev + "</span>" +
                "</a>" +
                '<a class="pw-row" href="contacts.html">' +
                  '<span class="pw-row-l"><span class="pw-ic is-muted">' + PICO.phone + '</span><span class="pw-row-txt"><span class="pw-row-t">Контакты и пекарни</span></span></span>' +
                  '<span class="pw-row-r">' + PICO.chev + "</span>" +
                "</a>" +
              "</div>" +
            "</div>" +
          "</div>" +
          guestFavRail +
        "</div>";
      paintQuick();
      return;
    }

    if (C.ensureDemoOrders) C.ensureDemoOrders();
    if (C.settleLoyalty) C.settleLoyalty();
    const view = L && L.state ? L.state(user) : null;
    const bonus = view ? (view.bonus || 0) : 0;
    const levelName = view && view.level ? view.level.name : "Старт";
    const levelPct = view && view.level ? view.level.pct : 3;
    const orders = C.orders() || [];
    const active = findActiveOrder(orders);
    const nOrders = orders.length;
    const savedAddr = ssGet("hlebno-addr") || user.address || "Указать адрес доставки";

    /* 1. Минималистичная шапка профиля (без внешней рамки) */
    const initial = (user.name || "П").trim().charAt(0).toUpperCase();
    const phoneStr = user.phone && C.formatPhone ? C.formatPhone(user.phone) : (user.email || "Аккаунт ладно.");
    const headHTML =
      '<div class="pw-head">' +
        '<div class="pw-user">' +
          '<div class="pw-av" aria-hidden="true">' + esc(initial) + "</div>" +
          '<div class="pw-who">' +
            '<div class="pw-name">' + esc(user.name || "Профиль") + "</div>" +
            '<div class="pw-phone">' + esc(phoneStr) + "</div>" +
          "</div>" +
        "</div>" +
        '<a class="pw-gear" href="settings.html" aria-label="Настройки">' + PICO.gear + "</a>" +
      "</div>";

    /* 2. Тактильная карта ладно. (Apple Wallet) */
    const pct = view ? (view.next ? Math.max(4, Math.min(100, Math.round(view.progress))) : 100) : 4;
    const progRowHTML = view && view.next
      ? '<span>До уровня «' + esc(view.next.name) + " · " + view.next.pct + '%»</span><b>ещё ' + money(view.remain) + "</b>"
      : '<span>Максимальный уровень «' + esc(levelName) + " · " + levelPct + '%»</span><b>' + levelPct + "% кэшбэк</b>";
    const walletCardHTML =
      '<section class="pw-card" aria-label="Карта лояльности ладно.">' +
        '<div class="pw-card-top">' +
          '<div class="pw-card-brand">карта ладно<span class="brand-dot">.</span></div>' +
          '<div class="pw-card-tier">' + esc(levelName) + " · " + levelPct + "%</div>" +
        "</div>" +
        '<div class="pw-card-mid">' +
          '<div>' +
            '<div class="pw-card-bal">' + money(bonus) + "</div>" +
            '<div class="pw-card-sub">Кэшбэк ' + levelPct + "% с каждого заказа</div>" +
          "</div>" +
          '<button type="button" class="pw-qr-btn" data-pw-qr aria-label="Показать QR карты на кассе">' + PICO.qr + "<span>QR</span></button>" +
        "</div>" +
        '<div class="pw-prog-row">' + progRowHTML + "</div>" +
        '<div class="pw-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '" aria-label="Прогресс до следующего уровня"><div class="pw-bar-fill" style="width:' + pct + '%"></div></div>' +
      "</section>";

    /* 3. Живая капсула активного заказа (только при наличии активного заказа) */
    let liveCapHTML = "";
    if (active) {
      const stLabel = shortOrderStatus(active);
      const eta = C.orderEta ? C.orderEta(active) : "";
      const rightBadge = eta ? ("к " + eta) : stLabel;
      liveCapHTML =
        '<a class="pw-live" href="order.html?id=' + encodeURIComponent(active.id) + '" aria-label="Активный заказ ' + esc(active.code || active.id) + ", " + esc(stLabel) + '. Открыть">' +
          '<span class="pw-live-left">' +
            '<span class="pw-pulse" aria-hidden="true"></span>' +
            '<span class="pw-live-info">' +
              '<span class="pw-live-title">Заказ ' + esc(active.code || active.id) + " · " + esc(stLabel) + "</span>" +
              '<span class="pw-live-sub">' + esc(orderItemsSummary(active)) + "</span>" +
            "</span>" +
          "</span>" +
          '<span class="pw-live-eta"><span>' + esc(rightBadge) + "</span>" + PICO.chev + "</span>" +
          '<span class="pw-live-prog" style="width:' + orderProgressPct(active) + '%" aria-hidden="true"></span>' +
        "</a>";
    }

    /* 4. Сгруппированные iOS-списки разделов */
    const group1HTML =
      '<div class="pw-group">' +
        '<a class="pw-row" href="orders.html">' +
          '<span class="pw-row-l"><span class="pw-ic">' + PICO.bag + '</span><span class="pw-row-txt"><span class="pw-row-t">Мои заказы</span><span class="pw-row-d">История и повтор в один тап</span></span></span>' +
          '<span class="pw-row-r">' + (nOrders ? '<span class="pw-pill-cnt">' + nOrders + "</span>" : "") + PICO.chev + "</span>" +
        "</a>" +
        '<a class="pw-row" href="profile.html?fav=1" data-s3-fav>' +
          '<span class="pw-row-l"><span class="pw-ic">' + PICO.heart + '</span><span class="pw-row-txt"><span class="pw-row-t">Избранное</span><span class="pw-row-d">Любимая выпечка и хлеб</span></span></span>' +
          '<span class="pw-row-r">' + (favIds.length ? '<span class="pw-cnt-txt">' + favIds.length + "</span>" : "") + PICO.chev + "</span>" +
        "</a>" +
        '<a class="pw-row" href="#" data-s3-addr role="button">' +
          '<span class="pw-row-l"><span class="pw-ic">' + PICO.pin + '</span><span class="pw-row-txt"><span class="pw-row-t">Адреса доставки</span><span class="pw-row-d">' + esc(savedAddr) + "</span></span></span>" +
          '<span class="pw-row-r">' + PICO.chev + "</span>" +
        "</a>" +
      "</div>";

    const group2HTML =
      '<div class="pw-group">' +
        '<a class="pw-row" href="delivery.html">' +
          '<span class="pw-row-l"><span class="pw-ic is-muted">' + PICO.truck + '</span><span class="pw-row-txt"><span class="pw-row-t">Доставка и оплата</span></span></span>' +
          '<span class="pw-row-r">' + PICO.chev + "</span>" +
        "</a>" +
        '<a class="pw-row" href="contacts.html">' +
          '<span class="pw-row-l"><span class="pw-ic is-muted">' + PICO.phone + '</span><span class="pw-row-txt"><span class="pw-row-t">Контакты и пекарни</span></span></span>' +
          '<span class="pw-row-r">' + PICO.chev + "</span>" +
        "</a>" +
        '<a class="pw-row is-exit" href="index.html" data-logout>' +
          '<span class="pw-row-l"><span class="pw-ic is-danger">' + PICO.out + '</span><span class="pw-row-txt"><span class="pw-row-t">Выйти</span></span></span>' +
        "</a>" +
      "</div>";

    const favRailHTML = showFav
      ? (favIds.length
          ? '<section class="pw-fav-sec"><div class="pw-fav-head"><h2 class="s3-h2">Избранное</h2><a class="pw-fav-back" href="profile.html">← Кабинет</a></div><div class="s3-rail">' + favIds.map(H.cardHTML).join("") + "</div></section>"
          : '<section class="pw-fav-sec"><div class="pw-fav-head"><h2 class="s3-h2">Избранное</h2><a class="pw-fav-back" href="profile.html">← Кабинет</a></div><p class="s3-empty-note">Пока пусто. Нажмите сердечко на карточке товара.</p></section>')
      : "";

    root.innerHTML =
      '<div class="s3 s3-profile pf pw-wrap">' +
        '<div class="pw-cols">' +
          '<div class="pw-col-main">' +
            headHTML +
            walletCardHTML +
            (w.HlebnoTelegramStatusHTML ? w.HlebnoTelegramStatusHTML(user) : "") +
            (w.HlebnoSupportRowHTML ? w.HlebnoSupportRowHTML() : "") +
            liveCapHTML +
          "</div>" +
          '<div class="pw-col-side">' +
            group1HTML +
            group2HTML +
          "</div>" +
        "</div>" +
        favRailHTML +
      "</div>";

    root.querySelectorAll("[data-logout]").forEach(function (a) {
      if (a.__pfLogout) return;
      a.__pfLogout = true;
      a.addEventListener("click", function (e) {
        e.preventDefault();
        C.logout({ silent: true });
        w.location.replace("index.html");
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
    { id: "cash", t: "Наличные", ico: ICO.cash },
  ];
  function opts() {
    const o = jparse(ssGet(OPTS_KEY), {}) || {};
    const pickup = !!o.pickup;
    let pay = PAYS.some(function (p) { return p.id === o.pay; }) ? o.pay : "sbp";
    if (!pickup && pay === "cash") pay = "sbp";
    return {
      speed: o.speed === "std" ? "std" : "fast",
      pickup: pickup,
      door: !!o.door,
      bag: o.bag !== false,
      tip: TIPS.indexOf(o.tip) >= 0 ? o.tip : 0,
      pay: pay,
      slot: o.slot || "12:00–14:00",
      name: typeof o.name === "string" ? o.name : "",
      phone: typeof o.phone === "string" ? o.phone : "",
      comment: typeof o.comment === "string" ? o.comment : "",
      pickupWhen: o.pickupWhen === "scheduled" ? "scheduled" : "asap",
      pickupDay: o.pickupDay === "tomorrow" ? "tomorrow" : "today",
      pickupSlotIso: typeof o.pickupSlotIso === "string" ? o.pickupSlotIso : "",
    };
  }
  function saveOpts(o) { ssSet(OPTS_KEY, JSON.stringify(o)); }
  function readAddrMeta() {
    try {
      const raw = localStorage.getItem("hlebno-addr-meta") || ssGet("hlebno-addr-meta");
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }
  function getVerifiedDeliveryAddress() {
    const meta = readAddrMeta();
    if (!meta || typeof meta.fullAddress !== "string") {
      return { ok: false, address: "", lat: null, lng: null };
    }
    const addr = meta.fullAddress.trim();
    if (addr.length < 4 || /примерная/i.test(addr)) {
      return { ok: false, address: "", lat: null, lng: null };
    }
    const rawLat = meta.lat != null ? Number(meta.lat) : NaN;
    const rawLng = meta.lon != null ? Number(meta.lon) : meta.lng != null ? Number(meta.lng) : NaN;
    if (
      !Number.isFinite(rawLat) ||
      !Number.isFinite(rawLng) ||
      Math.abs(rawLat) > 90 ||
      Math.abs(rawLng) > 180 ||
      (rawLat === 0 && rawLng === 0)
    ) {
      return { ok: false, address: "", lat: null, lng: null };
    }
    return { ok: true, address: addr, lat: rawLat, lng: rawLng };
  }
  function curAddr() {
    const v = getVerifiedDeliveryAddress();
    return v.ok ? v.address : "";
  }
  function fees(sub, o) {
    const free = sub >= (C.FREE_AT || 2000);
    return { fast: 349, std: free ? 0 : 199 };
  }
  function mskParts(ms) {
    const d = new Date(ms + 3 * 3600000);
    return {
      y: d.getUTCFullYear(),
      m: d.getUTCMonth() + 1,
      day: d.getUTCDate(),
      hh: d.getUTCHours(),
      mm: d.getUTCMinutes(),
    };
  }
  function pad2(n) { return n < 10 ? "0" + n : String(n); }
  function buildPickupSlotsFor(dayKey) {
    const nowMs = Date.now();
    const baseMs = dayKey === "tomorrow" ? nowMs + 86400000 : nowMs;
    const p = mskParts(baseMs);
    const dateStr = p.y + "-" + pad2(p.m) + "-" + pad2(p.day);
    let startMin = 8 * 60; // 08:00 MSK
    const endMin = 21 * 60; // 21:00 MSK
    if (dayKey === "today") {
      const minStart = p.hh * 60 + p.mm + 30;
      const rounded = Math.ceil(minStart / 30) * 30;
      startMin = Math.max(8 * 60, rounded);
    }
    const out = [];
    for (let t = startMin; t <= endMin; t += 30) {
      const h = Math.floor(t / 60);
      const m = t % 60;
      const label = pad2(h) + ":" + pad2(m);
      out.push({ label: label, iso: dateStr + "T" + label + ":00+03:00" });
    }
    return out;
  }
  function buildPickupSchedule(o) {
    const todaySlots = buildPickupSlotsFor("today");
    const tomorrowSlots = buildPickupSlotsFor("tomorrow");
    let day = o.pickupDay === "tomorrow" ? "tomorrow" : "today";
    if (day === "today" && !todaySlots.length) day = "tomorrow";
    const slots = day === "tomorrow" ? tomorrowSlots : todaySlots;
    let active = slots.find(function (s) { return s.iso === o.pickupSlotIso; }) || slots[0] || null;
    return {
      when: o.pickupWhen === "scheduled" ? "scheduled" : "asap",
      day: day,
      hasToday: todaySlots.length > 0,
      slots: slots,
      active: active,
    };
  }

  function totals() {
    const o = opts();
    const sub = selSub();
    const f = fees(sub, o);
    const fee = o.pickup ? 0 : f[o.speed];
    const L = w.HlebnoLoyalty;
    const user = C.auth();
    if (C.settleLoyalty) C.settleLoyalty();
    const tip = o.pickup ? 0 : (o.tip || 0);
    const base = sub + fee + tip;
    const q = L && L.quoteApply ? L.quoteApply(user, base) : null;
    const redeem = q ? q.redeem || 0 : 0;
    return { o: o, sub: sub, fee: fee, fees: f, tip: tip, redeem: redeem, q: q, total: Math.max(0, base - redeem), save: selSave(), n: selCount(), user: user };
  }

  function renderCheckout() {
    const root = document.querySelector("[data-checkout]");
    if (!root) return;
    if (placing) return;
    if (!C.lines().length) { location.replace("cart.html"); return; }
    if (!selLines().length) { location.replace("cart.html"); return; }
    const t = totals();
    const o = t.o;
    const addrCheck = o.pickup ? { ok: true, address: "", lat: null, lng: null } : getVerifiedDeliveryAddress();
    const addr = addrCheck.address;
    const addrMissing = !o.pickup && !addrCheck.ok;
    const zoneBad = !o.pickup && addrCheck.ok && C.isPrimorsky && !C.isPrimorsky(addr);
    const minBad = !o.pickup && t.sub < (C.MIN_DEL || 700);
    const feeTxt = function (v) { return v === 0 ? "Бесплатно" : money(v); };

    const pSched = o.pickup ? buildPickupSchedule(o) : null;
    const pickupScheduleCard = !o.pickup ? "" :
      '<section class="s3-card s3-sec" data-pickup-schedule><h2 class="s3-h2">Когда заберёте?</h2>' +
      '<div class="s3-speeds" role="radiogroup" aria-label="Время самовывоза">' +
      '<button type="button" class="s3-speed' + (pSched.when === "asap" ? " is-on" : "") + '" role="radio" aria-checked="' + (pSched.when === "asap") + '" data-s3-pwhen="asap"><b>Как можно скорее</b><span>~15–20 мин</span><em>Сразу</em></button>' +
      '<button type="button" class="s3-speed' + (pSched.when === "scheduled" ? " is-on" : "") + '" role="radio" aria-checked="' + (pSched.when === "scheduled") + '" data-s3-pwhen="scheduled"><b>Ко времени</b><span>свежим к приходу</span><em>Выбрать</em></button></div>' +
      (pSched.when === "scheduled"
        ? '<div class="s3-pdays" role="radiogroup" aria-label="День самовывоза">' +
          '<button type="button" class="s3-pday' + (pSched.day === "today" ? " is-on" : "") + '" data-s3-pday="today"' + (!pSched.hasToday ? " disabled" : "") + '>Сегодня</button>' +
          '<button type="button" class="s3-pday' + (pSched.day === "tomorrow" ? " is-on" : "") + '" data-s3-pday="tomorrow">Завтра</button>' +
          '</div>' +
          '<div class="s3-pslots" role="radiogroup" aria-label="Слот самовывоза">' +
          pSched.slots.map(function (sl) {
            const on = pSched.active && pSched.active.iso === sl.iso;
            return '<button type="button" class="s3-pslot' + (on ? " is-on" : "") + '" role="radio" aria-checked="' + (!!on) + '" data-s3-pslot="' + esc(sl.iso) + '">' + esc(sl.label) + "</button>";
          }).join("") +
          '</div>' +
          (pSched.active ? '<p class="s3-hint s3-phint">Соберём заказ прямо перед вашим приходом — ' + (pSched.day === "tomorrow" ? "завтра к " : "к ") + esc(pSched.active.label) + "</p>" : "")
        : '<p class="s3-hint s3-phint">Начнём собирать сразу после подтверждения пекарни.</p>') +
      '</section>';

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
        '<p class="s3-hint">На карте ладно. ' + money(q ? q.bonus || 0 : 0) + " бонусов · 1 бонус = 1 ₽, не больше 30% суммы" + (t.user && t.user.osSynced ? "</p>" : ". Демо</p>");
    }

    const lines = selLines();
    const canPay = !addrMissing && !zoneBad && !minBad && t.n > 0;
    let warn = "";
    if (addrMissing) {
      warn = '<div class="s3-warn s3-warn-addr" data-s3-addr-warn><span>Укажите реальный адрес доставки из подсказок или на карте</span><button type="button" class="s3-warn-btn" data-s3-addr>Выбрать адрес</button></div>';
    } else if (zoneBad) {
      warn = '<div class="s3-warn">Этот адрес вне зоны доставки. Возим только по Приморскому району.</div>';
    } else if (minBad) {
      warn = '<div class="s3-warn">Минимальная сумма доставки ' + money(C.MIN_DEL || 700) + ". Не хватает " + money((C.MIN_DEL || 700) - t.sub) + ".</div>";
    }

    root.innerHTML =
      '<div class="s3 s3-checkout">' + topHTML("Оформление заказа", "cart.html?step=upsell") +
      '<button type="button" class="s3-card s3-addr' + (addrMissing ? " is-missing" : "") + '" data-s3-addr><span class="s3-addr-ico">' + ICO.pin + "</span>" +
      '<span class="s3-addr-txt"><small>' + (o.pickup ? "Самовывоз" : "Адрес доставки") + '</small><b data-addr-text>' + esc(o.pickup ? "Точка в Приморском районе · ладно." : (addr || "Выберите адрес доставки")) + "</b></span>" +
      '<span class="s3-addr-chev">' + ICO.chev + "</span></button>" +
      '<div class="s3-modes" role="radiogroup" aria-label="Способ получения"><button type="button" class="' + (!o.pickup ? "is-on" : "") + '" data-s3-mode="delivery">Доставка</button><button type="button" class="' + (o.pickup ? "is-on" : "") + '" data-s3-mode="pickup">Самовывоз</button></div>' +
      warn +
      (o.pickup ? pickupScheduleCard : '<section class="s3-card s3-sec"><h2 class="s3-h2">Доставка</h2>' + speedCards +
        '<div class="s3-tgls">' + toggle("door", "Оставить у двери", o.door, "Курьер оставит заказ у двери") + toggle("bag", "Привезти в пакете", o.bag, "") + "</div></section>" +
        '<section class="s3-card s3-sec"><h2 class="s3-h2">Чаевые курьеру</h2><div class="s3-tips" role="radiogroup" aria-label="Чаевые курьеру">' +
        TIPS.map(function (v) {
          return '<button type="button" class="s3-tip' + (o.tip === v ? " is-on" : "") + '" role="radio" aria-checked="' + (o.tip === v) + '" data-s3-tip="' + v + '">' + (v ? money(v) : "Без чаевых") + "</button>";
        }).join("") + "</div></section>") +
      '<section class="s3-card s3-sec"><h2 class="s3-h2">Способ оплаты</h2><div class="s3-pays" role="radiogroup" aria-label="Способ оплаты">' +
      PAYS.map(function (p) {
        const blocked = !o.pickup && p.id === "cash";
        const active = !blocked && o.pay === p.id;
        const note = blocked ? "Недоступно для доставки" : (o.pickup && p.id === "cash" ? "При самовывозе" : "");
        return '<button type="button" class="s3-pay' + (active ? " is-on" : "") + (blocked ? " is-disabled" : "") + '" role="radio" aria-checked="' + active + '" data-s3-pay="' + p.id + '"' + (blocked ? ' disabled aria-disabled="true"' : "") + '><span class="s3-pay-ico">' + p.ico + '</span><span class="s3-pay-lbl"><b>' + p.t + "</b>" + (note ? '<small class="s3-pay-note">' + note + "</small>" : "") + "</span></button>";
      }).join("") + "</div></section>" +
      '<section class="s3-card s3-sec"><h2 class="s3-h2">Контакты и комментарий</h2>' +
      '<div class="s3-fields"><div class="s3-field-row">' +
      '<label class="s3-field"><span>Имя</span><input type="text" name="name" autocomplete="name" placeholder="Как к вам обращаться" data-s3-field="name" value="' + esc(o.name || (t.user && t.user.name) || "") + '"></label>' +
      '<label class="s3-field"><span>Телефон</span><input type="tel" name="phone" autocomplete="tel" placeholder="+7 999 000-00-00" data-s3-field="phone" value="' + esc(o.phone || (t.user && t.user.phone ? (C.formatPhone ? C.formatPhone(t.user.phone) : t.user.phone) : "")) + '"></label>' +
      '</div><label class="s3-field"><span>' + (o.pickup ? "Комментарий для пекарни" : "Комментарий курьеру") + '</span><input type="text" name="comment" placeholder="' + (o.pickup ? "Порезать хлеб, положить в отдельный пакет..." : "Домофон, подъезд или пожелания") + '" data-s3-field="comment" value="' + esc(o.comment || "") + '"></label></div></section>' +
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
      (q && q.earn ? '<p class="s3-hint">Начислим +' + q.earn + " бонусов после " + (o.pickup ? "выдачи" : "доставки") + (t.user && t.user.osSynced ? "" : " · демо") + "</p>" : "") +
      "</section>" +
      '<div class="s3-warn" data-s3-submit-err hidden></div>' +
      '<div class="s3-sticky s3-sticky-pay"><div class="s3-sticky-in s3-sticky-col">' +
      (t.save || t.redeem ? '<div class="s3-econ"><span>Ваша экономия</span><span>−' + money(t.save + t.redeem) + "</span></div>" : "") +
      (canPay
        ? '<button type="button" class="s3-cta s3-cta-full" data-s3-paynow>Оплатить · ' + money(t.total) + "</button>"
        : '<button type="button" class="s3-cta s3-cta-full is-off" disabled aria-disabled="true">' + (addrMissing ? "Выберите адрес доставки" : "Оплатить · " + money(t.total)) + "</button>") +
      "</div></div></div>";
    document.body.classList.add("s3-has-sticky");
  }

  function showSubmitError(msg) {
    const el = document.querySelector("[data-s3-submit-err]");
    if (el) {
      el.textContent = msg;
      el.hidden = false;
      try { el.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) { /* ignore */ }
    } else {
      alert(msg);
    }
  }

  let placing = false;
  function placeOrder() {
    if (placing) return;
    const t = totals();
    const o = t.o;
    const addrCheck = o.pickup ? { ok: true, address: "", lat: null, lng: null } : getVerifiedDeliveryAddress();
    if (!o.pickup && !addrCheck.ok) {
      showSubmitError("Выберите реальный адрес доставки из подсказок или на карте");
      if (w.HlebnoStage2 && w.HlebnoStage2.openAddr) w.HlebnoStage2.openAddr();
      return;
    }
    if (!o.pickup && o.pay === "cash") {
      o.pay = "sbp";
      saveOpts(o);
      renderCheckout();
      showSubmitError("Доставку нельзя оплатить наличными — выберите онлайн-оплату");
      return;
    }
    const addr = addrCheck.address;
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
      const pSchedSubmit = o.pickup ? buildPickupSchedule(o) : null;
      const dueAtIso = pSchedSubmit && pSchedSubmit.when === "scheduled" && pSchedSubmit.active ? pSchedSubmit.active.iso : null;
      const errEl = document.querySelector("[data-s3-submit-err]");
      if (errEl) { errEl.hidden = true; errEl.textContent = ""; }
      w.HlebnoOS.createOrder({
        items: lines.map(function (l) { return { slug: l.id, qty: l.qty }; }),
        method: o.pickup ? "pickup" : "delivery",
        address: o.pickup ? "" : addr,
        addressLat: o.pickup ? null : addrCheck.lat,
        addressLng: o.pickup ? null : addrCheck.lng,
        name: (o.name && o.name.trim()) || (user && user.name) || "Покупатель сайта",
        phone: (o.phone && o.phone.trim()) || (user && user.phone) || "+79990000000",
        email: (user && user.email) || "",
        comment: commentStr,
        dueAt: dueAtIso,
        paymentMethod: payKey,
        useBonuses: useBon,
      }).then(function (res) {
        if (!res.ok) {
          placing = false;
          if (btn) { btn.textContent = prevText; btn.removeAttribute("aria-disabled"); }
          showSubmitError(res.error || "Не удалось оформить заказ");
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

  document.addEventListener("focusin", function (e) {
    const f = e.target && e.target.closest ? e.target.closest('[data-s3-field="phone"]') : null;
    if (f && C.bindPhoneMask) C.bindPhoneMask(f);
  });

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
      placeSticky(); placeTop();
      return;
    }
    if (t.closest("[data-s3-all]")) {
      const lines = C.lines();
      const all = lines.every(function (l) { return isSel(l.id); });
      setOff(all ? lines.map(function (l) { return l.id; }) : []);
      renderCart();
      placeSticky(); placeTop();
      return;
    }
    const qb = t.closest("[data-s3-q]");
    if (qb) {
      const parts = qb.getAttribute("data-s3-q").split(":");
      C.setQty(parts[0], Number(parts[1]));
      renderCart();
      placeSticky(); placeTop();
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
    const pwQr = t.closest("[data-pw-qr]");
    if (pwQr && C.auth()) { e.preventDefault(); openWalletQr(C.auth()); return; }
    const qr = t.closest("[data-s3-qr]");
    if (qr && w.HlebnoLoyalty && w.HlebnoLoyalty.openQr && C.auth()) { w.HlebnoLoyalty.openQr(C.auth()); return; }

    const o = opts();
    let changed = false;
    const sp = t.closest("[data-s3-speed]");
    if (sp) { o.speed = sp.getAttribute("data-s3-speed"); changed = true; }
    const sl = t.closest("[data-s3-slot]");
    if (sl) { o.slot = sl.getAttribute("data-s3-slot"); changed = true; }
    const md = t.closest("[data-s3-mode]");
    if (md) {
      o.pickup = md.getAttribute("data-s3-mode") === "pickup";
      if (!o.pickup && o.pay === "cash") o.pay = "sbp";
      changed = true;
    }
    const pw = t.closest("[data-s3-pwhen]");
    if (pw) { o.pickupWhen = pw.getAttribute("data-s3-pwhen"); changed = true; }
    const pd = t.closest("[data-s3-pday]");
    if (pd && !pd.disabled) { o.pickupDay = pd.getAttribute("data-s3-pday"); o.pickupSlotIso = ""; changed = true; }
    const ps = t.closest("[data-s3-pslot]");
    if (ps) { o.pickupSlotIso = ps.getAttribute("data-s3-pslot"); changed = true; }
    const tg = t.closest("[data-s3-tgl]");
    if (tg) { const k = tg.getAttribute("data-s3-tgl"); o[k] = !o[k]; changed = true; }
    const tp = t.closest("[data-s3-tip]");
    if (tp) { o.tip = Number(tp.getAttribute("data-s3-tip")); changed = true; }
    const py = t.closest("[data-s3-pay]");
    if (py) {
      const nextPay = py.getAttribute("data-s3-pay");
      if (py.disabled || py.getAttribute("aria-disabled") === "true" || (!o.pickup && nextPay === "cash")) return;
      o.pay = nextPay;
      changed = true;
    }
    if (changed) { saveOpts(o); renderCheckout(); placeSticky(); placeTop(); return; }
    const bn = t.closest("[data-s3-bonus]");
    if (bn && !bn.disabled) {
      if (w.HlebnoLoyalty && w.HlebnoLoyalty.setRedeemWanted) w.HlebnoLoyalty.setRedeemWanted(bn.getAttribute("data-s3-bonus") === "1");
      renderCheckout();
      placeSticky(); placeTop();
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
      placeSticky(); placeTop();
    }
  });
  w.addEventListener("hlebno:addr", function () {
    if (document.querySelector("[data-checkout]")) { renderCheckout(); placeSticky(); placeTop(); }
    if (document.querySelector("[data-cabinet]")) setTimeout(renderProfile, 0);
  });
  w.addEventListener("hlebno:orders", function () {
    if (document.querySelector("[data-cabinet]")) setTimeout(renderProfile, 0);
  });
  w.addEventListener("hlebno:loyalty", function () {
    if (document.querySelector("[data-cart]")) { renderCart(); placeSticky(); placeTop(); }
    if (document.querySelector("[data-checkout]")) { renderCheckout(); placeSticky(); placeTop(); }
    if (document.querySelector("[data-cabinet]")) setTimeout(renderProfile, 0);
  });
  w.addEventListener("hlebno:auth", function () {
    setTimeout(mount, 0);
  });

  /* На телефоне main внутри .mob-scroll получает transform, и position:fixed внутри него считается от main.
     Поэтому липкую панель на телефоне переносим прямо в body. */
  const mqNarrow = w.matchMedia("(max-width: 768px)");
  function placeSticky() {
    /* На checkout.html панель оплаты .s3-sticky-pay остаётся в потоке сразу под блоком «Ваш заказ»
       с position: sticky, чтобы двигаться со скроллом, но останавливаться перед футером. */
    const inMain = document.querySelector("main .s3-sticky:not(.s3-sticky-pay)");
    const onCart = !!document.querySelector("main [data-cart]");
    if (inMain || !onCart) document.querySelectorAll("body > .s3-sticky").forEach(function (el) { el.remove(); });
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
    placeSticky(); placeTop();
  }
  /* 24.12.2026: на телефоне шапка .s3-top (checkout, cart) закреплена сверху (position:sticky).
     Внутри .s3 она «уезжала» вверх в конце прокрутки, потому что подвал .ft лежит вне .s3.
     Переносим её прямым потомком .mob-scroll — тогда она держится до самого низа страницы. */
  function placeTop(retried) {
    /* Перенесённая шапка живёт вне main: при SPA-переходе, смене ширины окна .mob-scroll может исчезнуть,
       и шапка оказывается прямо в body — поэтому ищем её везде вне main. */
    const hostS3 = document.querySelector("main .s3");
    const outside = Array.prototype.filter.call(document.querySelectorAll(".s3-top"), function (t) { return !t.closest("main"); });
    const inMain = hostS3 ? hostS3.querySelector(":scope > .s3-top") : null;
    if (!hostS3 || (!inMain && !outside.length)) {
      outside.forEach(function (t) { t.remove(); });
      return;
    }
    if (!mqNarrow.matches) {
      if (inMain) outside.forEach(function (t) { t.remove(); });
      else if (outside.length) { hostS3.insertBefore(outside[0], hostS3.firstChild); outside.slice(1).forEach(function (t) { t.remove(); }); }
      return;
    }
    const ms = document.querySelector(".mob-scroll");
    /* При переходе с главной .mob-scroll создаётся уже после mount() — повторяем перенос следующим тактом. */
    if (!ms) { if (!retried) setTimeout(function () { placeTop(true); }, 0); return; }
    if (inMain) {
      /* После перерисовки корзины/оформления в main появляется новая шапка — старую перенесённую убираем. */
      outside.forEach(function (t) { t.remove(); });
      ms.insertBefore(inMain, ms.firstChild);
    } else if (outside.length) {
      outside.slice(1).forEach(function (t) { t.remove(); });
      if (outside[0].parentElement !== ms) ms.insertBefore(outside[0], ms.firstChild);
    }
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
