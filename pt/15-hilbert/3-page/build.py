import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "what-a-short-filter-can-t-do", "from": "O jornal com certeza vai perguntar", "through": "O que o ouvido percebe mesmo", "unlock": "a2-predict", "auto": True,
         "note": "Este trecho responde à pergunta do laboratório logo acima. Responda lá, e ele abre."},
    ],
)
sys.exit(0 if ok else 1)
