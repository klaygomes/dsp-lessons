import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "what-the-table-left-out", "from": "The table didn’t see that coming", "through": "on its own timetable", "unlock": "act1", "auto": True,
         "note": "What the lab shows gets talked over here, once you’ve answered its first question."},
        {"section": "group-delay-how-steeply-the-phase-climbs", "from": '<th scope="col">1,650 Hz</th>', "through": "seventeen slips were trying to say", "unlock": "act1", "auto": True,
         "note": "Your notch’s group delays, across the fax’s band, open here once you’ve answered the lab’s first question, further up."},
    ],
)
sys.exit(0 if ok else 1)
