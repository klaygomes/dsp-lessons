import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "_kit"))
import page

ONE = {"unlock": "act1", "button": "Mostrar esta parte (abre depois da pergunta do laboratório)",
       "opened": "Você respondeu à pergunta do laboratório, então esta parte está liberada."}
ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "every-tone-one-at-a-time", "from": "Esta é a resposta em frequência da rota leste", "through": "quanto mais agudo o tom, mais ele perde",
         "note": "O que vem agora responde à pergunta do laboratório das duas rodas, logo acima. Responda lá, ou aperte “Mostre a resposta”.", **ONE},
        {"section": "give-back-what-the-wall-took", "from": 'id="figure-cascade"', "through": "</table>",
         "note": "Aqui vêm a curva e os números da rota leste, até os tons mais agudos. Eles entregariam a resposta do laboratório das duas rodas, então responda àquela pergunta primeiro.", **ONE},
        {"section": "you-had-the-answer-all-along", "from": 'A seta grande está lá em todos os tons', "through": 'id="figure-arrows"',
         "note": "As setas vão entregar a resposta do laboratório das duas rodas. Este trecho abre quando você responder à pergunta.", **ONE},
    ],
)
sys.exit(0 if ok else 1)
