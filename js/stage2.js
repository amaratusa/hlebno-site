/* Редизайн, этап 2: шторка адреса, экран поиска, раздел «Уже готово», быстрый просмотр товара шторкой. */
(function (w) {
  const H = w.HLEBNO;
  const C = w.HlebnoCart;
  if (!H || !C) return;

  const ADDR_KEY = "hlebno-addr"; /* синхронизируем в localStorage и sessionStorage */
  const ADDRS_KEY = "hlebno-addrs-v1"; /* localStorage: сохранённые адреса с координатами */
  const HIDDEN_ADDRS_KEY = "hlebno-addrs-hidden-v1"; /* localStorage: удалённые пользователем адреса */
  const HIST_KEY = "hlebno-search-hist-v1";
  const MOCK_HIST = ["Хлеб", "Круассан", "Фокачча", "Сыр"];

  const ICO = {
    pin: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    heart: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2Z"/></svg>',
    star: '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="m12 2.6 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9Z"/></svg>',
    chev: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>',
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function norm(s) {
    return String(s || "").toLowerCase().replace(/ё/g, "е").trim();
  }
  function lsGet(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function lsSet(key, val) {
    try { localStorage.setItem(key, val); } catch (e) { /* без хранилища живёт до перезагрузки */ }
  }
  function available(t) {
    return C.isPrimorsky ? C.isPrimorsky(t) : /приморск/.test(norm(t));
  }
  function isDemoAddr(t) {
    return /примерная/i.test(String(t || ""));
  }
  function isValidCoordPair(lat, lon) {
    if (lat == null || lon == null || lat === "" || lon === "") return false;
    const la = Number(lat);
    const lo = Number(lon);
    if (!Number.isFinite(la) || !Number.isFinite(lo)) return false;
    if (Math.abs(la) > 90 || Math.abs(lo) > 180) return false;
    if (la === 0 && lo === 0) return false;
    return true;
  }
  function shortAddr(t) {
    return String(t || "").replace(/,?\s*Приморский район\s*$/i, "");
  }
  function curAddr() {
    const meta = readAddrMeta();
    if (meta && typeof meta.fullAddress === "string") {
      const a = meta.fullAddress.trim();
      const lonVal = meta.lon != null ? meta.lon : meta.lng;
      if (a.length >= 4 && !isDemoAddr(a) && isValidCoordPair(meta.lat, lonVal)) return a;
    }
    return "";
  }
  function setAddr(t) {
    const val = String(t || "").trim();
    try {
      if (val && !isDemoAddr(val)) {
        sessionStorage.setItem(ADDR_KEY, val);
        localStorage.setItem(ADDR_KEY, val);
      } else {
        sessionStorage.removeItem(ADDR_KEY);
        localStorage.removeItem(ADDR_KEY);
      }
    } catch (e) { /* ignore */ }
    paintAddr();
    w.dispatchEvent(new CustomEvent("hlebno:addr", { detail: val }));
  }
  function paintAddr() {
    const a = curAddr();
    document.querySelectorAll(".v-addr-a span:not(.v-addr-m)").forEach(function (el) { el.textContent = a ? shortAddr(a) : "Укажите адрес"; });
    document.querySelectorAll("[data-addr-text]").forEach(function (el) {
      if (el.closest("[data-checkout]")) return;
      el.textContent = a || "Укажите адрес";
    });
  }
  function hiddenAddrs() {
    try {
      const v = JSON.parse(lsGet(HIDDEN_ADDRS_KEY) || "[]");
      if (Array.isArray(v)) return v.map(norm).filter(Boolean);
    } catch (e) { /* пусто */ }
    return [];
  }
  function setHiddenAddrs(arr) {
    lsSet(HIDDEN_ADDRS_KEY, JSON.stringify(arr));
  }
  function normalizeSavedAddr(item) {
    if (typeof item === "string") {
      const t = item.trim();
      if (!t || isDemoAddr(t)) return null;
      return { t: t, baseAddress: t, details: "", apt: "", entrance: "", floor: "", intercom: "", lat: null, lon: null, zoneMatch: null, note: "Уточните адрес из подсказок или на карте", verified: false };
    }
    if (!item || typeof item !== "object") return null;
    const t = String(item.t || item.fullAddress || "").trim();
    if (!t || isDemoAddr(t)) return null;
    const lonVal = item.lon != null ? item.lon : item.lng;
    const verified = isValidCoordPair(item.lat, lonVal);
    return {
      t: t,
      baseAddress: String(item.baseAddress || t).trim(),
      details: String(item.details || ""),
      apt: String(item.apt || ""),
      entrance: String(item.entrance || ""),
      floor: String(item.floor || ""),
      intercom: String(item.intercom || ""),
      lat: verified ? Number(item.lat) : null,
      lon: verified ? Number(lonVal) : null,
      zoneMatch: item.zoneMatch || null,
      note: verified ? (item.note || "Сохранённый адрес") : "Уточните адрес из подсказок или на карте",
      verified: verified,
    };
  }
  function addrList() {
    const hidden = hiddenAddrs();
    const list = [];
    try {
      const v = JSON.parse(lsGet(ADDRS_KEY) || "[]");
      if (Array.isArray(v)) {
        v.forEach(function (raw) {
          const item = normalizeSavedAddr(raw);
          if (!item) return;
          if (hidden.indexOf(norm(item.t)) >= 0) return;
          if (!list.some(function (x) { return norm(x.t) === norm(item.t); })) list.push(item);
        });
      }
    } catch (e) { /* пусто */ }
    const meta = readAddrMeta();
    if (meta && meta.fullAddress) {
      const curItem = normalizeSavedAddr(Object.assign({ note: "Текущий адрес" }, meta));
      if (curItem && curItem.verified && hidden.indexOf(norm(curItem.t)) < 0 && !list.some(function (x) { return norm(x.t) === norm(curItem.t); })) {
        list.unshift(curItem);
      }
    }
    return list;
  }
  function addAddr(entry) {
    const item = normalizeSavedAddr(entry);
    if (!item || !item.verified) return;
    const key = norm(item.t);
    const hidden = hiddenAddrs().filter(function (x) { return x !== key; });
    setHiddenAddrs(hidden);
    let extra = [];
    try {
      const v = JSON.parse(lsGet(ADDRS_KEY) || "[]");
      if (Array.isArray(v)) extra = v.map(normalizeSavedAddr).filter(Boolean);
    } catch (e) { /* пусто */ }
    const idx = extra.findIndex(function (x) { return norm(x.t) === key; });
    if (idx >= 0) extra[idx] = item;
    else extra.unshift(item);
    lsSet(ADDRS_KEY, JSON.stringify(extra));
  }
  function removeAddr(t) {
    const key = norm(t);
    if (!key) return;
    let extra = [];
    try {
      const v = JSON.parse(lsGet(ADDRS_KEY) || "[]");
      if (Array.isArray(v)) {
        extra = v.map(normalizeSavedAddr).filter(function (x) { return x && norm(x.t) !== key; });
      }
    } catch (e) { /* пусто */ }
    lsSet(ADDRS_KEY, JSON.stringify(extra));
    const meta = readAddrMeta();
    const wasMeta = !!(meta && norm(meta.fullAddress || meta.baseAddress) === key);
    let curSs = "";
    try { curSs = (sessionStorage.getItem(ADDR_KEY) || localStorage.getItem(ADDR_KEY) || "").trim(); } catch (e) { /* ignore */ }
    const wasCurrent = norm(curSs || curAddr()) === key;
    if (wasCurrent || wasMeta) {
      const rest = addrList().filter(function (x) { return x.verified; });
      if (rest.length) {
        saveAddrMeta({
          fullAddress: rest[0].t,
          baseAddress: rest[0].baseAddress,
          details: rest[0].details,
          apt: rest[0].apt,
          entrance: rest[0].entrance,
          floor: rest[0].floor,
          intercom: rest[0].intercom,
          lat: rest[0].lat,
          lon: rest[0].lon,
          zoneMatch: rest[0].zoneMatch,
          picked: true,
        });
        setAddr(rest[0].t);
      } else {
        saveAddrMeta(null);
        setAddr("");
      }
    }
  }

  /* ——— Блокировка прокрутки фона (общая для шторок и поиска) ——— */
  const locks = {};
  let lockY = 0;
  let mobY = 0;
  function lock(name) {
    if (locks[name]) return;
    const any = Object.keys(locks).length > 0;
    locks[name] = true;
    if (any) return;
    lockY = w.scrollY || w.pageYOffset || 0;
    const ms = document.querySelector(".mob-scroll");
    mobY = ms ? ms.scrollTop : 0;
    document.body.classList.add("s2-lock");
    document.body.style.top = "-" + lockY + "px";
    pinHeader(lockY);
  }
  /* Липкая шапка уезжает вверх вместе с зафиксированным body — возвращаем её на место. */
  function pinHeader(y) {
    const hdr = document.querySelector(".hdr");
    if (!hdr) return;
    hdr.style.transform = y > 0 ? "translateY(" + y + "px)" : "";
  }
  function unlock(name) {
    if (!locks[name]) return;
    delete locks[name];
    if (Object.keys(locks).length) return;
    if (document.body.classList.contains("sheet-open")) return; /* шторка корзины сама вернёт прокрутку */
    document.body.classList.remove("s2-lock");
    document.body.style.top = "";
    pinHeader(0);
    w.scrollTo(0, lockY);
    const ms = document.querySelector(".mob-scroll");
    if (ms) ms.scrollTop = mobY;
  }

  /* ——— Общая шторка снизу со свайпом ——— */
  const reduced = w.matchMedia("(prefers-reduced-motion: reduce)");
  function makeSheet(cls, labelId, inner) {
    const root = document.createElement("div");
    root.className = "s2-root " + cls;
    root.hidden = true;
    root.innerHTML =
      '<div class="s2-backdrop" data-s2-dismiss></div>' +
      '<div class="s2-sheet" role="dialog" aria-modal="true" aria-labelledby="' + labelId + '" tabindex="-1">' + inner + "</div>";
    document.body.appendChild(root);
    const sheet = root.querySelector(".s2-sheet");
    const api = { root: root, sheet: sheet, open: false, prev: null, onClose: null };
    let dragging = false, startY = 0, startT = 0, dy = 0, lockName = cls;

    function setOff(y) {
      sheet.style.transform = "translate(-50%, " + Math.max(0, y) + "px)";
      root.querySelector(".s2-backdrop").style.opacity = String(Math.max(0, 1 - y / 420));
    }
    function clearOff() {
      sheet.style.transform = "";
      root.querySelector(".s2-backdrop").style.opacity = "";
    }
    function finish() {
      api.open = false;
      root.hidden = true;
      root.classList.remove("is-open", "is-closing", "is-dragging");
      clearOff();
      unlock(lockName);
      if (api.prev && api.prev.focus) { try { api.prev.focus({ preventScroll: true }); } catch (e) { /* ok */ } }
      if (api.onClose) api.onClose();
    }
    api.close = function () {
      if (!api.open) return;
      api.open = false;
      dragging = false;
      root.classList.remove("is-dragging");
      clearOff();
      if (reduced.matches) { finish(); return; }
      root.classList.remove("is-open");
      root.classList.add("is-closing");
      let done = false;
      function end() {
        if (done) return;
        done = true;
        sheet.removeEventListener("transitionend", end);
        finish();
      }
      sheet.addEventListener("transitionend", end);
      setTimeout(end, 520);
    };
    api.show = function () {
      api.prev = document.activeElement;
      root.hidden = false;
      lock(lockName);
      api.open = true;
      root.classList.remove("is-open", "is-closing");
      clearOff();
      void sheet.offsetWidth;
      requestAnimationFrame(function () {
        root.classList.add("is-open");
      });
    };
    root.addEventListener("click", function (e) {
      if (e.target.closest("[data-s2-dismiss]")) {
        e.preventDefault();
        api.close();
      }
    });
    root.querySelectorAll("[data-s2-drag]").forEach(function (el) {
      el.addEventListener("pointerdown", function (e) {
        if (e.button != null && e.button !== 0) return;
        if (e.target.closest("button, a, input")) return;
        dragging = true;
        startY = e.clientY;
        startT = Date.now();
        dy = 0;
        root.classList.add("is-dragging");
        try { el.setPointerCapture(e.pointerId); } catch (x) { /* ok */ }
      });
      el.addEventListener("pointermove", function (e) {
        if (!dragging) return;
        dy = Math.max(0, e.clientY - startY);
        setOff(dy);
      });
      function endDrag(e) {
        if (!dragging) return;
        dragging = false;
        root.classList.remove("is-dragging");
        const v = dy / Math.max(1, Date.now() - startT);
        const tall = sheet.getBoundingClientRect().height || 400;
        if (dy > Math.min(120, tall * 0.2) || (v > 0.6 && dy > 24)) api.close();
        else clearOff();
      }
      el.addEventListener("pointerup", endDrag);
      el.addEventListener("pointercancel", endDrag);
    });
    /* Свайп вниз по содержимому, когда оно прокручено к началу (touch). */
    let tStart = null, tDy = 0, tScroll = null;
    sheet.addEventListener("touchstart", function (e) {
      const sc = e.target.closest("[data-s2-scroll]");
      tScroll = sc;
      tStart = sc && sc.scrollTop <= 0 && !e.target.closest("[data-s2-drag]") && !e.target.closest(".s2-map-wrap") ? e.touches[0].clientY : null;
      tDy = 0;
    }, { passive: true });
    sheet.addEventListener("touchmove", function (e) {
      if (tStart == null) return;
      tDy = e.touches[0].clientY - tStart;
      if (tDy > 0 && tScroll && tScroll.scrollTop <= 0) {
        root.classList.add("is-dragging");
        setOff(tDy);
        if (e.cancelable) e.preventDefault();
      }
    }, { passive: false });
    sheet.addEventListener("touchend", function () {
      if (tStart == null) return;
      tStart = null;
      root.classList.remove("is-dragging");
      if (tDy > 90) api.close();
      else clearOff();
    });
    return api;
  }

  /* ——— 1. Шторка адреса (DaData подсказки + карта OSM / MapTiler) ——— */
  const ADDR_META_KEY = "hlebno-addr-meta";
  let addrSheet = null;
  let addrConfig = null;
  let leafletLoadPromise = null;
  let mapInst = null;
  let mapTileLayer = null;
  let mapZonesGroup = null;
  let suggestTimer = null;
  let suggestAbort = null;
  let geolocateAbort = null;
  let addrState = {
    mode: "input",
    baseAddress: "",
    details: "",
    apt: "",
    entrance: "",
    floor: "",
    intercom: "",
    lat: null,
    lon: null,
    zoneMatch: null,
    suggestions: [],
    dadataConfigured: null,
    loadingSuggest: false,
    loadingGeo: false,
    locMessage: "",
  };

  function readAddrMeta() {
    try {
      const raw = localStorage.getItem(ADDR_META_KEY) || sessionStorage.getItem(ADDR_META_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || isDemoAddr(parsed.fullAddress) || isDemoAddr(parsed.baseAddress)) return null;
      if (!localStorage.getItem(ADDR_META_KEY)) localStorage.setItem(ADDR_META_KEY, raw);
      return parsed;
    } catch (e) {
      return null;
    }
  }
  function saveAddrMeta(meta) {
    try {
      if (meta) {
        const str = JSON.stringify(meta);
        localStorage.setItem(ADDR_META_KEY, str);
        sessionStorage.setItem(ADDR_META_KEY, str);
      } else {
        localStorage.removeItem(ADDR_META_KEY);
        sessionStorage.removeItem(ADDR_META_KEY);
      }
    } catch (e) { /* ignore */ }
  }
  function composeDetailsFields(st) {
    const parts = [];
    const apt = String((st && st.apt) || "").trim();
    const entrance = String((st && st.entrance) || "").trim();
    const floor = String((st && st.floor) || "").trim();
    const intercom = String((st && st.intercom) || "").trim();
    if (apt) parts.push("кв. " + apt);
    if (entrance) parts.push("под. " + entrance);
    if (floor) parts.push("эт. " + floor);
    if (intercom) parts.push("домофон " + intercom);
    return parts.join(", ");
  }
  function parseDetailsFields(detailsStr, meta) {
    const out = {
      apt: meta && typeof meta.apt === "string" ? meta.apt.trim() : "",
      entrance: meta && typeof meta.entrance === "string" ? meta.entrance.trim() : "",
      floor: meta && typeof meta.floor === "string" ? meta.floor.trim() : "",
      intercom: meta && typeof meta.intercom === "string" ? meta.intercom.trim() : "",
    };
    if (out.apt || out.entrance || out.floor || out.intercom) return out;
    const raw = String(detailsStr || "").trim();
    if (!raw) return out;
    raw.split(",").forEach(function (chunk) {
      const s = chunk.trim();
      if (!s) return;
      let m;
      if ((m = s.match(/^(?:кв.?|квартира|офис|оф.?)s*(.+)$/i))) { out.apt = m[1].trim(); return; }
      if ((m = s.match(/^(?:под.?|подъезд|под-д)s*(.+)$/i))) { out.entrance = m[1].trim(); return; }
      if ((m = s.match(/^(?:эт.?|этаж)s*(.+)$/i))) { out.floor = m[1].trim(); return; }
      if ((m = s.match(/^(?:домофон|дом.?|код)s*(.+)$/i))) { out.intercom = m[1].trim(); return; }
      if (!out.apt) out.apt = s;
    });
    return out;
  }
  function renderDetailsGridHtml(scope) {
    return (
      '<div class="s2-addr-grid4" data-addr-grid4="' + scope + '">' +
        '<label class="s2-addr-cell">' +
          '<span class="s2-addr-cell-lbl">Кв./офис</span>' +
          '<input type="text" class="s2-addr-cell-in" data-det-scope="' + scope + '" data-det-field="apt" placeholder="12" autocomplete="off">' +
        '</label>' +
        '<label class="s2-addr-cell">' +
          '<span class="s2-addr-cell-lbl">Подъезд</span>' +
          '<input type="text" inputmode="numeric" class="s2-addr-cell-in" data-det-scope="' + scope + '" data-det-field="entrance" placeholder="1" autocomplete="off">' +
        '</label>' +
        '<label class="s2-addr-cell">' +
          '<span class="s2-addr-cell-lbl">Этаж</span>' +
          '<input type="text" inputmode="numeric" class="s2-addr-cell-in" data-det-scope="' + scope + '" data-det-field="floor" placeholder="3" autocomplete="off">' +
        '</label>' +
        '<label class="s2-addr-cell">' +
          '<span class="s2-addr-cell-lbl">Домофон</span>' +
          '<input type="text" class="s2-addr-cell-in" data-det-scope="' + scope + '" data-det-field="intercom" placeholder="42#" autocomplete="off">' +
        '</label>' +
      '</div>'
    );
  }
  function syncDetailsInputsFromState() {
    if (!addrSheet) return;
    ["apt", "entrance", "floor", "intercom"].forEach(function (field) {
      addrSheet.root.querySelectorAll('[data-det-field="' + field + '"]').forEach(function (el) {
        if (el.value !== (addrState[field] || "")) el.value = addrState[field] || "";
      });
    });
  }
  function composeFullAddress(base, details) {
    const b = String(base || "").trim();
    const d = String(details || "").trim();
    if (!b) return "";
    if (!d) return b;
    if (norm(b).indexOf(norm(d)) >= 0) return b;
    return b + ", " + d;
  }
  function fmtRub(kop) {
    return Math.round(Number(kop || 0) / 100).toLocaleString("ru-RU") + " ₽";
  }
  function zoneChipHtml(zm) {
    if (!zm || !zm.checked) return "";
    if (zm.inZone) {
      const z = zm.zone;
      const extra = z && z.freeFromKop ? " · 0 ₽ от " + fmtRub(z.freeFromKop) : z && z.priceKop ? " · " + fmtRub(z.priceKop) : "";
      return '<span class="s2-suggest-chip is-ok">В зоне доставки' + esc(extra) + "</span>";
    }
    return '<span class="s2-suggest-chip is-out">Вне зоны доставки</span>';
  }

  function ensureLeaflet() {
    if (w.L && typeof w.L.map === "function") return Promise.resolve(w.L);
    if (leafletLoadPromise) return leafletLoadPromise;
    leafletLoadPromise = new Promise(function (resolve, reject) {
      if (!document.querySelector('link[data-hlebno-leaflet]')) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "js/vendor/leaflet.css";
        link.setAttribute("data-hlebno-leaflet", "1");
        document.head.appendChild(link);
      }
      const script = document.createElement("script");
      script.src = "js/vendor/leaflet.js";
      script.async = true;
      script.onload = function () {
        if (w.L && typeof w.L.map === "function") resolve(w.L);
        else reject(new Error("Leaflet не загрузился"));
      };
      script.onerror = function () {
        leafletLoadPromise = null;
        reject(new Error("Не удалось загрузить карту"));
      };
      document.head.appendChild(script);
    });
    return leafletLoadPromise;
  }

  function loadAddrConfig() {
    if (addrConfig) return Promise.resolve(addrConfig);
    if (!w.HlebnoOS || typeof w.HlebnoOS.getAddressConfig !== "function") {
      addrConfig = {
        dadataConfigured: false,
        city: "Санкт-Петербург",
        center: [60.006, 30.254],
        hasGeometryZones: false,
        zones: [],
        map: {
          provider: "osm",
          tileUrl: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          maxZoom: 19,
        },
      };
      return Promise.resolve(addrConfig);
    }
    return w.HlebnoOS.getAddressConfig().then(function (cfg) {
      if (cfg && cfg.map && cfg.center) {
        addrConfig = cfg;
        addrState.dadataConfigured = Boolean(cfg.dadataConfigured);
      }
      return addrConfig;
    });
  }

  const SWIPE_OPEN_X = 88;
  let openSwipeItem = null;
  let suppressPickUntil = 0;

  function closeOpenSwipe(exceptItem) {
    if (!openSwipeItem || openSwipeItem === exceptItem) return;
    const fg = openSwipeItem.querySelector("[data-addr-fg]");
    openSwipeItem.classList.remove("is-swiped", "is-dragging");
    if (fg) fg.style.transform = "";
    openSwipeItem = null;
  }
  function openSwipeRow(item) {
    if (!item) return;
    closeOpenSwipe(item);
    const fg = item.querySelector("[data-addr-fg]");
    item.classList.remove("is-dragging");
    item.classList.add("is-swiped");
    if (fg) fg.style.transform = "translate3d(-" + SWIPE_OPEN_X + "px, 0, 0)";
    openSwipeItem = item;
  }
  function deleteAddrWithAnim(idx, itemEl) {
    if (!addrSheet || !addrSheet.list) return;
    const a = addrSheet.list[idx];
    if (!a) return;
    openSwipeItem = null;
    if (itemEl) {
      itemEl.style.maxHeight = itemEl.offsetHeight + "px";
      void itemEl.offsetHeight;
      itemEl.classList.add("is-removing");
      setTimeout(function () {
        removeAddr(a.t);
        renderAddr();
      }, 210);
    } else {
      removeAddr(a.t);
      renderAddr();
    }
  }
  function bindAddrListSwipe(ul) {
    if (!ul || ul.__swipeBound) return;
    ul.__swipeBound = true;
    let drag = null;

    function onStart(e) {
      if (e.button != null && e.button !== 0) return;
      if (e.target.closest("[data-addr-delete]")) return;
      const fg = e.target.closest("[data-addr-fg]");
      if (!fg) return;
      const item = fg.closest("[data-addr-item]");
      if (!item || item.classList.contains("is-removing")) return;
      if (openSwipeItem && openSwipeItem !== item) closeOpenSwipe(item);
      const pt = e.touches ? e.touches[0] : e;
      drag = {
        item: item,
        fg: fg,
        idx: Number(item.getAttribute("data-addr-item")),
        startX: pt.clientX,
        startY: pt.clientY,
        baseX: item.classList.contains("is-swiped") ? -SWIPE_OPEN_X : 0,
        curX: item.classList.contains("is-swiped") ? -SWIPE_OPEN_X : 0,
        width: item.offsetWidth || 320,
        axis: null,
        pointerId: e.pointerId != null ? e.pointerId : null,
      };
    }

    function onMove(e) {
      if (!drag) return;
      const pt = e.touches ? e.touches[0] : e;
      const dx = pt.clientX - drag.startX;
      const dy = pt.clientY - drag.startY;
      if (!drag.axis) {
        if (Math.abs(dy) > 8 && Math.abs(dy) >= Math.abs(dx)) {
          drag.axis = "y";
          drag = null;
          return;
        }
        if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
          drag.axis = "x";
          drag.item.classList.add("is-dragging");
        } else {
          return;
        }
      }
      if (drag.axis === "x") {
        if (e.cancelable) e.preventDefault();
        const nextX = Math.min(0, Math.max(-drag.width, drag.baseX + dx));
        drag.curX = nextX;
        drag.fg.style.transform = "translate3d(" + nextX + "px, 0, 0)";
      }
    }

    function onEnd() {
      if (!drag) return;
      const d = drag;
      drag = null;
      d.item.classList.remove("is-dragging");
      if (d.axis !== "x") return;
      suppressPickUntil = Date.now() + 280;
      const revealed = -d.curX;
      if (revealed > d.width * 0.55) {
        d.fg.style.transform = "translate3d(-100%, 0, 0)";
        deleteAddrWithAnim(d.idx, d.item);
      } else if (revealed >= 44) {
        openSwipeRow(d.item);
      } else {
        d.item.classList.remove("is-swiped");
        d.fg.style.transform = "";
        if (openSwipeItem === d.item) openSwipeItem = null;
      }
    }

    if (typeof window.PointerEvent === "function") {
      ul.addEventListener("pointerdown", onStart);
      window.addEventListener("pointermove", onMove, { passive: false });
      window.addEventListener("pointerup", onEnd);
      window.addEventListener("pointercancel", onEnd);
    } else {
      ul.addEventListener("touchstart", onStart, { passive: true });
      ul.addEventListener("touchmove", onMove, { passive: false });
      ul.addEventListener("touchend", onEnd);
      ul.addEventListener("touchcancel", onEnd);
    }
  }

  function renderAddr() {
    if (!addrSheet) return;
    openSwipeItem = null;
    const cur = norm(curAddr());
    const list = addrList();
    const ul = addrSheet.root.querySelector("[data-addr-list]");
    if (!ul) return;
    if (!list.length) {
      ul.innerHTML = '<li class="s2-addr-empty">Сохранённых адресов пока нет</li>';
      addrSheet.list = [];
      return;
    }
    ul.innerHTML = list.map(function (a, i) {
      const ok = Boolean(a.verified);
      const on = ok && norm(a.t) === cur;
      return (
        '<li class="s2-addr-item" data-addr-item="' + i + '">' +
          '<div class="s2-addr-swipe">' +
            '<button type="button" class="s2-addr-del-bg" data-addr-delete="' + i + '" aria-label="Удалить адрес ' + esc(a.t) + '">' +
              ICO.trash + '<span>Удалить</span>' +
            '</button>' +
            '<div class="s2-addr-fg" data-addr-fg>' +
              '<button type="button" class="s2-addr' + (on ? " is-on" : "") + (ok ? "" : " is-off") + '" role="radio" aria-checked="' + (on ? "true" : "false") + '" data-addr-pick="' + i + '">' +
              '<span class="s2-radio" aria-hidden="true"></span><span class="s2-addr-txt"><b>' + esc(a.t) + "</b>" +
              "<small>" + esc(a.note) + "</small></span></button>" +
              '<button type="button" class="s2-addr-del-hover" data-addr-delete="' + i + '" aria-label="Удалить адрес" title="Удалить адрес">' + ICO.trash + "</button>" +
            "</div>" +
          "</div>" +
        "</li>"
      );
    }).join("");
    addrSheet.list = list;
    bindAddrListSwipe(ul);
  }

  function renderSuggestBox() {
    if (!addrSheet) return;
    const box = addrSheet.root.querySelector("[data-suggest-box]");
    const hint = addrSheet.root.querySelector("[data-dadata-hint]");
    if (!box || !hint) return;

    if (addrState.dadataConfigured === false) {
      hint.hidden = false;
      box.hidden = true;
      box.innerHTML = "";
      return;
    }
    hint.hidden = true;

    if (addrState.loadingSuggest) {
      box.hidden = false;
      box.innerHTML = '<div class="s2-suggest-state">Ищем адрес…</div>';
      return;
    }
    if (!addrState.suggestions.length) {
      box.hidden = true;
      box.innerHTML = "";
      return;
    }
    box.hidden = false;
    box.innerHTML =
      '<ul class="s2-suggest-list" role="listbox" aria-label="Подсказки адресов">' +
      addrState.suggestions.map(function (s, idx) {
        return (
          '<li><button type="button" class="s2-suggest-item" role="option" data-suggest-pick="' + idx + '">' +
          '<span class="s2-suggest-main"><b>' + esc(s.title || s.value) + "</b>" +
          (s.subtitle ? "<small>" + esc(s.subtitle) + "</small>" : "") +
          "</span>" +
          zoneChipHtml(s.zoneMatch) +
          "</button></li>"
        );
      }).join("") +
      "</ul>" +
      '<div class="s2-suggest-attr">Подсказки адреса: <a href="https://dadata.ru/" target="_blank" rel="noopener noreferrer">DaData</a></div>';
  }

  function renderMapPicked() {
    if (!addrSheet) return;
    const titleEl = addrSheet.root.querySelector("[data-map-addr-title]");
    const statusEl = addrSheet.root.querySelector("[data-map-zone-status]");
    const manualIn = addrSheet.root.querySelector("[data-map-manual]");
    const locMsg = addrSheet.root.querySelector("[data-map-loc-msg]");
    if (!titleEl || !statusEl) return;

    if (addrState.loadingGeo) {
      titleEl.textContent = "Определяем адрес по точке…";
    } else if (addrState.baseAddress) {
      titleEl.textContent = addrState.baseAddress;
    } else if (addrState.lat != null && addrState.lon != null) {
      titleEl.textContent = "Точка " + addrState.lat.toFixed(5) + ", " + addrState.lon.toFixed(5);
    } else {
      titleEl.textContent = "Передвиньте карту под метку";
    }

    if (addrState.zoneMatch && addrState.zoneMatch.checked) {
      statusEl.innerHTML = zoneChipHtml(addrState.zoneMatch);
    } else if (addrState.dadataConfigured === false) {
      statusEl.innerHTML = '<span class="s2-suggest-chip is-neutral">Уточните улицу и дом ниже</span>';
    } else {
      statusEl.innerHTML = '<span class="s2-suggest-chip is-neutral">Передвиньте булавку к подъезду</span>';
    }

    if (manualIn) {
      manualIn.hidden = addrState.dadataConfigured !== false;
      if (!manualIn.hidden && document.activeElement !== manualIn && addrState.baseAddress && !manualIn.value) {
        manualIn.value = addrState.baseAddress;
      }
    }
    if (locMsg) {
      locMsg.hidden = !addrState.locMessage;
      locMsg.textContent = addrState.locMessage || "";
    }
    updateAddrConfirmUI();
  }

  function renderZonesOnMap(L, zones) {
    if (!mapInst || !L) return;
    if (mapZonesGroup) {
      mapZonesGroup.clearLayers();
    } else {
      mapZonesGroup = L.layerGroup().addTo(mapInst);
    }
    if (!Array.isArray(zones)) return;
    zones.forEach(function (z) {
      if (!z || !z.geometry) return;
      const g = z.geometry;
      const style = {
        color: "#C34D25",
        weight: 2,
        opacity: 0.85,
        fillColor: "#C34D25",
        fillOpacity: 0.14,
      };
      if (g.type === "Circle" && Array.isArray(g.center) && g.center.length === 2 && Number(g.radiusMeters) > 0) {
        L.circle([Number(g.center[1]), Number(g.center[0])], Object.assign({ radius: Number(g.radiusMeters) }, style)).addTo(mapZonesGroup);
      } else if (g.type === "Polygon" && Array.isArray(g.coordinates) && g.coordinates[0]) {
        const rings = g.coordinates.map(function (ring) {
          return ring.map(function (pt) { return [Number(pt[1]), Number(pt[0])]; });
        });
        L.polygon(rings, style).addTo(mapZonesGroup);
      }
    });
  }

  function triggerGeolocate(lat, lon) {
    addrState.lat = lat;
    addrState.lon = lon;
    if (!w.HlebnoOS || typeof w.HlebnoOS.geolocateAddress !== "function") {
      renderMapPicked();
      return;
    }
    if (geolocateAbort) {
      try { geolocateAbort.abort(); } catch (e) { /* ignore */ }
    }
    geolocateAbort = typeof AbortController !== "undefined" ? new AbortController() : null;
    addrState.loadingGeo = true;
    renderMapPicked();
    w.HlebnoOS.geolocateAddress(lat, lon, geolocateAbort ? geolocateAbort.signal : undefined)
      .then(function (res) {
        addrState.loadingGeo = false;
        if (res) {
          addrState.dadataConfigured = Boolean(res.configured);
          addrState.zoneMatch = res.zoneMatch || null;
          if (res.address && res.address.value) {
            addrState.baseAddress = res.address.title || res.address.value;
            const inp = addrSheet && addrSheet.root.querySelector("[data-addr-in]");
            if (inp) inp.value = addrState.baseAddress;
          }
        }
        renderMapPicked();
      })
      .catch(function (err) {
        if (err && err.name === "AbortError") return;
        addrState.loadingGeo = false;
        renderMapPicked();
      });
  }

  function initOrRefreshMap() {
    if (!addrSheet) return;
    const mapEl = addrSheet.root.querySelector("[data-map-el]");
    const pinEl = addrSheet.root.querySelector("[data-map-pin]");
    if (!mapEl) return;

    Promise.all([ensureLeaflet(), loadAddrConfig()]).then(function (res) {
      const L = res[0];
      const cfg = res[1] || {
        center: [60.006, 30.254],
        zones: [],
        map: {
          provider: "osm",
          tileUrl: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          maxZoom: 19,
        },
      };
      const startLat = addrState.lat != null ? addrState.lat : cfg.center[0];
      const startLon = addrState.lon != null ? addrState.lon : cfg.center[1];

      if (!mapInst) {
        mapInst = L.map(mapEl, {
          center: [startLat, startLon],
          zoom: 15,
          zoomControl: true,
          attributionControl: true,
        });
        const tileClass = cfg.map && cfg.map.provider === "osm" ? "s2-map-tiles-warm" : "";
        mapTileLayer = L.tileLayer(cfg.map.tileUrl, {
          attribution: cfg.map.attribution,
          maxZoom: cfg.map.maxZoom || 19,
          className: tileClass,
        }).addTo(mapInst);
        renderZonesOnMap(L, cfg.zones);

        mapInst.on("movestart", function () {
          if (pinEl) pinEl.classList.add("is-moving");
        });
        mapInst.on("moveend", function () {
          if (pinEl) pinEl.classList.remove("is-moving");
          const c = mapInst.getCenter();
          triggerGeolocate(c.lat, c.lng);
        });
        mapInst.on("click", function (ev) {
          if (ev && ev.latlng) mapInst.panTo(ev.latlng, { animate: true });
        });
        triggerGeolocate(startLat, startLon);
      } else {
        mapInst.invalidateSize();
        if (addrState.lat != null && addrState.lon != null) {
          mapInst.setView([addrState.lat, addrState.lon], Math.max(mapInst.getZoom(), 15), { animate: false });
        }
      }
      setTimeout(function () { if (mapInst) mapInst.invalidateSize(); }, 180);
    }).catch(function () {
      addrState.locMessage = "Не удалось загрузить карту — введите адрес вручную.";
      renderMapPicked();
    });
  }

  function setAddrMode(mode) {
    addrState.mode = mode === "map" ? "map" : "input";
    if (!addrSheet) return;
    addrSheet.root.querySelectorAll("[data-addr-tab]").forEach(function (btn) {
      const on = btn.getAttribute("data-addr-tab") === addrState.mode;
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
    addrSheet.root.querySelector("[data-pane-input]").hidden = addrState.mode !== "input";
    addrSheet.root.querySelector("[data-pane-map]").hidden = addrState.mode !== "map";
    if (addrState.mode === "map") {
      initOrRefreshMap();
      renderMapPicked();
    } else {
      const inp = addrSheet.root.querySelector("[data-addr-in]");
      if (inp && addrState.baseAddress && !inp.value) inp.value = addrState.baseAddress;
    }
    updateAddrConfirmUI();
  }

  function scheduleSuggest(rawQuery) {
    if (suggestTimer) clearTimeout(suggestTimer);
    if (suggestAbort) {
      try { suggestAbort.abort(); } catch (e) { /* ignore */ }
      suggestAbort = null;
    }
    const q = String(rawQuery || "").trim();
    if (q.length < 3) {
      addrState.suggestions = [];
      addrState.loadingSuggest = false;
      renderSuggestBox();
      return;
    }
    if (!w.HlebnoOS || typeof w.HlebnoOS.suggestAddress !== "function") return;

    addrState.loadingSuggest = true;
    renderSuggestBox();

    suggestTimer = setTimeout(function () {
      suggestAbort = typeof AbortController !== "undefined" ? new AbortController() : null;
      w.HlebnoOS.suggestAddress(q, 6, suggestAbort ? suggestAbort.signal : undefined)
        .then(function (res) {
          addrState.loadingSuggest = false;
          if (!res) {
            addrState.suggestions = [];
          } else if (res.configured === false) {
            addrState.dadataConfigured = false;
            addrState.suggestions = [];
          } else {
            addrState.dadataConfigured = true;
            addrState.suggestions = Array.isArray(res.suggestions) ? res.suggestions : [];
          }
          renderSuggestBox();
          updateAddrConfirmUI();
        })
        .catch(function (err) {
          if (err && err.name === "AbortError") return;
          addrState.loadingSuggest = false;
          addrState.suggestions = [];
          renderSuggestBox();
          updateAddrConfirmUI();
        });
    }, 350);
  }

  function canConfirmAddr() {
    if (!addrSheet) return false;
    const isMap = addrState.mode === "map";
    const hasCoords = isValidCoordPair(addrState.lat, addrState.lon);
    if (!hasCoords) return false;
    if (isMap) {
      if (addrState.loadingGeo) return false;
      const manualIn = addrSheet.root.querySelector("[data-map-manual]");
      const base = (manualIn && !manualIn.hidden && manualIn.value.trim()) || addrState.baseAddress;
      if (base && isDemoAddr(base)) return false;
      return Boolean(base || addrState.dadataConfigured === false);
    }
    const searchIn = addrSheet.root.querySelector("[data-addr-in]");
    const base = (searchIn ? searchIn.value.trim() : "") || addrState.baseAddress;
    return base.length >= 4 && !isDemoAddr(base);
  }

  function updateAddrConfirmUI(forceShowNeed) {
    if (!addrSheet) return;
    const ok = canConfirmAddr();
    addrSheet.root.querySelectorAll("[data-addr-confirm]").forEach(function (btn) {
      btn.disabled = !ok;
      btn.setAttribute("aria-disabled", ok ? "false" : "true");
    });
    const needEl = addrSheet.root.querySelector("[data-addr-need]");
    const searchIn = addrSheet.root.querySelector("[data-addr-in]");
    if (needEl) {
      const typed = searchIn ? searchIn.value.trim() : "";
      const hasCoords = isValidCoordPair(addrState.lat, addrState.lon);
      const show = Boolean(
        addrState.mode === "input" &&
        !hasCoords &&
        !addrState.loadingSuggest &&
        (typed.length > 0 || forceShowNeed)
      );
      needEl.hidden = !show;
    }
  }

  function confirmSelectedAddress() {
    if (!addrSheet) return;
    if (!canConfirmAddr()) {
      updateAddrConfirmUI(true);
      const searchIn = addrSheet.root.querySelector("[data-addr-in]");
      if (searchIn && addrState.mode !== "map") searchIn.focus();
      return;
    }
    const isMap = addrState.mode === "map";
    const manualIn = addrSheet.root.querySelector("[data-map-manual]");
    const searchIn = addrSheet.root.querySelector("[data-addr-in]");

    let base = "";
    if (isMap) {
      base = (manualIn && !manualIn.hidden && manualIn.value.trim())
        ? manualIn.value.trim()
        : (addrState.baseAddress || (searchIn ? searchIn.value.trim() : ""));
      if (!base && isValidCoordPair(addrState.lat, addrState.lon)) {
        base = "Точка на карте (" + Number(addrState.lat).toFixed(5) + ", " + Number(addrState.lon).toFixed(5) + ")";
      }
    } else {
      base = (searchIn ? searchIn.value.trim() : "") || addrState.baseAddress;
    }

    if (!base || isDemoAddr(base) || !isValidCoordPair(addrState.lat, addrState.lon)) {
      updateAddrConfirmUI(true);
      if (searchIn && !isMap) searchIn.focus();
      else if (manualIn && !manualIn.hidden) manualIn.focus();
      return;
    }

    const details = composeDetailsFields(addrState);
    addrState.details = details;
    const full = composeFullAddress(base, details);
    const meta = {
      fullAddress: full,
      baseAddress: base,
      details: details,
      apt: addrState.apt.trim(),
      entrance: addrState.entrance.trim(),
      floor: addrState.floor.trim(),
      intercom: addrState.intercom.trim(),
      lat: Number(addrState.lat),
      lon: Number(addrState.lon),
      zoneMatch: addrState.zoneMatch,
      picked: true,
    };
    addAddr(Object.assign({ t: full, note: "Сохранённый адрес" }, meta));
    saveAddrMeta(meta);
    setAddr(full);
    renderAddr();
    addrSheet.close();
  }

  function openAddr() {
    if (!addrSheet) {
      addrSheet = makeSheet(
        "s2-addr-root",
        "s2-addr-title",
        '<div class="s2-handle-wrap" data-s2-drag><div class="s2-handle"></div></div>' +
          '<div class="s2-bar" data-s2-drag><h2 id="s2-addr-title">Адрес доставки</h2>' +
          '<button type="button" class="s2-x" aria-label="Закрыть" data-s2-dismiss>×</button></div>' +
          '<div class="s2-tabs" role="tablist" aria-label="Способ выбора адреса">' +
            '<button type="button" class="s2-tab is-on" role="tab" aria-selected="true" data-addr-tab="input">Ввести адрес</button>' +
            '<button type="button" class="s2-tab" role="tab" aria-selected="false" data-addr-tab="map">На карте</button>' +
          "</div>" +
          '<div class="s2-body" data-s2-scroll>' +
            '<div class="s2-addr-pane" data-pane-input>' +
              '<div class="s2-addr-search">' +
                '<span class="s2-addr-search-ico" aria-hidden="true">' + ICO.pin + "</span>" +
                '<input type="text" class="s2-addr-in" data-addr-in placeholder="Начните вводить улицу и дом" aria-label="Адрес доставки" autocomplete="street-address">' +
                '<button type="button" class="s2-addr-clr" data-addr-clr aria-label="Очистить" hidden>×</button>' +
              "</div>" +
              '<div class="s2-suggest-box" data-suggest-box hidden></div>' +
              '<p class="s2-addr-need" data-addr-need hidden>Выберите адрес из списка или на карте</p>' +
              '<p class="s2-dadata-hint" data-dadata-hint hidden>Автоподсказки недоступны — выберите точку на вкладке «На карте».</p>' +
              renderDetailsGridHtml("input") +
              '<button type="button" class="s2-cta s2-addr-go" data-addr-confirm disabled aria-disabled="true">Привезти сюда</button>' +
              '<div class="s2-addr-sec">Сохранённые адреса</div>' +
              '<ul class="s2-addr-list" role="radiogroup" aria-label="Сохранённые адреса" data-addr-list></ul>' +
            "</div>" +
            '<div class="s2-addr-pane" data-pane-map hidden>' +
              '<div class="s2-map-wrap">' +
                '<div class="s2-map-el" data-map-el></div>' +
                '<div class="s2-map-pin" data-map-pin aria-hidden="true">' +
                  '<svg viewBox="0 0 32 42" width="32" height="42" fill="none"><path d="M16 1C8.27 1 2 7.27 2 15c0 10.2 14 25.5 14 25.5S30 25.2 30 15C30 7.27 23.73 1 16 1Z" fill="#C34D25" stroke="#FFF4EC" stroke-width="2"/><circle cx="16" cy="15" r="5" fill="#FFF4EC"/></svg>' +
                "</div>" +
                '<button type="button" class="s2-map-loc" data-map-loc aria-label="Моё местоположение" title="Моё местоположение">' +
                  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>' +
                  "<span>Моё местоположение</span>" +
                "</button>" +
              "</div>" +
              '<div class="s2-map-picked">' +
                '<div class="s2-map-picked-addr" data-map-addr-title>Передвиньте карту под метку</div>' +
                '<div class="s2-map-picked-meta" data-map-zone-status></div>' +
              "</div>" +
              '<p class="s2-map-loc-msg" data-map-loc-msg hidden></p>' +
              '<input type="text" class="s2-addr-extra" data-map-manual placeholder="Улица и дом для выбранной точки" aria-label="Улица и дом" hidden>' +
              renderDetailsGridHtml("map") +
              '<button type="button" class="s2-cta s2-addr-go" data-addr-confirm disabled aria-disabled="true">Привезти сюда</button>' +
            "</div>" +
          "</div>"
      );

      const searchIn = addrSheet.root.querySelector("[data-addr-in]");
      const clrBtn = addrSheet.root.querySelector("[data-addr-clr]");
      const firstAptInput = addrSheet.root.querySelector('[data-det-scope="input"][data-det-field="apt"]');

      searchIn.addEventListener("input", function () {
        const val = searchIn.value;
        clrBtn.hidden = !val;
        addrState.baseAddress = val.trim();
        addrState.lat = null;
        addrState.lon = null;
        addrState.zoneMatch = null;
        updateAddrConfirmUI();
        scheduleSuggest(val);
      });
      searchIn.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          confirmSelectedAddress();
        }
      });
      addrSheet.root.querySelectorAll("[data-det-field]").forEach(function (inp) {
        inp.addEventListener("input", function () {
          const field = inp.getAttribute("data-det-field");
          if (!field) return;
          addrState[field] = inp.value;
          addrState.details = composeDetailsFields(addrState);
          addrSheet.root.querySelectorAll('[data-det-field="' + field + '"]').forEach(function (other) {
            if (other !== inp && other.value !== inp.value) other.value = inp.value;
          });
        });
        inp.addEventListener("keydown", function (e) {
          if (e.key === "Enter") {
            e.preventDefault();
            confirmSelectedAddress();
          }
        });
      });

      addrSheet.root.addEventListener("click", function (e) {
        const tab = e.target.closest("[data-addr-tab]");
        if (tab) {
          setAddrMode(tab.getAttribute("data-addr-tab"));
          return;
        }
        if (e.target.closest("[data-addr-clr]")) {
          searchIn.value = "";
          clrBtn.hidden = true;
          addrState.baseAddress = "";
          addrState.lat = null;
          addrState.lon = null;
          addrState.zoneMatch = null;
          addrState.suggestions = [];
          addrState.loadingSuggest = false;
          renderSuggestBox();
          updateAddrConfirmUI();
          searchIn.focus();
          return;
        }
        const sPick = e.target.closest("[data-suggest-pick]");
        if (sPick) {
          const item = addrState.suggestions[Number(sPick.getAttribute("data-suggest-pick"))];
          if (item) {
            addrState.baseAddress = item.title || item.value;
            addrState.lat = item.lat != null ? Number(item.lat) : null;
            addrState.lon = item.lon != null ? Number(item.lon) : null;
            addrState.zoneMatch = item.zoneMatch || null;
            addrState.suggestions = [];
            searchIn.value = addrState.baseAddress;
            clrBtn.hidden = false;
            renderSuggestBox();
            updateAddrConfirmUI();
            if (mapInst && isValidCoordPair(addrState.lat, addrState.lon)) {
              mapInst.setView([addrState.lat, addrState.lon], 16, { animate: false });
            }
            if (firstAptInput) firstAptInput.focus();
          }
          return;
        }
        if (e.target.closest("[data-addr-confirm]")) {
          confirmSelectedAddress();
          return;
        }
        if (e.target.closest("[data-map-loc]")) {
          addrState.locMessage = "";
          if (!navigator.geolocation) {
            addrState.locMessage = "Геолокация недоступна в этом браузере.";
            renderMapPicked();
            return;
          }
          addrState.locMessage = "Определяем ваше местоположение…";
          renderMapPicked();
          navigator.geolocation.getCurrentPosition(
            function (pos) {
              addrState.locMessage = "";
              const lat = pos.coords.latitude;
              const lon = pos.coords.longitude;
              addrState.lat = lat;
              addrState.lon = lon;
              if (mapInst) mapInst.setView([lat, lon], 16, { animate: true });
              else triggerGeolocate(lat, lon);
            },
            function () {
              addrState.locMessage = "Доступ к геолокации запрещён — передвиньте карту вручную.";
              renderMapPicked();
            },
            { enableHighAccuracy: true, timeout: 8000 }
          );
          return;
        }
        const delBtn = e.target.closest("[data-addr-delete]");
        if (delBtn) {
          e.preventDefault();
          e.stopPropagation();
          const idx = Number(delBtn.getAttribute("data-addr-delete"));
          const itemEl = delBtn.closest("[data-addr-item]");
          deleteAddrWithAnim(idx, itemEl);
          return;
        }
        if (Date.now() < suppressPickUntil) return;
        if (openSwipeItem) {
          closeOpenSwipe(null);
          return;
        }
        const pick = e.target.closest("[data-addr-pick]");
        if (pick) {
          const a = addrSheet.list[Number(pick.getAttribute("data-addr-pick"))];
          if (a) {
            if (!a.verified) {
              addrState.baseAddress = a.baseAddress || a.t;
              addrState.lat = null;
              addrState.lon = null;
              addrState.zoneMatch = null;
              if (searchIn) {
                searchIn.value = addrState.baseAddress;
                clrBtn.hidden = !searchIn.value;
                searchIn.focus();
              }
              updateAddrConfirmUI(true);
              scheduleSuggest(addrState.baseAddress);
              return;
            }
            saveAddrMeta({
              fullAddress: a.t,
              baseAddress: a.baseAddress || a.t,
              details: a.details || "",
              apt: a.apt || "",
              entrance: a.entrance || "",
              floor: a.floor || "",
              intercom: a.intercom || "",
              lat: a.lat,
              lon: a.lon,
              zoneMatch: a.zoneMatch || null,
              picked: true,
            });
            setAddr(a.t);
          }
          renderAddr();
          setTimeout(function () { addrSheet.close(); }, 180);
        }
      });

      addrSheet.onClose = function () {
        if (suggestTimer) clearTimeout(suggestTimer);
        if (suggestAbort) { try { suggestAbort.abort(); } catch (e) { /* ignore */ } }
        addrState.suggestions = [];
        addrState.loadingSuggest = false;
        renderSuggestBox();
      };
    }

    const meta = readAddrMeta();
    const searchIn = addrSheet.root.querySelector("[data-addr-in]");
    const clrBtn = addrSheet.root.querySelector("[data-addr-clr]");
    if (meta && meta.baseAddress) {
      addrState.baseAddress = meta.baseAddress;
      addrState.details = meta.details || "";
      const parsedDet = parseDetailsFields(addrState.details, meta);
      addrState.apt = parsedDet.apt;
      addrState.entrance = parsedDet.entrance;
      addrState.floor = parsedDet.floor;
      addrState.intercom = parsedDet.intercom;
      addrState.lat = meta.lat != null ? meta.lat : null;
      addrState.lon = meta.lon != null ? meta.lon : null;
      addrState.zoneMatch = meta.zoneMatch || null;
    } else {
      addrState.baseAddress = "";
      addrState.details = "";
      addrState.apt = "";
      addrState.entrance = "";
      addrState.floor = "";
      addrState.intercom = "";
      addrState.lat = null;
      addrState.lon = null;
      addrState.zoneMatch = null;
    }
    if (searchIn) {
      searchIn.value = addrState.baseAddress;
      if (clrBtn) clrBtn.hidden = !searchIn.value;
    }
    syncDetailsInputsFromState();

    loadAddrConfig().then(function () {
      renderSuggestBox();
      renderMapPicked();
      updateAddrConfirmUI();
    });
    setAddrMode("input");
    renderAddr();
    updateAddrConfirmUI();
    addrSheet.show();
  }

  /* ——— 4. Быстрый просмотр товара ——— */
  const NUTR = { /* КБЖУ на 100 г — мок */
    "Хлеб": [230, 7.5, 1.6, 45],
    "Выпечка": [340, 7, 17, 40],
    "Сладкое": [360, 5.5, 18, 44],
    "Завтраки": [140, 5, 4.5, 20],
    "К столу": [180, 6, 9, 18],
    "Сыры": [330, 22, 26, 1],
    "Рыба и морепродукты": [190, 20, 12, 0.5],
    "Подарки": [300, 7, 10, 45],
    "Напитки": [35, 0.2, 0, 8.5],
  };
  let pv = null;
  let pvId = null;
  function fmt(n) {
    return String(n).replace(".", ",");
  }
  function renderPv() {
    const id = pvId;
    const p = H.P[id];
    if (!p) return;
    const out = p.st === "out";
    const nut = NUTR[p.cat] || [250, 7, 8, 38];
    const fav = H.isFav(id);
    const gal = [H.img(id)].concat(Array.isArray(p.images) ? p.images : []);
    const body = pv.root.querySelector("[data-s2-scroll]");
    body.innerHTML =
      '<div class="pv-gal' + (gal.length > 1 ? " is-multi" : "") + '">' +
      (p.video ? '<div class="pv-ph pv-live" data-pv-live><video autoplay muted loop playsinline webkit-playsinline preload="auto" poster="' + gal[0] + '" disablepictureinpicture disableremoteplayback aria-label="Живое фото: ' + esc(p.t) + '" src="' + p.video + '"></video><span class="live-badge"><i aria-hidden="true"></i>Живое фото</span></div>' : "") +
      gal.map(function (src) { return '<div class="pv-ph"><img src="' + src + '" alt="' + esc(p.alt || p.t) + '"></div>'; }).join("") +
      "</div>" +
      (gal.length > 1 || p.video ? '<div class="pv-dots"' + (p.video ? ' role="tablist" aria-label="Слайды"' : ' aria-hidden="true"') + '>' + (p.video ? [0, 1].map(function (i) { return '<button type="button"' + (i ? "" : ' class="on"') + ' data-pv-dot="' + i + '" aria-label="' + (i ? "Фото" : "Живое фото") + '"></button>'; }).join("") : gal.map(function (_, i) { return "<i" + (i ? "" : ' class="on"') + "></i>"; }).join("")) + "</div>" : "") +
      '<div class="pv-top">' + (H.badgesHTML(id) || "<span></span>") +
      '<button type="button" class="fav pv-fav' + (fav ? " is-on" : "") + '" data-fav="' + id + '" aria-pressed="' + (fav ? "true" : "false") + '" aria-label="Избранное: ' + esc(p.t) + '">' + ICO.heart + "</button></div>" +
      '<div class="pv-info">' +
      "<h2 id=\"s2-pv-title\">" + esc(p.t) + "</h2>" +
      '<p class="pv-meta"><span>' + esc(p.u) + (p.nameDe ? " · " + esc(p.nameDe) : "") + "</span>" +
      '<span class="pv-rate" title="Мок-рейтинг">' + ICO.star + (H.rating[id] || "4.8") + "</span></p>" +
      '<p class="pv-sub">' + esc(p.s) + "</p>" +
      '<p class="pv-story">' + esc(p.story || "") + "</p>" +
      '<div class="pv-block"><h3>Состав</h3><p>' + esc(p.compound || "Состав уточняется. Демо") + "</p></div>" +
      '<div class="pv-block"><h3>КБЖУ на 100 г <small>мок</small></h3><div class="pv-nut">' +
      [["ккал", nut[0]], ["белки", nut[1]], ["жиры", nut[2]], ["углеводы", nut[3]]].map(function (x) {
        return "<div><b>" + fmt(x[1]) + "</b><span>" + x[0] + "</span></div>";
      }).join("") + "</div></div>" +
      '<div class="pv-block"><h3>Хранение</h3><p>В бумажном пакете до суток, перед подачей прогреть в духовке 5–7 минут при 180 °C. Демо</p></div>' +
      '<p class="pv-stock">' + esc(H.ST_PAGE[p.st] || "") + "</p>" +
      "</div>";
    body.scrollTop = 0;
    if (p.video) bindPvLive(body);
    paintPvFoot(out);
  }
  /* Живое фото в быстром просмотре: автозапуск без звука, свайп, точки и клик. */
  function bindPvLive(body) {
    const galEl = body.querySelector(".pv-gal");
    const video = body.querySelector("[data-pv-live] video");
    if (!galEl || !video) return;
    const dots = Array.prototype.slice.call(body.querySelectorAll("[data-pv-dot]"));
    let cur = 0;
    function play() {
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      const pr = video.play();
      if (pr && pr.catch) pr.catch(function () {});
    }
    function setCur(i) {
      if (i === cur) return;
      cur = i;
      dots.forEach(function (d, k) { d.classList.toggle("on", k === i); });
      if (i === 0) play(); else video.pause();
    }
    function go(i) {
      galEl.scrollTo({ left: i * galEl.clientWidth, behavior: "smooth" });
      setCur(i);
    }
    dots.forEach(function (d) {
      d.addEventListener("click", function () { go(Number(d.getAttribute("data-pv-dot"))); });
    });
    let downX = null, moved = false;
    galEl.addEventListener("pointerdown", function (e) { downX = e.clientX; moved = false; });
    galEl.addEventListener("pointermove", function (e) { if (downX != null && Math.abs(e.clientX - downX) > 8) moved = true; });
    galEl.addEventListener("click", function () { if (!moved) go(cur === 0 ? 1 : 0); });
    let raf = 0;
    galEl.addEventListener("scroll", function () {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        setCur(Math.max(0, Math.min(dots.length - 1, Math.round(galEl.scrollLeft / Math.max(1, galEl.clientWidth)))));
      });
    }, { passive: true });
    video.addEventListener("loadeddata", function () { if (cur === 0 && video.paused) play(); });
    play();
  }
  function paintPvFoot() {
    if (!pv || !pvId) return;
    const id = pvId;
    const p = H.P[id];
    const out = p.st === "out";
    const foot = pv.root.querySelector(".s2-foot");
    foot.innerHTML =
      '<div class="pv-price"><span class="now">' + H.money(p.p) + "</span>" +
      (H.discount(id) ? '<s class="old">' + H.money(p.old) + "</s>" : "") +
      (p.examplePrice ? '<span class="example">пример</span>' : "") + "</div>" +
      (out ? '<span class="s2-cta pv-add is-off" aria-disabled="true">Нет в наличии</span>' : '<div class="quick quick-row pv-quick" data-quick="' + id + '"></div>');
    if (w.HlebnoQuick) w.HlebnoQuick.paint();
  }
  function openPv(id) {
    if (!H.P[id]) return;
    if (!pv) {
      pv = makeSheet(
        "s2-pv-root",
        "s2-pv-title",
        '<div class="pv-head" data-s2-drag><div class="s2-handle"></div>' +
          '<button type="button" class="s2-x pv-x" aria-label="Закрыть" data-s2-dismiss>×</button></div>' +
          '<div class="s2-body pv-body" data-s2-scroll></div>' +
          '<div class="s2-foot pv-foot"></div>'
      );
    }
    pvId = id;
    renderPv();
    pv.show();
    /* Открытие шторки быстрого просмотра = просмотр товара: пишем в «Вы смотрели». */
    if (w.HlebnoStage3 && w.HlebnoStage3.remember) w.HlebnoStage3.remember(id);
  }
  w.addEventListener("hlebno:cart", function () { if (pv && pv.open) paintPvFoot(); });

  /* ——— 2. Экран поиска ——— */
  let so = null;
  function hist() {
    const raw = lsGet(HIST_KEY);
    if (raw == null) return MOCK_HIST.slice();
    try {
      const v = JSON.parse(raw);
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }
  function saveHist(q) {
    q = String(q || "").trim();
    if (q.length < 2) return;
    const list = hist().filter(function (x) { return norm(x) !== norm(q); });
    list.unshift(q);
    lsSet(HIST_KEY, JSON.stringify(list.slice(0, 8)));
  }
  function saleIds() {
    return H.ORDER.filter(function (id) { return H.P[id] && H.discount(id) && H.P[id].st !== "out"; });
  }
  function renderSearch() {
    const inp = so.querySelector("[data-so-in]");
    const box = so.querySelector("[data-so-body]");
    const q = norm(inp.value);
    so.querySelector("[data-so-x]").hidden = !inp.value;
    if (!q) {
      const h = hist();
      box.innerHTML =
        (h.length
          ? '<section class="so-sec"><div class="so-head"><h2>История</h2><button type="button" class="so-clear" data-so-clear>Очистить</button></div>' +
            '<div class="so-hist">' + h.map(function (x) { return '<button type="button" class="so-chip" data-so-chip="' + esc(x) + '">' + ICO.clock + "<span>" + esc(x) + "</span></button>"; }).join("") + "</div></section>"
          : "") +
        '<section class="so-sec"><div class="so-head"><h2>Это выгодно</h2></div>' +
        '<div class="rail so-rail">' + saleIds().map(H.cardHTML).join("") + "</div></section>" +
        '<p class="s2-note">История хранится в этом браузере. Скидки — мок.</p>';
    } else {
      const ids = H.ORDER.filter(function (id) {
        const p = H.P[id];
        return p && norm([p.t, p.nameDe, p.s, p.cat, p.story, p.compound].join(" ")).indexOf(q) >= 0;
      });
      box.innerHTML =
        '<p class="lead find-count so-count">' + (ids.length ? "Найдено: " + ids.length : "Ничего не нашли по запросу «" + esc(inp.value.trim()) + "»") + "</p>" +
        (ids.length ? '<div class="grid v-grid">' + ids.map(H.cardHTML).join("") + "</div>" : '<p class="so-empty">Попробуйте другое слово: «хлеб», «круассан» или «сыр».</p>');
    }
    if (w.HlebnoQuick) w.HlebnoQuick.paint();
  }
  function openSearch(initial) {
    if (!so) {
      so = document.createElement("div");
      so.className = "s2-search";
      so.hidden = true;
      so.setAttribute("role", "dialog");
      so.setAttribute("aria-modal", "true");
      so.setAttribute("aria-label", "Поиск");
      so.innerHTML =
        '<div class="so-top"><button type="button" class="so-back" data-so-close aria-label="Назад">' + ICO.back + "</button>" +
        '<label class="v-search so-field">' + ICO.search +
        '<input type="search" data-so-in placeholder="Искать хлеб и выпечку" aria-label="Поиск по каталогу" autocomplete="off" enterkeyhint="search">' +
        '<button type="button" class="v-search-x" data-so-x aria-label="Очистить" hidden>×</button></label></div>' +
        '<div class="so-body" data-so-body></div>';
      document.body.appendChild(so);
      const inp = so.querySelector("[data-so-in]");
      inp.addEventListener("input", renderSearch);
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); saveHist(inp.value); inp.blur(); }
      });
      so.addEventListener("click", function (e) {
        if (e.target.closest("[data-so-close]")) { closeSearch(); return; }
        const chip = e.target.closest("[data-so-chip]");
        if (chip) {
          inp.value = chip.getAttribute("data-so-chip");
          renderSearch();
          inp.focus();
          return;
        }
        if (e.target.closest("[data-so-clear]")) {
          lsSet(HIST_KEY, "[]");
          renderSearch();
          return;
        }
        if (e.target.closest("[data-so-x]")) {
          inp.value = "";
          renderSearch();
          inp.focus();
        }
      });
    }
    const inp = so.querySelector("[data-so-in]");
    inp.value = initial || "";
    so.hidden = false;
    lock("search");
    document.body.classList.add("s2-search-open");
    renderSearch();
    so.querySelector("[data-so-body]").scrollTop = 0;
    requestAnimationFrame(function () {
      so.classList.add("is-open");
      try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); }
    });
  }
  function closeSearch() {
    if (!so || so.hidden) return;
    saveHist(so.querySelector("[data-so-in]").value);
    so.classList.remove("is-open");
    so.hidden = true;
    document.body.classList.remove("s2-search-open");
    unlock("search");
  }
  function searchOpen() {
    return !!(so && !so.hidden);
  }

  /* ——— 3. Раздел «Уже готово» ——— */
  const READY_GROUPS = [
    { name: "Свежая выпечка", sub: "Круассаны, фокачча, брецель", ids: ["croissant", "focaccia", "croissant-pistachio", "laugenbrezel"], img: "cat-tiles/bakery.webp", cat: "bakery" },
    { name: "Завтраки и сэндвичи", sub: "Гранола, брускетты", ids: ["breakfast", "bruschetta"], img: "cat-tiles/breakfast.webp", cat: "breakfast" },
  ];
  const READY_SUBS = [
    { name: "Выпечка", img: "cat-tiles/bakery.webp", cat: "bakery" },
    { name: "Завтраки", img: "cat-tiles/breakfast.webp", cat: "breakfast" },
    { name: "К столу", img: "cat-tiles/table.webp", cat: "table" },
    { name: "Сладкое", img: "cat-tiles/sweets.webp", cat: "sweets" },
    { name: "Рыба", img: "cat-tiles/seafood.webp", cat: "seafood" },
    { name: "Сыры", img: "cat-tiles/cheese.webp", cat: "cheese" },
  ];
  function idsOf(cats) {
    return H.ORDER.filter(function (id) { return H.P[id] && cats.indexOf(H.P[id].cat) >= 0; });
  }
  function readyHTML() {
    const pct = H.discount("croissant-pistachio");
    return (
      '<section class="page rdy"><div class="wrap">' +
      '<h1 class="rdy-h">Уже готово</h1><p class="lead rdy-lead">Выпечка, завтраки и блюда «К столу» — можно брать сразу. Демо</p>' +
      '<div class="rdy-banners">' +
      '<a class="rdy-banner" href="product.html?id=croissant-pistachio"><span class="rdy-banner-txt"><span class="rdy-k">Акция · мок</span><b>Фисташковый круассан' + (pct ? " −" + pct + "%" : "") + '</b><span>Слоёный, с фисташковым кремом</span></span><img src="' + H.img("croissant-pistachio") + '" alt="" aria-hidden="true"></a>' +
      '<a class="rdy-banner alt" href="catalog.html?cat=table"><span class="rdy-banner-txt"><span class="rdy-k">К столу</span><b>Брускетты и боулы</b><span>Готовые блюда на компанию</span></span><img src="' + H.img("salad") + '" alt="" aria-hidden="true"></a>' +
      "</div>" +
      '<div class="rdy-groups">' +
      READY_GROUPS.map(function (g) {
        return '<a class="rdy-group" href="catalog.html?cat=' + g.cat + '"><span class="rdy-group-txt"><b>' + g.name + "</b><small>" + g.sub + " · " + H.positions(g.ids.length) + '</small></span><img src="' + 'img/' + g.img + '" alt="" aria-hidden="true"></a>';
      }).join("") +
      "</div>" +
      '<h2 class="sec-h rdy-sec">Подкатегории</h2>' +
      '<div class="rdy-subs">' +
      READY_SUBS.map(function (s) {
        const n = H.catIds(H.findCat(s.cat) ? H.findCat(s.cat).name : "").length;
        return '<a class="rdy-sub" href="catalog.html?cat=' + s.cat + '"><b>' + s.name + "</b><small>" + H.positions(n) + '</small><img src="' + 'img/' + s.img + '" alt="" aria-hidden="true" loading="lazy"></a>';
      }).join("") +
      "</div>" +
      '<h2 class="sec-h rdy-sec">Готово к подаче</h2>' +
      '<div class="grid v-grid">' + idsOf(["Выпечка", "Завтраки", "К столу", "Сладкое"]).map(H.cardHTML).join("") + "</div>" +
      '<p class="demo v-demo">Демо-версия: подборки, акции и КБЖУ — мок-данные.</p>' +
      "</div></section>"
    );
  }
  function isReadyPage() {
    return new URLSearchParams(location.search).get("section") === "ready";
  }
  function enhanceCatalog() {
    const menuRoot = document.querySelector("[data-menu]");
    if (!menuRoot) return;
    const params = new URLSearchParams(location.search);
    if (isReadyPage()) {
      document.title = "Уже готово — ладно.";
      const bar = menuRoot.querySelector("[data-find]");
      const base = menuRoot.querySelector("[data-find-base]");
      if (base) base.innerHTML = readyHTML();
      else if (!bar) menuRoot.innerHTML = readyHTML();
      if (w.HlebnoQuick) w.HlebnoQuick.paint();
      return;
    }
    if (params.get("cat")) {
      const back = menuRoot.querySelector(".menu-back");
      if (back && !menuRoot.querySelector("[data-rdy-link]")) {
        back.insertAdjacentHTML("beforeend", ' <span aria-hidden="true">·</span> <a href="catalog.html?section=ready" data-rdy-link>Уже готово</a>');
      }
      return;
    }
    const stack = menuRoot.querySelector("[data-bento]");
    if (stack && !menuRoot.querySelector(".rdy-entry")) {
      stack.insertAdjacentHTML(
        "beforebegin",
        '<a class="rdy-entry" href="catalog.html?section=ready"><span class="rdy-entry-txt"><span class="rdy-k">Раздел</span><b>Уже готово</b><small>Выпечка, завтраки, блюда к столу</small></span>' +
          '<img src="img/cat-tiles/ready.webp" alt="" aria-hidden="true"></a>'
      );
    }
  }
  function enhanceHome() {
    const strip = document.querySelector(".cat-strip");
    if (!strip || strip.querySelector("[data-rdy-chip]")) return;
    const sale = strip.querySelector(".cat-chip.is-sale");
    const chip = document.createElement("a");
    chip.className = "cat-chip rdy-chip";
    chip.href = "catalog.html?section=ready";
    chip.setAttribute("data-rdy-chip", "");
    chip.innerHTML = '<span class="cat-ico"><img src="img/cat-tiles/ready.webp" alt="" aria-hidden="true" loading="lazy" decoding="async"></span><span class="cat-name">Уже готово</span>';
    if (sale && sale.nextSibling) strip.insertBefore(chip, sale.nextSibling);
    else strip.insertBefore(chip, strip.firstChild);
  }
  function enhance() {
    enhanceCatalog();
    enhanceHome();
    paintAddr();
    /* Поля поиска открывают отдельный экран поиска. */
    document.querySelectorAll("[data-v-in], [data-find-in]").forEach(function (inp) {
      inp.setAttribute("readonly", "readonly");
      inp.setAttribute("inputmode", "none");
    });
    const inlineRes = document.querySelector("[data-v-res], [data-find-res]");
    if (inlineRes && !inlineRes.hidden) { inlineRes.hidden = true; inlineRes.innerHTML = ""; }
    const base = document.querySelector("[data-v-base], [data-find-base]");
    if (base) base.hidden = false;
  }
  if (w.HlebnoPages && w.HlebnoPages.mount) {
    const orig = w.HlebnoPages.mount;
    w.HlebnoPages.mount = function () { orig.apply(this, arguments); enhance(); };
  }
  if (w.HlebnoHome && w.HlebnoHome.mount) {
    const origH = w.HlebnoHome.mount;
    w.HlebnoHome.mount = function () { origH.apply(this, arguments); enhance(); };
  }

  /* ——— Делегированные события ——— */
  function isSearchField(t) {
    return t.closest && t.closest(".v-search, .m-search") && !t.closest(".s2-search") && (t.closest("[data-v-in], [data-find-in]") || t.closest(".v-search, .m-search"));
  }
  document.addEventListener("pointerdown", function (e) {
    if (isSearchField(e.target) && !e.target.closest("[data-v-x], [data-find-x]")) {
      e.preventDefault();
      openSearch("");
    }
  }, true);
  document.addEventListener("focusin", function (e) {
    const t = e.target;
    if ((t.matches && t.matches("[data-v-in], [data-find-in]"))) {
      t.blur();
      if (!searchOpen()) openSearch("");
    }
  });
  document.addEventListener("click", function (e) {
    const t = e.target;
    if (!t.closest) return;
    if (isSearchField(t) && !t.closest("[data-v-x], [data-find-x]")) {
      e.preventDefault();
      if (!searchOpen()) openSearch("");
      return;
    }
    const addrTrig = t.closest(".v-addr, [data-addr-btn], [data-addr-edit]");
    if (addrTrig) {
      e.preventDefault();
      e.stopPropagation();
      openAddr();
      return;
    }
    if (t.closest("[data-quick], [data-fav]")) return;
    const a = t.closest('a[href*="product.html?id="]');
    if (!a) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (a.closest(".sheet-root") || a.hasAttribute("data-sheet-nav")) return;
    if (document.body.hasAttribute("data-pdp") || document.querySelector("[data-pdp]")) return;
    const id = new URL(a.getAttribute("href"), location.href).searchParams.get("id");
    if (!id || !H.P[id]) return;
    e.preventDefault();
    if (searchOpen()) saveHist(so.querySelector("[data-so-in]").value);
    openPv(id);
  }, true);

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (pv && pv.open) { pv.close(); e.preventDefault(); return; }
    if (addrSheet && addrSheet.open) { addrSheet.close(); e.preventDefault(); return; }
    if (searchOpen()) { closeSearch(); e.preventDefault(); }
  });

  /* home.js подключается после этого файла, а при переходах без перезагрузки — позже: следим за появлением ленты. */
  if (w.MutationObserver) {
    let queued = false;
    new MutationObserver(function () {
      if (queued) return;
      queued = true;
      setTimeout(function () {
        queued = false;
        if ((document.querySelector(".cat-strip") && !document.querySelector("[data-rdy-chip]")) ||
            (document.querySelector("[data-bento]") && !document.querySelector(".rdy-entry")) ||
            (isReadyPage() && document.querySelector("[data-menu]") && !document.querySelector(".rdy"))) enhance();
      }, 0);
    }).observe(document.body, { childList: true, subtree: true });
  }

  w.HlebnoStage2 = { openAddr: openAddr, openSearch: openSearch, closeSearch: closeSearch, openPv: openPv, enhance: enhance };
  enhance();
})(window);
