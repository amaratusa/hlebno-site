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

  let iceSeq = 0;
  let fontsHooked = false;

  function ensureLogoWord(el) {
    if (el.querySelector(".logo-word")) return;
    let text = "";
    [...el.childNodes].forEach(function (n) {
      if (n.nodeType === 3) {
        text += n.textContent;
        el.removeChild(n);
      }
    });
    const word = document.createElement("span");
    word.className = "logo-word";
    word.textContent = text.replace(/\s+/g, "") || "ХЛЕБНО";
    el.appendChild(word);
  }

  function buildIceLogo() {
    const NS = "http://www.w3.org/2000/svg";
    const uid = "ice" + (++iceSeq);
    const fs = 80;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "logo-ice");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.setAttribute("overflow", "visible");

    const measure = document.createElementNS(NS, "text");
    measure.setAttribute("x", "0");
    measure.setAttribute("y", "0");
    measure.setAttribute("font-family", "Onest, sans-serif");
    measure.setAttribute("font-weight", "800");
    measure.setAttribute("font-size", String(fs));
    measure.setAttribute("letter-spacing", "-3.2");
    measure.textContent = "ХЛЕБНО";
    svg.appendChild(measure);
    document.body.appendChild(svg);
    let b;
    try { b = measure.getBBox(); } catch (e) { b = { x: 0, y: -64, width: 340, height: 80 }; }
    if (!b.width || !b.height) b = { x: 0, y: -64, width: 340, height: 80 };
    svg.removeChild(measure);
    document.body.removeChild(svg);

    const padX = Math.max(12, b.width * 0.06);
    const padY = Math.max(14, b.height * 0.24);
    const vx = b.x - padX;
    const vy = b.y - padY;
    const vw = b.width + padX * 2;
    const vh = b.height + padY * 2;
    svg.setAttribute("viewBox", vx.toFixed(1) + " " + vy.toFixed(1) + " " + vw.toFixed(1) + " " + vh.toFixed(1));
    svg.style.height = (vh / b.height).toFixed(3) + "em";
    svg.style.width = "auto";

    const tx =
      'x="0" y="0" font-family="Onest, sans-serif" font-weight="800" font-size="' + fs +
      '" letter-spacing="-3.2"';
    svg.innerHTML =
      "<defs>" +
      '<linearGradient id="' + uid + 'g" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#EAF6FF"/>' +
      '<stop offset="40%" stop-color="#A9D4F2"/>' +
      '<stop offset="100%" stop-color="#5E9FD0"/>' +
      "</linearGradient>" +
      '<clipPath id="' + uid + 'c"><text ' + tx + ">ХЛЕБНО</text></clipPath>" +
      '<filter id="' + uid + 'tex" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="' + vx.toFixed(1) + '" y="' + vy.toFixed(1) + '" width="' + vw.toFixed(1) + '" height="' + vh.toFixed(1) + '" color-interpolation-filters="sRGB">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.55 0.7" numOctaves="2" seed="5" result="coarse"/>' +
      '<feTurbulence type="fractalNoise" baseFrequency="1.6 1.9" numOctaves="3" seed="8" result="fine"/>' +
      '<feBlend in="coarse" in2="fine" mode="multiply" result="n"/>' +
      '<feColorMatrix in="n" type="matrix" values="0 0 0 0 0.88  0 0 0 0 0.95  0 0 0 0 1  0.4 0.4 0.4 0 0.12" result="frost"/>' +
      "</filter>" +
      '<filter id="' + uid + 'rim" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="' + vx.toFixed(1) + '" y="' + vy.toFixed(1) + '" width="' + vw.toFixed(1) + '" height="' + vh.toFixed(1) + '" color-interpolation-filters="sRGB">' +
      '<feMorphology in="SourceAlpha" operator="dilate" radius="2.8" result="wide"/>' +
      '<feComposite in="wide" in2="SourceAlpha" operator="out" result="ring"/>' +
      '<feTurbulence type="fractalNoise" baseFrequency="2.4 2.8" numOctaves="2" seed="11" result="n"/>' +
      '<feComponentTransfer in="n" result="bits"><feFuncA type="discrete" tableValues="0 0 0 0 0 1 1 1"/><feFuncR type="discrete" tableValues="0 0 0 0 0 1 1 1"/><feFuncG type="discrete" tableValues="0 0 0 0 0 1 1 1"/><feFuncB type="discrete" tableValues="0 0 0 0 0 1 1 1"/></feComponentTransfer>' +
      '<feComposite in="bits" in2="ring" operator="in" result="needles"/>' +
      '<feFlood flood-color="#FFFFFF" flood-opacity="0.95" result="white"/>' +
      '<feComposite in="white" in2="needles" operator="in" result="frost"/>' +
      '<feMorphology in="SourceAlpha" operator="dilate" radius="1.1" result="edge"/>' +
      '<feTurbulence type="fractalNoise" baseFrequency="1.6 1.9" numOctaves="2" seed="3" result="n2"/>' +
      '<feDisplacementMap in="edge" in2="n2" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="jagged"/>' +
      '<feFlood flood-color="#F7FBFF" flood-opacity="0.9" result="w2"/>' +
      '<feComposite in="w2" in2="jagged" operator="in" result="rim"/>' +
      '<feComposite in="rim" in2="SourceAlpha" operator="out" result="rimOnly"/>' +
      '<feMerge><feMergeNode in="rimOnly"/><feMergeNode in="frost"/></feMerge>' +
      "</filter>" +
      '<filter id="' + uid + 'glow" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="' + vx.toFixed(1) + '" y="' + vy.toFixed(1) + '" width="' + vw.toFixed(1) + '" height="' + vh.toFixed(1) + '" color-interpolation-filters="sRGB">' +
      '<feGaussianBlur in="SourceAlpha" stdDeviation="1.8" result="b"/>' +
      '<feFlood flood-color="#7FB7E0" flood-opacity="0.45" result="c"/>' +
      '<feComposite in="c" in2="b" operator="in"/>' +
      "</filter>" +
      "</defs>" +
      '<text ' + tx + ' fill="#8EC4E8" filter="url(#' + uid + 'glow)">ХЛЕБНО</text>' +
      '<text ' + tx + ' fill="#2F6DB0" filter="url(#' + uid + 'rim)">ХЛЕБНО</text>' +
      '<text ' + tx + ' fill="none" stroke="#2F6DB0" stroke-width="2.6" stroke-linejoin="round">ХЛЕБНО</text>' +
      '<text ' + tx + ' fill="url(#' + uid + 'g)">ХЛЕБНО</text>' +
      '<rect x="' + vx.toFixed(1) + '" y="' + vy.toFixed(1) + '" width="' + vw.toFixed(1) + '" height="' + vh.toFixed(1) + '" clip-path="url(#' + uid + 'c)" filter="url(#' + uid + 'tex)" opacity="0.85"/>';
    return svg;
  }

  function paintLogos() {
    document.querySelectorAll(".logo").forEach(function (el) {
      ensureLogoWord(el);
      const inNav = !!(el.closest(".hdr") || el.closest(".drawer"));
      const hadSprig = el.querySelector(".logo-sprig");
      if (atLeast("quiet")) {
        if (!hadSprig) el.insertAdjacentHTML("afterbegin", SPRIG);
      } else if (hadSprig) {
        hadSprig.remove();
      }
      const iceOn = inNav && atLeast("showcase");
      const hadIce = el.querySelector(".logo-ice");
      if (iceOn) {
        if (hadIce) hadIce.remove();
        el.appendChild(buildIceLogo());
      } else if (hadIce) {
        hadIce.remove();
      }
      el.classList.toggle("is-ice", iceOn);
    });
    if (!fontsHooked && document.fonts) {
      fontsHooked = true;
      document.fonts.ready.then(function () { paintLogos(); });
    }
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

  /* Настоящие шестилучевые снежинки: свои SVG, не символ ❄.
     Не перехватывают клики, пауза на скрытой вкладке.
     При prefers-reduced-motion остаются статичными. */
  const FLAKE_COLORS = ["#4A86C5", "#6FA3D8", "#2F6DB0"];
  function flakeArms(inner) {
    let g = "";
    for (let i = 0; i < 6; i++) {
      g += '<g transform="rotate(' + (i * 60) + ' 16 16)">' + inner + "</g>";
    }
    return g;
  }
  function flakeSVG(inner) {
    return (
      '<svg viewBox="0 0 32 32" width="100%" height="100%" overflow="visible" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      flakeArms(inner) +
      '<path d="M16 14.15 L17.6 15.05 17.6 16.95 16 17.85 14.4 16.95 14.4 15.05 Z"/>' +
      "</svg>"
    );
  }
  const FLAKE_SHAPES = [
    flakeSVG(
      '<path d="M16 16 V3"/>' +
      '<path d="M16 10.1 L11.3 6.4 M16 10.1 L20.7 6.4"/>' +
      '<path d="M16 6.5 L13.1 3.6 M16 6.5 L18.9 3.6"/>'
    ),
    flakeSVG(
      '<path d="M16 16 V2.8"/>' +
      '<path d="M16 11.2 L11.2 8.2 M16 11.2 L20.8 8.2"/>' +
      '<path d="M16 7.6 L12.4 4.4 M16 7.6 L19.6 4.4"/>' +
      '<path d="M16 4.6 L13.7 2.5 M16 4.6 L18.3 2.5"/>'
    ),
    flakeSVG(
      '<path d="M16 16 V2.8"/>' +
      '<path d="M16 10.4 L11.2 6.6 M11.2 6.6 L9.5 7.3 M11.2 6.6 L10.3 5"/>' +
      '<path d="M16 10.4 L20.8 6.6 M20.8 6.6 L22.5 7.3 M20.8 6.6 L21.7 5"/>' +
      '<path d="M16 6.2 L13.5 3.5 M16 6.2 L18.5 3.5"/>'
    ),
    flakeSVG(
      '<path d="M16 16 V2.6"/>' +
      '<path d="M16 12.2 L13.2 9.6 M16 12.2 L18.8 9.6"/>' +
      '<path d="M16 8.8 L12 5.4 M16 8.8 L20 5.4"/>' +
      '<path d="M16 5.4 L13.6 3.1 M16 5.4 L18.4 3.1"/>'
    ),
  ];

  const snow = { layer: null, flakes: [], raf: 0, last: 0, w: 0, h: 0, seeded: false };

  function reducedMotion() {
    return w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  function snowWanted() {
    if (!atLeast("quiet")) return false;
    const home = document.body && document.body.classList.contains("home");
    const open = document.body && document.body.classList.contains("nav-open");
    return !!(home || open);
  }
  function flakeCount() {
    const mobile = snow.w < 800;
    const quiet = !atLeast("showcase");
    if (mobile) return quiet ? 10 : 13;
    return quiet ? 18 : 22;
  }
  function ensureLayer() {
    if (snow.layer) return snow.layer;
    const el = document.createElement("div");
    el.className = "winter-snow";
    el.setAttribute("aria-hidden", "true");
    document.body.appendChild(el);
    snow.layer = el;
    return el;
  }
  function makeFlake(i) {
    const size = 14 + Math.random() * 18;
    const x = size / 2 + Math.random() * Math.max(1, snow.w - size);
    const y = Math.random() * snow.h;
    const f = {
      x: x,
      y: y,
      s: size,
      v: 16 + Math.random() * 14,
      amp: 10 + Math.random() * 16,
      phase: Math.random() * Math.PI * 2,
      sway: 0.7 + Math.random() * 0.9,
      rot: Math.random() * 360,
      rotV: (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() * 12),
      color: FLAKE_COLORS[i % FLAKE_COLORS.length],
      opacity: 0.62 + Math.random() * 0.26,
      shape: i % FLAKE_SHAPES.length,
      el: null,
    };
    const el = document.createElement("span");
    el.className = "winter-flake";
    el.style.color = f.color;
    el.style.opacity = String(f.opacity);
    el.style.width = f.s + "px";
    el.style.height = f.s + "px";
    el.innerHTML = FLAKE_SHAPES[f.shape];
    f.el = el;
    placeFlake(f);
    return f;
  }
  function placeFlake(f) {
    const sway = Math.sin(f.phase) * f.amp;
    f.el.style.transform =
      "translate(" + (f.x + sway - f.s / 2).toFixed(1) + "px," +
      (f.y - f.s / 2).toFixed(1) + "px) rotate(" + f.rot.toFixed(1) + "deg)";
  }
  function seedFlakes() {
    const layer = ensureLayer();
    layer.innerHTML = "";
    snow.w = w.innerWidth;
    snow.h = w.innerHeight;
    const n = flakeCount();
    snow.flakes = [];
    for (let i = 0; i < n; i++) snow.flakes.push(makeFlake(i));
    snow.flakes.forEach(function (f) { layer.appendChild(f.el); });
    snow.seeded = true;
  }
  function resizeSnow() {
    const prevW = snow.w, prevH = snow.h;
    snow.w = w.innerWidth;
    snow.h = w.innerHeight;
    if (!snow.seeded || snow.flakes.length !== flakeCount()) {
      seedFlakes();
      return;
    }
    snow.flakes.forEach(function (f) {
      if (prevW) f.x = f.x * snow.w / prevW;
      if (prevH) f.y = f.y * snow.h / prevH;
      placeFlake(f);
    });
  }
  function tickSnow(ts) {
    if (!snowWanted() || document.hidden || reducedMotion()) {
      snow.raf = 0;
      snow.last = 0;
      return;
    }
    if (!snow.last) snow.last = ts;
    const dt = Math.min(0.05, (ts - snow.last) / 1000);
    snow.last = ts;
    snow.flakes.forEach(function (f) {
      f.y += f.v * dt;
      f.phase += f.sway * dt;
      f.rot += f.rotV * dt;
      if (f.y - f.s / 2 > snow.h) {
        f.y = -f.s;
        f.x = f.s / 2 + Math.random() * Math.max(1, snow.w - f.s);
      }
      placeFlake(f);
    });
    snow.raf = w.requestAnimationFrame(tickSnow);
  }
  function startSnow() {
    ensureLayer();
    if (!snow.seeded || snow.flakes.length !== flakeCount()) seedFlakes();
    else {
      snow.w = w.innerWidth;
      snow.h = w.innerHeight;
    }
    snow.layer.hidden = false;
    if (reducedMotion()) {
      if (snow.raf) { w.cancelAnimationFrame(snow.raf); snow.raf = 0; }
      snow.last = 0;
      return;
    }
    if (!snow.raf) {
      snow.last = 0;
      snow.raf = w.requestAnimationFrame(tickSnow);
    }
  }
  function stopSnow() {
    if (snow.raf) { w.cancelAnimationFrame(snow.raf); snow.raf = 0; }
    snow.last = 0;
    if (snow.layer) snow.layer.hidden = true;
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
