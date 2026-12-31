"""Set the math written in plain text, such as x[n] or n = 0, as <code class="math">. See docs/style.md, "Math and programs"."""
import html
import re

import markup

SKIP_TAGS = {"h1", "h2", "h3", "h4", "h5", "h6", "pre", "code", "a", "button", "svg", "summary", "nav", "script", "style", "label", "output", "select", "th"}
SKIP_CLASSES = {"lab", "moment-label", "mascot-label", "k-ask", "k-predict", "pending", "question", "files"}
LETTERS = "nNzkmjhrθxTωqαywφKfpHbGMcgRLPQΩDuΔδε"
EDGE = r"(?<![\w’'.,])(?!(?<=bin )\d)"
SCRIPT = r"[₀-₉ₙₖ]*(?:⁻?[⁰¹²³⁴-⁹]|⁻?ⁿ)?"
NAME = rf"(?!a [a-zà-ú]{{2}})[A-Za-zωφΩαθΔδεπ]{SCRIPT}(?![\w’'])"
NUMBER = r"√?\d(?:[\d.,]*\d)?"
UNIT = r"(?:°|%| Hz\b)?"
INDEXED = rf"(?:[A-Za-zδωφ]{SCRIPT}|guess|echo|out|input|output)(?:\[[^\[\]\n]{{1,16}}\]|\{{[^{{}}\n]{{1,24}}\}})"
CALLED = rf"[A-Z]{SCRIPT}\((?:[A-Za-zωθ]{SCRIPT}|−?{NUMBER})\)"
FACTOR = rf"(?:{INDEXED}|{CALLED}|\|{NAME}\||j[θωφ](?![\w’'])|{NUMBER} ?(?:{INDEXED}|(?:[a-z][₀-₉])+(?![\w’'])|[zjxnkrπθD]{SCRIPT}(?![\w’']))|{NUMBER}{UNIT}|{NAME})"
PLAIN = rf"−?(?:(?:{NUMBER} )?(?:cos|sin|sen|tan|tg|ln|log10|log) (?:{NUMBER}{UNIT}|{NAME})|{FACTOR})"
OPERATOR = r"(?: [+−×÷*/·] |[×÷*/·]| ?[=<>≤≥≈≠] ?)"
GROUP = rf"−?\({PLAIN}(?:{OPERATOR}{PLAIN})*\)"
TERM = rf"(?:(?:{NUMBER} )?(?:cos|sin|sen|tan|tg|ln|log10|log){GROUP}|(?:{FACTOR} ?)?{GROUP}(?:{GROUP})*|{PLAIN})"
LONG = re.compile(rf"{EDGE}{TERM}(?:{OPERATOR}{TERM})+(?![\w’'])")
SHORT = re.compile(rf"{EDGE}(?:(?:{NUMBER} )?{INDEXED}|{CALLED}|\|{NAME}\||j[θωφ](?![\w’'])|(?:cos|sin|sen|tan) {NAME}|(?<![\-−/&])[{LETTERS}]{SCRIPT}(?![\w'\-/]|’(?!s\b)|\.\w))")
WHOLE = re.compile(rf"{EDGE}{INDEXED}")
PAIR = re.compile(r"(?<![\w’'])(a)( (?:and|or|e|ou) )(b)(?![\w’'])")
NOT_MATH = re.compile(r"^\d[\d.,]*[−/-]\d[\d.,]*$|/(?:s|h)$")


def code(text):
    short = " data-short" if len(text) <= 18 else ""
    return f'<code class="math"{short}>{html.escape(text, quote=False)}</code>'


def expressions(text):
    """(start, end) of every expression, the longest first."""
    found = []
    whole = [m.span() for m in WHOLE.finditer(text)]
    for pattern in (LONG, SHORT):
        for m in pattern.finditer(text):
            if pattern is LONG and any(a < m.start() and m.end() < b for a, b in whole):
                continue
            if NOT_MATH.search(m.group(0)) or any(a < m.end() and m.start() < b for a, b in found):
                continue
            found.append(m.span())
    for m in PAIR.finditer(text):
        found = [s for s in found if s[1] <= m.start() or s[0] >= m.end()] + [m.span(1), m.span(3)]
    return sorted(found)


def mark(body, seen=None):
    stashed, maths = markup.stash(body)
    out = []
    for _, token, is_text, stack in markup.walk(stashed):
        if is_text and not any(tag in SKIP_TAGS or SKIP_CLASSES & set(markup.classes(opening)) for tag, opening in stack):
            text, at, parts = html.unescape(token), 0, []
            in_cell = any(tag == "td" for tag, _ in stack)
            for start, end in expressions(text):
                if in_cell and not re.search(r"[^\W\d_]", text[start:end]):
                    continue
                parts += [html.escape(text[at:start], quote=False), code(text[start:end])]
                at = end
                if seen is not None:
                    seen.append((text[start:end], text[max(0, start - 25):end + 20]))
            if parts:
                token = "".join(parts) + html.escape(text[at:], quote=False)
        out.append(token)
    return markup.restore("".join(out), maths)
