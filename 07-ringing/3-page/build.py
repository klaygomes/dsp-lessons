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
        {"section": "two-requests-from-the-support-lead", "from": 'id="figure-radius-strip"', "through": 'id="figure-radius-strip"', "unlock": "act2",
         "note": "This figure gives away the lab’s answer. It opens once you’ve fixed the line in the lab."},
        {"section": "two-requests-from-the-support-lead", "from": "Any radius from 0.816", "through": "keeps 93%", "unlock": "act2",
         "note": "One more paragraph about the fix opens here once you’ve solved the lab."},
        {"section": "next-on-the-line", "from": "The tink is still there", "through": "The tink is still there", "unlock": "act2",
         "note": "The first lines of the next story tell how the fix turns out. They open once you’ve fixed the line in the lab."},
    ],
)
sys.exit(0 if ok else 1)
