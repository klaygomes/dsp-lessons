import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "give-back-one-half-throw-out-the-other", "from": "Look closely at the long ones", "through": "Keep an eye on that ripple", "unlock": "act2",
         "note": "The next paragraph reads the long filters off the figure, numbers included, and they decide the lab’s fix. It opens once you have fixed the bridge in the lab below."},
        {"section": "why-the-place-matters", "from": "Here’s your bridge as it should be", "through": "</details>", "unlock": "act2",
         "note": "This part says where each filter goes, and why. It opens once you have fixed the bridge in the lab above."},
    ],
)
sys.exit(0 if ok else 1)
