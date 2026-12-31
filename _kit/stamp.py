"""Put a fingerprint of each style and script file into the pages that use it. See README.md, "Fresh files"."""
import hashlib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LINK = re.compile(r'(<(?:link|script)\b[^>]*?(?:href|src)=")([^":?#]+\.(?:css|js))(?:\?v=(\w+))?(")')
LOADS = {"site.js": "search-index.js", "python.js": "python-worker.js"}


def pages():
    return [*sorted(ROOT.glob("*.html")), *sorted(ROOT.glob("[01][0-9]-*/3-page/3-page.html"))]


def fingerprint(page, link):
    file = (page.parent / link).resolve()
    if not file.is_file():
        return None
    data = file.read_bytes()
    if file.name in LOADS:
        data += (file.parent / LOADS[file.name]).read_bytes()
    return hashlib.sha256(data).hexdigest()[:10]


def stamp(page):
    def version(m):
        mark = fingerprint(page, m[2])
        return f"{m[1]}{m[2]}?v={mark}{m[4]}" if mark else m[0]

    text = page.read_text(encoding="utf-8")
    new = LINK.sub(version, text)
    if new != text:
        page.write_text(new, encoding="utf-8")


def stale():
    return [f"{page.relative_to(ROOT)}: {link} has no current version" for page in pages()
            for _, link, mark, _ in LINK.findall(page.read_text(encoding="utf-8")) if mark != (fingerprint(page, link) or mark)]


if __name__ == "__main__":
    if "--check" in sys.argv:
        found = stale()
        print("\n".join(found[:20]) or "Every style and script file carries its version.")
        sys.exit(bool(found))
    for page in pages():
        stamp(page)
