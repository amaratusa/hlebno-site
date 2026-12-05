(function () {
  const H = window.HLEBNO;
  const C = window.HlebnoCart;
  if (!H || !C) return;

  function el(html) {
    const t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content;
  }

  /* —— menu filter —— */
  const grid = document.querySelector("[data-menu-grid]");
  if (grid) {
    document.querySelectorAll("[data-chip]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll("[data-chip]").forEach(function (b) {
          b.classList.toggle("on", b === btn);
        });
        const cat = btn.getAttribute("data-chip");
        grid.querySelectorAll(".card").forEach(function (card) {
          card.hidden = !!(cat && card.getAttribute("data-cat") !== cat);
        });
      });
    });
  }

  /* —— product page —— */
  const pdp = document.querySelector("[data-pdp]");
  if (pdp) {
    const id = new URLSearchParams(location.search).get("id");
    const p = id && H.P[id];
    if (!p) {
      pdp.innerHTML =
        '<section class="err404 wrap"><h1>Нет такой позиции</h1><p class="lead" style="margin:8px auto 28px">Возможно, её ещё не испекли.</p><a class="btn" href="menu.html">В меню</a></section>';
    } else {
      document.title = p.t + " — ХЛЕБНО";
      let qty = 1;
      const out = p.st === "out";
      const badge = p.b === "NEW" ? "Новинка" : p.b === "ХИТ" ? "Хит" : p.b === "СЕЗОН" ? "Сезон" : "";
      pdp.innerHTML = "";
      pdp.appendChild(
        el(
          '<section class="page" style="padding-bottom:0"><div class="wrap">' +
            '<p class="k" style="font-size:13px;color:var(--soft);margin-bottom:8px"><a href="menu.html">Меню</a> / ' +
            p.cat +
            "</p>" +
            '<div class="pdp"><div class="pdp-ph"><img src="' +
            H.img(id) +
            '" alt="' +
            p.t +
            '"></div><div>' +
            (badge ? '<div class="k">' + badge + "</div>" : "") +
            "<h1>" +
            p.t +
            "</h1>" +
            '<p class="comp">' +
            (p.nameDe ? p.nameDe + " · " : "") +
            p.s +
            " · " +
            p.u +
            "</p>" +
            '<div class="price">' +
            H.money(p.p) +
            (p.examplePrice ? '<span class="example">пример цены</span>' : "") +
            "</div>" +
            '<p class="stk">' +
            H.ST_PAGE[p.st] +
            "</p>" +
            '<div class="act">' +
            (out
              ? ""
              : '<div class="qty"><button type="button" data-q="-1">−</button><b data-qty>1</b><button type="button" data-q="1">+</button></div>') +
            (out
              ? '<span class="btn" aria-disabled="true">Нет в наличии</span>'
              : '<button class="btn" type="button" data-add>В корзину</button>') +
            "</div>" +
            '<p class="story">' +
            p.story +
            "</p>" +
            '<div class="dl"><div><b>Состав</b>' +
            p.compound +
            "</div><div><b>Хранение</b>В бумажном пакете до суток, прогреть в духовке. Демо</div>" +
            "<div><b>Получение</b>Доставка по Приморскому району или самовывоз. Условия — перед открытием. Демо</div></div>" +
            "</div></div></div></section>"
        )
      );
      const qtyEl = pdp.querySelector("[data-qty]");
      pdp.addEventListener("click", function (e) {
        const q = e.target.closest("[data-q]");
        if (q) {
          qty = Math.max(1, qty + Number(q.getAttribute("data-q")));
          if (qtyEl) qtyEl.textContent = String(qty);
        }
        if (e.target.closest("[data-add]")) {
          C.add(id, qty);
          location.href = "cart.html";
        }
      });
    }
  }

  /* —— cart page —— */
  const cartRoot = document.querySelector("[data-cart]");
  if (cartRoot) renderCart();

  function renderCart() {
    const root = document.querySelector("[data-cart]");
    if (!root) return;
    const lines = C.lines();
    if (!lines.length) {
      root.innerHTML =
        '<section class="empty wrap"><h1>Корзина пуста</h1><p>Добавьте хлеб или выпечку — и вернитесь сюда оформить заказ.</p><a class="btn" href="menu.html">Смотреть меню</a></section>';
      return;
    }
    const q = C.quote("delivery", "ул. Примерная, 10, Приморский район");
    let rows = "";
    lines.forEach(function (l) {
      rows +=
        '<div class="line">' +
        '<a href="product.html?id=' +
        l.id +
        '"><img src="' +
        H.img(l.id) +
        '" alt="' +
        l.product.t +
        '"></a>' +
        "<div><h3>" +
        l.product.t +
        '</h3><div class="w">' +
        l.product.u +
        " · " +
        H.money(l.product.p) +
        "</div>" +
        '<div class="qty" style="height:36px;margin-top:8px;width:max-content">' +
        '<button type="button" data-setq="' +
        l.id +
        ":" +
        (l.qty - 1) +
        '">−</button><b>' +
        l.qty +
        '</b><button type="button" data-setq="' +
        l.id +
        ":" +
        (l.qty + 1) +
        '">+</button></div></div>' +
        '<div class="pr">' +
        H.money(l.sum) +
        "</div></div>";
    });
    const feeLabel =
      q.fee === null ? "Недоступна" : q.fee === 0 ? "Бесплатно" : H.money(q.fee);
    const totalLabel = q.total == null ? "—" : H.money(q.total);
    const noteCls = q.note === "min" || q.note === "zone" ? "warn" : q.note === "ok" || q.note === "free" ? "ok" : "info";
    // К оформлению всегда, если в корзине есть товары: на доставке ниже минимума
    // можно переключиться на самовывоз. Дополнительно — ссылка в меню.
    const cta = q.ok
      ? '<a class="btn" style="width:100%;margin-top:8px" href="checkout.html">Оформить заказ</a>'
      : '<a class="btn" style="width:100%;margin-top:8px" href="checkout.html">Оформить заказ</a>' +
        (q.note === "min"
          ? '<a class="btn ghost" style="width:100%;margin-top:8px" href="menu.html">Перейти в меню</a>'
          : "");
    root.innerHTML =
      '<section class="page"><div class="wrap"><h1>Корзина</h1><div class="cart"><div>' +
      rows +
      '</div><aside class="sum"><h2>Итого</h2>' +
      '<div class="row"><span>Товары</span><span>' +
      H.money(q.sub) +
      "</span></div>" +
      '<div class="row"><span>Доставка</span><span>' +
      feeLabel +
      "</span></div>" +
      '<div class="row total"><span>К оплате</span><span>' +
      totalLabel +
      "</span></div>" +
      '<div class="note ' +
      noteCls +
      '">' +
      q.text +
      "</div>" +
      cta +
      "</aside></div></div></section>";
    root.querySelectorAll("[data-setq]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const parts = btn.getAttribute("data-setq").split(":");
        C.setQty(parts[0], Number(parts[1]));
        renderCart();
      });
    });
  }

  /* —— checkout —— */
  const chk = document.querySelector("[data-checkout]");
  if (chk) renderCheckout();

  function renderCheckout() {
    const root = document.querySelector("[data-checkout]");
    if (!root) return;
    if (!C.lines().length) {
      location.replace("cart.html");
      return;
    }
    const params = new URLSearchParams(location.search);
    let method = params.get("mode") === "pickup" ? "pickup" : "delivery";
    const DEMO_OK = "ул. Примерная, 10, Приморский район";
    const DEMO_BAD = "Невский проспект, 1";
    const saved = sessionStorage.getItem("hlebno-addr");
    let address = saved != null ? saved : DEMO_OK;
    if (root.dataset.ready === "1") {
      const inp = root.querySelector("[name=address]");
      if (inp) address = inp.value;
      const m = root.querySelector("[data-method]");
      if (m) method = m.value;
    }

    function paint() {
      const q = C.quote(method, method === "delivery" ? address : "");
      const zoneErr = method === "delivery" && !C.isPrimorsky(address);
      const feeLabel =
        q.fee === null ? "Недоступна" : q.fee === 0 ? method === "pickup" ? "Самовывоз" : "Бесплатно" : H.money(q.fee);
      const totalLabel = q.total == null ? "—" : H.money(q.total);
      const noteCls = q.note === "min" || q.note === "zone" ? "warn" : q.note === "ok" || q.note === "free" ? "ok" : "info";
      const times = ["10:00–12:00", "12:00–14:00", "14:00–16:00", "16:00–18:00"];
      const timeBtns = times
        .map(function (t, i) {
          return '<button type="button" class="' + (t === "12:00–14:00" ? "on" : "") + '" data-time>' + t + "</button>";
        })
        .join("");
      const addrBlock =
        method === "delivery"
          ? '<label>Адрес доставки<input type="text" name="address" value="' +
            address.replace(/"/g, "&quot;") +
            '"></label>' +
            (zoneErr
              ? '<div class="field-err">Этот адрес вне зоны доставки. Возим только по Приморскому району. Демо</div>'
              : "") +
            '<p class="demo">Адрес демонстрационный, не настоящий. Доставка только в Приморский район. Для проверки: «' +
            DEMO_OK +
            "» или «" +
            DEMO_BAD +
            "».</p>"
          : '<div class="note info">Самовывоз: точка в Приморском районе. Адрес появится перед открытием. Демо</div>';

      const cta = q.ok
        ? '<button class="btn" type="submit" style="width:100%;margin-top:8px">Заказать</button>'
        : '<span class="btn" style="width:100%;margin-top:8px" aria-disabled="true">Заказать</span>';

      root.innerHTML =
        '<section class="page"><div class="wrap"><h1>Оформление заказа</h1><div class="checkout">' +
        '<form data-form><input type="hidden" data-method value="' +
        method +
        '">' +
        '<div class="k" style="font-size:13px;color:var(--soft);margin-bottom:8px">Способ получения</div>' +
        '<div class="toggle">' +
        '<button type="button" class="btn sm' +
        (method === "delivery" ? " on" : " ghost") +
        '" data-set-method="delivery">Доставка</button>' +
        '<button type="button" class="btn sm' +
        (method === "pickup" ? " on" : " ghost") +
        '" data-set-method="pickup">Самовывоз</button></div>' +
        addrBlock +
        '<div><div class="k" style="font-size:13px;color:var(--soft);margin:18px 0 8px">Интервал · демо</div>' +
        '<div class="times">' +
        timeBtns +
        "</div></div>" +
        '<div><div class="k" style="font-size:13px;color:var(--soft);margin:18px 0 8px">Оплата</div>' +
        '<div class="pay times"><button type="button" class="on" data-pay>Картой онлайн</button>' +
        '<button type="button" data-pay>При получении · демо</button></div></div>' +
        '<label style="margin-top:8px">Комментарий<textarea name="comment" rows="3" placeholder="Например, домофон или подъезд. Демо"></textarea></label>' +
        "</form>" +
        '<aside class="sum"><h2>Итого</h2>' +
        '<div class="row"><span>Товары</span><span>' +
        H.money(q.sub) +
        "</span></div>" +
        '<div class="row"><span>Доставка</span><span>' +
        feeLabel +
        "</span></div>" +
        '<div class="row total"><span>К оплате</span><span>' +
        totalLabel +
        "</span></div>" +
        '<div class="note ' +
        noteCls +
        '">' +
        q.text +
        "</div>" +
        cta +
        "</aside></div></div></section>";
      root.dataset.ready = "1";

      root.querySelectorAll("[data-set-method]").forEach(function (b) {
        b.addEventListener("click", function () {
          method = b.getAttribute("data-set-method");
          const inp = root.querySelector("[name=address]");
          if (inp) address = inp.value;
          sessionStorage.setItem("hlebno-addr", address);
          paint();
        });
      });
      const inp = root.querySelector("[name=address]");
      if (inp) {
        inp.addEventListener("change", function () {
          address = inp.value;
          sessionStorage.setItem("hlebno-addr", address);
          paint();
        });
        inp.addEventListener("keydown", function (e) {
          if (e.key === "Enter") {
            e.preventDefault();
            address = inp.value;
            sessionStorage.setItem("hlebno-addr", address);
            paint();
          }
        });
      }
      root.querySelectorAll("[data-time]").forEach(function (b) {
        b.addEventListener("click", function () {
          root.querySelectorAll("[data-time]").forEach(function (x) {
            x.classList.toggle("on", x === b);
          });
        });
      });
      root.querySelectorAll("[data-pay]").forEach(function (b) {
        b.addEventListener("click", function () {
          root.querySelectorAll("[data-pay]").forEach(function (x) {
            x.classList.toggle("on", x === b);
          });
        });
      });
      const form = root.querySelector("[data-form]");
      const asideCta = root.querySelector("aside .btn[type=submit], aside [aria-disabled]");
      if (asideCta && asideCta.tagName === "BUTTON") {
        asideCta.addEventListener("click", function (e) {
          e.preventDefault();
          submit();
        });
      }
      if (form) {
        form.addEventListener("submit", function (e) {
          e.preventDefault();
          submit();
        });
      }
      function submit() {
        const cur = C.quote(method, method === "delivery" ? address : "");
        if (!cur.ok) return;
        const timeBtn = root.querySelector("[data-time].on");
        const payBtn = root.querySelector("[data-pay].on");
        const comment = (root.querySelector("[name=comment]") || {}).value || "";
        const user = C.auth();
        C.placeOrder({
          items: C.lines().map(function (l) {
            return { id: l.id, qty: l.qty, price: l.product.p, title: l.product.t };
          }),
          method: method,
          address: method === "delivery" ? address : "",
          time: timeBtn ? timeBtn.textContent : "",
          pay: payBtn ? payBtn.textContent : "",
          comment: comment,
          sub: cur.sub,
          fee: cur.fee,
          total: cur.total,
          email: user ? user.email : "demo@hlebno.ru",
          demo: true,
        });
        location.href = "success.html";
      }
    }
    paint();
  }

  /* —— success —— */
  const suc = document.querySelector("[data-success]");
  if (suc) {
    const o = C.lastOrder();
    if (!o) {
      suc.innerHTML =
        '<section class="success wrap"><h1>Заказа пока нет</h1><p class="lead" style="margin:0 auto 32px">Соберите корзину и оформите заказ.</p><a class="btn" href="menu.html">Смотреть меню</a></section>';
    } else {
      const mail = o.email || "demo@hlebno.ru";
      suc.innerHTML =
        '<section class="success wrap"><div class="ok-mark" aria-hidden="true"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M5 12l5 5L20 7"/></svg></div>' +
        "<h1>Заказ принят</h1>" +
        '<p class="lead" style="margin:0 auto 12px">Номер заказа ' +
        o.id +
        ". Демо</p>" +
        '<p class="lead" style="margin:0 auto 32px">Мы начнём собирать заказы в день открытия, после Нового года. Письмо отправим на ' +
        mail +
        ". Демо</p>" +
        '<a class="btn" href="orders.html">К заказам</a></section>';
    }
  }

  /* —— login —— */
  const loginForm = document.querySelector("[data-login]");
  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const email = (loginForm.querySelector("[name=email]") || {}).value || "demo@hlebno.ru";
      C.login(email, "Анна И.");
      const next = new URLSearchParams(location.search).get("next") || "profile.html";
      location.href = next;
    });
  }

  /* —— profile gate —— */
  if (document.body.dataset.needAuth === "1" && !C.auth()) {
    location.replace("login.html?next=" + encodeURIComponent(location.pathname.split("/").pop() || "profile.html"));
    return;
  }
  const profileMail = document.querySelector("[data-profile-email]");
  if (profileMail && C.auth()) {
    profileMail.value = C.auth().email;
    const name = document.querySelector("[data-profile-name]");
    if (name) name.value = C.auth().name || "Анна И.";
  }
  const saveBtn = document.querySelector("[data-profile-save]");
  if (saveBtn) {
    saveBtn.addEventListener("click", function () {
      const toast = document.querySelector("[data-toast]");
      if (toast) {
        toast.hidden = false;
        toast.textContent = "Сохранено. Демо — данные остаются только в этом браузере.";
      }
    });
  }

  /* —— orders —— */
  const ordersRoot = document.querySelector("[data-orders]");
  if (ordersRoot) {
    const list = C.orders();
    if (!list.length) {
      ordersRoot.innerHTML =
        '<div class="empty" style="padding:40px 0;text-align:left"><p>Заказов пока нет. Когда оформите — они появятся здесь.</p><a class="btn" href="menu.html" style="margin-top:20px">Смотреть меню</a></div>';
    } else {
      ordersRoot.innerHTML = list
        .map(function (o) {
          const del =
            o.method === "pickup"
              ? "Самовывоз"
              : o.fee === 0
              ? "Доставка бесплатно"
              : "Доставка, " + H.money(o.fee || 0);
          const n = (o.items || []).reduce(function (s, it) {
            return s + (it.qty || 0);
          }, 0);
          return (
            '<div class="order"><div><b>Заказ ' +
            o.id +
            '</b><div class="st">Принят · демо · ' +
            n +
            " позици" +
            (n === 1 ? "я" : n < 5 ? "и" : "й") +
            " · " +
            H.money(o.total) +
            '</div></div><div class="st">' +
            del +
            "</div></div>"
          );
        })
        .join("") + '<p class="demo" style="margin-top:20px">История хранится в этом браузере. Демо</p>';
    }
  }

  /* —— contacts form —— */
  const cform = document.querySelector("[data-contacts]");
  if (cform) {
    cform.addEventListener("submit", function (e) {
      e.preventDefault();
      const toast = cform.querySelector("[data-toast]");
      if (toast) {
        toast.hidden = false;
        toast.textContent = "Сообщение не отправлено — форма демонстрационная.";
      }
    });
  }
})();
