import argparse
import hashlib
import io
import os
import re
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parent
RELOAD_SCRIPT = b"""<script>
(() => {
  let version = null;
  const check = async () => {
    try {
      const response = await fetch('/__preview_state', { cache: 'no-store' });
      const next = await response.text();
      if (version !== null && version !== next) window.location.reload();
      version = next;
    } catch {}
  };
  check();
  setInterval(check, 1000);
})();
</script>"""


class PreviewHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def do_GET(self):
        if urlsplit(self.path).path == "/__preview_state":
            digest = hashlib.sha256()
            for directory, subdirectories, filenames in os.walk(ROOT):
                subdirectories[:] = [
                    name
                    for name in subdirectories
                    if name not in {".git", "__pycache__", ".venv", "node_modules"}
                ]
                for filename in sorted(filenames):
                    path = Path(directory) / filename
                    try:
                        stat = path.stat()
                    except OSError:
                        continue
                    relative = path.relative_to(ROOT)
                    digest.update(f"{relative}:{stat.st_mtime_ns}:{stat.st_size}\n".encode())

            body = digest.hexdigest().encode()
            self.send_response(200)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

    def send_head(self):
        request_path = urlsplit(self.path).path
        path = Path(self.translate_path(self.path))
        if path.is_dir() and request_path.endswith("/"):
            path = path / "index.html"

        if path.is_file() and path.suffix.lower() == ".html":
            try:
                body = path.read_bytes()
            except OSError:
                self.send_error(404, "File not found")
                return None

            body, replacements = re.subn(
                rb"</body\s*>",
                RELOAD_SCRIPT + b"</body>",
                body,
                count=1,
                flags=re.IGNORECASE,
            )
            if not replacements:
                body += RELOAD_SCRIPT
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            return io.BytesIO(body)

        return super().send_head()


def main():
    parser = argparse.ArgumentParser(description="Serve the site with automatic preview reloads.")
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()

    try:
        server = ThreadingHTTPServer(("0.0.0.0", args.port), PreviewHandler)
    except OSError as error:
        parser.error(f"Could not start preview server on port {args.port}: {error}")

    print(f"Live preview: http://localhost:{args.port}/", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nPreview stopped.", flush=True)
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
