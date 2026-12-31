import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "meet-the-booster", "from": "Let’s send both of them through", "through": "only when somebody’s loud", "unlock": "predict-clean", "auto": True,
         "note": "Place your bet above, and you’ll see both callers here, sample by sample."},
        {"section": "is-that-still-the-same-tone", "from": "Look at the boss’s last row again", "through": "so the quiet caller never gets one", "unlock": "predict-clean", "auto": True,
         "note": "This part gives your bet away, so it opens together with the one above."},
        {"section": "turn-it-down", "from": "So how much is right?", "through": 'id="figure-fix"', "unlock": "own-line",
         "note": "Here we work out the setting for your own line. Try to find it yourself first, in the lab below. Then this opens."},
        {"section": "turn-it-down", "from": "You’ll notice that it isn’t free", "through": "A buzz can’t be taken out", "unlock": "own-line", "auto": True,
         "note": "There’s one more thing to say about your fix. It opens when your line is clean."},
    ],
)
sys.exit(0 if ok else 1)
