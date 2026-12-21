/* Демо-система карт лояльности ладно.. Нет связи с кассой iiko: QR и баланс
   только для прототипа. Списание в оформлении заказа тоже демо (1 бонус = 1 ₽). */
(function (w) {
  const KEY = "hlebno-loyalty-v1";
  const LEVELS = [
    { id: "myakish", name: "Старт", pct: 3, minSpend: 0 },
    { id: "korochka", name: "Свой", pct: 5, minSpend: 15000 },
    { id: "zakvaska", name: "Про", pct: 10, minSpend: 50000 },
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
      /* Демо-аккаунт «Анна»: средний уровень «Свой», прогресс до «Про» */
      return { spend: 28000, bonus: 420, last4: last4 };
    }
    /* Новая регистрация — «Старт» с нулевым балансом. Демо */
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
    if (user && user.osSynced) {
      const sSpend = Number(user.totalSpent);
      const sBonus = Number(user.bonusBalance);
      let dirty = false;
      if (Number.isFinite(sSpend) && rec.spend !== sSpend) { rec.spend = sSpend; dirty = true; }
      if (Number.isFinite(sBonus) && rec.bonus !== sBonus) { rec.bonus = sBonus; dirty = true; }
      if (user.cardNumber && rec.cardNumber !== user.cardNumber) {
        rec.cardNumber = user.cardNumber;
        rec.last4 = String(user.cardNumber).slice(-4);
        dirty = true;
      }
      if (!rec.live) { rec.live = true; dirty = true; }
      if (dirty && user.id) {
        const all = load();
        all[user.id] = rec;
        save(all);
      }
    }
    const spend = rec.spend || 0;
    const level = levelForSpend(spend);
    const next = nextLevel(level);
    let progress = 100;
    let remain = 0;
    let hint = "Максимальный уровень";
    if (mini) {
      return (
        '<span class="pw-mini-card" data-level="' + escapeHtml(level.id) + '" aria-hidden="true">' +
          '<span class="pw-mini-top">' +
            '<span class="pw-mini-brand">ладно<span class="brand-dot">.</span></span>' +
            '<span class="pw-mini-pct">' + level.pct + "%</span>" +
          "</span>" +
          '<span class="pw-mini-tier">' + escapeHtml(level.name) + "</span>" +
        "</span>"
      );
    }
    if (next) {
      const span = next.minSpend - level.minSpend;
      remain = Math.max(0, next.minSpend - spend);
      progress = span > 0 ? Math.max(2, Math.min(100, ((spend - level.minSpend) / span) * 100)) : 0;
      const gen = { myakish: "Старт", korochka: "Свой", zakvaska: "Про" };
      hint = "До уровня «" + (gen[next.id] || next.name) + "» осталось " + money(remain);
    }
    const hintCompact = next
      ? "До уровня «" + ({ myakish: "Старт", korochka: "Свой", zakvaska: "Про" }[next.id] || next.name) + "» · " + money(remain)
      : hint;
    return {
      demo: !(user && user.osSynced) && !rec.live,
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
  /* Тех-графика хайтек-карты: микросетка, координатные риски, угловые метки, чип и NFC.
     Вектор, без растра. Цвета берутся из CSS-переменных уровня. */
  function levelIdx(levelId) {
    return levelId === "korochka" ? "02" : levelId === "zakvaska" ? "03" : "01";
  }
  function techSVG() {
    let dots = "";
    for (let y = 8; y <= 96; y += 8) {
      for (let x = 6; x <= 156; x += 8) {
        dots += "M" + x + " " + y + "h.01";
      }
    }
    let ticks = "";
    for (let x = 14; x <= 146; x += 6) ticks += "M" + x + " 0v" + (x % 30 === 2 ? 4 : 2);
    for (let y = 12; y <= 90; y += 6) ticks += "M0 " + y + "h" + (y % 30 === 12 ? 4 : 2);
    return (
      '<svg viewBox="0 0 158.6 100" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
      '<path class="loy-grid" d="' + dots + '" stroke-width="1.1" stroke-linecap="round" fill="none"/>' +
      '<path class="loy-ticks" d="' + ticks + '" stroke-width=".6" fill="none"/>' +
      '<g class="loy-cross" stroke-width=".5" fill="none">' +
      '<path d="M118 30h6M121 27v6"/><path d="M40 62h6M43 59v6"/>' +
      "</g>" +
      '<g class="loy-marks" stroke-width=".9" fill="none">' +
      '<path d="M5 11V5h6"/><path d="M147.6 5h6v6"/><path d="M5 89v6h6"/><path d="M153.6 89v6h-6"/>' +
      "</g>" +
      "</svg>"
    );
  }
  function chipSVG() {
    return (
      '<svg class="loy-chip-svg" viewBox="0 0 34 26" aria-hidden="true" focusable="false">' +
      '<rect class="loy-chip-body" x=".6" y=".6" width="32.8" height="24.8" rx="4.2"/>' +
      '<g class="loy-chip-lines" fill="none" stroke-width="1">' +
      '<path d="M0 8.6h10.5M0 17.4h10.5M23.5 8.6H34M23.5 17.4H34"/>' +
      '<path d="M10.5 0v26M23.5 0v26"/>' +
      '<rect x="10.5" y="8.6" width="13" height="8.8" rx="1.6"/>' +
      "</g></svg>"
    );
  }
  function nfcSVG() {
    return (
      '<svg class="loy-nfc-svg" viewBox="0 0 20 20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">' +
      '<circle cx="3" cy="10" r="1.2" fill="currentColor" stroke="none"/>' +
      '<path d="M7 6.2a5.4 5.4 0 0 1 0 7.6"/><path d="M10.4 3.4a9.4 9.4 0 0 1 0 13.2"/><path d="M13.8 .8a13.2 13.2 0 0 1 0 18.4"/>' +
      "</svg>"
    );
  }
  function cardHTML(view, opts) {
    opts = opts || {};
    const mini = !!opts.mini;
    const next = !!opts.next;
    const level = next ? view.next || view.level : view.level;
    const idx = levelIdx(level.id);
    const cls =
      "loy-card is-" + level.id +
      (mini ? " loy-card-mini" : "") +
      (next ? " loy-card-next" : "");
    const bg = '<span class="loy-card-bg" aria-hidden="true">' + techSVG() + "</span>";
    if (next) {
      return (
        '<span class="' + cls + '" aria-hidden="true">' + bg +
        '<span class="loy-card-idx">' + idx + "</span></span>"
      );
    }
    const label = "карта ладно., уровень «" + level.name + "», демо. Открыть QR для кассы";
    return (
      '<button type="button" class="' + cls + '" data-loy-open aria-label="' + escapeHtml(label) + '">' +
      bg +
      '<span class="loy-card-top"><span class="loy-card-logo">ладно<span class="brand-dot">.</span></span>' +
      '<span class="loy-card-idx"><i>CARD //</i> <b>' + idx + "</b></span></span>" +
      '<span class="loy-card-mid"><span class="loy-card-chip">' + chipSVG() + "</span>" +
      '<span class="loy-card-nfc">' + nfcSVG() + "</span>" +
      '<span class="loy-card-demo">DEMO</span></span>' +
      '<span class="loy-card-foot"><span class="loy-card-lvl"><span class="loy-card-level">' + escapeHtml(level.name) + "</span>" +
      '<span class="loy-card-pct">' + level.pct + "% <i>CB</i></span></span>" +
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
          alt: "Демо QR карты лояльности ладно.",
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
        earn: Math.round(pay * pct / 100),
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
    const earn = Math.round(paid * (view.level.pct || 0) / 100);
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
      reason: reason,
      view: view,
    };
  }

  function switchControl(on, enabled) {
    const id = "loy-redeem-" + Math.random().toString(36).slice(2, 8);
    return (
      '<div class="loy-apply-sw">' +
      '<label class="loy-apply-cap" for="' + id + '">Списать бонусы</label>' +
      '<span class="loy-sw' + (on ? " is-on" : "") + (enabled ? "" : " is-off") + '">' +
      '<input id="' + id + '" type="checkbox" data-loy-redeem role="switch" aria-label="Списать бонусы"' +
      (on ? " checked" : "") +
      (enabled ? "" : " disabled") +
      ">" +
      "<i></i></span></div>"
    );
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
          '<div class="loy-apply-row">' +
          '<div class="loy-apply-meta"><b>Бонусы</b><span>После входа</span></div>' +
          switchControl(false, false) +
          "</div>" +
          '<p class="loy-apply-hint demo">Списание доступно после входа. ' +
          '<a class="loy-apply-link" href="login.html?next=' + encodeURIComponent(next) + '">Войти</a>' +
          ". Начислим +" + q.earn + " бонусов после доставки, 1 бонус = 1\u00a0₽. Демо</p>" +
          "</div>"
      };
    }
    const sw = switchControl(q.wanted, q.canRedeem);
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
        sw +
        "</div>" +
        '<p class="loy-apply-hint demo">' + escapeHtml(hint) + "</p>" +
        "</div>"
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
      html += '<p class="loy-earn">Начислим +' + opts.earn + " бонусов после доставки · демо</p>";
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

  document.addEventListener("change", function (e) {
    const sw = e.target && e.target.closest ? e.target.closest("[data-loy-redeem]") : null;
    if (!sw || sw.type !== "checkbox" || sw.disabled) return;
    setRedeemWanted(!!sw.checked);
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
