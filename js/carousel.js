(function () {
  const products = window.HLEBNO_PRODUCTS || [];
  const root = document.getElementById("carousel");
  const viewport = document.getElementById("viewport");
  const caption = document.getElementById("caption");
  if (!root || !products.length) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
  const INTERVAL = 3000;
  const DURATION = reduceMotion ? 400 : 900;
  const SWIPE_MIN = 40;
  const TOUCH_GUARD_MS = 1500;

  let index = 0;
  let timer = null;
  let locked = false;
  let hovering = false;
  let pointerStart = null;
  let touchGuardUntil = 0;
  let swipeConsumed = false;

  // The studio originals stay in the light theme and on product pages.
  const darkCutouts = new Set(["roggenmischbrot", "bauernbrot", "laugenbrezel", "pumpernickel", "dinkelbrot"]);
  const darkSources = [];
  function syncBreadTheme() {
    const dark = document.documentElement.dataset.theme === "dark";
    darkSources.forEach(({source, url}) => {
      if (dark) source.setAttribute("srcset", url);
      else source.removeAttribute("srcset");
    });
  }

  const slides = products.map((product, i) => {
    const slide = document.createElement("div");
    slide.className = "slide" + (i === 0 ? " is-active" : "");
    slide.dataset.index = String(i);
    const link = document.createElement("a");
    link.className = "bread";
    link.href = "product.html?id=" + encodeURIComponent(product.id);
    link.setAttribute("aria-label", product.name + " — открыть карточку");
    const img = document.createElement("img");
    img.src = product.image;
    img.alt = product.alt;
    img.width = 1600;
    img.height = 900;
    if (i > 0) img.loading = "lazy";
    if (darkCutouts.has(product.id)) {
      const picture = document.createElement("picture");
      const source = document.createElement("source");
      source.type = "image/webp";
      darkSources.push({source, url: "img/carousel-dark/" + product.id + ".webp"});
      picture.append(source, img);
      link.appendChild(picture);
    } else {
      link.appendChild(img);
    }
    slide.appendChild(link);
    viewport.appendChild(slide);
    return slide;
  });

  syncBreadTheme();
  new MutationObserver(syncBreadTheme).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  const captions = products.map((product, i) => {
    const el = document.createElement("div");
    el.className = "caption-item" + (i === 0 ? " is-shown" : "");
    el.innerHTML =
      "<h2>" +
      product.name +
      '</h2><p class="desc">' +
      product.descriptor +
      '</p><p class="price">' +
      product.priceLabel +
      ' <span class="example">пример цены</span></p>';
    caption.appendChild(el);
    return el;
  });

  function wrap(i) {
    return (i + products.length) % products.length;
  }

  function showCaption(i) {
    captions.forEach((el, n) => el.classList.toggle("is-shown", n === i));
  }

  function canUseHover() {
    return hoverQuery.matches && Date.now() >= touchGuardUntil;
  }

  function markTouch() {
    touchGuardUntil = Date.now() + TOUCH_GUARD_MS;
    clearHover(false);
  }

  function clearHover(restart) {
    hovering = false;
    root.classList.remove("is-hover");
    slides.forEach((slide) => {
      const img = slide.querySelector("img");
      if (img) img.style.transform = "";
    });
    if (restart) play();
  }

  function goTo(nextIndex, direction) {
    nextIndex = wrap(nextIndex);
    if (nextIndex === index || locked) return Promise.resolve();
    const dir =
      direction || (nextIndex > index || (index === products.length - 1 && nextIndex === 0) ? 1 : -1);
    const current = slides[index];
    const incoming = slides[nextIndex];
    locked = true;

    if (reduceMotion) {
      current.className = "slide";
      incoming.className = "slide is-active";
      index = nextIndex;
      showCaption(index);
      window.setTimeout(() => {
        locked = false;
      }, DURATION);
      return Promise.resolve();
    }

    incoming.className = "slide " + (dir === 1 ? "is-prep-right" : "is-prep-left");
    void incoming.offsetWidth;
    current.className = "slide is-exit " + (dir === 1 ? "is-exit-left" : "is-exit-right");
    incoming.className = "slide is-enter";
    showCaption(nextIndex);

    return new Promise((resolve) => {
      window.setTimeout(() => {
        current.className = "slide";
        incoming.className = "slide is-active";
        index = nextIndex;
        locked = false;
        resolve();
      }, DURATION);
    });
  }

  function stop() {
    if (timer) {
      window.clearTimeout(timer);
      timer = null;
    }
  }

  function play() {
    stop();
    if (hovering || document.hidden) return;
    timer = window.setTimeout(tick, INTERVAL);
  }

  function tick() {
    if (hovering || document.hidden) return;
    if (locked) {
      timer = window.setTimeout(tick, 80);
      return;
    }
    goTo(index + 1, 1).then(() => {
      if (!hovering && !document.hidden) play();
    });
  }

  function setHover(on) {
    if (on && !canUseHover()) on = false;
    hovering = on;
    root.classList.toggle("is-hover", on);
    if (on) stop();
    else play();
  }

  function resumeAfterInteraction() {
    clearHover(false);
    play();
  }

  viewport.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    if (!canUseHover()) return;
    setHover(true);
  });

  viewport.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "mouse") return;
    setHover(false);
  });

  // Ignore leftover :hover / mouseenter from earlier browsers after a touch.
  viewport.addEventListener("mouseenter", () => {
    if (!canUseHover()) clearHover(false);
  });

  viewport.addEventListener(
    "pointerdown",
    (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      swipeConsumed = false;
      pointerStart = {
        x: event.clientX,
        y: event.clientY,
        t: Date.now(),
        type: event.pointerType || "mouse",
      };
      if (pointerStart.type !== "mouse") markTouch();
    },
    { passive: true }
  );

  viewport.addEventListener("click", (event) => {
    const start = pointerStart;
    pointerStart = null;
    if (swipeConsumed || (start && Math.abs(event.clientX - start.x) > 12)) {
      event.preventDefault();
      event.stopPropagation();
      swipeConsumed = false;
      resumeAfterInteraction();
      return;
    }
    if (start && start.type !== "mouse") {
      clearHover(false);
    }
  });

  function onPointerEnd(event) {
    if (!pointerStart) return;
    const start = pointerStart;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const dt = Date.now() - start.t;
    pointerStart = null;

    if (start.type !== "mouse") markTouch();

    const isSwipe = Math.abs(dx) >= SWIPE_MIN && Math.abs(dx) > Math.abs(dy) && dt <= 800;
    if (!isSwipe) {
      if (start.type !== "mouse") resumeAfterInteraction();
      return;
    }

    swipeConsumed = true;
    event.preventDefault();
    const move = dx < 0 ? goTo(index + 1, 1) : goTo(index - 1, -1);
    move.then(() => resumeAfterInteraction());
  }

  window.addEventListener("pointerup", onPointerEnd, { passive: false });
  window.addEventListener("pointercancel", () => {
    pointerStart = null;
    resumeAfterInteraction();
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      goTo(index - 1, -1).then(() => resumeAfterInteraction());
    }
    if (event.key === "ArrowRight") {
      goTo(index + 1, 1).then(() => resumeAfterInteraction());
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stop();
      return;
    }
    clearHover(true);
  });

  window.addEventListener("pageshow", () => {
    clearHover(true);
  });

  if (typeof hoverQuery.addEventListener === "function") {
    hoverQuery.addEventListener("change", () => {
      if (!hoverQuery.matches) clearHover(true);
    });
  }

  play();

  window.HlebnoCarousel = {
    next: () => goTo(index + 1, 1).then(() => resumeAfterInteraction()),
    prev: () => goTo(index - 1, -1).then(() => resumeAfterInteraction()),
    goTo,
    pause: stop,
    play,
    getIndex: () => index,
    setHover,
    reset: () => clearHover(true),
    isHovering: () => hovering,
  };
})();
