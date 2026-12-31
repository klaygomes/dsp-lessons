"""Wrap a built page in the course's top bar, chapter list, banner, page contents and pager."""
import html
import os
import re

import course
import words
from words import say


SOURCE = "https://github.com/klaygomes/dsp-lessons"
FOOTER = """<footer class="site-footer">
<p>{follows}</p>
<ul><li><a href="{source}">{github}</a></li><li><a href="{root}/credits.html">{credits}</a></li></ul>
</footer>
"""


def relative_root(folder):
    return os.path.relpath(course.HOME, folder)


def assets(root):
    """The way from a page to the folder that holds site/, katex/, and the styles."""
    return root if words.LANG == "en" else os.path.normpath(f"{root}/..")


def other_edition(root, page):
    """The link to the same page in the other language, or to that edition's home when the page isn't there yet."""
    home = course.ROOT / "pt"
    if words.LANG == "en":
        if not (home / "index.html").exists():
            return ""
        found = page if (home / page).exists() or (home / page).parent.with_name("1-prose.md").exists() else "index.html"
        return f'<a class="edition" href="{root}/pt/{found}" lang="pt-BR" hreflang="pt-BR">Português</a>'
    found = page if (course.ROOT / page).exists() else "index.html"
    return f'<a class="edition" href="{assets(root)}/{found}" lang="en" hreflang="en">English</a>'


def bar_links(root, page):
    stm32 = "https://www.estacouveflor.com/stm32-lessons/" + ("pt/" if words.LANG == "pt" else "")
    return (f'{other_edition(root, page)}<a href="{root}/glossary.html">{say("Glossary")}</a>'
            f'<a href="{stm32}">{say("STM32, step by step")}</a><a href="https://www.estacouveflor.com/">Esta couve flor</a>')


def url(row, root):
    return f'{root}/{row["folder"].name}/3-page/3-page.html'


def part_of(number):
    return next((name for name, rows in course.parts() if any(r["n"] == number for r in rows)), "")


def topic_of(number):
    return next((r["topic"] for r in course.plan() if r["n"] == number), "")


def topbar(root, page):
    return f"""<a class="skip" href="#story">{say("Skip to the lesson")}</a>
<nav class="site-bar" aria-label="{say("Site")}">
<button type="button" class="bar-button menu-button" aria-controls="site-side" aria-expanded="false" aria-label="{say("All lessons")}"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button>
<a class="brand" href="{root}/index.html"><img src="{assets(root)}/site/art/romanesco.webp" alt="" width="40" height="40"><span>{course.NAME}</span></a>
<div class="bar-links">{bar_links(root, page)}</div>
<button type="button" class="bar-button search-button" data-root="{root}" data-index="{assets(root)}/site/{search_index()}" aria-label="{say("Search the course")}"><svg viewBox="2 2 20 20" width="24" height="24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg></button>
</nav>
"""


def search_index():
    return "search-index.js" if words.LANG == "en" else f"search-index-{words.LANG}.js"


def sidebar(root, current, page):
    out = [f'<nav class="site-side" id="site-side" aria-label="{say("Lessons")}"><a class="side-home{" current" if current == "home" else ""}" href="{root}/index.html">{say("Start here")}</a>']
    for name, rows in course.parts():
        if not any(r["folder"] for r in rows):
            continue
        opened = " open" if any(r["n"] == current for r in rows) else ""
        items = "".join(
            f'<li><a href="{url(r, root)}"{" class=\"current\" aria-current=\"page\"" if r["n"] == current else ""}>'
            f'<span class="n">{r["n"]}</span><span>{html.escape(r["title"])}</span></a></li>'
            for r in rows if r["folder"])
        out.append(f"<details{opened}><summary>{html.escape(name)}</summary><ol>{items}</ol></details>")
    out.append(f'<div class="side-more">{bar_links(root, page)}</div></nav>')
    return "".join(out)


def on_page(entries):
    if not entries:
        return '<aside class="site-onpage"></aside>'
    links = "".join(f'<li><a href="#{sid}">{title}</a></li>' for sid, title in entries)
    return f'<aside class="site-onpage"><nav aria-label="{say("On this page")}"><p>{say("On this page")}</p><ul>{links}</ul></nav></aside>'


def pager(root, number):
    rows = [r for r in course.plan() if r["folder"]]
    at = next((i for i, r in enumerate(rows) if r["n"] == number), None)
    if at is None:
        return ""
    def side(kind, label, href, title):
        return f'<a class="{kind}" href="{href}"><span>{label}</span><b>{html.escape(title)}</b></a>'
    before = (side("previous", say("Previous: lesson {n}", n=rows[at - 1]["n"]), url(rows[at - 1], root), rows[at - 1]["title"]) if at
              else side("previous", say("Back"), f"{root}/index.html", say("Start here")))
    after = side("next", say("Next: lesson {n}", n=rows[at + 1]["n"]), url(rows[at + 1], root), rows[at + 1]["title"]) if at + 1 < len(rows) else ""
    return f'<nav class="pager" aria-label="{say("Previous and next lesson")}">{before}{after}</nav>\n'


def banner(crumbs, header):
    return f'<div class="banner"><div class="banner-text">{crumbs}{header}</div></div>\n'


def watch(root, number):
    row = next((r for r in course.plan() if r["n"] == number), None)
    film = row and course.film(row)
    return f'<p class="watch"><a href="{root}/{film}">Rather watch it? Here’s the film.</a></p>' if film else ""


def head_links(root):
    return f'<link rel="stylesheet" href="{assets(root)}/site/site.css">\n{words.for_scripts()}'


def scripts(root, lesson):
    runner = f'<script src="{assets(root)}/site/python.js" defer></script>\n' if lesson else ""
    return f'<script src="{assets(root)}/site/site.js" defer></script>\n' + runner


def wrap(page, root, number, entries, name=None):
    """Rearrange a filled shell: its crumbs and header move into the banner, its wrap becomes the story column."""
    page = re.sub(r'<link rel="preconnect"[^>]*>\n?', "", page)
    header = re.search(r"[ \t]*<header>.*?</header>\n?", page, re.S)
    start = page.find('<div class="wrap">')
    footer_end = page.rfind("</footer>")
    end = page.find("</div>", footer_end)
    if not header or start < 0 or footer_end < 0 or end < 0:
        raise SystemExit("shell.html needs <div class=\"wrap\"> holding a <header> and a <footer>")
    title = header.group(0)
    name = name or f"{course.folder(number).name}/3-page/3-page.html"
    if number:
        title = title.replace("<h1>", f'<h1><span class="n">{number}</span> ', 1)
        where = " <span aria-hidden=\"true\">›</span> ".join(
            f"<span>{html.escape(x)}</span>" for x in (part_of(number), topic_of(number)) if x)
    else:
        where = ""
    crumbs = f'<nav class="crumbs" aria-label="{say("Where you are")}">{where}</nav>' if where else ""
    inner = page[start + len('<div class="wrap">'):end]
    inner = re.sub(r'[ \t]*<nav class="crumbs".*?</nav>\n?', "", inner, count=1, flags=re.S)
    inner = inner.replace(header.group(0), "", 1)
    inner = inner[:inner.rfind("<footer")] + (pager(root, number) if number else "")
    built = (topbar(root, name) + banner(crumbs, title + watch(root, number)) + '<div class="site">\n' + sidebar(root, number or "", name)
             + '\n<main class="wrap" id="story">' + inner + "</main>\n" + on_page(entries) + "\n</div>\n"
             + FOOTER.format(root=root, source=SOURCE, github=say("Source on GitHub"), credits=say("Credits and license"),
                             follows=say("Follows <cite>Discrete-Time Signal Processing</cite> by Oppenheim and Schafer (1989), in our own words.")) + scripts(root, bool(number)))
    page = page[:start] + built + page[end + len("</div>"):]
    at = page.find("<style")
    return page[:at] + head_links(root) + page[at:] if at >= 0 else head_links(root) + page


def contents(body):
    return re.findall(r'<section id="([^"]+)">\n<h2>(.*?)</h2>', body)


def standalone(name, title, lead, body, extra=""):
    """A page that isn't a lesson, such as the course home or the glossary."""
    page = f"""<!doctype html>
<html lang="{words.CODE}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{html.escape(lead)}">
<link rel="stylesheet" href="{assets(".")}/tokens.css">
<link rel="stylesheet" href="{assets(".")}/lesson.css">
<style>
.mascot {{ font-family: var(--font-ui); }}
</style>
<div class="wrap">
<header><h1>{title}</h1><p class="question">{lead}</p></header>
{body}
<footer></footer>
</div>
{extra}</html>
"""
    return wrap(page, ".", None, contents(body), name)
