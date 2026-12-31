import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "meet-the-booster", "from": "Vamos mandar os dois pelo amplificador", "through": "só quando alguém fala alto", "unlock": "predict-clean", "auto": True,
         "note": "Faça a sua aposta lá em cima, e os dois aparecem aqui, amostra por amostra."},
        {"section": "is-it-still-the-same-tone", "from": "Olhe de novo para a última linha da tabela do chefe", "through": "por isso nunca ganha esse tom de brinde", "unlock": "predict-clean", "auto": True,
         "note": "Este trecho conta o resultado da sua aposta, então abre junto com o de cima."},
        {"section": "turn-it-down", "from": "Então, quanto é o certo?", "through": 'id="figure-fix"', "unlock": "own-line",
         "note": "Aqui a gente faz a conta do ajuste para a sua linha. Primeiro tente achar por conta própria, no laboratório logo abaixo. Depois este trecho abre."},
        {"section": "turn-it-down", "from": "Você vai notar que isso não sai de graça", "through": "mas um zumbido não dá para tirar", "unlock": "own-line", "auto": True,
         "note": "Falta dizer uma coisa sobre o seu conserto. Este trecho abre quando a sua linha estiver limpa."},
    ],
)
sys.exit(0 if ok else 1)
