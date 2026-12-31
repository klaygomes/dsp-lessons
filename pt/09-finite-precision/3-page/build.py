import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "one-notch-on-the-chip-no-harm-done", "from": "(A resposta, em palavras", "through": "(A resposta, em palavras", "unlock": "act1", "auto": True,
         "note": "A resposta da pergunta do laboratório está escrita aqui. Este trecho abre depois que você responder."},
    ],
)
sys.exit(0 if ok else 1)
