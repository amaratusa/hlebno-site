(function (w) {
  const MIN_DEL = 700;
  const FREE_AT = 2000;
  const FEE = 349;
  const CART_KEY = "hlebno-cart-v1";
  const AUTH_KEY = "hlebno-auth-v1";
  const ACCOUNTS_KEY = "hlebno-accounts-v1";
  const ORDERS_KEY = "hlebno-orders-v1";
  const LAST_KEY = "hlebno-last-order";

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

  function items() {
    const raw = load(CART_KEY, {});
    return raw.items && typeof raw.items === "object" ? raw.items : {};
  }
  function setItems(map) {
    save(CART_KEY, { items: map });
    w.dispatchEvent(new CustomEvent("hlebno:cart"));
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

  function isPrimorsky(address) {
    const t = (address || "").toLowerCase().replace(/ё/g, "е");
    if (!t.trim()) return false;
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
    if (d.length >= 3) out += ")";
    if (d.length > 3) out += " " + d.slice(3, 6);
    if (d.length > 6) out += "-" + d.slice(6, 8);
    if (d.length > 8) out += "-" + d.slice(8, 10);
    return out;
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
    return publicUser(findAccount(function (a) { return a.id === s.id; }));
  }
  function setSession(id) {
    save(AUTH_KEY, { id: id });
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
  function logout() {
    localStorage.removeItem(AUTH_KEY);
  }

  function orders() {
    return load(ORDERS_KEY, []);
  }
  function placeOrder(data) {
    const list = orders();
    const num = 1040 + list.length + 2;
    const order = Object.assign({ id: num, at: Date.now() }, data);
    list.unshift(order);
    save(ORDERS_KEY, list);
    sessionStorage.setItem(LAST_KEY, JSON.stringify(order));
    clear();
    return order;
  }
  function lastOrder() {
    try {
      return JSON.parse(sessionStorage.getItem(LAST_KEY) || "null");
    } catch (e) {
      return null;
    }
  }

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
    isPrimorsky: isPrimorsky,
    quote: quote,
    auth: auth,
    formatPhone: formatPhone,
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
  };
})(window);
