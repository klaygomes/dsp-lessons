"""The course plan, its parts, and the terms, read from series.md and terms.yml."""
import json
import os
import re
import subprocess
from pathlib import Path

import words
from words import say

ROOT = Path(__file__).resolve().parent.parent
HOME = ROOT / "pt" if words.LANG == "pt" else ROOT
NAME = say("The Phone Line")

PARTS = [
    ("What a line does to a voice", ["1", "2", "3"]),
    ("Eight thousand times a second", ["4", "5"]),
    ("Filters, and what they cost you", ["6", "7", "8", "9"]),
    ("Designing one yourself", ["10", "11"]),
    ("Which tones are in there?", ["12", "13", "14"]),
    ("Ghosts and echoes", ["15", "16"]),
]


def released(number):
    """In the Brazilian edition, a lesson shows up once its row in pt/series.md says that it's ready."""
    if words.LANG == "en" or os.environ.get("COURSE_DRAFT"):
        return True
    return bool(re.search(rf"^\| {int(number)} \|.*\| pronta \|$", (HOME / "series.md").read_text(encoding="utf-8"), re.M))


def released_in_portuguese(page):
    """Whether the Brazilian edition already has this page of the site."""
    number = re.match(r"(\d+)-", page)
    rows = (ROOT / "pt" / "series.md").read_text(encoding="utf-8")
    return not number or bool(re.search(rf"^\| {int(number.group(1))} \|.*\| pronta \|$", rows, re.M))


def folder(number):
    if not released(number):
        return None
    return next(iter(sorted(f for f in HOME.glob(f"{int(number):02d}-*/") if (f / "1-prose.md").exists())), None)


def plan():
    rows = []
    for line in (HOME / "series.md").read_text(encoding="utf-8").splitlines():
        m = re.match(r"\| (\d+) \| ([^|]+) \| ([^|]+) \|", line)
        if not m:
            continue
        topic = m.group(2).strip()
        chapter = re.search(r"\s*\(ch\. (\d+)\)$", topic)
        topic = topic[: chapter.start()] if chapter else topic
        lead = m.group(3).strip()
        rows.append({
            "n": m.group(1),
            "title": headline(folder(m.group(1))) or topic,
            "topic": topic,
            "chapter": chapter.group(1) if chapter else None,
            "lead": sentence(lead),
            "folder": folder(m.group(1)),
            "status": line.rstrip(" |").rsplit("|", 1)[-1],
        })
    return rows


def headline(lesson):
    """The lesson's own title, the first line of its text."""
    prose = lesson / "1-prose.md" if lesson else None
    first = prose.read_text(encoding="utf-8").split("\n", 1)[0] if prose and prose.exists() else ""
    return first[2:].strip() if first.startswith("# ") else ""


def sentence(text):
    text = text[0].upper() + text[1:]
    return text if text[-1] in ".?!" else text + "."


def tracked():
    out = subprocess.run(["git", "ls-files", "*/final.mp4"], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    return set(out.splitlines())


def film(row):
    if words.LANG != "en":
        return None
    path = f'{row["folder"].name}/4-video/final.mp4' if row["folder"] else None
    return path if path and "video ready" in row["status"] and path in tracked() else None


def parts():
    rows = {row["n"]: row for row in plan()}
    listed = {n for _, numbers in PARTS for n in numbers}
    groups = [(name, [rows[n] for n in numbers if n in rows]) for name, numbers in PARTS]
    rest = [row for n, row in rows.items() if n not in listed]
    if rest:
        groups.append(("More", rest))
    return [(say(name), group) for name, group in groups if group]


def number_of(lesson_folder):
    m = re.match(r"(\d+)([ab]?)-", Path(lesson_folder).name)
    return f"{int(m.group(1))}{m.group(2)}" if m else None


def scalar(text):
    text = text.strip()
    if text.startswith("["):
        return [scalar(item) for item in re.findall(r'"(?:[^"\\]|\\.)*"|[^,\[\]]+', text[1:-1]) if item.strip()]
    if text.startswith('"'):
        return json.loads(text)
    return text


def original(lesson):
    """The English lesson that this one retells, or itself."""
    return ROOT / lesson.name


def pieces(name):
    """The course's file and, in the Brazilian edition, the same file of each released lesson."""
    own = [folder(n) for _, numbers in PARTS for n in numbers] if words.LANG != "en" else []
    return [path for home in (HOME, *own) if home and (path := home / name).exists()]


def terms(path=None):
    found = {}
    for file in [path] if path else pieces("terms.yml"):
        for name, entry in read_terms(file).items():
            if name in found:
                raise SystemExit(f"{file}: {name} is in another lesson already")
            found[name] = entry
    return found


def read_terms(path):
    found, name = {}, None
    for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        if not line.startswith(" "):
            name = scalar(line.rstrip().rstrip(":"))
            if name in found:
                raise SystemExit(f"{path.name}:{number}: {name} is there twice")
            found[name] = {}
        else:
            key, sep, value = line.strip().partition(":")
            if not sep or name is None:
                raise SystemExit(f"{path.name}:{number}: expected 'key: value'")
            found[name][key] = scalar(value)
    for name, entry in found.items():
        if not {"kind", "tip", "lesson"} <= set(entry):
            raise SystemExit(f"{path.name}: {name} needs kind, lesson and tip")
    return found
