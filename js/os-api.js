/* Живая связка витрины ладно. с тестовым стендом ладно. OS (hlebno-os-qa). */
(function (w) {
  const API_BASE = "https://hlebno-os-qa.vercel.app/api/v1/site";
  const TOKEN_KEY = "hlebno-os-token-v1";
  const AUTH_KEY = "hlebno-auth-v1";
  const ACCOUNTS_KEY = "hlebno-accounts-v1";
  const ORDERS_BAGS_KEY = "hlebno-orders-by-user-v1";
  const LAST_KEY = "hlebno-last-order";
  const LOYALTY_KEY = "hlebno-loyalty-v1";

  let catalogLoaded = false;
  let catalogPromise = null;

  function getToken() {
    try { return localStorage.getItem(TOKEN_KEY) || ""; } catch (e) { return ""; }
  }
  function setToken(t) {
    try {
      if (t) localStorage.setItem(TOKEN_KEY, t);
      else localStorage.removeItem(TOKEN_KEY);
    } catch (e) { /* ignore */ }
  }
  function loadJson(key, fb) {
    try {
      const v = JSON.parse(localStorage.getItem(key) || "null");
      return v == null ? fb : v;
    } catch (e) { return fb; }
  }
  function saveJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* ignore */ }
  }

  async function api(path, opts) {
    const o = opts || {};
    const headers = Object.assign({ "Content-Type": "application/json" }, o.headers || {});
    const tok = getToken();
    if (tok && !headers.Authorization) headers.Authorization = "Bearer " + tok;
    const res = await fetch(API_BASE + path, {
      method: o.method || "GET",
      headers: headers,
      body: o.body != null ? JSON.stringify(o.body) : undefined,
      mode: "cors",
    });
    const data = await res.json().catch(function () { return {}; });
    if (!res.ok) {
      const err = new Error(data && data.error ? data.error : "Ошибка сервера (" + res.status + ")");
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  function mapOsUser(u) {
    if (!u) return null;
    return {
      id: u.id,
      customerId: u.customerId,
      name: u.name || "",
      email: u.email || "",
      phone: u.phone || "",
      cardNumber: u.cardNumber || "",
      bonusBalance: Number(u.bonusBalance || 0),
      totalSpent: Number(u.totalSpent || 0),
      tier: u.tier || null,
      osSynced: true,
    };
  }

  function mapOsOrder(o) {
    if (!o) return null;
    const createdMs = o.createdAt ? new Date(o.createdAt).getTime() : Date.now();
    return {
      id: o.number || o.id,
      osId: o.id,
      osNumber: o.number,
      code: o.code || ("LD-" + o.number),
      at: createdMs,
      doneAt: o.status === "DONE" && o.updatedAt ? new Date(o.updatedAt).getTime() : null,
      stage: typeof o.stage === "number" ? Math.max(0, o.stage) : 0,
      osStatus: o.status,
      osStatusLabel: o.statusLabel || o.status,
      cancelled: o.status === "CANCELLED",
      method: o.method || "delivery",
      address: o.address || "",
      name: o.name || "",
      phone: o.phone || "",
      comment: o.comment || "",
      pay: o.comment ? String(o.comment).split(" · ")[0] : "При получении",
      sub: Number(o.subtotal || 0),
      fee: Number(o.deliveryFee || 0),
      discount: Number(o.discount || 0),
      total: Number(o.total || 0),
      bonusRedeemed: Number(o.bonusRedeemed || 0),
      bonusEarn: Number(o.bonusEarned || 0),
      bonusCredited: !!o.bonusCredited,
      trackingToken: o.trackingToken || "",
      items: Array.isArray(o.items) ? o.items.map(function (it) {
        return {
          id: it.slug || it.productId || "",
          slug: it.slug || "",
          title: it.title || it.name || "",
          qty: Number(it.qty || 1),
          price: Number(it.price || 0),
        };
      }) : [],
      live: true,
      demo: false,
    };
  }

  function applyUserState(u) {
    if (!u) return;
    const mapped = mapOsUser(u);
    const accs = loadJson(ACCOUNTS_KEY, []);
    const list = Array.isArray(accs) ? accs : [];
    const idx = list.findIndex(function (a) { return a && a.id === mapped.id; });
    if (idx >= 0) list[idx] = Object.assign({}, list[idx], mapped);
    else list.push(mapped);
    saveJson(ACCOUNTS_KEY, list);
    saveJson(AUTH_KEY, mapped);
    const allLoy = loadJson(LOYALTY_KEY, {});
    const last4 = String(mapped.cardNumber || mapped.id).slice(-4);
    allLoy[mapped.id] = {
      spend: mapped.totalSpent,
      bonus: mapped.bonusBalance,
      last4: last4,
      cardNumber: mapped.cardNumber,
      live: true,
    };
    saveJson(LOYALTY_KEY, allLoy);
    w.dispatchEvent(new CustomEvent("hlebno:auth"));
    w.dispatchEvent(new CustomEvent("hlebno:loyalty"));
    w.dispatchEvent(new CustomEvent("hlebno:cart"));
  }

  function applyOrdersState(userId, osOrders) {
    if (!userId || !Array.isArray(osOrders)) return;
    const bags = loadJson(ORDERS_BAGS_KEY, {});
    bags[userId] = osOrders.map(mapOsOrder);
    saveJson(ORDERS_BAGS_KEY, bags);
    w.dispatchEvent(new CustomEvent("hlebno:orders"));
  }

  function upsertSingleOrder(osOrder) {
    const mapped = mapOsOrder(osOrder);
    if (!mapped) return null;
    const auth = loadJson(AUTH_KEY, null);
    const uid = auth && auth.id ? auth.id : "guest";
    const bags = loadJson(ORDERS_BAGS_KEY, {});
    const list = Array.isArray(bags[uid]) ? bags[uid] : [];
    const idx = list.findIndex(function (x) {
      return String(x.osId || x.id) === String(mapped.osId || mapped.id) || String(x.id) === String(mapped.id);
    });
    if (idx >= 0) list[idx] = mapped;
    else list.unshift(mapped);
    bags[uid] = list;
    saveJson(ORDERS_BAGS_KEY, bags);
    try { sessionStorage.setItem(LAST_KEY, JSON.stringify(mapped)); } catch (e) { /* ignore */ }
    w.dispatchEvent(new CustomEvent("hlebno:orders"));
    return mapped;
  }

  async function fetchCatalog() {
    if (catalogPromise) return catalogPromise;
    catalogPromise = api("/catalog").then(function (data) {
      if (data && Array.isArray(data.products) && w.HLEBNO && w.HLEBNO.P) {
        data.products.forEach(function (item) {
          const local = w.HLEBNO.P[item.slug];
          if (local) {
            local.p = item.price;
            local.st = item.status;
            local.stock = item.stock;
            local.inStock = item.inStock;
            local.osId = item.id;
            local.osSynced = true;
            local.examplePrice = false;
          }
        });
        catalogLoaded = true;
        w.dispatchEvent(new CustomEvent("hlebno:catalog", { detail: data }));
        w.dispatchEvent(new CustomEvent("hlebno:cart"));
      }
      return data;
    }).catch(function () {
      catalogPromise = null;
      return null;
    });
    return catalogPromise;
  }

  async function syncSession() {
    const tok = getToken();
    if (!tok) return null;
    try {
      const me = await api("/auth/me");
      if (!me || !me.user) {
        setToken("");
        return null;
      }
      applyUserState(me.user);
      const ord = await api("/orders").catch(function () { return null; });
      if (ord && Array.isArray(ord.orders)) {
        applyOrdersState(me.user.id, ord.orders);
      }
      if (ord && ord.user) applyUserState(ord.user);
      return me.user;
    } catch (e) {
      if (e && e.status === 401) setToken("");
      return null;
    }
  }

  async function register(payload) {
    try {
      const data = await api("/auth/register", { method: "POST", body: payload });
      setToken(data.token);
      applyUserState(data.user);
      applyOrdersState(data.user.id, []);
      return { ok: true, user: data.user, welcomeBonus: data.welcomeBonus || 0 };
    } catch (e) {
      return { ok: false, error: (e && e.message) || "Не удалось зарегистрироваться" };
    }
  }

  async function login(payload) {
    try {
      const data = await api("/auth/login", { method: "POST", body: payload });
      setToken(data.token);
      applyUserState(data.user);
      const ord = await api("/orders").catch(function () { return null; });
      if (ord && Array.isArray(ord.orders)) applyOrdersState(data.user.id, ord.orders);
      return { ok: true, user: data.user };
    } catch (e) {
      return { ok: false, error: (e && e.message) || "Неверный логин или пароль" };
    }
  }

  async function logout() {
    const tok = getToken();
    setToken("");
    if (tok) {
      fetch(API_BASE + "/auth/logout", {
        method: "POST",
        headers: { Authorization: "Bearer " + tok },
        mode: "cors",
      }).catch(function () {});
    }
  }

  async function createOrder(payload) {
    try {
      const data = await api("/orders", { method: "POST", body: payload });
      if (data.user) applyUserState(data.user);
      const mapped = upsertSingleOrder(data.order);
      return { ok: true, order: mapped, raw: data.order, user: data.user };
    } catch (e) {
      return { ok: false, error: (e && e.message) || "Не удалось оформить заказ" };
    }
  }

  async function refreshOrder(idOrNumber, opts) {
    const q = new URLSearchParams();
    if (opts && opts.token) q.set("token", opts.token);
    if (opts && opts.phone) q.set("phone", opts.phone);
    const qs = q.toString() ? "?" + q.toString() : "";
    try {
      const data = await api("/orders/" + encodeURIComponent(String(idOrNumber)) + qs);
      const mapped = upsertSingleOrder(data.order);
      if (getToken()) await syncSession();
      return { ok: true, order: mapped };
    } catch (e) {
      return { ok: false, error: (e && e.message) || "Не удалось обновить статус" };
    }
  }

  w.HlebnoOS = {
    API_BASE: API_BASE,
    getToken: getToken,
    fetchCatalog: fetchCatalog,
    syncSession: syncSession,
    register: register,
    login: login,
    logout: logout,
    createOrder: createOrder,
    refreshOrder: refreshOrder,
    isCatalogLoaded: function () { return catalogLoaded; },
  };

  /* Автоматическая синхронизация витрины и сессии при загрузке любой страницы */
  fetchCatalog();
  if (getToken()) syncSession();
})(window);
