(function () {
  const catalog = document.querySelector("[data-menu]");
  const productPage = document.querySelector("[data-pdp]");
  const products = window.HLEBNO_PRODUCTS;
  const categories = window.HLEBNO_CATEGORIES;
  const query = new URLSearchParams(location.search);
  const section = (body) => '<section class="page"><div class="wrap">' + body + '</div></section>';
  const note = '<p class="showcase-note">Фото иллюстративные. Цены и наличие опубликуем перед открытием.</p>';
  const back = '<p class="menu-back"><a href="catalog.html">← Каталог</a></p>';
  const itemLink = (p) => 'product.html?id=' + encodeURIComponent(p.id);
  const catTile = (c) => '<a class="bento-tile ' + c.span + '" href="catalog.html?cat=' + encodeURIComponent(c.slug) + '"><img src="' + c.image + '" alt=""><span class="bento-label"><b>' + c.name + '</b></span></a>';
  const card = (p) => '<article class="card"><a class="ph" href="' + itemLink(p) + '"><img src="' + p.image + '" alt="' + p.name + '"></a><h3><a href="' + itemLink(p) + '">' + p.name + '</a></h3><p class="sub">' + p.descriptor + '</p></article>';
  if (catalog) {
    const slug = query.get("cat");
    const cat = categories.find((c) => c.slug === slug);
    if (cat) {
      document.title = cat.name + " — ХЛЕБНО";
      const content = cat.slug === "bread" ? '<div class="grid">' + products.map(card).join("") + '</div>' : '<p>Подборку для этого раздела опубликуем перед открытием.</p>';
      catalog.innerHTML = section(back + '<h1>' + cat.name + '</h1>' + note + content);
    } else if (slug) {
      catalog.innerHTML = section(back + '<h1>Нет такой категории</h1>');
    } else {
      const tiles = categories.filter((c) => c.span !== "full").map(catTile).join("");
      const full = categories.filter((c) => c.span === "full").map(catTile).join("");
      catalog.innerHTML = section('<h1>Каталог</h1>' + note + '<div class="bento-stack"><div class="bento">' + tiles + '</div>' + full + '</div>');
    }
  }
  if (productPage) {
    const item = products.find((p) => p.id === query.get("id"));
    if (!item) {
      productPage.innerHTML = section(back + '<h1>Нет такой позиции</h1>');
      return;
    }
    document.title = item.name + " — ХЛЕБНО";
    productPage.innerHTML = section(back + '<div class="pdp"><div class="pdp-ph"><img src="' + item.image + '" alt="' + item.name + '"></div><div><h1>' + item.name + '</h1><p class="lead">' + item.descriptor + '</p>' + note + '</div></div>');
  }
})();
