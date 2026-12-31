import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "cutting-it-short", "from": 'th scope="col">coefficients kept', "through": 'id="figure-truncation"', "unlock": "predict-zero", "auto": True,
         "note": "Make your prediction above, and you’ll see the running total here, pair by pair."},
        {"section": "a-window-with-soft-edges", "from": "For a fair fight", "through": "also in the margin", "unlock": "act2",
         "note": "Opens after you fix your own line."},
        {"section": "build-a-filter-with-no-ghost", "from": "what done looks like", "through": 'id="figure-done"', "unlock": "act2",
         "note": "Opens after you fix your own line."},
    ],
)
sys.exit(0 if ok else 1)
