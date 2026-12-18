/* Жидкое стекло: преломление по краям для Chromium.
   Остальные браузеры (Safari, Firefox) получают матовое стекло из css/site.css, здесь ничего не делаем.
   Карта смещения строится под размер каждого элемента, края искажают фон под собой как линза. */
(function (w, d) {
  "use strict";
  var ua = w.navigator.userAgent || "";
  var chromium = (!!w.chrome || /Chrom(e|ium)\//.test(ua)) && !/CriOS|FxiOS|EdgiOS/.test(ua);
  if (!chromium) return;
  if (!(w.CSS && w.CSS.supports && w.CSS.supports("backdrop-filter", "blur(1px)"))) return;
  if (w.matchMedia && w.matchMedia("(prefers-reduced-transparency: reduce)").matches) return;
  if (!w.ResizeObserver) return;

  var NS = "http://www.w3.org/2000/svg";
  var SELECTOR = ".sheet,.cab-sheet"; /* нижние вкладки теперь рисует millkivey/liquid-glass */
  var SCALE = 26;
  var seq = 0;
  var holder = null;

  function mapUri(width, height, bezel, horizontal) {
    var edge = horizontal ? bezel / width : bezel / height;
    var a = horizontal ? "x1='0' y1='0' x2='1' y2='0'" : "x1='0' y1='0' x2='0' y2='1'";
    var hi = horizontal ? "rgb(255,128,128)" : "rgb(128,255,128)";
    var lo = horizontal ? "rgb(0,128,128)" : "rgb(128,0,128)";
    var mid = "rgb(128,128,128)";
    var svg =
      "<svg xmlns='" + NS + "' width='" + width + "' height='" + height + "'>" +
      "<defs><linearGradient id='g' " + a + ">" +
      "<stop offset='0' stop-color='" + hi + "'/>" +
      "<stop offset='" + edge.toFixed(4) + "' stop-color='" + mid + "'/>" +
      "<stop offset='" + (1 - edge).toFixed(4) + "' stop-color='" + mid + "'/>" +
      "<stop offset='1' stop-color='" + lo + "'/>" +
      "</linearGradient></defs><rect width='100%' height='100%' fill='url(#g)'/></svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function ensureHolder() {
    if (holder) return holder;
    holder = d.createElementNS(NS, "svg");
    holder.setAttribute("width", "0");
    holder.setAttribute("height", "0");
    holder.setAttribute("aria-hidden", "true");
    holder.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";
    d.body.appendChild(holder);
    return holder;
  }

  function img(href, width, height, result) {
    var el = d.createElementNS(NS, "feImage");
    el.setAttribute("href", href);
    el.setAttribute("x", "0");
    el.setAttribute("y", "0");
    el.setAttribute("width", String(width));
    el.setAttribute("height", String(height));
    el.setAttribute("preserveAspectRatio", "none");
    el.setAttribute("result", result);
    return el;
  }
  function disp(input, map, result) {
    var el = d.createElementNS(NS, "feDisplacementMap");
    el.setAttribute("in", input);
    el.setAttribute("in2", map);
    el.setAttribute("scale", String(SCALE));
    el.setAttribute("xChannelSelector", "R");
    el.setAttribute("yChannelSelector", "G");
    el.setAttribute("result", result);
    return el;
  }

  function build(el) {
    var width = Math.round(el.offsetWidth);
    var height = Math.round(el.offsetHeight);
    if (width < 40 || height < 40) return;
    var id = el.getAttribute("data-glass-id");
    if (!id) {
      id = "glass-" + ++seq;
      el.setAttribute("data-glass-id", id);
    }
    var old = d.getElementById(id);
    if (old) old.remove();
    var bezel = Math.max(8, Math.min(18, Math.floor(Math.min(width, height) / 3)));
    var f = d.createElementNS(NS, "filter");
    f.setAttribute("id", id);
    f.setAttribute("x", "0");
    f.setAttribute("y", "0");
    f.setAttribute("width", String(width));
    f.setAttribute("height", String(height));
    f.setAttribute("filterUnits", "userSpaceOnUse");
    f.setAttribute("color-interpolation-filters", "sRGB");
    f.appendChild(img(mapUri(width, height, bezel, true), width, height, "mx"));
    f.appendChild(disp("SourceGraphic", "mx", "d1"));
    f.appendChild(img(mapUri(width, height, bezel, false), width, height, "my"));
    f.appendChild(disp("d1", "my", "d2"));
    ensureHolder().appendChild(f);
    el.style.setProperty("-webkit-backdrop-filter", "url(#" + id + ") blur(var(--glass-blur)) saturate(var(--glass-sat))");
    el.style.setProperty("backdrop-filter", "url(#" + id + ") blur(var(--glass-blur)) saturate(var(--glass-sat))");
    d.documentElement.classList.add("glass-refract");
  }

  var ro = new w.ResizeObserver(function (entries) {
    entries.forEach(function (e) { build(e.target); });
  });
  var seen = new w.WeakSet();
  function scan() {
    var list = d.querySelectorAll(SELECTOR);
    for (var i = 0; i < list.length; i++) {
      if (seen.has(list[i])) continue;
      seen.add(list[i]);
      ro.observe(list[i]);
    }
  }
  function start() {
    scan();
    new w.MutationObserver(scan).observe(d.body, { childList: true });
  }
  if (d.body) start();
  else d.addEventListener("DOMContentLoaded", start);
})(window, document);
