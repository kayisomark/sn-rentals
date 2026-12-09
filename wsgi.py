"""
S & N Rentals - WSGI entry point for web hosts such as PythonAnywhere.
It runs the same server.py code, so it behaves exactly as on the office computer.

Settings (environment variables, set them in the host's WSGI file):
  SN_DATA           folder for the database (default: ./data next to this file). The old name LACADE_DATA still works.
  SN_DEMO           "1" = practice copy with example data, "0" = real system (default). LACADE_DEMO still works.
  TZ                time zone for "today" (default: Africa/Kampala)
  SN_IDLE_MIN       the server signs out a device unused for this many minutes (default 30)
  SN_SESSION_HOURS  a login never lasts longer than this (default 12)
  SN_SUNBIRD_TOKEN  Sunbird AI token: Luganda / English speech-to-text for the caretaker (optional)
  SN_SMTP_HOST, SN_SMTP_PORT, SN_SMTP_USER, SN_SMTP_PASS, SN_SMTP_FROM   email reminders (optional)
Never put tokens or passwords in GitHub: only in the WSGI file on the host.
"""
import io
import os
import sys
import time
from http import HTTPStatus

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
if not (os.environ.get("SN_DATA") or os.environ.get("LACADE_DATA")):
    os.environ["SN_DATA"] = os.path.join(HERE, "data")
os.environ.setdefault("TZ", "Africa/Kampala")
if hasattr(time, "tzset"):
    time.tzset()

import server  # noqa: E402


class _Args:
    demo = (os.environ.get("SN_DEMO") or os.environ.get("LACADE_DEMO") or "0") == "1"
    port = 0
    host = ""
    open = False


server.ARGS = _Args()
server.init_db()


class _Headers(dict):
    def get(self, k, d=None):
        return super().get(k.lower(), d)


class _Handler(server.Handler):
    """Runs one request through server.Handler without a socket."""

    def __init__(self, environ):  # noqa: D107 - deliberately skips the socket set-up of BaseHTTPRequestHandler
        q = environ.get("QUERY_STRING", "")
        self.path = (environ.get("PATH_INFO") or "/") + ("?" + q if q else "")
        self.command = environ.get("REQUEST_METHOD", "GET")
        self.client_address = (environ.get("REMOTE_ADDR") or "?", 0)
        h = _Headers()
        for k, v in environ.items():
            if k.startswith("HTTP_"):
                h[k[5:].replace("_", "-").lower()] = v
        if environ.get("CONTENT_LENGTH"):
            h["content-length"] = environ["CONTENT_LENGTH"]
        if environ.get("CONTENT_TYPE"):
            h["content-type"] = environ["CONTENT_TYPE"]
        self.headers = h
        self.rfile = environ["wsgi.input"]
        self.wfile = io.BytesIO()
        self._status = "200 OK"
        self._out = []

    def send_response(self, code, message=None):
        self._status = f"{code} {HTTPStatus(code).phrase}"

    def send_header(self, k, v):
        self._out.append((k, str(v)))

    def end_headers(self):
        pass


def application(environ, start_response):
    h = _Handler(environ)
    if h.command == "POST":
        h.do_POST()
    else:
        h.do_GET()
    start_response(h._status, h._out)
    return [h.wfile.getvalue()]
