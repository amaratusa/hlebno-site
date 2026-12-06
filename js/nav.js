(function () {
  const button = document.querySelector(".burger");
  const drawer = document.getElementById("drawer");
  const close = drawer && drawer.querySelector(".drawer-close");
  if (!button || !drawer || !close) return;
  function setOpen(open, restore = false) {
    drawer.hidden = !open;
    button.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("nav-open", open);
    if (open) close.focus();
    else if (restore) button.focus();
  }
  button.addEventListener("click", () => setOpen(drawer.hidden));
  close.addEventListener("click", () => setOpen(false, true));
  drawer.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !drawer.hidden) setOpen(false, true);
  });
})();
