import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ONE = {"unlock": "act1", "button": "Show this part (opens after the lab’s questions)",
       "opened": "You’ve called all three shots, so this part is open to read."}
TWO = {"unlock": "act2", "button": "Show the working (opens after the lab)",
       "opened": "You’ve fixed the line, so this part is open to read."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "up-then-down-again", "from": "Here’s what the lab shows", "through": "puts it down somewhere else",
         "note": "This part sums up what the lab shows. Call your three shots in the lab above first.", **ONE},
        {"section": "why-you-can-t-fix-it-afterwards", "from": 'id="figure-filter-first"', "through": "room the filter needs to fall",
         "note": "The figure and the numbers for the cutoff are what you’ll find in the lab. Fix the line there first.", **TWO},
    ],
)
sys.exit(0 if ok else 1)
