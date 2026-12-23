(function (w) {
  const MIN_DEL = 700;
  const FREE_AT = 2000;
  const FEE = 349;
  const CART_KEY = "hlebno-cart-v1"; /* старый единый ключ, мигрирует */
  const CARTS_KEY = "hlebno-carts-v1"; /* демо: корзины по id аккаунта + guest */
  const AUTH_KEY = "hlebno-auth-v1";
  const ACCOUNTS_KEY = "hlebno-accounts-v1";
  const ORDERS_KEY = "hlebno-orders-v1"; /* старый общий список, мигрирует */
  const ORDERS_BAGS_KEY = "hlebno-orders-by-user-v1"; /* демо: заказы по id аккаунта + guest */
  const LAST_KEY = "hlebno-last-order";
  const GUEST = "guest";

  function load(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem(key) || "null");
      return v == null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }
  function save(key, val) {
    localStorage.setItem(key, JSON.stringify(val));
  }

  function sessionId() {
    const s = load(AUTH_KEY, null);
    return s && s.id ? s.id : GUEST;
  }
  function migrateCarts() {
    const old = load(CART_KEY, null);
    if (!old) return;
    const bags = load(CARTS_KEY, null) || {};
    const items = old.items && typeof old.items === "object" ? old.items : {};
    const id = sessionId();
    const current = bags[id] && bags[id].items && typeof bags[id].items === "object" ? bags[id].items : {};
    if (Object.keys(items).length && !Object.keys(current).length) {
      bags[id] = { items: items };
      save(CARTS_KEY, bags);
    }
    localStorage.removeItem(CART_KEY);
  }
  function migrateOrders() {
    const old = load(ORDERS_KEY, null);
    if (!Array.isArray(old)) return;
    const bags = load(ORDERS_BAGS_KEY, null) || {};
    const id = sessionId();
    const current = Array.isArray(bags[id]) ? bags[id] : [];
    if (old.length && !current.length) {
      bags[id] = old;
      save(ORDERS_BAGS_KEY, bags);
    }
    localStorage.removeItem(ORDERS_KEY);
  }
  function cartBags() {
    migrateCarts();
    const raw = load(CARTS_KEY, null);
    return raw && typeof raw === "object" ? raw : {};
  }
  function items() {
    const bag = cartBags()[sessionId()];
    return bag && bag.items && typeof bag.items === "object" ? bag.items : {};
  }
  function setItems(map) {
    const bags = cartBags();
    bags[sessionId()] = { items: map };
    save(CARTS_KEY, bags);
    w.dispatchEvent(new CustomEvent("hlebno:cart"));
  }
  function mergeMaps(a, b) {
    const out = {};
    Object.keys(a || {}).forEach(function (k) { out[k] = a[k]; });
    Object.keys(b || {}).forEach(function (k) { out[k] = (out[k] || 0) + (b[k] || 0); });
    return out;
  }
  /* Демо: гостевая корзина и заказы вливаются в корзину аккаунта при входе, гостевые ключи очищаются */
  function mergeGuestInto(userId) {
    migrateCarts();
    migrateOrders();
    const bags = load(CARTS_KEY, null) || {};
    const guestItems = bags[GUEST] && bags[GUEST].items ? bags[GUEST].items : {};
    const userItems = bags[userId] && bags[userId].items ? bags[userId].items : {};
    bags[userId] = { items: mergeMaps(userItems, guestItems) };
    bags[GUEST] = { items: {} };
    save(CARTS_KEY, bags);
    const orders = load(ORDERS_BAGS_KEY, null) || {};
    const guestOrders = Array.isArray(orders[GUEST]) ? orders[GUEST] : [];
    const userOrders = Array.isArray(orders[userId]) ? orders[userId] : [];
    if (guestOrders.length) {
      orders[userId] = guestOrders.concat(userOrders).sort(function (a, b) {
        return (b.at || 0) - (a.at || 0);
      });
      orders[GUEST] = [];
      save(ORDERS_BAGS_KEY, orders);
    }
  }

  function count() {
    return Object.keys(items()).reduce(function (n, id) {
      return n + (items()[id] || 0);
    }, 0);
  }

  function qty(id) {
    return items()[id] || 0;
  }

  function add(id, qty) {
    const p = w.HLEBNO.P[id];
    if (!p || p.st === "out") return false;
    const map = items();
    map[id] = (map[id] || 0) + (qty || 1);
    if (map[id] < 1) delete map[id];
    setItems(map);
    return true;
  }

  function setQty(id, qty) {
    const map = items();
    if (qty < 1) delete map[id];
    else map[id] = qty;
    setItems(map);
  }

  function clear() {
    setItems({});
  }

  function lines() {
    const map = items();
    const out = [];
    Object.keys(map).forEach(function (id) {
      const p = w.HLEBNO.P[id];
      if (!p) return;
      out.push({ id: id, qty: map[id], product: p, sum: p.p * map[id] });
    });
    return out;
  }

  function subtotal() {
    return lines().reduce(function (s, l) {
      return s + l.sum;
    }, 0);
  }

  /* Сколько сэкономили на акциях: сумма уже посчитана по текущим ценам, это справка. */
  function savings() {
    return lines().reduce(function (s, l) {
      const p = l.product;
      return s + (p.old && p.old > p.p ? (p.old - p.p) * l.qty : 0);
    }, 0);
  }

  function isPrimorsky(address) {
    const t = (address || "").toLowerCase().replace(/ё/g, "е").trim();
    if (!t) return false;
    try {
      const raw = localStorage.getItem("hlebno-addr-meta") || sessionStorage.getItem("hlebno-addr-meta");
      if (raw) {
        const meta = JSON.parse(raw);
        if (meta && typeof meta.fullAddress === "string") {
          const mt = meta.fullAddress.toLowerCase().replace(/ё/g, "е").trim();
          if (mt === t) {
            if (meta.zoneMatch && meta.zoneMatch.checked) return Boolean(meta.zoneMatch.inZone);
            if (meta.picked) return true;
          }
        }
      }
    } catch (e) { /* ignore */ }
    return /приморск/.test(t);
  }

  function quote(method, address) {
    const sub = subtotal();
    if (method === "pickup") {
      return {
        method: method,
        sub: sub,
        fee: 0,
        total: sub,
        ok: sub > 0,
        note: "ok",
        text: "Самовывоз — без доставки и без минимума. Точка в Приморском районе, адрес появится перед открытием. Демо",
      };
    }
    if (!isPrimorsky(address)) {
      return {
        method: method,
        sub: sub,
        fee: null,
        total: null,
        ok: false,
        note: "zone",
        text: "Адрес вне Приморского района — доставка недоступна. Можно выбрать самовывоз.",
      };
    }
    if (sub < MIN_DEL) {
      const n = MIN_DEL - sub;
      return {
        method: method,
        sub: sub,
        fee: null,
        total: null,
        ok: false,
        note: "min",
        text: "До минимальной суммы доставки не хватает " + w.HLEBNO.money(n) + ". Доставка от " + w.HLEBNO.money(MIN_DEL) + ".",
      };
    }
    if (sub < FREE_AT) {
      const n = FREE_AT - sub;
      return {
        method: method,
        sub: sub,
        fee: FEE,
        total: sub + FEE,
        ok: true,
        note: "fee",
        text: "До бесплатной доставки " + w.HLEBNO.money(n) + ". Сейчас доставка " + w.HLEBNO.money(FEE) + ".",
      };
    }
    return {
      method: method,
      sub: sub,
      fee: 0,
      total: sub,
      ok: true,
      note: "free",
      text: "Доставка бесплатно — заказ от 2\u00a0000\u00a0₽.",
    };
  }

  /* —— аккаунты (только этот браузер, демо) —— */
  function phoneDigits(value) {
    var d = String(value || "").replace(/\D/g, "");
    if (d.charAt(0) === "8") d = "7" + d.slice(1);
    if (d.charAt(0) === "7") d = d.slice(1);
    return d.slice(0, 10);
  }
  function formatPhone(value) {
    var d = phoneDigits(value);
    var out = "+7";
    if (!d.length) return out;
    out += " (" + d.slice(0, 3);
    if (d.length > 3) out += ") " + d.slice(3, 6);
    if (d.length > 6) out += "-" + d.slice(6, 8);
    if (d.length > 8) out += "-" + d.slice(8, 10);
    return out;
  }
  /* Маска ввода телефона: без висячих разделителей, Backspace не упирается в ")" / "-" */
  function localDigitsBefore(value, pos) {
    var head = String(value || "").slice(0, pos);
    var n = head.replace(/\D/g, "").length;
    if (/^\s*\+?7/.test(String(value || "")) && n > 0) n -= 1;
    else if (/^\s*8/.test(String(value || "")) && n > 0) n -= 1;
    return n;
  }
  function applyPhoneMask(input, prev) {
    var raw = input.value;
    var caret = input.selectionStart == null ? raw.length : input.selectionStart;
    var digits = phoneDigits(raw);
    var k = localDigitsBefore(raw, caret);
    var prevDigits = phoneDigits(prev || "");
    if (prev != null && raw.length < prev.length && digits.length === prevDigits.length && digits.length > 0) {
      // стёрли разделитель — стираем цифру слева от него
      if (k > 0) {
        digits = digits.slice(0, k - 1) + digits.slice(k);
        k -= 1;
      }
    }
    if (k > digits.length) k = digits.length;
    var out = formatPhone(digits);
    if (!digits.length && raw.replace(/\s/g, "") === "") out = "";
    input.value = out;
    var pos = out.length;
    if (k < digits.length) {
      var seen = 0; pos = 2;
      if (k === 0) { pos = 4 <= out.length ? 4 : out.length; }
      else for (var i = 2; i < out.length; i++) {
        if (/\d/.test(out.charAt(i))) { seen++; if (seen === k) { pos = i + 1; break; } }
      }
    }
    try { if (document.activeElement === input) input.setSelectionRange(pos, pos); } catch (e) {}
    return out;
  }
  function bindPhoneMask(input) {
    if (!input || input.dataset.masked === "1") return;
    input.dataset.masked = "1";
    var prev = input.value;
    input.addEventListener("focus", function () {
      if (!input.value) { input.value = "+7"; prev = "+7"; }
    });
    input.addEventListener("input", function () {
      prev = applyPhoneMask(input, prev);
    });
  }
  function toE164(value) {
    var d = phoneDigits(value);
    return d.length === 10 ? "+7" + d : "";
  }
  function isPhone(value) {
    return toE164(value) !== "";
  }
  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
  }
  function accounts() {
    return load(ACCOUNTS_KEY, []);
  }
  function publicUser(acc) {
    if (!acc) return null;
    return {
      id: acc.id,
      name: acc.name || "",
      phone: acc.phone || "",
      email: acc.email || "",
      address: acc.address || "",
    };
  }
  function findAccount(pred) {
    const list = accounts();
    for (let i = 0; i < list.length; i++) {
      if (pred(list[i])) return list[i];
    }
    return null;
  }
  function findByPhone(phone) {
    const n = toE164(phone);
    if (!n) return null;
    return findAccount(function (a) { return a.phone === n; });
  }
  function findByEmail(email) {
    const e = String(email || "").trim().toLowerCase();
    if (!e) return null;
    return findAccount(function (a) { return (a.email || "") === e; });
  }
  function auth() {
    const s = load(AUTH_KEY, null);
    if (!s || !s.id) return null;
    if (s.osSynced) return s;
    return publicUser(findAccount(function (a) { return a.id === s.id; }));
  }
  function setSession(id) {
    mergeGuestInto(id);
    save(AUTH_KEY, { id: id });
    w.dispatchEvent(new CustomEvent("hlebno:cart"));
    w.dispatchEvent(new CustomEvent("hlebno:auth"));
  }
  function createAccount(data) {
    const acc = {
      id: "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      name: String(data.name || "").trim(),
      phone: toE164(data.phone),
      email: String(data.email || "").trim().toLowerCase(),
      password: String(data.password || ""),
      address: String(data.address || ""),
      createdAt: Date.now(),
    };
    const list = accounts();
    list.push(acc);
    save(ACCOUNTS_KEY, list);
    setSession(acc.id);
    return publicUser(acc);
  }
  function loginByPhone(phone) {
    const acc = findByPhone(phone);
    if (!acc) return { ok: false, error: "notfound" };
    setSession(acc.id);
    return { ok: true, user: publicUser(acc), created: false };
  }
  function loginByEmail(email, password) {
    const acc = findByEmail(email);
    if (!acc || !acc.password || acc.password !== String(password || "")) {
      return { ok: false, error: "credentials" };
    }
    setSession(acc.id);
    return { ok: true, user: publicUser(acc) };
  }
  function updateProfile(fields) {
    const cur = auth();
    if (!cur) return null;
    const list = accounts();
    for (let i = 0; i < list.length; i++) {
      if (list[i].id !== cur.id) continue;
      if (fields.name != null) list[i].name = String(fields.name).trim();
      if (fields.phone != null) list[i].phone = toE164(fields.phone) || list[i].phone;
      if (fields.email != null) list[i].email = String(fields.email).trim().toLowerCase();
      if (fields.address != null) list[i].address = String(fields.address).trim();
      save(ACCOUNTS_KEY, list);
      return publicUser(list[i]);
    }
    return cur;
  }
  function logout(opts) {
    const silent = !!(opts && opts.silent);
    /* Корзина и заказы аккаунта уже лежат под его id; текущая сессия становится пустым гостем */
    if (w.HlebnoOS && typeof w.HlebnoOS.logout === "function") w.HlebnoOS.logout();
    localStorage.removeItem(AUTH_KEY);
    localStorage.removeItem("hlebno-user-v1");
    try { sessionStorage.removeItem(LAST_KEY); } catch (e) {}
    const bags = cartBags();
    bags[GUEST] = { items: {} };
    save(CARTS_KEY, bags);
    /* silent: уходим со страницы — не перерисовываем текущий экран в гостевой (иначе мелькает «Войти / Создать аккаунт»). */
    if (silent) return;
    w.dispatchEvent(new CustomEvent("hlebno:cart"));
    w.dispatchEvent(new CustomEvent("hlebno:auth"));
  }

  function orderBags() {
    migrateOrders();
    const raw = load(ORDERS_BAGS_KEY, null);
    return raw && typeof raw === "object" ? raw : {};
  }
  function orders() {
    const list = orderBags()[sessionId()];
    return Array.isArray(list) ? list : [];
  }
  function placeOrder(data) {
    const bags = orderBags();
    const id = sessionId();
    const list = Array.isArray(bags[id]) ? bags[id] : [];
    const num = 1040 + list.length + 2;
    const order = Object.assign({ id: num, at: Date.now(), userId: id, code: "A" + num }, data);
    const user = auth();
    if (user && w.HlebnoLoyalty && w.HlebnoLoyalty.applyPlace) {
      w.HlebnoLoyalty.applyPlace(user, order);
    }
    list.unshift(order);
    bags[id] = list;
    save(ORDERS_BAGS_KEY, bags);
    sessionStorage.setItem(LAST_KEY, JSON.stringify(order));
    clear();
    return order;
  }

  function settleLoyalty() {
    const user = auth();
    const L = w.HlebnoLoyalty;
    if (!user || !L || !L.creditEarn) return;
    const bags = orderBags();
    const id = sessionId();
    const list = Array.isArray(bags[id]) ? bags[id] : [];
    let changed = false;
    list.forEach(function (order) {
      if (!order || order.live || order.bonusCredited || !(order.bonusEarn > 0)) return;
      if (orderStage(order) < 3) return;
      L.creditEarn(user, order.bonusEarn);
      if (L.dropPending) L.dropPending(user, order.id);
      order.bonusCredited = true;
      changed = true;
    });
    if (changed) {
      bags[id] = list;
      save(ORDERS_BAGS_KEY, bags);
      w.dispatchEvent(new CustomEvent("hlebno:auth"));
    }
  }

  function fillPlausibleLoyalty(order) {
    if (!order || (order.bonusRedeemed != null && order.bonusEarn != null)) return false;
    const total = Number(order.total) || sumItems(order.items || []);
    const code = String(order.code || order.id);
    let redeemed = 0;
    let earn = 0;
    if (code === "A667" || order.id === 1041) {
      redeemed = 80;
      earn = 47;
    } else if (code === "A668" || order.id === 1042) {
      redeemed = 90;
      earn = 43;
    } else if (code === "A512" || order.id === 1040) {
      redeemed = 0;
      earn = 20;
    } else {
      redeemed = Math.min(50, Math.floor(total * 0.08));
      earn = Math.round(Math.max(0, total - redeemed) * 0.05);
    }
    order.bonusRedeemed = redeemed;
    order.bonusEarn = earn;
    order.bonusCredited = orderStage(order) >= 3;
    order.loyaltyPct = order.loyaltyPct || 5;
    return true;
  }
  function lastOrder() {
    try {
      return JSON.parse(sessionStorage.getItem(LAST_KEY) || "null");
    } catch (e) {
      return null;
    }
  }

  /* Демо-заказы, статусы и оценки — только для прототипа, per-аккаунт в localStorage */
  var STAGES = ["Оформлен", "Собираем", "В пути", "Доставлен"];
  var RATINGS_KEY = "hlebno-ratings-v1";
  var PICKUP_ADDR = "Точка самовывоза, набережная реки Карповки, 5";

  function orderStatusMeta(order) {
    var o = order || {};
    var isPickup = o.method === "pickup";
    var nk = Boolean(o.needsKitchen);
    var labels = isPickup
      ? (nk ? ["Оформлен", "Печём", "Готов", "Выдан"] : ["Оформлен", "Собираем", "Готов", "Выдан"])
      : (nk ? ["Оформлен", "Печём", "В пути", "Доставлен"] : ["Оформлен", "Собираем", "В пути", "Доставлен"]);
    var st = String(o.osStatus || "").toUpperCase();
    if (o.cancelled || st === "CANCELLED") {
      return { labels: labels, title: "Отменён", shortLabel: "Отменён", subtitle: "Заказ отменён", stage: -1, pct: 0, cancelled: true };
    }
    if (st === "NEW") {
      return { labels: labels, title: "Оформлен", shortLabel: "Оформлен", subtitle: "Ждёт подтверждения пекарни", stage: 0, pct: 16, cancelled: false };
    }
    if (st === "CONFIRMED" || st === "IN_PRODUCTION") {
      return {
        labels: labels,
        title: nk ? "Печём" : "Собираем",
        shortLabel: nk ? "Печём" : "Собираем",
        subtitle: nk ? "Печём и собираем ваш заказ" : "Собираем ваш заказ на витрине",
        stage: 1,
        pct: 42,
        cancelled: false,
      };
    }
    if (st === "READY") {
      if (isPickup) {
        return { labels: labels, title: "Готов к выдаче", shortLabel: "Готов", subtitle: "Можно забирать в пекарне", stage: 2, pct: 75, cancelled: false };
      }
      return { labels: labels, title: "Собран", shortLabel: "Собран", subtitle: "Заказ собран и ждёт курьера", stage: 1, pct: 55, cancelled: false };
    }
    if (st === "DELIVERING") {
      return { labels: labels, title: "В пути", shortLabel: "В пути", subtitle: "Курьер уже в пути", stage: 2, pct: 75, cancelled: false };
    }
    if (st === "DONE" || st === "DELIVERED") {
      var doneTitle = isPickup ? "Выдан" : "Доставлен";
      return { labels: labels, title: doneTitle, shortLabel: doneTitle, subtitle: "Заказ у вас, приятного аппетита", stage: 3, pct: 100, cancelled: false };
    }
    var s = orderStage(o);
    var cl = Math.max(0, Math.min(3, s));
    var fallbackSubs = [
      "Ждёт подтверждения пекарни",
      nk ? "Печём и собираем ваш заказ" : "Собираем ваш заказ на витрине",
      isPickup ? "Можно забирать в пекарне" : "Курьер уже в пути",
      "Заказ у вас, приятного аппетита",
    ];
    return {
      labels: labels,
      title: o.osStatusLabel || labels[cl] || "Оформлен",
      shortLabel: labels[cl] || "Оформлен",
      subtitle: fallbackSubs[cl],
      stage: cl,
      pct: [16, 42, 75, 100][cl],
      cancelled: false,
    };
  }

  function orderStage(order) {
    if (order && order.stage != null && order.stage >= 0 && order.stage <= 3) {
      return Number(order.stage);
    }
    var hrs = (Date.now() - ((order && order.at) || 0)) / 3600000;
    if (hrs < 1) return 0;
    if (hrs < 3) return 1;
    if (hrs < 6) return 2;
    return 3;
  }
  function formatDueAt(iso) {
    if (!iso) return null;
    var d = new Date(iso);
    if (isNaN(d.getTime())) return null;
    var tz = "Europe/Moscow";
    var hhmm = d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit", timeZone: tz });
    var keyFmt = function (dt) {
      return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(dt);
    };
    var now = new Date();
    var dKey = keyFmt(d);
    var tKey = keyFmt(now);
    var tomKey = keyFmt(new Date(now.getTime() + 86400000));
    var prefix = dKey === tKey ? "" : (dKey === tomKey ? "завтра " : d.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit", timeZone: tz }) + " ");
    return { hhmm: hhmm, prefix: prefix, label: (prefix ? prefix + "к " : "к ") + hhmm };
  }
  function orderDoneAt(order) {
    if (order && order.doneAt) return order.doneAt;
    if (order && order.dueAt) {
      var ms = new Date(order.dueAt).getTime();
      if (!isNaN(ms)) return ms;
    }
    var mins = order && order.method === "pickup" ? 20 : 45;
    return ((order && order.at) || Date.now()) + mins * 60000;
  }
  function orderEta(order) {
    if (order && order.dueAt) {
      var f = formatDueAt(order.dueAt);
      if (f) return f.prefix ? (f.prefix + f.hhmm) : f.hhmm;
    }
    var eta = order && order.eta ? order.eta : orderDoneAt(order);
    return new Date(eta).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Moscow" });
  }
  function orderById(id) {
    var want = String(id == null ? "" : id);
    var list = orders();
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].id) === want || String(list[i].code || "") === want) return list[i];
    }
    return null;
  }
  function ratingsBag() {
    var raw = load(RATINGS_KEY, null);
    return raw && typeof raw === "object" ? raw : {};
  }
  function rating(orderId) {
    var bag = ratingsBag()[sessionId()] || {};
    var v = Number(bag[String(orderId)]);
    return v >= 1 && v <= 5 ? v : 0;
  }
  function setRating(orderId, stars) {
    var all = ratingsBag();
    var id = sessionId();
    var bag = all[id] && typeof all[id] === "object" ? all[id] : {};
    var n = Number(stars);
    if (n >= 1 && n <= 5) bag[String(orderId)] = n;
    else delete bag[String(orderId)];
    all[id] = bag;
    save(RATINGS_KEY, all);
  }
  function catalogItem(id, qty) {
    var p = w.HLEBNO && w.HLEBNO.P && w.HLEBNO.P[id];
    return {
      id: id,
      qty: qty,
      price: p ? p.p : 0,
      title: p ? p.t : id,
    };
  }
  function sumItems(items) {
    return items.reduce(function (s, it) {
      return s + (it.price || 0) * (it.qty || 0);
    }, 0);
  }
  function ensureDemoOrders() {
    var user = auth();
    if (!user) return [];
    if (user.osSynced || (w.HlebnoOS && w.HlebnoOS.getToken && w.HlebnoOS.getToken())) {
      return orders();
    }
    var bags = orderBags();
    var id = sessionId();
    var list = Array.isArray(bags[id]) ? bags[id] : [];
    if (list.length) {
      var patched = false;
      list.forEach(function (o) { if (fillPlausibleLoyalty(o)) patched = true; });
      if (patched) {
        bags[id] = list;
        save(ORDERS_BAGS_KEY, bags);
      }
      settleLoyalty();
      return list;
    }
    var addr = (user.address && String(user.address).trim()) || "Санкт-Петербург, Приморский район";
    var yest = new Date();
    yest.setDate(yest.getDate() - 1);
    yest.setHours(9, 20, 0, 0);
    var yestDone = new Date(yest.getTime());
    yestDone.setHours(15, 20, 0, 0);
    var old = new Date();
    old.setDate(old.getDate() - 10);
    old.setHours(11, 5, 0, 0);
    var oldDone = new Date(old.getTime());
    oldDone.setHours(11, 40, 0, 0);
    var itemsActive = [catalogItem("croissant", 2), catalogItem("focaccia", 1), catalogItem("drink", 1)];
    var itemsDeliv = [
      catalogItem("croissant", 1),
      catalogItem("laugenbrezel", 2),
      catalogItem("breakfast", 1),
      catalogItem("salad", 1),
      catalogItem("sourdough", 1),
    ];
    var itemsPick = [catalogItem("roggenmischbrot", 1), catalogItem("bauernbrot", 1)];
    var seeded = [
      {
        id: 1042,
        code: "A668",
        at: Date.now() - 4 * 3600000,
        userId: id,
        items: itemsActive,
        method: "delivery",
        address: addr,
        fee: 0,
        sub: sumItems(itemsActive),
        total: sumItems(itemsActive) + 0.9,
        name: user.name || "",
        phone: user.phone || "",
        email: user.email || "",
        demo: true,
        demoSeed: true,
        bonusRedeemed: 90,
        bonusEarn: 43,
        bonusCredited: false,
        loyaltyPct: 5,
        loyaltyLevel: "korochka",
      },
      {
        id: 1041,
        code: "A667",
        at: yest.getTime(),
        doneAt: yestDone.getTime(),
        userId: id,
        items: itemsDeliv,
        method: "delivery",
        address: addr,
        fee: 0,
        sub: sumItems(itemsDeliv),
        total: 1011.9,
        name: user.name || "",
        phone: user.phone || "",
        email: user.email || "",
        demo: true,
        demoSeed: true,
        bonusRedeemed: 80,
        bonusEarn: 47,
        bonusCredited: true,
        loyaltyPct: 5,
        loyaltyLevel: "korochka",
      },
      {
        id: 1040,
        code: "A512",
        at: old.getTime(),
        doneAt: oldDone.getTime(),
        userId: id,
        items: itemsPick,
        method: "pickup",
        address: PICKUP_ADDR,
        fee: 0,
        sub: sumItems(itemsPick),
        total: sumItems(itemsPick),
        name: user.name || "",
        phone: user.phone || "",
        email: user.email || "",
        demo: true,
        demoSeed: true,
        bonusRedeemed: 0,
        bonusEarn: 20,
        bonusCredited: true,
        loyaltyPct: 5,
        loyaltyLevel: "korochka",
      },
    ];
    bags[id] = seeded;
    save(ORDERS_BAGS_KEY, bags);
    settleLoyalty();
    return seeded;
  }

  w.addEventListener("storage", function (e) {
    if (!e.key) return;
    if (e.key === CARTS_KEY || e.key === CART_KEY || e.key === AUTH_KEY ||
        e.key === ORDERS_BAGS_KEY || e.key === ORDERS_KEY || e.key === RATINGS_KEY ||
        e.key === "hlebno-loyalty-v1") {
      w.dispatchEvent(new CustomEvent("hlebno:cart"));
      w.dispatchEvent(new CustomEvent("hlebno:auth"));
    }
  });

  w.HlebnoCart = {
    MIN_DEL: MIN_DEL,
    FREE_AT: FREE_AT,
    FEE: FEE,
    items: items,
    lines: lines,
    count: count,
    qty: qty,
    add: add,
    setQty: setQty,
    clear: clear,
    subtotal: subtotal,
    savings: savings,
    isPrimorsky: isPrimorsky,
    quote: quote,
    auth: auth,
    formatPhone: formatPhone,
    bindPhoneMask: bindPhoneMask,
    applyPhoneMask: applyPhoneMask,
    toE164: toE164,
    isPhone: isPhone,
    isEmail: isEmail,
    findByPhone: findByPhone,
    findByEmail: findByEmail,
    createAccount: createAccount,
    loginByPhone: loginByPhone,
    loginByEmail: loginByEmail,
    updateProfile: updateProfile,
    logout: logout,
    orders: orders,
    placeOrder: placeOrder,
    lastOrder: lastOrder,
    STAGES: STAGES,
    orderStage: orderStage,
    orderStatusMeta: orderStatusMeta,
    orderEta: orderEta,
    formatDueAt: formatDueAt,
    orderDoneAt: orderDoneAt,
    orderById: orderById,
    rating: rating,
    setRating: setRating,
    ensureDemoOrders: ensureDemoOrders,
    settleLoyalty: settleLoyalty,
    PICKUP_ADDR: PICKUP_ADDR,
  };
})(window);
