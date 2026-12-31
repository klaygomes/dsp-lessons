"""Set the math written in plain text, such as x[n] or n = 0, as <code class="math">. See docs/style.md, "Math and programs"."""
import html
import re

import markup

SKIP_TAGS = {"h1", "h2", "h3", "h4", "h5", "h6", "pre", "code", "a", "button", "svg", "summary", "nav", "script", "style", "label", "output", "select", "th", "template"}
SKIP_CLASSES = {"lab", "key", "readout", "control", "moment-label", "mascot-label", "k-ask", "k-predict", "pending", "question", "files"}
ALONE = set("nNzkmjhrθxTωqαywφKfpHbGMcgRLPQΩDuΔδε")
IN_LESSON = {"5": "dv", "6": "d", "8": "d", "11": "s", "12": "d", "14": "d"}
GREEK = "ωφΩαθΔδεπ"
OPERATOR = re.compile(r" [+−×÷*/·] |[×÷*/·]| ?[=<>≤≥≈≠] ?")
UNSPACED = re.compile(r"[+−](?=[\w(])")
NUMBER = re.compile(r"\d(?:[\d.,]*\d)?")
UNIT = re.compile(r"°|%|[ \u00a0]Hz\b")
FUNCTION = re.compile(r"(?:cos|sin|sen|tan|tg|ln|log10|log₂|log|√)(?![a-zà-ú])")
WORD = re.compile(r"(?:guess|echo|out|input|output|heard|clean)(?=\[)")
SCRIPT = re.compile(r"[₀-₉ₙₖ]*(?:⁻?[⁰¹²³⁴-⁹]+|⁻?ⁿ)?")
LETTER = re.compile(rf"[A-Za-z{GREEK}]\u0304?(?:[₀-₉ₙₖ]+)?")
RUN = re.compile(rf"(?:j[a-z{GREEK}]|k[ND]|[a-z]?[{GREEK}][A-Za-z]{{0,2}}|(?:[a-z][₀-₉])+)(?![\w’'])")
INDEX = re.compile(r"\[[^\[\]\n]{1,16}\]|\{[^{}\n]{1,24}\}")
ARGUMENT = re.compile(r"\((?:−?[\w.,ωθπ⁻⁰¹²³⁴-⁹]{1,8}|e\^[^()]{1,6})\)")


class Reader:
    """Reads one expression from a place in the text: terms joined by operators, with brackets, functions, and powers."""

    def __init__(self, text):
        self.text = text

    def scripted(self, at):
        return SCRIPT.match(self.text, at).end()

    def symbol(self, at):
        m = WORD.match(self.text, at) or RUN.match(self.text, at) or LETTER.match(self.text, at)
        if not m:
            return None
        end = self.scripted(m.end())
        index = INDEX.match(self.text, end)
        if index:
            return index.end()
        call = ARGUMENT.match(self.text, end) if self.text[at].isupper() else None
        if call:
            return call.end()
        if re.match(r"[\w’']", self.text[end:end + 1]) and not self.text.startswith("’s", end):
            return None
        if self.text[at:end] in "aeoAEOI" and re.match(r"[ \u00a0][A-Za-zÀ-ú]", self.text[end:end + 2]):
            return None
        return end

    def bracket(self, at):
        for left, right in ("()", "||"):
            if self.text.startswith(left, at):
                inside = self.expression(at + 1)
                if inside and self.text.startswith(right, inside[0]):
                    return self.scripted(inside[0] + 1)
        return None

    def factor(self, at):
        m = FUNCTION.match(self.text, at)
        if m:
            start = m.end() + (self.text[m.end():m.end() + 1] in (" ", "\u00a0"))
            return self.bracket(start) or self.number(start) or self.symbol(start)
        return self.bracket(at) or self.number(at) or self.symbol(at)

    def number(self, at):
        m = NUMBER.match(self.text, at)
        if not m:
            return None
        end = self.scripted(m.end())
        unit = UNIT.match(self.text, end)
        return unit.end() if unit else end

    def term(self, at):
        at += self.text[at:at + 1] in ("−", "+")
        end = self.factor(at)
        while end:
            glued = self.factor(end) if re.match(rf"[(|{GREEK}A-Za-z]|√", self.text[end:end + 1]) else None
            if not glued and self.text[end:end + 1] in (" ", "\u00a0"):
                after = self.text[end + 1:end + 2]
                rest = self.factor(end + 1)
                if rest and (FUNCTION.match(self.text, end + 1) or after in "([" or (self.text[end - 1].isdigit() and self.rich(end + 1, rest))):
                    glued = rest
            if not glued:
                return end
            end = glued
        return None

    def rich(self, start, end):
        """Whether a symbol after a number and a space is a factor: it has an index, a power, or a subscript."""
        return end - start > 1 and not self.text[start].isdigit() or self.text[start:end] in ("z", "x", "j", "π", "θ")

    def expression(self, at):
        """(end, how many terms), or None."""
        end, terms = self.term(at), 1
        if not end:
            return None
        while True:
            m = OPERATOR.match(self.text, end) or UNSPACED.match(self.text, end)
            after = self.term(m.end()) if m else None
            if not after:
                return end, terms
            end, terms = after, terms + 1


START = re.compile(rf"(?<![\w’'.,\]}}\u0001])(?!(?<=bin )\d)(?:[−+](?=[\w({GREEK}]))?(?=[\w(|√{GREEK}])")
NOT_MATH = re.compile(r"^\d[\d.,]*[−/-]\d[\d.,]*$|/(?:s|h)$|^[−+]?\d[\d.,]*(?:°|%|[ \u00a0]Hz)?$|^\(.{0,3}\)$")
PAIR = re.compile(r"(?<![\w’'])([ab]|[AB])( (?:and|or|nor|e|ou|nem) )([ab]|[AB])(?![\w’'])")


def lone(text, start, end, extra):
    """Whether one term without an operator is math here, and not a word or an initial."""
    piece = text[start:end].lstrip("−+")
    if re.search(r"[\[({₀-₉ⁿ⁰¹²³⁴-⁹|]", piece) or FUNCTION.match(piece) or RUN.fullmatch(piece):
        return bool(re.search(r"[^\W\d_]|√|\d[⁰¹²³⁴-⁹]", piece)) and (not piece.startswith("(") or bool(re.search(r"\)[⁰¹²³⁴-⁹ⁿ]", piece)))
    if re.search(r"(?:cos|sin|sen|tan|log|ln) ", piece):
        return True
    if len(piece) != 1 or re.match(r"[-/]\w|\.\w|’(?!s\b)", text[end:end + 2]) or re.search(r"[-/&]$", text[:start]):
        return False
    return piece in ALONE or piece in extra or (piece.isupper() and piece != "I" and bool(re.search(r"[a-zà-ú,;(] $|\($", text[:start])))


def expressions(text, extra=""):
    """(start, end) of every expression in a piece of text."""
    reader, found, at = Reader(text), [], 0
    pairs = [span for m in PAIR.finditer(text) if m[1].islower() == m[3].islower() and m[1] != m[3] for span in (m.span(1), m.span(3))]
    while m := START.search(text, at):
        start = m.start()
        read = reader.expression(start)
        at = start + 1
        if not read:
            continue
        end, terms = read
        piece = text[start:end]
        if NOT_MATH.search(piece) or (terms == 1 and not lone(text, start, end, extra)):
            word = re.compile(r"[\w.,]+").match(text, start)
            at = max(at, word.end() if word and terms == 1 and piece[0].isalnum() and len(piece) > 1 else at)
            continue
        found.append((start, end))
        at = end
    return sorted([s for s in found if not any(s[0] < b and a < s[1] for a, b in pairs)] + pairs)


def code(text):
    if len(text) <= 18:
        return f'<code class="math" data-short>{html.escape(text, quote=False)}</code>'
    sides = re.split(r"( [=≈] )", text)
    parts = [f"<span>{html.escape(side, quote=False)}</span>" if i % 2 == 0 and len(side) <= 30 else html.escape(side, quote=False) for i, side in enumerate(sides)]
    return f'<code class="math">{"".join(parts)}</code>'


def mark(body, number=None, seen=None):
    stashed, maths = markup.stash(body)
    out = []
    for _, token, is_text, stack in markup.walk(stashed):
        if is_text and not any(tag in SKIP_TAGS or SKIP_CLASSES & set(markup.classes(opening)) or " data-k=" in opening for tag, opening in stack):
            text, at, parts = html.unescape(token), 0, []
            in_cell = any(tag == "td" for tag, _ in stack)
            for start, end in expressions(text, IN_LESSON.get(str(number), "")):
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
