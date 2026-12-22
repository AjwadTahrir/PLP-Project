"""Fake version of Group 2's execution controller, so we can test the UI before theirs is done.

What it does:
  - serves the frontend folder
  - passes Java requests on to our real Java module (languages/java, port 8083 by default)
  - gives every other language a fake answer with "mock": true

That way we can try the full browser -> controller -> module path for Java already.
The API check page shows mock answers as "Mock", they never count as a pass.

Run (only needs Python 3):
    cd languages/java
    .\\scripts\\run-server.ps1 -Port 8083          (or: PORT=8083 sh scripts/run-server.sh)
    python frontend/tools/mock_controller.py       (then open http://127.0.0.1:8000)

Options: --port 8000   --java http://127.0.0.1:8083
"""

import argparse
import json
import mimetypes
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

FRONTEND = Path(__file__).resolve().parent.parent

LANGUAGES = [
    ("c", "C", "GCC", 1),
    ("cpp", "C++", "G++", 2),
    ("java", "Java", "OpenJDK", 3),
    ("python", "Python", "CPython", 4),
    ("javascript", "JavaScript", "Node.js", 5),
    ("go", "Go", "Go toolchain", 6),
    ("ruby", "Ruby", "Ruby interpreter", 7),
    ("php", "PHP", "PHP CLI", 8),
    ("haskell", "Haskell", "GHC", 9),
    ("prolog", "Prolog", "SWI-Prolog", 10),
]
NAMES = {lang_id: (name, group) for lang_id, name, _, group in LANGUAGES}


class Handler(BaseHTTPRequestHandler):
    java_url = "http://127.0.0.1:8083"

    # ---- helpers ---------------------------------------------------------------------------

    def send_json(self, code, data):
        body = json.dumps(data).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def forward_to_java(self, method, path, body=None):
        """Send the request to the Java module and return whatever it answers."""
        request = urllib.request.Request(self.java_url + path, data=body, method=method,
                                         headers={"Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(request, timeout=40) as res:
                self.send_json(res.status, json.loads(res.read() or b"{}"))
        except urllib.error.HTTPError as err:
            # the module still sends a normal result body with 4xx/5xx
            self.send_json(err.code, json.loads(err.read() or b"{}"))
        except (urllib.error.URLError, OSError):
            self.send_json(502, {
                "status": "internal_error", "stdout": "", "stderr": "", "exit_code": None,
                "message": f"Java module is not running at {self.java_url}",
            })

    def java_is_up(self):
        try:
            with urllib.request.urlopen(self.java_url + "/api/languages", timeout=2):
                return True
        except (urllib.error.URLError, OSError):
            return False

    # ---- GET -------------------------------------------------------------------------------

    def do_GET(self):
        path = self.path.split("?")[0]

        if path == "/api/health":
            return self.send_json(200, {"status": "ok", "module": "mock-controller", "sandbox": "none (mock)"})

        if path == "/api/languages":
            java_up = self.java_is_up()
            return self.send_json(200, {"languages": [
                {
                    "id": lang_id, "name": name, "toolchain": toolchain, "group": group,
                    "available": java_up if lang_id == "java" else True,
                    "version": None if lang_id == "java" else "mock",
                }
                for lang_id, name, toolchain, group in LANGUAGES
            ]})

        if path.startswith("/api/examples/"):
            if path == "/api/examples/java":
                return self.forward_to_java("GET", path)
            return self.send_json(200, {"language": path.rsplit("/", 1)[-1], "examples": []})

        if path.startswith("/api/"):
            return self.send_json(404, {"message": "Unknown endpoint " + path})

        self.serve_file(path)

    def serve_file(self, path):
        file = (FRONTEND / ("index.html" if path == "/" else path.lstrip("/"))).resolve()
        if FRONTEND not in file.parents and file != FRONTEND / "index.html":
            return self.send_error(403)
        if file.is_dir():
            file = file / "index.html"
        if not file.is_file():
            return self.send_error(404)
        data = file.read_bytes()
        kind = mimetypes.guess_type(file.name)[0] or "application/octet-stream"
        if file.suffix == ".js":
            kind = "text/javascript"  # Windows sometimes maps .js to text/plain
        self.send_response(200)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(data)

    # ---- POST ------------------------------------------------------------------------------

    def do_POST(self):
        if self.path == "/api/execute/batch":
            # Only the Java module has batch so far. For anything else we return 404 and the UI
            # just falls back to one /api/execute call per test case.
            raw = self.rfile.read(int(self.headers.get("Content-Length") or 0))
            try:
                lang = str(json.loads(raw or b"{}").get("language", "")).lower()
            except json.JSONDecodeError:
                lang = ""
            if lang == "java":
                return self.forward_to_java("POST", "/api/execute/batch", raw)
            return self.send_json(404, {"message": "No batch endpoint for this language in the mock"})

        if self.path != "/api/execute":
            return self.send_json(404, {"message": "Unknown endpoint " + self.path})

        raw = self.rfile.read(int(self.headers.get("Content-Length") or 0))
        try:
            req = json.loads(raw or b"{}")
        except json.JSONDecodeError:
            return self.send_json(400, {"status": "invalid_request", "stdout": "", "stderr": "",
                                        "exit_code": None, "message": "Body is not valid JSON"})

        lang = str(req.get("language", "")).lower()
        if lang == "java":
            return self.forward_to_java("POST", "/api/execute", raw)

        if lang not in NAMES:
            return self.send_json(400, {"status": "unsupported_language", "stdout": "", "stderr": "",
                                        "exit_code": None, "language": lang,
                                        "message": f"Unknown language '{lang}'"})

        name, group = NAMES[lang]
        lines = len((req.get("source_code") or "").splitlines())
        self.send_json(200, {
            "status": "success",
            "stdout": f"(mock) Pretend {name} run of a {lines}-line program.\n"
                      f"The real {name} module from Group {group} is not connected yet.\n",
            "stderr": "",
            "exit_code": 0,
            "language": lang,
            "version": "mock",
            "message": "Mock response - the code was not actually run",
            "mock": True,
        })

    def log_message(self, fmt, *args):
        print("  " + fmt % args)


def main():
    parser = argparse.ArgumentParser(description="Mock execution controller for testing the MPLab UI")
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--java", default="http://127.0.0.1:8083", help="URL of the Java module")
    args = parser.parse_args()

    Handler.java_url = args.java.rstrip("/")
    server = ThreadingHTTPServer(("127.0.0.1", args.port), Handler)
    print(f"Mock controller on http://127.0.0.1:{args.port}  (Java module: {Handler.java_url})")
    print("Press Ctrl+C to stop.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
