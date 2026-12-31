import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "_kit"))
import page

ONE = {"unlock": "act1", "button": "Mostrar este trecho (abre depois das perguntas do laboratório)",
       "opened": "Você deu os três palpites, então este trecho já está aberto."}
TWO = {"unlock": "act2", "button": "Mostrar as contas (abre depois do laboratório)",
       "opened": "Você consertou a linha, então este trecho já está aberto."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "up-then-down-again", "from": "É isto que o laboratório mostra", "through": "coloca em outro lugar",
         "note": "Este trecho resume o que o laboratório mostra. Primeiro dê os seus três palpites no laboratório acima.", **ONE},
        {"section": "why-you-can-t-fix-it-afterwards", "from": 'id="figure-filter-first"', "through": "Um filtro mais íngreme deixa vazar menos",
         "note": "A figura e os números da frequência de corte são o que você vai achar no laboratório. Primeiro conserte a linha lá.", **TWO},
    ],
)
sys.exit(0 if ok else 1)
