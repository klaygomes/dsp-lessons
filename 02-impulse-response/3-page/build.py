import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

GUESS = {"unlock": "slip", "button": "Show the working (opens after your guess)",
         "opened": "You’ve made your guess, so this part is open to read."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "a-word-is-only-a-row-of-clicks", "from": "All you know is what the box does with a click", "through": "a word you never sent",
         "unlock": "hi", "auto": True, "note": "Make your call above, and the copies show up here."},
        {"section": "not-only-for-echoes", "from": "Here’s what happens. The booster gives 0.4", "through": 'id="figure-booster-fails"',
         "unlock": "booster", "auto": True, "note": "Place your bet above, and you’ll see what the booster really does."},
        {"section": "how-exact-must-your-guess-be", "from": "A steady tone can fool you completely", "through": "it’s about 200%",
         "note": "This part gives away the guess above. It opens once you’ve made it.", **GUESS},
        {"section": "how-exact-must-your-guess-be", "from": "And a real voice?", "through": "And a real voice?", "unlock": "act2",
         "note": "This answers the lab’s prediction about a real voice. It opens once you’ve fixed the line."},
    ],
)
sys.exit(0 if ok else 1)
