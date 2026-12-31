import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "what-the-table-left-out", "from": "A tabela não mostrava isso", "through": "um atraso próprio", "unlock": "act1", "auto": True,
         "note": "O que o laboratório mostra é explicado aqui, depois que você responder à primeira pergunta dele."},
        {"section": "group-delay-how-steeply-the-phase-climbs", "from": '<th scope="col">1.650 Hz</th>', "through": "por isso que a página nunca passou", "unlock": "act1", "auto": True,
         "note": "Os atrasos de grupo do seu notch na faixa do fax aparecem aqui depois que você responder à primeira pergunta do laboratório, mais acima."},
    ],
)
sys.exit(0 if ok else 1)
