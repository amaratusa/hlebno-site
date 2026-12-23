/* Живая связка витрины ладно. с тестовым стендом ладно. OS (hlebno-os-qa). */
(function (w) {
  const API_BASE = "https://hlebno-os-qa.vercel.app/api/v1/site";
  const TOKEN_KEY = "hlebno-os-token-v1";
  const AUTH_KEY = "hlebno-auth-v1";
  const ACCOUNTS_KEY = "hlebno-accounts-v1";
  const ORDERS_BAGS_KEY = "hlebno-orders-by-user-v1";
  const LAST_KEY = "hlebno-last-order";
  const LOYALTY_KEY = "hlebno-loyalty-v1";
  const CARTS_KEY = "hlebno-carts-v1";
  const LEGACY_USER_KEY = "hlebno-user-v1";
  let phoneAutoSyncPromise = null;
  let lastPhoneAutoSyncErrAt = 0;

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
      cache: "no-store",
      signal: o.signal,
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

  function mapTelegram(t) {
    if (!t || !t.linked) return { linked: false, username: null, firstName: null, linkedAt: null };
    return {
      linked: true,
      username: t.username ? String(t.username).replace(/^@/, "") : null,
      firstName: t.firstName || null,
      linkedAt: t.linkedAt || null,
    };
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
      telegram: mapTelegram(u.telegram),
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
      dueAt: o.dueAt || null,
      doneAt: o.status === "DONE" && o.updatedAt ? new Date(o.updatedAt).getTime() : null,
      updatedAt: o.updatedAt ? new Date(o.updatedAt).getTime() : createdMs,
      review: o.review ? { id: o.review.id, score: Number(o.review.score), tags: Array.isArray(o.review.tags) ? o.review.tags : [], comment: o.review.comment || "", createdAt: o.review.createdAt || "" } : null,
      stage: typeof o.stage === "number" ? Math.max(0, o.stage) : 0,
      needsKitchen: Boolean(o.needsKitchen),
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
      tracking: o.tracking && typeof o.tracking === "object" ? o.tracking : { visible: false },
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

  function phoneLast10(p) {
    const d = String(p || "").replace(/\D/g, "");
    if (d.length === 11 && (d[0] === "7" || d[0] === "8")) return d.slice(1);
    if (d.length === 10) return d;
    return "";
  }

  function migrateCartId(fromId, toId) {
    if (!fromId || !toId || fromId === toId) return;
    const bags = loadJson(CARTS_KEY, null);
    if (!bags || typeof bags !== "object") return;
    const src = bags[fromId];
    if (!src || !src.items || !Object.keys(src.items).length) return;
    const dst = bags[toId] && bags[toId].items ? bags[toId] : { items: {} };
    Object.keys(src.items).forEach(function (k) {
      const q = Number(src.items[k]) || 0;
      if (q > 0) dst.items[k] = (Number(dst.items[k]) || 0) + q;
    });
    bags[toId] = dst;
    delete bags[fromId];
    saveJson(CARTS_KEY, bags);
  }

  function applyUserState(u) {
    if (!u) return;
    const prevAuth = loadJson(AUTH_KEY, null);
    const mapped = mapOsUser(u);
    if (prevAuth && prevAuth.id && prevAuth.id !== mapped.id) {
      migrateCartId(prevAuth.id, mapped.id);
    }
    const accs = loadJson(ACCOUNTS_KEY, []);
    const list = Array.isArray(accs) ? accs : [];
    const p10 = phoneLast10(mapped.phone);
    let idx = list.findIndex(function (a) { return a && a.id === mapped.id; });
    if (idx < 0 && p10) {
      idx = list.findIndex(function (a) { return a && phoneLast10(a.phone) === p10; });
    }
    if (idx >= 0) {
      if (list[idx] && list[idx].id && list[idx].id !== mapped.id) {
        migrateCartId(list[idx].id, mapped.id);
      }
      list[idx] = Object.assign({}, list[idx], mapped);
    } else {
      list.push(mapped);
    }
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

  function upsertSingleOrder(osOrder, opts) {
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
    try {
      const last = JSON.parse(sessionStorage.getItem(LAST_KEY) || "null");
      const sameLast = last && (String(last.osId || last.id) === String(mapped.osId || mapped.id) || String(last.id) === String(mapped.id));
      if (!(opts && opts.keepLast) || sameLast || !last) sessionStorage.setItem(LAST_KEY, JSON.stringify(mapped));
    } catch (e) { /* ignore */ }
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

  function readLocalPhoneCandidate() {
    let cand = null;
    try {
      if (w.HlebnoCart && typeof w.HlebnoCart.auth === "function") {
        cand = w.HlebnoCart.auth();
      }
    } catch (e) { /* ignore */ }
    if (!cand || !cand.phone) {
      const rawAuth = loadJson(AUTH_KEY, null);
      if (rawAuth && rawAuth.phone) {
        cand = rawAuth;
      } else if (rawAuth && rawAuth.id) {
        const list = loadJson(ACCOUNTS_KEY, []);
        if (Array.isArray(list)) {
          const found = list.find(function (a) { return a && a.id === rawAuth.id; });
          if (found && found.phone) cand = found;
        }
      }
    }
    if (!cand || !cand.phone) {
      const legacy = loadJson(LEGACY_USER_KEY, null);
      if (legacy && legacy.phone) cand = legacy;
    }
    if (!cand || !phoneLast10(cand.phone)) return null;
    return { phone: String(cand.phone), name: String(cand.name || "").trim() };
  }

  async function requestTelegramCode(payload) {
    try {
      const data = await api("/auth/telegram/request", {
        method: "POST",
        body: {
          phone: payload && payload.phone ? String(payload.phone) : "",
          name: payload && payload.name ? String(payload.name).trim() : undefined,
        },
      });
      return {
        ok: true,
        mode: data.mode,
        challengeId: data.challengeId,
        botUsername: data.botUsername || "ladno_agent",
        deepLink: data.deepLink || "",
        expiresInSec: data.expiresInSec || 600,
      };
    } catch (e) {
      return { ok: false, error: (e && e.message) || "Не удалось запросить код в Telegram" };
    }
  }

  async function getTelegramAuthStatus(challengeId) {
    try {
      if (!challengeId) return { ok: false, status: "expired" };
      const data = await api("/auth/telegram/status?challengeId=" + encodeURIComponent(String(challengeId)));
      return { ok: true, status: (data && data.status) || "pending" };
    } catch (e) {
      return { ok: false, status: "pending" };
    }
  }

  async function verifyTelegramCode(payload) {
    try {
      const data = await api("/auth/telegram/verify", {
        method: "POST",
        body: {
          phone: payload && payload.phone ? String(payload.phone) : "",
          code: payload && payload.code ? String(payload.code) : "",
          name: payload && payload.name ? String(payload.name).trim() : undefined,
        },
      });
      setToken(data.token);
      applyUserState(data.user);
      const ord = await api("/orders").catch(function () { return null; });
      if (ord && Array.isArray(ord.orders)) applyOrdersState(data.user.id, ord.orders);
      if (ord && ord.user) applyUserState(ord.user);
      return { ok: true, user: data.user, created: Boolean(data.created), welcomeBonus: data.welcomeBonus || 0 };
    } catch (e) {
      return { ok: false, error: (e && e.message) || "Неверный код. Проверьте сообщение в Telegram." };
    }
  }

  async function updateName(name) {
    try {
      const data = await api("/auth/me", {
        method: "POST",
        body: { name: String(name || "").trim() },
      });
      if (data && data.user) applyUserState(data.user);
      return { ok: true, user: data && data.user ? data.user : null };
    } catch (e) {
      return { ok: false, error: (e && e.message) || "Не удалось сохранить имя" };
    }
  }

  async function loginByPhone(payload) {
    return verifyTelegramCode(payload);
  }

  async function autoSyncPhoneSession() {
    return null;
  }

  async function syncSession() {
    const tok = getToken();
    if (!tok) return autoSyncPhoneSession();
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
        keepalive: true,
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

  function applyOrderReviewCache(orderIdOrOsId, review) {
    if (!review) return;
    const keyStr = String(orderIdOrOsId);
    const bags = loadJson(ORDERS_BAGS_KEY, {});
    let changed = false;
    Object.keys(bags).forEach(function (k) {
      if (!Array.isArray(bags[k])) return;
      bags[k] = bags[k].map(function (o) {
        if (o && (String(o.id) === keyStr || String(o.osId) === keyStr || String(o.osNumber) === keyStr)) {
          changed = true;
          return Object.assign({}, o, { review: review });
        }
        return o;
      });
    });
    if (changed) saveJson(ORDERS_BAGS_KEY, bags);
    try {
      const last = JSON.parse(sessionStorage.getItem(LAST_KEY) || "null");
      if (last && (String(last.id) === keyStr || String(last.osId) === keyStr || String(last.osNumber) === keyStr)) {
        last.review = review;
        sessionStorage.setItem(LAST_KEY, JSON.stringify(last));
      }
    } catch (e) { /* ignore */ }
    w.dispatchEvent(new CustomEvent("hlebno:orders"));
  }

  async function submitReview(order, payload) {
    if (!order) return { ok: false, error: "Заказ не найден" };
    const targetId = order.osId || order.osNumber || order.id;
    const q = new URLSearchParams();
    if (!getToken() && order.trackingToken) q.set("token", order.trackingToken);
    const qs = q.toString() ? "?" + q.toString() : "";
    try {
      const data = await api("/orders/" + encodeURIComponent(String(targetId)) + "/review" + qs, {
        method: "POST",
        body: {
          score: Number(payload.score),
          tags: Array.isArray(payload.tags) ? payload.tags : [],
          comment: payload.comment ? String(payload.comment).trim() : "",
        },
      });
      if (data && data.review) {
        applyOrderReviewCache(targetId, data.review);
        return { ok: true, review: data.review, alreadyReviewed: false };
      }
      return { ok: false, error: "Не удалось сохранить отзыв" };
    } catch (e) {
      if (e && e.status === 409 && e.data && e.data.review) {
        applyOrderReviewCache(targetId, e.data.review);
        return { ok: true, review: e.data.review, alreadyReviewed: true };
      }
      return { ok: false, error: (e && e.message) || "Не удалось отправить отзыв" };
    }
  }

  async function refreshOrder(idOrNumber, opts) {
    const q = new URLSearchParams();
    if (opts && opts.token) q.set("token", opts.token);
    if (opts && opts.phone) q.set("phone", opts.phone);
    const qs = q.toString() ? "?" + q.toString() : "";
    try {
      const data = await api("/orders/" + encodeURIComponent(String(idOrNumber)) + qs);
      if (data && data.user) applyUserState(data.user);
      const mapped = upsertSingleOrder(data.order);
      if (getToken()) await syncSession();
      return { ok: true, order: mapped };
    } catch (e) {
      return { ok: false, error: (e && e.message) || "Не удалось обновить статус" };
    }
  }


  /* —— Автообновление статуса заказов (без кнопки «Обновить статус») ——
     На страницах со статусом заказа (кабинет/заказы profile.html, страница заказа order.html,
     «Заказ принят» success.html) раз в 8 с тихо запрашиваем ладно. OS, пока есть хотя бы один
     активный заказ. DOM перерисовывается только если статус или данные реально изменились. */
  const POLL_MS = 8000;
  const POLL_TIMEOUT_MS = 7000;
  let pollTimer = null;
  let pollInFlight = false;
  let pollEnabled = false;

  function isOrderStatusPage() {
    return !!(
      document.body.classList.contains("home") ||
      document.querySelector("[data-cabinet]") ||
      document.querySelector("[data-order-page]") ||
      document.querySelector("[data-success]")
    );
  }
  function isFinalOrder(o) {
    if (!o) return true;
    const s = o.osStatus || o.status || "";
    return s === "DONE" || s === "CANCELLED" || !!o.cancelled;
  }
  function readLast() {
    try { return JSON.parse(sessionStorage.getItem(LAST_KEY) || "null"); } catch (e) { return null; }
  }
  function currentUserId() {
    const a = loadJson(AUTH_KEY, null);
    return a && a.id ? a.id : "";
  }
  /* Заказы, статус которых показан на текущей странице */
  function watchedOrders() {
    const uid = currentUserId();
    const bags = loadJson(ORDERS_BAGS_KEY, {});
    const bagKey = uid || "guest";
    const list = Array.isArray(bags[bagKey]) ? bags[bagKey].slice() : [];
    if (document.querySelector("[data-success]") || document.body.classList.contains("home")) {
      const last = readLast();
      if (last && !list.some(function (x) { return String(x.osId || x.id) === String(last.osId || last.id); })) list.push(last);
      return list.filter(function (o) { return o && o.live; });
    }
    if (document.querySelector("[data-order-page]")) {
      const want = String(new URLSearchParams(location.search).get("id") || "");
      const one = list.find(function (x) { return String(x.id) === want || String(x.code || "") === want; });
      if (one) return one.live ? [one] : [];
      const last = readLast();
      if (last && last.live && (String(last.id) === want || String(last.code || "") === want)) return [last];
      return [];
    }
    return list.filter(function (o) { return o && o.live; });
  }
  function hasActiveWatched() {
    return watchedOrders().some(function (o) { return !isFinalOrder(o); });
  }
  function trackingSig(t) {
    if (!t || !t.visible) return "0";
    const c = t.courier;
    const cSig = c && typeof c.lat === "number" && typeof c.lng === "number"
      ? [c.lat.toFixed(5), c.lng.toFixed(5), c.stale ? 1 : 0, c.updatedAt || ""].join(",")
      : "none";
    const d = t.destination;
    const dSig = d && typeof d.lat === "number" && typeof d.lng === "number"
      ? d.lat.toFixed(5) + "," + d.lng.toFixed(5)
      : "none";
    const out = t.outlet;
    const oSig = out && typeof out.lat === "number" && typeof out.lng === "number"
      ? out.lat.toFixed(5) + "," + out.lng.toFixed(5)
      : "none";
    return ["1", t.deliveryStatus || "", cSig, dSig, oSig].join("/");
  }
  function orderSig(o) {
    if (!o) return "";
    return [o.osId || o.id, o.osStatus || "", o.osStatusLabel || "", o.stage, o.cancelled ? 1 : 0,
      o.bonusCredited ? 1 : 0, o.bonusEarn || 0, o.doneAt || "", o.dueAt || "", o.total || 0,
      o.review ? o.review.score + ":" + (o.review.createdAt || "") : "",
      trackingSig(o.tracking)].join(":");
  }
  function listSig(list) {
    return (list || []).map(orderSig).sort().join("|");
  }
  function userSig(u) {
    if (!u) return "";
    const m = mapOsUser(u);
    return [m.bonusBalance, m.totalSpent, JSON.stringify(m.tier || null), m.name, m.phone].join(":");
  }

  async function pollFetch(path, auth) {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const t = ctrl ? setTimeout(function () { ctrl.abort(); }, POLL_TIMEOUT_MS) : null;
    try {
      const headers = { "Content-Type": "application/json" };
      const tok = getToken();
      if (auth && tok) headers.Authorization = "Bearer " + tok;
      const res = await fetch(API_BASE + path, {
        method: "GET", headers: headers, mode: "cors", cache: "no-store",
        signal: ctrl ? ctrl.signal : undefined,
      });
      const data = await res.json().catch(function () { return {}; });
      if (!res.ok) { const err = new Error("poll " + res.status); err.status = res.status; throw err; }
      return data;
    } finally {
      if (t) clearTimeout(t);
    }
  }

  function stopOrderPolling() {
    pollEnabled = false;
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
  }
  function armOrderPolling() {
    pollEnabled = true;
    if (!pollTimer && document.visibilityState !== "hidden") {
      pollTimer = setInterval(function () { pollOrdersOnce(); }, POLL_MS);
    }
  }

  function applyPolledList(uid, osOrders, user) {
    const bags = loadJson(ORDERS_BAGS_KEY, {});
    const cur = Array.isArray(bags[uid]) ? bags[uid] : [];
    const next = osOrders.map(mapOsOrder);
    /* Заказ, которого нет в списке аккаунта (оформлен гостем / на другой профиль), не теряем:
       его статус дальше подтягиваем по trackingToken */
    cur.forEach(function (o) {
      if (!o || !o.live || !o.trackingToken || isFinalOrder(o)) return;
      const has = next.some(function (x) { return String(x.osId || x.id) === String(o.osId || o.id); });
      if (!has) next.push(o);
    });
    const changed = listSig(cur) !== listSig(next);
    if (changed) {
      bags[uid] = next;
      saveJson(ORDERS_BAGS_KEY, bags);
      try {
        const last = readLast();
        if (last) {
          const m = next.find(function (x) {
            return String(x.osId || x.id) === String(last.osId || last.id) || String(x.id) === String(last.id);
          });
          if (m && orderSig(m) !== orderSig(last)) sessionStorage.setItem(LAST_KEY, JSON.stringify(m));
        }
      } catch (e) { /* ignore */ }
    }
    const mappedPolled = user ? mapOsUser(user) : null;
    const loyRec = mappedPolled ? (loadJson(LOYALTY_KEY, {}) || {})[mappedPolled.id] : null;
    const loyOutOfSync = !!mappedPolled && (!loyRec || Number(loyRec.bonus) !== mappedPolled.bonusBalance || Number(loyRec.spend) !== mappedPolled.totalSpent);
    const userChanged = !!user && (userSig(loadJson(AUTH_KEY, null)) !== userSig(user) || loyOutOfSync);
    if (userChanged) applyUserState(user);
    if (changed) w.dispatchEvent(new CustomEvent("hlebno:orders"));
    return changed;
  }

  async function pollOrdersOnce() {
    if (!pollEnabled || pollInFlight) return;
    if (document.visibilityState === "hidden") return;
    if (!hasActiveWatched()) { stopOrderPolling(); return; }
    pollInFlight = true;
    try {
      const tok = getToken();
      const uid = currentUserId();
      let accountIds = null;
      if (tok && uid) {
        try {
          const data = await pollFetch("/orders", true);
          if (data && Array.isArray(data.orders)) {
            accountIds = data.orders.map(function (x) { return String(x.id); });
            applyPolledList(uid, data.orders, data.user);
          }
        } catch (e) {
          /* Сессия истекла: не застреваем на старом статусе, дальше идём по trackingToken */
          if (e && e.status === 401) setToken("");
        }
      }
      /* Заказы, не покрытые списком аккаунта, — по одному через trackingToken */
      const rest = watchedOrders().filter(function (o) {
        if (isFinalOrder(o) || !o.trackingToken) return false;
        return !accountIds || accountIds.indexOf(String(o.osId || "")) < 0;
      }).slice(0, 3);
      for (let i = 0; i < rest.length; i++) {
        const o = rest[i];
        try {
          const data = await pollFetch("/orders/" + encodeURIComponent(String(o.osNumber || o.id)) +
            "?token=" + encodeURIComponent(o.trackingToken), false);
          if (data && data.order && orderSig(mapOsOrder(data.order)) !== orderSig(o)) {
            upsertSingleOrder(data.order, { keepLast: true });
            if (data.order.status === "DONE" && getToken()) refreshSessionThrottled();
          }
        } catch (e) { /* молча пробуем на следующем тике */ }
      }
    } finally {
      pollInFlight = false;
    }
    if (pollEnabled && !hasActiveWatched()) stopOrderPolling();
  }

  function startOrderPolling() {
    if (!isOrderStatusPage()) return;
    if (!hasActiveWatched()) return;
    armOrderPolling();
    pollOrdersOnce();
  }
  function resumeOrderPolling() {
    if (!isOrderStatusPage()) return;
    if (document.visibilityState === "hidden") return;
    if (!hasActiveWatched()) { stopOrderPolling(); return; }
    armOrderPolling();
    pollOrdersOnce();
  }
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") {
      if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
    } else {
      if (isOrderStatusPage()) resumeOrderPolling();
      refreshSessionThrottled();
    }
  });
  let lastSessionSyncAt = 0;
  function refreshSessionThrottled() {
    if (!getToken() && !readLocalPhoneCandidate()) return;
    const now = Date.now();
    if (now - lastSessionSyncAt < 4000) return;
    lastSessionSyncAt = now;
    Promise.resolve(syncSession()).catch(function () {});
  }
  w.addEventListener("focus", function () {
    if (pollEnabled || hasActiveWatched()) resumeOrderPolling();
    refreshSessionThrottled();
  });
  w.addEventListener("pageshow", function (e) {
    if (e.persisted) {
      resumeOrderPolling();
      refreshSessionThrottled();
    }
  });
  /* Выход из аккаунта / вход — пересчитать, нужен ли опрос */
  w.addEventListener("hlebno:auth", function () {
    if (!isOrderStatusPage()) return;
    if (!hasActiveWatched()) stopOrderPolling();
    else startOrderPolling();
  });
  w.addEventListener("storage", function (e) {
    if (e.key === AUTH_KEY && !e.newValue) stopOrderPolling();
  });

  let addressConfigPromise = null;
  function getAddressConfig(force) {
    if (!force && addressConfigPromise) return addressConfigPromise;
    addressConfigPromise = api("/address/config").catch(function () {
      addressConfigPromise = null;
      return null;
    });
    return addressConfigPromise;
  }

  function suggestAddress(query, count, signal) {
    return api("/address/suggest", {
      method: "POST",
      body: { query: String(query || ""), count: count || 6 },
      signal: signal,
    });
  }

  function geolocateAddress(lat, lon, signal) {
    return api("/address/geolocate", {
      method: "POST",
      body: { lat: Number(lat), lon: Number(lon) },
      signal: signal,
    });
  }

  w.HlebnoOS = {
    API_BASE: API_BASE,
    getToken: getToken,
    fetchCatalog: fetchCatalog,
    syncSession: syncSession,
    register: register,
    login: login,
    requestTelegramCode: requestTelegramCode,
    getTelegramAuthStatus: getTelegramAuthStatus,
    verifyTelegramCode: verifyTelegramCode,
    updateName: updateName,
    loginByPhone: loginByPhone,
    autoSyncPhoneSession: autoSyncPhoneSession,
    logout: logout,
    createOrder: createOrder,
    refreshOrder: refreshOrder,
    submitReview: submitReview,
    startOrderPolling: startOrderPolling,
    stopOrderPolling: stopOrderPolling,
    pollOrdersOnce: pollOrdersOnce,
    getAddressConfig: getAddressConfig,
    suggestAddress: suggestAddress,
    geolocateAddress: geolocateAddress,
    isCatalogLoaded: function () { return catalogLoaded; },
  };

  /* Автоматическая синхронизация витрины и сессии при загрузке любой страницы */
  fetchCatalog();
  if (getToken() || readLocalPhoneCandidate()) {
    Promise.resolve(syncSession()).catch(function () { return null; }).then(startOrderPolling);
  } else {
    startOrderPolling();
  }
})(window);
