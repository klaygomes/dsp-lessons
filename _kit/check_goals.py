"""Check that every lesson in goals.yml still has the sections that deliver its goals."""
import re
import sys

import course


def read_goals(path):
    chapters, name = {}, None
    for line in path.read_text().splitlines():
        if match := re.match(r"^([\w-]+):$", line):
            name = match[1]
            chapters[name] = {"subject": "", "goals": []}
        elif match := re.match(r'^  subject: "(.+)"$', line):
            chapters[name]["subject"] = match[1]
        elif match := re.match(r'^    - goal: "(.+)"$', line):
            chapters[name]["goals"].append([match[1], ""])
        elif match := re.match(r'^      where: "(.+)"$', line):
            chapters[name]["goals"][-1][1] = match[1]
        elif line.strip() and line != "  goals:":
            sys.exit(f"{path.name}: cannot read this line: {line}")
    return chapters


def main():
    goals, problems = read_goals(course.ROOT / "goals.yml"), []
    for lesson, entry in goals.items():
        prose = (course.ROOT / lesson / "1-prose.md").read_text(encoding="utf-8")
        found = set(re.findall(r"^## (.+)$", re.sub(r"^```.*?^```", "", prose, flags=re.S | re.M), re.M))
        if not entry["subject"] or not entry["goals"]:
            problems.append(f"{lesson}: needs a subject and at least one goal")
        problems += [f"{lesson}: no section “{where}” for the goal “{goal}”" for goal, where in entry["goals"] if where not in found]
    print("\n".join(problems) or f"Goals delivered in {len(goals)} of {len(course.plan())} lessons. The others have none yet.")
    sys.exit(bool(problems))


if __name__ == "__main__":
    main()
