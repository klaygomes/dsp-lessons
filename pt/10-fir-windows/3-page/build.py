import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "cutting-it-short", "from": "Logo o primeiro par já passa", "through": 'id="figure-truncation"', "unlock": "predict-zero", "auto": True,
         "note": "Dê o seu palpite lá em cima, e o total acumulado aparece aqui, par por par."},
        {"section": "a-window-with-soft-edges", "from": "Agora compare as duas com", "through": "em vez de 109%", "unlock": "act2",
         "button": "Mostrar truncamento simples contra Hamming (depois do laboratório)",
         "note": "As duas janelas num comprimento que passa. Este trecho abre quando você consertar a sua linha, no laboratório mais abaixo."},
        {"section": "build-a-filter-with-no-ghost", "from": "o serviço pronto", "through": 'id="figure-done"', "unlock": "act2",
         "button": "Mostrar como fica pronto",
         "note": "O desenho de um filtro que passa no teste. Este trecho abre quando você consertar a sua linha."},
    ],
)
sys.exit(0 if ok else 1)
