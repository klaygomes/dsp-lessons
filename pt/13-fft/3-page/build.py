import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "205-won-t-halve", "from": 'id="figure-budget"', "through": "cerca de um oitavo do que o chip consegue fazer", "unlock": "act2",
         "note": "De quantas divisões o seu chip precisa é a pergunta do próximo laboratório. O gráfico e a resposta abrem quando o seu detector der conta."},
    ],
)
sys.exit(0 if ok else 1)
