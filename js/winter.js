/* Тема витрины и зимнее оформление. ?winter=off отключает только сезонный логотип и снег. */
(function (w) {
  const root = document.documentElement;
  const themeKey = "hlebno-site-theme";
  let theme = "dark";
  try {
    if (w.localStorage.getItem(themeKey) === "light") theme = "light";
  } catch (e) { /* The current page can still switch without storage. */ }
  root.dataset.theme = theme;

  function mountThemeToggle() {
    const slot = document.querySelector(".hdr-left");
    if (!slot) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "theme-toggle";
    const glyph = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    glyph.setAttribute("viewBox", "0 0 24 24");
    glyph.setAttribute("width", "20");
    glyph.setAttribute("height", "20");
    glyph.setAttribute("aria-hidden", "true");
    glyph.setAttribute("fill", "none");
    glyph.setAttribute("stroke", "currentColor");
    glyph.setAttribute("stroke-width", "1.6");
    glyph.setAttribute("stroke-linecap", "round");
    const outline = document.createElementNS("http://www.w3.org/2000/svg", "path");
    glyph.appendChild(outline);
    button.appendChild(glyph);
    function paint() {
      const dark = theme === "dark";
      const label = dark ? "Включить светлую тему" : "Включить тёмную тему";
      button.setAttribute("aria-label", label);
      button.title = label;
      outline.setAttribute("d", dark
        ? "M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z"
        : "M20.9 13.2A9 9 0 0 1 10.8 3.1a9 9 0 1 0 10.1 10.1Z");
      root.dataset.theme = theme;
    }
    button.addEventListener("click", function () {
      theme = theme === "dark" ? "light" : "dark";
      try { w.localStorage.setItem(themeKey, theme); } catch (e) { /* optional */ }
      paint();
    });
    w.addEventListener("storage", function (ev) {
      if (ev.key !== themeKey) return;
      theme = ev.newValue === "light" ? "light" : "dark";
      paint();
    });
    paint();
    slot.appendChild(button);
  }

  function snowOff() {
    try {
      return new URLSearchParams(w.location.search).get("winter") === "off";
    } catch (e) {
      return false;
    }
  }
  function reducedMotion() {
    return w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  function snowWanted() {
    return false; /* редизайн, этап 1: снежинки убраны */
    if (snowOff()) return false;
    const home = document.body && document.body.classList.contains("home");
    const open = document.body && document.body.classList.contains("nav-open");
    return !!(home || open);
  }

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

  function flakeCount() {
    return snow.w < 800 ? 13 : 22;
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

  function showIceWordmark() {
    return; /* редизайн, этап 1: ледяной логотип вне палитры, оставляем текстовый */
    if (snowOff()) return;
    const logos = document.querySelectorAll(".hdr-in > .logo, .drawer-top > .logo");
    if (!logos.length) return;
    const image = new Image(720, 146);
    image.alt = "ХЛЕБНО";
    image.className = "winter-wordmark";
    image.onload = function () {
      logos.forEach(function (logo) { logo.replaceChildren(image.cloneNode()); });
    };
    image.src = "img/hlebno-ice.webp";
  }

  function onReady() {
    mountThemeToggle();
    showIceWordmark();
    syncSnow();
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

  w.HlebnoWinter = { off: snowOff, paint: syncSnow };
})(window);
