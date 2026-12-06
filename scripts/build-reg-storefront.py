#!/usr/bin/env python3
"""Build the public Reg.ru storefront with one host and fresh navigation."""
import os
from pathlib import Path
import subprocess
import sys

if len(sys.argv) != 2:
    raise SystemExit("usage: build-reg-storefront.py NEW_DOCUMENT_ROOT")
root = Path(sys.argv[1]).absolute()
scripts = Path(__file__).resolve().parent
env = os.environ.copy()
env.pop("HLEBNO_BUYER_REG_BUILD", None)
subprocess.run([sys.executable, str(scripts / "build-public-preview.py"), str(root)], env=env, check=True)
revision = "20261206-nav1"
if (root / ".htaccess").exists() or (root / "api").exists() or (root / "buyer.html").exists():
    raise SystemExit("unexpected runtime or rules in public-only build")
for page in root.glob("*.html"):
    body = page.read_text(encoding="utf-8")
    body = body.replace('href="index.html"', f'href="/?v={revision}"')
    body = body.replace('href="catalog.html"', f'href="/catalog.html?v={revision}"')
    page.write_text(body, encoding="utf-8")
assert 'href="/?v=' in (root / "catalog.html").read_text(encoding="utf-8")
assert 'href="/catalog.html?v=' in (root / "index.html").read_text(encoding="utf-8")
(root / ".htaccess").write_text(f"""# Only the Reg.ru production build uses these canonical redirects.
RewriteEngine On
RewriteCond %{{HTTP_HOST}} ^www\\.xlebno\\.ru$ [NC]
RewriteRule ^ https://xlebno.ru%{{REQUEST_URI}} [R=302,L,NE]
# THE_REQUEST matches a direct visit only; no loop with Apache DirectoryIndex.
RewriteCond %{{THE_REQUEST}} \\s/+index\\.html[?\\s] [NC]
RewriteRule ^index\\.html$ /?v={revision} [R=302,L,NE]
<IfModule mod_headers.c>
    <FilesMatch "\\.html$">
        Header always set Cache-Control "no-store, max-age=0"
    </FilesMatch>
</IfModule>
""", encoding="utf-8")
