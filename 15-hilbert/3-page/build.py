import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "what-a-short-filter-can-t-do", "from": "The newspaper is sure", "through": "What your ear does catch", "unlock": "a2-predict", "auto": True,
         "note": "This part answers the question in the lab above. Answer it there, and this opens."},
    ],
)
sys.exit(0 if ok else 1)
