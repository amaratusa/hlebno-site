(function (w) {
  const MIN_DEL = 700;
  const FREE_AT = 2000;
  const FEE = 349;
  const CART_KEY = "hlebno-cart-v1";
  const AUTH_KEY = "hlebno-auth-v1";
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

  function auth() {
    return load(AUTH_KEY, null);
  }
  function login(email, name) {
    save(AUTH_KEY, { email: email, name: name || "Анна И." });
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
    add: add,
    setQty: setQty,
    clear: clear,
    subtotal: subtotal,
    isPrimorsky: isPrimorsky,
    quote: quote,
    auth: auth,
    login: login,
    logout: logout,
    orders: orders,
    placeOrder: placeOrder,
    lastOrder: lastOrder,
  };
})(window);
