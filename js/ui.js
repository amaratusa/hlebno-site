(function () {
  const cart = window.HlebnoCart;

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
  function openNav() {
    document.body.classList.add("nav-open");
    if (drawer) drawer.removeAttribute("hidden");
    if (burger) burger.setAttribute("aria-expanded", "true");
  }
  function closeNav() {
    document.body.classList.remove("nav-open");
    if (drawer) drawer.setAttribute("hidden", "");
    if (burger) burger.setAttribute("aria-expanded", "false");
  }
  if (burger) {
    burger.addEventListener("click", function () {
      if (document.body.classList.contains("nav-open")) closeNav();
      else openNav();
    });
  }
  if (closeBtn) closeBtn.addEventListener("click", closeNav);
  if (drawer) {
    drawer.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeNav);
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeNav();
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

  window.addEventListener("hlebno:auth", function () {
    paintAccountLinks();
    paintAccountCard();
    if (window.HlebnoLoyalty && !cart.auth()) window.HlebnoLoyalty.closeQr();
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
    if (q.note === "min") {
      return "До минимальной суммы доставки не хватает " + H.money(C.MIN_DEL - q.sub) + ". Доставка от " + H.money(C.MIN_DEL) + ".";
    }
    if (q.note === "fee") {
      return "Доставка " + H.money(C.FEE) + ". До бесплатной — ещё " + H.money(C.FREE_AT - q.sub) + ".";
    }
    if (q.note === "free") return "Доставка бесплатно — заказ от 2\u00a0000\u00a0₽.";
    return "Доставка 349\u00a0₽ до 2\u00a0000\u00a0₽, бесплатно от 2\u00a0000\u00a0₽. Минимум для доставки 700\u00a0₽.";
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
        H.money(l.product.p) +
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
        '<button type="button" class="sheet-remove" data-sheet-remove="' +
        l.id +
        '">Удалить</button></div>' +
        '<div class="pr">' +
        H.money(l.sum) +
        "</div></div>";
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
    const rowsSum = L && L.sumRowsHTML
      ? L.sumRowsHTML({ sub: sub, redeem: qL ? qL.redeem : 0, paid: paid, earn: qL ? qL.earn : 0, doubled: qL && qL.doubled })
      : '<div class="row"><span>Сумма</span><span>' + H.money(sub) + "</span></div>";
    footEl.innerHTML =
      (apply ? apply.html : "") +
      rowsSum +
      '<p class="sheet-hint">' +
      hintText() +
      "</p>" +
      '<a class="btn" style="width:100%;margin-top:12px" href="checkout.html" data-sheet-nav>Оформить заказ</a>';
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

  root.addEventListener("click", function (e) {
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
    // На самой странице корзины иконка тоже открывает шторку; прямой заход на /cart остаётся.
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
    if (q < 1) {
      el.classList.remove("is-on");
      el.innerHTML = '<button type="button" class="quick-plus" data-qinc aria-label="Добавить в корзину">+</button>';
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
