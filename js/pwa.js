/* ладно. — PWA: регистрация service worker, установка на экран «Домой», статус push-уведомлений.
   Ничего не показывает поверх главной само: установка открывается из меню, профиля или настроек. */
(function () {
  "use strict";
  if (window.LadnoPWA) return;

  var ua = navigator.userAgent || "";
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);
  var isSafari = isIOS ? !/CriOS|FxiOS|EdgiOS|OPiOS|YaBrowser/.test(ua) : /Safari/.test(ua) && !/Chrome|Chromium|Edg|OPR|YaBrowser/.test(ua);
  var deferredPrompt = null;
  var swReg = null;

  function isStandalone() {
    try {
      if (window.matchMedia && (window.matchMedia("(display-mode: standalone)").matches || window.matchMedia("(display-mode: fullscreen)").matches || window.matchMedia("(display-mode: minimal-ui)").matches)) return true;
    } catch (e) {}
    return navigator.standalone === true;
  }

  /* ——— Service worker ——— */
  function canRegisterSW() {
    if (!("serviceWorker" in navigator)) return false;
    var h = location.hostname;
    return location.protocol === "https:" || h === "localhost" || h === "127.0.0.1" || h === "[::1]";
  }
  function registerSW() {
    if (!canRegisterSW()) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).then(function (reg) {
      swReg = reg;
      reg.addEventListener("updatefound", function () {
        var nw = reg.installing;
        if (!nw) return;
        nw.addEventListener("statechange", function () {
          // Новая версия установлена; skipWaiting в sw.js сам активирует её без перезагрузки страницы.
          if (nw.state === "installed" && navigator.serviceWorker.controller) {
            try { nw.postMessage({ type: "SKIP_WAITING" }); } catch (e) {}
          }
        });
      });
    }).catch(function () {});
  }
  if (document.readyState === "complete") registerSW();
  else window.addEventListener("load", registerSW);

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredPrompt = e;
    refreshUI();
  });
  window.addEventListener("appinstalled", function () {
    deferredPrompt = null;
    closeSheet();
    refreshUI();
  });

  /* ——— Push ——— */
  function pushSupported() {
    return "Notification" in window && "serviceWorker" in navigator && "PushManager" in window;
  }
  function getPushStatus() {
    if (isStandalone() === false && isIOS) {
      // На iOS/iPadOS Web Push доступен только для сайта, добавленного на экран «Домой» (16.4+).
      return { code: "ios-needs-install", label: "Нужна установка на экран «Домой»", detail: "На iPhone и iPad уведомления работают только в приложении, добавленном на экран «Домой» (iOS 16.4 и новее)." };
    }
    if (!pushSupported()) {
      return { code: "unsupported", label: "Не поддерживается", detail: "Этот браузер не поддерживает push-уведомления." };
    }
    var p = Notification.permission;
    if (p === "granted") return { code: "granted", label: "Разрешено", detail: "Разрешение получено. Серверная отправка push скоро — нужны VAPID-ключи в ладно. OS, поэтому уведомления пока не приходят." };
    if (p === "denied") return { code: "denied", label: "Запрещено", detail: "Уведомления запрещены в настройках браузера. Разрешить их можно только там." };
    return { code: "default", label: "Поддерживается", detail: "Можно разрешить уведомления. Серверная отправка push скоро — нужны VAPID-ключи в ладно. OS." };
  }
  function requestPushPermission() {
    if (!pushSupported()) return Promise.resolve(getPushStatus());
    try {
      var r = Notification.requestPermission();
      return Promise.resolve(r).then(function () { refreshUI(); return getPushStatus(); });
    } catch (e) {
      return Promise.resolve(getPushStatus());
    }
  }

  /* ——— Разметка ——— */
  var ICO_INSTALL = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 17v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2"/></svg>';
  var ICO_CHEV = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
  var ICO_SHARE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m8 7 4-4 4 4"/><path d="M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"/></svg>';
  var ICO_PLUS = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  var ICO_CHECK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>';
  var ICO_BELL = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6"/><path d="M10 19a2 2 0 0 0 4 0"/></svg>';

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }

  function installSubtitle() {
    if (isStandalone()) return "Открыто как приложение";
    if (deferredPrompt) return "Установить в один тап";
    if (isIOS) return "Через «Поделиться» → «На экран Домой»";
    return "Как добавить на экран «Домой»";
  }

  /* Бургер-меню */
  function mountDrawer() {
    var body = document.querySelector("#drawer .dw-body");
    if (!body || body.querySelector("[data-pwa-drawer]")) return;
    var nav = body.querySelector("[data-dw-nav]");
    var el = document.createElement("button");
    el.type = "button";
    el.className = "pwa-dw-row";
    el.setAttribute("data-pwa-drawer", "");
    el.setAttribute("data-pwa-open", "");
    if (nav && nav.nextSibling) body.insertBefore(el, nav.nextSibling);
    else body.appendChild(el);
    paintDrawerRow(el);
  }
  function paintDrawerRow(el) {
    el = el || document.querySelector("[data-pwa-drawer]");
    if (!el) return;
    var installed = isStandalone();
    el.innerHTML =
      '<span class="pwa-dw-l"><span class="pwa-dw-ic">' + (installed ? ICO_CHECK : ICO_INSTALL) + '</span>' +
      '<span class="pwa-dw-t">' + (installed ? "Приложение установлено" : "Установить приложение") + '<small>' + esc(installSubtitle()) + "</small></span></span>" +
      '<span class="pwa-dw-r">' + ICO_CHEV + "</span>";
  }

  /* Строка в профиле (группа «Доставка и оплата / Контакты») */
  function mountProfile() {
    var cab = document.querySelector("[data-cabinet] .pw-col-side") || document.querySelector("[data-cabinet] .s3-profile");
    if (!cab || document.querySelector("[data-pwa-profile]")) return;
    var groups = cab.querySelectorAll(".pw-group");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("data-pwa-profile", "");
    btn.setAttribute("data-pwa-open", "");
    if (groups.length) {
      btn.className = "pw-row pwa-pw-row";
      var g = groups[groups.length - 1];
      var exit = g.querySelector(".pw-row.is-exit");
      if (exit) g.insertBefore(btn, exit);
      else g.appendChild(btn);
    } else {
      btn.className = "pwa-prof-row";
      var support = cab.querySelector(".tg-support");
      if (support && support.nextSibling) support.parentNode.insertBefore(btn, support.nextSibling);
      else cab.appendChild(btn);
    }
    paintProfileRow(btn);
  }
  function paintProfileRow(btn) {
    btn = btn || document.querySelector("[data-pwa-profile]");
    if (!btn) return;
    var installed = isStandalone();
    if (btn.classList.contains("pw-row")) {
      btn.innerHTML =
        '<span class="pw-row-l"><span class="pw-ic">' + (installed ? ICO_CHECK : ICO_INSTALL) + '</span><span class="pw-row-txt"><span class="pw-row-t">' + (installed ? "Приложение установлено" : "Установить приложение") + '</span><span class="pw-row-d">' + esc(installSubtitle()) + "</span></span></span>" +
        '<span class="pw-row-r">' + ICO_CHEV + "</span>";
      return;
    }
    btn.innerHTML =
      '<span class="pwa-prof-ic">' + (installed ? ICO_CHECK : ICO_INSTALL) + "</span>" +
      '<span class="pwa-prof-txt"><b>' + (installed ? "Приложение установлено" : "Установить приложение") + "</b><span>" + esc(installSubtitle()) + "</span></span>" +
      '<span class="pwa-prof-go" aria-hidden="true">' + ICO_CHEV + "</span>";
  }

  /* Настройки */
  function mountSettings() {
    var form = document.querySelector(".cab-settings form");
    if (!form || document.querySelector("[data-pwa-settings]")) return;
    var sec = document.createElement("section");
    sec.className = "pwa-settings";
    sec.setAttribute("data-pwa-settings", "");
    sec.setAttribute("aria-label", "Приложение и уведомления");
    form.parentNode.insertBefore(sec, form.nextSibling);
    paintSettings(sec);
  }
  function paintSettings(sec) {
    sec = sec || document.querySelector("[data-pwa-settings]");
    if (!sec) return;
    var installed = isStandalone();
    var st = getPushStatus();
    var pushBtn = "";
    if (st.code === "default") pushBtn = '<button type="button" class="pwa-btn-ghost" data-pwa-push>Разрешить уведомления</button>';
    else if (st.code === "ios-needs-install") pushBtn = '<button type="button" class="pwa-btn-ghost" data-pwa-open>Как установить</button>';
    sec.innerHTML =
      '<h2 class="pwa-h">Приложение</h2>' +
      '<div class="pwa-card">' +
        '<img class="pwa-card-ic" src="/img/pwa/icon-192.png" width="52" height="52" alt="">' +
        '<div class="pwa-card-txt"><b>ладно<span class="brand-dot">.</span> на экране «Домой»</b>' +
        '<span>' + (installed ? "Сайт открыт как приложение." : "Быстрый доступ к каталогу, корзине и заказам — как в приложении, без магазина приложений.") + "</span></div>" +
        (installed
          ? '<span class="pwa-badge is-ok">' + "Установлено на телефон</span>"
          : '<button type="button" class="pwa-btn" data-pwa-open>' + (deferredPrompt ? "Установить" : "Установить приложение") + "</button>") +
      "</div>" +
      '<h2 class="pwa-h">Push-уведомления</h2>' +
      '<div class="pwa-card pwa-push" data-push-code="' + st.code + '">' +
        '<span class="pwa-prof-ic">' + ICO_BELL + "</span>" +
        '<div class="pwa-card-txt"><b>Статус: <span class="pwa-push-state is-' + st.code + '" data-pwa-push-state>' + esc(st.label) + "</span></b>" +
        "<span>" + esc(st.detail) + "</span>" + pushBtn + "</div>" +
      "</div>";
  }

  function refreshUI() {
    paintDrawerRow();
    paintProfileRow();
    paintSettings();
  }

  /* ——— Шторка установки ——— */
  var sheet = null;
  var lastFocus = null;
  function buildSheet() {
    if (sheet) return sheet;
    sheet = document.createElement("div");
    sheet.className = "pwa-sheet-root";
    sheet.hidden = true;
    sheet.innerHTML =
      '<div class="pwa-sheet-back" data-pwa-close></div>' +
      '<div class="pwa-sheet" role="dialog" aria-modal="true" aria-labelledby="pwa-sheet-title" tabindex="-1">' +
        '<div class="pwa-sheet-grab" aria-hidden="true"></div>' +
        '<button type="button" class="pwa-sheet-x" data-pwa-close aria-label="Закрыть">×</button>' +
        '<div class="pwa-sheet-body" data-pwa-sheet-body></div>' +
      "</div>";
    document.body.appendChild(sheet);
    sheet.addEventListener("click", function (e) {
      if (e.target.closest("[data-pwa-close]")) closeSheet();
      if (e.target.closest("[data-pwa-native]")) install();
    });
    return sheet;
  }
  function step(n, icon, title, text) {
    return '<li class="pwa-step"><span class="pwa-step-n">' + n + '</span><span class="pwa-step-ic">' + icon + '</span><span class="pwa-step-t"><b>' + title + "</b><span>" + text + "</span></span></li>";
  }
  function sheetHTML() {
    var head =
      '<div class="pwa-sheet-head"><img src="/img/pwa/icon-192.png" width="56" height="56" alt="">' +
      '<div><h2 id="pwa-sheet-title">' + (isStandalone() ? "Приложение установлено" : "Установить ладно<span class=\"brand-dot\">.</span>") + "</h2>" +
      "<p>" + (isStandalone() ? "Вы уже открыли ладно<span class=\"brand-dot\">.</span> как приложение." : "Иконка на экране «Домой», запуск на весь экран, корзина, кабинет и заказы — без магазина приложений.") + "</p></div></div>";
    if (isStandalone()) {
      return head + '<button type="button" class="pwa-btn pwa-btn-wide" data-pwa-close>Понятно</button>';
    }
    if (deferredPrompt) {
      return head +
        '<button type="button" class="pwa-btn pwa-btn-wide" data-pwa-native>Установить приложение</button>' +
        '<button type="button" class="pwa-btn-ghost pwa-btn-wide" data-pwa-close>Не сейчас</button>';
    }
    if (isIOS) {
      var browserNote = isSafari ? "" : '<p class="pwa-note">Откройте сайт в Safari — в других браузерах на iPhone пункт «На экран Домой» может быть недоступен.</p>';
      return head + browserNote + '<ol class="pwa-steps">' +
        step(1, ICO_SHARE, "Нажмите «Поделиться»", "Кнопка со стрелкой вверх внизу экрана Safari (на iPad — вверху).") +
        step(2, ICO_PLUS, "Выберите «На экран Домой»", "Прокрутите список действий и нажмите «На экран Домой».") +
        step(3, ICO_CHECK, "Нажмите «Добавить»", "Иконка ладно<span class=\"brand-dot\">.</span> появится на экране рядом с приложениями.") +
        "</ol>" +
        '<button type="button" class="pwa-btn pwa-btn-wide" data-pwa-close>Понятно</button>';
    }
    return head + '<ol class="pwa-steps">' +
      step(1, ICO_PLUS, "Откройте меню браузера", "Нажмите «⋮» в правом верхнем углу Chrome или другого браузера.") +
      step(2, ICO_INSTALL, "Выберите «Установить приложение»", "Или «Добавить на главный экран».") +
      step(3, ICO_CHECK, "Подтвердите установку", "Иконка ладно<span class=\"brand-dot\">.</span> появится на главном экране.") +
      "</ol>" +
      '<button type="button" class="pwa-btn pwa-btn-wide" data-pwa-close>Понятно</button>';
  }
  function onKey(e) {
    if (e.key === "Escape") closeSheet();
  }
  function openInstallSheet() {
    buildSheet();
    lastFocus = document.activeElement;
    sheet.querySelector("[data-pwa-sheet-body]").innerHTML = sheetHTML();
    sheet.hidden = false;
    document.documentElement.classList.add("pwa-sheet-open");
    requestAnimationFrame(function () { sheet.classList.add("is-open"); });
    document.addEventListener("keydown", onKey);
    var dlg = sheet.querySelector(".pwa-sheet");
    if (dlg) dlg.focus({ preventScroll: true });
  }
  function closeSheet() {
    if (!sheet || sheet.hidden) return;
    sheet.classList.remove("is-open");
    document.documentElement.classList.remove("pwa-sheet-open");
    document.removeEventListener("keydown", onKey);
    var s = sheet;
    setTimeout(function () { s.hidden = true; }, 240);
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }
  function install() {
    if (!deferredPrompt) { openInstallSheet(); return Promise.resolve("sheet"); }
    var p = deferredPrompt;
    deferredPrompt = null;
    p.prompt();
    return Promise.resolve(p.userChoice).then(function (c) { refreshUI(); closeSheet(); return c && c.outcome; }).catch(function () { refreshUI(); return "dismissed"; });
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-pwa-open]");
    if (!t) return;
    e.preventDefault();
    if (deferredPrompt && !isStandalone()) install();
    else openInstallSheet();
  });
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-pwa-push]");
    if (!t) return;
    e.preventDefault();
    requestPushPermission();
  });

  function mountAll() {
    mountDrawer();
    mountProfile();
    mountSettings();
  }
  function start() {
    mountAll();
    if (isStandalone()) document.documentElement.classList.add("pwa-standalone");
    // Профиль и бургер перерисовываются скриптами кабинета — возвращаем строки после перерисовки.
    var mo = new MutationObserver(function () { mountProfile(); mountDrawer(); });
    mo.observe(document.body, { childList: true, subtree: true });
    try {
      window.matchMedia("(display-mode: standalone)").addEventListener("change", refreshUI);
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();

  window.LadnoPWA = {
    install: install,
    canInstall: function () { return !!deferredPrompt && !isStandalone(); },
    isStandalone: isStandalone,
    isIOS: function () { return isIOS; },
    isSafari: function () { return isSafari; },
    isAndroid: function () { return isAndroid; },
    openInstallSheet: openInstallSheet,
    closeInstallSheet: closeSheet,
    getPushStatus: getPushStatus,
    requestPushPermission: requestPushPermission,
    registration: function () { return swReg; },
  };
})();
