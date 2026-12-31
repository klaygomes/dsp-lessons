import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

GUESS = {"unlock": "slip", "button": "Show the working (opens after your guess)",
         "opened": "You’ve made your guess, so this part is open to read."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "how-exact-must-your-guess-be", "from": "A steady tone can fool you completely", "through": "it’s about 200%",
         "note": "This part gives away the guess above. It opens once you’ve made it.", **GUESS},
    ],
)
sys.exit(0 if ok else 1)
