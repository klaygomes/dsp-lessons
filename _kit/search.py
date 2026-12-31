"""Write site/search-index.js from every lesson's text."""
import json
import os
import re
import tempfile

import chrome
import course
import moments
import words as edition

STOP = set("a an and are as at be by for from has have in is it its no not of on or so that the their then there this to was we what when which with you your".split())
if edition.LANG == "pt":
    STOP = set("a o as os um uma uns umas de da do das dos em na no nas nos e é são foi ser que se por para com sem mais mas ou como isso isto esse essa este esta ele ela eles elas seu sua você a gente ao à aos às já não".split())


def slug(title):
    return re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")


def plain(text):
    text = re.sub(r"\\\[.*?\\\]|\\\(.*?\\\)|^```.*?^```", " ", text, flags=re.S | re.M)
    text = re.sub(r"^:{3,}.*$|^\[\[[\w:-]+\]\]$", " ", text, flags=re.M)
    return re.sub(r"[*`#|>_]", " ", text)


def words(text):
    found = dict.fromkeys(w.strip("’'-") for w in re.findall(r"[^\W_][\w’'-]*", plain(text).lower()))
    return " ".join(w for w in found if len(w) > 1 and w not in STOP and not w.isdigit())


def sections(text, original=None):
    """[anchor, heading, words] for every section, and one more for each fold in it."""
    parts, taken, found = re.split(r"^## (.*)$", text, flags=re.M), set(), []
    for title, body in zip(parts[1::2], parts[2::2]):
        rest, folds, inside, depth, fence = [], [], None, 0, False
        for line in body.split("\n"):
            fence ^= line.startswith("```")
            opener = None if fence else moments.OPENER.match(line)
            if inside is None:
                if opener and opener.group(1).startswith("fold "):
                    inside, depth = [opener.group(1)[5:].strip(), []], 1
                else:
                    rest.append(line)
                continue
            depth += (1 if opener.group(1) else -1) if opener else 0
            if depth:
                inside[1].append(line)
            else:
                folds.append(inside)
                inside = None
        heading = plain(title).strip()
        found.append([slug(title), heading, words("\n".join([title, *rest]))])
        found += [[moments.fold_id(name, taken), f"{heading} › {plain(name).strip()}", words("\n".join([name, *lines]))]
                  for name, lines in folds]
    if original is not None:
        for mine, theirs in zip(found, original, strict=True):
            mine[0] = theirs[0]
    return found


def english(lesson):
    """The English sections, whose anchors the other edition uses."""
    return None if edition.LANG == "en" else sections((course.original(lesson) / "1-prose.md").read_text(encoding="utf-8"))


def lessons():
    for row in course.plan():
        prose = row["folder"] and row["folder"] / "1-prose.md"
        if not prose or not prose.exists():
            continue
        found = sections(prose.read_text(encoding="utf-8"), english(row["folder"]))
        if found:
            found[0][2] = f'{words(row["topic"])} {found[0][2]}'
        yield [row["n"], row["title"], f'{row["folder"].name}/3-page/3-page.html', found]


def write():
    out = course.ROOT / "site" / chrome.search_index()
    data = json.dumps(list(lessons()), ensure_ascii=False, separators=(",", ":"))
    with tempfile.NamedTemporaryFile("w", dir=out.parent, delete=False, encoding="utf-8") as f:
        f.write(f"window.SEARCH_INDEX={data};\n")
    os.chmod(f.name, 0o644)
    os.replace(f.name, out)
    return out


if __name__ == "__main__":
    print(write())
