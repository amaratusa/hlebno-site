/* Демо-система карт лояльности ХЛЕБНО. Нет связи с кассой iiko: QR и баланс
   только для прототипа, списание бонусов на кассе — отдельный шаг. */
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
      hint = "до «" + next.name + "» осталось " + money(remain);
    }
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
      payload: "hlebno:loyalty:demo:" + (user && user.id ? user.id : "guest"),
      holder: (user && user.name) || "",
    };
  }
  /* Тонкий линейный колосок на карте «Мякиш». Декор, не логотип. */
  const EAR_SVG =
    '<svg viewBox="0 0 64 160" fill="none" aria-hidden="true">' +
    '<g stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" transform="rotate(10 32 90)">' +
    '<path d="M32 156 V58"/>' +
    '<path d="M32 24L32 6M32 24L24 8M32 24L40 8"/>' +
    '<path d="M32 28C38 20 50 18 52 26C50 32 40 36 32 34"/>' +
    '<path d="M52 22L58 10"/>' +
    '<path d="M32 32C26 24 14 22 12 30C14 36 24 40 32 38"/>' +
    '<path d="M12 26L6 14"/>' +
    '<path d="M32 46C40 36 54 34 55 44C53 52 42 54 32 52"/>' +
    '<path d="M55 40L62 28"/>' +
    '<path d="M32 50C24 40 10 38 9 48C11 56 22 58 32 56"/>' +
    '<path d="M9 44L2 32"/>' +
    '<path d="M32 64C40 54 54 52 54 62C52 70 42 72 32 70"/>' +
    '<path d="M54 58L60 48"/>' +
    '<path d="M32 68C24 58 10 56 10 66C12 74 22 76 32 74"/>' +
    '<path d="M10 62L4 52"/>' +
    '<path d="M32 82C38 74 48 74 48 82C46 88 38 90 32 88"/>' +
    '<path d="M48 78L54 70"/>' +
    '<path d="M32 86C26 78 16 78 16 86C18 92 26 94 32 92"/>' +
    '<path d="M16 82L10 74"/>' +
    '</g></svg>';
  function cardHTML(view, opts) {
    opts = opts || {};
    const mini = !!opts.mini;
    const cls = "loy-card is-" + view.level.id + (mini ? " loy-card-mini" : "");
    const label = "Карта «" + view.level.name + "», демо. Открыть QR для кассы";
    const deco = view.level.id === "myakish"
      ? '<span class="loy-card-deco" aria-hidden="true">' + EAR_SVG + "</span>"
      : "";
    return (
      '<button type="button" class="' + cls + '" data-loy-open aria-label="' + escapeHtml(label) + '">' +
      '<span class="loy-card-sheen" aria-hidden="true"></span>' +
      deco +
      '<span class="loy-card-logo">ХЛЕБНО</span>' +
      '<span class="loy-card-demo">Демо</span>' +
      '<span class="loy-card-pct">' + view.level.pct + "%</span>" +
      '<span class="loy-card-level">' + escapeHtml(view.level.name) + "</span>" +
      '<span class="loy-card-foot"><span class="loy-card-name">' + escapeHtml(view.holder || "—") + "</span>" +
      '<span class="loy-card-num">•••• ' + escapeHtml(view.last4) + "</span></span>" +
      "</button>"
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
    let tiers = "";
    LEVELS.forEach(function (lv) {
      const on = lv.id === view.level.id;
      let rule = "с регистрации";
      if (lv.minSpend > 0) rule = "от " + money(lv.minSpend);
      tiers +=
        '<li class="loy-tier is-' + lv.id + (on ? " is-on" : "") + '">' +
        '<span class="loy-tier-art" aria-hidden="true"></span>' +
        '<span class="loy-tier-text"><b>' + escapeHtml(lv.name) + "</b>" +
        '<span class="loy-tier-meta">' + lv.pct + "% · " + rule + "</span></span>" +
        (on ? '<em class="loy-tier-now">Текущий</em>' : "") +
        "</li>";
    });
    return (
      '<section class="loy-panel" data-loyalty-block>' +
      "<h2>Карта лояльности</h2>" +
      '<p class="demo">Демо. QR на кассе не списывает бонусы.</p>' +
      cardHTML(view) +
      '<p class="loy-bonus">' + money(view.bonus) + " бонусов</p>" +
      '<div class="loy-progress"><span class="loy-bar" aria-hidden="true"><i style="width:' + view.progress + '%"></i></span>' +
      '<span class="loy-hint">' + escapeHtml(view.hint) + "</span></div>" +
      '<ul class="loy-tiers">' + tiers + "</ul>" +
      "</section>"
    );
  }
  function paintPanel(root, user) {
    if (!root || !user) return;
    root.innerHTML = panelHTML(user);
  }

  w.HlebnoLoyalty = {
    KEY: KEY,
    LEVELS: LEVELS,
    money: money,
    state: state,
    ensure: ensure,
    setDemo: setDemo,
    cardHTML: cardHTML,
    openQr: openQr,
    closeQr: closeQr,
    paintPanel: paintPanel,
  };
})(window);
