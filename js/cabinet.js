/* Личный кабинет и экран заказа. Данные демо, per-аккаунт в localStorage. */
(function () {
  const C = window.HlebnoCart;
  const H = window.HLEBNO;
  const L = window.HlebnoLoyalty;
  if (!C) return;

  function greeting() {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) return "Доброе утро";
    if (h >= 12 && h < 17) return "Добрый день";
    if (h >= 17 && h < 23) return "Добрый вечер";
    return "Доброй ночи";
  }
  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function moneySuper(n, opts) {
    const always = opts && opts.kop;
    const v = Math.round(Number(n) * 100) / 100;
    const rub = Math.floor(v + 1e-9);
    const kop = Math.round((v - rub) * 100);
    const s = String(rub).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
    const k = kop < 10 ? "0" + kop : String(kop);
    if (!always && kop === 0) return s + "\u00a0₽";
    return s + "<sup>" + k + "</sup>\u00a0₽";
  }
  function formatDay(ts) {
    return new Date(ts).toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
  }
  function formatTime(ts) {
    return new Date(ts).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
  }
  function initials(name) {
    const parts = String(name || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!parts.length) return "?";
    if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
    return (parts[0].slice(0, 1) + parts[1].slice(0, 1)).toUpperCase();
  }
  function chevron() {
    return '<svg class="cab-chev" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  }
  function backSvg() {
    return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
  }
  function icoCheck() {
    return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12.5 11 15.5 16.5 9.5"/></svg>';
  }
  function icoClock() {
    return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/></svg>';
  }
  function stageIcons() {
    const a = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
    return [
      /* Принят — пакет */
      a + '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
      /* Печём — пламя */
      a + '<path d="M12 2.5c.6 3 3.2 4.4 4.4 6.6a6 6 0 0 1 .6 2.9 5 5 0 0 1-10 0c0-1.6.6-2.8 1.5-3.9.3 1 .9 1.7 1.7 2 .1-2.6.6-5.1 1.8-7.6Z"/><path d="M12 21.5a2.4 2.4 0 0 1-2.2-3.3c.4-.9 1.3-1.4 2.2-2.7.9 1.3 1.8 1.8 2.2 2.7a2.4 2.4 0 0 1-2.2 3.3Z"/></svg>',
      /* В пути — машинка */
      a + '<path d="M3 16.5V12l1.8-4.6A2 2 0 0 1 6.7 6h7.1a2 2 0 0 1 1.6.8L18 10.5h1.2a1.8 1.8 0 0 1 1.8 1.8v4.2h-2"/><path d="M3 16.5h2"/><path d="M9 16.5h6"/><path d="M4.8 10.5h10.9"/><circle cx="7" cy="16.8" r="2"/><circle cx="17" cy="16.8" r="2"/></svg>',
      /* Доставлен — галочка */
      a + '<path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    ];
  }
  function imgSrc(id) {
    return H && H.img ? H.img(id) : "img/" + id + ".webp";
  }
  function itemTitle(it) {
    if (it && it.title) return it.title;
    const p = H && H.P && it ? H.P[it.id] : null;
    return p ? p.t : (it && it.id) || "";
  }
  function truncate(s, n) {
    const t = String(s || "");
    if (t.length <= n) return t;
    return t.slice(0, n - 1).trim() + "…";
  }
  function mapsUrl(address) {
    const q = (address || "") + ", Санкт-Петербург";
    return "https://yandex.ru/maps/?text=" + encodeURIComponent(q);
  }
  function yearSavings(user) {
    if (user && /анна/i.test(user.name || "")) return 1240;
    const view = L && L.state ? L.state(user) : null;
    if (!view) return 0;
    const fromSpend = Math.round((view.spend || 0) * ((view.level && view.level.pct) || 0) / 100);
    return fromSpend || Math.round((view.bonus || 0) * 2);
  }
  function repeatOrder(order) {
    if (!order || !order.items) return;
    order.items.forEach(function (it) {
      if (it.id && it.qty) C.add(it.id, it.qty);
    });
    if (window.HlebnoSheet) window.HlebnoSheet.open();
    else location.href = "cart.html";
  }
  function starsHTML(orderId, value, opts) {
    opts = opts || {};
    const label = opts.label || "Оценка заказа";
    let html = '<div class="cab-stars" data-stars="' + escapeHtml(String(orderId)) + '" role="radiogroup" aria-label="' + escapeHtml(label) + '">';
    for (let i = 1; i <= 5; i++) {
      const on = i <= value ? " is-on" : "";
      html +=
        '<button type="button" class="cab-star' + on + '" data-star="' + i + '" role="radio" aria-checked="' +
        (i === value ? "true" : "false") + '" aria-label="' + i + ' из 5">' +
        '<svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.4 14.7 9l6.3.7-4.7 4.2 1.4 6.2L12 17.2 6.3 20.1 7.7 13.9 3 9.7 9.3 9Z"/></svg>' +
        "</button>";
    }
    return html + "</div>";
  }
  function bindStars(root) {
    if (!root) return;
    root.querySelectorAll("[data-stars]").forEach(function (row) {
      row.addEventListener("click", function (e) {
        const btn = e.target.closest("[data-star]");
        if (!btn) return;
        e.preventDefault();
        e.stopPropagation();
        const id = row.getAttribute("data-stars");
        const n = Number(btn.getAttribute("data-star"));
        C.setRating(id, n);
        const buttons = row.querySelectorAll("[data-star]");
        buttons.forEach(function (b, i) {
          const v = i + 1;
          b.classList.toggle("is-on", v <= n);
          b.setAttribute("aria-checked", v === n ? "true" : "false");
        });
      });
    });
  }
  function thumbsHTML(items) {
    const list = items || [];
    const show = list.slice(0, 2);
    const rest = list.length - show.length;
    let html = '<span class="cab-thumbs">';
    show.forEach(function (it) {
      html +=
        '<img src="' + escapeHtml(imgSrc(it.id)) + '" alt="' + escapeHtml(itemTitle(it)) + '" width="44" height="44">';
    });
    if (rest > 0) html += '<span class="cab-more">+' + rest + "</span>";
    return html + "</span>";
  }
  function photosHTML(items) {
    const list = items || [];
    let html = '<div class="cab-photos" tabindex="0">';
    list.forEach(function (it) {
      html +=
        '<figure><img src="' + escapeHtml(imgSrc(it.id)) + '" alt="' + escapeHtml(itemTitle(it)) + '"><figcaption>' +
        escapeHtml(itemTitle(it) + (it.qty > 1 ? " ×" + it.qty : "")) +
        "</figcaption></figure>";
    });
    return html + "</div>";
  }
  function stepperHTML(stage) {
    const icons = stageIcons();
    const names = C.STAGES || ["Принят", "Печём", "В пути", "Доставлен"];
    let html = '<ol class="cab-step" aria-label="Этапы заказа">';
    names.forEach(function (name, i) {
      let cls = "cab-step-i";
      if (i < stage) cls += " is-done";
      else if (i === stage) cls += " is-on";
      const icon = icons[i];
      html +=
        '<li class="' + cls + '"><span class="cab-step-dot" aria-hidden="true">' + icon +
        '</span><span class="cab-step-name" aria-hidden="true">' + escapeHtml(name) + "</span>" +
        '<span class="visually-hidden">' + escapeHtml(name) + (i === stage ? ", текущий" : i < stage ? ", пройден" : "") + "</span></li>";
    });
    return html + "</ol>";
  }
  function statusLine(order) {
    const stage = C.orderStage(order);
    if (stage >= 3) {
      if (order.method === "pickup") return "Самовывоз " + formatTime(C.orderDoneAt(order));
      return "Доставили " + formatTime(C.orderDoneAt(order));
    }
    if (order.method === "pickup") return "Самовывоз · " + (C.STAGES[stage] || "");
    return C.STAGES[stage] || "";
  }
  function orderCardHTML(order) {
    const stage = C.orderStage(order);
    const ico = stage >= 3 ? icoCheck() : icoClock();
    const rate = C.rating(order.id);
    const href = "order.html?id=" + encodeURIComponent(order.id);
    const addr = truncate(order.address || (order.method === "pickup" ? C.PICKUP_ADDR : "Адрес не указан"), 36);
    return (
      '<article class="cab-order" data-order-card="' + escapeHtml(String(order.id)) + '">' +
      '<a class="cab-order-main" href="' + href + '">' +
      '<span class="cab-order-ico" aria-hidden="true">' + ico + "</span>" +
      '<span class="cab-order-info">' +
      '<span class="cab-order-top"><b>' + escapeHtml(formatDay(order.at)) + ", " + moneySuper(order.total, { kop: true }) + "</b></span>" +
      '<span class="cab-order-meta">' + escapeHtml(statusLine(order)) + "</span>" +
      '<span class="cab-order-addr">' + escapeHtml(addr) + "</span>" +
      "</span>" +
      thumbsHTML(order.items) +
      "</a>" +
      '<div class="cab-order-foot">' +
      starsHTML(order.id, rate, { label: "Оценка заказа " + (order.code || order.id) }) +
      '<button type="button" class="cab-btn-ghost" data-repeat="' + escapeHtml(String(order.id)) + '">Повторить</button>' +
      "</div></article>"
    );
  }
  function receiptHTML(order) {
    const items = order.items || [];
    let rows = items
      .map(function (it) {
        return (
          '<div class="cab-receipt-row"><span>' +
          escapeHtml(itemTitle(it)) +
          (it.qty > 1 ? " ×" + it.qty : "") +
          "</span><span>" +
          escapeHtml((H && H.money ? H.money(it.price * it.qty) : it.price * it.qty + " ₽")) +
          "</span></div>"
        );
      })
      .join("");
    if (order.method === "delivery") {
      rows +=
        '<div class="cab-receipt-row"><span>Доставка</span><span>' +
        (order.fee ? escapeHtml(H.money(order.fee)) : "бесплатно") +
        "</span></div>";
    }
    if (order.bonusRedeemed > 0) {
      rows +=
        '<div class="cab-receipt-row is-bonus"><span>Списано бонусами</span><span>−' +
        escapeHtml(H && H.money ? H.money(order.bonusRedeemed) : String(order.bonusRedeemed) + " ₽") +
        "</span></div>";
    }
    rows +=
      '<div class="cab-receipt-row is-total"><span>Итого</span><span>' + moneySuper(order.total, { kop: true }) + "</span></div>";
    if (order.bonusEarn > 0) {
      const earnLabel = (order.bonusCredited || (C.orderStage(order) >= 3)
        ? "Начислено бонусов"
        : "Начислим после доставки");
      rows +=
        '<div class="cab-receipt-row is-bonus"><span>' + earnLabel + "</span><span>+" +
        String(order.bonusEarn) +
        "</span></div>";
    }
    return (
      '<div class="cab-sheet-root" data-receipt hidden>' +
      '<div class="cab-sheet-back" data-receipt-close></div>' +
      '<div class="cab-sheet" role="dialog" aria-labelledby="cab-receipt-title">' +
      '<div class="sheet-handle-wrap"><div class="sheet-handle"></div></div>' +
      '<div class="sheet-bar"><h2 id="cab-receipt-title">Чек</h2>' +
      '<button type="button" class="sheet-close" data-receipt-close aria-label="Закрыть">×</button></div>' +
      '<div class="cab-receipt">' +
      '<p class="cab-receipt-code">Заказ ' + escapeHtml(order.code || String(order.id)) + "</p>" +
      rows +
      '<p class="demo">Демо-чек. Оплата не проходит, документ нефискальный.</p>' +
      "</div></div></div>"
    );
  }

  /* Автообновление статуса: перерисовка не должна сбивать прокрутку, открытый чек и прокрутку фото */
  function captureUiState(root) {
    const photos = root.querySelector(".cab-photos");
    const stars = document.activeElement && root.contains(document.activeElement) && document.activeElement.closest("[data-stars]")
      ? document.activeElement.getAttribute("data-star") + "@" + document.activeElement.closest("[data-stars]").getAttribute("data-stars")
      : null;
    return {
      y: window.scrollY,
      receipt: !!root.querySelector("[data-receipt]:not([hidden])"),
      photos: photos ? photos.scrollLeft : 0,
      stars: stars,
    };
  }
  function restoreUiState(root, st) {
    if (!st) return;
    if (st.receipt) {
      const sheet = root.querySelector("[data-receipt]");
      if (sheet) {
        sheet.removeAttribute("hidden");
        document.body.classList.add("cab-sheet-open");
      }
    }
    const photos = root.querySelector(".cab-photos");
    if (photos && st.photos) photos.scrollLeft = st.photos;
    if (st.stars) {
      const parts = st.stars.split("@");
      const row = root.querySelector('[data-stars="' + parts[1] + '"]');
      const btn = row && row.querySelector('[data-star="' + parts[0] + '"]');
      if (btn) { try { btn.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
    }
    if (Math.abs(window.scrollY - st.y) > 1) window.scrollTo(0, st.y);
  }

  function paintProfile(root) {
    const user = C.auth();
    if (!user) return;
    const uiState = captureUiState(root);
    C.ensureDemoOrders();
    if (C.settleLoyalty) C.settleLoyalty();
    const view = L && L.state ? L.state(user) : null;
    const pct = view && view.level ? view.level.pct : 0;
    const bonus = view ? view.bonus : 0;
    const saved = yearSavings(user);
    const phone = user.phone ? C.formatPhone(user.phone) : "Телефон не указан";
    const list = C.orders();
    let clubCard = "";
    if (L && view) {
      clubCard = L.cardHTML(view) + L.progressTrackHTML(view);
    }
    const ordersBlock = list.length
      ? list.map(orderCardHTML).join("")
      : '<p class="cab-empty">Заказов пока нет. Когда оформите — они появятся здесь.</p>';
    root.innerHTML =
      '<div class="cab">' +
      '<p class="cab-hello">' + escapeHtml(greeting() + ", " + (user.name || "друг")) + "</p>" +
      '<a class="cab-card cab-person" href="settings.html">' +
      '<span class="cab-ava" aria-hidden="true">' + escapeHtml(initials(user.name)) + "</span>" +
      '<span class="cab-person-txt"><b>' + escapeHtml(user.name || "Профиль") + "</b><span>" + escapeHtml(phone) + "</span></span>" +
      chevron() +
      "</a>" +
      '<section class="cab-sec" id="hlebno-club">' +
      '<a class="cab-sec-head" href="#hlebno-club"><h2>ладно<span class="brand-dot">.</span> клуб</h2>' + chevron() + "</a>" +
      '<div class="cab-tiles">' +
      '<div class="cab-tile"><b>' + pct + "% бонусами</b><span class=\"cab-pill\">" +
      escapeHtml(H && H.money ? H.money(bonus) : String(bonus) + " ₽") +
      "</span></div>" +
      '<div class="cab-tile"><b>' + moneySuper(saved) + "</b><span>сэкономили за год · демо</span></div>" +
      "</div>" +
      '<div class="cab-club-card">' + clubCard + "</div>" +
      '<p class="demo">Баланс и уровень синхронизируются с ладно. OS (QA).</p>' +
      "</section>" +
      '<section class="cab-sec" id="orders">' +
      "<h2>Заказы</h2>" +
      '<p class="demo">Заказы и статусы синхронизируются с ладно. OS (QA).</p>' +
      '<div class="cab-orders">' + ordersBlock + "</div>" +
      "</section></div>";
    bindStars(root);
    bindRepeats(root);
    restoreUiState(root, uiState);
  }

  function paintOrder(root) {
    const user = C.auth();
    if (!user) return;
    const uiState = captureUiState(root);
    C.ensureDemoOrders();
    if (C.settleLoyalty) C.settleLoyalty();
    const params = new URLSearchParams(location.search);
    const order = C.orderById(params.get("id"));
    if (!order) {
      root.innerHTML =
        '<div class="cab">' +
        '<a class="cab-back" href="profile.html#orders">' + backSvg() + " К заказам</a>" +
        "<p>Заказ не найден. Возможно, он относится к другому аккаунту.</p></div>";
      return;
    }
    const stage = C.orderStage(order);
    const names = C.STAGES;
    const delivered = stage >= 3;
    const rate = C.rating(order.id);
    const when = formatDay(order.at) + ", " + formatTime(order.at);
    const typ = order.method === "pickup" ? "Самовывоз" : "Доставка";
    const addr = order.address || (order.method === "pickup" ? C.PICKUP_ADDR : "Адрес не указан");
    const city = "Санкт-Петербург";
    const eta = delivered ? "" : '<p class="cab-eta">Ожидаем к ' + escapeHtml(C.orderEta(order)) + "</p>";
    const view = L && L.state ? L.state(user) : null;
    const mini = view && L.cardHTML ? L.cardHTML(view, { mini: true }) : "";
    let loyLine = "";
    if (order.bonusRedeemed > 0 || order.bonusEarn > 0) {
      const bits = [];
      if (order.bonusRedeemed > 0) {
        bits.push("Списано " + (H && H.money ? H.money(order.bonusRedeemed) : order.bonusRedeemed + " ₽"));
      }
      if (order.bonusEarn > 0) {
        bits.push((order.bonusCredited || delivered ? "Начислено +" : "Начислим +") + order.bonusEarn +
          (order.bonusCredited || delivered ? "" : " после доставки"));
      }
      loyLine = '<div class="cab-loy">' + mini + "<p>" + bits.join(" · ") + (order.live ? "" : " · демо") + "</p></div>";
    }
    const rateCard = delivered
      ? '<section class="cab-card cab-rate"><h2>Как вам заказ?</h2>' +
        starsHTML(order.id, rate, { label: "Как вам заказ?" }) +
        "</section>"
      : "";
    const stageHeadings = [
      "Заказ принят",
      "Печём ваш заказ",
      order.method === "pickup" ? "Заказ готов к выдаче" : "Курьер уже в пути",
      order.method === "pickup" ? "Заказ выдан" : "Заказ доставлен",
    ];
    const statusHeading = order.osStatusLabel || stageHeadings[stage] || names[stage];
    const livePill = delivered
      ? '<span class="cab-live-pill is-done">Завершён</span>'
      : '<span class="cab-live-pill"><i aria-hidden="true"></i>Обновляется автоматически</span>';
    const orderItemsRows = (order.items || [])
      .map(function (it) {
        const lineSum = (it.price || 0) * (it.qty || 1);
        return (
          '<div class="cab-item-row"><span>' +
          escapeHtml(itemTitle(it)) +
          (it.qty > 1 ? " × " + it.qty : "") +
          "</span><b>" +
          escapeHtml(H && H.money ? H.money(lineSum) : lineSum + " ₽") +
          "</b></div>"
        );
      })
      .join("") +
      (order.method === "delivery"
        ? '<div class="cab-item-row is-sub"><span>Доставка</span><b>' +
          (order.fee ? escapeHtml(H && H.money ? H.money(order.fee) : order.fee + " ₽") : "Бесплатно") +
          "</b></div>"
        : "") +
      (order.discount > 0
        ? '<div class="cab-item-row is-disc"><span>Скидка</span><b>−' +
          escapeHtml(H && H.money ? H.money(order.discount) : order.discount + " ₽") +
          "</b></div>"
        : "") +
      (order.bonusRedeemed > 0
        ? '<div class="cab-item-row is-disc"><span>Бонусы</span><b>−' +
          escapeHtml(H && H.money ? H.money(order.bonusRedeemed) : order.bonusRedeemed + " ₽") +
          "</b></div>"
        : "") +
      '<div class="cab-item-row is-total"><span>Итого</span><b>' +
      moneySuper(order.total, { kop: true }) +
      "</b></div>";
    root.innerHTML =
      '<div class="cab cab-track">' +
      '<div class="cab-top">' +
      '<a class="cab-back-ico" href="profile.html#orders" aria-label="Назад">' + backSvg() + "</a>" +
      '<h1>Заказ ' + escapeHtml(order.code || String(order.id)) + "</h1>" +
      livePill +
      "</div>" +
      '<section class="cab-card cab-tracker-card">' +
      '<p class="cab-status">' + escapeHtml(statusHeading) + "</p>" +
      eta +
      stepperHTML(stage) +
      '<div class="cab-place cab-place-inline">' +
      "<div><b>" + typ + "</b><p>" + escapeHtml(addr) + "</p><p class=\"cab-city\">" + city + " · демо</p></div>" +
      '<a class="cab-route" href="' + escapeHtml(mapsUrl(addr)) + '" target="_blank" rel="noopener noreferrer">Маршрут</a>' +
      "</div>" +
      "</section>" +
      rateCard +
      '<section class="cab-card cab-detail">' +
      '<div class="cab-detail-top">' +
      '<div><b class="cab-code">Состав заказа</b>' +
      '<span class="cab-detail-sum">' + escapeHtml(when) + "</span></div>" +
      "</div>" +
      photosHTML(order.items) +
      '<div class="cab-items-list">' + orderItemsRows + "</div>" +
      loyLine +
      "</section>" +
      '<div class="cab-actions">' +
      '<button type="button" class="cab-btn-ghost" data-open-receipt>Чек</button>' +
      '<a class="cab-btn-ghost" href="contacts.html">Связаться с нами</a>' +
      "</div>" +
      receiptHTML(order) +
      '<div class="cab-sticky">' +
      '<button type="button" class="btn cab-sticky-btn" data-repeat="' + escapeHtml(String(order.id)) + '">Повторить заказ</button>' +
      "</div></div>";
    bindStars(root);
    bindRepeats(root);
    bindReceipt(root);
    restoreUiState(root, uiState);
  }

  function bindRepeats(root) {
    root.querySelectorAll("[data-repeat]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        const order = C.orderById(btn.getAttribute("data-repeat"));
        if (order) repeatOrder(order);
      });
    });
  }
  function bindReceipt(root) {
    const sheet = root.querySelector("[data-receipt]");
    if (!sheet) return;
    function open() {
      sheet.removeAttribute("hidden");
      document.body.classList.add("cab-sheet-open");
    }
    function close() {
      sheet.setAttribute("hidden", "");
      document.body.classList.remove("cab-sheet-open");
    }
    root.querySelectorAll("[data-open-receipt]").forEach(function (btn) {
      btn.addEventListener("click", open);
    });
    root.querySelectorAll("[data-receipt-close]").forEach(function (btn) {
      btn.addEventListener("click", close);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });
  }

  function mountCabinet() {
    const profileRoot = document.querySelector("[data-cabinet]");
    const orderRoot = document.querySelector("[data-order-page]");
    if (profileRoot && C.auth()) paintProfile(profileRoot);
    if (orderRoot && C.auth()) paintOrder(orderRoot);
  }
  if (!window.__hlebnoCabAuth) {
    window.__hlebnoCabAuth = true;
    window.addEventListener("hlebno:orders", function () { const pr = document.querySelector("[data-cabinet]"); if (pr && C.auth()) { if (window.HlebnoStage3 && window.HlebnoStage3.renderProfile && pr.querySelector(".s3-profile")) { const sc = document.querySelector(".mob-scroll"); const sy = sc ? sc.scrollTop : 0; const wy = window.scrollY; window.HlebnoStage3.renderProfile(); if (sc && sc.scrollTop !== sy) sc.scrollTop = sy; if (window.scrollY !== wy) window.scrollTo(0, wy); } else paintProfile(pr); } const or = document.querySelector("[data-order-page]"); if (or && C.auth()) paintOrder(or); });
  window.addEventListener("hlebno:auth", function () {
      const profileRoot = document.querySelector("[data-cabinet]");
      if (profileRoot && C.auth()) paintProfile(profileRoot);
    });
  }
  mountCabinet();

  window.HlebnoCabinet = {
    greeting: greeting,
    moneySuper: moneySuper,
    repeatOrder: repeatOrder,
    yearSavings: yearSavings,
    mount: mountCabinet,
  };
})();
