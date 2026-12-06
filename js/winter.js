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

  const SPRIG_STEM =
    '<g fill="none" stroke="currentColor" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M5 12.2 C22 12.2, 30 7.6, 42 8 C54 8.4, 62 12.6, 79 9.6"/>' +
    '<path d="M14 11.8 L11 6.2 M20 10.8 L17.2 5.2 M26 9.6 L23.4 4.2 M32 8.8 L29.6 3.6 M38 8.2 L35.8 3.2 M44 8.2 L41.8 3.2 M50 8.6 L48 3.8 M56 9.6 L54.2 5 M62 10.8 L60.4 6.2 M68 11.2 L66.8 6.8"/>' +
    '<path d="M16 11.8 L14.5 15 M22 10.6 L20.7 13.8 M28 9.4 L26.8 12.6 M34 8.6 L33 11.6 M40 8.2 L39 11.2 M46 8.4 L45.1 11.4 M52 9 L51.2 12 M58 10 L57.3 13"/>' +
    "</g>";
  const SPRIG_FROST =
    '<g fill="#F7FBFF" stroke="none">' +
    '<circle cx="11" cy="6.1" r="0.7"/><circle cx="17.3" cy="5.05" r="0.85"/><circle cx="23.5" cy="4.05" r="0.65"/>' +
    '<circle cx="29.5" cy="3.45" r="0.8"/><circle cx="35.9" cy="3.05" r="0.7"/><circle cx="41.7" cy="3.1" r="0.85"/>' +
    '<circle cx="48.1" cy="3.7" r="0.6"/><circle cx="54.3" cy="4.9" r="0.75"/><circle cx="60.5" cy="6.1" r="0.6"/>' +
    '<circle cx="66.7" cy="6.7" r="0.55"/><circle cx="42.2" cy="7.7" r="0.55"/><circle cx="78.6" cy="9.4" r="0.6"/>' +
    '<circle cx="14.5" cy="14.8" r="0.45"/><circle cx="33" cy="11.4" r="0.4"/><circle cx="51.2" cy="11.8" r="0.4"/>' +
    "</g>";
  function sprigHTML(frosted) {
    return (
      '<svg class="logo-sprig" viewBox="0 0 84 16" width="62" height="12" aria-hidden="true" focusable="false">' +
      SPRIG_STEM + (frosted ? SPRIG_FROST : "") +
      "</svg>"
    );
  }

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

  function fmt(n) { return (Math.round(n * 10) / 10).toFixed(1); }

  function measureIceInk(fs, tracking) {
    const glyphs = ["Х", "Л", "Е", "Б", "Н", "О"];
    const scale = 2;
    const pad = 36;
    const guessW = fs * 6;
    const guessH = fs * 2;
    const cw = Math.ceil((guessW + pad * 2) * scale);
    const ch = Math.ceil((guessH + pad * 2) * scale);
    const canvas = document.createElement("canvas");
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = "#000";
    ctx.font = "800 " + fs + "px Onest, sans-serif";
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    let x = pad;
    const y = pad + fs;
    for (let i = 0; i < glyphs.length; i++) {
      ctx.fillText(glyphs[i], x, y);
      x += ctx.measureText(glyphs[i]).width + (i < glyphs.length - 1 ? tracking : 0);
    }
    const img = ctx.getImageData(0, 0, cw, ch);
    const data = img.data;
    function ink(px, py) {
      if (px < 0 || py < 0 || px >= cw || py >= ch) return false;
      return data[(py * cw + px) * 4 + 3] > 110;
    }
    let minX = cw, minY = ch, maxX = 0, maxY = 0;
    for (let py = 0; py < ch; py++) {
      for (let px = 0; px < cw; px++) {
        if (!ink(px, py)) continue;
        if (px < minX) minX = px;
        if (py < minY) minY = py;
        if (px > maxX) maxX = px;
        if (py > maxY) maxY = py;
      }
    }
    if (maxX <= minX || maxY <= minY) return null;
    function toSvg(px, py) {
      return [px / scale - pad, py / scale - (pad + fs)];
    }
    const tl = toSvg(minX, minY);
    const br = toSvg(maxX, maxY);
    const tight = { x: tl[0], y: tl[1], width: br[0] - tl[0], height: br[1] - tl[1] };
    const outside = new Uint8Array(cw * ch);
    const q = [];
    function markOut(ox, oy) {
      if (ox < 0 || oy < 0 || ox >= cw || oy >= ch) return;
      const i = oy * cw + ox;
      if (outside[i] || ink(ox, oy)) return;
      outside[i] = 1;
      q.push(ox, oy);
    }
    for (let ox = 0; ox < cw; ox++) { markOut(ox, 0); markOut(ox, ch - 1); }
    for (let oy = 0; oy < ch; oy++) { markOut(0, oy); markOut(cw - 1, oy); }
    for (let qi = 0; qi < q.length; qi += 2) {
      const ox = q[qi], oy = q[qi + 1];
      markOut(ox - 1, oy); markOut(ox + 1, oy);
      markOut(ox, oy - 1); markOut(ox, oy + 1);
    }
    function isOuter(px, py) {
      return (px > 0 && outside[py * cw + (px - 1)]) ||
        (px < cw - 1 && outside[py * cw + (px + 1)]) ||
        (py > 0 && outside[(py - 1) * cw + px]) ||
        (py < ch - 1 && outside[(py + 1) * cw + px]);
    }

        const edges = [];
    for (let py = 1; py < ch - 1; py++) {
      for (let px = 1; px < cw - 1; px++) {
        if (!ink(px, py)) continue;
        let nx = 0, ny = 0, empty = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            if (!ink(px + dx, py + dy)) {
              empty++;
              nx += dx;
              ny += dy;
            }
          }
        }
        if (empty < 1) continue;
        const len = Math.hypot(nx, ny) || 1;
        nx /= len; ny /= len;
        if (!isOuter(px, py)) continue;
        edges.push({ x: px, y: py, nx: nx, ny: ny, top: ny < -0.2 });
      }
    }
    return { tight: tight, edges: edges, toSvg: toSvg };
  }

  function buildFrostFringe(measured) {
    if (!measured || !measured.edges.length) return "";
    const picked = [];
    function take(list, minD, limit) {
      const copy = list.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
      }
      let n = 0;
      for (let i = 0; i < copy.length && n < limit; i++) {
        const e = copy[i];
        let ok = true;
        for (let j = 0; j < picked.length; j++) {
          const p = picked[j];
          if ((p.x - e.x) * (p.x - e.x) + (p.y - e.y) * (p.y - e.y) < minD * minD) { ok = false; break; }
        }
        if (ok) { picked.push(e); n++; }
      }
    }
    take(measured.edges.filter(function (e) { return e.top; }), 2, 200);
    take(measured.edges.filter(function (e) { return !e.top; }), 6, 55);
    const fuzz = [];
    const crystals = [];
    const jewels = [];
    picked.forEach(function (e) {
      const p = measured.toSvg(e.x, e.y);
      /* чуть наружу, чтобы штрих не заходил на тело буквы */
      const x0 = p[0] + e.nx * 1.1;
      const y0 = p[1] + e.ny * 1.1;
      const isTop = e.top;
      const short = isTop ? (3.2 + Math.random() * 2.6) : (2.4 + Math.random() * 1.8);
      const x2 = x0 + e.nx * short;
      const y2 = y0 + e.ny * short;
      fuzz.push("M" + fmt(x0) + " " + fmt(y0) + "L" + fmt(x2) + " " + fmt(y2));
      if (isTop && Math.random() < 0.12) {
        const len = 6 + Math.random() * 3;
        const cx = x0 + e.nx * len;
        const cy = y0 + e.ny * len;
        crystals.push("M" + fmt(x0) + " " + fmt(y0) + "L" + fmt(cx) + " " + fmt(cy));
        if (Math.random() < 0.55) {
          jewels.push('<circle cx="' + fmt(cx) + '" cy="' + fmt(cy) + '" r="0.45"/>');
        }
      }
    });
    if (!fuzz.length && !crystals.length) return "";
    return (
      '<g class="logo-ice-needles" fill="#FFFFFF" stroke-linecap="round" stroke-linejoin="round">' +
      (fuzz.length ? '<path fill="none" stroke="#C5DEF2" stroke-width="1.8" d="' + fuzz.join("") + '"/>' +
        '<path fill="none" stroke="#FFFFFF" stroke-width="1" d="' + fuzz.join("") + '"/>' : "") +
      (crystals.length ? '<path fill="none" stroke="#B7D4EE" stroke-width="2" d="' + crystals.join("") + '"/>' +
        '<path fill="none" stroke="#FFFFFF" stroke-width="1.1" d="' + crystals.join("") + '"/>' : "") +
      (jewels.length ? '<g fill="#FFFFFF" stroke="#C5DEF2" stroke-width="0.4">' + jewels.join("") + "</g>" : "") +
      "</g>"
    );
  }

  function buildIceLogo() {
    const NS = "http://www.w3.org/2000/svg";
    const uid = "ice" + (++iceSeq);
    const fs = 80;
    const tracking = -3.2;
    const measured = measureIceInk(fs, tracking);
    const fringe = buildFrostFringe(measured);
    const tight = (measured && measured.tight && measured.tight.width)
      ? measured.tight
      : { x: 0, y: -58, width: 320, height: 58 };

    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "logo-ice");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.setAttribute("overflow", "visible");

    const padX = 14;
    const padY = 14;
    const vx = tight.x - padX;
    const vy = tight.y - padY;
    const vw = tight.width + padX * 2;
    const vh = tight.height + padY * 2;
    const fx = (tight.x - 18).toFixed(1);
    const fy = (tight.y - 18).toFixed(1);
    const fw = (tight.width + 36).toFixed(1);
    const fh = (tight.height + 36).toFixed(1);
    svg.setAttribute("viewBox", vx.toFixed(1) + " " + vy.toFixed(1) + " " + vw.toFixed(1) + " " + vh.toFixed(1));
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.style.height = (vh / fs).toFixed(3) + "em";
    svg.style.width = (vw / fs).toFixed(3) + "em";

    const tx =
      'x="0" y="0" font-family="Onest, sans-serif" font-weight="800" font-size="' + fs +
      '" letter-spacing="' + tracking + '"';
    const region = 'filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="' + fx + '" y="' + fy + '" width="' + fw + '" height="' + fh + '" color-interpolation-filters="sRGB"';
    const y0 = tight.y.toFixed(1);
    const y1 = (tight.y + tight.height).toFixed(1);
    svg.innerHTML =
      "<defs>" +
      '<linearGradient id="' + uid + 'g" gradientUnits="userSpaceOnUse" x1="0" y1="' + y0 + '" x2="0" y2="' + y1 + '">' +
      '<stop offset="0%" stop-color="#FFFFFF"/>' +
      '<stop offset="16%" stop-color="#E8F4FC"/>' +
      '<stop offset="45%" stop-color="#8EBFDE"/>' +
      '<stop offset="100%" stop-color="#3E86C0"/>' +
      "</linearGradient>" +
      '<linearGradient id="' + uid + 'h" gradientUnits="userSpaceOnUse" x1="0" y1="' + y0 + '" x2="0" y2="' + y1 + '">' +
      '<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95"/>' +
      '<stop offset="12%" stop-color="#FFFFFF" stop-opacity="0.7"/>' +
      '<stop offset="32%" stop-color="#FFFFFF" stop-opacity="0.12"/>' +
      '<stop offset="72%" stop-color="#3E7EB8" stop-opacity="0"/>' +
      '<stop offset="100%" stop-color="#2F6DB0" stop-opacity="0.18"/>' +
      "</linearGradient>" +
      '<clipPath id="' + uid + 'c"><text ' + tx + ">ХЛЕБНО</text></clipPath>" +
      '<filter id="' + uid + 'tex" ' + region + ">" +
      '<feTurbulence type="fractalNoise" baseFrequency="0.07 0.1" numOctaves="3" seed="5" result="coarse"/>' +
      '<feTurbulence type="turbulence" baseFrequency="0.85 1.05" numOctaves="2" seed="9" result="fine"/>' +
      '<feBlend in="coarse" in2="fine" mode="screen" result="n"/>' +
      '<feColorMatrix in="n" type="matrix" values="0 0 0 0 0.96  0 0 0 0 0.98  0 0 0 0 1  1.15 1.15 1.2 0 -1.45" result="frost"/>' +
      "</filter>" +
      '<filter id="' + uid + 'glow" ' + region + ">" +
      '<feGaussianBlur in="SourceAlpha" stdDeviation="1.6" result="b"/>' +
      '<feFlood flood-color="#9CC9E8" flood-opacity="0.4" result="c"/>' +
      '<feComposite in="c" in2="b" operator="in"/>' +
      "</filter>" +
      "</defs>" +
      '<text ' + tx + ' fill="#9CC9E8" filter="url(#' + uid + 'glow)">ХЛЕБНО</text>' +
      '<text ' + tx + ' fill="none" stroke="#2F6DB0" stroke-width="1.8" stroke-opacity="0.38" stroke-linejoin="round">ХЛЕБНО</text>' +
      '<text ' + tx + ' fill="url(#' + uid + 'g)">ХЛЕБНО</text>' +
      '<rect x="' + fx + '" y="' + fy + '" width="' + fw + '" height="' + fh + '" clip-path="url(#' + uid + 'c)" filter="url(#' + uid + 'tex)" opacity="0.95"/>' +
      '<rect x="' + fx + '" y="' + fy + '" width="' + fw + '" height="' + fh + '" clip-path="url(#' + uid + 'c)" fill="url(#' + uid + 'h)"/>' +
      '<text ' + tx + ' fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-opacity="0.7" stroke-linejoin="round" clip-path="url(#' + uid + 'c)">ХЛЕБНО</text>' +
      fringe;
    return svg;
  }

  function paintLogos() {
    document.querySelectorAll(".logo").forEach(function (el) {
      ensureLogoWord(el);
      const inNav = !!(el.closest(".hdr") || el.closest(".drawer"));
      const iceOn = inNav && atLeast("showcase");
      const hadSprig = el.querySelector(".logo-sprig");
      if (atLeast("quiet")) {
        if (hadSprig) hadSprig.remove();
        el.insertAdjacentHTML("afterbegin", sprigHTML(iceOn));
      } else if (hadSprig) {
        hadSprig.remove();
      }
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
  function placeSnowLayer(layer) {
    const drawer = document.getElementById("drawer");
    const open = document.body && document.body.classList.contains("nav-open");
    if (open && drawer) {
      if (layer.parentNode !== drawer) drawer.insertBefore(layer, drawer.firstChild);
    } else if (layer.parentNode !== document.body) {
      document.body.appendChild(layer);
    }
  }
  function ensureLayer() {
    if (snow.layer) {
      placeSnowLayer(snow.layer);
      return snow.layer;
    }
    const el = document.createElement("div");
    el.className = "winter-snow";
    el.setAttribute("aria-hidden", "true");
    document.body.appendChild(el);
    snow.layer = el;
    placeSnowLayer(el);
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
