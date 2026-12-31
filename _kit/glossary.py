import html
import re
import unicodedata

import chrome
import course
import words
from words import say

ROOT = course.HOME
LESSON_TAG = re.compile(r"\s*\((?:lessons?|liç(?:ão|ões)) (\d+)\)")


def unaccented(text):
    return "".join(c for c in unicodedata.normalize("NFD", text.lower()) if not unicodedata.combining(c))


def plain(term):
    return re.sub(r"^the ", "", term.lower()) if words.LANG == "en" else unaccented(term)


def entries():
    text = (ROOT / "series.md").read_text(encoding="utf-8")
    block = re.search(r"^## Glossary\n(.*?)(?=^## )", text, re.S | re.M).group(1)
    block += "\n".join(path.read_text(encoding="utf-8") for path in course.pieces("glossary.md"))
    out = []
    for line in block.splitlines():
        m = re.match(r"- (.+?): (.+)$", line)
        if not m:
            continue
        term, rest = m.group(1).strip(), m.group(2).strip()
        tag = LESSON_TAG.search(rest)
        lesson = tag.group(1) if tag else None
        definition = (rest[: tag.start()] + rest[tag.end():]).strip() if tag else rest
        definition = re.sub(r"\s+;", ";", definition).rstrip(";").strip()
        out.append({"term": term, "lesson": lesson, "definition": definition})
    return sorted(out, key=lambda e: plain(e["term"]))


def slug(term):
    return "term-" + re.sub(r"[^a-z0-9]+", "-", unaccented(term)).strip("-")


def sentence(text):
    text = text[0].upper() + text[1:]
    return text if text[-1] in ".?!)" else text + "."


FILTER = """<script>
(() => {
  const input = document.getElementById('filter');
  const sections = [...document.querySelectorAll('section.letter')];
  input.addEventListener('input', () => {
    const wanted = input.value.trim().toLowerCase();
    sections.forEach(section => {
      const entries = [...section.querySelectorAll('.entry')];
      entries.forEach(entry => { entry.hidden = !entry.textContent.toLowerCase().includes(wanted); });
      section.hidden = entries.every(entry => entry.hidden);
    });
    document.getElementById('none').hidden = sections.some(section => !section.hidden);
  });
})();
</script>
"""


def build():
    lessons = {row["n"]: row for row in course.plan()}
    groups = {}
    for entry in entries():
        letter = plain(entry["term"])[0].upper()
        groups.setdefault(letter, []).append(entry)
    sections = ['<section id="find-a-term">\n<h2>' + say("Find a term") + '</h2>\n<div class="glossary-filter"><label for="filter">' + say("Type a part of it") + '</label>'
                '<input id="filter" type="text" autocomplete="off" placeholder="' + say("alias, pole, bin...") + '"></div>\n'
                '<p id="none" hidden>' + say("Nothing here. Maybe another word?") + '</p>\n</section>']
    for letter, items in groups.items():
        rows = []
        for entry in items:
            row = lessons.get(entry["lesson"])
            link = f' <a href="{chrome.url(row, ".")}">{say("Lesson {n}", n=row["n"])}</a>' if row and row["folder"] else ""
            rows.append(f'<div class="entry" id="{slug(entry["term"])}"><dt>{html.escape(entry["term"])}</dt>'
                        f'<dd>{html.escape(sentence(entry["definition"]))}{link}</dd></div>')
        sections.append(f'<section class="letter" id="letter-{letter.lower()}">\n<h2>{letter}</h2>\n<dl class="glossary">{"".join(rows)}</dl>\n</section>')
    page = chrome.standalone("glossary.html", say("Glossary"), say("Every term of the course in plain words, and the lesson that explains it."), "\n".join(sections), FILTER)
    (ROOT / "glossary.html").write_text(page, encoding="utf-8")
    print(ROOT / "glossary.html")


if __name__ == "__main__":
    build()
