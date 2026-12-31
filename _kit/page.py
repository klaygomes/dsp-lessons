#!/usr/bin/env python3
"""Build <lesson>/3-page/3-page.html from 1-prose.md, 2-figures/ and 3-page/shell.html."""
from html import escape
import argparse
import base64
import html
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import blocks
import chrome
import course
import expressions
import highlight
import markup
import moments
import terms
import words
from words import say

KIT = Path(__file__).resolve().parent
LADDER = Path(os.environ.get("LADDER_SKILL", Path.home() / ".claude/skills/klay-learning-ladder"))
EM_DASH = chr(0x2014)


def svg_of(path):
    return re.search(r'<svg class="k-fig.*?</svg>', path.read_text(encoding="utf-8"), re.S).group(0)


def figure(fig_dir, name, meta):
    page = (fig_dir / f"{name}.html").read_text(encoding="utf-8")
    style = re.search(rf'<style id="fig-{re.escape(name)}-style">.*?</style>', page, re.S).group(0)
    svgs = svg_of(fig_dir / f"{name}.html")
    if meta.get("phone") and (fig_dir / f"{name}.phone.html").exists():
        svgs += svg_of(fig_dir / f"{name}.phone.html")
    kind = "animated" if meta.get("animated") else "still"
    notes = "".join(f"<li>{note}</li>" for note in meta.get("notes") or [])
    if notes:
        kind, notes = "stepped", f'<ol class="k-notes">{notes}</ol>'
    return (f'<figure class="k-figure" id="figure-{name}" data-kind="{kind}">{style}'
            f'<div class="diagram">{svgs}</div>{notes}<figcaption>{meta["caption"]}</figcaption></figure>')


def section_bounds(body, sid):
    start = body.index(f'<section id="{sid}">')
    return start, body.index("</section>", start)


def append_blocks(body, here, append):
    for sid, name in (append or {}).items():
        _, end = section_bounds(body, sid)
        body = body[:end] + (here / f"{name}.html").read_text(encoding="utf-8") + "\n" + body[end:]
    return body


def block_range(body, sid, first, last):
    start, end = section_bounds(body, sid)
    for text in (first, last):
        if text not in body[start:end]:
            raise SystemExit(f"build.py, section {sid}: “{text}” isn't in the lesson's text any more")
    a = body.index(first, start, end)
    a = body.rindex("\n", start, a) + 1
    b = body.index(last, a, end)
    if body.rfind("<figure", a, b) > body.rfind("</figure>", a, b):
        b = body.index("</figure>", b) + len("</figure>")
    return a, body.index("\n", b)


def balanced(fragment, where):
    depth = []
    for _, token, is_text, _ in markup.walk(fragment):
        name, kind = (None, None) if is_text else markup.tag_of(token)
        if kind == "open":
            depth.append(name)
        elif kind == "close" and (not depth or depth.pop() != name):
            depth.append(name)
            break
    if depth:
        raise SystemExit(f"{where}: the range cuts a block in half (<{depth[-1]}>). End it at the last line of the block")


def wrap_more(body, more):
    for m in more or []:
        a, b = block_range(body, m["section"], m["from"], m["through"])
        balanced(body[a:b], f"build.py, section {m['section']}, from “{m['from'][:40]}”")
        label = html.escape(m.get("button") or say("Show more"))
        box = (f'<details class="k-more"><summary>{label}</summary>'
               f'<div class="k-more-body">\n{body[a:b]}\n</div></details>')
        body = body[:a] + box + body[b:]
    return body


def wrap_working(body, working):
    for w in working or []:
        a, b = block_range(body, w["section"], w["from"], w["through"])
        balanced(body[a:b], f"build.py, section {w['section']}, from “{w['from'][:40]}”")
        note = w.get("note") or say("This part works out the answer to the lab's questions. It opens once you have solved them.")
        label = html.escape(w.get("button") or say("Show the working (opens after the lab)"))
        opened = f' data-opened="{html.escape(w["opened"], quote=True)}"' if w.get("opened") else ''
        button = "" if w.get("auto") else f'<button type="button" class="k-working-open" disabled>{label}</button>'
        box = (f'<div class="k-working" data-unlock="{w["unlock"]}"{' data-open="auto"' if w.get("auto") else ''}{opened}>'
               f'<p class="k-working-note">{note}</p>'
               f'{button}'
               f'<div class="k-working-body" tabindex="-1" hidden>\n{body[a:b]}\n</div></div>')
        body = body[:a] + box + body[b:]
    return body


def slots_for(lesson, prose):
    fig_dir = lesson / "2-figures"
    index = json.loads((fig_dir / "index.json").read_text(encoding="utf-8")) if (fig_dir / "index.json").exists() else {}
    names = re.findall(r"^\[\[([\w:-]+)\]\]\s*$", prose, re.M)
    slots, missing = {}, []
    for name in names:
        if name.startswith("diagram:"):
            key = name.split(":", 1)[1]
            if key in index and (fig_dir / f"{key}.html").exists():
                slots[name] = figure(fig_dir, key, index[key])
            else:
                missing.append(name)
        else:
            path = lesson / "3-page" / f"{name}.html"
            if path.exists():
                slots[name] = path.read_text(encoding="utf-8")
            else:
                missing.append(name)
    return slots, missing


def fill(shell, here, body):
    def source(name):
        own = here / name
        return own if own.exists() else course.original(here.parent) / here.name / name

    def directive(m):
        kind, arg = m.group(1), m.group(2)
        if kind == "BODY":
            return body
        if kind == "KIT":
            return (KIT / arg).read_text(encoding="utf-8")
        if kind == "FILE":
            return source(arg).read_text(encoding="utf-8")
        if kind == "BASE64":
            return base64.b64encode(source(arg).read_bytes()).decode()
        return m.group(0)
    return re.sub(r"<!--(BODY|KIT|FILE|BASE64)(?::([\w./-]+))?-->", directive, shell)


def check(html):
    problems = []
    if EM_DASH in html:
        problems.append(f"{html.count(EM_DASH)} em dash(es)")
    if re.search(r"\[\[[\w:-]+\]\]", html):
        problems.append("unfilled [[slot]]")
    if re.search(r"<!--(BODY|KIT|FILE|BASE64)", html):
        problems.append("unfilled shell directive")
    ids = Counter(re.findall(r'\sid="([^"]+)"', re.sub(r"<script\b.*?</script>", "", html, flags=re.S)))
    dupes = [i for i, n in ids.items() if n > 1]
    if dupes:
        problems.append(f"duplicate ids: {', '.join(dupes[:8])}")
    for i, script in enumerate(re.findall(r"<script>(.*?)</script>", html, re.S)):
        with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False) as f:
            f.write(script)
        r = subprocess.run(["node", "--check", f.name], capture_output=True, text=True)
        os.unlink(f.name)
        if r.returncode:
            problems.append(f"script {i + 1} does not parse: {r.stderr.strip().splitlines()[-1] if r.stderr.strip() else ''}")
    return problems


def contents(body, items):
    if len(items) < 4:
        return body
    links = "".join(f'<li><a href="#{sid}">{title}</a></li>' for sid, title in items)
    return f'<nav class="toc" aria-label="{say("Contents")}"><details><summary>{say("On this page")}</summary><ol>{links}</ol></details></nav>\n' + body


def motion_text(body, still):
    for moving, resting in (still or {}).items():
        if moving not in body:
            raise SystemExit(f"still_text phrase not found: {moving[:60]}")
        body = body.replace(moving, f'<span class="k-motion-text">{moving}</span><span class="k-still-text">{resting}</span>', 1)
    return body


UNIT = re.compile(r"(?<=\d) (?=(?:Hz|kHz|s|ms|dB|bits?|MB|kB|cm|m)\b)")


def keep_units(body):
    """A number never leaves its unit alone on the next line."""
    out = []
    for _, token, is_text, stack in markup.walk(body):
        if is_text and not any(tag in ("pre", "script", "style", "svg") for tag, _ in stack):
            token = UNIT.sub("\u00a0", token)
        out.append(token)
    return "".join(out)


def keep_punctuation(body):
    body = body.replace(r"\(\blacksquare\)", r'<span class="k-qed">\(\blacksquare\)</span>')
    return re.sub(r"(\\\((?:(?!\\\)).)+\\\))([,.:;!?)]+)", r'<span class="k-nowrap">\1\2</span>', body, flags=re.S)


FILES = {"start": ("files-off", "Starting file"), "finished": ("files-on", "Finished file")}
PHONE = ('<svg class="files-phone" viewBox="0 0 40 40" aria-hidden="true" focusable="false">'
         '<g class="rays"><path d="M20 1v5M8 3.5l3 4.2M32 3.5l-3 4.2"/></g>'
         '<path class="base" d="M12 22h16l5 14H7z"/><circle class="dial" cx="20" cy="29" r="3.2"/>'
         '<path class="handset" d="M5 18c0-8 30-8 30 0v4h-8v-3.4c-4.5-1.6-9.5-1.6-14 0V22H5z"/></svg>')


def files(lesson):
    """The lesson's programs, as cards: a quiet phone to start with, a ringing one when it's done."""
    pairs = {}
    programs = course.original(lesson) / "5-files"
    link = os.path.relpath(programs, lesson / "3-page")
    for path in programs.glob("*-*.py"):
        name, _, state = path.stem.rpartition("-")
        if state in FILES:
            pairs.setdefault(name, {})[state] = path.name
    if not pairs:
        return ""
    rows = ""
    for name in sorted(pairs):
        cards = ""
        for state, (look, label) in FILES.items():
            if state in pairs[name]:
                file = pairs[name][state]
                saved = f"{lesson.name[:2]}-{file}"
                cards += (f'<a href="{link}/{file}" class="{look}" download="{saved}">{PHONE}'
                          f'<span class="files-words"><span class="files-label">{say(label)}</span> <span class="files-name">{saved}</span></span></a>')
        rows += f"<p>{cards}</p>"
    return f'<div class="files"><p class="files-title">{say("The files for this lesson")}</p>{rows}</div>\n{workbench(lesson, pairs)}'


def workbench(lesson, pairs):
    """The starting programs in a fold, so they run in the page."""
    out = ""
    for name in sorted(pairs):
        if "start" in pairs[name]:
            file = pairs[name]["start"]
            code = escape((course.original(lesson) / "5-files" / file).read_text(encoding="utf-8").rstrip())
            out += (f'<details class="k-fold" id="run-{name}"><summary>{say("No Python on your computer? Run {file} right here", file=f"{lesson.name[:2]}-{file}")}</summary>\n'
                    f'<div class="k-fold-body"><p>{say("Change it as much as you like. When you run it, the sound it makes appears below it.")}</p>\n'
                    f'<pre class="code" data-lang="python"><code>{code}</code></pre></div></details>\n')
    return out


def lead(body, box):
    """Mark the first paragraph as the lead, and put the files right after it."""
    m = re.search(r'(<section id="[^"]+">\n<h2>.*?</h2>\n)<p([^>]*)>(.*?</p>\n)', body, re.S)
    if not m or body.index("<section") != m.start():
        raise SystemExit("1-prose.md: the first section starts with a paragraph, the lead")
    return body[:m.start()] + f'{m.group(1)}<p class="lead"{m.group(2)}>{m.group(3)}{box}' + body[m.end():]


def english_anchors(body, original):
    """Give every section the anchor of the English section at the same place."""
    if words.LANG == "en":
        return body
    titles = re.findall(r"^## (.*)$", (original / "1-prose.md").read_text(encoding="utf-8"), re.M)
    anchors = iter([re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-") for title in titles])
    found = len(re.findall(r'<section id="[^"]*">\n<h2>', body))
    if found != len(titles):
        raise SystemExit(f"1-prose.md has {found} sections, the English lesson has {len(titles)}")
    return re.sub(r'<section id="[^"]*">\n<h2>', lambda m: f'<section id="{next(anchors)}">\n<h2>', body)


def build(lesson, figures=True, drop_heading=None, append=None, working=None, still_text=None, more=None, number=None):
    lesson = Path(lesson).resolve()
    here = lesson / "3-page"
    if figures and (lesson / "2-figures" / "figures.mjs").exists():
        subprocess.run(["node", str(KIT / "build-figures.mjs"), str(lesson / "2-figures" / "figures.mjs")], check=True, stdout=subprocess.DEVNULL)
    source = (lesson / "1-prose.md").read_text(encoding="utf-8")
    slots, missing = slots_for(lesson, source)
    prose, made = moments.extract(source, slots, lesson / "1-prose.md", folds=moments.english_folds(lesson))
    slots.update(made)
    with tempfile.TemporaryDirectory() as tmp:
        flat = Path(tmp) / "1-prose.md"
        flat.write_text(prose, encoding="utf-8")
        args = []
        for name in re.findall(r"^\[\[([\w:-]+)\]\]\s*$", prose, re.M):
            path = Path(tmp) / f"{name.replace(':', '-')}.html"
            path.write_text(slots.get(name, f'<p class="pending">[pending: {name}]</p>'), encoding="utf-8")
            args += ["--slot", f"{name}={path}"]
        body = subprocess.run([sys.executable, str(LADDER / "scripts/prose.py"), str(flat), *args],
                              capture_output=True, text=True, check=True).stdout
    body = english_anchors(body, course.original(lesson))
    if drop_heading:
        body = re.sub(rf'(<section id="{re.escape(drop_heading)}">\n)<h2>.*?</h2>\n', r"\1", body, count=1)
    body = append_blocks(body, here, append)
    body = wrap_more(body, more)
    body = wrap_working(body, working)
    body = motion_text(body, still_text)
    number = number or course.number_of(lesson)
    root = chrome.relative_root(here)
    entries = chrome.contents(body)
    body = blocks.finish(body, number, root)
    body = expressions.mark(body, number)
    body = terms.mark(body, number)
    body = contents(lead(body, files(lesson)), entries)
    body = highlight.highlight(body)
    body = keep_punctuation(keep_units(body))
    page = fill((here / "shell.html").read_text(encoding="utf-8"), here, body + "\n" + terms.symbols(number))
    page = chrome.wrap(page, root, number, entries)
    (here / "3-page.src.html").write_text(page, encoding="utf-8")
    subprocess.run(["node", str(KIT / "math.mjs"), str(here / "3-page.src.html"), str(here / "3-page.html"), "--css", f"{chrome.assets(root)}/katex/katex.min.css"], check=True)
    for css in ("tokens.css", "lesson.css"):
        text = (KIT.parent / css).read_text(encoding="utf-8").replace('url("site/', f'url("{chrome.assets(root)}/site/')
        (here / css).write_text(text, encoding="utf-8")
    html = (here / "3-page.html").read_text(encoding="utf-8")
    if not html.lstrip().lower().startswith("<!doctype"):
        html = '<!doctype html>\n<html lang="' + words.CODE + '">\n' + html.lstrip() + "\n</html>\n"
        (here / "3-page.html").write_text(html, encoding="utf-8")
    problems = check(html) + [f"missing slot {m}" for m in missing]
    print(f"{here / '3-page.html'}: {len(html) // 1024} KB, {len(slots)} slots filled")
    for p in problems:
        print(f"problem: {p}")
    return not problems


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("lesson")
    ap.add_argument("--no-figures", action="store_true", help="skip rebuilding 2-figures/")
    ap.add_argument("--drop-heading", help="section id whose h2 the page header already shows")
    a = ap.parse_args()
    sys.exit(0 if build(a.lesson, figures=not a.no_figures, drop_heading=a.drop_heading) else 1)


if __name__ == "__main__":
    main()
