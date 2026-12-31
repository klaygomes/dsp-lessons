# A central que saiu do lugar

## A frequência de corte que mudou de lugar

A velha central analógica do porão vai ser desligada, e o seu chefe quer uma coisa antes disso: que a nova linha digital soe exatamente como ela, porque é com esse som que os clientes estão acostumados. Parece serviço para uma tarde só. O filtro que a central aplica em cada linha telefônica é um passa-baixas, o manual continua numa gaveta, com a frequência de corte anotada (3.400 Hz), e existe uma receita de livro que transforma um filtro desses num filtro digital.

Um colega tem um script que segue a receita. Então você passa ao script a frequência de corte do manual, instala o que o script devolve e pede à pessoa que faz as medições na central para conferir o seu trabalho. A central vai continuar ligada por mais alguns dias, por isso essa pessoa consegue tocar os mesmos tons no filtro antigo e no seu. Os tons graves saem quase iguais nos dois. Só que, quanto mais agudo o tom, mais a sua cópia fica para trás, e, quando essa pessoa procura a frequência de corte da cópia, o que aparece não é 3.400 Hz. São 2.363.

Você digitou os números do manual, e o script fez exatamente o que a receita manda. Mesmo assim, as vozes na linha nova soam abafadas, como se alguém tivesse raspado a parte de cima de cada uma. Onde foram parar mil hertz? As medidas tiradas na central, desenhadas como duas curvas, dão a primeira pista: a sua cópia não é a curva da central empurrada para o lado, porque as duas andam juntas lá embaixo e se separam mais para cima.

[[diagram:overlay-bug]]

## Um filtro sem amostras

Todos os filtros que você montou até agora trabalham com uma lista de amostras. A central, por outro lado, nunca tirou uma única amostra na vida. Uma ligação passa por ela como uma tensão num fio, mudando suavemente de um instante para o outro, e o filtro dela é um circuito de capacitores e bobinas por onde essa tensão passa. Um filtro assim, que trabalha direto na tensão lisa, sem amostra nenhuma, é um **filtro analógico**.

A gente vai escrever as frequências dele com F maiúsculo, e deixar o f minúsculo para os tons digitais da sua linha.

[[diagram:analog]]

Assim como a sua linha na lição 3, um filtro linear e invariante no tempo fica completamente descrito pelo que ele faz com cada frequência. A diferença é que aqui as frequências não têm fim. Sem amostras não existe roda nem “por amostra”, então também não existe o limite de Nyquist, os 4.000 Hz. O filtro da central tem um ganho em 10.000 Hz, e outro em um milhão.

O manual ainda entrega esse ganho em forma de fórmula:

\[ \text{ganho}(F) = \frac{1}{\sqrt{1 + (F / 3400)^4}} \]

Em palavras: divida a frequência por 3.400, eleve à quarta potência, some 1, tire a raiz quadrada e vire o resultado de cabeça para baixo. Em 0 Hz dá 1, então tudo passa. Em 3.400 Hz, o que está dentro da raiz vale 2, e 1 ÷ √2 deixa passar 70,7%. É isso que este manual chama de **frequência de corte**, e a gente vai arredondar para 71%. (A lição 10 media as frequências de corte onde passa a metade, o que combinava com os filtros dela. Nos decibéis daquela lição, 71% são −3 dB.)

O filtro analógico de onde você parte, aquele cuja resposta você quer copiar para um filtro digital, é o **protótipo analógico**. O seu é o da central.

[[diagram:prototype]]

O manual chama esse filtro de *[Butterworth](https://en.wikipedia.org/wiki/Butterworth_filter) de segunda ordem*. Os engenheiros já projetavam filtros analógicos muito antes de alguém tirar amostras de um som, e eles deixaram um catálogo de bons filtros, por isso tanta gente copia de lá. Butterworth é a família que fica o mais plana possível perto de 0 Hz. “Segunda ordem” conta as peças do circuito que guardam energia, aqui duas, e a frequência aparece na fórmula elevada ao dobro da ordem.

::: fold O ganho da central, frequência por frequência
| F em Hz | quanto passa |
|---|---|
| 0 | 100,0% |
| 1.000 | 99,6% |
| 2.000 | 94,5% |
| 3.000 | 78,9% |
| 3.400 | 70,7% |
| 5.000 | 42,0% |
| 10.000 | 11,5% |
:::

## Uma régua sem fim e meio círculo com fim

Agora dá para ver por que copiar é complicado. As frequências analógicas são como uma régua que começa em 0 e não acaba nunca. Já os seus tons digitais moram na metade de cima do círculo unitário da lição 6, com 0 Hz à direita, 2.000 Hz bem no alto e 4.000 Hz na ponta esquerda, e depois disso não há mais nada. Para copiar a central, alguém precisa decidir onde cada marca da régua vai parar nesse meio círculo.

Você já conhece um jeito que dá errado aqui. Daria para gravar o eco que a central devolve a um estalo, tirar amostras desse eco no ritmo da sua linha e usar essas amostras como filtro. O problema é que tirar amostras é justamente o que dobra as frequências. A régua se enrola no meio círculo, volta após volta, e aquilo que a central faz em 5.000 Hz cai em cima do que ela faz em 3.000 Hz. É o aliasing da lição 4, e como a central ainda deixa passar 42% em 5.000 Hz, sobra bastante coisa para se misturar.

O outro jeito é curvar a régua sobre o meio círculo uma vez só. Perto de 0 Hz você encosta a régua quase sem apertar, de modo que os 500 Hz da régua caem muito perto dos 500 Hz do círculo. Mais adiante você vai apertando cada vez mais, até que todo o resto sem fim tenha se encaixado antes da ponta esquerda. Como nada dá a volta, nada pode virar alias.

[[diagram:wrap-vs-squeeze]]

Esse segundo jeito é o que a receita do seu livro faz. Ela se chama **transformação bilinear**: uma substituição que transforma a fórmula de um filtro analógico na fórmula de um filtro digital, e espreme todas as frequências analógicas, de 0 ao infinito, nos tons digitais de 0 a 4.000 Hz.

## O que a receita faz com um tom

Vamos conferir isso num tom só, o que exige apenas um pouco de conta. Pegue 2.000 Hz, onde a medição deu 94,5% na central e só 87,2% na sua cópia.

A receita não parte da fórmula de ganho do manual. Ela parte do mesmo filtro escrito do jeito que os projetistas de circuitos escrevem, com uma letra s. Então, antes de tudo, o que é s? Um circuito se importa com a rapidez com que a tensão muda. Imagine a tensão de um tom analógico como uma seta girando, F voltas por segundo. A ponta dela percorre um círculo, então anda em ângulo reto com a seta, um quarto de volta à frente, e em um segundo percorre 2πF vezes o comprimento da seta. Para um tom, então, calcular com que rapidez ele muda é o mesmo que multiplicá-lo por j × 2πF (j é o quarto de volta da lição 6), e s é só o nome curto desse j × 2πF. Um tom analógico de F hertz tem s = j × 2πF.

A receita diz o seguinte: onde a fórmula analógica tiver um s, escreva no lugar uma fração em z. O z você conhece da lição 6. Para perguntar a um filtro digital sobre um tom, você põe z no ponto desse tom no círculo, e o ponto de 2.000 Hz fica bem no alto, então z = j.

::: formula
\[ s = \part{twice}{16{.}000} \times \frac{\part{top}{1 - z^{-1}}}{\part{bottom}{1 + z^{-1}}} \]

```python
import math

z = 1j  # 2.000 Hz, bem no alto
top = <<top|1 - 1 / z>>
bottom = <<bottom|1 + 1 / z>>
s = <<twice|16000>> * top / bottom
print(s, round(s.imag / (2 * math.pi)))
```

```text
16000j 2546
```

- top: Pegue z⁻¹, o ponto de uma amostra atrás, e subtraia de 1.
  Here: z é j, então z⁻¹ é um quarto de volta para o outro lado, −j, e 1 − (−j) dá 1 + j.
- bottom: Agora, em vez de subtrair, some z⁻¹ a 1.
  Here: 1 + (−j) é 1 − j.
- twice: Divida o de cima pelo de baixo e multiplique pelo dobro da taxa de amostragem, 2 × 8.000.
  Here: o de cima ÷ o de baixo é exatamente j, porque j × (1 − j) devolve 1 + j. Então s = 16.000j.
- all: Neste tom, a receita entrega à fórmula analógica j vezes um número comum, que é exatamente a cara de um tom analógico.
:::

Que tom analógico é esse, então? A gente precisa que j × 2πF seja igual a 16.000j, o que dá F = 16.000 ÷ 2π, ou 2.546 Hz. Quando alguém pergunta ao filtro digital sobre 2.000 Hz, ele calcula o que a central faz em *2.546 Hz* e responde com isso. Ponha 2.546 na fórmula de ganho do manual e o resultado é 87,2%, o número da sua cópia. Com isso, uma das medidas está explicada.

::: pencil
Faça o mesmo nas duas pontas do meio círculo. 0 Hz é z = 1, e 4.000 Hz é z = −1. Que frequência analógica a sua cópia vai consultar em cada um?

:::: answer Confira
Em z = 1, o de cima é 1 − 1 = 0, então s = 0: 0 Hz copia 0 Hz, e tudo passa, como devia. Em z = −1, o de baixo é 0, e por zero não dá para dividir. Mas, conforme z vai chegando perto de −1, s cresce sem limite. Então 4.000 Hz copia a ponta mais distante da régua, a do infinito, onde o ganho da central já sumiu. A sua cópia deixa passar 0% em 4.000 Hz, enquanto a central ainda deixa passar 58,6% ali.
::::
:::

## Agora, todos os outros tons

Com três pontos na mão, o padrão começa a aparecer: cada tom digital copia uma frequência analógica que, tirando o 0 Hz, é mais alta que ele. 3.000 Hz é um teste melhor, porque o ponto dele não é um dos fáceis. O ângulo por amostra, como na lição 3, é 360° × 3.000 ÷ 8.000 = 135°. Então z está em 135°, e z⁻¹, uma amostra atrás, está em −135°.

A parte de cima da fração, 1 − z⁻¹, e a de baixo, 1 + z⁻¹, apontam para ângulos esquisitos. Por isso, primeiro gire as duas 67,5° para a frente, que é a metade dos 135°. O resultado de cima ÷ baixo não muda, porque as duas giraram igual. Agora o 1 está em 67,5°, e z⁻¹ saiu de −135° para −67,5°, que é o espelho dele.

- A parte de cima virou a seta direta menos a seta espelhada. O resultado fica em pé, com comprimento 2 sen 67,5° = 1,8478.
- A parte de baixo é a seta direta mais a seta espelhada. O resultado fica deitado, com comprimento 2 cos 67,5° = 0,7654.

Então cima ÷ baixo é j × 1,8478 ÷ 0,7654, que dá j × 2,4142, e s = j × 38.627. Divida por 2π e você descobre que a sua cópia, em 3.000 Hz, está consultando 6.148 Hz. A fórmula do manual dá 29,2% ali, exatamente o valor medido na sua cópia (está embaixo da primeira figura).

Esse 2,4142 tem nome. Ponha um ponto na roda em 67,5° e divida o quanto ele subiu pelo quanto ele andou para o lado, seno sobre cosseno, e o resultado é a **tan** (tangente) de 67,5°. Nada nessas contas era especial para 135°. Em qualquer tom f, z é \(e^{j\omega}\), em que \(\omega = 2\pi f / 8000\) é o ângulo por amostra, e cima ÷ baixo dá j × tan(ω/2).

::: fold Os três passos por trás da tan
[[diagram:arrows]]

*Prova.*

::: steps
Multiplique a parte de cima e a de baixo da fração por \(e^{j\omega/2}\).
Why: o mesmo fator em cima e embaixo não muda nada, e ele centraliza as duas em 0°.

\[ \frac{1 - e^{-j\omega}}{1 + e^{-j\omega}} = \frac{e^{j\omega/2} - e^{-j\omega/2}}{e^{j\omega/2} + e^{-j\omega/2}} \]
Why: multiplicar setas soma os ângulos, então ω/2 menos ω é menos ω/2.

\[ = \frac{2j\operatorname{sen}(\omega/2)}{2\cos(\omega/2)} = j\tan(\omega/2) \]
Why: a seta direta menos a espelhada aponta direto para cima, e a direta mais a espelhada fica deitada (lição 6).
:::

\(\blacksquare\)
:::

A receita, então, diz que s = j × 16.000 tan(ω/2) em todos os tons do círculo. Iguale isso a j × 2πF, troque ω por 2πf / 8.000, e você tem a frequência analógica que a sua cópia consulta:

\[ F = \frac{8000}{\pi}\tan\!\left(\frac{\pi f}{8000}\right) \]

O número da frente, 8.000 ÷ π, vale 2.546,5. Foi o número que apareceu para 2.000 Hz, porque lá a tan, em 45°, é 1. A fórmula também mostra por que a receita usa o dobro da taxa de amostragem. Para um ângulo pequeno em radianos, tan x é quase x, então nos tons graves F é quase f. A constante foi escolhida para que, no começo da régua, cada tom copie a própria frequência.

::: pencil
Teste 1.000 Hz nessa fórmula. Que frequência analógica a sua cópia vai consultar, e quanto o manual diz que passa ali?

:::: answer Confira
π × 1.000 ÷ 8.000 dá 0,3927, que são 22,5°, e a tan disso é 0,4142. Então a cópia consulta 2.546,5 × 0,4142, ou 1.055 Hz. A fórmula do manual dá 99,5% ali, que é o valor medido na sua cópia em 1.000 Hz.
::::
:::

Muitas vezes você vai querer o caminho contrário: dada uma frequência na régua, onde ela vai parar no círculo? Resolva a mesma fórmula para f. Você vai precisar da arctan, que devolve o ângulo cuja tan você informa.

::: formula
\[ f = \part{scale}{\frac{8000}{\pi}} \, \part{angle}{\arctan\!\big(\part{ratio}{\pi F / 8000}\big)} \]

```python
import math

F = 3400
ratio = <<ratio|math.pi * F / 8000>>
angle = <<angle|math.atan(ratio)>>
f = <<scale|8000 / math.pi>> * angle
print(round(f))
```

```text
2363
```

- ratio: Reduza a frequência analógica a um número pequeno.
  Here: π × 3.400 ÷ 8.000 dá 1,3352.
- angle: Pergunte qual ângulo, em radianos, tem esse número como tan.
  Here: cerca de 0,928.
- scale: Transforme o ângulo de volta em hertz.
  Here: 2.546,5 × 0,928 dá 2.363.
- all: É onde a frequência analógica F cai entre os tons digitais. A frequência de corte da central cai em 2.363 Hz.
:::

Aí estão os seus mil hertz. Se você der à arctan um número pequeno, ela devolve quase o mesmo número, mas, se der números cada vez maiores, o ângulo vai chegando perto de um quarto de volta sem nunca alcançar. Do mesmo jeito, f vai chegando perto de 4.000 Hz:

| F analógica, Hz | cai em f, Hz |
|---|---|
| 500 | 494 |
| 1.000 | 953 |
| 2.000 | 1.695 |
| 3.400 | 2.363 |

Esse aperto desigual das frequências analógicas nos tons digitais, suave lá embaixo e cada vez mais forte perto de 4.000 Hz, é a **distorção da frequência** (em inglês, *warping*).

[[diagram:warping]]

::: fold Até onde a régua é espremida
[[diagram:arctan]]

| F analógica, Hz | cai em f, Hz |
|---|---|
| 0 | 0 |
| 3.000 | 2.208 |
| 5.000 | 2.800 |
| 10.000 | 3.365 |
| 20.000 | 3.678 |
| 100.000 | 3.935 |
| 1.000.000 | 3.994 |

Tudo o que vai de 10.000 Hz até um milhão está amontoado nos 629 Hz entre 3.365 e 3.994.
:::

No meio de tudo isso, uma coisa não muda. Em qualquer tom abaixo de 4.000 Hz, o filtro digital calcula exatamente a mesma fórmula, com exatamente o mesmo s, que o protótipo calcula em F. Portanto, **a transformação bilinear nunca muda um ganho, ela só leva o ganho para outro tom.** O ângulo de fase vai junto, mas o atraso em segundos não, porque o mesmo ângulo agora pertence a outra frequência. Todos os ganhos que a sua cópia tem abaixo de 4.000 Hz são ganhos da central, só que no lugar errado.

Agora é a sua vez: arraste uma marca pela régua analógica e veja onde ela cai. A régua do laboratório está em escala logarítmica, para que 10 Hz e 100.000 Hz caibam no mesmo eixo: cada risco vale dez vezes o anterior, com o 0 espremido na ponta esquerda. Antes vêm duas perguntas, as duas sobre um tom que a gente ainda não calculou.

[[lab]]

## Mire antes de espremer

Sabendo onde cada frequência vai cair, não há mais surpresa. Você quer a frequência de corte da sua cópia em 3.400 Hz, e qualquer frequência de corte que você entregar à receita vai descer. Então entregue uma mais alta, na medida exata. Escolher assim a frequência de corte do protótipo, rodando a fórmula da distorção de trás para a frente a partir do tom digital que você quer, se chama ***prewarping***.

::: guess
Os 3.400 Hz do manual caíram cerca de mil hertz abaixo. Que frequência de corte o protótipo precisa ter para que a da cópia caia em 3.400 Hz?
- Cerca de 4.400 Hz: Isso devolve os mil hertz perdidos. Só que o aperto fica mais forte lá em cima, e 4.400 Hz caem só em 2.660, mais ou menos.
- Cerca de 6.000 Hz: Chegou mais perto, mas ainda falta. 6.000 Hz caem em 2.980, mais ou menos.
+ Cerca de 10.600 Hz: Isso mesmo, mais de três vezes a frequência de corte que você quer.
:::

É a fórmula ao contrário, com o seu alvo dentro:

::: formula
\[ F = \part{scale}{\frac{8000}{\pi}} \, \part{tangent}{\tan\!\big(\part{angle}{\pi \cdot 3400 / 8000}\big)} \]

```python
import math

target = 3400
angle = <<angle|math.pi * target / 8000>>
slope = <<tangent|math.tan(angle)>>
F = <<scale|8000 / math.pi>> * slope
print(round(F))
```

```text
10607
```

- angle: Pegue metade do ângulo por amostra do tom que você quer.
  Here: π × 3.400 ÷ 8.000 dá 1,3352.
- tangent: Tire a tan desse ângulo. Tão perto de um quarto de volta, a tan é grande.
  Here: 4,1653.
- scale: Transforme o resultado em hertz na régua.
  Here: 2.546,5 × 4,1653 dá 10.607.
- all: É a frequência analógica que cai no seu alvo.
:::

[[diagram:prewarp]]

Você vai, então, projetar um filtro analógico com a frequência de corte em 10.607 Hz, muito acima de qualquer coisa que a sua linha carrega, justamente para que ela chegue em 3.400. Parece absurdo, mas é só um número que você põe numa fórmula. Ninguém precisa montar esse circuito.

::: /guess

## De um número a um programa

Uma frequência de corte, sozinha, não é algo que um chip rode, então vamos terminar o serviço. Escrito com s, o tipo de filtro da central tem esta cara, em que \(\Omega_c\) é a frequência de corte contada em radianos por segundo, 2π × a frequência de corte em hertz. (Ω é o ômega maiúsculo. Ele conta radianos por segundo, enquanto o ω minúsculo da lição 6 conta radianos por amostra.)

\[ H(s) = \frac{\Omega_c^2}{s^2 + \sqrt{2}\,\Omega_c\, s + \Omega_c^2} \]

A maior potência de s é 2, que é a segunda ordem outra vez. Agora ponha ali a frequência de corte que saiu do *prewarping*, troque cada s pela fração da receita e arrume tudo. O que sai é uma fração em z⁻¹, e a lição 6 ensinou você a ler uma fração dessas como um programa.

[[diagram:bilinear]]

A palavra *bilinear* se refere a essa fração que você pôs no lugar de s: uma expressão de primeiro grau em z⁻¹ dividida por outra. Quando você põe uma fração dessas dentro de uma fração em s, o resultado continua sendo uma fração em z⁻¹, por isso a receita sempre entrega algo que dá para rodar. Aqui está ela calculando os seus cinco números:

```python
import math

K = 16000
W = K * math.tan(math.pi * 3400 / 8000)
A = K*K + math.sqrt(2)*W*K + W*W
b = W*W / A
a1 = 2 * (W*W - K*K) / A
a2 = (K*K - math.sqrt(2)*W*K + W*W) / A
print(f"{b:.4f} {2*b:.4f} {b:.4f}")
print(f"{a1:.4f} {a2:.4f}")
```

O programa mostra:

```text
0.7157 1.4315 0.7157
1.3490 0.5140
```

Os números da primeira linha multiplicam as três entradas mais recentes, e os da segunda, as duas últimas saídas, que são subtraídas. Confira 0 Hz à mão: entre com um 1 constante. Os três números da entrada somam 2,8629, e os dois da realimentação somam 1,8630, então, depois do comecinho, quando a saída estabiliza, ela para onde y = 2,8629 − 1,8630 y, ou seja, y = 1,000. O sinal passa inteiro.

Este programa tem realimentação, então tem polos, e a lição 6 avisou o que um polo fora do círculo apronta. Os deste ficam num raio de 0,72, bem para dentro dele. (Na cópia do script, o par estava em 0,44.) O ângulo deles é o que um tom de 3.560 Hz teria, perto da ponta esquerda do círculo, então, quando você manda um estalo, recebe um eco que troca de sinal em quase toda amostra e vai sumindo.

[[diagram:echo]]

Isso vale em geral. Um circuito é estável quando o som que fica depois de uma batidinha acaba sumindo, e **a transformação bilinear transforma um filtro analógico estável num filtro digital estável, desde que a fórmula dele não tenha em cima uma potência de s maior que a de baixo.** A sua não tem s nenhum em cima.

::: cauliflower
Os três blocos abaixo são para quando você quiser ver as entranhas: por que se pode usar s, como se chega aos cinco números e por que a estabilidade sobrevive. O laboratório não precisa de nenhum deles.
:::

::: fold De onde vem o s, e por que H(s) é a fórmula do manual
Um capacitor deixa passar uma corrente proporcional à rapidez com que a tensão nele muda. Isso a gente pega emprestado da física. Para um tom, você já viu que “a rapidez com que muda” é “vezes s”, então a corrente do capacitor é um número fixo vezes s vezes a tensão dele. A bobina faz a mesma coisa ao contrário: a tensão nela acompanha a rapidez com que a corrente muda. Um circuito de resistores, capacitores e bobinas dá, então, equações comuns com s dentro, e resolvendo essas equações você chega a uma fração em s.

[[diagram:two-radians]]

Aqui o giro é contado por segundo, por isso ele ganha um ômega maiúsculo, Ω = 2πF, para não se confundir com ω, os radianos por amostra.

Para a central, escreva u = F / 3400 (aqui \(\Omega_c\) é 2π × 3.400, a frequência de corte da central sem *prewarping*), de modo que \(s = j\Omega_c u\). A parte de baixo de H(s) vira

\[ \Omega_c^2\left[(1 - u^2) + j\sqrt{2}\,u\right] \]

O comprimento dela ao quadrado é (1 − u²)² + 2u², que dá 1 + u⁴. O √2 é exatamente o que faz os termos com u² se cancelarem. Então o tamanho de H é 1 sobre a raiz quadrada de 1 + u⁴, a fórmula do manual.

[[diagram:s-line]]
:::

::: fold Os cinco números, na mão
Ponha s = K (1 − z⁻¹) / (1 + z⁻¹), com K = 16.000, dentro de H(s), e multiplique a parte de cima e a de baixo por (1 + z⁻¹)². A de cima vira

\[ \Omega_c^2\,(1 + 2z^{-1} + z^{-2}) \]

e a de baixo, juntando por potências de z⁻¹, vira

\[ \begin{aligned} & (K^2 + \sqrt{2}\,\Omega_c K + \Omega_c^2) \\ & {} + (2\Omega_c^2 - 2K^2)\,z^{-1} \\ & {} + (K^2 - \sqrt{2}\,\Omega_c K + \Omega_c^2)\,z^{-2} \end{aligned} \]

Com \(\Omega_c = 2\pi \cdot 10{.}607\), e tudo contado em bilhões, o \(\Omega_c^2\) de cima vale 4,4415, e os três números de baixo são 6,2055; 8,3711 e 3,1895. Divida tudo pelo primeiro deles, e o programa fica assim:

\[ \begin{aligned} y[n] = {} & 0{,}7157\,x[n] + 1{,}4315\,x[n-1] \\ & {} + 0{,}7157\,x[n-2] \\ & {} - 1{,}3490\,y[n-1] - 0{,}5140\,y[n-2] \end{aligned} \]

A parte de cima, (1 + z⁻¹)², é zero em z = −1, e duas vezes. É um zero duplo na ponta esquerda do círculo, e é por isso que qualquer cópia deste filtro deixa passar exatamente 0% em 4.000 Hz.
:::

::: fold Por que um circuito estável dá um programa estável
**O que vamos mostrar.** O som que fica num filtro analógico tem formas \(e^{st}\), uma para cada polo s, que é um valor que zera a parte de baixo de H(s). Com s = a + jb, isso é uma seta que gira b radianos por segundo e tem comprimento \(e^{at}\). Ela só some se a for negativo. Pegue um filtro cuja parte de cima não tenha uma potência de s maior que a de baixo, como este. Se todos os polos analógicos têm a negativo, então todos os polos digitais têm tamanho menor que 1.

*Prova.*

::: steps
Em z = −1 a fração da receita não tem valor, então olhe esse ponto separadamente: ele não é um polo.
Why: perto de z = −1, s é enorme. Sem uma potência de s maior em cima do que embaixo, H(s) não cresce quando s cresce.

Em qualquer outro ponto, a parte de baixo digital é zero onde o s da receita é um polo analógico: s = K (z − 1) / (z + 1).
Why: a fórmula digital é a analógica com isso no lugar de s.

Isolando z, fica z = (K + s) / (K − s).
Why: multiplique por z + 1 e junte os termos com z. Além disso, K − s não é 0, porque a é negativo.

Então o tamanho de z é a distância de s até o ponto −K, dividida pela distância de s até o ponto +K.
Why: o tamanho de K + s é o quanto s está longe de −K, e o tamanho de K − s é o quanto ele está longe de K.

Com a negativo, s está mais perto de −K que de +K, então o tamanho de z é menor que 1.
Why: s fica à esquerda da reta que passa no meio dos dois pontos.
:::

\(\blacksquare\)

No seu filtro com *prewarping*, os polos analógicos estão em −47.125 ± 47.125j. As duas distâncias são 56.476 e 78.775, e a razão entre elas é 0,717. Os polos da cópia do script ficavam ainda mais para dentro. Eles estão aqui:

[[diagram:zplane]]
:::

## A central do outro lado da cidade

A notícia correu. Tem outra central velha do outro lado da cidade que também vai ser desligada, e o pessoal de lá quer que a deles seja copiada. É da mesma marca que a sua, portanto o mesmo tipo de filtro, mas ninguém acha o manual. Você só tem uma medida: a pessoa que faz as medições na central passou lá hoje de manhã e descobriu onde ela deixa passar 71%. Essa é a frequência de corte daquela central, e é o som com que os clientes de lá estão acostumados.

O laboratório dá a você a medida feita lá e um botão só, a frequência de corte do protótipo analógico:

1. Diga como vai ficar a sua cópia, comparada com aquela central, nos outros tons.
2. Gire o botão até a sua cópia deixar passar 71% onde a central do outro lado da cidade deixa, com erro de no máximo um ponto percentual.

[[lab-act2]]

::: broccoli
Não está chegando ao alvo? Confira para que lado você rodou a fórmula. A arctan diz onde uma frequência vai cair. Você quer saber o que precisa entrar para que ela caia *lá*.
:::

## Então agora soa igual?

É isso que o seu chefe vai perguntar sobre a sua própria linha, então é bom ter a resposta pronta. Aqui estão a central, a cópia do script e a cópia com *prewarping* no mesmo gráfico, usando os 3.400 Hz do manual.

[[diagram:overlay]]

Não soa igualzinho. A sua nova cópia bate com a central em 0 Hz e na frequência de corte. Entre esses dois pontos ela deixa passar um pouco mais, mas a diferença nunca passa de 1,6 dB, um fator de mais ou menos 1,2 no ganho, e é maior perto de 3.030 Hz. Acima da frequência de corte ela deixa passar menos, até chegar a nada em 4.000 Hz, e isso só acontece entre 3.400 e 4.000 Hz, um trecho que a telefonia já deixa vazio (lição 10).

A cópia fica mais plana porque o aperto é desigual. Em 2.000 Hz, ela consulta 2.546 Hz no protótipo, o que é só 0,24 da frequência de corte de 10.607 Hz dele, e ali quase nada se perdeu ainda. A central, em 2.000 Hz, já está em 59% da frequência de corte dela, 3.400 Hz. Acima da frequência de corte acontece o contrário, por isso lá a cópia cai mais depressa.

[[diagram:squeezed-prototype]]

::: fold A cópia com prewarping, tom por tom
| tom, Hz | central | cópia |
|---|---|---|
| 1.000 | 99,6% | 100,0% |
| 2.000 | 94,5% | 99,8% |
| 3.000 | 78,9% | 94,8% |
| 3.400 | 70,7% | 70,7% |
| 3.800 | 62,5% | 10,7% |
| 4.000 | 58,6% | 0% |
:::

Você poderia acertar em cheio outro tom, digamos 3.000 Hz, mas aí a sua frequência de corte escapa, e só 40% passa em 3.400 Hz. A frequência de corte é a melhor para acertar, porque é ela que define este filtro, é ela que o manual promete e é ela que se mede.

::: fold Quanto custaria acertar os 3.000 Hz
Em 3.000 Hz, a sua cópia consulta 6.148 Hz no protótipo. O ganho desse tipo de filtro depende só de frequência ÷ frequência de corte. Então, para a cópia deixar passar o que a central deixa em 3.000 Hz, essas duas frações precisam ser iguais: 6.148 ÷ (frequência de corte do protótipo) = 3.000 ÷ 3.400, em que 3.400 é a frequência de corte da central. Isso dá um protótipo com frequência de corte de cerca de 6.970 Hz. Agora 3.000 Hz fica exato, mas o ponto de 71% da própria cópia escorregou para 3.108 Hz.
:::

::: questions
**Então não tem como igualar a central em todos os tons?** Não mexendo só nesta frequência de corte. Ela dá a você um número para escolher, então você pode escolher um tom para acertar em cheio. Um filtro digital projetado com mais números conseguiria seguir a curva mais de perto, mas cobraria mais trabalho a cada amostra.
:::

## Resumindo

::: recap
- Um **filtro analógico** trabalha numa tensão lisa, sem amostras, e tem uma resposta em todas as frequências de 0 ao infinito. Aquele que você copia é o **protótipo analógico**.
- A **transformação bilinear** troca s por 16.000 (1 − z⁻¹) / (1 + z⁻¹). Ela nunca muda um ganho, só leva o ganho para outro lugar. Um filtro analógico estável dá um filtro digital estável, se a fórmula dele não tiver em cima uma potência de s maior que a de baixo.
- **Distorção da frequência (*warping*):** o tom f copia a frequência analógica F = (8.000/π) tan(πf/8.000). Os tons graves quase não saem do lugar, e o infinito cai em 4.000 Hz.
- ***Prewarping*:** rode essa fórmula a partir do tom que importa para você, e ponha ali a frequência de corte do protótipo. Isso acerta esse único tom, e não a curva toda.
:::

## Antes de seguir, dê um palpite

::: fold Um protótipo deixa passar 42% em 5.000 Hz. Em que tom a cópia digital dele deixa passar 42%?
Em cerca de 2.800 Hz, o tom onde os 5.000 Hz caem. Isso vale para qualquer filtro analógico que você passe pela receita.
:::

::: fold Você copia um passa-altas analógico, que deixa as frequências mais altas de todas passarem inteiras. O que a cópia faz em 4.000 Hz?
Ela deixa passar 100%. Os 4.000 Hz copiam a ponta do infinito da régua, seja lá o que o filtro faça ali.
:::

::: fold Alguém enrola a régua em vez de curvá-la. Onde vão parar os 7.000 Hz?
Em 1.000 Hz, o alias deles: 8.000 − 7.000. Curvada uma vez só pela receita, a régua daria a eles um lugar próprio, perto de 3.110 Hz.
:::

## Achou o bug?

Uma colega faz o *prewarping* certinho, chega a 10.607 Hz e depois escreve a própria versão da receita para ver onde essa frequência de corte vai parar. Devia dar 3.400 Hz, mas não dá.

```python
import math

def lands(F, K):
    angle = math.atan(2 * math.pi * F / K)
    return 8000 / math.pi * angle

print(round(lands(10606.85, 8000)))
```

::: fold Mostra aí
O programa mostra 3696 em vez de 3400. A constante da receita é o dobro da taxa de amostragem, 16.000, e a fórmula de trás para a frente conta com isso. O *prewarping* e a substituição precisam usar a mesma constante. Com `lands(10606.85, 16000)`, você obtém 3400.
:::

## Agora é com você

1. Que frequência analógica a sua cópia consulta em 3.600 Hz?
2. Onde vai parar uma frequência analógica de 8.000 Hz?
3. Rode o arquivo inicial, que está no alto desta página. É a cópia do script, com o som abafado e tudo. Mude uma linha até ele mostrar `done!` (pronto).

::: fold Confira
**A primeira.** 2.546,5 × tan(π × 3.600 ÷ 8.000) dá 16.078 Hz, mais de quatro vezes o tom que você perguntou.

**A segunda.** 2.546,5 × arctan(π) dá 3.215 Hz. Esse tom analógico é tão alto quanto a própria taxa de amostragem, e mesmo assim cai bem antes dos 4.000 Hz.

**O arquivo.** A função `cutoff` precisa devolver a frequência de corte do *prewarping*. O arquivo final calcula esse valor a partir de 3400.
:::

::: fold Para montar: o método inteiro, e depois um passa-baixas de um capacitor
O método inteiro, para o tipo de filtro da central:

```
function copy(target):
    K = 16000
    F = 8000/pi * tan(pi * target/8000)
    W = 2 * pi * F
    ponha s = K(1 - 1/z)/(1 + 1/z) em H(s)
    divida pelo primeiro número de baixo
    devolva 3 números de entrada e 2 de realimentação
```

Rodar isso custa cinco multiplicações e quatro somas por amostra.

Agora experimente com o passa-baixas mais simples que existe, um capacitor e um resistor, H(s) = W / (s + W). Ponha a frequência de corte dele em 1.000 Hz. Quais são os seus números?

A resposta: a frequência de corte do *prewarping* é 1.055 Hz, e o programa é y[n] = 0,2929 (x[n] + x[n−1]) + 0,4142 y[n−1]. Em 1.000 Hz ele deixa passar 70,7%.
:::

## Na próxima ligação

A sua linha soa como a velha central onde importa, e o porão finalmente pode ser esvaziado. Só que a central fazia mais um serviço que ninguém tinha anotado. Quando um cliente liga para o atendimento e ouve “para falar de cobrança, digite 1”, alguma coisa precisa descobrir que tecla ele apertou, e essa alguma coisa também ficava lá embaixo.

Agora é a sua linha que precisa fazer isso. Ela nunca vê a tecla, só as amostras de um bipe curto, que na verdade são dois tons ao mesmo tempo. Você poderia montar um filtrinho para cada tom que uma tecla pode fazer. Mas será que dá para pegar algumas centenas de amostras e simplesmente perguntar a elas que tons tem ali dentro?
