import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "205-won-t-halve", "from": 'id="figure-budget"', "through": "about an eighth of what the chip can do", "unlock": "act2",
         "note": "How many splits your chip needs is the question in the next lab. The chart and the answer open once your detector keeps up."},
    ],
)
sys.exit(0 if ok else 1)
