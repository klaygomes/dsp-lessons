import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "_kit"))
import page

GUESS = {"unlock": "slip", "button": "Mostrar as contas (abre depois do seu palpite)",
         "opened": "Você já deu o seu palpite, então este trecho está aberto."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "how-exact-must-your-guess-be", "from": "Um tom constante consegue enganar você direitinho", "through": "ela fica em cerca de 200%",
         "note": "Este trecho entrega a resposta do palpite lá em cima. Ele abre depois que você apostar.", **GUESS},
    ],
)
sys.exit(0 if ok else 1)
