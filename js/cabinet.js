/* Личный кабинет и экран заказа. Данные демо, per-аккаунт в localStorage. */
(function () {
  const C = window.HlebnoCart;
  const H = window.HLEBNO;
  const L = window.HlebnoLoyalty;
  if (!C) return;

  function greeting() {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) return "Доброе утро";
    if (h >= 12 && h < 17) return "Добрый день";
    if (h >= 17 && h < 23) return "Добрый вечер";
    return "Доброй ночи";
  }
  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function moneySuper(n, opts) {
    const always = opts && opts.kop;
    const v = Math.round(Number(n) * 100) / 100;
    const rub = Math.floor(v + 1e-9);
    const kop = Math.round((v - rub) * 100);
    const s = String(rub).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
    const k = kop < 10 ? "0" + kop : String(kop);
    if (!always && kop === 0) return s + "\u00a0₽";
    return s + "<sup>" + k + "</sup>\u00a0₽";
  }
  function formatDay(ts) {
    return new Date(ts).toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
  }
  function formatTime(ts) {
    return new Date(ts).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
  }
  function initials(name) {
    const parts = String(name || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!parts.length) return "?";
    if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
    return (parts[0].slice(0, 1) + parts[1].slice(0, 1)).toUpperCase();
  }
  function chevron() {
    return '<svg class="cab-chev" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  }
  function backSvg() {
    return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
  }
  function icoCheck() {
    return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12.5 11 15.5 16.5 9.5"/></svg>';
  }
  function icoClock() {
    return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/></svg>';
  }
  function stageIcons() {
    const a = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
    return [
      /* Принят — пакет */
      a + '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
      /* Печём — пламя */
      a + '<path d="M12 2.5c.6 3 3.2 4.4 4.4 6.6a6 6 0 0 1 .6 2.9 5 5 0 0 1-10 0c0-1.6.6-2.8 1.5-3.9.3 1 .9 1.7 1.7 2 .1-2.6.6-5.1 1.8-7.6Z"/><path d="M12 21.5a2.4 2.4 0 0 1-2.2-3.3c.4-.9 1.3-1.4 2.2-2.7.9 1.3 1.8 1.8 2.2 2.7a2.4 2.4 0 0 1-2.2 3.3Z"/></svg>',
      /* В пути — машинка */
      a + '<path d="M3 16.5V12l1.8-4.6A2 2 0 0 1 6.7 6h7.1a2 2 0 0 1 1.6.8L18 10.5h1.2a1.8 1.8 0 0 1 1.8 1.8v4.2h-2"/><path d="M3 16.5h2"/><path d="M9 16.5h6"/><path d="M4.8 10.5h10.9"/><circle cx="7" cy="16.8" r="2"/><circle cx="17" cy="16.8" r="2"/></svg>',
      /* Доставлен — галочка */
      a + '<path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    ];
  }
  function imgSrc(id) {
    return H && H.img ? H.img(id) : "img/" + id + ".webp";
  }
  function itemTitle(it) {
    if (it && it.title) return it.title;
    const p = H && H.P && it ? H.P[it.id] : null;
    return p ? p.t : (it && it.id) || "";
  }
  function truncate(s, n) {
    const t = String(s || "");
    if (t.length <= n) return t;
    return t.slice(0, n - 1).trim() + "…";
  }
  function mapsUrl(address) {
    const q = (address || "") + ", Санкт-Петербург";
    return "https://yandex.ru/maps/?text=" + encodeURIComponent(q);
  }
  function yearSavings(user) {
    if (user && /анна/i.test(user.name || "")) return 1240;
    const view = L && L.state ? L.state(user) : null;
    if (!view) return 0;
    const fromSpend = Math.round((view.spend || 0) * ((view.level && view.level.pct) || 0) / 100);
    return fromSpend || Math.round((view.bonus || 0) * 2);
  }
  function repeatOrder(order) {
    if (!order || !order.items) return;
    order.items.forEach(function (it) {
      if (it.id && it.qty) C.add(it.id, it.qty);
    });
    if (window.HlebnoSheet) window.HlebnoSheet.open();
    else location.href = "cart.html";
  }
  function starsHTML(orderId, value, opts) {
    opts = opts || {};
    const label = opts.label || "Оценка заказа";
    let html = '<div class="cab-stars" data-stars="' + escapeHtml(String(orderId)) + '" role="radiogroup" aria-label="' + escapeHtml(label) + '">';
    for (let i = 1; i <= 5; i++) {
      const on = i <= value ? " is-on" : "";
      html +=
        '<button type="button" class="cab-star' + on + '" data-star="' + i + '" role="radio" aria-checked="' +
        (i === value ? "true" : "false") + '" aria-label="' + i + ' из 5">' +
        '<svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.4 14.7 9l6.3.7-4.7 4.2 1.4 6.2L12 17.2 6.3 20.1 7.7 13.9 3 9.7 9.3 9Z"/></svg>' +
        "</button>";
    }
    return html + "</div>";
  }
  function bindStars(root) {
    if (!root) return;
    root.querySelectorAll("[data-stars]").forEach(function (row) {
      row.addEventListener("click", function (e) {
        const btn = e.target.closest("[data-star]");
        if (!btn) return;
        e.preventDefault();
        e.stopPropagation();
        const id = row.getAttribute("data-stars");
        const n = Number(btn.getAttribute("data-star"));
        C.setRating(id, n);
        const buttons = row.querySelectorAll("[data-star]");
        buttons.forEach(function (b, i) {
          const v = i + 1;
          b.classList.toggle("is-on", v <= n);
          b.setAttribute("aria-checked", v === n ? "true" : "false");
        });
      });
    });
  }
  function thumbsHTML(items) {
    const list = items || [];
    const show = list.slice(0, 2);
    const rest = list.length - show.length;
    let html = '<span class="cab-thumbs">';
    show.forEach(function (it) {
      html +=
        '<img src="' + escapeHtml(imgSrc(it.id)) + '" alt="' + escapeHtml(itemTitle(it)) + '" width="44" height="44">';
    });
    if (rest > 0) html += '<span class="cab-more">+' + rest + "</span>";
    return html + "</span>";
  }
  function photosHTML(items) {
    const list = items || [];
    let html = '<div class="cab-photos" tabindex="0">';
    list.forEach(function (it) {
      html +=
        '<figure><img src="' + escapeHtml(imgSrc(it.id)) + '" alt="' + escapeHtml(itemTitle(it)) + '"><figcaption>' +
        escapeHtml(itemTitle(it) + (it.qty > 1 ? " ×" + it.qty : "")) +
        "</figcaption></figure>";
    });
    return html + "</div>";
  }
  const REVIEW_EMOJIS = [
    { score: 1, emoji: "😣", label: "Плохо" },
    { score: 2, emoji: "😕", label: "Так себе" },
    { score: 3, emoji: "😐", label: "Нормально" },
    { score: 4, emoji: "🙂", label: "Хорошо" },
    { score: 5, emoji: "😍", label: "Отлично" },
  ];
  const REVIEW_TAGS_POS = [
    "Тёплый и свежий",
    "Хрустящая корочка",
    "Быстрая доставка",
    "Аккуратная упаковка",
    "Вежливый курьер",
    "Вкус и аромат",
  ];
  const REVIEW_TAGS_NEG = [
    "Остыл по дороге",
    "Долгая доставка",
    "Помялась упаковка",
    "Не тот состав",
    "Вкус не понравился",
    "Вопросы к курьеру",
  ];
  const reviewDrafts = window.__hlebnoReviewDrafts || (window.__hlebnoReviewDrafts = {});

  function reviewEmojiMeta(score) {
    return REVIEW_EMOJIS.find(function (e) { return e.score === Number(score); }) || REVIEW_EMOJIS[4];
  }

  function liveTrackHTML(order, stage) {
    const meta = C.orderStatusMeta ? C.orderStatusMeta(order) : {
      labels: order.method === "pickup" ? ["Оформлен", "Собираем", "Готов", "Выдан"] : ["Оформлен", "Собираем", "В пути", "Доставлен"],
      title: order.osStatusLabel || "Оформлен",
      subtitle: "",
      stage: Math.max(0, Math.min(3, stage)),
      pct: [16, 42, 75, 100][Math.max(0, Math.min(3, stage))],
      cancelled: !!order.cancelled || order.osStatus === "CANCELLED",
    };
    const cancelled = meta.cancelled;
    const clamped = cancelled ? -1 : Math.max(0, Math.min(3, meta.stage));
    const ts = order.doneAt || order.updatedAt || order.at;
    const tm = ts ? formatTime(ts) : "";
    const badgeText = tm ? (meta.title + " · " + tm) : meta.title;
    const pct = meta.pct;
    const showDot = !cancelled && clamped < 3;
    const labelsHtml = meta.labels
      .map(function (n, i) {
        const cls = !cancelled && i === clamped ? " is-on" : (!cancelled && i < clamped ? " is-done" : "");
        return '<span class="lt-lbl' + cls + '">' + escapeHtml(n) + "</span>";
      })
      .join("");
    return (
      '<div class="lt-track' + (cancelled ? " is-cancelled" : "") + '">' +
      '<div class="lt-head"><b>Заказ ' + escapeHtml(order.code || String(order.id)) + '</b><span class="lt-badge">' + escapeHtml(badgeText) + "</span></div>" +
      '<div class="lt-title">' + escapeHtml(meta.title) + "</div>" +
      '<div class="lt-sub">' + escapeHtml((!cancelled && order.dueAt && clamped <= 1 && C.formatDueAt && C.formatDueAt(order.dueAt)) ? ("Соберём свежим " + C.formatDueAt(order.dueAt).label) : meta.subtitle) + "</div>" +
      '<div class="lt-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '" aria-label="Статус заказа: ' + escapeHtml(meta.title) + '">' +
      '<div class="lt-fill" style="width:' + pct + '%"></div>' +
      (showDot ? '<div class="lt-dot" style="left:calc(' + pct + '% - 7px)"></div>' : "") +
      "</div>" +
      '<div class="lt-labels">' + labelsHtml + "</div>" +
      "</div>"
    );
  }

  function reviewCardHTML(order) {
    const code = order.code || String(order.id);
    if (order.review && order.review.score) {
      const meta = reviewEmojiMeta(order.review.score);
      const revTime = order.review.createdAt ? formatTime(new Date(order.review.createdAt).getTime()) : "";
      const tagsHtml = Array.isArray(order.review.tags) && order.review.tags.length
        ? '<div class="rv-done-tags">' + order.review.tags.map(function (t) {
            return '<span class="rv-done-tag">' + escapeHtml(t) + "</span>";
          }).join("") + "</div>"
        : "";
      const commentHtml = order.review.comment
        ? '<p class="rv-done-comment">' + escapeHtml(order.review.comment) + "</p>"
        : "";
      return (
        '<section class="cab-card rv-card is-done" data-review-done="' + escapeHtml(String(order.id)) + '">' +
        '<div class="rv-done-head">' +
        '<span class="rv-done-ico" aria-hidden="true">' + meta.emoji + "</span>" +
        '<div><div class="rv-done-title">' + escapeHtml(meta.label) + "</div>" +
        '<div class="rv-done-sub">Отзыв к заказу ' + escapeHtml(code) + (revTime ? " · " + escapeHtml(revTime) : "") + "</div></div>" +
        "</div>" +
        tagsHtml +
        commentHtml +
        '<div class="rv-done-ok">✓ Спасибо! Отзыв отправлен</div>' +
        "</section>"
      );
    }

    const key = String(order.id);
    const draft = reviewDrafts[key] || { score: 0, tags: [], comment: "", busy: false, error: "" };
    const score = Number(draft.score || 0);
    const activeMeta = score ? reviewEmojiMeta(score) : null;
    const tagList = score >= 4 ? REVIEW_TAGS_POS : REVIEW_TAGS_NEG;
    const tagHeading = score >= 4 ? "Что понравилось?" : "Что пошло не так?";

    const emojisHtml = REVIEW_EMOJIS.map(function (item) {
      const isOn = score === item.score;
      const dim = score > 0 && !isOn ? " is-dim" : "";
      return (
        '<button type="button" class="rv-emoji' + (isOn ? " is-on" : "") + dim + '" data-rv-score="' + item.score + '" role="radio" aria-checked="' + (isOn ? "true" : "false") + '" aria-label="' + escapeHtml(item.label) + '">' +
        '<span aria-hidden="true">' + item.emoji + "</span></button>"
      );
    }).join("");

    const detailsHtml = score > 0
      ? '<div class="rv-details">' +
        '<div class="rv-score-label">' + escapeHtml(activeMeta.label) + "</div>" +
        '<div class="rv-tags-title">' + escapeHtml(tagHeading) + "</div>" +
        '<div class="rv-tags">' +
        tagList.map(function (tag) {
          const on = draft.tags.indexOf(tag) !== -1;
          return '<button type="button" class="rv-tag' + (on ? " is-on" : "") + '" data-rv-tag="' + escapeHtml(tag) + '" aria-pressed="' + (on ? "true" : "false") + '">' + (on ? "✓ " : "") + escapeHtml(tag) + "</button>";
        }).join("") +
        "</div>" +
        '<textarea class="rv-comment" data-rv-comment rows="2" maxlength="500" placeholder="Комментарий (необязательно)">' + escapeHtml(draft.comment || "") + "</textarea>" +
        (draft.error ? '<p class="rv-err" role="alert">' + escapeHtml(draft.error) + "</p>" : "") +
        '<button type="button" class="rv-submit" data-rv-submit' + (draft.busy ? " disabled" : "") + ">" + (draft.busy ? "Отправляем…" : "Отправить отзыв") + "</button>" +
        '<p class="rv-note">После отправки оценку изменить нельзя</p>' +
        "</div>"
      : "";

    return (
      '<section class="cab-card rv-card" data-review-form="' + escapeHtml(key) + '">' +
      '<h2 class="rv-title">Как вам заказ ' + escapeHtml(code) + "?</h2>" +
      '<div class="rv-emojis" role="radiogroup" aria-label="Оценка заказа">' + emojisHtml + "</div>" +
      detailsHtml +
      "</section>"
    );
  }

  function bindReviewForm(root, order) {
    if (!root || !order) return;
    const form = root.querySelector("[data-review-form]");
    if (!form) return;
    const key = String(order.id);
    if (!reviewDrafts[key]) reviewDrafts[key] = { score: 0, tags: [], comment: "", busy: false, error: "" };

    function rerenderCard() {
      const wrap = document.createElement("div");
      wrap.innerHTML = reviewCardHTML(order);
      const next = wrap.firstElementChild;
      if (next && form.parentNode) {
        form.parentNode.replaceChild(next, form);
        bindReviewForm(root, order);
      }
    }

    form.querySelectorAll("[data-rv-score]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const nextScore = Number(btn.getAttribute("data-rv-score"));
        const prevScore = reviewDrafts[key].score || 0;
        const prevPos = prevScore >= 4;
        const nextPos = nextScore >= 4;
        if (prevScore > 0 && prevPos !== nextPos) {
          reviewDrafts[key].tags = [];
        }
        reviewDrafts[key].score = nextScore;
        reviewDrafts[key].error = "";
        rerenderCard();
      });
    });

    form.querySelectorAll("[data-rv-tag]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const tag = btn.getAttribute("data-rv-tag");
        const arr = reviewDrafts[key].tags;
        const idx = arr.indexOf(tag);
        if (idx === -1) arr.push(tag);
        else arr.splice(idx, 1);
        btn.classList.toggle("is-on", idx === -1);
        btn.setAttribute("aria-pressed", idx === -1 ? "true" : "false");
        btn.textContent = (idx === -1 ? "✓ " : "") + tag;
      });
    });

    const ta = form.querySelector("[data-rv-comment]");
    if (ta) {
      ta.addEventListener("input", function () {
        reviewDrafts[key].comment = ta.value;
      });
    }

    const submitBtn = form.querySelector("[data-rv-submit]");
    if (submitBtn) {
      submitBtn.addEventListener("click", async function () {
        const d = reviewDrafts[key];
        if (!d || !d.score || d.busy) return;
        d.busy = true;
        d.error = "";
        submitBtn.disabled = true;
        submitBtn.textContent = "Отправляем…";
        let res;
        if (window.HlebnoOS && typeof window.HlebnoOS.submitReview === "function" && order.live !== false) {
          res = await window.HlebnoOS.submitReview(order, {
            score: d.score,
            tags: d.tags.slice(),
            comment: d.comment || "",
          });
        } else {
          const fakeRev = {
            id: "local-" + Date.now(),
            score: d.score,
            tags: d.tags.slice(),
            comment: (d.comment || "").trim() || null,
            createdAt: new Date().toISOString(),
          };
          order.review = fakeRev;
          res = { ok: true, review: fakeRev };
        }
        d.busy = false;
        if (res && res.ok && res.review) {
          order.review = res.review;
          delete reviewDrafts[key];
          rerenderCard();
        } else {
          d.error = (res && res.error) || "Не удалось отправить отзыв";
          rerenderCard();
        }
      });
    }
  }

  function stepperHTML(stage) {
    const icons = stageIcons();
    const names = C.STAGES || ["Принят", "Печём", "В пути", "Доставлен"];
    let html = '<ol class="cab-step" aria-label="Этапы заказа">';
    names.forEach(function (name, i) {
      let cls = "cab-step-i";
      if (i < stage) cls += " is-done";
      else if (i === stage) cls += " is-on";
      const icon = icons[i];
      html +=
        '<li class="' + cls + '"><span class="cab-step-dot" aria-hidden="true">' + icon +
        '</span><span class="cab-step-name" aria-hidden="true">' + escapeHtml(name) + "</span>" +
        '<span class="visually-hidden">' + escapeHtml(name) + (i === stage ? ", текущий" : i < stage ? ", пройден" : "") + "</span></li>";
    });
    return html + "</ol>";
  }
  function statusLine(order) {
    const stage = C.orderStage(order);
    if (stage >= 3) {
      if (order.method === "pickup") return "Самовывоз " + formatTime(C.orderDoneAt(order));
      return "Доставили " + formatTime(C.orderDoneAt(order));
    }
    const stLbl = C.orderStatusMeta ? C.orderStatusMeta(order).title : (order.osStatusLabel || C.STAGES[stage] || "");
    if (order.method === "pickup") return "Самовывоз · " + stLbl;
    return stLbl;
  }
  function orderCardHTML(order) {
    const stage = C.orderStage(order);
    const ico = stage >= 3 ? icoCheck() : icoClock();
    const rate = C.rating(order.id);
    const href = "order.html?id=" + encodeURIComponent(order.id);
    const addr = truncate(order.address || (order.method === "pickup" ? C.PICKUP_ADDR : "Адрес не указан"), 36);
    return (
      '<article class="cab-order" data-order-card="' + escapeHtml(String(order.id)) + '">' +
      '<a class="cab-order-main" href="' + href + '">' +
      '<span class="cab-order-ico" aria-hidden="true">' + ico + "</span>" +
      '<span class="cab-order-info">' +
      '<span class="cab-order-top"><b>' + escapeHtml(formatDay(order.at)) + ", " + moneySuper(order.total, { kop: true }) + "</b></span>" +
      '<span class="cab-order-meta">' + escapeHtml(statusLine(order)) + "</span>" +
      '<span class="cab-order-addr">' + escapeHtml(addr) + "</span>" +
      "</span>" +
      thumbsHTML(order.items) +
      "</a>" +
      '<div class="cab-order-foot">' +
      starsHTML(order.id, rate, { label: "Оценка заказа " + (order.code || order.id) }) +
      '<button type="button" class="cab-btn-ghost" data-repeat="' + escapeHtml(String(order.id)) + '">Повторить</button>' +
      "</div></article>"
    );
  }
  function receiptHTML(order) {
    const items = order.items || [];
    let rows = items
      .map(function (it) {
        return (
          '<div class="cab-receipt-row"><span>' +
          escapeHtml(itemTitle(it)) +
          (it.qty > 1 ? " ×" + it.qty : "") +
          "</span><span>" +
          escapeHtml((H && H.money ? H.money(it.price * it.qty) : it.price * it.qty + " ₽")) +
          "</span></div>"
        );
      })
      .join("");
    if (order.method === "delivery") {
      rows +=
        '<div class="cab-receipt-row"><span>Доставка</span><span>' +
        (order.fee ? escapeHtml(H.money(order.fee)) : "бесплатно") +
        "</span></div>";
    }
    if (order.bonusRedeemed > 0) {
      rows +=
        '<div class="cab-receipt-row is-bonus"><span>Списано бонусами</span><span>−' +
        escapeHtml(H && H.money ? H.money(order.bonusRedeemed) : String(order.bonusRedeemed) + " ₽") +
        "</span></div>";
    }
    rows +=
      '<div class="cab-receipt-row is-total"><span>Итого</span><span>' + moneySuper(order.total, { kop: true }) + "</span></div>";
    if (order.bonusEarn > 0) {
      const earnLabel = (order.bonusCredited || (C.orderStage(order) >= 3)
        ? "Начислено бонусов"
        : "Начислим после доставки");
      rows +=
        '<div class="cab-receipt-row is-bonus"><span>' + earnLabel + "</span><span>+" +
        String(order.bonusEarn) +
        "</span></div>";
    }
    return (
      '<div class="cab-sheet-root" data-receipt hidden>' +
      '<div class="cab-sheet-back" data-receipt-close></div>' +
      '<div class="cab-sheet" role="dialog" aria-labelledby="cab-receipt-title">' +
      '<div class="sheet-handle-wrap"><div class="sheet-handle"></div></div>' +
      '<div class="sheet-bar"><h2 id="cab-receipt-title">Чек</h2>' +
      '<button type="button" class="sheet-close" data-receipt-close aria-label="Закрыть">×</button></div>' +
      '<div class="cab-receipt">' +
      '<p class="cab-receipt-code">Заказ ' + escapeHtml(order.code || String(order.id)) + "</p>" +
      rows +
      '<p class="demo">Демо-чек. Оплата не проходит, документ нефискальный.</p>' +
      "</div></div></div>"
    );
  }

  /* Автообновление статуса: перерисовка не должна сбивать прокрутку, открытый чек и прокрутку фото */
  function captureUiState(root) {
    const photos = root.querySelector(".cab-photos");
    const stars = document.activeElement && root.contains(document.activeElement) && document.activeElement.closest("[data-stars]")
      ? document.activeElement.getAttribute("data-star") + "@" + document.activeElement.closest("[data-stars]").getAttribute("data-stars")
      : null;
    return {
      y: window.scrollY,
      receipt: !!root.querySelector("[data-receipt]:not([hidden])"),
      photos: photos ? photos.scrollLeft : 0,
      stars: stars,
    };
  }
  function restoreUiState(root, st) {
    if (!st) return;
    if (st.receipt) {
      const sheet = root.querySelector("[data-receipt]");
      if (sheet) {
        sheet.removeAttribute("hidden");
        document.body.classList.add("cab-sheet-open");
      }
    }
    const photos = root.querySelector(".cab-photos");
    if (photos && st.photos) photos.scrollLeft = st.photos;
    if (st.stars) {
      const parts = st.stars.split("@");
      const row = root.querySelector('[data-stars="' + parts[1] + '"]');
      const btn = row && row.querySelector('[data-star="' + parts[0] + '"]');
      if (btn) { try { btn.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
    }
    if (Math.abs(window.scrollY - st.y) > 1) window.scrollTo(0, st.y);
  }

  function tgIcon() {
    return '<svg class="tg-ico" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.5 4.5 2.8 11.7c-.9.4-.9 1.6.1 1.9l4.6 1.4 1.8 5.6c.2.7 1.1.9 1.6.4l2.6-2.5 4.9 3.6c.6.4 1.4.1 1.6-.6L22.9 5.8c.2-.9-.6-1.6-1.4-1.3Z"/><path d="m7.5 15 10-7.5"/></svg>';
  }
  function telegramStatusHTML(user) {
    const t = (user && user.telegram) || null;
    let title, sub, cls = "tg-status";
    if (t && t.linked) {
      cls += " is-linked";
      if (t.username) title = "Привязан к @" + t.username;
      else if (t.firstName) title = "Привязан к " + t.firstName + " (Telegram)";
      else title = "Привязан к Telegram (@ladno_agent)";
      sub = "Коды входа приходят в @ladno_agent";
    } else {
      title = "Telegram не привязан";
      sub = 'Войдите по номеру телефона — код придёт в @ladno_agent. <a href="login.html">Привязать</a>';
    }
    return '<div class="' + cls + '">' + tgIcon() +
      '<span class="tg-status-txt"><b>' + escapeHtml(title) + "</b><span>" + sub + "</span></span></div>";
  }
  window.HlebnoTelegramStatusHTML = telegramStatusHTML;

  const SUPPORT_BOT = "ladno_support_agent";
  function supportUrl(orderNumber) {
    const n = orderNumber == null ? "" : String(orderNumber).trim();
    return "https://t.me/" + SUPPORT_BOT + (n && /^[A-Za-z0-9_-]+$/.test(n) ? "?start=order_" + n : "");
  }
  function supportRowHTML() {
    return '<a class="tg-support" href="' + supportUrl() + '" target="_blank" rel="noopener noreferrer">' +
      '<span class="tg-support-dot" aria-hidden="true"></span>' +
      '<span class="tg-support-txt"><b>Поддержка в Telegram</b><span>@' + SUPPORT_BOT + "</span></span>" +
      '<span class="tg-support-go" aria-hidden="true">Написать</span></a>';
  }
  window.HlebnoSupportUrl = supportUrl;
  window.HlebnoSupportRowHTML = supportRowHTML;

  function paintProfile(root) {
    const user = C.auth();
    if (!user) return;
    const uiState = captureUiState(root);
    C.ensureDemoOrders();
    if (C.settleLoyalty) C.settleLoyalty();
    const view = L && L.state ? L.state(user) : null;
    const pct = view && view.level ? view.level.pct : 0;
    const bonus = view ? view.bonus : 0;
    const saved = yearSavings(user);
    const phone = user.phone ? C.formatPhone(user.phone) : "Телефон не указан";
    const list = C.orders();
    let clubCard = "";
    if (L && view) {
      clubCard = L.cardHTML(view) + L.progressTrackHTML(view);
    }
    const ordersBlock = list.length
      ? list.map(orderCardHTML).join("")
      : '<p class="cab-empty">Заказов пока нет. Когда оформите — они появятся здесь.</p>';
    root.innerHTML =
      '<div class="cab">' +
      '<p class="cab-hello">' + escapeHtml(greeting() + ", " + (user.name || "друг")) + "</p>" +
      '<a class="cab-card cab-person" href="settings.html">' +
      '<span class="cab-ava" aria-hidden="true">' + escapeHtml(initials(user.name)) + "</span>" +
      '<span class="cab-person-txt"><b>' + escapeHtml(user.name || "Профиль") + "</b><span>" + escapeHtml(phone) + "</span></span>" +
      chevron() +
      "</a>" +
      telegramStatusHTML(user) +
      supportRowHTML() +
      '<section class="cab-sec" id="hlebno-club">' +
      '<a class="cab-sec-head" href="#hlebno-club"><h2>ладно<span class="brand-dot">.</span> клуб</h2>' + chevron() + "</a>" +
      '<div class="cab-tiles">' +
      '<div class="cab-tile"><b>' + pct + "% бонусами</b><span class=\"cab-pill\">" +
      escapeHtml(H && H.money ? H.money(bonus) : String(bonus) + " ₽") +
      "</span></div>" +
      '<div class="cab-tile"><b>' + moneySuper(saved) + "</b><span>сэкономили за год · демо</span></div>" +
      "</div>" +
      '<div class="cab-club-card">' + clubCard + "</div>" +
      '<p class="demo">Баланс и уровень синхронизируются с ладно. OS (QA).</p>' +
      "</section>" +
      '<section class="cab-sec" id="orders">' +
      "<h2>Заказы</h2>" +
      '<p class="demo">Заказы и статусы синхронизируются с ладно. OS (QA).</p>' +
      '<div class="cab-orders">' + ordersBlock + "</div>" +
      "</section></div>";
    bindStars(root);
    bindRepeats(root);
    restoreUiState(root, uiState);
  }


  /* —— Живой трекинг курьера на карте Leaflet + OSM с 3D-метками «л.» и домика —— */
  let trackLeafletPromise = null;
  let trackMapConfigPromise = null;
  const trackMapState = {
    orderKey: null,
    hostEl: null,
    map: null,
    tileLayer: null,
    markers: { outlet: null, destination: null, courier: null },
    routeLines: [],
    userInteracted: false,
    fittedOnce: false,
    programmaticMove: false,
    lastTracking: null,
    initToken: 0,
  };

  function hasValidCoord(p) {
    return !!(p && typeof p.lat === "number" && typeof p.lng === "number" && Number.isFinite(p.lat) && Number.isFinite(p.lng));
  }

  function isTrackingVisible(order) {
    if (!order || order.cancelled) return false;
    if (order.osStatus === "DONE" || order.osStatus === "CANCELLED") return false;
    const tr = order.tracking;
    if (!tr || tr.visible !== true) return false;
    return hasValidCoord(tr.outlet) || hasValidCoord(tr.destination) || hasValidCoord(tr.courier);
  }

  function destroyTrackMap() {
    trackMapState.initToken += 1;
    if (trackMapState.map) {
      try { trackMapState.map.remove(); } catch (e) { /* ignore */ }
    }
    if (trackMapState.hostEl && trackMapState.hostEl.parentNode) {
      trackMapState.hostEl.parentNode.removeChild(trackMapState.hostEl);
    }
    trackMapState.orderKey = null;
    trackMapState.hostEl = null;
    trackMapState.map = null;
    trackMapState.tileLayer = null;
    trackMapState.markers = { outlet: null, destination: null, courier: null };
    trackMapState.routeLines = [];
    trackMapState.userInteracted = false;
    trackMapState.fittedOnce = false;
    trackMapState.programmaticMove = false;
    trackMapState.lastTracking = null;
  }

  function ensureTrackLeaflet() {
    if (window.L && typeof window.L.map === "function") return Promise.resolve(window.L);
    if (trackLeafletPromise) return trackLeafletPromise;
    trackLeafletPromise = new Promise(function (resolve, reject) {
      if (!document.querySelector('link[data-hlebno-leaflet]')) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "js/vendor/leaflet.css";
        link.setAttribute("data-hlebno-leaflet", "1");
        document.head.appendChild(link);
      }
      const existingScript = document.querySelector('script[src*="js/vendor/leaflet.js"]');
      if (existingScript) {
        existingScript.addEventListener("load", function () {
          if (window.L && typeof window.L.map === "function") resolve(window.L);
          else reject(new Error("Leaflet не загрузился"));
        });
        existingScript.addEventListener("error", function () {
          trackLeafletPromise = null;
          reject(new Error("Не удалось загрузить карту"));
        });
        return;
      }
      const script = document.createElement("script");
      script.src = "js/vendor/leaflet.js";
      script.async = true;
      script.onload = function () {
        if (window.L && typeof window.L.map === "function") resolve(window.L);
        else reject(new Error("Leaflet не загрузился"));
      };
      script.onerror = function () {
        trackLeafletPromise = null;
        reject(new Error("Не удалось загрузить карту"));
      };
      document.head.appendChild(script);
    });
    return trackLeafletPromise;
  }

  function getTrackMapConfig() {
    if (trackMapConfigPromise) return trackMapConfigPromise;
    const fallback = {
      provider: "osm",
      tileUrl: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      attribution: "&copy; OpenStreetMap",
      maxZoom: 19,
    };
    if (!window.HlebnoOS || typeof window.HlebnoOS.getAddressConfig !== "function") {
      trackMapConfigPromise = Promise.resolve(fallback);
      return trackMapConfigPromise;
    }
    trackMapConfigPromise = window.HlebnoOS.getAddressConfig()
      .then(function (cfg) {
        if (cfg && cfg.map && cfg.map.tileUrl) return cfg.map;
        return fallback;
      })
      .catch(function () { return fallback; });
    return trackMapConfigPromise;
  }

  function formatCourierAge(iso) {
    if (!iso) return "";
    const ts = new Date(iso).getTime();
    if (!Number.isFinite(ts)) return "";
    const diffSec = Math.max(0, Math.round((Date.now() - ts) / 1000));
    if (diffSec < 15) return "обновлено только что";
    if (diffSec < 60) return "обновлено " + diffSec + " с назад";
    const mins = Math.round(diffSec / 60);
    if (mins < 60) return "обновлено " + mins + " мин назад";
    return "обновлено в " + new Date(ts).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
  }

  function trackingStatusMeta(tr) {
    const c = tr && tr.courier;
    if (!c || !hasValidCoord(c)) {
      return {
        tone: "waiting",
        badge: "Ждём геопозицию курьера",
        sub: "Точка появится, как только курьер откроет маршрут на телефоне",
      };
    }
    if (c.stale) {
      return {
        tone: "stale",
        badge: "Сигнал был давно",
        sub: formatCourierAge(c.updatedAt) || "Ожидаем обновление GPS с телефона курьера",
      };
    }
    return {
      tone: "live",
      badge: "Курьер в пути",
      sub: formatCourierAge(c.updatedAt) || "Обновляется в реальном времени",
    };
  }

  function bakery3dSvg() {
    return (
      '<svg class="trk-3d-svg" viewBox="0 0 64 74" width="56" height="66" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="trkBakTop" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#47352D"/>' +
            '<stop offset="55%" stop-color="#2D211C"/>' +
            '<stop offset="100%" stop-color="#1E1512"/>' +
          '</linearGradient>' +
          '<linearGradient id="trkBakSideL" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#241915"/>' +
            '<stop offset="100%" stop-color="#140D0B"/>' +
          '</linearGradient>' +
          '<linearGradient id="trkBakSideR" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#352721"/>' +
            '<stop offset="100%" stop-color="#1A120F"/>' +
          '</linearGradient>' +
          '<linearGradient id="trkDotGrad" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#E87143"/>' +
            '<stop offset="60%" stop-color="#C34D25"/>' +
            '<stop offset="100%" stop-color="#963414"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<ellipse cx="32" cy="66" rx="19" ry="5.5" fill="rgba(12,7,5,0.48)"/>' +
        '<polygon points="32,63 26,53 38,53" fill="#1C1310"/>' +
        '<path d="M11 26 L32 39 L32 54 L11 41 Z" fill="url(#trkBakSideL)"/>' +
        '<path d="M53 26 L32 39 L32 54 L53 41 Z" fill="url(#trkBakSideR)"/>' +
        '<path d="M32 10 L53 23.5 C54.5 24.4 54.5 26.6 53 27.5 L34 39.2 C32.8 40 31.2 40 30 39.2 L11 27.5 C9.5 26.6 9.5 24.4 11 23.5 Z" fill="url(#trkBakTop)" stroke="rgba(244,239,230,0.34)" stroke-width="1.2"/>' +
        '<path d="M15 24.5 L32 14 L49 24.5" fill="none" stroke="rgba(244,239,230,0.22)" stroke-width="1.1" stroke-linecap="round"/>' +
        '<g transform="translate(0, 1.5)">' +
          '<text x="27" y="33.5" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-weight="800" font-size="22" fill="rgba(10,6,4,0.55)">л</text>' +
          '<text x="26.5" y="32" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-weight="800" font-size="22" fill="#F4EFE6">л</text>' +
          '<circle cx="40.5" cy="30.2" r="4.3" fill="rgba(10,6,4,0.5)"/>' +
          '<circle cx="40" cy="29" r="4.3" fill="url(#trkDotGrad)" stroke="rgba(255,235,220,0.45)" stroke-width="0.8"/>' +
          '<circle cx="38.6" cy="27.5" r="1.2" fill="rgba(255,244,235,0.75)"/>' +
        '</g>' +
      '</svg>'
    );
  }

  function house3dSvg() {
    return (
      '<svg class="trk-3d-svg" viewBox="0 0 64 74" width="56" height="66" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="trkRoofL" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#DF6A3E"/>' +
            '<stop offset="100%" stop-color="#B8441E"/>' +
          '</linearGradient>' +
          '<linearGradient id="trkRoofR" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#9E3A1A"/>' +
            '<stop offset="100%" stop-color="#74270F"/>' +
          '</linearGradient>' +
          '<linearGradient id="trkWallL" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#44332C"/>' +
            '<stop offset="100%" stop-color="#2A1F1A"/>' +
          '</linearGradient>' +
          '<linearGradient id="trkWallR" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#2C201B"/>' +
            '<stop offset="100%" stop-color="#19110E"/>' +
          '</linearGradient>' +
          '<linearGradient id="trkWinGlow" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#FFF2DC"/>' +
            '<stop offset="100%" stop-color="#F3C99F"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<ellipse cx="32" cy="66" rx="19" ry="5.5" fill="rgba(12,7,5,0.48)"/>' +
        '<polygon points="32,63 26.5,54 37.5,54" fill="#1B120F"/>' +
        '<polygon points="15,34 32,44 32,57 15,47" fill="url(#trkWallL)"/>' +
        '<polygon points="49,34 32,44 32,57 49,47" fill="url(#trkWallR)"/>' +
        '<polygon points="40,14 45,17 45,25 40,22" fill="#7D2C13"/>' +
        '<polygon points="45,17 48,15.5 48,23.5 45,25" fill="#591E0C"/>' +
        '<polygon points="32,12 10,29 14,32 32,20 50,32 54,29" fill="url(#trkRoofL)" stroke="rgba(255,235,220,0.32)" stroke-width="0.9"/>' +
        '<polygon points="32,12 54,29 50,32 32,20" fill="url(#trkRoofR)"/>' +
        '<polygon points="14,32 32,20 50,32 32,43" fill="#32241E" opacity="0.22"/>' +
        '<polygon points="19,38.5 26.5,43 26.5,50 19,45.5" fill="url(#trkWinGlow)" stroke="#1E1512" stroke-width="0.9"/>' +
        '<line x1="22.75" y1="40.75" x2="22.75" y2="47.75" stroke="#3A271F" stroke-width="0.8"/>' +
        '<line x1="19" y1="42" x2="26.5" y2="46.5" stroke="#3A271F" stroke-width="0.8"/>' +
        '<polygon points="36.5,45.5 43,41.8 43,50.5 36.5,54.2" fill="#634030" stroke="#1C1310" stroke-width="0.9"/>' +
        '<circle cx="41.2" cy="46.5" r="0.9" fill="#F3C99F"/>' +
      '</svg>'
    );
  }

  function courierMarkerHtml(stale) {
    return (
      '<div class="trk-courier' + (stale ? " is-stale" : "") + '">' +
        '<span class="trk-courier-pulse" aria-hidden="true"></span>' +
        '<span class="trk-courier-core">' +
          '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<circle cx="6.5" cy="17.5" r="2.5"/>' +
            '<circle cx="17.5" cy="17.5" r="2.5"/>' +
            '<path d="M9 17.5h4l2-6.5h2.5"/>' +
            '<path d="M12.5 8h3l1.5 3"/>' +
            '<path d="M6.5 15l2.5-4h4"/>' +
          '</svg>' +
        '</span>' +
      '</div>'
    );
  }

  function createBakeryIcon(L, label) {
    return L.divIcon({
      className: "trk-marker-wrap trk-marker-bakery",
      html:
        '<div class="trk-3d-pin">' +
          bakery3dSvg() +
          '<span class="trk-pin-tag">' + escapeHtml(label || "пекарня ладно.") + "</span>" +
        "</div>",
      iconSize: [56, 66],
      iconAnchor: [28, 56],
    });
  }

  function createHouseIcon(L) {
    return L.divIcon({
      className: "trk-marker-wrap trk-marker-house",
      html:
        '<div class="trk-3d-pin">' +
          house3dSvg() +
          '<span class="trk-pin-tag">Ваш дом</span>' +
        "</div>",
      iconSize: [56, 66],
      iconAnchor: [28, 56],
    });
  }

  function createCourierIcon(L, stale) {
    return L.divIcon({
      className: "trk-marker-wrap track-courier-marker" + (stale ? " is-stale" : ""),
      html: courierMarkerHtml(stale),
      iconSize: [44, 44],
      iconAnchor: [22, 22],
    });
  }

  function collectTrackingPoints(tr) {
    const pts = [];
    if (tr && hasValidCoord(tr.outlet)) pts.push([tr.outlet.lat, tr.outlet.lng]);
    if (tr && hasValidCoord(tr.courier)) pts.push([tr.courier.lat, tr.courier.lng]);
    if (tr && hasValidCoord(tr.destination)) pts.push([tr.destination.lat, tr.destination.lng]);
    return pts;
  }

  function fitTrackBounds(L, map, tr, force) {
    if (!map || !tr) return;
    if (!force && trackMapState.userInteracted) return;
    const pts = collectTrackingPoints(tr);
    if (!pts.length) return;
    trackMapState.programmaticMove = true;
    try {
      if (pts.length === 1) {
        map.setView(pts[0], 15, { animate: !!force });
      } else {
        const bounds = L.latLngBounds(pts);
        map.fitBounds(bounds, { paddingTopLeft: [56, 78], paddingBottomRight: [56, 44], maxZoom: 15, animate: !!force });
      }
      trackMapState.fittedOnce = true;
    } finally {
      setTimeout(function () { trackMapState.programmaticMove = false; }, 350);
    }
  }

  function syncTrackLayers(L, map, tr) {
    if (!L || !map || !tr) return;
    trackMapState.lastTracking = tr;

    // 1. Outlet 3D «л.»
    if (hasValidCoord(tr.outlet)) {
      const ll = [tr.outlet.lat, tr.outlet.lng];
      if (!trackMapState.markers.outlet) {
        trackMapState.markers.outlet = L.marker(ll, {
          icon: createBakeryIcon(L, "пекарня ладно."),
          zIndexOffset: 200,
          keyboard: false,
        }).addTo(map);
      } else {
        trackMapState.markers.outlet.setLatLng(ll);
      }
    } else if (trackMapState.markers.outlet) {
      map.removeLayer(trackMapState.markers.outlet);
      trackMapState.markers.outlet = null;
    }

    // 2. Destination 3D house
    if (hasValidCoord(tr.destination)) {
      const ll = [tr.destination.lat, tr.destination.lng];
      if (!trackMapState.markers.destination) {
        trackMapState.markers.destination = L.marker(ll, {
          icon: createHouseIcon(L),
          zIndexOffset: 210,
          keyboard: false,
        }).addTo(map);
      } else {
        trackMapState.markers.destination.setLatLng(ll);
      }
    } else if (trackMapState.markers.destination) {
      map.removeLayer(trackMapState.markers.destination);
      trackMapState.markers.destination = null;
    }

    // 3. Courier live beacon
    if (hasValidCoord(tr.courier)) {
      const ll = [tr.courier.lat, tr.courier.lng];
      const stale = Boolean(tr.courier.stale);
      if (!trackMapState.markers.courier) {
        trackMapState.markers.courier = L.marker(ll, {
          icon: createCourierIcon(L, stale),
          zIndexOffset: 350,
          keyboard: false,
        }).addTo(map);
      } else {
        trackMapState.markers.courier.setLatLng(ll);
        trackMapState.markers.courier.setIcon(createCourierIcon(L, stale));
      }
    } else if (trackMapState.markers.courier) {
      map.removeLayer(trackMapState.markers.courier);
      trackMapState.markers.courier = null;
    }

    // 4. Route dashed lines
    trackMapState.routeLines.forEach(function (line) {
      try { map.removeLayer(line); } catch (e) { /* ignore */ }
    });
    trackMapState.routeLines = [];

    const hasOut = hasValidCoord(tr.outlet);
    const hasCour = hasValidCoord(tr.courier);
    const hasDest = hasValidCoord(tr.destination);

    if (hasOut && hasCour && hasDest) {
      const doneLine = L.polyline(
        [[tr.outlet.lat, tr.outlet.lng], [tr.courier.lat, tr.courier.lng]],
        { color: "#F4EFE6", weight: 3, opacity: 0.45, dashArray: "4 7", lineCap: "round" }
      ).addTo(map);
      const activeLine = L.polyline(
        [[tr.courier.lat, tr.courier.lng], [tr.destination.lat, tr.destination.lng]],
        { color: "#C34D25", weight: 3.5, opacity: 0.92, dashArray: "8 7", lineCap: "round" }
      ).addTo(map);
      trackMapState.routeLines.push(doneLine, activeLine);
    } else if (hasOut && hasDest) {
      const planned = L.polyline(
        [[tr.outlet.lat, tr.outlet.lng], [tr.destination.lat, tr.destination.lng]],
        { color: "#D86B43", weight: 3, opacity: 0.78, dashArray: "7 8", lineCap: "round" }
      ).addTo(map);
      trackMapState.routeLines.push(planned);
    } else if (hasCour && hasDest) {
      const active = L.polyline(
        [[tr.courier.lat, tr.courier.lng], [tr.destination.lat, tr.destination.lng]],
        { color: "#C34D25", weight: 3.5, opacity: 0.92, dashArray: "8 7", lineCap: "round" }
      ).addTo(map);
      trackMapState.routeLines.push(active);
    }

    if (!trackMapState.fittedOnce) {
      fitTrackBounds(L, map, tr, false);
    }
  }

  function trackingCardHTML(order) {
    const tr = order.tracking;
    const meta = trackingStatusMeta(tr);
    return (
      '<section class="cab-card cab-track-map-card" data-track-map>' +
        '<div class="trk-head">' +
          '<div class="trk-head-copy">' +
            '<div class="trk-status-row">' +
              '<span class="trk-dot is-' + meta.tone + '" aria-hidden="true"></span>' +
              '<b class="trk-badge" data-track-badge>' + escapeHtml(meta.badge) + '</b>' +
            '</div>' +
            '<p class="trk-sub" data-track-sub>' + escapeHtml(meta.sub) + '</p>' +
          '</div>' +
          '<button type="button" class="trk-fit-btn" data-track-fit>Показать маршрут</button>' +
        '</div>' +
        '<div class="trk-map-frame" data-track-map-slot></div>' +
        '<div class="trk-legend" aria-label="Обозначения на карте">' +
          '<span class="trk-leg-item"><span class="trk-leg-l">л<i class="brand-dot">.</i></span> Пекарня</span>' +
          '<span class="trk-leg-item"><span class="trk-leg-home" aria-hidden="true"></span> Ваш дом</span>' +
          '<span class="trk-leg-item"><span class="trk-leg-courier" aria-hidden="true"></span> Курьер</span>' +
        '</div>' +
      '</section>'
    );
  }

  function mountOrUpdateTrackMap(root, order, detachedHost) {
    const card = root.querySelector("[data-track-map]");
    if (!card || !isTrackingVisible(order)) {
      destroyTrackMap();
      return;
    }
    const slot = card.querySelector("[data-track-map-slot]");
    if (!slot) return;
    const orderKey = String(order.osId || order.id);
    const tr = order.tracking;

    const fitBtn = card.querySelector("[data-track-fit]");
    if (fitBtn) {
      fitBtn.addEventListener("click", function () {
        trackMapState.userInteracted = false;
        if (window.L && trackMapState.map) {
          fitTrackBounds(window.L, trackMapState.map, trackMapState.lastTracking || tr, true);
        }
      });
    }

    // Reuse existing map instance without recreation on 8s poll
    if (detachedHost && trackMapState.map && trackMapState.orderKey === orderKey) {
      slot.appendChild(detachedHost);
      trackMapState.hostEl = detachedHost;
      if (window.L) {
        syncTrackLayers(window.L, trackMapState.map, tr);
        setTimeout(function () {
          if (trackMapState.map) trackMapState.map.invalidateSize(false);
        }, 40);
      }
      return;
    }

    destroyTrackMap();
    trackMapState.orderKey = orderKey;
    const myToken = ++trackMapState.initToken;
    const canvas = document.createElement("div");
    canvas.className = "trk-map-canvas";
    canvas.setAttribute("role", "region");
    canvas.setAttribute("aria-label", "Карта доставки заказа");
    slot.appendChild(canvas);
    trackMapState.hostEl = canvas;

    Promise.all([ensureTrackLeaflet(), getTrackMapConfig()])
      .then(function (res) {
        if (trackMapState.initToken !== myToken) return;
        if (!canvas.isConnected) return;
        const L = res[0];
        const cfg = res[1];
        const pts = collectTrackingPoints(tr);
        const start = pts[0] || [60.006, 30.254];
        const map = L.map(canvas, {
          center: start,
          zoom: 14,
          zoomControl: true,
          attributionControl: true,
        });
        if (map.attributionControl && typeof map.attributionControl.setPrefix === "function") {
          map.attributionControl.setPrefix("Leaflet");
        }
        const tileClass = cfg.provider === "osm" ? "s2-map-tiles-warm" : "";
        const tileLayer = L.tileLayer(cfg.tileUrl, {
          attribution: cfg.attribution || "&copy; OpenStreetMap",
          maxZoom: cfg.maxZoom || 19,
          className: tileClass,
        }).addTo(map);

        map.on("dragstart zoomstart", function () {
          if (!trackMapState.programmaticMove) trackMapState.userInteracted = true;
          canvas.classList.add("is-map-zooming");
        });
        map.on("zoomend moveend", function () {
          canvas.classList.remove("is-map-zooming");
        });

        trackMapState.map = map;
        trackMapState.tileLayer = tileLayer;
        syncTrackLayers(L, map, tr);
        setTimeout(function () {
          if (trackMapState.map === map) {
            map.invalidateSize(false);
            if (!trackMapState.userInteracted) fitTrackBounds(L, map, tr, false);
          }
        }, 120);
      })
      .catch(function () {
        if (trackMapState.initToken !== myToken) return;
        slot.innerHTML = '<div class="trk-map-fallback">Карта временно недоступна — статус заказа обновляется автоматически</div>';
      });
  }

  function paintOrder(root) {
    const user = C.auth();
    if (!user) return;
    const uiState = captureUiState(root);
    C.ensureDemoOrders();
    if (C.settleLoyalty) C.settleLoyalty();
    const params = new URLSearchParams(location.search);
    const order = C.orderById(params.get("id"));
    if (!order) {
      destroyTrackMap();
      root.innerHTML =
        '<div class="cab">' +
        '<a class="cab-back" href="profile.html#orders">' + backSvg() + " К заказам</a>" +
        "<p>Заказ не найден. Возможно, он относится к другому аккаунту.</p></div>";
      return;
    }
    const stage = C.orderStage(order);
    const names = C.STAGES;
    const delivered = stage >= 3;
    const rate = C.rating(order.id);
    const when = formatDay(order.at) + ", " + formatTime(order.at);
    const typ = order.method === "pickup" ? "Самовывоз" : "Доставка";
    const addr = order.address || (order.method === "pickup" ? C.PICKUP_ADDR : "Адрес не указан");
    const city = "Санкт-Петербург";
    const dueInfo = order.dueAt && C.formatDueAt ? C.formatDueAt(order.dueAt) : null;
    const eta = delivered
      ? ""
      : (dueInfo
          ? '<p class="cab-eta">' + (order.method === "pickup" ? "Самовывоз " : "Доставка ") + escapeHtml(dueInfo.label) + "</p>"
          : '<p class="cab-eta">Ожидаем к ' + escapeHtml(C.orderEta(order)) + "</p>");
    const view = L && L.state ? L.state(user) : null;
    const mini = view && L.cardHTML ? L.cardHTML(view, { mini: true }) : "";
    let loyLine = "";
    if (order.bonusRedeemed > 0 || order.bonusEarn > 0) {
      const bits = [];
      if (order.bonusRedeemed > 0) {
        bits.push("Списано " + (H && H.money ? H.money(order.bonusRedeemed) : order.bonusRedeemed + " ₽"));
      }
      if (order.bonusEarn > 0) {
        bits.push((order.bonusCredited || delivered ? "Начислено +" : "Начислим +") + order.bonusEarn +
          (order.bonusCredited || delivered ? "" : " после доставки"));
      }
      loyLine = '<div class="cab-loy">' + mini + "<p>" + bits.join(" · ") + (order.live ? "" : " · демо") + "</p></div>";
    }
    const canReview = (delivered || order.osStatus === "DONE" || order.osStatus === "DELIVERED") && !order.cancelled && order.osStatus !== "CANCELLED";
    const rateCard = canReview ? reviewCardHTML(order) : "";
    const stageHeadings = [
      "Заказ принят",
      "Печём ваш заказ",
      order.method === "pickup" ? "Заказ готов к выдаче" : "Курьер уже в пути",
      order.method === "pickup" ? "Заказ выдан" : "Заказ доставлен",
    ];
    const statusHeading = order.osStatusLabel || stageHeadings[stage] || names[stage];
    const livePill = delivered
      ? '<span class="cab-live-pill is-done">Завершён</span>'
      : '';
    const orderItemsRows = (order.items || [])
      .map(function (it) {
        const lineSum = (it.price || 0) * (it.qty || 1);
        return (
          '<div class="cab-item-row"><span>' +
          escapeHtml(itemTitle(it)) +
          (it.qty > 1 ? " × " + it.qty : "") +
          "</span><b>" +
          escapeHtml(H && H.money ? H.money(lineSum) : lineSum + " ₽") +
          "</b></div>"
        );
      })
      .join("") +
      (order.method === "delivery"
        ? '<div class="cab-item-row is-sub"><span>Доставка</span><b>' +
          (order.fee ? escapeHtml(H && H.money ? H.money(order.fee) : order.fee + " ₽") : "Бесплатно") +
          "</b></div>"
        : "") +
      (order.discount > 0
        ? '<div class="cab-item-row is-disc"><span>Скидка</span><b>−' +
          escapeHtml(H && H.money ? H.money(order.discount) : order.discount + " ₽") +
          "</b></div>"
        : "") +
      (order.bonusRedeemed > 0
        ? '<div class="cab-item-row is-disc"><span>Бонусы</span><b>−' +
          escapeHtml(H && H.money ? H.money(order.bonusRedeemed) : order.bonusRedeemed + " ₽") +
          "</b></div>"
        : "") +
      '<div class="cab-item-row is-total"><span>Итого</span><b>' +
      moneySuper(order.total, { kop: true }) +
      "</b></div>";
    const showTrackMap = isTrackingVisible(order);
    const orderKey = String(order.osId || order.id);
    let detachedTrackHost = null;
    if (showTrackMap && trackMapState.map && trackMapState.orderKey === orderKey && trackMapState.hostEl) {
      detachedTrackHost = trackMapState.hostEl;
      if (detachedTrackHost.parentNode) detachedTrackHost.parentNode.removeChild(detachedTrackHost);
    } else if (!showTrackMap) {
      destroyTrackMap();
    }
    const trackCard = showTrackMap ? trackingCardHTML(order) : "";
    root.innerHTML =
      '<div class="cab cab-track">' +
      '<div class="cab-top">' +
      '<a class="cab-back-ico" href="profile.html#orders" aria-label="Назад">' + backSvg() + "</a>" +
      '<h1>Заказ ' + escapeHtml(order.code || String(order.id)) + "</h1>" +
      livePill +
      "</div>" +
      '<section class="cab-card cab-tracker-card">' +
      liveTrackHTML(order, stage) +
      eta +
      '<div class="cab-place cab-place-inline">' +
      "<div><b>" + typ + "</b><p>" + escapeHtml(addr) + "</p><p class=\"cab-city\">" + city + " · демо</p></div>" +
      '<a class="cab-route" href="' + escapeHtml(mapsUrl(addr)) + '" target="_blank" rel="noopener noreferrer">Маршрут</a>' +
      "</div>" +
      "</section>" +
      trackCard +
      rateCard +
      '<section class="cab-card cab-detail">' +
      '<div class="cab-detail-top">' +
      '<div><b class="cab-code">Состав заказа</b>' +
      '<span class="cab-detail-sum">' + escapeHtml(when) + "</span></div>" +
      "</div>" +
      photosHTML(order.items) +
      '<div class="cab-items-list">' + orderItemsRows + "</div>" +
      loyLine +
      "</section>" +
      '<div class="cab-actions">' +
      '<button type="button" class="cab-btn-ghost" data-open-receipt>Чек</button>' +
      '<a class="cab-btn-ghost" href="contacts.html">Связаться с нами</a>' +
      '<a class="cab-btn-ghost cab-support-btn" data-support-order href="' + escapeHtml(supportUrl(order.osNumber)) + '" target="_blank" rel="noopener noreferrer">Проблема с заказом</a>' +
      "</div>" +
      receiptHTML(order) +
      '<div class="cab-sticky">' +
      '<button type="button" class="btn cab-sticky-btn" data-repeat="' + escapeHtml(String(order.id)) + '">Повторить заказ</button>' +
      "</div></div>";
    bindStars(root);
    bindReviewForm(root, order);
    bindRepeats(root);
    bindReceipt(root);
    restoreUiState(root, uiState);
    if (showTrackMap) mountOrUpdateTrackMap(root, order, detachedTrackHost);
    else destroyTrackMap();
  }

  function bindRepeats(root) {
    root.querySelectorAll("[data-repeat]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        const order = C.orderById(btn.getAttribute("data-repeat"));
        if (order) repeatOrder(order);
      });
    });
  }
  function bindReceipt(root) {
    const sheet = root.querySelector("[data-receipt]");
    if (!sheet) return;
    function open() {
      sheet.removeAttribute("hidden");
      document.body.classList.add("cab-sheet-open");
    }
    function close() {
      sheet.setAttribute("hidden", "");
      document.body.classList.remove("cab-sheet-open");
    }
    root.querySelectorAll("[data-open-receipt]").forEach(function (btn) {
      btn.addEventListener("click", open);
    });
    root.querySelectorAll("[data-receipt-close]").forEach(function (btn) {
      btn.addEventListener("click", close);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });
  }

  function mountCabinet() {
    /* [data-cabinet] рисует js/stage3.js; здесь обслуживаем только страницу заказа [data-order-page],
       чтобы при загрузке и переходе в кабинет не мелькал старый экран. */
    const orderRoot = document.querySelector("[data-order-page]");
    if (orderRoot && C.auth()) paintOrder(orderRoot);
  }
  if (!window.__hlebnoCabAuth) {
    window.__hlebnoCabAuth = true;
    window.addEventListener("hlebno:orders", function () {
      const or = document.querySelector("[data-order-page]");
      if (or && C.auth()) paintOrder(or);
    });
    window.addEventListener("hlebno:auth", function () {
      const orderRoot = document.querySelector("[data-order-page]");
      if (orderRoot && C.auth()) paintOrder(orderRoot);
    });
    window.addEventListener("hlebno:loyalty", function () {
      const orderRoot = document.querySelector("[data-order-page]");
      if (orderRoot && C.auth()) paintOrder(orderRoot);
    });
  }
  mountCabinet();

  window.HlebnoCabinet = {
    greeting: greeting,
    moneySuper: moneySuper,
    repeatOrder: repeatOrder,
    yearSavings: yearSavings,
    mount: mountCabinet,
  };
})();
