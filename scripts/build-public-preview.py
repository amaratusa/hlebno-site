"""Copy only public storefront files to a new deployment directory."""
import shutil
import sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
out = Path(sys.argv[1] if len(sys.argv) > 1 else "dist").expanduser().resolve()
out.mkdir(parents=True, exist_ok=False)
for path in ("css", "fonts", "img", "js"):
    shutil.copytree(root / path, out / path)
for path in ("index.html", "home.html", "catalog.html", "product.html", "about.html", "contacts.html", "delivery.html", "menu.html", "404.html", "favicon.ico"):
    shutil.copy2(root / path, out / path)
print("Public storefront ready:", out)
