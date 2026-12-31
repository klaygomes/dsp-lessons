import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "give-back-one-half-throw-out-the-other", "from": "Olhe com atenção os filtros longos", "through": "Fique de olho nessa ondulação", "unlock": "act2",
         "note": "O próximo parágrafo lê na figura o que os filtros longos fazem, com os números, e são eles que decidem o conserto no laboratório. Este trecho abre depois que você consertar a ponte no laboratório logo abaixo."},
        {"section": "why-the-place-matters", "from": "Aqui está o seu filtro de 31 pesos", "through": "</details>", "unlock": "act2",
         "note": "Estes são os números do filtro que resolve o problema. Eles abrem depois que você consertar a ponte no laboratório acima."},
    ],
)
sys.exit(0 if ok else 1)
