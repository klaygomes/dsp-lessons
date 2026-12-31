import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ONE = {"unlock": "act1", "button": "Show this part (opens after the lab’s question)",
       "opened": "You’ve answered the lab’s question, so this part is open to read."}
TWO = {"unlock": "act2", "button": "Show the working (opens after the lab)",
       "opened": "You’ve fixed the west route, so this part is open to read."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "every-tone-one-at-a-time", "from": "Here’s the east route’s, at a few tones", "through": "The gain is the problem",
         "note": "This part answers the lab’s question. Answer it above, or ask the lab to show you.", **ONE},
        {"section": "give-back-what-the-wall-took", "from": "You’ve just undone a wall", "through": "trading crisp consonants for crisp noise",
         "note": "How to work out a boost, and what it costs. Find it with your own hands first, in the lab above.", **TWO},
        {"section": "you-had-the-answer-all-along", "from": "For the east route you hardly even need", "through": 'id="figure-arrows"',
         "note": "A shortcut for this route. It also answers the first lab’s question, so it opens once you’ve answered it.", **ONE},
        {"section": "recap", "from": "<ul>", "through": "</ul>",
         "note": "The recap names the fix for the west route. It opens once you’ve fixed it in the lab.", **TWO},
    ],
)
sys.exit(0 if ok else 1)
