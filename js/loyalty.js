/* Демо-система карт лояльности ХЛЕБНО. Нет связи с кассой iiko: QR и баланс
   только для прототипа. Списание в оформлении заказа тоже демо (1 бонус = 1 ₽). */
(function (w) {
  const KEY = "hlebno-loyalty-v1";
  const LEVELS = [
    { id: "myakish", name: "Мякиш", pct: 3, minSpend: 0 },
    { id: "korochka", name: "Корочка", pct: 5, minSpend: 15000 },
    { id: "zakvaska", name: "Закваска", pct: 10, minSpend: 50000 },
  ];

  function load() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "null");
      return v && typeof v === "object" ? v : {};
    } catch (e) {
      return {};
    }
  }
  function save(all) {
    localStorage.setItem(KEY, JSON.stringify(all));
  }
  function hashLast4(id) {
    let n = 0;
    const s = String(id || "demo");
    for (let i = 0; i < s.length; i++) n = (n * 33 + s.charCodeAt(i)) >>> 0;
    return String(1000 + (n % 9000));
  }
  function isAnna(user) {
    const name = String((user && user.name) || "").trim().toLowerCase();
    return name === "анна" || (user && user.id === "u-demo");
  }
  function money(n) {
    return w.HLEBNO ? w.HLEBNO.money(n) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0") + "\u00a0₽";
  }
  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function levelForSpend(spend) {
    let cur = LEVELS[0];
    for (let i = 0; i < LEVELS.length; i++) {
      if (spend >= LEVELS[i].minSpend) cur = LEVELS[i];
    }
    return cur;
  }
  function nextLevel(level) {
    for (let i = 0; i < LEVELS.length - 1; i++) {
      if (LEVELS[i].id === level.id) return LEVELS[i + 1];
    }
    return null;
  }
  function defaultRecord(user) {
    const last4 = hashLast4(user && user.id);
    if (isAnna(user)) {
      /* Демо-аккаунт «Анна»: средний уровень «Корочка», прогресс до «Закваски» */
      return { spend: 28000, bonus: 420, last4: last4 };
    }
    /* Новая регистрация — «Мякиш» с нулевым балансом. Демо */
    return { spend: 0, bonus: 0, last4: last4 };
  }
  function ensure(user) {
    if (!user || !user.id) return defaultRecord(user || {});
    const all = load();
    if (!all[user.id]) {
      all[user.id] = defaultRecord(user);
      save(all);
    } else if (!all[user.id].last4) {
      all[user.id].last4 = hashLast4(user.id);
      save(all);
    }
    return all[user.id];
  }
  /* Для тестов и ручного переключения демо-состояния */
  function setDemo(userId, fields) {
    const all = load();
    const cur = all[userId] || { spend: 0, bonus: 0, last4: hashLast4(userId) };
    if (fields.spend != null) cur.spend = Number(fields.spend) || 0;
    if (fields.bonus != null) cur.bonus = Number(fields.bonus) || 0;
    if (fields.last4) cur.last4 = String(fields.last4);
    all[userId] = cur;
    save(all);
    return state({ id: userId, name: (fields.name || "") });
  }
  function state(user) {
    const rec = ensure(user);
    const spend = rec.spend || 0;
    const level = levelForSpend(spend);
    const next = nextLevel(level);
    let progress = 100;
    let remain = 0;
    let hint = "Максимальный уровень";
    if (next) {
      const span = next.minSpend - level.minSpend;
      remain = Math.max(0, next.minSpend - spend);
      progress = span > 0 ? Math.max(2, Math.min(100, ((spend - level.minSpend) / span) * 100)) : 0;
      const gen = { myakish: "Мякиша", korochka: "Корочки", zakvaska: "Закваски" };
      hint = "До «" + (gen[next.id] || next.name) + "» осталось " + money(remain);
    }
    const hintCompact = next
      ? "До «" + ({ myakish: "Мякиша", korochka: "Корочки", zakvaska: "Закваски" }[next.id] || next.name) + "» · " + money(remain)
      : hint;
    return {
      demo: true,
      spend: spend,
      bonus: rec.bonus || 0,
      last4: rec.last4,
      level: level,
      next: next,
      remain: remain,
      progress: progress,
      hint: hint,
      hintCompact: hintCompact,
      payload: "hlebno:loyalty:demo:" + (user && user.id ? user.id : "guest"),
      holder: (user && user.name) || "",
    };
  }
  /* Абстрактные узоры карт: SVG/CSS, без растра и без хлебных мотивов. */
  let patSeq = 0;
  function spiralD(cx, cy, a, b, turns) {
    let d = "";
    const steps = 28;
    const n = steps * turns;
    for (let i = 0; i <= n; i++) {
      const t = (i / steps) * Math.PI * 2;
      const r = a + b * t;
      const x = cx + r * Math.cos(t);
      const y = cy + r * Math.sin(t);
      d += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }
    return d;
  }
  function patternSVG(levelId) {
    const uid = "loy-pat-" + levelId + "-" + (++patSeq);
    let inner = "";
    if (levelId === "myakish") {
      inner =
        "<defs>" +
        '<pattern id="' + uid + '" width="48" height="10" patternUnits="userSpaceOnUse">' +
        '<path d="M0 5C8 1 16 1 24 5S40 9 48 5" fill="none" stroke="#8A7350" stroke-width=".45" stroke-opacity=".38"/>' +
        "</pattern>" +
        '<pattern id="' + uid + 'b" width="72" height="16" patternUnits="userSpaceOnUse">' +
        '<path d="M0 8C12 2 24 14 36 8S60 2 72 8" fill="none" stroke="#9A8060" stroke-width=".4" stroke-opacity=".28"/>' +
        "</pattern></defs>" +
        '<rect width="100%" height="100%" fill="url(#' + uid + ')"/>' +
        '<rect width="100%" height="100%" fill="url(#' + uid + 'b)" opacity=".85"/>';
    } else if (levelId === "korochka") {
      inner =
        "<defs>" +
        '<pattern id="' + uid + '" width="14" height="12" patternUnits="userSpaceOnUse">' +
        '<g fill="none" stroke="#F6E2B8" stroke-width=".32">' +
        '<circle cx="7" cy="6" r="5.6"/><circle cx="0" cy="6" r="5.6"/>' +
        '<circle cx="14" cy="6" r="5.6"/><circle cx="7" cy="0" r="5.6"/><circle cx="7" cy="12" r="5.6"/>' +
        "</g></pattern></defs>" +
        '<rect width="100%" height="100%" fill="url(#' + uid + ')" opacity=".48"/>' +
        '<g fill="none" stroke="#F8E7C0" stroke-width=".45" opacity=".4">' +
        '<path d="' + spiralD(112, 38, 1.2, 1.05, 9) + '"/>' +
        '<path d="' + spiralD(46, 72, 1.0, 0.9, 8) + '"/>' +
        "</g>";
    } else {
      inner =
        "<defs>" +
        '<pattern id="' + uid + '" width="16" height="28" patternUnits="userSpaceOnUse">' +
        '<g fill="none" stroke="#D4B06A" stroke-width=".32">' +
        '<circle cx="8" cy="0" r="7.2"/><circle cx="8" cy="28" r="7.2"/>' +
        '<circle cx="0" cy="14" r="7.2"/><circle cx="16" cy="14" r="7.2"/>' +
        "</g></pattern></defs>" +
        '<rect width="100%" height="100%" fill="url(#' + uid + ')" opacity=".55"/>' +
        '<g fill="none" stroke="#E8C978" stroke-width=".4" opacity=".4">' +
        '<path d="' + spiralD(118, 48, 1.4, 1.15, 8) + '"/>' +
        '<path d="' + spiralD(36, 70, 1.0, 0.85, 7) + '"/>' +
        "</g>";
    }
    return (
      '<svg viewBox="0 0 158.6 100" width="100%" height="100%" overflow="hidden" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      inner +
      "</svg>"
    );
  }
  function flakePath(cx, cy, r) {
    let d = "";
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      const x2 = cx + r * Math.cos(a);
      const y2 = cy + r * Math.sin(a);
      d += "M" + cx.toFixed(1) + " " + cy.toFixed(1) + "L" + x2.toFixed(1) + " " + y2.toFixed(1);
      const bx = cx + r * 0.58 * Math.cos(a);
      const by = cy + r * 0.58 * Math.sin(a);
      const br = r * 0.28;
      d += "M" + bx.toFixed(1) + " " + by.toFixed(1) + "L" + (bx + br * Math.cos(a + 0.7)).toFixed(1) + " " + (by + br * Math.sin(a + 0.7)).toFixed(1);
      d += "M" + bx.toFixed(1) + " " + by.toFixed(1) + "L" + (bx + br * Math.cos(a - 0.7)).toFixed(1) + " " + (by + br * Math.sin(a - 0.7)).toFixed(1);
    }
    return d;
  }
  function frostSVG() {
    return (
      '<svg class="loy-frost" viewBox="0 0 158.6 100" width="100%" height="100%" overflow="hidden" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<g fill="none" stroke="currentColor" stroke-width=".55" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="' + flakePath(22, 16, 7) + '"/>' +
      '<path d="' + flakePath(78, 10, 5) + '"/>' +
      '<path d="' + flakePath(136, 20, 6.5) + '"/>' +
      '<path d="' + flakePath(148, 62, 5.5) + '"/>' +
      '<path d="' + flakePath(18, 78, 6) + '"/>' +
      '<path d="' + flakePath(96, 86, 4.5) + '"/>' +
      "</g>" +
      '<g fill="none" stroke="currentColor" stroke-width=".45" stroke-linecap="round" opacity=".7">' +
      '<path d="M2 8C8 6 10 2 14 0 M2 14C10 10 16 6 22 2 M8 22C12 16 20 10 28 6"/>' +
      '<path d="M156 92C150 94 148 98 144 100 M156 86C148 90 142 94 136 98 M150 78C146 84 138 90 130 94"/>' +
      "</g></svg>"
    );
  }
  function cardHTML(view, opts) {
    opts = opts || {};
    const mini = !!opts.mini;
    const next = !!opts.next;
    const level = next ? view.next || view.level : view.level;
    const cls =
      "loy-card is-" + level.id +
      (mini ? " loy-card-mini" : "") +
      (next ? " loy-card-next" : "");
    const frost = (w.HlebnoWinter && w.HlebnoWinter.atLeast && w.HlebnoWinter.atLeast("holiday")) ? frostSVG() : "";
    const bg =
      '<span class="loy-card-bg" aria-hidden="true">' + patternSVG(level.id) + frost + "</span>" +
      '<span class="loy-card-sheen" aria-hidden="true"></span>';
    if (next) {
      return '<span class="' + cls + '" aria-hidden="true">' + bg + "</span>";
    }
    const label = "Карта «" + level.name + "», демо. Открыть QR для кассы";
    return (
      '<button type="button" class="' + cls + '" data-loy-open aria-label="' + escapeHtml(label) + '">' +
      bg +
      '<span class="loy-card-logo">ХЛЕБНО</span>' +
      '<span class="loy-card-demo">Демо</span>' +
      '<span class="loy-card-pct">' + level.pct + "%</span>" +
      '<span class="loy-card-level">' + escapeHtml(level.name) + "</span>" +
      '<span class="loy-card-foot"><span class="loy-card-name">' + escapeHtml(view.holder || "—") + "</span>" +
      '<span class="loy-card-num">•••• ' + escapeHtml(view.last4) + "</span></span>" +
      "</button>"
    );
  }
  function progressTrackHTML(view, opts) {
    opts = opts || {};
    const compact = !!opts.compact;
    let nextBlock = "";
    if (view.next) {
      nextBlock =
        '<span class="loy-next">' +
        cardHTML(view, { next: true }) +
        '<span class="loy-next-cap">' + escapeHtml(view.next.name) + " · " + view.next.pct + "%</span>" +
        "</span>";
    }
    return (
      '<div class="loy-progress' + (view.next ? "" : " is-max") + (compact ? " is-compact" : "") + '">' +
      (compact ? "" : '<p class="loy-bonus">' + money(view.bonus) + " бонусов</p>") +
      '<div class="loy-track">' +
      nextBlock +
      '<span class="loy-bar" aria-hidden="true"><i style="width:' + view.progress + '%"></i></span>' +
      "</div>" +
      '<span class="loy-hint">' + escapeHtml(compact && view.hintCompact ? view.hintCompact : view.hint) + "</span>" +
      "</div>"
    );
  }

  let wakeLock = null;
  let qrRoot = null;
  function releaseWake() {
    if (wakeLock) {
      try { wakeLock.release(); } catch (e) {}
      wakeLock = null;
    }
  }
  function requestWake() {
    if (!navigator.wakeLock || !navigator.wakeLock.request) return;
    navigator.wakeLock.request("screen").then(function (lock) {
      wakeLock = lock;
      lock.addEventListener("release", function () { if (wakeLock === lock) wakeLock = null; });
    }).catch(function () {});
  }
  function closeQr() {
    if (!qrRoot) return;
    qrRoot.hidden = true;
    qrRoot.setAttribute("aria-hidden", "true");
    document.body.classList.remove("loy-qr-open");
    releaseWake();
  }
  function ensureQrRoot() {
    if (qrRoot) return qrRoot;
    qrRoot = document.createElement("div");
    qrRoot.className = "loy-qr";
    qrRoot.hidden = true;
    qrRoot.setAttribute("role", "dialog");
    qrRoot.setAttribute("aria-modal", "true");
    qrRoot.setAttribute("aria-labelledby", "loy-qr-title");
    qrRoot.innerHTML =
      '<button type="button" class="loy-qr-close" data-loy-qr-close aria-label="Закрыть">×</button>' +
      '<div class="loy-qr-code" data-loy-qr-code></div>' +
      '<p class="loy-qr-level" id="loy-qr-title"></p>' +
      '<p class="loy-qr-meta" data-loy-qr-meta></p>' +
      '<div class="loy-qr-card" data-loy-qr-card></div>' +
      '<p class="loy-qr-ask">Покажите на кассе</p>' +
      '<p class="loy-qr-demo">Демо. С кассой iiko не связан.</p>';
    document.body.appendChild(qrRoot);
    qrRoot.addEventListener("click", function (e) {
      if (e.target.closest("[data-loy-qr-close]")) closeQr();
    });
    return qrRoot;
  }
  function openQr(user) {
    const view = state(user);
    const root = ensureQrRoot();
    const box = root.querySelector("[data-loy-qr-code]");
    let svg = "";
    if (typeof qrcode === "function") {
      try {
        const qr = qrcode(4, "M");
        qr.addData(view.payload);
        qr.make();
        svg = qr.createSvgTag({
          cellSize: 8,
          margin: 2,
          scalable: true,
          alt: "Демо QR карты лояльности ХЛЕБНО",
        });
      } catch (e) {
        svg = "";
      }
    }
    box.innerHTML = svg || '<p class="loy-qr-err">Не удалось собрать QR. Демо</p>';
    root.querySelector("#loy-qr-title").textContent = view.level.name + " · " + view.level.pct + "%";
    root.querySelector("[data-loy-qr-meta]").textContent = "•••• " + view.last4;
    const cardWrap = root.querySelector("[data-loy-qr-card]");
    if (cardWrap) cardWrap.innerHTML = cardHTML(view);
    root.hidden = false;
    root.setAttribute("aria-hidden", "false");
    document.body.classList.add("loy-qr-open");
    requestWake();
    const closeBtn = root.querySelector("[data-loy-qr-close]");
    if (closeBtn) closeBtn.focus();
  }

  document.addEventListener("click", function (e) {
    const btn = e.target.closest("[data-loy-open]");
    if (!btn) return;
    const user = w.HlebnoCart && w.HlebnoCart.auth();
    if (!user) return;
    e.preventDefault();
    e.stopPropagation();
    openQr(user);
  }, true);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && qrRoot && !qrRoot.hidden) {
      e.preventDefault();
      closeQr();
    }
  });

  function panelHTML(user) {
    const view = state(user);
    return (
      '<section class="loy-panel" data-loyalty-block>' +
      "<h2>Карта лояльности</h2>" +
      '<p class="demo">Демо. QR на кассе не списывает бонусы.</p>' +
      cardHTML(view) +
      progressTrackHTML(view) +
      "</section>"
    );
  }
  function paintPanel(root, user) {
    if (!root || !user) return;
    root.innerHTML = panelHTML(user);
  }

  /* Списание в заказе: до 30% суммы и не больше баланса. 1 бонус = 1 ₽. Демо */
  const REDEEM_SHARE = 0.3;
  const REDEEM_PREF = "hlebno-redeem-on-v1";

  function redeemWanted() {
    const v = sessionStorage.getItem(REDEEM_PREF);
    if (v === "0") return false;
    return true;
  }
  function setRedeemWanted(on) {
    sessionStorage.setItem(REDEEM_PREF, on ? "1" : "0");
    w.dispatchEvent(new CustomEvent("hlebno:loyalty"));
  }

  function scaleEarn(base) {
    const doubled = !!(w.HlebnoWinter && w.HlebnoWinter.doubleEarn && w.HlebnoWinter.doubleEarn());
    return { earn: doubled ? base * 2 : base, doubled: doubled };
  }

  function quoteApply(user, payable) {
    const pay = Math.max(0, Number(payable) || 0);
    if (!user) {
      const pct = LEVELS[0].pct;
      return {
        guest: true,
        bonus: 0,
        pct: pct,
        level: LEVELS[0],
        redeem: 0,
        maxRedeem: 0,
        canRedeem: false,
        wanted: false,
        paid: pay,
        earn: scaleEarn(Math.round(pay * pct / 100)).earn,
        doubled: scaleEarn(0).doubled,
        reason: "",
        view: null,
      };
    }
    const view = state(user);
    const maxByShare = Math.floor(pay * REDEEM_SHARE);
    const maxRedeem = Math.max(0, Math.min(view.bonus || 0, maxByShare, Math.floor(pay)));
    const canRedeem = maxRedeem >= 1;
    const wanted = canRedeem && redeemWanted();
    const redeem = wanted ? maxRedeem : 0;
    const paid = Math.max(0, Math.round((pay - redeem) * 100) / 100);
    const scaled = scaleEarn(Math.round(paid * (view.level.pct || 0) / 100));
    const earn = scaled.earn;
    let reason = "";
    if ((view.bonus || 0) < 1) reason = "Бонусов пока нет — они появятся после доставки заказов.";
    else if (pay > 0 && maxRedeem < 1) reason = "С этой суммы списать бонусы пока нельзя.";
    return {
      guest: false,
      bonus: view.bonus || 0,
      pct: view.level.pct,
      level: view.level,
      redeem: redeem,
      maxRedeem: maxRedeem,
      canRedeem: canRedeem,
      wanted: wanted,
      paid: paid,
      earn: earn,
      doubled: scaled.doubled,
      reason: reason,
      view: view,
    };
  }

  function applyHTML(user, payable, opts) {
    opts = opts || {};
    const q = quoteApply(user, payable);
    const next = opts.next || "checkout.html";
    if (q.guest) {
      return {
        q: q,
        html:
          '<div class="loy-apply is-guest">' +
          '<p class="loy-apply-lead">Войдите, чтобы получить +' + q.earn + " бонусов</p>" +
          '<a class="loy-apply-link" href="login.html?next=' + encodeURIComponent(next) + '">Войти</a>' +
          '<p class="demo">Начислим после доставки, 1 бонус = 1\u00a0₽. Демо</p>' +
          "</div>" +
          (w.HlebnoWinter && w.HlebnoWinter.promoHTML ? w.HlebnoWinter.promoHTML() : ""),
      };
    }
    const swCls = "loy-sw" + (q.wanted ? " is-on" : "") + (q.canRedeem ? "" : " is-off");
    const sw =
      '<button type="button" class="' + swCls + '" data-loy-redeem' +
      (q.canRedeem ? ' aria-pressed="' + (q.wanted ? "true" : "false") + '"' : " disabled aria-disabled=\"true\"") +
      ' aria-label="Списать бонусы">' +
      "<i></i></button>";
    const cap = q.canRedeem
      ? "Списать бонусы"
      : "Списать бонусы";
    const hint = q.canRedeem
      ? "До " + money(q.maxRedeem) + ". 1 бонус = 1\u00a0₽, не больше 30% суммы. Демо"
      : (q.reason || "Списать бонусы сейчас нельзя.") + " Демо";
    const card = q.view ? cardHTML(q.view, { mini: true }) : "";
    return {
      q: q,
      html:
        '<div class="loy-apply">' +
        '<div class="loy-apply-row">' +
        card +
        '<div class="loy-apply-meta">' +
        "<b>" + escapeHtml(q.level.name) + " · " + q.pct + "%</b>" +
        "<span>" + money(q.bonus) + " бонусов</span>" +
        "</div>" +
        '<div class="loy-apply-sw">' +
        '<span class="loy-apply-cap">' + cap + "</span>" +
        sw +
        "</div></div>" +
        '<p class="loy-apply-hint demo">' + escapeHtml(hint) + "</p>" +
        "</div>" +
        (w.HlebnoWinter && w.HlebnoWinter.promoHTML ? w.HlebnoWinter.promoHTML() : ""),
    };
  }

  function sumRowsHTML(opts) {
    opts = opts || {};
    const Hm = w.HLEBNO && w.HLEBNO.money ? w.HLEBNO.money : money;
    let html = "";
    if (opts.sub != null) {
      html += '<div class="row"><span>Товары</span><span>' + Hm(opts.sub) + "</span></div>";
    }
    if (opts.feeLabel != null) {
      html += '<div class="row"><span>Доставка</span><span>' + opts.feeLabel + "</span></div>";
    }
    if (opts.redeem > 0) {
      html += '<div class="row loy-redeem"><span>Списано бонусами</span><span>−' + Hm(opts.redeem) + "</span></div>";
    }
    const totalText = opts.totalLabel != null ? opts.totalLabel : (opts.paid != null ? Hm(opts.paid) : "—");
    html += '<div class="row total"><span>К оплате</span><span>' + totalText + "</span></div>";
    if (opts.earn > 0) {
      const x2 = opts.doubled ? " · ×2 до 31 декабря" : "";
      html += '<p class="loy-earn">Начислим +' + opts.earn + " бонусов после доставки" + x2 + " · демо</p>";
    }
    return html;
  }

  function applyPlace(user, order) {
    if (!user || !order) return order;
    const payable = order.total != null ? Number(order.total) : (Number(order.sub) || 0) + (Number(order.fee) || 0);
    const q = quoteApply(user, payable);
    const redeem = q.redeem;
    const paid = q.paid;
    const earn = q.earn;
    order.total = paid;
    order.bonusRedeemed = redeem;
    order.bonusEarn = earn;
    order.bonusDoubled = !!q.doubled;
    order.bonusCredited = false;
    order.loyaltyPct = q.pct;
    order.loyaltyLevel = q.level && q.level.id;
    const all = load();
    const rec = ensure(user);
    rec.bonus = Math.max(0, (rec.bonus || 0) - redeem);
    rec.spend = (rec.spend || 0) + (Number(order.sub) || 0);
    rec.pendingEarn = rec.pendingEarn || [];
    if (earn > 0) rec.pendingEarn.push({ orderId: order.id, amount: earn, demo: true });
    all[user.id] = rec;
    save(all);
    w.dispatchEvent(new CustomEvent("hlebno:auth"));
    return order;
  }

  function creditEarn(user, amount) {
    if (!user || !(amount > 0)) return;
    const all = load();
    const rec = ensure(user);
    rec.bonus = (rec.bonus || 0) + Number(amount);
    all[user.id] = rec;
    save(all);
  }

  function dropPending(user, orderId) {
    if (!user) return;
    const all = load();
    const rec = ensure(user);
    rec.pendingEarn = (rec.pendingEarn || []).filter(function (p) {
      return String(p.orderId) !== String(orderId);
    });
    all[user.id] = rec;
    save(all);
  }

  document.addEventListener("click", function (e) {
    const sw = e.target.closest("[data-loy-redeem]");
    if (!sw || sw.disabled || sw.getAttribute("aria-disabled") === "true") return;
    e.preventDefault();
    e.stopPropagation();
    setRedeemWanted(!redeemWanted());
  });

  w.HlebnoLoyalty = {
    KEY: KEY,
    LEVELS: LEVELS,
    REDEEM_SHARE: REDEEM_SHARE,
    money: money,
    state: state,
    ensure: ensure,
    setDemo: setDemo,
    cardHTML: cardHTML,
    progressTrackHTML: progressTrackHTML,
    openQr: openQr,
    closeQr: closeQr,
    paintPanel: paintPanel,
    redeemWanted: redeemWanted,
    setRedeemWanted: setRedeemWanted,
    quoteApply: quoteApply,
    applyHTML: applyHTML,
    sumRowsHTML: sumRowsHTML,
    applyPlace: applyPlace,
    creditEarn: creditEarn,
    dropPending: dropPending,
  };
})(window);
