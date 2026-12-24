/* ладно. — service worker (PWA).
   Правила безопасности:
   - кэшируются только GET-запросы своего origin к статике и HTML-навигации;
   - /api/*, чужие origin (ладно. OS QA, DaData, тайлы карт и т.д.) и любые POST/PATCH/PUT/DELETE не перехватываются;
   - HTML-страницы: сначала сеть, при отсутствии сети — /offline.html (устаревшие страницы оформления/кабинета не отдаются);
   - JS/CSS: сначала сеть, при отсутствии сети — кэш; шрифты/картинки: stale-while-revalidate;
   - при активации удаляются старые кэши ladno-*, новая версия сразу берёт управление. */
"use strict";

const VERSION = "v2";
const SHELL_CACHE = "ladno-shell-" + VERSION;
const STATIC_CACHE = "ladno-static-" + VERSION;
const KEEP = [SHELL_CACHE, STATIC_CACHE];
const OFFLINE_URL = "/offline.html";
// Vercel с cleanUrls перенаправляет /offline.html → /offline, поэтому кэшируем и чистый адрес.
const OFFLINE_CLEAN_URL = "/offline";

const PRECACHE = [
  OFFLINE_URL,
  OFFLINE_CLEAN_URL,
  "/css/site.css",
  "/fonts/Onest.ttf",
  "/manifest.webmanifest",
  "/img/pwa/icon-192.png",
  "/img/pwa/favicon-32.png",
  "/img/pwa/apple-touch-icon.png",
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(function (cache) {
      return Promise.all(PRECACHE.map(function (url) {
        return fetch(new Request(url, { cache: "reload" })).then(function (res) {
          if (!res || !res.ok) return;
          if (!res.redirected) return cache.put(url, res);
          // Редирект (cleanUrls): сохраняем полученное тело как обычный ответ без признака редиректа,
          // иначе навигация не сможет показать его из кэша.
          return res.blob().then(function (body) {
            return cache.put(url, new Response(body, { status: 200, headers: { "Content-Type": res.headers.get("Content-Type") || "text/html; charset=utf-8" } }));
          });
        }).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k.indexOf("ladno-") === 0 && KEEP.indexOf(k) === -1;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("message", function (event) {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

const CODE_RE = /\.(?:js|css|webmanifest)$/i;
const ASSET_RE = /\.(?:woff2?|ttf|otf|png|jpe?g|webp|avif|gif|svg|ico|mp4|webm)$/i;

function isPrivatePath(pathname) {
  return pathname.indexOf("/api/") === 0 || pathname === "/api" || pathname.indexOf("/_vercel/") === 0;
}

function cacheable(res) {
  return res && res.ok && res.type === "basic" && !res.redirected;
}

async function offlineFallback() {
  const cache = await caches.open(SHELL_CACHE);
  const hit = (await cache.match(OFFLINE_URL)) || (await cache.match(OFFLINE_CLEAN_URL)) || (await caches.match(OFFLINE_URL));
  if (hit) return hit;
  return new Response(
    "<!doctype html><html lang=\"ru\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>ладно. — нет связи</title><body style=\"background:#160F0D;color:#F4EFE6;font-family:sans-serif;text-align:center;padding:40px 20px\"><h1>Нет связи с пекарней</h1><p>Проверьте интернет и обновите страницу.</p></body></html>",
    { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }
  );
}

async function navigationNetworkFirst(request) {
  try {
    return await fetch(request);
  } catch (err) {
    return offlineFallback();
  }
}

async function codeNetworkFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  try {
    const res = await fetch(request);
    if (cacheable(res)) cache.put(request, res.clone()).catch(function () {});
    return res;
  } catch (err) {
    const hit = await cache.match(request, { ignoreSearch: false });
    if (hit) return hit;
    throw err;
  }
}

async function assetStaleWhileRevalidate(request, event) {
  const cache = await caches.open(STATIC_CACHE);
  const hit = await cache.match(request);
  const refresh = fetch(request).then(function (res) {
    if (cacheable(res)) cache.put(request, res.clone()).catch(function () {});
    return res;
  });
  if (hit) {
    event.waitUntil(refresh.catch(function () {}));
    return hit;
  }
  return refresh;
}

self.addEventListener("fetch", function (event) {
  const request = event.request;
  if (request.method !== "GET") return;
  let url;
  try { url = new URL(request.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;
  if (isPrivatePath(url.pathname)) return;
  if (request.headers.has("authorization")) return;
  if (request.cache === "only-if-cached" && request.mode !== "same-origin") return;

  if (request.mode === "navigate") {
    event.respondWith(navigationNetworkFirst(request));
    return;
  }
  if (url.pathname === "/sw.js") return;
  if (CODE_RE.test(url.pathname)) {
    event.respondWith(codeNetworkFirst(request));
    return;
  }
  if (ASSET_RE.test(url.pathname)) {
    // Видео с Range-запросами не кэшируем.
    if (request.headers.has("range")) return;
    event.respondWith(assetStaleWhileRevalidate(request, event));
  }
});

/* ——— Основа для Web Push ———
   Показ уведомления по уже доставленному push. Серверная отправка (VAPID-ключи в ладно. OS)
   пока не подключена — этот обработчик только отображает входящие push-сообщения. */
function parsePush(event) {
  if (!event.data) return {};
  try {
    const data = event.data.json();
    return data && typeof data === "object" ? data : { body: String(data) };
  } catch (e) {
    try { return { body: event.data.text() }; } catch (e2) { return {}; }
  }
}

function safeUrl(u) {
  try {
    const url = new URL(String(u || "/orders.html"), self.location.origin);
    return url.origin === self.location.origin ? url.href : "/orders.html";
  } catch (e) {
    return "/orders.html";
  }
}

self.addEventListener("push", function (event) {
  const data = parsePush(event);
  const title = typeof data.title === "string" && data.title ? data.title : "ладно.";
  const target = safeUrl(data.url || (data.data && data.data.url));
  const options = {
    body: typeof data.body === "string" ? data.body : "",
    icon: "/img/pwa/icon-192.png",
    badge: "/img/pwa/favicon-32.png",
    tag: typeof data.tag === "string" ? data.tag : undefined,
    data: { url: target },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  const target = safeUrl(event.notification.data && event.notification.data.url);
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
      for (let i = 0; i < list.length; i++) {
        const client = list[i];
        try {
          if (new URL(client.url).origin === self.location.origin && "focus" in client) {
            if ("navigate" in client && client.url !== target) {
              return client.navigate(target).then(function (c) { return c ? c.focus() : client.focus(); }).catch(function () { return client.focus(); });
            }
            return client.focus();
          }
        } catch (e) {}
      }
      if (self.clients.openWindow) return self.clients.openWindow(target);
    })
  );
});
