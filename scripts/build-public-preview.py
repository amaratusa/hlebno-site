"""Build static files on REG.RU without Node.js. Target must be new."""
import re
import shutil
import sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
out = Path(sys.argv[1]).expanduser().resolve()
out.mkdir(parents=True, exist_ok=False)
for d in ("css", "fonts", "img", "js"):
    shutil.copytree(root / d, out / d)
if (root / "favicon.ico").is_file():
    shutil.copy2(root / "favicon.ico", out / "favicon.ico")

note = "Витрина готовится к открытию. Онлайн-заказы пока недоступны."
info = {
    "about.html": '<h1>О ХЛЕБНО</h1><p class="lead">Хлеб на закваске, фокачча, пироги и фермерская гастрономия.</p>',
    "contacts.html": '<h1>Контакты</h1><p><a class="btn ghost" href="mailto:info@xlebno.ru">info@xlebno.ru</a></p><p style="margin-top:18px">Адрес и график опубликуем перед открытием.</p>',
    "delivery.html": '<h1>Доставка и самовывоз</h1><p>Приём онлайн-заказов ещё не открыт. Опубликуем адрес и условия перед запуском.</p>',
}
for name in ("index.html", "catalog.html", "product.html", "about.html", "contacts.html", "delivery.html", "404.html", "menu.html", "home.html"):
    html = (root / name).read_text(encoding="utf-8")
    html = html.replace("</head>", '<link rel="stylesheet" href="css/launch-preview.css">\n</head>')
    if name in info:
        html = re.sub(r"<main>[\s\S]*?</main>", '<main><section class="page"><div class="wrap">' + info[name] + "</div></section></main>", html)
    html = html.replace("Пекарня в Санкт-Петербурге. Открываемся после Нового года.", "Хлеб и фермерская гастрономия.")
    html = re.sub(r'<p class="demo">Демо-версия:[^<]*</p>', '<p class="demo">Онлайн-заказы пока не принимаются.</p>', html)
    html = re.sub(r'<a[^>]*\bdata-account(?:\s|=)[^>]*>\s*(Кабинет|Войти)\s*</a>', "", html)
    if name == "index.html":
        html = html.replace("Смотреть каталог</a></div>", 'Смотреть каталог</a></div><p class="launch-note">' + note + "</p>")
    (out / name).write_text(html, encoding="utf-8")

(out / "css/launch-preview.css").write_text(
    ".hdr .tools,.drawer-foot,[data-account],.quick,[data-add],.pdp .act,.pdp .price,.pdp .stk,"
    ".pdp .comp,.pdp .story,.pdp .dl,.caption .price,.card .meta,.card .bd{display:none!important}"
    ".launch-note{font-size:13px;color:var(--soft);margin:6px auto 0}", encoding="utf-8")
assert (out / "index.html").is_file() and (out / "img/bread-collection/roggenmischbrot.webp").is_file()
assert not (out / "checkout.html").exists()
print("Verified release files in", out)
