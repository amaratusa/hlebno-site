(function () {
  const cart = window.HlebnoCart;

  const tabbar = document.createElement("nav");
  tabbar.className = "tabbar";
  tabbar.setAttribute("data-glass", "tabs");
  /* Chromium преломляет живую страницу (как определяет сама библиотека), Safari/Firefox — матовое стекло: помечаем движок для css/site.css. */
  if (/Chrom(e|ium)\//.test(navigator.userAgent) && window.CSS && CSS.supports && CSS.supports("backdrop-filter", "url(#a)")) document.documentElement.classList.add("lg-live");
  tabbar.setAttribute("aria-label", "Разделы");
  tabbar.innerHTML =
    '<a href="index.html" data-tab="home" data-nav>' +
    '<span class="tab-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/></svg></span>' +
    "<span>Главная</span></a>" +
    '<a href="catalog.html" data-tab="catalog" data-nav>' +
    '<span class="tab-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg></span>' +
    "<span>Каталог</span></a>" +
    '<a href="login.html" data-tab="cabinet" data-account data-nav>' +
    '<span class="tab-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></span>' +
    "<span>Кабинет</span></a>" +
    '<a href="cart.html" data-tab="cart" data-nav>' +
    '<span class="tab-ico"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>' +
    '<span class="n" data-cart-badge hidden></span></span>' +
    "<span>Корзина</span></a>" +
    '<button type="button" data-tab="menu" data-tab-menu aria-expanded="false" aria-controls="drawer">' +
    '<span class="tab-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></span>' +
    "<span>Меню</span></button>";
  document.body.appendChild(tabbar);

  /* Плашка с акцией над нижней капсулой (только телефон). Закрытие запоминаем в localStorage. */
  const PROMO_KEY = "hlebno-promo-focaccia-v1";
  /* Плашку акции не показываем в корзине, после заказа и на страницах форм/кабинета — там она мешает вводу. */
  const PROMO_HIDDEN_ON = ["cart", "checkout", "success", "register", "login", "forgot", "profile", "settings", "orders"];
  const promoPct = window.HLEBNO && window.HLEBNO.discount ? window.HLEBNO.discount("focaccia") : 20;
  const promo = document.createElement("div");
  promo.className = "promo";
  promo.setAttribute("data-glass", "");
  promo.setAttribute("role", "note");
  promo.hidden = true;
  promo.innerHTML =
    '<a class="promo-link" href="product.html?id=focaccia"><b class="promo-tag">−' + promoPct + "%</b>" +
    "<span>на фокаччу до 31 декабря</span></a>" +
    '<button type="button" class="promo-close" aria-label="Закрыть акцию">' +
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
  document.body.insertBefore(promo, tabbar);
  function promoClosed() {
    try { return localStorage.getItem(PROMO_KEY) === "1"; } catch (e) { return false; }
  }
  /* Плавающая стеклянная плашка корзины над нижней капсулой: сумма и прогресс до бесплатной доставки (порог — как в корзине). */
  const cartbar = document.createElement("a");
  cartbar.className = "cartbar";
  cartbar.href = "cart.html";
  cartbar.hidden = true;
  cartbar.setAttribute("aria-label", "Корзина");
  document.body.insertBefore(cartbar, tabbar);
  function rub(n) {
    return window.HLEBNO && window.HLEBNO.money ? window.HLEBNO.money(n) : n + " ₽";
  }
  function paintCartbar() {
    const C = window.HlebnoCart;
    if (!C) return;
    const name = pageName(location.pathname + location.search).split("?")[0];
    const sum = C.subtotal();
    const show = C.count() > 0 && sum > 0 && PROMO_HIDDEN_ON.indexOf(name) < 0;
    cartbar.hidden = !show;
    document.body.classList.toggle("has-cartbar", show);
    if (!show) return;
    const goal = C.FREE_AT || 2000;
    const left = Math.max(0, goal - sum);
    const pct = Math.min(100, Math.max(0, (sum / goal) * 100));
    const n = C.count();
    /* Разметку строим один раз, дальше обновляем текст и ширину полосы на месте,
       чтобы полоса плавно анимировалась при +/−, а не пересоздавалась. */
    if (!cartbar.querySelector(".cartbar-track")) {
      cartbar.innerHTML =
        '<span class="cartbar-top"><b class="cartbar-sum"></b><span class="cartbar-n"></span>' +
        '<span class="cartbar-go">В корзину<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></span></span>' +
        '<span class="cartbar-note"></span>' +
        '<span class="cartbar-track" aria-hidden="true"><i style="width:0%"></i></span>';
    }
    cartbar.querySelector(".cartbar-sum").textContent = rub(sum);
    cartbar.querySelector(".cartbar-n").textContent = n + " " + plural(n);
    cartbar.querySelector(".cartbar-note").textContent = left > 0 ? "Ещё " + rub(left) + " до бесплатной доставки" : "Бесплатная доставка ✓";
    cartbar.querySelector(".cartbar-track i").style.width = pct.toFixed(2) + "%";
  }
  function plural(n) {
    const a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return "товар";
    if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return "товара";
    return "товаров";
  }
  function paintPromo() {
    const C = window.HlebnoCart;
    const name = pageName(location.pathname + location.search).split("?")[0];
    const empty = !C || C.count() < 1;
    const show = empty && !promoClosed() && PROMO_HIDDEN_ON.indexOf(name) < 0;
    promo.hidden = !show;
    document.body.classList.toggle("has-promo", show);
    paintCartbar();
  }
  window.addEventListener("hlebno:cart", function () { paintPromo(); });
  promo.querySelector(".promo-close").addEventListener("click", function () {
    try { localStorage.setItem(PROMO_KEY, "1"); } catch (e) { /* без хранилища плашка закроется до перезагрузки */ }
    promo.hidden = true;
    document.body.classList.remove("has-promo");
  });

  const shells = new Map();
  const inflight = new Map();

  function paintAccountLinks() {
    const auth = cart && cart.auth();
    document.querySelectorAll("[data-account]").forEach(function (a) {
      if (auth) {
        a.setAttribute("href", "profile.html");
        if (a.getAttribute("aria-label")) a.setAttribute("aria-label", "Личный кабинет");
      } else {
        a.setAttribute("href", "login.html");
      }
    });
  }
  paintAccountLinks();

  let prevBadge = cart ? cart.count() : 0;
  document.querySelectorAll("[data-cart-badge]").forEach(function (el) {
    if (prevBadge > 0) {
      el.hidden = false;
      el.textContent = String(prevBadge);
    } else {
      el.hidden = true;
      el.textContent = "";
    }
  });

  const burger = document.querySelector(".burger");
  const drawer = document.getElementById("drawer");
  const closeBtn = document.querySelector(".drawer-close");
  function setInert(on) {
    ["header.hdr", "main", "footer"].forEach(function (sel) {
      const el = document.querySelector(sel);
      if (!el) return;
      if (on) el.setAttribute("inert", "");
      else el.removeAttribute("inert");
    });
  }
  function menuTrigger() {
    const menuBtn = document.querySelector("[data-tab-menu]");
    if (menuBtn && menuBtn.offsetParent) return menuBtn;
    return burger;
  }
  function openNav() {
    if (!drawer) return;
    document.body.classList.add("nav-open");
    drawer.removeAttribute("hidden");
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-modal", "true");
    drawer.setAttribute("aria-label", "Меню");
    setInert(true);
    if (burger) burger.setAttribute("aria-expanded", "true");
    const menuBtn = document.querySelector("[data-tab-menu]");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "true");
    paintTabs();
    paintAccountCard();
    const close = drawer.querySelector(".drawer-close");
    if (close) close.focus();
  }
  function closeNav(opts) {
    opts = opts || {};
    const was = document.body.classList.contains("nav-open");
    document.body.classList.remove("nav-open");
    if (drawer) drawer.setAttribute("hidden", "");
    setInert(false);
    if (burger) burger.setAttribute("aria-expanded", "false");
    const menuBtn = document.querySelector("[data-tab-menu]");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
    paintTabs();
    if (was && opts.focus) {
      const back = menuTrigger();
      if (back && typeof back.focus === "function") back.focus();
    }
  }
  if (burger) {
    burger.addEventListener("click", function () {
      if (document.body.classList.contains("nav-open")) closeNav({ focus: true });
      else openNav();
    });
  }
  if (closeBtn) closeBtn.addEventListener("click", function () { closeNav({ focus: true }); });
  if (drawer) {
    drawer.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeNav);
    });
  }
  function drawerFocusables() {
    if (!drawer) return [];
    return Array.prototype.filter.call(
      drawer.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'),
      function (el) {
        if (el.closest("[hidden]")) return false;
        return el.getClientRects().length > 0;
      }
    );
  }
  document.addEventListener("keydown", function (e) {
    const navOpen = document.body.classList.contains("nav-open");
    if (e.key === "Escape") {
      if (document.body.classList.contains("loy-qr-open")) return;
      if (document.body.classList.contains("cab-sheet-open")) return;
      if (window.HlebnoSheet && window.HlebnoSheet.isOpen()) return;
      if (!navOpen) return;
      e.preventDefault();
      closeNav({ focus: true });
      return;
    }
    if (e.key !== "Tab" || !navOpen || !drawer) return;
    const nodes = drawerFocusables();
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || !drawer.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !drawer.contains(active))) {
      e.preventDefault();
      first.focus();
    }
  });

  /* Демо-данные плашки кабинета: карта, бонусы, прогресс уровня и статус заказа только для прототипа */
  var ORDER_STAGES = ["Принят", "Печём", "В пути", "Доставлен"];
  function greeting() {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) return "Доброе утро";
    if (h >= 12 && h < 17) return "Добрый день";
    if (h >= 17 && h < 23) return "Добрый вечер";
    return "Доброй ночи";
  }
  function demoOrderStage(order) {
    const hrs = (Date.now() - (order.at || 0)) / 3600000;
    if (hrs < 1) return 0;
    if (hrs < 3) return 1;
    if (hrs < 6) return 2;
    return 3;
  }
  function demoEta(order) {
    const eta = (order.at || Date.now()) + 6 * 3600000;
    return new Date(eta).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
  }
  function money(n) {
    return window.HLEBNO ? window.HLEBNO.money(n) : n + " ₽";
  }
  function shortTitle(id) {
    const p = window.HLEBNO && window.HLEBNO.P[id];
    if (!p) return id;
    const t = p.t;
    if (t.length <= 16) return t;
    const first = t.split(" ")[0];
    if (first.length >= 5) return first;
    return t.split(" ").slice(0, 2).join(" ");
  }
  function orderSummary(order) {
    const items = (order && order.items) || [];
    const parts = [];
    const take = items.slice(0, 3);
    take.forEach(function (it) {
      if (!it || !it.id) return;
      const name = shortTitle(it.id);
      parts.push(it.qty > 1 ? name + " ×" + it.qty : name);
    });
    if (items.length > 3) parts.push("ещё " + (items.length - 3));
    return parts.join(", ");
  }
  function loyaltyHTML(user) {
    const L = window.HlebnoLoyalty;
    if (!L) return "";
    const view = L.state(user);
    return (
      '<span class="drawer-loy">' +
      '<span class="drawer-loy-row">' +
      L.cardHTML(view, { mini: true }) +
      '<span class="drawer-loy-text">' +
      '<span class="drawer-loy-meta" data-loy-open>' + view.level.name + " · " + view.level.pct + "%</span>" +
      '<span class="drawer-loy-num">•••• ' + view.last4 + " · " + money(view.bonus) + "</span>" +
      "</span></span>" +
      L.progressTrackHTML(view, { compact: true }) +
      "</span>"
    );
  }
  function stepperHTML(stage) {
    let dots = "";
    let labs = "";
    ORDER_STAGES.forEach(function (name, i) {
      if (i) {
        dots += '<span class="seg' + (i <= stage ? " is-done" : "") + '"></span>';
      }
      let cls = "dot";
      if (i < stage) cls += " is-done";
      if (i === stage) cls += " is-on";
      dots += '<span class="' + cls + '"></span>';
      labs += '<span' + (i === stage ? ' class="is-on"' : "") + ">" + name + "</span>";
    });
    return '<span class="drawer-steps" aria-hidden="true">' + dots + "</span>" +
      '<span class="drawer-step-labs">' + labs + "</span>";
  }
  function paintDrawerCart() {
    const sum = cart ? cart.subtotal() : 0;
    const count = cart ? cart.count() : 0;
    const lines = cart && count ? cart.lines() : [];
    const box = document.querySelector("[data-drawer-cart]");
    document.querySelectorAll("[data-cart-sum]").forEach(function (el) {
      el.textContent = count > 0 ? money(sum) : "";
    });
    document.querySelectorAll("[data-cart-preview]").forEach(function (el) {
      if (!count) {
        el.innerHTML = "";
        return;
      }
      el.innerHTML = lines.slice(0, 2).map(function (l) {
        const src = window.HLEBNO ? window.HLEBNO.img(l.id) : "img/" + l.id + ".jpg";
        const alt = (l.product && l.product.t) || "";
        return '<img src="' + src + '" alt="' + alt + '">';
      }).join("");
    });
    document.querySelectorAll("[data-cart-empty]").forEach(function (el) {
      el.hidden = count > 0;
      el.textContent = count > 0 ? "" : "Пусто";
    });
    document.querySelectorAll("[data-drawer-checkout]").forEach(function (el) {
      el.hidden = count < 1;
    });
    if (box) box.classList.toggle("is-empty", count < 1);
  }
  function paintAccountCard() {
    const card = document.querySelector("[data-account-card]");
    if (!card) return;
    if (cart && cart.settleLoyalty) cart.settleLoyalty();
    const user = cart && cart.auth();
    const nameEl = card.querySelector("[data-acc-name]");
    const helloEl = card.querySelector("[data-acc-hello]");
    const mainEl = card.querySelector("[data-acc-main]");
    const addrEl = card.querySelector("[data-acc-address]");
    if (!user) {
      card.classList.add("is-guest");
      if (nameEl) nameEl.textContent = "Войти";
      if (helloEl) helloEl.textContent = "";
      if (mainEl) {
        mainEl.innerHTML =
          '<ul class="drawer-perks">' +
          "<li>Карта лояльности с бонусами</li>" +
          "<li>Статус заказа</li>" +
          "<li>Повтор в один тап</li>" +
          "</ul>";
      }
      if (addrEl) addrEl.textContent = "";
      card.setAttribute("href", "login.html");
      return;
    }
    card.classList.remove("is-guest");
    card.setAttribute("href", "profile.html");
    if (nameEl) nameEl.textContent = user.name || "Профиль";
    if (helloEl) helloEl.textContent = greeting();
    const loy = user;
    let orderHtml = "";
    if (cart.ensureDemoOrders) cart.ensureDemoOrders();
    const list = cart.orders() || [];
    const stageOf = cart.orderStage || demoOrderStage;
    const etaOf = cart.orderEta || demoEta;
    const stages = cart.STAGES || ORDER_STAGES;
    const active = list.filter(function (o) {
      return stageOf(o) < 3;
    })[0];
    const latest = list[0];
    if (active) {
      const stage = stageOf(active);
      const label = active.code || active.id;
      orderHtml =
        '<span class="drawer-ord" data-open-order="' + active.id + '">' +
        '<span class="drawer-ord-title">Заказ ' + label + " · " + stages[stage] + "</span>" +
        stepperHTML(stage) +
        '<span class="drawer-eta">Ожидаем к ' + etaOf(active) + "</span>" +
        "</span>";
    } else if (latest) {
      const sum = orderSummary(latest);
      const label = latest.code || latest.id;
      orderHtml =
        '<span class="drawer-ord" data-open-order="' + latest.id + '">' +
        '<span class="drawer-ord-title">Заказ ' + label + "</span>" +
        '<button type="button" class="drawer-repeat" data-repeat-order>Повторить прошлый заказ</button>' +
        (sum ? '<span class="drawer-ord-sum">' + sum + "</span>" : "") +
        "</span>";
    } else {
      orderHtml = '<span class="drawer-ord">Заказов пока нет</span>';
    }
    if (mainEl) mainEl.innerHTML = loyaltyHTML(user) + orderHtml;
    if (addrEl) {
      addrEl.textContent = user.address
        ? user.address
        : "Адрес доставки не указан";
    }
  }
  paintAccountCard();
  paintDrawerCart();

  const drawerCart = document.querySelector("[data-drawer-cart]");
  if (drawerCart) {
    drawerCart.addEventListener("click", function (e) {
      if (e.target.closest("[data-drawer-checkout]")) {
        closeNav();
        return;
      }
      closeNav();
      if (window.HlebnoSheet) window.HlebnoSheet.open();
      else location.href = "cart.html";
    });
  }
  if (drawer) {
    drawer.addEventListener("click", function (e) {
      const rpt = e.target.closest("[data-repeat-order]");
      if (rpt) {
        e.preventDefault();
        e.stopPropagation();
        const last = (cart.orders() || [])[0];
        if (!last || !last.items) return;
        last.items.forEach(function (it) {
          if (it.id && it.qty) cart.add(it.id, it.qty);
        });
        closeNav();
        if (window.HlebnoSheet) window.HlebnoSheet.open();
        return;
      }
      const go = e.target.closest("[data-open-order]");
      if (!go) return;
      e.preventDefault();
      e.stopPropagation();
      const id = go.getAttribute("data-open-order");
      if (!id) return;
      closeNav();
      location.href = "order.html?id=" + encodeURIComponent(id);
    });
  }

  window.addEventListener("hlebno:cart", function () {
    const c = window.HlebnoCart.count();
    const grew = c > prevBadge;
    prevBadge = c;
    paintDrawerCart();
    document.querySelectorAll("[data-cart-badge]").forEach(function (el) {
      if (c > 0) {
        el.hidden = false;
        el.textContent = String(c);
        if (grew) {
          el.classList.remove("is-bump");
          void el.offsetWidth;
          el.classList.add("is-bump");
        }
      } else {
        el.hidden = true;
        el.classList.remove("is-bump");
      }
    });
  });

  document.querySelectorAll("[data-logout]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      window.HlebnoCart.logout();
      window.location.href = "index.html";
    });
  });

  window.addEventListener("hlebno:orders", function () {
    paintAccountCard();
  });
  window.addEventListener("hlebno:auth", function () {
    paintAccountLinks();
    paintAccountCard();
    if (window.HlebnoLoyalty && !cart.auth()) window.HlebnoLoyalty.closeQr();
  });

  function pageName(pathAndSearch) {
    const u = new URL(pathAndSearch, location.origin);
    let name = u.pathname.split("/").pop() || "index";
    name = name.replace(/\.html$/, "");
    if (!name || name === "home") name = "index";
    return name + u.search;
  }
  function activeTabName() {
    if (document.body.classList.contains("nav-open")) return "menu";
    const name = pageName(location.pathname + location.search).split("?")[0];
    if (name === "index") return "home";
    if (name === "catalog" || name === "menu" || name === "product") return "catalog";
    if (name === "cart" || name === "checkout") return "cart";
    if (name === "profile" || name === "login" || name === "register" || name === "forgot" || name === "settings" || name === "orders") return "cabinet";
    return "";
  }
  function paintTabs() {
    const current = activeTabName();
    const open = document.body.classList.contains("nav-open");
    tabbar.querySelectorAll("[data-tab]").forEach(function (el) {
      const on = el.getAttribute("data-tab") === current;
      el.classList.toggle("is-on", on);
      if (el.tagName === "A") {
        if (on) el.setAttribute("aria-current", "page");
        else el.removeAttribute("aria-current");
      }
    });
    const menuBtn = tabbar.querySelector("[data-tab-menu]");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    /* millkivey/liquid-glass после нажатия сам ставит aria-current на нажатую кнопку.
       «Меню» — не страница: при открытом бургере капля стоит на «Меню», после закрытия — возвращается на текущий раздел. */
    if (menuBtn) {
      if (open) {
        menuBtn.setAttribute("aria-current", "page");
        tabbar.querySelectorAll("a[aria-current]").forEach(function (el) { el.removeAttribute("aria-current"); });
      } else if (menuBtn.hasAttribute("aria-current")) {
        menuBtn.removeAttribute("aria-current");
        const back = tabbar.querySelector('a[data-tab="' + current + '"]');
        if (back) back.setAttribute("aria-current", "page");
      }
    }
    if (burger) burger.setAttribute("aria-expanded", open ? "true" : "false");
    paintPromo();
  }
  function bodyAttrs(el) {
    const attrs = [];
    Array.prototype.forEach.call(el.attributes, function (a) {
      if (a.name !== "class") attrs.push([a.name, a.value]);
    });
    return attrs;
  }
  function shellFrom(doc, title, className) {
    const main = doc.querySelector ? doc.querySelector("main") : null;
    const footer = doc.querySelector ? doc.querySelector("footer") : null;
    return {
      title: title,
      className: className || "",
      attrs: bodyAttrs(doc.body || doc),
      main: main ? main.outerHTML : "",
      footer: footer ? footer.outerHTML : "",
    };
  }
  function snapshotHere() {
    shells.set(location.pathname + location.search, shellFrom(document, document.title, document.body.className));
  }
  function parseShell(html) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    return shellFrom(doc, doc.title, doc.body ? doc.body.className : "");
  }
  function prefetch(href) {
    const abs = new URL(href, location.href);
    const key = abs.pathname + abs.search;
    if (shells.has(key)) return Promise.resolve();
    if (inflight.has(key)) return inflight.get(key);
    const link = document.createElement("link");
    link.rel = "prefetch";
    link.as = "document";
    link.href = abs.href;
    document.head.appendChild(link);
    const job = fetch(abs.href, { credentials: "same-origin" }).then(function (res) {
      if (!res.ok) throw new Error("prefetch");
      return res.text();
    }).then(function (html) {
      shells.set(key, parseShell(html));
    }).catch(function () { /* переход уйдёт обычной загрузкой */ }).finally(function () {
      inflight.delete(key);
    });
    inflight.set(key, job);
    return job;
  }
  function applyShell(shell) {
    document.title = shell.title || document.title;
    document.body.className = (shell.className || "").replace(/\bnav-open\b/g, " ").replace(/\s+/g, " ").trim();
    Array.prototype.map.call(document.body.attributes, function (a) { return a.name; }).forEach(function (name) {
      if (name !== "class") document.body.removeAttribute(name);
    });
    (shell.attrs || []).forEach(function (pair) {
      if (pair[0] === "class") return;
      document.body.setAttribute(pair[0], pair[1]);
    });
    const main = document.querySelector("main");
    if (main && shell.main) main.outerHTML = shell.main;
    const footer = document.querySelector("footer");
    if (shell.footer) {
      if (footer) footer.outerHTML = shell.footer;
      else tabbar.insertAdjacentHTML("beforebegin", shell.footer);
    } else if (footer) footer.remove();
  }
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      const s = document.createElement("script");
      s.src = src;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error(src)); };
      document.body.appendChild(s);
    });
  }
  function remount() {
    const jobs = [];
    if (document.getElementById("carousel")) {
      if (window.HlebnoCarouselBoot) window.HlebnoCarouselBoot();
      else jobs.push(loadScript("js/carousel.js"));
    }
    if (document.body.classList.contains("home") && !window.HlebnoHome) jobs.push(loadScript("js/home.js"));
    const cab = document.querySelector("[data-cabinet], [data-order-page]");
    if (cab) {
      if (window.HlebnoCabinet && window.HlebnoCabinet.mount) window.HlebnoCabinet.mount();
      else jobs.push(loadScript("js/cabinet.js"));
    }
    return Promise.all(jobs).then(function () {
      if (window.HlebnoPages && window.HlebnoPages.mount) window.HlebnoPages.mount();
      if (window.HlebnoHome) window.HlebnoHome.mount();
      if (window.HlebnoQuick) window.HlebnoQuick.paint();
      ensureScroll();
      paintAccountLinks();
      paintAccountCard();
      paintDrawerCart();
      paintTabs();
    });
  }
  function navigate(href, opts) {
    opts = opts || {};
    const push = opts.push !== false;
    const abs = new URL(href, location.href);
    const key = abs.pathname + abs.search;
    const here = location.pathname + location.search;
    if (push && pageName(key) === pageName(here)) {
      closeNav({ focus: false });
      window.scrollTo(0, 0);
      paintTabs();
      return Promise.resolve();
    }
    const pending = shells.has(key) ? Promise.resolve() : prefetch(abs.href);
    return pending.then(function () {
      const shell = shells.get(key);
      if (!shell) {
        location.href = abs.href;
        return;
      }
      if (window.HlebnoCarousel && window.HlebnoCarousel.pause) window.HlebnoCarousel.pause();
      closeNav();
      if (window.HlebnoSheet && window.HlebnoSheet.isOpen()) window.HlebnoSheet.close();
      applyShell(shell);
      if (push) history.pushState({ hlebno: 1 }, "", key);
      window.scrollTo(0, 0);
      return remount();
    });
  }

  tabbar.addEventListener("click", function (e) {
    const menu = e.target.closest("[data-tab-menu]");
    if (menu) {
      if (document.body.classList.contains("nav-open")) closeNav({ focus: true });
      else openNav();
      /* Библиотека отмечает нажатую вкладку в следующем кадре — после неё ещё раз синхронизируем каплю. */
      requestAnimationFrame(function () { requestAnimationFrame(paintTabs); });
      setTimeout(paintTabs, 60);
      return;
    }
    const a = e.target.closest("a[data-nav]");
    if (!a) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    const tab = a.getAttribute("data-tab");
    tabbar.querySelectorAll("[data-tab]").forEach(function (el) {
      const on = el.getAttribute("data-tab") === tab;
      el.classList.toggle("is-on", on);
      if (el.tagName === "A") {
        if (on) el.setAttribute("aria-current", "page");
        else el.removeAttribute("aria-current");
      }
    });
    navigate(a.getAttribute("href"));
  });

  function ensureScroll() {
    const narrow = window.matchMedia("(max-width: 768px)").matches && !document.body.classList.contains("home");
    let scroller = document.querySelector(".mob-scroll");
    const main = document.querySelector("main");
    const footer = document.querySelector("footer");
    if (!main) return;
    if (narrow) {
      if (!scroller) {
        scroller = document.createElement("div");
        scroller.className = "mob-scroll";
        main.before(scroller);
      }
      if (main.parentElement !== scroller) scroller.appendChild(main);
      if (footer && footer.parentElement !== scroller) scroller.appendChild(footer);
      return;
    }
    if (!scroller) return;
    const parent = scroller.parentNode;
    while (scroller.firstChild) parent.insertBefore(scroller.firstChild, scroller);
    scroller.remove();
  }

  /* Клавиатура iOS: при фокусе в поле ввода фиксированные .tabbar и .promo всплывают поверх поля.
     Пока поле в фокусе (или visualViewport сжат клавиатурой), ставим body.kbd-open — css прячет их через display:none. */
  (function keyboardGuard() {
    const NON_TEXT = /^(checkbox|radio|button|submit|reset|range|color|file|hidden|image)$/i;
    function isTextField(el) {
      if (!el || el.nodeType !== 1) return false;
      const tag = el.tagName;
      if (tag === "TEXTAREA" || tag === "SELECT") return true;
      if (el.isContentEditable || el.getAttribute("contenteditable") === "true") return true;
      if (tag !== "INPUT") return false;
      return !NON_TEXT.test(el.getAttribute("type") || "text");
    }
    const vv = window.visualViewport;
    function vvShrunk() {
      if (!vv) return false;
      if (vv.scale && Math.abs(vv.scale - 1) > 0.05) return false; /* pinch-zoom — не клавиатура */
      return window.innerHeight - vv.height > 150;
    }
    let closeTimer = 0;
    function openKbd() {
      clearTimeout(closeTimer);
      closeTimer = 0;
      document.body.classList.add("kbd-open");
    }
    function closeKbd() {
      if (!document.body.classList.contains("kbd-open")) return;
      document.body.classList.remove("kbd-open");
      /* Панель снова видима — перерисовываем активную вкладку и даём liquid-glass перемерить каплю. */
      paintTabs();
      window.dispatchEvent(new Event("resize"));
      requestAnimationFrame(function () { paintTabs(); });
    }
    function scheduleClose() {
      clearTimeout(closeTimer);
      closeTimer = setTimeout(function () {
        closeTimer = 0;
        if (isTextField(document.activeElement)) return;
        if (vvShrunk()) return; /* клавиатура ещё на экране */
        closeKbd();
      }, 120);
    }
    document.addEventListener("focusin", function (e) {
      if (isTextField(e.target)) openKbd();
      else if (document.body.classList.contains("kbd-open")) scheduleClose();
    });
    document.addEventListener("focusout", function (e) {
      if (!isTextField(e.target)) return;
      scheduleClose();
    });
    if (vv) {
      vv.addEventListener("resize", function () {
        if (vvShrunk()) {
          if (isTextField(document.activeElement)) openKbd();
        } else if (!isTextField(document.activeElement)) {
          scheduleClose();
        }
      });
    }
  })();

  snapshotHere();
  history.replaceState({ hlebno: 1 }, "", location.pathname + location.search);
  ["index.html", "catalog.html", "cart.html", "login.html", "profile.html"].forEach(prefetch);
  ensureScroll();
  paintTabs();
  const scrollMq = window.matchMedia("(max-width: 768px)");
  if (scrollMq.addEventListener) scrollMq.addEventListener("change", ensureScroll);
  window.addEventListener("popstate", function () {
    navigate(location.pathname + location.search, { push: false });
  });
})();

/* Шторка корзины: иконка в шапке открывает лист, а не страницу /cart */
(function () {
  const C = window.HlebnoCart;
  const H = window.HLEBNO;
  if (!C || !H) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let open = false;
  let dragging = false;
  let startY = 0;
  let startT = 0;
  let lastY = 0;
  let lastT = 0;
  let dragDy = 0;
  let prevFocus = null;
  let unlockY = 0;

  const root = document.createElement("div");
  root.className = "sheet-root";
  root.hidden = true;
  root.innerHTML =
    '<div class="sheet-backdrop" data-sheet-dismiss></div>' +
    '<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabindex="-1">' +
    '<div class="sheet-handle-wrap" data-sheet-drag><div class="sheet-handle"></div></div>' +
    '<div class="sheet-bar" data-sheet-drag>' +
    '<h2 id="sheet-title">Корзина</h2>' +
    '<button type="button" class="sheet-close" aria-label="Закрыть" data-sheet-dismiss>×</button>' +
    "</div>" +
    '<div class="sheet-body" data-sheet-body></div>' +
    '<div class="sheet-foot" data-sheet-foot></div>' +
    "</div>";
  document.body.appendChild(root);
  const sheet = root.querySelector(".sheet");
  const bodyEl = root.querySelector("[data-sheet-body]");
  const footEl = root.querySelector("[data-sheet-foot]");

  function hintText() {
    const q = C.quote("delivery", "ул. Примерная, 10, Приморский район");
    if (!C.lines().length) return "";
    // Короткая подсказка в одну строку; когда минимум 700 ₽ набран — строку не показываем
    // (стоимость доставки считается на оформлении).
    if (q.note === "min") {
      return "До доставки ещё " + H.money(C.MIN_DEL - q.sub) + " (от " + H.money(C.MIN_DEL) + ")";
    }
    return "";
  }

  function render() {
    const lines = C.lines();
    if (!lines.length) {
      bodyEl.innerHTML =
        '<div class="sheet-empty"><p>Корзина пуста</p><a class="btn" href="catalog.html" data-sheet-nav>Смотреть каталог</a></div>';
      footEl.hidden = true;
      footEl.innerHTML = "";
      return;
    }
    footEl.hidden = false;
    let rows = "";
    lines.forEach(function (l) {
      rows +=
        '<div class="sheet-swipe" data-swipe="' + l.id + '">' +
        '<button type="button" class="sheet-swipe-del" data-sheet-remove="' + l.id + '" tabindex="-1" aria-hidden="true">' +
        TRASH_ICO + '<span>Удалить</span></button>' +
        '<div class="sheet-line">' +
        '<a href="product.html?id=' +
        l.id +
        '" data-sheet-nav><img src="' +
        H.img(l.id) +
        '" alt="' +
        l.product.t +
        '"></a>' +
        "<div><h3><a href=\"product.html?id=" +
        l.id +
        '" data-sheet-nav>' +
        l.product.t +
        "</a></h3>" +
        '<div class="w">' +
        l.product.u +
        " · " +
        H.priceHTML(l.id) +
        "</div>" +
        '<div class="qty" style="height:36px;margin-top:8px;width:max-content">' +
        '<button type="button" data-sheet-qty="' +
        l.id +
        ":" +
        (l.qty - 1) +
        '">−</button><b>' +
        l.qty +
        '</b><button type="button" data-sheet-qty="' +
        l.id +
        ":" +
        (l.qty + 1) +
        '">+</button></div>' +
        "</div>" +
        '<div class="pr">' +
        H.money(l.sum) +
        '<button type="button" class="sheet-remove sheet-remove-ico" data-sheet-remove="' +
        l.id +
        '" aria-label="Удалить ' + String(l.product.t).replace(/"/g, "&quot;") + '">' + TRASH_ICO + "</button>" +
        "</div></div></div>";
    });
    bodyEl.innerHTML = rows;
    const sub = C.subtotal();
    const L = window.HlebnoLoyalty;
    const user = C.auth();
    if (C.settleLoyalty) C.settleLoyalty();
    const addr = sessionStorage.getItem("hlebno-addr") || "ул. Примерная, 10, Приморский район";
    const qDel = C.quote("delivery", addr);
    const payable = qDel && qDel.total != null ? qDel.total : sub;
    const apply = L && L.applyHTML ? L.applyHTML(user, payable, { next: "checkout.html" }) : null;
    const qL = apply ? apply.q : null;
    const paid = qL ? qL.paid : sub;
    footEl.innerHTML = compactFootHTML(apply, qL, sub, paid, hintText());
  }

  const TRASH_ICO =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13"/><path d="M9 7V4h6v3"/></svg>';

  function pluralBonus(n) {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return "бонусов";
    if (b === 1) return "бонус";
    if (b >= 2 && b <= 4) return "бонуса";
    return "бонусов";
  }

  /* Компактный нижний блок шторки: бонусы в одну строку, без дублей в итогах */
  function compactFootHTML(apply, qL, sub, paid, hint) {
    const L = window.HlebnoLoyalty;
    let bonus = "";
    const earn = qL ? qL.earn : 0;
    if (apply && qL && qL.guest) {
      bonus =
        '<div class="sheet-bonus is-guest">' +
        '<div class="sheet-bonus-txt"><b>Бонусы</b>' +
        (earn > 0 ? '<span>+' + earn + " после доставки</span>" : "<span>после входа</span>") +
        "</div>" +
        '<a class="sheet-bonus-login" href="login.html?next=checkout.html" data-sheet-nav>Войти</a>' +
        "</div>";
    } else if (apply && qL) {
      const id = "sheet-redeem";
      const on = !!(qL.wanted && qL.canRedeem);
      const sub2 = qL.canRedeem
        ? "до " + H.money(qL.maxRedeem)
        : (qL.bonus || 0) < 1 ? "нет бонусов" : "недоступно";
      bonus =
        '<div class="sheet-bonus">' +
        '<div class="sheet-bonus-txt"><b>Списать бонусы</b><span>' + sub2 +
        (qL.bonus > 0 ? " · на карте " + qL.bonus : "") + "</span></div>" +
        '<label class="loy-sw' + (on ? " is-on" : "") + (qL.canRedeem ? "" : " is-off") + '">' +
        '<input id="' + id + '" type="checkbox" data-loy-redeem role="switch" aria-label="Списать бонусы"' +
        (on ? " checked" : "") + (qL.canRedeem ? "" : " disabled") + "><i></i></label>" +
        "</div>";
    }
    const redeem = qL ? qL.redeem : 0;
    const diff = Math.round((sub - paid) * 100) / 100;
    let breakdown = "";
    if (redeem > 0 || Math.abs(diff) > 0.001) {
      const parts = ["Товары " + H.money(sub)];
      if (redeem > 0) parts.push("Бонусы −" + H.money(redeem));
      const other = Math.round((diff - redeem) * 100) / 100;
      if (other > 0.001) parts.push("Скидка −" + H.money(other));
      else if (other < -0.001) parts.push("Доставка " + H.money(-other));
      breakdown = '<p class="sheet-break">' + parts.join(" · ") + "</p>";
    }
    const showEarn = !!(apply && qL && !qL.guest && earn > 0);
    const savings = C.savings && C.savings() > 0
      ? '<p class="save-note sheet-save">Скидка по акции уже учтена: −' + H.money(C.savings()) + "</p>"
      : "";
    return (
      bonus +
      breakdown +
      '<div class="row total sheet-pay"><span>К оплате' +
      (showEarn ? '<small class="sheet-earn">+' + earn + " " + pluralBonus(earn) + " после доставки</small>" : "") +
      "</span><span>" + H.money(paid) + "</span></div>" +
      savings +
      (hint ? '<p class="sheet-hint">' + hint + "</p>" : "") +
      '<a class="btn sheet-cta" href="checkout.html" data-sheet-nav>Оформить заказ</a>'
    );
  }

  function setOffset(dy) {
    const y = Math.max(0, dy);
    sheet.style.transform = "translate(-50%, " + y + "px)";
    const fade = Math.max(0, 1 - y / 420);
    const bd = root.querySelector(".sheet-backdrop");
    if (bd) bd.style.opacity = String(fade);
  }
  function clearOffset() {
    sheet.style.transform = "";
    const bd = root.querySelector(".sheet-backdrop");
    if (bd) bd.style.opacity = "";
  }

  function lockScroll() {
    unlockY = window.scrollY || window.pageYOffset || 0;
    document.body.classList.add("sheet-open");
    document.body.style.top = "-" + unlockY + "px";
  }
  function unlockScroll() {
    document.body.classList.remove("sheet-open");
    document.body.style.top = "";
    window.scrollTo(0, unlockY);
  }

  function finishClose() {
    open = false;
    root.hidden = true;
    root.classList.remove("is-open", "is-closing", "is-dragging");
    clearOffset();
    unlockScroll();
    if (prevFocus && typeof prevFocus.focus === "function") {
      try { prevFocus.focus(); } catch (e) {}
    }
  }

  function close() {
    if (!open && !root.classList.contains("is-open")) return;
    dragging = false;
    root.classList.remove("is-dragging");
    clearOffset();
    if (reduced.matches) {
      finishClose();
      return;
    }
    root.classList.remove("is-open");
    root.classList.add("is-closing");
    let done = false;
    function end() {
      if (done) return;
      done = true;
      sheet.removeEventListener("transitionend", end);
      finishClose();
    }
    sheet.addEventListener("transitionend", end);
    setTimeout(end, 520);
  }

  function openSheet() {
    render();
    prevFocus = document.activeElement;
    root.hidden = false;
    lockScroll();
    open = true;
    if (reduced.matches) {
      root.classList.add("is-open");
      sheet.focus();
      return;
    }
    root.classList.remove("is-open", "is-closing");
    clearOffset();
    // force start position, then animate in
    void sheet.offsetWidth;
    requestAnimationFrame(function () {
      root.classList.add("is-open");
      sheet.focus();
    });
  }

  function onDragStart(event) {
    if (event.button != null && event.button !== 0) return;
    if (event.target.closest("[data-sheet-dismiss]")) return;
    dragging = true;
    startY = event.clientY;
    startT = Date.now();
    lastY = startY;
    lastT = startT;
    dragDy = 0;
    root.classList.add("is-dragging");
    if (event.pointerId != null && event.target.setPointerCapture) {
      try { event.target.setPointerCapture(event.pointerId); } catch (e) {}
    }
  }
  function onDragMove(event) {
    if (!dragging) return;
    lastY = event.clientY;
    lastT = Date.now();
    dragDy = lastY - startY;
    if (dragDy < 0) dragDy = 0;
    setOffset(dragDy);
  }
  function onDragEnd() {
    if (!dragging) return;
    dragging = false;
    root.classList.remove("is-dragging");
    const dt = Math.max(1, lastT - startT);
    const v = dragDy / dt;
    const tall = sheet.getBoundingClientRect().height || 400;
    const shouldClose = dragDy > Math.min(140, tall * 0.22) || v > 0.65;
    if (shouldClose) close();
    else clearOffset();
  }

  root.querySelectorAll("[data-sheet-drag]").forEach(function (el) {
    el.addEventListener("pointerdown", onDragStart);
  });
  window.addEventListener("pointermove", onDragMove);
  window.addEventListener("pointerup", onDragEnd);
  window.addEventListener("pointercancel", onDragEnd);

  /* Свайп влево по товару в шторке — удаление как в iOS */
  const SWIPE_OPEN = 88;
  let sw = null;
  let suppressClick = false;

  function swipeFront(row) { return row.querySelector(".sheet-line"); }
  function setSwipeX(row, x, animate) {
    const front = swipeFront(row);
    if (!front) return;
    front.style.transition = animate ? "" : "none";
    front.style.transform = x ? "translateX(" + x + "px)" : "";
  }
  function closeSwipe(row, animate) {
    if (!row) return;
    row.classList.remove("is-open", "is-swiping");
    setSwipeX(row, 0, animate !== false);
    const del = row.querySelector(".sheet-swipe-del");
    if (del) { del.setAttribute("aria-hidden", "true"); del.tabIndex = -1; }
  }
  function closeAllSwipes(except) {
    bodyEl.querySelectorAll(".sheet-swipe.is-open").forEach(function (row) {
      if (row !== except) closeSwipe(row);
    });
  }
  function openSwipe(row) {
    closeAllSwipes(row);
    row.classList.add("is-open");
    setSwipeX(row, -SWIPE_OPEN, true);
    const del = row.querySelector(".sheet-swipe-del");
    if (del) { del.removeAttribute("aria-hidden"); del.tabIndex = 0; }
  }
  function removeWithSwipe(row, id) {
    row.classList.add("is-removing");
    setSwipeX(row, -row.getBoundingClientRect().width, true);
    const h = row.getBoundingClientRect().height;
    row.style.height = h + "px";
    setTimeout(function () {
      row.style.height = "0px";
      row.style.opacity = "0";
    }, 140);
    setTimeout(function () {
      C.setQty(id, 0);
      render();
    }, reduced.matches ? 0 : 360);
  }

  bodyEl.addEventListener("pointerdown", function (e) {
    suppressClick = false;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const row = e.target.closest(".sheet-swipe");
    if (!row || e.target.closest(".sheet-swipe-del")) return;
    if (e.target.closest(".qty") && e.pointerType === "mouse") return;
    sw = {
      row: row,
      id: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
      base: row.classList.contains("is-open") ? -SWIPE_OPEN : 0,
      dir: null,
      dx: 0,
      moved: false,
    };
  });
  bodyEl.addEventListener("pointermove", function (e) {
    if (!sw || e.pointerId !== sw.id) return;
    const dx = e.clientX - sw.x0;
    const dy = e.clientY - sw.y0;
    if (!sw.dir) {
      if (Math.abs(dx) < 9 && Math.abs(dy) < 9) return;
      if (Math.abs(dy) >= Math.abs(dx)) {
        // вертикальная прокрутка списка — не мешаем
        sw = null;
        return;
      }
      sw.dir = "h";
      closeAllSwipes(sw.row);
      sw.row.classList.add("is-swiping");
      try { sw.row.setPointerCapture(e.pointerId); } catch (err) {}
    }
    sw.moved = true;
    let x = sw.base + dx;
    if (x > 0) x = x * 0.25; // мягкое сопротивление вправо
    const wmax = sw.row.getBoundingClientRect().width;
    if (x < -wmax) x = -wmax;
    sw.dx = x;
    setSwipeX(sw.row, x, false);
    sw.row.classList.toggle("is-deep", -x > Math.max(150, wmax * 0.45));
  });
  function endSwipe(e, cancel) {
    if (!sw || e.pointerId !== sw.id) return;
    const cur = sw;
    sw = null;
    if (cur.dir !== "h") {
      if (cur.row.classList.contains("is-open") && !cancel && Math.abs(e.clientX - cur.x0) < 6 && Math.abs(e.clientY - cur.y0) < 6) {
        // тап по открытой карточке закрывает её
        closeSwipe(cur.row);
        suppressClick = true;
      }
      return;
    }
    suppressClick = true;
    cur.row.classList.remove("is-swiping", "is-deep");
    const wmax = cur.row.getBoundingClientRect().width;
    const x = cur.dx;
    if (!cancel && -x > Math.max(150, wmax * 0.45)) {
      removeWithSwipe(cur.row, cur.row.getAttribute("data-swipe"));
    } else if (!cancel && -x > 50) {
      openSwipe(cur.row);
    } else {
      closeSwipe(cur.row);
    }
  }
  bodyEl.addEventListener("pointerup", function (e) { endSwipe(e, false); });
  bodyEl.addEventListener("pointercancel", function (e) { endSwipe(e, true); });

  root.addEventListener("click", function (e) {
    if (suppressClick) {
      suppressClick = false;
      if (!e.target.closest(".sheet-swipe-del")) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
    }
    const openRow = bodyEl.querySelector(".sheet-swipe.is-open");
    if (openRow && !e.target.closest(".sheet-swipe-del")) {
      closeAllSwipes();
      if (openRow.contains(e.target)) {
        e.preventDefault();
        return;
      }
    }
    if (e.target.closest("[data-sheet-dismiss]")) {
      e.preventDefault();
      close();
      return;
    }
    const qty = e.target.closest("[data-sheet-qty]");
    if (qty) {
      const parts = qty.getAttribute("data-sheet-qty").split(":");
      C.setQty(parts[0], Number(parts[1]));
      render();
      return;
    }
    const rm = e.target.closest("[data-sheet-remove]");
    if (rm) {
      C.setQty(rm.getAttribute("data-sheet-remove"), 0);
      render();
      return;
    }
    const nav = e.target.closest("[data-sheet-nav]");
    if (nav) close();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && open) {
      e.preventDefault();
      close();
    }
  });

  window.addEventListener("hlebno:cart", function () {
    if (open) render();
  });
  window.addEventListener("hlebno:loyalty", function () {
    if (open) render();
  });
  window.addEventListener("hlebno:auth", function () {
    if (open) render();
  });

  function isModified(e) {
    return e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1;
  }
  function intercept(e) {
    if (isModified(e)) return;
    e.preventDefault();
    if (document.body.classList.contains("nav-open")) {
      document.body.classList.remove("nav-open");
      const drawer = document.getElementById("drawer");
      if (drawer) drawer.setAttribute("hidden", "");
    }
    openSheet();
  }

  document.querySelectorAll('a[href="cart.html"]').forEach(function (a) {
    // Вкладка «Корзина» открывает страницу. Иконка в шапке по-прежнему открывает шторку.
    if (a.closest(".tabbar")) return;
    a.addEventListener("click", intercept);
  });

  window.HlebnoSheet = {
    open: openSheet,
    close: close,
    isOpen: function () { return open; },
  };
})();


/* Быстрое добавление с карточки: «+» превращается в степпер, шторка не открывается */
(function () {
  const C = window.HlebnoCart;
  if (!C) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  function paint(el) {
    const id = el.getAttribute("data-quick");
    const q = C.qty(id);
    const wide = el.classList.contains("quick-row");
    const fab = el.classList.contains("quick-fab");
    if (q < 1) {
      el.classList.remove("is-on");
      el.innerHTML = fab
        ? '<button type="button" class="quick-plus" data-qinc aria-label="Добавить в корзину"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>'
        : wide
        ? '<button type="button" class="quick-add" data-qinc>В корзину</button>'
        : '<button type="button" class="quick-plus" data-qinc aria-label="Добавить в корзину">+</button>';
    } else {
      el.classList.add("is-on");
      el.innerHTML =
        '<button type="button" data-qdec aria-label="Убрать">−</button><b>' +
        q +
        '</b><button type="button" data-qinc aria-label="Добавить">+</button>';
    }
  }

  function paintAll() {
    document.querySelectorAll("[data-quick]").forEach(paint);
  }

  function pop(el) {
    if (reduced.matches) return;
    el.classList.remove("is-pop");
    void el.offsetWidth;
    el.classList.add("is-pop");
  }

  document.addEventListener(
    "click",
    function (e) {
      const root = e.target.closest("[data-quick]");
      if (!root) return;
      e.preventDefault();
      e.stopPropagation();
      const id = root.getAttribute("data-quick");
      if (e.target.closest("[data-qdec]")) {
        C.setQty(id, C.qty(id) - 1);
        return;
      }
      if (e.target.closest("[data-qinc]") || !root.classList.contains("is-on")) {
        if (C.add(id, 1)) pop(root);
      }
    },
    true
  );

  document.addEventListener(
    "pointerdown",
    function (e) {
      if (e.target.closest("[data-quick]")) e.stopPropagation();
    },
    true
  );

  window.addEventListener("hlebno:cart", paintAll);
  window.HlebnoQuick = { paint: paintAll };
  paintAll();
})();
