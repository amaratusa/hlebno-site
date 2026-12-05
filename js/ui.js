(function () {
  const cart = window.HlebnoCart;
  const auth = cart && cart.auth();

  document.querySelectorAll("[data-account]").forEach(function (a) {
    if (auth) {
      a.setAttribute("href", "profile.html");
      if (a.getAttribute("aria-label")) a.setAttribute("aria-label", "Личный кабинет");
    } else {
      a.setAttribute("href", "login.html");
    }
  });

  const n = cart ? cart.count() : 0;
  document.querySelectorAll("[data-cart-badge]").forEach(function (el) {
    if (n > 0) {
      el.hidden = false;
      el.textContent = String(n);
    } else {
      el.hidden = true;
      el.textContent = "";
    }
  });

  const burger = document.querySelector(".burger");
  const drawer = document.getElementById("drawer");
  const closeBtn = document.querySelector(".drawer-close");
  function openNav() {
    document.body.classList.add("nav-open");
    if (drawer) drawer.removeAttribute("hidden");
    if (burger) burger.setAttribute("aria-expanded", "true");
  }
  function closeNav() {
    document.body.classList.remove("nav-open");
    if (drawer) drawer.setAttribute("hidden", "");
    if (burger) burger.setAttribute("aria-expanded", "false");
  }
  if (burger) {
    burger.addEventListener("click", function () {
      if (document.body.classList.contains("nav-open")) closeNav();
      else openNav();
    });
  }
  if (closeBtn) closeBtn.addEventListener("click", closeNav);
  if (drawer) {
    drawer.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeNav);
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeNav();
  });

  window.addEventListener("hlebno:cart", function () {
    const c = window.HlebnoCart.count();
    document.querySelectorAll("[data-cart-badge]").forEach(function (el) {
      if (c > 0) {
        el.hidden = false;
        el.textContent = String(c);
      } else {
        el.hidden = true;
      }
    });
  });

  document.querySelectorAll("[data-logout]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      window.HlebnoCart.logout();
      window.location.href = "index.html";
    });
  });
})();
