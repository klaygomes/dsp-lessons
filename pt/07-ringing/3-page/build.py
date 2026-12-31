import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "how-long-does-it-ring", "from": 'th scope="col">amostras', "through": 'id="figure-pole-gaps"', "unlock": "act1", "auto": True,
         "note": "A tabela e a figura daqui entregariam as respostas das duas perguntas do laboratório. Elas abrem depois que você responder às duas, logo acima."},
        {"section": "two-requests-from-the-support-lead", "from": "Você mostra a curva para a chefe", "through": "apito ainda em 0%", "unlock": "act2a", "auto": True,
         "note": "O que a chefe diz depois abre quando você decidir, no laboratório acima, o que levar para ela."},
        {"section": "two-requests-from-the-support-lead", "from": 'id="figure-radius-strip"', "through": "fica com 93%", "unlock": "act2", "auto": True,
         "note": "Que raios funcionam, e qual vai para a linha, aparece aqui depois que você consertar a linha no laboratório."},
    ],
)
sys.exit(0 if ok else 1)
