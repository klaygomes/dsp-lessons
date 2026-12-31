"""Write the course home, index.html, the glossary and the search index."""
import html

import chrome
import course
import credits
import glossary
import search
import stamp
import words
from words import say

INTRO = """<p>You’ve just been handed a phone line. It’s digital, it’s brand new, and your customers hate it. Loud callers buzz. People hear their own voice come back. Somebody whistles, and a different note comes out at the other end.</p>
<p>You can program, and that’s all you need. You don’t have to know what a filter is, and if the word “convolution” makes you want to close this tab, stay a little. You’ll have built one before anybody says the word.</p>
<p>Every lesson opens on a bug that you can hear. You poke at it, find out what’s really going on, prove it, and then fix it yourself in a lab, right here in the page. So have your headphones ready.</p>"""


def lesson(row):
    page = row["folder"] / "3-page/3-page.html"
    title = html.escape(row["title"])
    if page.exists():
        title = f'<a href="{chrome.url(row, ".")}">{title}</a>'
    film = course.film(row)
    extras = f'<p class="extras">{html.escape(row["topic"])}' + (f' · <a href="{film}">the film</a>' if film else "") + "</p>"
    return (f'<li><span class="n">{row["n"]}</span><div><h3>{title}</h3><p>{html.escape(row["lead"])}</p>{extras}</div></li>')


def build():
    intro = INTRO if words.LANG == "en" else (words.KIT / words.LANG / "intro.html").read_text(encoding="utf-8").strip()
    groups = [(name, [r for r in rows if r["folder"]]) for name, rows in course.parts()]
    groups = [(name, rows) for name, rows in groups if rows]
    sections = [f'<section id="start-here">\n<h2>{say("Start here")}</h2>\n{intro}\n'
                f'<div class="mascot romanesco" role="note"><p class="mascot-label">{say("Keep in mind")}</p><p>{say("The lessons build on one another, so take them in order. A word with a dotted line under it has a tip: point at it, or tap it.")}</p></div>\n'
                f'<p>{say("Ready?")} <a href="{chrome.url(groups[0][1][0], ".")}">{say("Go and listen to your first angry customer.")}</a></p>\n</section>']
    for i, (name, rows) in enumerate(groups, 1):
        sections.append(f'<section id="part-{i}">\n<h2>{html.escape(name)}</h2>\n<ol class="course">\n'
                        + "\n".join(lesson(r) for r in rows) + "\n</ol>\n</section>")
    if words.LANG != "en" and any(not course.folder(n) for _, numbers in course.PARTS for n in numbers):
        sections.append(f'<section id="more-to-come">\n<h2>{say("More to come")}</h2>\n<p>{say("The other lessons are on their way. Until then, the whole course is there in English.")}'
                        f' <a href="{chrome.assets(".")}/index.html" lang="en" hreflang="en">The Phone Line</a></p>\n</section>')
    body = "\n".join(sections)
    page = chrome.standalone("index.html", course.NAME, say("Build a digital phone line, and fix every bug your callers can hear."), body)
    page = page.replace('class="side-home"', 'class="side-home current"', 1)
    (course.HOME / "index.html").write_text(page, encoding="utf-8")
    print(course.HOME / "index.html")
    credits.build()
    glossary.build()
    print(search.write())
    for path in stamp.pages():
        stamp.stamp(path)


if __name__ == "__main__":
    build()
