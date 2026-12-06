/* Зимняя тема ХЛЕБНО. После праздников достаточно поставить
   WINTER_ENABLED в false — или удалить этот файл, блок стилей
   [data-winter] и подключение скрипта. */
(function (w) {
  const WINTER_ENABLED = true;
  const KEY = "hlebno-winter-v1";
  const LEVELS = ["off", "quiet", "showcase", "holiday"];
  const LABELS = { off: "Выкл", quiet: "Тихая", showcase: "Витрина", holiday: "Праздник" };
  const DEFAULT = "holiday";
  const RANK = { off: 0, quiet: 1, showcase: 2, holiday: 3 };

  function normalize(v) {
    const s = String(v || "").toLowerCase().trim();
    if (s === "off" || s === "quiet" || s === "showcase" || s === "holiday") return s;
    if (s === "0" || s === "false" || s === "none") return "off";
    if (s === "1" || s === "тихая") return "quiet";
    if (s === "2" || s === "витрина") return "showcase";
    if (s === "3" || s === "праздник") return "holiday";
    return "";
  }
  function readUrl() {
    try {
      return normalize(new URLSearchParams(location.search).get("winter"));
    } catch (e) {
      return "";
    }
  }
  function readStored() {
    try {
      return normalize(localStorage.getItem(KEY));
    } catch (e) {
      return "";
    }
  }
  function level() {
    if (!WINTER_ENABLED) return "off";
    return readUrl() || readStored() || DEFAULT;
  }
  function atLeast(name) {
    return (RANK[level()] || 0) >= (RANK[name] || 0);
  }
  function nowMsk() {
    const fmt = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Moscow",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    const parts = fmt.format(new Date()).split("-");
    return { y: Number(parts[0]), m: Number(parts[1]), d: Number(parts[2]) };
  }
  function daysToNewYear() {
    const t = nowMsk();
    const today = Date.UTC(t.y, t.m - 1, t.d);
    const thisNye = Date.UTC(t.y, 0, 1);
    if (today === thisNye) return 0;
    const target = today < thisNye ? thisNye : Date.UTC(t.y + 1, 0, 1);
    return Math.round((target - today) / 86400000);
  }
  function daysWord(n) {
    const n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return "день";
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return "дня";
    return "дней";
  }
  function promoActive() {
    if (!atLeast("holiday")) return false;
    const t = nowMsk();
    return t.m === 12;
  }
  function doubleEarn() {
    return promoActive();
  }

  function applyAttr() {
    const lv = level();
    const urlLv = readUrl();
    if (urlLv) {
      try { localStorage.setItem(KEY, urlLv); } catch (e) {}
    }
    document.documentElement.setAttribute("data-winter", lv);
  }
  applyAttr();

  function set(name) {
    const v = normalize(name) || "off";
    try { localStorage.setItem(KEY, v); } catch (e) {}
    try {
      const u = new URL(location.href);
      if (v === DEFAULT) u.searchParams.delete("winter");
      else u.searchParams.set("winter", v);
      history.replaceState(null, "", u.pathname + u.search + u.hash);
    } catch (e) {}
    applyAttr();
    paint();
    w.dispatchEvent(new CustomEvent("hlebno:winter"));
    w.dispatchEvent(new CustomEvent("hlebno:auth"));
    w.dispatchEvent(new CustomEvent("hlebno:loyalty"));
  }

  const SPRIG =
    '<svg class="logo-sprig" viewBox="0 0 84 16" width="62" height="12" aria-hidden="true" focusable="false">' +
    '<g fill="none" stroke="currentColor" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M5 12.2 C22 12.2, 30 7.6, 42 8 C54 8.4, 62 12.6, 79 9.6"/>' +
    '<path d="M14 11.8 L11 6.2 M20 10.8 L17.2 5.2 M26 9.6 L23.4 4.2 M32 8.8 L29.6 3.6 M38 8.2 L35.8 3.2 M44 8.2 L41.8 3.2 M50 8.6 L48 3.8 M56 9.6 L54.2 5 M62 10.8 L60.4 6.2 M68 11.2 L66.8 6.8"/>' +
    '<path d="M16 11.8 L14.5 15 M22 10.6 L20.7 13.8 M28 9.4 L26.8 12.6 M34 8.6 L33 11.6 M40 8.2 L39 11.2 M46 8.4 L45.1 11.4 M52 9 L51.2 12 M58 10 L57.3 13"/>' +
    "</g></svg>";

  function paintLogos() {
    document.querySelectorAll(".logo").forEach(function (el) {
      const had = el.querySelector(".logo-sprig");
      if (atLeast("quiet")) {
        if (!had) el.insertAdjacentHTML("afterbegin", SPRIG);
      } else if (had) {
        had.remove();
      }
    });
  }

  function switchHTML() {
    const cur = level();
    let btns = "";
    LEVELS.forEach(function (id) {
      btns +=
        '<button type="button" class="winter-sw-btn' + (cur === id ? " is-on" : "") +
        '" data-winter-set="' + id + '"' +
        (cur === id ? ' aria-pressed="true"' : ' aria-pressed="false"') +
        ">" + LABELS[id] + "</button>";
    });
    return (
      '<div class="winter-switch" data-winter-switch role="group" aria-label="Зимнее оформление, демо">' +
      '<span class="winter-sw-k">Зима</span>' + btns +
      '<span class="winter-sw-demo">демо</span></div>'
    );
  }
  function paintToggle() {
    document.querySelectorAll("[data-winter-switch]").forEach(function (el) { el.remove(); });
    if (!WINTER_ENABLED) return;
    const html = switchHTML();
    document.querySelectorAll("footer").forEach(function (ft) {
      const wrap = document.createElement("div");
      wrap.innerHTML = html;
      ft.appendChild(wrap.firstElementChild);
    });
  }

  function paintNye() {
    document.querySelectorAll("[data-winter-nye]").forEach(function (el) { el.remove(); });
    if (!atLeast("showcase")) return;
    const drawer = document.getElementById("drawer");
    if (!drawer) return;
    const nav = drawer.querySelector("nav");
    if (!nav) return;
    const n = daysToNewYear();
    const box = document.createElement("div");
    box.className = "drawer-winter";
    box.setAttribute("data-winter-nye", "");
    if (n === 0) {
      box.innerHTML = '<p class="drawer-nye-k">Сегодня</p><p class="drawer-nye-n">Новый год</p>';
    } else {
      box.innerHTML =
        '<p class="drawer-nye-k">До Нового года</p>' +
        '<p class="drawer-nye-n"><b>' + n + "</b> " + daysWord(n) + "</p>";
    }
    nav.appendChild(box);
  }

  function paintHomeTile() {
    document.querySelectorAll("[data-winter-tile]").forEach(function (el) { el.remove(); });
    if (!atLeast("showcase")) return;
    const hero = document.querySelector("body.home .hero .cta");
    if (!hero) return;
    const n = (w.HLEBNO && w.HLEBNO.winterIds) ? w.HLEBNO.winterIds().length : 4;
    const pos = w.HLEBNO && w.HLEBNO.positions ? w.HLEBNO.positions(n) : n + " позиции";
    const a = document.createElement("a");
    a.className = "winter-tile";
    a.setAttribute("data-winter-tile", "");
    a.href = "catalog.html?cat=winter";
    a.innerHTML =
      '<img src="img/cat-winter.webp" alt="Зимнее меню: штоллен, печенье и глинтвейн">' +
      "<span><b>Зимнее меню</b><small>" + pos + " · демо</small></span>";
    hero.insertAdjacentElement("afterend", a);
  }

  function promoHTML() {
    if (!promoActive()) return "";
    return '<p class="winter-promo" data-winter-promo>×2 бонуса до 31 декабря · демо</p>';
  }

  /* Редкий мелкий снег: canvas, не перехватывает клики, пауза на скрытой вкладке */
  const snow = { canvas: null, ctx: null, flakes: [], raf: 0, last: 0, w: 0, h: 0 };

  function reducedMotion() {
    return w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  function snowWanted() {
    if (!atLeast("quiet") || reducedMotion()) return false;
    const home = document.body && document.body.classList.contains("home");
    const open = document.body && document.body.classList.contains("nav-open");
    return !!(home || open);
  }
  function ensureCanvas() {
    if (snow.canvas) return snow.canvas;
    const c = document.createElement("canvas");
    c.className = "winter-snow";
    c.setAttribute("aria-hidden", "true");
    document.body.appendChild(c);
    snow.canvas = c;
    snow.ctx = c.getContext("2d");
    return c;
  }
  function resizeSnow() {
    if (!snow.canvas) return;
    const dpr = Math.min(w.devicePixelRatio || 1, 2);
    snow.w = w.innerWidth;
    snow.h = w.innerHeight;
    snow.canvas.width = Math.floor(snow.w * dpr);
    snow.canvas.height = Math.floor(snow.h * dpr);
    snow.canvas.style.width = snow.w + "px";
    snow.canvas.style.height = snow.h + "px";
    snow.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.max(16, Math.round((snow.w * snow.h) / 20000));
    snow.flakes = [];
    for (let i = 0; i < n; i++) {
      snow.flakes.push({
        x: Math.random() * snow.w,
        y: Math.random() * snow.h,
        r: 0.8 + Math.random() * 1.6,
        v: 8 + Math.random() * 14,
        drift: (Math.random() - 0.5) * 12,
        o: 0.38 + Math.random() * 0.4,
      });
    }
  }
  function tickSnow(ts) {
    if (!snowWanted() || document.hidden) {
      snow.raf = 0;
      return;
    }
    if (!snow.last) snow.last = ts;
    const dt = Math.min(0.05, (ts - snow.last) / 1000);
    snow.last = ts;
    const ctx = snow.ctx;
    ctx.clearRect(0, 0, snow.w, snow.h);
    snow.flakes.forEach(function (f) {
      f.y += f.v * dt;
      f.x += f.drift * dt;
      if (f.y > snow.h + 4) { f.y = -4; f.x = Math.random() * snow.w; }
      if (f.x < -4) f.x = snow.w + 4;
      if (f.x > snow.w + 4) f.x = -4;
      ctx.beginPath();
      ctx.fillStyle = "rgba(255,255,255," + f.o + ")";
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.fillStyle = "rgba(70,68,64," + (f.o * 0.25) + ")";
      ctx.arc(f.x + 0.3, f.y + 0.3, f.r * 0.7, 0, Math.PI * 2);
      ctx.fill();
    });
    snow.raf = w.requestAnimationFrame(tickSnow);
  }
  function startSnow() {
    ensureCanvas();
    resizeSnow();
    snow.canvas.hidden = false;
    if (!snow.raf) {
      snow.last = 0;
      snow.raf = w.requestAnimationFrame(tickSnow);
    }
  }
  function stopSnow() {
    if (snow.raf) { w.cancelAnimationFrame(snow.raf); snow.raf = 0; }
    snow.last = 0;
    if (snow.canvas) {
      if (snow.ctx) snow.ctx.clearRect(0, 0, snow.w, snow.h);
      snow.canvas.hidden = true;
    }
  }
  function syncSnow() {
    if (snowWanted()) startSnow();
    else stopSnow();
  }

  function paint() {
    paintLogos();
    paintToggle();
    paintNye();
    paintHomeTile();
    syncSnow();
  }

  document.addEventListener("click", function (e) {
    const btn = e.target.closest("[data-winter-set]");
    if (!btn) return;
    e.preventDefault();
    set(btn.getAttribute("data-winter-set"));
  });

  function onReady() {
    paint();
    if (w.MutationObserver) {
      new MutationObserver(function () { syncSnow(); }).observe(document.body, {
        attributes: true,
        attributeFilter: ["class"],
      });
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        if (snow.raf) { w.cancelAnimationFrame(snow.raf); snow.raf = 0; }
        snow.last = 0;
      } else syncSnow();
    });
    w.addEventListener("resize", function () {
      if (snowWanted()) resizeSnow();
    });
    if (w.matchMedia) {
      const mq = w.matchMedia("(prefers-reduced-motion: reduce)");
      const onMq = function () { syncSnow(); };
      if (mq.addEventListener) mq.addEventListener("change", onMq);
      else if (mq.addListener) mq.addListener(onMq);
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onReady);
  } else {
    onReady();
  }

  w.HlebnoWinter = {
    ENABLED: WINTER_ENABLED,
    KEY: KEY,
    LEVELS: LEVELS,
    LABELS: LABELS,
    DEFAULT: DEFAULT,
    level: level,
    atLeast: atLeast,
    set: set,
    daysToNewYear: daysToNewYear,
    promoActive: promoActive,
    doubleEarn: doubleEarn,
    promoHTML: promoHTML,
    paint: paint,
  };
})(window);
