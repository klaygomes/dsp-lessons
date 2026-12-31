import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "how-long-does-it-ring", "from": 'th scope="col">samples', "through": 'id="figure-pole-gaps"', "unlock": "act1", "auto": True,
         "note": "The table and figure here would answer the lab’s two questions for you. They open once you’ve answered both, just above."},
        {"section": "two-requests-from-the-support-lead", "from": "You show the lead the curve", "through": "whine still at 0%", "unlock": "act2a", "auto": True,
         "note": "What the lead says next opens once you’ve decided, in the lab above, what to take to her."},
        {"section": "two-requests-from-the-support-lead", "from": 'id="figure-radius-strip"', "through": "keeps 93%", "unlock": "act2", "auto": True,
         "note": "Which radii work, and which one you ship, appears here once you’ve fixed the line in the lab."},
    ],
)
sys.exit(0 if ok else 1)
