import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "group-delay-how-steeply-the-phase-climbs", "from": '<th scope="col">1,650 Hz</th>', "through": '<th scope="col">1,650 Hz</th>', "unlock": "act1", "auto": True,
         "note": "This table answers the first question in the lab. It opens once you’ve answered it, further up."},
    ],
)
sys.exit(0 if ok else 1)
