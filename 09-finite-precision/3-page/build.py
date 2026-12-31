import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "one-notch-on-the-chip-no-harm-done", "from": "(The answer, in words", "through": "(The answer, in words", "unlock": "act1", "auto": True,
         "note": "The answer to the lab’s question is written here. It opens once you’ve answered it."},
    ],
)
sys.exit(0 if ok else 1)
