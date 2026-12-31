"""The words the kit itself puts on a page, in the edition's language. See README.md, "The Brazilian edition"."""
import json
import os
import re
from pathlib import Path

KIT = Path(__file__).resolve().parent
LANG = os.environ.get("COURSE_LANG", "en")
if LANG not in ("en", "pt"):
    raise SystemExit(f"COURSE_LANG is en or pt, not {LANG}")
CODE = {"en": "en", "pt": "pt-BR"}[LANG]
WORDS = json.loads((KIT / "pt" / "words.json").read_text(encoding="utf-8")) if LANG == "pt" else {}
SCRIPTS = [KIT / "page.js", KIT / "lab.js", KIT.parent / "site/site.js", KIT.parent / "site/python.js"]
SAY = re.compile(r"\bsay\('((?:[^'\\]|\\.)*)'")


def say(text, **values):
    if LANG != "en":
        if text not in WORDS:
            raise SystemExit(f"_kit/pt/words.json has no “{text}”")
        text = WORDS[text]
    return text.format(**values) if values else text


def for_scripts():
    """A script that gives the page's scripts their words; nothing in English."""
    if LANG == "en":
        return ""
    wanted = sorted({m for path in SCRIPTS for m in SAY.findall(path.read_text(encoding="utf-8"))})
    data = json.dumps({key: say(key) for key in wanted}, ensure_ascii=False).replace("<", "\\u003c")
    return f"<script>window.KIT_WORDS = {data};</script>\n"
