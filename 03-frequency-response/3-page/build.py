import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ONE = {"unlock": "act1", "button": "Show this part (opens after the lab’s question)",
       "opened": "You’ve answered the lab’s question, so this part is open to read."}
ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "every-tone-one-at-a-time", "from": "Here’s the east route’s, at a few tones", "through": "The higher the tone, the more it loses",
         "note": "What comes next answers the question in the lab with two wheels, just above. Answer it there, or press “Show me the answer”.", **ONE},
        {"section": "give-back-what-the-wall-took", "from": 'id="figure-cascade"', "through": "</table>",
         "note": "The east route’s curve and numbers, up to the top tones. They’d give away the question in the lab with two wheels, so answer that one first.", **ONE},
        {"section": "you-had-the-answer-all-along", "from": 'The big arrow is there at every tone', "through": 'id="figure-arrows"',
         "note": "The arrows are about to give away the question in the lab with two wheels. This opens once you’ve answered it.", **ONE},
    ],
)
sys.exit(0 if ok else 1)
