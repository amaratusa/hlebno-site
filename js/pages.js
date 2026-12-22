(function () {
  const H = window.HLEBNO;
  const C = window.HlebnoCart;
  if (!H || !C) return;

  function mount() {
  function saveNote() {
    const s = C.savings ? C.savings() : 0;
    return s > 0 ? '<p class="save-note">Скидка по акции уже учтена: −' + H.money(s) + "</p>" : "";
  }
  function el(html) {
    const t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content;
  }

  /* —— menu: bento of categories, or a category product grid —— */
  const menuRoot = document.querySelector("[data-menu]");
  if (menuRoot) {
    function tileHTML(c) {
      const n = H.catIds(c.name).length;
      return (
        '<a class="bento-tile ' +
        c.span +
        '" data-cat="' +
        c.slug +
        '" href="catalog.html?cat=' +
        c.slug +
        '"><img src="' +
        c.image +
        '" alt="' +
        c.alt +
        '"><span class="bento-label"><b>' +
        c.name +
        "</b><small>" +
        H.positions(n) +
        "</small></span></a>"
      );
    }

    /* Закреплённая строка: адрес доставки (мок) и поиск по названию. Только телефон. */
    const DEMO_ADDR = "ул. Примерная, 10, Приморский район";
    function esc(s) {
      return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
    }
    function curAddr() {
      const s = sessionStorage.getItem("hlebno-addr");
      return s != null && s.trim() ? s : DEMO_ADDR;
    }
    function findBarHTML() {
      return (
        '<div class="m-find" data-find>' +
        '<div class="m-addr" data-addr>' +
        '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>' +
        '<button type="button" class="m-addr-btn" data-addr-btn aria-label="Изменить адрес доставки"><span class="m-addr-k">Доставка · мок-адрес</span><span class="m-addr-v" data-addr-text>' +
        esc(curAddr()) +
        '</span></button>' +
        '<input class="m-addr-in" data-addr-in type="text" autocomplete="street-address" aria-label="Адрес доставки" hidden>' +
        '<button type="button" class="m-addr-edit" data-addr-edit>Изменить</button>' +
        "</div>" +
        '<label class="m-search"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
        '<input type="search" data-find-in placeholder="Поиск по каталогу" aria-label="Поиск по названию" autocomplete="off" enterkeyhint="search">' +
        '<button type="button" class="m-search-x" data-find-x aria-label="Очистить поиск" hidden>×</button></label>' +
        "</div>"
      );
    }
    function norm(s) {
      return String(s).toLowerCase().replace(/ё/g, "е");
    }
    function wireFind(scopeIds) {
      const bar = menuRoot.querySelector("[data-find]");
      const base = menuRoot.querySelector("[data-find-base]");
      const res = menuRoot.querySelector("[data-find-res]");
      if (!bar || !base || !res) return;
      const inp = bar.querySelector("[data-find-in]");
      const clear = bar.querySelector("[data-find-x]");
      function run() {
        const q = norm(inp.value).trim();
        clear.hidden = !inp.value;
        if (!q) {
          res.hidden = true;
          res.innerHTML = "";
          base.hidden = false;
          return;
        }
        const ids = scopeIds.filter(function (id) {
          const p = H.P[id];
          return norm(p.t + " " + (p.nameDe || "")).indexOf(q) >= 0;
        });
        base.hidden = true;
        res.hidden = false;
        res.innerHTML =
          '<div class="wrap"><p class="lead find-count">' +
          (ids.length ? "Найдено: " + ids.length : "Ничего не нашли по запросу «" + esc(inp.value.trim()) + "»") +
          "</p>" +
          (ids.length ? '<div class="grid">' + ids.map(H.cardHTML).join("") + "</div>" : "") +
          "</div>";
        if (window.HlebnoQuick) window.HlebnoQuick.paint();
      }
      inp.addEventListener("input", run);
      clear.addEventListener("click", function () {
        inp.value = "";
        run();
        inp.focus();
      });
      /* Адрес: тот же ключ sessionStorage, что и на странице оформления. */
      const addr = bar.querySelector("[data-addr]");
      const aBtn = addr.querySelector("[data-addr-btn]");
      const aEdit = addr.querySelector("[data-addr-edit]");
      const aIn = addr.querySelector("[data-addr-in]");
      const aTxt = addr.querySelector("[data-addr-text]");
      function openAddr() {
        aIn.value = curAddr();
        aBtn.hidden = true;
        aIn.hidden = false;
        aEdit.textContent = "Готово";
        aIn.focus();
      }
      function saveAddr() {
        const v = aIn.value.trim();
        if (v) sessionStorage.setItem("hlebno-addr", v);
        aTxt.textContent = curAddr();
        aIn.hidden = true;
        aBtn.hidden = false;
        aEdit.textContent = "Изменить";
      }
      aBtn.addEventListener("click", openAddr);
      aEdit.addEventListener("click", function () {
        if (aIn.hidden) openAddr();
        else saveAddr();
      });
      aIn.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          saveAddr();
        }
      });
    }

    function catalogChipsList() {
      const priority = ["bread", "bakery", "sweets"];
      const bySlug = {};
      H.MENU_CATS.forEach(function (c) { bySlug[c.slug] = { slug: c.slug, name: c.name }; });
      const list = [{ slug: "all", name: "Все" }];
      priority.forEach(function (s) { if (bySlug[s]) { list.push(bySlug[s]); delete bySlug[s]; } });
      list.push({ slug: "sale", name: "Скидки" });
      H.MENU_CATS.forEach(function (c) { if (bySlug[c.slug]) list.push(bySlug[c.slug]); });
      return list;
    }

    function catalogIdsFor(slug) {
      const all = H.ORDER.filter(function (id) { return !!H.P[id]; });
      if (!slug || slug === "all") return all;
      if (slug === "sale") return all.filter(function (id) { return !!H.discount(id) && H.P[id].st !== "out"; });
      const cat = H.findCat(slug);
      return cat ? H.catIds(cat.name) : [];
    }

    function renderCatalog(activeSlug) {
      const slug = activeSlug || "all";
      const catObj = slug !== "all" && slug !== "sale" ? H.findCat(slug) : null;
      const titleText = slug === "all" ? "Каталог" : slug === "sale" ? "Скидки" : (catObj ? catObj.name : "Каталог");
      document.title = slug === "all" ? "ладно. — Каталог" : titleText + " — ладно.";

      const ids = catalogIdsFor(slug);
      const chips = catalogChipsList().map(function (ch) {
        const isOn = ch.slug === slug;
        const href = ch.slug === "all" ? "catalog.html" : "catalog.html?cat=" + ch.slug;
        return '<a class="cat-pill' + (isOn ? " is-on" : "") + '" href="' + href + '" data-cat-chip="' + ch.slug + '"' + (isOn ? ' aria-current="true"' : "") + '>' + ch.name + "</a>";
      }).join("") + '<a class="cat-pill cat-pill-ready" href="catalog.html?section=ready">Уже готово</a>';

      const cards = ids.map(H.cardHTML).join("");
      menuRoot.innerHTML =
        findBarHTML() +
        '<div data-find-base><section class="page cat-page"><div class="wrap">' +
        '<div class="cat-head"><h1 data-cat-title>' + titleText + '</h1><span class="cat-count" data-cat-count>' + H.positions(ids.length) + "</span></div>" +
        '<nav class="cat-chips" aria-label="Категории каталога">' + chips + "</nav>" +
        '<div class="grid cat-grid" data-menu-grid>' +
        (cards || '<p class="cat-empty">В этой категории пока нет позиций.</p>') +
        "</div></div></section></div>" +
        '<section class="page find-res" data-find-res hidden></section>';

      wireFind(H.ORDER.filter(function (id) { return !!H.P[id]; }));
      if (window.HlebnoQuick) window.HlebnoQuick.paint();

      const chipsNav = menuRoot.querySelector(".cat-chips");
      if (chipsNav) {
        chipsNav.addEventListener("click", function (e) {
          const a = e.target.closest && e.target.closest("[data-cat-chip]");
          if (!a) return;
          e.preventDefault();
          const nextSlug = a.getAttribute("data-cat-chip") || "all";
          const nextIds = catalogIdsFor(nextSlug);
          const nextCat = nextSlug !== "all" && nextSlug !== "sale" ? H.findCat(nextSlug) : null;
          const nextTitle = nextSlug === "all" ? "Каталог" : nextSlug === "sale" ? "Скидки" : (nextCat ? nextCat.name : "Каталог");
          chipsNav.querySelectorAll("[data-cat-chip]").forEach(function (el) {
            const on = el.getAttribute("data-cat-chip") === nextSlug;
            el.classList.toggle("is-on", on);
            if (on) el.setAttribute("aria-current", "true");
            else el.removeAttribute("aria-current");
          });
          const titleEl = menuRoot.querySelector("[data-cat-title]");
          const countEl = menuRoot.querySelector("[data-cat-count]");
          const gridEl = menuRoot.querySelector("[data-menu-grid]");
          if (titleEl) titleEl.textContent = nextTitle;
          if (countEl) countEl.textContent = H.positions(nextIds.length);
          if (gridEl) gridEl.innerHTML = nextIds.length ? nextIds.map(H.cardHTML).join("") : '<p class="cat-empty">В этой категории пока нет позиций.</p>';
          document.title = nextSlug === "all" ? "ладно. — Каталог" : nextTitle + " — ладно.";
          try {
            const url = nextSlug === "all" ? "catalog.html" : "catalog.html?cat=" + nextSlug;
            history.replaceState(null, "", url);
          } catch (err) {}
          if (window.HlebnoQuick) window.HlebnoQuick.paint();
        });
      }
    }

    function paintMenu() {
      const sp = new URLSearchParams(location.search);
      if (sp.get("section") === "ready") return;
      const q = sp.get("cat");
      if (!q || q === "all" || q === "sale") {
        renderCatalog(q || "all");
        return;
      }
      const cat = H.findCat(q);
      if (!cat) {
        document.title = "Нет такой категории — ладно.";
        menuRoot.innerHTML =
          '<section class="err404 wrap"><h1>Нет такой категории</h1><p class="lead" style="margin:8px auto 28px">Вернитесь в каталог и выберите раздел.</p><a class="btn" href="catalog.html">В каталог</a></section>';
      } else {
        renderCatalog(cat.slug);
      }
    }
    paintMenu();
  }

  /* —— живое фото: видео-слайд первым в галерее карточки товара —— */
  function escHTML(v) {
    return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  }
  function pdpMediaHTML(id, p) {
    const src = H.img(id);
    if (!p.video) return '<div class="pdp-ph"><img src="' + src + '" alt="' + p.t + '"></div>';
    return (
      '<div class="pdp-ph pdp-media" data-live-media>' +
      '<div class="live-gal" data-live-gal aria-roledescription="карусель" aria-label="Фото товара">' +
      '<div class="live-slide" data-live-slide="0">' +
      '<video autoplay muted loop playsinline webkit-playsinline preload="auto" poster="' + src + '" disablepictureinpicture disableremoteplayback aria-label="Живое фото: ' + escHTML(p.t) + '" src="' + p.video + '"></video>' +
      '<span class="live-badge"><i aria-hidden="true"></i>Живое фото</span>' +
      "</div>" +
      '<div class="live-slide" data-live-slide="1"><img src="' + src + '" alt="' + escHTML(p.alt || p.t) + '"></div>' +
      "</div>" +
      '<div class="live-dots" role="tablist" aria-label="Слайды">' +
      '<button type="button" class="on" role="tab" aria-selected="true" aria-label="Живое фото" data-live-dot="0"></button>' +
      '<button type="button" role="tab" aria-selected="false" aria-label="Фото" data-live-dot="1"></button>' +
      "</div></div>"
    );
  }
  function bindLiveMedia(root) {
    const media = root.querySelector("[data-live-media]");
    if (!media) return;
    const gal = media.querySelector("[data-live-gal]");
    const video = media.querySelector("video");
    const dots = Array.prototype.slice.call(media.querySelectorAll("[data-live-dot]"));
    let cur = 0;
    function play() {
      if (!video) return;
      video.muted = true;
      video.defaultMuted = true;
      video.setAttribute("muted", "");
      video.playsInline = true;
      const pr = video.play();
      if (pr && pr.catch) pr.catch(function () {});
    }
    function setCur(i) {
      if (i === cur) return;
      cur = i;
      dots.forEach(function (d, k) {
        d.classList.toggle("on", k === i);
        d.setAttribute("aria-selected", k === i ? "true" : "false");
      });
      if (video) {
        if (i === 0) play();
        else video.pause();
      }
    }
    function go(i) {
      gal.scrollTo({ left: i * gal.clientWidth, behavior: "smooth" });
      setCur(i);
    }
    dots.forEach(function (d) {
      d.addEventListener("click", function () { go(Number(d.getAttribute("data-live-dot"))); });
    });
    let downX = null, downY = null, moved = false;
    gal.addEventListener("pointerdown", function (e) { downX = e.clientX; downY = e.clientY; moved = false; });
    gal.addEventListener("pointermove", function (e) {
      if (downX != null && (Math.abs(e.clientX - downX) > 8 || Math.abs(e.clientY - downY) > 8)) moved = true;
    });
    gal.addEventListener("click", function () {
      if (moved) return;
      go(cur === 0 ? 1 : 0);
    });
    let raf = 0;
    gal.addEventListener("scroll", function () {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        const i = Math.round(gal.scrollLeft / Math.max(1, gal.clientWidth));
        setCur(Math.max(0, Math.min(dots.length - 1, i)));
      });
    }, { passive: true });
    if (video) {
      video.addEventListener("loadeddata", function () { if (cur === 0 && video.paused) play(); });
      play();
    }
  }

  /* —— product page —— */
  const pdp = document.querySelector("[data-pdp]");
  if (pdp) {
    const id = new URLSearchParams(location.search).get("id");
    const p = id && H.P[id];
    if (!p) {
      pdp.innerHTML =
        '<section class="err404 wrap"><h1>Нет такой позиции</h1><p class="lead" style="margin:8px auto 28px">Возможно, её ещё не испекли.</p><a class="btn" href="catalog.html">В каталог</a></section>';
    } else {
      document.title = p.t + " — ладно.";
      let qty = 1;
      const out = p.st === "out";
      const disc = !out ? H.discount(id) : 0;
      const saveRub = disc && p.old ? Math.max(0, Math.round(p.old - p.p)) : 0;
      const tagText = p.b === "NEW" ? "Новинка" : p.b === "ХИТ" ? "Хит" : p.b === "СЕЗОН" ? "Сезон" : (p.b || "Из печи");
      const chips = String(p.compound || "")
        .replace(/\.\s*Демо\.?$/i, "")
        .replace(/\.$/, "")
        .split(",")
        .map(function (s) { return s.trim(); })
        .filter(Boolean)
        .slice(0, 6);
      const favKey = "hlebno-favs-v1";
      function getFavs() {
        try {
          const v = JSON.parse(localStorage.getItem(favKey) || "[]");
          return Array.isArray(v) ? v : [];
        } catch (e) { return []; }
      }
      let isFav = getFavs().indexOf(id) >= 0;
      const catObj = H.findCat(p.cat);
      const backHref = catObj ? "catalog.html?cat=" + catObj.slug : "catalog.html";
      const relIds = H.ORDER.filter(function (x) {
        return x !== id && H.P[x] && H.P[x].st !== "out" && H.P[x].cat === p.cat;
      }).concat(
        H.ORDER.filter(function (x) {
          return x !== id && H.P[x] && H.P[x].st !== "out" && H.P[x].cat !== p.cat;
        })
      ).slice(0, 4);

      const heartSvg =
        '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';
      const backSvg =
        '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';

      pdp.innerHTML = "";
      pdp.appendChild(
        el(
          '<section class="page pdp-sec"><div class="wrap">' +
            '<p class="pdp-crumb"><a href="catalog.html">Каталог</a> / ' +
            (catObj ? '<a href="catalog.html?cat=' + catObj.slug + '">' + escHTML(p.cat) + "</a>" : escHTML(p.cat)) +
            "</p>" +
            '<div class="pdp">' +
            '<div class="pdp-hero">' +
            pdpMediaHTML(id, p) +
            '<div class="pdp-float-nav">' +
            '<a class="pdp-ico-btn" href="' + backHref + '" data-pdp-back aria-label="Назад">' + backSvg + "</a>" +
            '<button type="button" class="pdp-ico-btn pdp-fav-btn' + (isFav ? " is-on" : "") + '" data-pdp-fav aria-pressed="' + (isFav ? "true" : "false") + '" aria-label="В избранное">' + heartSvg + "</button>" +
            "</div></div>" +
            '<div class="pdp-col">' +
            '<div class="pdp-card">' +
            '<div class="pdp-badges">' +
            '<div class="pdp-badges-left">' +
            (disc ? '<span class="pdp-badge is-sale">−' + disc + "%</span>" : "") +
            (tagText ? '<span class="pdp-badge">' + escHTML(tagText) + "</span>" : "") +
            "</div>" +
            '<span class="pdp-stk-pill' + (out ? " is-out" : p.st === "low" ? " is-low" : "") + '">' + escHTML(H.ST_PAGE[p.st]) + "</span>" +
            "</div>" +
            "<h1>" + escHTML(p.t) + "</h1>" +
            '<p class="pdp-sub">' +
            escHTML((p.nameDe ? p.nameDe + " · " : "") + p.s + " · " + p.u) +
            "</p>" +
            '<p class="pdp-desc">' + escHTML(p.story) + "</p>" +
            (chips.length
              ? '<div class="pdp-chips" aria-label="Состав">' +
                chips.map(function (c) { return '<span class="pdp-chip">' + escHTML(c) + "</span>"; }).join("") +
                "</div>"
              : "") +
            '<div class="pdp-meta-rows">' +
            '<div><b>Хранение</b><span>В бумажном пакете до суток, прогреть в духовке · демо</span></div>' +
            '<div><b>Получение</b><span>Доставка по Приморскому району или самовывоз · демо</span></div>' +
            "</div></div>" +
            '<div class="pdp-buybar">' +
            '<div class="pdp-buy-price">' +
            '<div class="pdp-price-row">' +
            '<span class="pdp-price-now">' + H.money(p.p) + "</span>" +
            (disc && p.old ? '<s class="pdp-price-old">' + H.money(p.old) + "</s>" : "") +
            "</div>" +
            (saveRub
              ? '<div class="pdp-save">Выгода ' + H.money(saveRub) + "</div>"
              : p.examplePrice
              ? '<div class="pdp-save is-muted">пример цены</div>'
              : "") +
            "</div>" +
            '<div class="pdp-buy-act">' +
            (out
              ? '<span class="btn pdp-cta" aria-disabled="true">Нет в наличии</span>'
              : '<div class="qty pdp-qty"><button type="button" data-q="-1" aria-label="Меньше">−</button><b data-qty>1</b><button type="button" data-q="1" aria-label="Больше">+</button></div>' +
                '<button class="btn pdp-cta" type="button" data-add>В корзину</button>') +
            "</div></div>" +
            "</div></div>" +
            (relIds.length
              ? '<section class="pdp-rel"><div class="rail-head"><h2>С этим берут</h2><a class="rail-all" href="catalog.html">Весь каталог</a></div>' +
                '<div class="grid v-grid pdp-rel-grid">' + relIds.map(H.cardHTML).join("") + "</div></section>"
              : "") +
            "</div></section>"
        )
      );
      bindLiveMedia(pdp);
      if (window.HlebnoQuick) window.HlebnoQuick.paint();
      const qtyEl = pdp.querySelector("[data-qty]");
      pdp.addEventListener("click", function (e) {
        const back = e.target.closest("[data-pdp-back]");
        if (back && history.length > 1 && document.referrer && document.referrer.indexOf(location.origin) === 0) {
          e.preventDefault();
          history.back();
          return;
        }
        const fav = e.target.closest("[data-pdp-fav]");
        if (fav) {
          const list = getFavs();
          const idx = list.indexOf(id);
          if (idx >= 0) list.splice(idx, 1); else list.push(id);
          isFav = idx < 0;
          try { localStorage.setItem(favKey, JSON.stringify(list)); } catch (err) { /* ignore */ }
          fav.classList.toggle("is-on", isFav);
          fav.setAttribute("aria-pressed", isFav ? "true" : "false");
          return;
        }
        const q = e.target.closest("[data-q]");
        if (q) {
          qty = Math.max(1, qty + Number(q.getAttribute("data-q")));
          if (qtyEl) qtyEl.textContent = String(qty);
        }
        if (e.target.closest("[data-add]")) {
          C.add(id, qty);
          if (window.HlebnoSheet) window.HlebnoSheet.open();
          else location.href = "cart.html";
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
        '<section class="empty wrap"><h1>Корзина пуста</h1><p>Добавьте хлеб или выпечку — и вернитесь сюда оформить заказ.</p><a class="btn" href="catalog.html">Смотреть каталог</a></section>';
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
        H.priceHTML(l.id) +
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
    const L = window.HlebnoLoyalty;
    const user = C.auth();
    if (C.settleLoyalty) C.settleLoyalty();
    const payable = q.total != null ? q.total : q.sub;
    const apply = L && L.applyHTML ? L.applyHTML(user, payable, { next: "checkout.html" }) : null;
    const qL = apply ? apply.q : null;
    const paidLabel = q.total == null ? "—" : H.money(qL ? qL.paid : q.total);
    const noteCls = q.note === "min" || q.note === "zone" ? "warn" : q.note === "ok" || q.note === "free" ? "ok" : "info";
    // К оформлению всегда, если в корзине есть товары: на доставке ниже минимума
    // можно переключиться на самовывоз. Дополнительно — ссылка в меню.
    const cta = q.ok
      ? '<a class="btn" style="width:100%;margin-top:8px" href="checkout.html">Оформить заказ</a>'
      : '<a class="btn" style="width:100%;margin-top:8px" href="checkout.html">Оформить заказ</a>' +
        (q.note === "min"
          ? '<a class="btn ghost" style="width:100%;margin-top:8px" href="catalog.html">Перейти в каталог</a>'
          : "");
    const sumRows = L && L.sumRowsHTML
      ? L.sumRowsHTML({
          sub: q.sub,
          feeLabel: feeLabel,
          redeem: qL && q.total != null ? qL.redeem : 0,
          totalLabel: paidLabel,
          earn: qL && q.total != null ? qL.earn : 0,
        })
      : '<div class="row"><span>Товары</span><span>' + H.money(q.sub) + "</span></div>" +
        '<div class="row"><span>Доставка</span><span>' + feeLabel + "</span></div>" +
        '<div class="row total"><span>К оплате</span><span>' + paidLabel + "</span></div>";
    root.innerHTML =
      '<section class="page"><div class="wrap"><h1>Корзина</h1><div class="cart"><div>' +
      rows +
      '</div><aside class="sum"><h2>Итого</h2>' +
      (apply ? apply.html : "") +
      sumRows +
      saveNote() +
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

  if (!window.__hlebnoCartLoyaltyBound) {
    window.__hlebnoCartLoyaltyBound = true;
    window.addEventListener("hlebno:loyalty", function () {
      if (document.querySelector("[data-cart]")) renderCart();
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
    const user0 = C.auth();
    let contactName = user0 ? user0.name || "" : "";
    let contactPhone = user0 && user0.phone ? C.formatPhone(user0.phone) : "";
    if (root.dataset.ready === "1") {
      const inp = root.querySelector("[name=address]");
      if (inp) address = inp.value;
      const m = root.querySelector("[data-method]");
      if (m) method = m.value;
      const nm = root.querySelector("[name=name]");
      if (nm) contactName = nm.value;
      const ph = root.querySelector("[name=phone]");
      if (ph) contactPhone = ph.value;
    }

    function paint() {
      const q = C.quote(method, method === "delivery" ? address : "");
      const zoneErr = method === "delivery" && !C.isPrimorsky(address);
      const feeLabel =
        q.fee === null ? "Недоступна" : q.fee === 0 ? method === "pickup" ? "Самовывоз" : "Бесплатно" : H.money(q.fee);
      const L = window.HlebnoLoyalty;
      const userL = C.auth();
      if (C.settleLoyalty) C.settleLoyalty();
      const payable = q.total != null ? q.total : q.sub;
      const apply = L && L.applyHTML ? L.applyHTML(userL, payable, { next: "checkout.html" + (location.search || "") }) : null;
      const qL = apply ? apply.q : null;
      const totalLabel = q.total == null ? "—" : H.money(qL ? qL.paid : q.total);
      const noteCls = q.note === "min" || q.note === "zone" ? "warn" : q.note === "ok" || q.note === "free" ? "ok" : "info";
      const sumRows = L && L.sumRowsHTML
        ? L.sumRowsHTML({
            sub: q.sub,
            feeLabel: feeLabel,
            redeem: qL && q.total != null ? qL.redeem : 0,
            totalLabel: totalLabel,
            earn: qL && q.total != null ? qL.earn : 0,
          })
        : '<div class="row"><span>Товары</span><span>' + H.money(q.sub) + "</span></div>" +
          '<div class="row"><span>Доставка</span><span>' + feeLabel + "</span></div>" +
          '<div class="row total"><span>К оплате</span><span>' + totalLabel + "</span></div>";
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
        '<div class="split" style="margin-top:8px"><label>Имя<input type="text" name="name" autocomplete="name" value="' +
        contactName.replace(/"/g, "&quot;") +
        '"></label><label>Телефон<input type="tel" name="phone" autocomplete="tel" value="' +
        contactPhone.replace(/"/g, "&quot;") +
        '"></label></div>' +
        '<label style="margin-top:8px">Комментарий<textarea name="comment" rows="3" placeholder="Например, домофон или подъезд. Демо"></textarea></label>' +
        "</form>" +
        '<aside class="sum"><h2>Итого</h2>' +
        (apply ? apply.html : "") +
        sumRows +
        saveNote() +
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
        const nameVal = (root.querySelector("[name=name]") || {}).value || (user ? user.name : "") || "";
        const phoneVal = (root.querySelector("[name=phone]") || {}).value || (user ? user.phone : "") || "";
        if (window.HlebnoOS) {
          const L = window.HlebnoLoyalty;
          const useBon = !!(L && L.redeemWanted && L.redeemWanted() && user);
          const payText = payBtn ? payBtn.textContent.toLowerCase() : "";
          const payKey = payText.indexOf("сбп") >= 0 ? "sbp" : payText.indexOf("налич") >= 0 ? "cash" : "card";
          window.HlebnoOS.createOrder({
            items: C.lines().map(function (l) { return { slug: l.id, qty: l.qty }; }),
            method: method,
            address: method === "delivery" ? address : "",
            name: nameVal || "Покупатель",
            phone: phoneVal || "+79990000000",
            email: user && user.email ? user.email : "",
            comment: [timeBtn ? timeBtn.textContent : "", comment].filter(Boolean).join(". "),
            paymentMethod: payKey,
            useBonuses: useBon,
          }).then(function (res) {
            if (!res.ok) {
              alert(res.error || "Не удалось оформить заказ");
              return;
            }
            if (L && L.setRedeemWanted) L.setRedeemWanted(false);
            C.clear();
            location.href = "success.html";
          });
          return;
        }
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
          name: nameVal,
          phone: phoneVal,
          email: user && user.email ? user.email : "",
          demo: true,
        });
        location.href = "success.html";
      }
    }
    paint();
    if (root.dataset.loyBound !== "1") {
      root.dataset.loyBound = "1";
      window.addEventListener("hlebno:loyalty", function () {
        const inp = root.querySelector("[name=address]");
        if (inp) address = inp.value;
        const nm = root.querySelector("[name=name]");
        if (nm) contactName = nm.value;
        const ph = root.querySelector("[name=phone]");
        if (ph) contactPhone = ph.value;
        paint();
      });
    }
  }

  /* —— success —— */
  const suc = document.querySelector("[data-success]");
  if (suc) {
    function renderSuccess() {
      const o = C.lastOrder();
      if (!o) {
        suc.innerHTML =
          '<section class="success wrap"><div class="success-card">' +
          '<h1>Заказа пока нет</h1><p class="lead">Соберите корзину и оформите заказ.</p>' +
          '<div class="success-acts"><a class="btn" href="catalog.html">Смотреть каталог</a></div>' +
          "</div></section>";
        return;
      }
      const statusLabel = o.osStatusLabel || (o.cancelled ? "Отменён" : "Заказ принят");
      const contact =
        o.email
          ? " Письмо отправим на " + escHTML(o.email) + "."
          : o.phone
          ? " Напишем на номер " + escHTML(C.formatPhone ? C.formatPhone(o.phone) : o.phone) + "."
          : "";
      const items = Array.isArray(o.items) ? o.items : [];
      const itemsHtml = items.length
        ? '<div class="success-items">' +
          items.map(function (it) {
            const title = it.title || (H.P[it.id] ? H.P[it.id].t : it.id || "Позиция");
            const qty = it.qty || 1;
            const sum = it.price != null ? H.money(it.price * qty) : "";
            return '<div class="success-item"><span>' + escHTML(title) + ' <span class="s3-oqty">× ' + qty + "</span></span><b>" + sum + "</b></div>";
          }).join("") +
          (o.total != null ? '<div class="success-item is-total"><span>Итого</span><b>' + H.money(o.total) + "</b></div>" : "") +
          "</div>"
        : "";
      suc.innerHTML =
        '<section class="success wrap"><div class="success-card">' +
        '<div class="ok-mark" aria-hidden="true"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg></div>' +
        '<div class="success-status"><span class="success-dot" aria-hidden="true"></span>' + escHTML(statusLabel) + "</div>" +
        "<h1>Заказ оформлен</h1>" +
        '<p class="success-num">Номер заказа <b>' + escHTML(o.code || o.id) + "</b>" + (o.demo ? " · демо" : "") + "</p>" +
        (o.bonusRedeemed || o.bonusEarn
          ? '<div class="success-bonus">' +
            (o.bonusRedeemed ? "Списано " + H.money(o.bonusRedeemed) + " бонусами. " : "") +
            (o.bonusEarn ? "Начислим +" + o.bonusEarn + " бонусов после доставки." : "") +
            "</div>"
          : "") +
        '<p class="lead">Статус обновляется автоматически.' + contact + "</p>" +
        itemsHtml +
        '<div class="success-acts">' +
        (C.auth()
          ? '<a class="btn" href="order.html?id=' + encodeURIComponent(o.id) + '">Открыть заказ</a>'
          : '<a class="btn" href="orders.html">К заказам</a>') +
        '<a class="btn ghost" href="catalog.html">В каталог</a>' +
        "</div></div></section>";
    }
    renderSuccess();
    if (!window.__hlebnoSuccessBound) {
      window.__hlebnoSuccessBound = true;
      window.addEventListener("hlebno:orders", function () {
        if (document.querySelector("[data-success]")) renderSuccess();
      });
    }
  }

  /* —— auth helpers —— */
  function authNext() {
    return new URLSearchParams(location.search).get("next") || "profile.html";
  }
  function showErr(root, text) {
    const el = root.querySelector("[data-err]");
    if (!el) return;
    if (text) {
      el.hidden = false;
      el.textContent = text;
    } else {
      el.hidden = true;
      el.textContent = "";
    }
  }
  function bindPhoneMask(input) {
    if (!input || input.dataset.masked === "1") return;
    input.dataset.masked = "1";
    if (!input.value) input.value = "+7";
    input.addEventListener("focus", function () {
      if (!input.value) input.value = "+7";
    });
    input.addEventListener("input", function () {
      input.value = C.formatPhone(input.value);
    });
  }

  /* —— auth navigation helpers (back button + ?next= preservation) —— */
  document.querySelectorAll("[data-auth-back]").forEach(function (btn) {
    if (btn.dataset.bound === "1") return;
    btn.dataset.bound = "1";
    btn.addEventListener("click", function () {
      if (history.length > 1) history.back();
      else location.href = "index.html";
    });
  });
  if (location.search) {
    document.querySelectorAll("[data-auth-switch]").forEach(function (a) {
      const base = (a.getAttribute("href") || "").split("?")[0];
      if (base) a.setAttribute("href", base + location.search);
    });
  }

  /* —— login —— */
  const loginRoot = document.querySelector("[data-auth-login]");
  if (loginRoot) {
    if (C.auth()) {
      location.replace(authNext());
    } else {
      const tabs = loginRoot.querySelector("[data-auth-tabs]");
      const title = loginRoot.querySelector("[data-auth-title]");
      const lead = loginRoot.querySelector("[data-auth-lead]");
      const registerLink = loginRoot.querySelector("[data-auth-register-link]");
      let pendingPhone = "";
      let pendingChallengeId = "";
      let pendingMode = "link_required";
      let pendingBotUsername = "ladno_agent";
      let resendLeft = 0;
      let resendTimer = null;
      let statusPollTimer = null;

      function stopStatusPolling() {
        if (statusPollTimer) {
          clearInterval(statusPollTimer);
          statusPollTimer = null;
        }
      }

      function syncCodeSubmitStyle() {
        const submitBtn = loginRoot.querySelector("[data-code-submit]");
        const codeInput = loginRoot.querySelector("[data-code-form] [name=code]");
        if (!submitBtn) return;
        const len = codeInput ? codeInput.value.replace(/\D/g, "").length : 0;
        submitBtn.classList.toggle("is-secondary", pendingMode === "link_required" && len < 4);
      }

      function renderTelegramMode(res) {
        pendingChallengeId = (res && res.challengeId) || "";
        pendingBotUsername = (res && res.botUsername) || "ladno_agent";
        pendingMode = (res && res.mode) === "sent" ? "sent" : "link_required";

        const linkBox = loginRoot.querySelector("[data-tg-link-box]");
        const deepLinkEl = loginRoot.querySelector("[data-tg-deeplink]");
        const sentBox = loginRoot.querySelector("[data-tg-sent-box]");
        const botHandleEl = loginRoot.querySelector("[data-tg-bot-handle]");
        if (botHandleEl) botHandleEl.textContent = "@" + pendingBotUsername;

        if (pendingMode === "sent") {
          if (linkBox) linkBox.hidden = true;
          if (sentBox) sentBox.hidden = false;
          stopStatusPolling();
        } else {
          if (deepLinkEl) {
            deepLinkEl.href = (res && res.deepLink) || ("https://t.me/" + pendingBotUsername);
          }
          if (linkBox) linkBox.hidden = false;
          if (sentBox) sentBox.hidden = true;
          startStatusPolling();
        }
        syncCodeSubmitStyle();
      }

      function startStatusPolling() {
        stopStatusPolling();
        if (!pendingChallengeId || !window.HlebnoOS || !window.HlebnoOS.getTelegramAuthStatus) return;
        statusPollTimer = setInterval(async function () {
          if (document.hidden || !pendingChallengeId) return;
          const st = await window.HlebnoOS.getTelegramAuthStatus(pendingChallengeId);
          if (!st || !st.ok) return;
          if (st.status === "sent") {
            pendingMode = "sent";
            const sentBox = loginRoot.querySelector("[data-tg-sent-box]");
            if (sentBox) sentBox.hidden = false;
            syncCodeSubmitStyle();
            stopStatusPolling();
            const codeInput = loginRoot.querySelector("[data-code-form] [name=code]");
            if (codeInput) codeInput.focus();
          } else if (st.status === "verified" || st.status === "expired") {
            stopStatusPolling();
          }
        }, 2500);
      }

      function step(name) {
        loginRoot.querySelectorAll("[data-step]").forEach(function (el) {
          el.hidden = el.getAttribute("data-step") !== name;
        });
        if (name !== "code") stopStatusPolling();
        const onPhoneFlow = name === "code" || name === "name";
        if (tabs) tabs.hidden = onPhoneFlow;
        if (registerLink) registerLink.hidden = onPhoneFlow;
        if (title) title.textContent = name === "name" ? "Регистрация" : "Вход";
        if (lead) {
          if (!lead.dataset.defaultHtml) lead.dataset.defaultHtml = lead.innerHTML;
          if (name === "code") lead.textContent = "Код из Telegram";
          else if (name === "name") lead.textContent = "Как к вам обращаться";
          else lead.innerHTML = lead.dataset.defaultHtml;
        }
      }
      function setTab(which) {
        loginRoot.querySelectorAll("[data-tab]").forEach(function (b) {
          b.classList.toggle("on", b.getAttribute("data-tab") === which);
        });
        step(which === "email" ? "email" : "phone");
      }
      function startResend() {
        resendLeft = 30;
        const btn = loginRoot.querySelector("[data-resend]");
        if (btn) btn.disabled = true;
        if (resendTimer) clearInterval(resendTimer);
        function tick() {
          if (resendLeft <= 0) {
            clearInterval(resendTimer);
            resendTimer = null;
            if (btn) {
              btn.disabled = false;
              btn.textContent = "Отправить код ещё раз";
            }
            return;
          }
          if (btn) {
            btn.disabled = true;
            btn.innerHTML = "Отправить код ещё раз через <span data-timer>" + resendLeft + "</span> с";
          }
          resendLeft -= 1;
        }
        tick();
        resendTimer = setInterval(tick, 1000);
      }

      loginRoot.querySelectorAll("[data-tab]").forEach(function (b) {
        b.addEventListener("click", function () {
          setTab(b.getAttribute("data-tab"));
        });
      });
      bindPhoneMask(loginRoot.querySelector("[data-step=phone] [name=phone]"));

      const phoneForm = loginRoot.querySelector("[data-phone-form]");
      if (phoneForm) {
        phoneForm.addEventListener("submit", async function (e) {
          e.preventDefault();
          const input = phoneForm.querySelector("[name=phone]");
          if (!C.isPhone(input.value)) {
            showErr(phoneForm, "Введите номер телефона полностью, в формате +7 (999) 123-45-67");
            return;
          }
          showErr(phoneForm, "");
          pendingPhone = C.toE164(input.value);
          const btn = phoneForm.querySelector("button[type=submit]");
          const origBtnText = btn ? btn.textContent : "";
          if (btn) {
            btn.disabled = true;
            btn.textContent = "Запрашиваем код…";
          }
          let res = null;
          if (window.HlebnoOS && window.HlebnoOS.requestTelegramCode) {
            res = await window.HlebnoOS.requestTelegramCode({ phone: pendingPhone });
          }
          if (btn) {
            btn.disabled = false;
            btn.textContent = origBtnText || "Получить код в Telegram";
          }
          if (!res || !res.ok) {
            showErr(phoneForm, (res && res.error) || "Не удалось запросить код. Попробуйте ещё раз.");
            return;
          }
          const label = loginRoot.querySelector("[data-code-phone]");
          if (label) label.textContent = C.formatPhone(pendingPhone);
          const resendNote = loginRoot.querySelector("[data-resend-ok]");
          if (resendNote) resendNote.hidden = true;
          renderTelegramMode(res);
          step("code");
          startResend();
          const codeInput = loginRoot.querySelector("[data-code-form] [name=code]");
          if (codeInput) {
            codeInput.value = "";
            if (pendingMode === "sent") codeInput.focus();
          }
        });
      }

      const codeForm = loginRoot.querySelector("[data-code-form]");
      if (codeForm) {
        const codeInput = codeForm.querySelector("[name=code]");
        if (codeInput) {
          codeInput.addEventListener("input", function () {
            codeInput.value = codeInput.value.replace(/\D/g, "").slice(0, 4);
            syncCodeSubmitStyle();
          });
        }
        codeForm.addEventListener("submit", async function (e) {
          e.preventDefault();
          const code = (codeForm.querySelector("[name=code]") || {}).value || "";
          if (code.length !== 4) {
            showErr(codeForm, "Введите четырёхзначный код из Telegram");
            return;
          }
          showErr(codeForm, "");
          if (!window.HlebnoOS || !window.HlebnoOS.verifyTelegramCode) {
            showErr(codeForm, "Сервис авторизации временно недоступен");
            return;
          }
          const btn = codeForm.querySelector("button[type=submit]");
          if (btn) btn.disabled = true;
          const res = await window.HlebnoOS.verifyTelegramCode({ phone: pendingPhone, code: code });
          if (btn) btn.disabled = false;
          if (!res || !res.ok) {
            showErr(codeForm, (res && res.error) || "Неверный код. Проверьте сообщение в Telegram.");
            return;
          }
          stopStatusPolling();
          if (resendTimer) clearInterval(resendTimer);
          const hasRealName = res.user && res.user.name && res.user.name !== "Гость";
          if (!res.created && hasRealName) {
            location.href = authNext();
            return;
          }
          const np = loginRoot.querySelector("[data-new-phone]");
          if (np) np.textContent = C.formatPhone(pendingPhone);
          step("name");
          const nameInput = loginRoot.querySelector("[data-name-form] [name=name]");
          if (nameInput) nameInput.focus();
        });
        const change = codeForm.querySelector("[data-change-phone]");
        if (change) {
          change.addEventListener("click", function () {
            if (resendTimer) clearInterval(resendTimer);
            stopStatusPolling();
            step("phone");
            const input = loginRoot.querySelector("[data-phone-form] [name=phone]");
            if (input) {
              input.value = C.formatPhone(pendingPhone);
              input.focus();
            }
          });
        }
        const resend = codeForm.querySelector("[data-resend]");
        if (resend) {
          resend.addEventListener("click", async function () {
            if (resendLeft > 0) return;
            showErr(codeForm, "");
            const note = codeForm.querySelector("[data-resend-ok]");
            if (note) note.hidden = true;
            if (!window.HlebnoOS || !window.HlebnoOS.requestTelegramCode) return;
            resend.disabled = true;
            const res = await window.HlebnoOS.requestTelegramCode({ phone: pendingPhone });
            if (!res || !res.ok) {
              resend.disabled = false;
              showErr(codeForm, (res && res.error) || "Не удалось отправить код повторно");
              return;
            }
            renderTelegramMode(res);
            startResend();
            if (note) {
              note.hidden = false;
              note.textContent = res.mode === "sent"
                ? "Новый код отправлен в Telegram-бот @" + (res.botUsername || "ladno_agent")
                : "Откройте Telegram-бот @" + (res.botUsername || "ladno_agent") + ", чтобы получить новый код";
            }
          });
        }
      }

      const nameForm = loginRoot.querySelector("[data-name-form]");
      if (nameForm) {
        nameForm.addEventListener("submit", async function (e) {
          e.preventDefault();
          const name = ((nameForm.querySelector("[name=name]") || {}).value || "").trim();
          if (name.length < 2) {
            showErr(nameForm, "Введите имя");
            return;
          }
          showErr(nameForm, "");
          if (window.HlebnoOS && window.HlebnoOS.updateName) {
            const btn = nameForm.querySelector("button[type=submit]");
            if (btn) btn.disabled = true;
            const res = await window.HlebnoOS.updateName(name);
            if (btn) btn.disabled = false;
            if (res && res.ok) {
              location.href = authNext();
              return;
            }
            showErr(nameForm, (res && res.error) || "Не удалось сохранить имя");
            return;
          }
          C.createAccount({ name: name, phone: pendingPhone });
          location.href = authNext();
        });
      }

      const emailForm = loginRoot.querySelector("[data-email-form]");
      if (emailForm) {
        emailForm.addEventListener("submit", function (e) {
          e.preventDefault();
          const email = ((emailForm.querySelector("[name=email]") || {}).value || "").trim();
          const password = (emailForm.querySelector("[name=password]") || {}).value || "";
          if (!email) {
            showErr(emailForm, "Введите почту");
            return;
          }
          if (!C.isEmail(email)) {
            showErr(emailForm, "Введите почту в формате name@example.com");
            return;
          }
          if (!password) {
            showErr(emailForm, "Введите пароль");
            return;
          }
          if (window.HlebnoOS) {
            const btn = emailForm.querySelector("button[type=submit]");
            if (btn) btn.disabled = true;
            window.HlebnoOS.login({ login: email, password: password }).then(function (res) {
              if (btn) btn.disabled = false;
              if (!res.ok) {
                showErr(emailForm, res.error || "Неверная почта или пароль");
                return;
              }
              location.href = authNext();
            });
            return;
          }
          const res = C.loginByEmail(email, password);
          if (!res.ok) {
            showErr(emailForm, "Неверная почта или пароль");
            return;
          }
          location.href = authNext();
        });
      }
    }
  }

  /* —— registration —— */
  const regForm = document.querySelector("[data-register]");
  if (regForm) {
    if (C.auth()) {
      location.replace("profile.html");
    } else {
      bindPhoneMask(regForm.querySelector("[name=phone]"));
      regForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const name = ((regForm.querySelector("[name=name]") || {}).value || "").trim();
        const phone = (regForm.querySelector("[name=phone]") || {}).value || "";
        const email = ((regForm.querySelector("[name=email]") || {}).value || "").trim();
        const password = (regForm.querySelector("[name=password]") || {}).value || "";
        const repeat = (regForm.querySelector("[name=repeat]") || {}).value || "";
        const consent = regForm.querySelector("[name=consent]");
        if (name.length < 2) {
          showErr(regForm, "Введите имя");
          return;
        }
        if (!C.isPhone(phone)) {
          showErr(regForm, "Введите номер телефона полностью, в формате +7 (999) 123-45-67");
          return;
        }
        if (!email) {
          showErr(regForm, "Введите почту");
          return;
        }
        if (!C.isEmail(email)) {
          showErr(regForm, "Введите почту в формате name@example.com");
          return;
        }
        if (password.length < 6) {
          showErr(regForm, "Пароль должен быть не короче 6 символов");
          return;
        }
        if (password !== repeat) {
          showErr(regForm, "Пароли не совпадают");
          return;
        }
        if (!consent || !consent.checked) {
          showErr(regForm, "Чтобы создать аккаунт, нужно согласие на обработку персональных данных");
          return;
        }
        if (window.HlebnoOS) {
          const btn = regForm.querySelector("button[type=submit]");
          if (btn) btn.disabled = true;
          showErr(regForm, "");
          window.HlebnoOS.register({ name: name, phone: phone, email: email, password: password }).then(function (res) {
            if (btn) btn.disabled = false;
            if (!res.ok) {
              showErr(regForm, res.error || "Не удалось зарегистрироваться");
              return;
            }
            location.href = authNext();
          });
          return;
        }
        if (C.findByPhone(phone)) {
          showErr(regForm, "Этот номер уже зарегистрирован. Войдите по телефону");
          return;
        }
        if (C.findByEmail(email)) {
          showErr(regForm, "Эта почта уже зарегистрирована. Войдите по почте и паролю");
          return;
        }
        C.createAccount({ name: name, phone: phone, email: email, password: password });
        location.href = authNext();
      });
    }
  }

  /* —— forgot password —— */
  const forgotForm = document.querySelector("[data-forgot]");
  if (forgotForm) {
    forgotForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const email = ((forgotForm.querySelector("[name=email]") || {}).value || "").trim();
      if (!email) {
        showErr(forgotForm, "Введите почту");
        return;
      }
      if (!C.isEmail(email)) {
        showErr(forgotForm, "Введите почту в формате name@example.com");
        return;
      }
      showErr(forgotForm, "");
      const toast = forgotForm.querySelector("[data-toast]");
      if (toast) {
        toast.hidden = false;
        toast.textContent =
          "Это демо: письма не отправляются. Войдите по телефону или с тем паролем, который указали при регистрации.";
      }
    });
  }

  /* —— profile gate —— */
  if (document.body.dataset.needAuth === "1" && !C.auth()) {
    location.replace("login.html?next=" + encodeURIComponent((location.pathname.split("/").pop() || "profile.html") + (location.search || "")));
    return;
  }
  function paintLoyaltyPanel() {
    const loyPanel = document.querySelector("[data-loyalty-panel]");
    if (!loyPanel) return;
    if (C.auth() && window.HlebnoLoyalty) window.HlebnoLoyalty.paintPanel(loyPanel, C.auth());
    else loyPanel.innerHTML = "";
  }
  paintLoyaltyPanel();
  if (!window.__hlebnoPagesAuthBound) {
    window.__hlebnoPagesAuthBound = true;
    window.addEventListener("hlebno:auth", function () {
      if (document.body.dataset.needAuth === "1" && !C.auth()) {
        location.replace("login.html?next=" + encodeURIComponent((location.pathname.split("/").pop() || "profile.html") + (location.search || "")));
        return;
      }
      paintLoyaltyPanel();
    });
  }
  if (document.querySelector("[data-profile]") && C.auth()) {
    const u = C.auth();
    const name = document.querySelector("[data-profile-name]");
    const phone = document.querySelector("[data-profile-phone]");
    const mail = document.querySelector("[data-profile-email]");
    const addr = document.querySelector("[data-profile-address]");
    if (name) name.value = u.name || "";
    if (phone) {
      phone.value = u.phone ? C.formatPhone(u.phone) : "+7";
      bindPhoneMask(phone);
    }
    if (mail) mail.value = u.email || "";
    if (addr) addr.value = u.address || "";
    const paintTg = function () {
      const box = document.querySelector("[data-tg-status]");
      if (box && window.HlebnoTelegramStatusHTML) box.innerHTML = window.HlebnoTelegramStatusHTML(C.auth());
    };
    paintTg();
    window.addEventListener("hlebno:auth", paintTg);
  }
  const saveBtn = document.querySelector("[data-profile-save]");
  if (saveBtn) {
    saveBtn.addEventListener("click", function () {
      const name = (document.querySelector("[data-profile-name]") || {}).value || "";
      const phone = (document.querySelector("[data-profile-phone]") || {}).value || "";
      const email = (document.querySelector("[data-profile-email]") || {}).value || "";
      const address = (document.querySelector("[data-profile-address]") || {}).value || "";
      const toast = document.querySelector("[data-toast]");
      const errBox = document.querySelector("[data-profile] [data-err]") || document.querySelector("[data-err]");
      function profileErr(text) {
        if (errBox) {
          errBox.hidden = !text;
          errBox.textContent = text || "";
        }
      }
      if (name.trim().length < 2) {
        profileErr("Введите имя");
        return;
      }
      if (phone && !C.isPhone(phone)) {
        profileErr("Введите номер телефона полностью");
        return;
      }
      if (email && !C.isEmail(email)) {
        profileErr("Введите почту в формате name@example.com");
        return;
      }
      const otherPhone = C.findByPhone(phone);
      if (otherPhone && otherPhone.id !== C.auth().id) {
        profileErr("Этот номер уже указан в другом аккаунте");
        return;
      }
      const otherMail = email ? C.findByEmail(email) : null;
      if (otherMail && otherMail.id !== C.auth().id) {
        profileErr("Эта почта уже указана в другом аккаунте");
        return;
      }
      profileErr("");
      C.updateProfile({ name: name, phone: phone, email: email, address: address });
      if (toast) {
        toast.hidden = false;
        toast.textContent = "Сохранено. Демо — данные остаются только в этом браузере.";
      }
    });
  }

  /* —— orders —— */
  function paintOrdersList(root) {
    if (!root) return;
    if (C.ensureDemoOrders) C.ensureDemoOrders();
    const list = C.orders();
    if (!list.length) {
      root.innerHTML =
        '<div class="lg-ord-empty"><p>Заказов пока нет. Когда оформите — они появятся здесь.</p><a class="btn" href="catalog.html">Смотреть каталог</a></div>';
      return;
    }
    const stages = C.STAGES || ["Принят", "Печём", "В пути", "Доставлен"];
    root.innerHTML =
      '<div class="lg-ord-list">' +
      list
        .map(function (o) {
          const st = C.orderStage ? C.orderStage(o) : 0;
          const isLive = st < 3;
          const stLabel = o.osStatusLabel || stages[st] || "Принят";
          const del =
            o.method === "pickup"
              ? "Самовывоз"
              : o.fee === 0
              ? "Доставка бесплатно"
              : "Доставка · " + H.money(o.fee || 0);
          const n = (o.items || []).reduce(function (s, it) {
            return s + (it.qty || 0);
          }, 0);
          const day = o.at
            ? new Date(o.at).toLocaleDateString("ru-RU", { day: "numeric", month: "long" })
            : "";
          const itemsSummary = (o.items || [])
            .slice(0, 3)
            .map(function (it) {
              const p = H && H.P && it.id ? H.P[it.id] : null;
              const title = it.title || (p ? p.t : it.id) || "";
              return title + (it.qty > 1 ? " ×" + it.qty : "");
            })
            .join(", ") + ((o.items || []).length > 3 ? " и ещё " + ((o.items || []).length - 3) : "");
          const href = "order.html?id=" + encodeURIComponent(o.id);
          return (
            '<article class="lg-ord-card' + (isLive ? " is-live" : "") + '">' +
            '<div class="lg-ord-head">' +
            '<div class="lg-ord-id"><a href="' + href + '">Заказ ' + (o.code || o.id) + "</a>" +
            (day ? "<span>" + day + "</span>" : "") +
            "</div>" +
            '<span class="lg-ord-badge' + (isLive ? " is-live" : " is-done") + '">' +
            (isLive ? '<i aria-hidden="true"></i>' : "") +
            stLabel +
            "</span></div>" +
            (itemsSummary ? '<p class="lg-ord-items">' + itemsSummary + "</p>" : "") +
            '<div class="lg-ord-meta">' +
            "<span>" + n + " позици" + (n === 1 ? "я" : n < 5 ? "и" : "й") + " · " + del + "</span>" +
            '<b class="lg-ord-sum">' + H.money(o.total || 0) + "</b>" +
            "</div>" +
            '<div class="lg-ord-actions">' +
            '<a class="lg-ord-btn is-primary" href="' + href + '">Подробнее</a>' +
            '<button type="button" class="lg-ord-btn" data-ord-repeat="' + String(o.id) + '">Повторить</button>' +
            "</div></article>"
          );
        })
        .join("") +
      '</div><p class="demo" style="margin-top:18px">Заказы и статусы синхронизируются с ладно. OS (QA). Демо</p>';
    root.querySelectorAll("[data-ord-repeat]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const order = C.orderById ? C.orderById(btn.getAttribute("data-ord-repeat")) : null;
        if (!order || !order.items) return;
        order.items.forEach(function (it) {
          if (it.id && it.qty) C.add(it.id, it.qty);
        });
        if (window.HlebnoSheet) window.HlebnoSheet.open();
        else location.href = "cart.html";
      });
    });
  }
  const ordersRoot = document.querySelector("[data-orders]");
  if (ordersRoot) {
    paintOrdersList(ordersRoot);
    if (!window.__hlebnoOrdersListener) {
      window.__hlebnoOrdersListener = true;
      window.addEventListener("hlebno:orders", function () {
        const r = document.querySelector("[data-orders]");
        if (r && C.auth()) paintOrdersList(r);
      });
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
  }

  window.HlebnoPages = { mount: mount };
  mount();
})();
