#!/usr/bin/env python3
"""
S & N RENTALS  -  rental management system (managed by S & N Rental Management)
Rent till, expense till, tenants, agreements (PDF), Tenant Trust CV, credit & arrears, WhatsApp receipts
and reminders, cash / mobile money / bank, block books for Block A and Block B, tenant corner
(feedback, repair photos with time and GPS, split rent, homes available), voice reports from the caretaker.

  python server.py                 real system      http://localhost:8107
  python server.py --demo          practice copy    http://localhost:8108 (fresh example data every start)

Staff open                    http://<this computer>:8107/
Tenant corner (no login)      http://<this computer>:8107/#tenant

Only the Python standard library is used. Data lives in data/sn_rentals.db (SQLite).
An existing data/lacade_apartments.db from the old Lacade version is used as it is, so nothing is lost.
"""
import argparse
import base64
import datetime as dt
import hashlib
import html
import json
import mimetypes
import os
import re
import secrets
import smtplib
import sqlite3
import sys
import threading
import time
import urllib.error
import urllib.request
from email.message import EmailMessage
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

VERSION = "2.2.0"
APP = "snrentals"
HERE = os.path.dirname(os.path.abspath(__file__))
STATIC = os.path.join(HERE, "static")
GROUPS = ("core", "pay", "exp", "misc", "more")
MAX_BODY = 12 * 1024 * 1024
ARGS = None
LOCK = threading.RLock()
FAILS = {}   # ip -> [count, first_time] for PIN guessing
HITS = {}    # ip -> [count, day] for the tenant corner (no login)
SESSION_HOURS = float(os.environ.get("SN_SESSION_HOURS") or 12)   # a login never lasts longer than this
IDLE_MIN = float(os.environ.get("SN_IDLE_MIN") or 30)             # the server signs out a device unused for this long

OLD_NAMES = {"Lacade Apartments": "S & N Rentals"}
OLD_COMPANY = re.compile(r"prime\s*estates", re.I)


def env(*names, default=""):
    for n in names:
        v = os.environ.get(n)
        if v:
            return v
    return default


# ---------------------------------------------------------------- database
def data_dir():
    d = env("SN_DATA", "LACADE_DATA") or os.path.join(HERE, "demo_data" if ARGS.demo else "data")
    os.makedirs(d, exist_ok=True)
    return d


def db_path():
    d = data_dir()
    old = os.path.join(d, "lacade_apartments.db")
    return old if os.path.exists(old) else os.path.join(d, "sn_rentals.db")


def conn():
    c = sqlite3.connect(db_path(), timeout=15)
    c.row_factory = sqlite3.Row
    return c


def init_db():
    with conn() as c:
        c.execute("PRAGMA journal_mode=WAL")
        c.execute("CREATE TABLE IF NOT EXISTS groups (name TEXT PRIMARY KEY, body TEXT, rev INTEGER)")
        c.execute("CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user TEXT, created REAL)")
        c.execute("CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)")
        c.execute("CREATE TABLE IF NOT EXISTS files (id TEXT PRIMARY KEY, kind TEXT, mime TEXT, name TEXT, data BLOB, meta TEXT, created REAL)")
        c.execute("CREATE TABLE IF NOT EXISTS verify (code TEXT PRIMARY KEY, body TEXT, created REAL, revoked INTEGER DEFAULT 0)")
        c.execute("CREATE TABLE IF NOT EXISTS notepad (user TEXT PRIMARY KEY, body TEXT, ts REAL)")   # each director's private notepad
        cols = [r[1] for r in c.execute("PRAGMA table_info(sessions)").fetchall()]
        if "seen" not in cols:
            c.execute("ALTER TABLE sessions ADD COLUMN seen REAL")
        rebrand(c)
        set_owner(c)


OWNER = "Sulaiman Galiwango"


def set_owner(c):
    """v2.2: the owner is Sulaiman Galiwango, the director. Once: the first director login and the first
    director on WhatsApp summaries get his name (PINs do not change). After that, names are changed in Setup."""
    core = load_group(c, "core")
    if not core:
        return
    s = core.setdefault("settings", {})
    if s.get("ownerSet"):
        return
    s["ownerSet"] = True
    s["owner"] = s.get("owner") or OWNER
    d = next((u for u in core.get("users", []) if u.get("role") == "director"), None)
    if d:
        d["name"] = s["owner"]
    if isinstance(s.get("directors"), list) and s["directors"]:
        s["directors"][0]["name"] = s["owner"]
    put_group(c, "core", core)


def rebrand(c):
    """Lacade Apartments -> S & N Rentals, Prime Estates -> S & N Rental Management, in an existing database."""
    core = load_group(c, "core")
    if not core:
        return
    s = core.setdefault("settings", {})
    ch = False
    if s.get("name") in OLD_NAMES:
        s["name"] = OLD_NAMES[s["name"]]
        ch = True
    if s.get("tag") in ("Apartment Management System", None):
        s["tag"] = "Rental Management System"
        ch = True
    if OLD_COMPANY.search(s.get("company") or ""):
        s["company"] = "S & N Rental Management"
        ch = True
    for u in core.get("users", []):
        if OLD_COMPANY.search(u.get("name") or ""):
            u["name"] = "S & N Rental Management"
            ch = True
    if ch:
        rev = get_rev(c) + 1
        c.execute("INSERT OR REPLACE INTO groups VALUES ('core',?,?)", (json.dumps(core, separators=(",", ":")), rev))
        c.execute("INSERT OR REPLACE INTO meta VALUES ('rev', ?)", (str(rev),))


def get_rev(c):
    r = c.execute("SELECT v FROM meta WHERE k='rev'").fetchone()
    return int(r[0]) if r else 0


def load_group(c, g):
    r = c.execute("SELECT body FROM groups WHERE name=?", (g,)).fetchone()
    return json.loads(r[0]) if r else None


def put_group(c, g, body):
    rev = get_rev(c) + 1
    c.execute("INSERT OR REPLACE INTO groups VALUES (?,?,?)", (g, json.dumps(body, separators=(",", ":")), rev))
    c.execute("INSERT OR REPLACE INTO meta VALUES ('rev', ?)", (str(rev),))
    return rev


def backup_dir():
    return os.path.join(os.path.dirname(db_path()), "backups")


def make_backup(tag):
    """A full copy of the database in data/backups. Keeps the newest 60."""
    if not os.path.exists(db_path()):
        return None
    folder = backup_dir()
    os.makedirs(folder, exist_ok=True)
    path = os.path.join(folder, f"snrentals_{tag}_{dt.datetime.now().strftime('%Y%m%d_%H%M%S')}.db")
    src, dst = sqlite3.connect(db_path()), sqlite3.connect(path)
    src.backup(dst)
    dst.close()
    src.close()
    old = sorted((f for f in os.listdir(folder) if f.startswith(("snrentals_", "lacade_"))), key=lambda f: os.path.getmtime(os.path.join(folder, f)))
    for f in old[:-60]:
        try:
            os.remove(os.path.join(folder, f))
        except OSError:
            pass
    return path


def daily_backup(c):
    today = dt.date.today().isoformat()
    r = c.execute("SELECT v FROM meta WHERE k='backup_day'").fetchone()
    if r and r[0] == today:
        return
    c.execute("INSERT OR REPLACE INTO meta VALUES ('backup_day', ?)", (today,))
    c.commit()
    if not ARGS.demo:
        make_backup("daily")


def save_file(c, kind, mime, name, data, meta=None):
    fid = secrets.token_urlsafe(18)
    c.execute("INSERT INTO files VALUES (?,?,?,?,?,?,?)", (fid, kind, mime, name, sqlite3.Binary(data), json.dumps(meta or {}), time.time()))
    return fid


def b64(s, limit):
    if not isinstance(s, str) or not s:
        raise ValueError("No file came with the request.")
    if "," in s[:100] and s.startswith("data:"):
        s = s.split(",", 1)[1]
    raw = base64.b64decode(s)
    if len(raw) > limit:
        raise ValueError("The file is too big.")
    return raw


# ---------------------------------------------------------------- merging
def merge_list(old, new):
    """Union by id: rows from this device replace the same rows on the server; rows only on the server stay.
    So a director and the company can enter payments at the same time without losing either."""
    if not isinstance(old, list) or not isinstance(new, list):
        return new
    if not all(isinstance(x, dict) and "id" in x for x in new) or not all(isinstance(x, dict) and "id" in x for x in old):
        return new
    out, pos = [], {}
    for x in old:
        pos[x["id"]] = len(out)
        out.append(x)
    for x in new:
        if x["id"] in pos:
            out[pos[x["id"]]] = x
        else:
            pos[x["id"]] = len(out)
            out.append(x)
    return out


def merge_group(old, new):
    if not old:
        return new
    res = dict(old)
    for k, v in new.items():
        o = old.get(k)
        if k == "seq" and isinstance(o, dict) and isinstance(v, dict):
            res[k] = {kk: max(o.get(kk, 0), v.get(kk, 0)) for kk in set(o) | set(v)}
        elif k == "reminders" and isinstance(o, dict) and isinstance(v, dict):
            res[k] = dict(o, **v)
        elif isinstance(v, list):
            res[k] = merge_list(o, v)
        else:
            res[k] = v
    if "notes" in res and isinstance(res["notes"], list):
        res["notes"] = sorted(res["notes"], key=lambda n: -(n.get("ts") or 0))[:150]
    return res


def notepad_merge(old, new):
    """The director's notepad: notes from the phone and the computer are joined by id; the newer edit of a note wins.
    Deleted notes stay as a small marker for 30 days so every device learns about the delete."""
    out = {}
    for n in (old or []) + (new or []):
        if not isinstance(n, dict) or not isinstance(n.get("id"), str) or len(n["id"]) > 40:
            continue
        o = out.get(n["id"])
        if not o or (n.get("up") or 0) >= (o.get("up") or 0):
            out[n["id"]] = n
    cut = (time.time() - 30 * 86400) * 1000
    keep = [n for n in out.values() if not (n.get("gone") and (n.get("up") or 0) < cut)]
    keep.sort(key=lambda n: -(n.get("up") or 0))
    return keep[:800]


def drop_removed(core):
    """Houses and blocks a director removed stay removed (rows are joined by id, so a removal needs this list)."""
    if not core or not isinstance(core.get("settings"), dict):
        return
    s = core["settings"]
    gone_h, gone_b = set(s.get("removedHouses") or []), set(s.get("removedBlocks") or [])
    if gone_h and isinstance(core.get("houses"), list):
        core["houses"] = [h for h in core["houses"] if not (isinstance(h, dict) and h.get("id") in gone_h)]
    if gone_b and isinstance(core.get("blocks"), list):
        core["blocks"] = [b for b in core["blocks"] if not (isinstance(b, dict) and b.get("id") in gone_b)]


def fix_receipt_numbers(core, pay):
    """Two devices may give out the same receipt number at the same moment: the later one gets the next free number."""
    if not pay or not isinstance(pay.get("payments"), list):
        return
    seen, top = set(), max([p.get("no", 0) for p in pay["payments"]] + [(core or {}).get("seq", {}).get("rcpt", 0)])
    for p in sorted(pay["payments"], key=lambda p: (p.get("ts") or 0)):
        if p.get("no") in seen:
            top += 1
            p["no"] = top
        seen.add(p.get("no"))
    if core is not None:
        core.setdefault("seq", {})["rcpt"] = max(core.get("seq", {}).get("rcpt", 0), top)


def listings(core, more):
    """Houses free now or soon (a tenant gave notice). No tenant names: this is public."""
    out = []
    if not core:
        return out
    active = {t.get("house"): t for t in core.get("tenants", []) if t.get("status") == "active"}
    for h in core.get("houses", []):
        t = active.get(h.get("id"))
        n = (t or {}).get("notice") or {}
        if not t:
            out.append({"house": h.get("id"), "block": h.get("block"), "type": h.get("type"), "rent": h.get("rent"), "from": dt.date.today().isoformat(), "now": True})
        elif n.get("moveOut"):
            out.append({"house": h.get("id"), "block": h.get("block"), "type": h.get("type"), "rent": h.get("rent"), "from": n.get("moveOut"), "now": False})
    return out


# ---------------------------------------------------------------- speech, email
def sunbird_transcribe(audio, mime, lang):
    """Luganda / English speech to text with Sunbird AI (Kampala). Needs SN_SUNBIRD_TOKEN."""
    token = env("SN_SUNBIRD_TOKEN")
    if not token:
        return None, "Speech-to-text is not switched on (no SN_SUNBIRD_TOKEN on the server)."
    url = env("SN_SUNBIRD_URL", default="https://api.sunbird.ai/tasks/audio/transcriptions")
    bnd = "----snrentals" + secrets.token_hex(8)
    ext = "wav" if "wav" in mime else "webm" if "webm" in mime else "m4a" if "mp4" in mime else "ogg"
    parts = [f"--{bnd}\r\nContent-Disposition: form-data; name=\"language\"\r\n\r\n{lang}\r\n".encode(),
             f"--{bnd}\r\nContent-Disposition: form-data; name=\"audio\"; filename=\"voice.{ext}\"\r\nContent-Type: {mime}\r\n\r\n".encode(), audio, f"\r\n--{bnd}--\r\n".encode()]
    req = urllib.request.Request(url, data=b"".join(parts), method="POST", headers={"Authorization": "Bearer " + token, "Accept": "application/json", "Content-Type": "multipart/form-data; boundary=" + bnd})
    try:
        with urllib.request.urlopen(req, timeout=90) as r:
            j = json.loads(r.read().decode("utf-8", "replace"))
    except urllib.error.HTTPError as e:
        return None, f"Sunbird answered {e.code}: {e.read()[:200].decode('utf-8', 'replace')}"
    except Exception as e:  # noqa: BLE001
        return None, "Could not reach Sunbird AI: " + str(e)[:160] + " (on a free PythonAnywhere account, api.sunbird.ai must be on the allowlist)."
    text = j.get("audio_transcription") or j.get("text") or j.get("transcription") or ""
    if isinstance(text, dict):
        text = text.get("text", "")
    return str(text).strip(), None


def smtp_ready():
    return bool(env("SN_SMTP_HOST") and env("SN_SMTP_FROM"))


def send_email(to, subject, text):
    msg = EmailMessage()
    msg["From"] = env("SN_SMTP_FROM")
    msg["To"] = ", ".join(to)
    msg["Subject"] = subject
    msg.set_content(text)
    port = int(env("SN_SMTP_PORT", default="587"))
    if port == 465:
        s = smtplib.SMTP_SSL(env("SN_SMTP_HOST"), port, timeout=30)
    else:
        s = smtplib.SMTP(env("SN_SMTP_HOST"), port, timeout=30)
        s.starttls()
    try:
        if env("SN_SMTP_USER"):
            s.login(env("SN_SMTP_USER"), env("SN_SMTP_PASS"))
        s.send_message(msg)
    finally:
        s.quit()


# ---------------------------------------------------------------- http
LOGO = ('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="31" fill="#062b2e"/>'
        '<circle cx="32" cy="32" r="27.5" fill="none" stroke="#84cc16" stroke-width="2"/><rect x="39" y="16" width="5" height="9" rx="1" fill="#f2701d"/>'
        '<path d="M13 31L32 15.5 51 31" fill="none" stroke="#84cc16" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>'
        '<text x="32" y="47.5" text-anchor="middle" font-family="Poppins,Arial,Helvetica,sans-serif" font-size="15" font-weight="800" fill="#fff">S&amp;N</text>'
        '<rect x="24" y="51" width="16" height="2.6" rx="1.3" fill="#f2701d"/></svg>')


class Handler(BaseHTTPRequestHandler):
    server_version = "SNRentals/" + VERSION

    def log_message(self, fmt, *a):
        pass

    def send_bytes(self, b, ctype, code=200, cache="no-store", extra=None):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Cache-Control", cache)
        self.send_header("Content-Length", str(len(b)))
        self.send_header("X-Content-Type-Options", "nosniff")
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(b)

    def send_json(self, obj, code=200):
        self.send_bytes(json.dumps(obj, separators=(",", ":")).encode(), "application/json", code)

    def err(self, msg, code=400):
        self.send_json({"error": msg}, code)

    def body(self):
        n = int(self.headers.get("Content-Length") or 0)
        if n > MAX_BODY:
            raise ValueError("Too much data in one go.")
        return json.loads(self.rfile.read(n) or b"{}") if n else {}

    def me(self):
        tok = self.headers.get("X-Token") or ""
        if not tok:
            return None
        now = time.time()
        with conn() as c:
            r = c.execute("SELECT user, created, seen FROM sessions WHERE token=?", (tok,)).fetchone()
            if not r:
                return None
            seen = r["seen"] or r["created"]
            if now - r["created"] > SESSION_HOURS * 3600 or now - seen > IDLE_MIN * 60:
                c.execute("DELETE FROM sessions WHERE token=?", (tok,))
                return None
            if now - seen > 20:
                c.execute("UPDATE sessions SET seen=? WHERE token=?", (now, tok))
        return json.loads(r["user"])

    def client_ip(self):
        return (self.headers.get("X-Forwarded-For") or "").split(",")[0].strip() or (self.client_address[0] if getattr(self, "client_address", None) else "?")

    # ---- GET
    def do_GET(self):
        u = urlparse(self.path)
        p = u.path
        try:
            if p.startswith("/api/"):
                return self.api_get(p, parse_qs(u.query))
            if p.startswith("/f/"):
                return self.get_file(p)
            if p.startswith("/v/"):
                return self.verify_page(p[3:].strip("/"))
        except Exception as e:  # noqa: BLE001
            return self.err("Server error: " + str(e), 500)
        f = "index.html" if p in ("/", "", "/index.html", "/feedback", "/tenant") else p.lstrip("/")
        full = os.path.normpath(os.path.join(STATIC, f))
        if not full.startswith(STATIC) or not os.path.isfile(full):
            return self.send_bytes(b"Not found", "text/plain", 404)
        ctype = mimetypes.guess_type(full)[0] or "application/octet-stream"
        if full.endswith(".webmanifest"):
            ctype = "application/manifest+json"
        with open(full, "rb") as fh:
            b = fh.read()
        self.send_bytes(b, ctype + ("; charset=utf-8" if ctype.startswith("text/") or ctype.endswith("javascript") else ""),
                        cache="public, max-age=604800" if "/img/" in full or "/fonts/" in full else "no-store, must-revalidate")

    def get_file(self, p):
        fid = p[3:].split("/")[0]
        with conn() as c:
            r = c.execute("SELECT mime, name, data FROM files WHERE id=?", (fid,)).fetchone()
        if not r:
            return self.send_bytes(b"This file is no longer available.", "text/plain; charset=utf-8", 404)
        name = re.sub(r"[^A-Za-z0-9._-]+", "_", r["name"] or "file")
        self.send_bytes(bytes(r["data"]), r["mime"], cache="private, max-age=86400", extra={"Content-Disposition": f'inline; filename="{name}"'})

    def verify_page(self, code):
        code = re.sub(r"[^A-Z0-9-]", "", code.upper())[:20]
        with conn() as c:
            r = c.execute("SELECT body, created, revoked FROM verify WHERE code=?", (code,)).fetchone()
            core = load_group(c, "core") or {}
        s = core.get("settings", {})
        e = html.escape
        if not r or r["revoked"]:
            ok, rows, title = False, "", "Not found"
        else:
            d = json.loads(r["body"])
            ok, title = True, "Verified rental record"
            rows = "".join(f"<tr><th>{e(k)}</th><td>{e(str(v))}</td></tr>" for k, v in d.get("rows", []))
        page = f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(title)} · {e(s.get('name', 'S & N Rentals'))}</title>
<style>body{{margin:0;font:16px/1.5 system-ui,Segoe UI,Arial,sans-serif;background:#eef3f2;color:#0b1d22}}.hd{{background:#062b2e;color:#fff;padding:22px;display:flex;gap:14px;align-items:center}}
.hd b{{font-size:22px}}.hd small{{display:block;color:#9fd8cf}}main{{max-width:640px;margin:20px auto;padding:0 16px}}.card{{background:#fff;border-radius:18px;padding:20px;box-shadow:0 8px 28px rgba(6,43,46,.1)}}
.ok{{display:inline-block;padding:6px 14px;border-radius:99px;font-weight:700;background:{'#dcfce7' if ok else '#fee2e2'};color:{'#166534' if ok else '#991b1b'}}}
table{{width:100%;border-collapse:collapse;margin-top:12px}}th{{text-align:left;color:#566d72;font-weight:600;padding:8px 6px;border-bottom:1px solid #e3ecea;width:45%}}td{{padding:8px 6px;border-bottom:1px solid #e3ecea;font-weight:600}}p.m{{color:#566d72;font-size:13px}}</style></head>
<body><div class="hd">{LOGO}<div><b>{e(s.get('name', 'S & N Rentals'))}</b><small>{e(s.get('company', 'S & N Rental Management'))} · Tenant Trust CV check</small></div></div>
<main><div class="card"><span class="ok">{'✔ Valid record' if ok else '✖ No valid record with this code'}</span><h2 style="margin:12px 0 0">Code {e(code)}</h2>
{f'<table>{rows}</table><p class="m">Issued {dt.datetime.fromtimestamp(r["created"]).strftime("%d %b %Y")} by {e(s.get("company", ""))}. The tenant agreed to share this record. Office: {e(s.get("office", ""))}.</p>' if ok else '<p>Check the code on the PDF, or ask the issuer to confirm.</p>'}
</div></main></body></html>"""
        self.send_bytes(page.encode(), "text/html; charset=utf-8")

    def api_get(self, p, q):
        if p == "/api/info":  # public: what the login screen and the tenant corner need, never PINs or money
            with conn() as c:
                core = load_group(c, "core")
                more = load_group(c, "more")
            info = {"app": APP, "version": VERSION, "demo": bool(ARGS.demo), "empty": core is None, "smtp": smtp_ready(), "stt": bool(env("SN_SUNBIRD_TOKEN")),
                    "idleMin": IDLE_MIN, "lan": [f"http://{ip}:{ARGS.port}/" for ip in lan_ips()] if ARGS.port else []}
            if core:
                s = core.get("settings", {})
                info["settings"] = {k: s.get(k) for k in ("name", "tag", "company", "currency", "cc", "office", "address", "receiptNote", "retMonths", "remindBefore", "repeatEvery", "fee", "splitPartner", "splitFee", "splitDays", "idleMin", "voiceLang")}
                info["users"] = [{"id": u.get("id"), "name": u.get("name"), "role": u.get("role")} for u in core.get("users", [])]
                info["houses"] = [{"id": h.get("id"), "block": h.get("block"), "type": h.get("type"), "rent": h.get("rent")} for h in core.get("houses", [])]
                if isinstance(core.get("blocks"), list):
                    info["blocks"] = [{"id": b.get("id"), "name": b.get("name"), "color": b.get("color")} for b in core["blocks"] if isinstance(b, dict)]
                info["listings"] = listings(core, more)
            return self.send_json(info)
        if p == "/api/state":
            if not self.me():
                return self.err("Please log in again.", 401)
            since = int((q.get("since") or ["0"])[0] or 0)
            with conn() as c:
                rows = c.execute("SELECT name, body, rev FROM groups WHERE rev > ?", (since,)).fetchall()
                rev = get_rev(c)
            return self.send_json({"rev": rev, "groups": {r["name"]: r["body"] for r in rows}})
        if p == "/api/ping":
            return self.send_json({"ok": True, "version": VERSION})
        if p == "/api/notepad":
            return self.notepad(None)
        if p in ("/api/backups", "/api/backup"):
            u = self.me()
            if not u:
                return self.err("Please log in again.", 401)
            if u.get("role") != "director":
                return self.err("Only a director can download backups.", 403)
            return self.backups() if p == "/api/backups" else self.backup_file((q.get("name") or [""])[0], u)
        return self.err("Unknown address", 404)

    def backups(self):
        """The copies kept in data/backups, newest first."""
        folder = backup_dir()
        out = []
        for f in sorted(os.listdir(folder), reverse=True) if os.path.isdir(folder) else []:
            if not f.endswith(".db") or not f.startswith(("snrentals_", "lacade_")):
                continue
            st = os.stat(os.path.join(folder, f))
            m = re.match(r"^(?:snrentals|lacade)_(\w+?)_(\d{8})_(\d{6})\.db$", f)
            kind = {"daily": "Daily backup", "manual": "Downloaded backup", "before_reset": "Before a reset or update"}.get(m.group(1) if m else "", "Backup")
            when = dt.datetime.strptime(m.group(2) + m.group(3), "%Y%m%d%H%M%S").strftime("%d %b %Y %H:%M") if m else ""
            out.append({"name": f, "size": st.st_size, "label": f"{kind} · {when}".strip(" ·"), "time": st.st_mtime})
        out.sort(key=lambda x: -x["time"])
        return self.send_json({"files": out})

    def backup_file(self, name, u):
        """No name: make a fresh full copy of the database now and send it. A name: send that kept copy."""
        if name:
            name = os.path.basename(name)
            path = os.path.join(backup_dir(), name)
            if not re.match(r"^[A-Za-z0-9_.-]+\.db$", name) or not os.path.isfile(path):
                return self.err("That backup is not there.", 404)
        else:
            with LOCK:
                path = make_backup("manual")
            if not path:
                return self.err("There is no database yet.", 404)
            name = os.path.basename(path)
        with open(path, "rb") as fh:
            data = fh.read()
        self.send_bytes(data, "application/octet-stream", cache="no-store", extra={"Content-Disposition": f'attachment; filename="{name}"'})

    # ---- POST
    def do_POST(self):
        p = urlparse(self.path).path
        try:
            b = self.body()
        except Exception as e:  # noqa: BLE001
            return self.err(str(e) or "The request could not be read.")
        try:
            if p == "/api/login":
                return self.login(b)
            if p == "/api/state":
                return self.save_state(b)
            if p == "/api/feedback":
                return self.feedback(b)
            if p == "/api/tenant":
                return self.tenant_corner(b)
            if p == "/api/logout":
                with conn() as c:
                    c.execute("DELETE FROM sessions WHERE token=?", (self.headers.get("X-Token") or "",))
                return self.send_json({"ok": True})
            u = self.me()
            if not u:
                return self.err("Please log in again.", 401)
            if p == "/api/logout-all":
                if u.get("role") != "director":
                    return self.err("Only a director can do this.", 403)
                with conn() as c:
                    n = c.execute("DELETE FROM sessions").rowcount
                return self.send_json({"ok": True, "signedOut": n})
            if p == "/api/file":
                return self.upload(b, u)
            if p == "/api/voice":
                return self.voice(b, u)
            if p == "/api/verify":
                return self.make_verify(b, u)
            if p == "/api/email":
                return self.email(b)
            if p == "/api/notepad":
                return self.notepad(b, u)
        except ValueError as e:
            return self.err(str(e))
        except Exception as e:  # noqa: BLE001
            return self.err("Server error: " + str(e), 500)
        return self.err("Unknown address", 404)

    def notepad(self, b, u=None):
        """GET: this director's notes. POST {notes: [...]}: join changed notes in. Only the director who wrote them sees them."""
        u = u or self.me()
        if not u:
            return self.err("Please log in again.", 401)
        if u.get("role") != "director":
            return self.err("The notepad is for directors.", 403)
        with LOCK, conn() as c:
            r = c.execute("SELECT body FROM notepad WHERE user=?", (u["id"],)).fetchone()
            notes = json.loads(r["body"]) if r else []
            if b is not None:
                new = b.get("notes")
                if not isinstance(new, list):
                    raise ValueError("Nothing to save.")
                notes = notepad_merge(notes, new)
                c.execute("INSERT OR REPLACE INTO notepad VALUES (?,?,?)", (u["id"], json.dumps(notes, separators=(",", ":")), time.time()))
        return self.send_json({"notes": notes, "at": time.time()})

    def login(self, b):
        ip = self.client_ip()
        f = FAILS.get(ip)
        if f and f[0] >= 8 and time.time() - f[1] < 600:
            return self.err("Too many wrong PINs. Wait 10 minutes and try again.", 429)
        with conn() as c:
            core = load_group(c, "core") or {}
            u = next((x for x in core.get("users", []) if x.get("id") == b.get("user")), None)
            if not u or str(u.get("pin")) != str(b.get("pin") or ""):
                if not f or time.time() - f[1] > 600:
                    FAILS[ip] = [1, time.time()]
                else:
                    f[0] += 1
                return self.err("Wrong PIN. Try again.", 403)
            FAILS.pop(ip, None)
            tok = secrets.token_urlsafe(24)
            now = time.time()
            c.execute("INSERT INTO sessions (token, user, created, seen) VALUES (?,?,?,?)", (tok, json.dumps({"id": u["id"], "name": u.get("name"), "role": u.get("role")}), now, now))
            c.execute("DELETE FROM sessions WHERE created < ?", (now - SESSION_HOURS * 3600,))
        return self.send_json({"token": tok, "user": u["id"], "hours": SESSION_HOURS, "idleMin": IDLE_MIN})

    def save_state(self, b):
        groups = b.get("groups") or {}
        if not isinstance(groups, dict) or not groups or any(g not in GROUPS for g in groups):
            raise ValueError("Nothing to save.")
        with LOCK, conn() as c:
            empty = load_group(c, "core") is None
            if not empty and not self.me():
                return self.err("Please log in again.", 401)
            if not empty:
                daily_backup(c)
            replace = bool(b.get("replace")) or empty
            if replace and not empty:
                make_backup("before_reset")
            cur = {g: load_group(c, g) for g in GROUPS}
            for g, txt in groups.items():
                new = json.loads(txt) if isinstance(txt, str) else txt
                if not isinstance(new, dict):
                    raise ValueError("Bad data for " + g)
                cur[g] = new if replace else merge_group(cur[g], new)
            drop_removed(cur["core"])
            fix_receipt_numbers(cur["core"], cur["pay"])
            rev = get_rev(c) + 1
            touched = set(groups) | ({"core"} if "pay" in groups and cur["core"] else set())
            for g in touched:
                if cur[g] is not None:
                    c.execute("INSERT OR REPLACE INTO groups VALUES (?,?,?)", (g, json.dumps(cur[g], separators=(",", ":")), rev))
            c.execute("INSERT OR REPLACE INTO meta VALUES ('rev', ?)", (str(rev),))
        return self.send_json({"rev": rev, "groups": {g: json.dumps(cur[g], separators=(",", ":")) for g in touched if cur[g] is not None}})

    def limit(self, n=40):
        ip, day = self.client_ip(), dt.date.today().isoformat()
        h = HITS.get(ip)
        if not h or h[1] != day:
            HITS[ip] = [1, day]
            return
        h[0] += 1
        if h[0] > n:
            raise ValueError("Too many messages from this phone today. Please call or WhatsApp the office.")

    @staticmethod
    def score(v):
        try:
            return max(0, min(5, int(v)))
        except (TypeError, ValueError):
            return 0

    def feedback(self, b):
        """Tenants' feedback form: no login. It lands in the directors' list and notifications."""
        self.limit()
        msg = str(b.get("msg") or "").strip()[:1500]
        if not msg:
            raise ValueError("Please write your message.")
        typ = b.get("type") if b.get("type") in ("Complaint", "Repair request", "Suggestion", "Praise") else "Complaint"
        with LOCK, conn() as c:
            core = load_group(c, "core")
            if not core:
                raise ValueError("The system is not set up yet.")
            houses = {h.get("id") for h in core.get("houses", [])}
            house = b.get("house") if b.get("house") in houses else ""
            misc = load_group(c, "misc") or {"feedback": [], "notes": [], "reminders": {}, "meta": {}}
            fid = "w" + secrets.token_hex(5)
            sc = b.get("scores") or {}
            item = {"id": fid, "date": dt.date.today().isoformat(), "house": house, "name": str(b.get("name") or "").strip()[:80], "type": typ,
                    "rating": self.score(b.get("rating")) or 3, "scores": {k: self.score(sc.get(k)) for k in ("water", "security", "clean", "repairs")},
                    "msg": msg, "status": "resolved" if typ == "Praise" else "new", "via": "Tenant form"}
            misc.setdefault("feedback", []).append(item)
            misc.setdefault("notes", []).insert(0, {"id": "n" + fid, "ts": int(time.time() * 1000), "kind": "fb", "read": False,
                                                     "text": f"New {typ.lower()} from {house or 'a tenant'}{' (' + item['name'] + ')' if item['name'] else ''}: {msg[:200]}"})
            put_group(c, "misc", misc)
        return self.send_json({"ok": True})

    def tenant_corner(self, b):
        """Tenant corner (no login): repair with photo + time + GPS, split my rent, notice to move out, interest in a home."""
        self.limit()
        kind = b.get("kind")
        if kind not in ("repair", "split", "notice", "interest"):
            raise ValueError("Unknown request.")
        name = str(b.get("name") or "").strip()[:80]
        phone = re.sub(r"[^\d+ ]", "", str(b.get("phone") or ""))[:20]
        msg = str(b.get("msg") or "").strip()[:1500]
        now = time.time()
        with LOCK, conn() as c:
            core = load_group(c, "core")
            if not core:
                raise ValueError("The system is not set up yet.")
            houses = {h.get("id") for h in core.get("houses", [])}
            house = b.get("house") if b.get("house") in houses else ""
            want = b.get("want") if b.get("want") in houses else ""
            misc = load_group(c, "misc") or {"feedback": [], "notes": [], "reminders": {}, "meta": {}}
            more = load_group(c, "more") or {}
            rid = "w" + secrets.token_hex(5)
            note = ""
            if kind == "repair":
                if not msg and not b.get("photo"):
                    raise ValueError("Describe the problem or add a photo.")
                ev = None
                if b.get("photo"):
                    raw = b64(b["photo"], 3 * 1024 * 1024)
                    mime = b.get("mime") if b.get("mime") in ("image/jpeg", "image/png", "image/webp") else "image/jpeg"
                    g = b.get("gps") if isinstance(b.get("gps"), dict) else None
                    if g:
                        g = {k: round(float(g.get(k)), 6) for k in ("lat", "lng", "acc") if isinstance(g.get(k), (int, float))}
                    meta = {"house": house, "gps": g, "device": str(b.get("devTime") or "")[:40], "server": dt.datetime.now().isoformat(timespec="seconds"), "sha256": hashlib.sha256(raw).hexdigest()}
                    fid = save_file(c, "evidence", mime, f"repair-{house or 'house'}-{dt.date.today().isoformat()}.jpg", raw, meta)
                    ev = dict(meta, file=fid, url="/f/" + fid)
                item = {"id": rid, "date": dt.date.today().isoformat(), "house": house, "name": name, "type": "Repair request", "rating": 3,
                        "scores": {"water": 0, "security": 0, "clean": 0, "repairs": 0}, "msg": msg or "(photo only)", "status": "new", "via": "Tenant corner" + (" · photo" if ev else ""), "ev": ev, "phone": phone}
                misc.setdefault("feedback", []).append(item)
                note = f"Repair reported for {house or 'a house'}{' with a time-stamped photo' if ev else ''}: {(msg or '')[:160]}"
            else:
                req = {"id": rid, "kind": kind, "date": dt.date.today().isoformat(), "ts": int(now * 1000), "house": house, "want": want, "name": name, "phone": phone, "msg": msg, "status": "new",
                       "moveOut": str(b.get("moveOut") or "")[:10]}
                if kind == "interest":
                    more.setdefault("interest", []).append(req)
                    note = f"{name or 'A tenant'}{' (' + house + ')' if house else ''} is interested in moving to {want}. No broker fee."
                else:
                    more.setdefault("requests", []).append(req)
                    note = (f"{house or 'A tenant'} ({name}) asks to split rent into 2 payments." if kind == "split"
                            else f"{house or 'A tenant'} ({name}) gives notice to move out on {req['moveOut'] or 'a date to agree'}.")
                put_group(c, "more", more)
            misc.setdefault("notes", []).insert(0, {"id": "n" + rid, "ts": int(now * 1000), "kind": "fb" if kind == "repair" else "ten", "read": False, "text": note})
            put_group(c, "misc", misc)
        return self.send_json({"ok": True, "id": rid})

    def upload(self, b, u):
        raw = b64(b.get("data"), 8 * 1024 * 1024)
        mime = str(b.get("mime") or "application/octet-stream")[:60]
        if not re.match(r"^(image/(jpeg|png|webp)|application/pdf|audio/[a-z0-9.+-]+)$", mime):
            raise ValueError("That kind of file is not accepted.")
        meta = b.get("meta") if isinstance(b.get("meta"), dict) else {}
        meta.update({"by": u.get("name"), "server": dt.datetime.now().isoformat(timespec="seconds"), "sha256": hashlib.sha256(raw).hexdigest()})
        with conn() as c:
            fid = save_file(c, str(b.get("kind") or "file")[:20], mime, str(b.get("name") or "file")[:80], raw, meta)
        name = re.sub(r"[^A-Za-z0-9._-]+", "_", str(b.get("name") or "file"))
        return self.send_json({"id": fid, "url": f"/f/{fid}/{name}", "meta": meta})

    def voice(self, b, u):
        raw = b64(b.get("data"), 6 * 1024 * 1024)
        mime = str(b.get("mime") or "audio/wav")[:40]
        with conn() as c:
            fid = save_file(c, "voice", mime, "voice.wav", raw, {"by": u.get("name"), "server": dt.datetime.now().isoformat(timespec="seconds")})
        text, problem = sunbird_transcribe(raw, mime, str(b.get("lang") or "lug")[:5])
        return self.send_json({"id": fid, "url": "/f/" + fid, "text": text, "problem": problem})

    def make_verify(self, b, u):
        rows = b.get("rows")
        if not isinstance(rows, list) or not rows:
            raise ValueError("Nothing to verify.")
        rows = [[str(k)[:60], str(v)[:120]] for k, v in rows[:20]]
        with conn() as c:
            for _ in range(5):
                code = "SN-" + "".join(secrets.choice("ABCDEFGHJKLMNPQRSTUVWXYZ23456789") for _ in range(4)) + "-" + "".join(secrets.choice("ABCDEFGHJKLMNPQRSTUVWXYZ23456789") for _ in range(4))
                if not c.execute("SELECT 1 FROM verify WHERE code=?", (code,)).fetchone():
                    break
            c.execute("INSERT INTO verify (code, body, created) VALUES (?,?,?)", (code, json.dumps({"rows": rows, "by": u.get("name")}), time.time()))
        return self.send_json({"code": code, "url": "/v/" + code})

    def email(self, b):
        if not smtp_ready():
            raise ValueError("Email is not set up on the server (SN_SMTP_HOST and SN_SMTP_FROM).")
        to = [x for x in (b.get("to") or []) if isinstance(x, str) and "@" in x][:30]
        if not to:
            raise ValueError("No email address.")
        try:
            send_email(to, str(b.get("subject") or "S & N Rentals")[:150], str(b.get("text") or "")[:8000])
        except Exception as e:  # noqa: BLE001
            raise ValueError("Email was not sent: " + str(e)[:200])
        return self.send_json({"ok": True, "sent": len(to)})


# ---------------------------------------------------------------- start
def lan_ips():
    import socket
    ips = set()
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("10.255.255.255", 1))
        ips.add(s.getsockname()[0])
        s.close()
    except Exception:  # noqa: BLE001
        pass
    try:
        for i in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            ips.add(i[4][0])
    except Exception:  # noqa: BLE001
        pass
    return [i for i in ips if not i.startswith("127.")]


def main():
    global ARGS
    ap = argparse.ArgumentParser()
    ap.add_argument("--demo", action="store_true", help="practice copy with example data")
    ap.add_argument("--port", type=int, default=0)
    ap.add_argument("--host", default="0.0.0.0")
    ap.add_argument("--open", action="store_true", help="open the system in the browser")
    ARGS = ap.parse_args()
    if not ARGS.port:
        ARGS.port = 8108 if ARGS.demo else 8107
    if ARGS.demo:  # the practice copy starts fresh every time, so "today" is always today
        p = env("SN_DATA", "LACADE_DATA") or os.path.join(HERE, "demo_data")
        for base in ("sn_rentals.db", "lacade_apartments.db"):
            dbf = os.path.join(p, base)
            for x in (dbf, dbf + "-wal", dbf + "-shm"):
                if os.path.exists(x):
                    os.remove(x)
    init_db()
    try:
        srv = ThreadingHTTPServer((ARGS.host, ARGS.port), Handler)
    except OSError:
        print()
        print(f"  S & N Rentals is ALREADY RUNNING on port {ARGS.port} (maybe an older copy).")
        print("  Close every black 'S & N Rentals' or 'Lacade' window (or restart the computer), then start again.")
        print()
        sys.exit(1)
    print(f"S & N Rentals {VERSION} {'PRACTICE COPY ' if ARGS.demo else ''}is running. Keep this window open.")
    print(f"  On this computer:        http://localhost:{ARGS.port}/")
    for ip in lan_ips():
        print(f"  Phones on the same WiFi: http://{ip}:{ARGS.port}/      Tenant corner: http://{ip}:{ARGS.port}/#tenant")
    print(f"  Data: {db_path()}")
    if ARGS.open:
        import webbrowser
        threading.Timer(1.2, lambda: webbrowser.open(f"http://localhost:{ARGS.port}/")).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
