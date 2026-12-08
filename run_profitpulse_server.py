"""ProfitPulse local HTTP server + private currencyapi.com proxy.

Start in CMD: py run_profitpulse_server.py
Keep your CURRENCYAPI_KEY.txt out of GitHub and final submission ZIP.
Runs on 127.0.0.1 only; Python standard library only.
"""
import json
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Lock

ROOT = Path(__file__).resolve().parent
os.chdir(ROOT)
API_ENDPOINT = "https://api.currencyapi.com/v3/latest?base_currency=EGP"
CACHE_SECONDS = 600  # Conserve paid/free quota; rate freshness is in metadata.
_cache = {"value": None, "at": 0}
_lock = Lock()
_CODE = re.compile(r"^[A-Z0-9]{2,12}$")

def get_key():
    env = os.environ.get("CURRENCYAPI_KEY", "").strip()
    if env:
        return env
    path = ROOT / "CURRENCYAPI_KEY.txt"
    return path.read_text(encoding="utf-8-sig").strip() if path.is_file() else ""

def parse_provider_rates(payload):
    if not isinstance(payload, dict):
        raise ValueError("Provider returned an unexpected format.")
    meta, data = payload.get("meta"), payload.get("data")
    if not isinstance(meta, dict) or not isinstance(data, dict):
        raise ValueError("Provider omitted required data.")
    when = meta.get("last_updated_at")
    if not isinstance(when, str) or not when:
        raise ValueError("Provider omitted the update timestamp.")
    if meta.get("base_currency", "EGP") != "EGP":
        raise ValueError("Provider returned rates for the wrong base currency.")
    rates = {"EGP": 1.0}
    for key, entry in data.items():
        code = str(key).upper()
        if not _CODE.fullmatch(code):
            continue
        raw = entry.get("value") if isinstance(entry,dict) else entry
        try:
            value = float(raw)
        except (TypeError,ValueError,OverflowError):
            continue
        if value > 0 and value < float("inf"):
            rates[code] = value
    if not all(k in rates for k in ("USD", "EUR", "EGP")):
        raise ValueError("Provider returned an incomplete currency table.")
    return {"rates": rates, "updated": when,
            "provider": "currencyapi.com", "base": "EGP",
            "fetchedAt": __import__("datetime").datetime.now(__import__("datetime").timezone.utc).isoformat()}

def provider_fetch(key):
    req = urllib.request.Request(API_ENDPOINT,
        headers={"apikey":key,"Accept":"application/json", "User-Agent":"ProfitPulse-GIU-BINF301/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=12) as res:
            data = res.read(1024*1024)
            return parse_provider_rates(json.loads(data))
    except urllib.error.HTTPError as exc:
        if exc.code == 401:
            raise ValueError("API key rejected (HTTP 401). Check your currencyapi dashboard.")
        if exc.code == 429:
            raise ValueError("API request quota exceeded (HTTP 429). Check your currencyapi plan.")
        if exc.code == 403:
            raise ValueError("Provider denied access (HTTP 403). Check plan and API key permissions.")
        raise ValueError(f"Currency provider returned HTTP {exc.code}.")
    except (urllib.error.URLError, TimeoutError, ConnectionError) as exc:
        raise ValueError("Could not reach currencyapi.com. Check your internet or DNS.") from exc
    except (json.JSONDecodeError, UnicodeError) as exc:
        raise ValueError("Currency provider returned invalid JSON.") from exc

class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()
    def json_response(self, status, body):
        content = json.dumps(body, separators=(",", ":"),allow_nan=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)
    def do_GET(self):
        path = urllib.parse.unquote(urllib.parse.urlsplit(self.path).path)
        if path == "/api/fx/latest":
            key = get_key()
            if not key:
                return self.json_response(503, {"error":"Missing API key. Create CURRENCYAPI_KEY.txt in the website folder and paste your currencyapi.com API key into it."})
            try:
                with _lock:
                    if _cache["value"] is None or time.time()-_cache["at"]>CACHE_SECONDS:
                        _cache["value"] = provider_fetch(key)
                        _cache["at"] = time.time()
                    result = dict(_cache["value"])
                return self.json_response(200, result)
            except ValueError as exc:
                return self.json_response(502, {"error":str(exc)})
            except Exception:
                return self.json_response(502, {"error":"Unexpected exchange-rate service error. Check the server window."})
        # Do not expose the key, config, git internals or server code via HTTP.
        hidden = {"CURRENCYAPI_KEY.txt", "run_profitpulse_server.py", ".env", ".gitignore", "package.json"}
        segments = [part for part in path.split("/") if part]
        if (any(part.startswith(".") or part in hidden for part in segments)
            or (segments and segments[-1].lower().endswith((".py", ".md", ".zip", ".json", ".txt", ".bat")))):
            return self.send_error(404, "Not found")
        return super().do_GET()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8000"))
    print("ProfitPulse server: http://localhost:%d" % port)
    print("FX API key:", "found" if get_key() else "NOT CONFIGURED — create CURRENCYAPI_KEY.txt")
    print("Keep this window open; Ctrl+C to stop.")
    try:
        ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
    except OSError as exc:
        print("Could not start server:",exc)
        print("Stop the old Python server (Ctrl+C) before using this one.")
