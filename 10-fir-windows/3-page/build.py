import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "cutting-it-short", "from": "The very first pair shoots", "through": 'id="figure-truncation"', "unlock": "predict-zero", "auto": True,
         "note": "Make your prediction above, and you’ll see the running total here, pair by pair."},
        {"section": "a-window-with-soft-edges", "from": "Now compare the two", "through": "instead of 109%", "unlock": "act2",
         "button": "Show plain cut against Hamming (after your lab)",
         "note": "The two windows at a length that passes. It opens once you’ve fixed your own line, in the lab further down."},
        {"section": "build-a-filter-with-no-ghost", "from": "what done looks like", "through": 'id="figure-done"', "unlock": "act2",
         "button": "Show what done looks like",
         "note": "A picture of a filter that passes. It opens once you’ve fixed your own line."},
    ],
)
sys.exit(0 if ok else 1)
