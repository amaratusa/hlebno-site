"""Copy only public storefront files to a new deployment directory."""
import os
import re
import shutil
import sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
out = Path(sys.argv[1] if len(sys.argv) > 1 else "dist").expanduser().resolve()
out.mkdir(parents=True, exist_ok=False)
for path in ("css", "fonts", "img", "js"):
    shutil.copytree(root / path, out / path)
for path in ("index.html", "home.html", "catalog.html", "product.html", "about.html", "contacts.html", "delivery.html", "menu.html", "404.html", "favicon.ico", "privacy-v1.html", "consent-v1.html"):
    shutil.copy2(root / path, out / path)
if os.environ.get("HLEBNO_BUYER_REG_BUILD") == "1":
    for path in (".htaccess", "buyer.html"):
        shutil.copy2(root / path, out / path)
    shutil.copytree(root / "api", out / "api")
else:
    for path in ("css/buyer.css", "js/buyer.js"):
        (out / path).unlink(missing_ok=True)
    for path in ("index.html", "home.html", "catalog.html", "product.html", "about.html", "contacts.html", "delivery.html", "404.html"):
        target = out / path
        target.write_text(re.sub(r"<!-- buyer-(drawer|tools):start -->.*?<!-- buyer-\1:end -->", "", target.read_text(encoding="utf-8"), flags=re.S)
            .replace('<a class="buyer-entry" href="buyer.html">Личный кабинет</a>', '')
            .replace('  <link rel="stylesheet" href="css/buyer.css">\n', ''), encoding="utf-8")
print("Public storefront ready:", out)
