#!/usr/bin/env python3
"""Локальный сервер прототипа. Неизвестные пути отдают 404.html со статусом 404."""
import http.server
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 4173


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def _is_missing(self):
        rel = self.path.split("?", 1)[0]
        fs = Path(self.translate_path(rel))
        if fs.is_file():
            return False
        if fs.is_dir() and (fs / "index.html").is_file():
            return False
        return True

    def _redirect_menu(self):
        path = self.path.split("?", 1)[0]
        if path in ("/menu", "/menu.html", "/home", "/home.html"):
            dest = "/catalog.html" if path.startswith("/menu") else "/index.html"
            if "?" in self.path:
                dest += "?" + self.path.split("?", 1)[1]
            self.send_response(302)
            self.send_header("Location", dest)
            self.end_headers()
            return True
        return False

    def do_GET(self):
        if self._redirect_menu():
            return
        if self._is_missing():
            data = (ROOT / "404.html").read_bytes()
            self.send_response(404)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        return super().do_GET()

    def do_HEAD(self):
        if self._redirect_menu():
            return
        if self._is_missing():
            data = (ROOT / "404.html").read_bytes()
            self.send_response(404)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            return
        return super().do_HEAD()

    def log_message(self, fmt, *args):
        sys.stderr.write("%s - %s\n" % (self.address_string(), fmt % args))


if __name__ == "__main__":
    os.chdir(ROOT)
    print(f"ладно. proto: http://127.0.0.1:{PORT}/", flush=True)
    http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
