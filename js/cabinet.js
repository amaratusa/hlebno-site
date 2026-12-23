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

  function paintOrder(root) {
    const user = C.auth();
    if (!user) return;
    const uiState = captureUiState(root);
    C.ensureDemoOrders();
    if (C.settleLoyalty) C.settleLoyalty();
    const params = new URLSearchParams(location.search);
    const order = C.orderById(params.get("id"));
    if (!order) {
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
