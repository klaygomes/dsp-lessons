# Que tecla foi essa?

## Para o financeiro, tecle 1

A central antiga, lá no porão, tinha mais um serviço, e agora ele é seu. Um cliente liga para o suporte, ouve “para o financeiro, tecle 1” e aperta uma tecla, e a sua linha precisa descobrir qual foi. O problema é que tecla nenhuma chega até você. O que chega é um bipe curto, anotado como uma lista de amostras, exatamente como uma voz.

Quando você encosta o telefone na orelha e aperta uma tecla, parece que ouve uma nota só. Na verdade são duas notas ao mesmo tempo. As teclas formam uma grade, cada fileira da grade tem o seu tom grave, cada coluna tem o seu tom agudo, e a tecla toca os dois tons juntos. Então a tecla 5 é 770 Hz mais 1.336 Hz. Esse esquema de dois tons se chama **DTMF** (*dual-tone multi-frequency*, ou seja, duas frequências ao mesmo tempo).

[[diagram:keypad]]

Para que dois? Uma voz ou um zumbido pode muito bem produzir um tom constante sem querer, mas é bem mais raro acertar dois de uma vez, um de cada grupo. (A quarta coluna, de A a D, faz parte do padrão, mesmo que você provavelmente nunca tenha segurado um telefone com ela.)

O seu trabalho, então, é este: você recebe um trecho curto de amostras, com dois tons escondidos nele, e precisa dizer quais são os dois. Se desse para perguntar a uma lista de amostras sobre um tom de cada vez, “tem algum 770 Hz aí dentro?”, bastaria passar pelos oito candidatos. Vamos descobrir como fazer essa pergunta.

## Faça uma pergunta só às amostras

Vamos começar longe do teclado, com um tom fácil de calcular na mão. Aqui estão oito amostras de um tom de 2.000 Hz. De uma amostra para a seguinte, o ponto dele gira um quarto de volta na roda, então passa pela direita, por cima, pela esquerda e por baixo, e as amostras, que são as posições do ponto da esquerda para a direita (a sombra esquerda-direita dele), ficam 1, 0, −1, 0, e começam de novo.

Agora faça de conta que você não sabe disso. Você tem a lista e quer perguntar a ela: “tem 2.000 Hz aí dentro?” A coisa mais simples que poderia funcionar é esta. Faça a sua própria cópia do tom que está procurando, que a gente vai chamar de **tom de teste**, multiplique essa cópia pela gravação, amostra por amostra, e some os produtos.

```text
gravação      1  0 −1  0  1  0 −1  0
tom de teste  1  0 −1  0  1  0 −1  0
produtos      1  0  1  0  1  0  1  0   soma 4
```

Funciona porque as duas listas concordam. Onde a gravação é positiva, a sua cópia também é, e onde a gravação é negativa, a cópia também é, então nenhum produto fica abaixo de zero e a soma vai se acumulando. Já a cópia do tom errado discordaria de vez em quando, e esses produtos puxariam a soma de volta para baixo.

::: guess
Agora pergunte às mesmas oito amostras sobre 1.000 Hz. O tom de teste dele gira 45° por amostra e fica 1; 0,71; 0; −0,71; −1; −0,71; 0; 0,71. Quanto dá a soma dos produtos?
- 4: Esse foi o resultado do tom que combina. Este para de concordar com a gravação no meio do caminho.
- 2: Olhe a amostra 4, além da amostra 0. A gravação vale +1 nas duas.
+ 0: Exatamente zero.
- Abaixo de zero: Compare os produtos positivos com os negativos. Algum dos lados ganha?
---
Só dois produtos não são zero: +1 na amostra 0 e −1 na amostra 4. Um cancela o outro, e não sobra nada.
:::

[[diagram:test-tone]]

Experimente 0 Hz (um tom que não gira nunca, ou seja, 1, 1, 1 e assim por diante), ou 3.000 Hz, ou 4.000 Hz, e a soma vai dar zero em todos. Até aqui, parece que você construiu um detector de tons perfeito com uma conta só.

::: /guess

## O mesmo tom, um instante depois

O bipe de um teclado não começa na hora que é boa para você. Imagine que as suas oito amostras tivessem começado uma amostra antes, no mesmo bipe, ou, o que dá no mesmo, que o tom estivesse um quarto de volta atrasado. Nas palavras da lição 3, ele tem outra **fase**. Agora a lista é 0, 1, 0, −1, 0, 1, 0, −1.

::: guess
Continua sendo só um tom de 2.000 Hz. O que o seu tom de teste de 2.000 Hz, 1, 0, −1, 0, diz sobre ele agora?
- 4, como antes: O tom é o mesmo, mas a lista não. Faça a multiplicação amostra por amostra.
- −4: Para isso, cada amostra teria que ser o oposto da cópia. Faça o produto na amostra 0.
+ 0: Nada de nada.
---
Todos os produtos são zero, então o seu detector jura que não tem 2.000 Hz numa lista que não tem outra coisa.
:::

[[diagram:hidden-tone]]

A figura mostra por quê. Sempre que a gravação está fazendo alguma coisa, a sua cópia está descansando no zero, e vice-versa. Um detector que só funciona quando o cliente aperta a tecla no instante certo não é grande coisa como detector.

::: /guess

## Faça virar uma caminhada

O conserto fica mais fácil de ver como uma caminhada num mapa. Pegue uma roda que gira na velocidade sobre a qual você está perguntando, só que **para trás**, no sentido horário. A gente vai chamar essa roda de **roda de teste**. Em 2.000 Hz, ela aponta para a direita, depois para baixo, para a esquerda, para cima, e começa de novo. A cada amostra, você anda na direção em que a roda aponta, na distância que a amostra mandar. Quando a amostra é negativa, você anda para o lado contrário.

Quatro amostras já dão para experimentar. A gravação é 1, 0, −1, 0.

- Amostra 0: a roda aponta para a direita, e a amostra é 1. Um passo para a direita.
- Amostra 1: a amostra é 0. Fique onde está.
- Amostra 2: a roda aponta para a esquerda, e a amostra é −1. Andar de costas na direção “esquerda” leva você um passo para a direita.
- Amostra 3: fique onde está.

Você termina 2 passos à direita de onde começou.

[[diagram:sample-arrow]]

Repare no que são esses passos. Os passos para a direita e para a esquerda são os produtos com o seu primeiro tom de teste, 1, 0, −1, 0, porque essa é a posição da roda de teste da esquerda para a direita. Os passos para cima e para baixo seriam os produtos com um segundo tom de teste, a posição da roda de cima para baixo: 0, −1, 0, 1. Então uma caminhada são dois testes de uma vez, um para dizer o quanto você foi parar à direita (a **soma esquerda-direita**) e outro para dizer o quanto subiu (a **soma cima-baixo**, que é negativa quando você termina abaixo).

::: guess
Agora é com você, usando as quatro amostras que enganaram o detector: 0, 1, 0, −1. A roda é a mesma, então ela aponta para a direita, para baixo, para a esquerda e para cima. Onde você vai parar?
- No ponto de partida: Isso foi o que o primeiro teste disse. Agora dê um passo de cada vez, contando os de cima e os de baixo.
+ 2 passos abaixo: Isso mesmo.
- 2 passos à direita: As amostras 0 e 2 agora são zero, então nada empurra você para os lados.
---
A amostra 1 é um passo para baixo. Na amostra 3, a roda aponta para cima e a amostra é −1, então é mais um passo para baixo. Você acaba de pegar o tom que estava escondido.
:::

Agora vamos voltar às oito amostras e acrescentar uma terceira gravação, um tom que começa no meio do caminho entre os outros dois, 45° abaixo da direita. As amostras dele são 0,71; 0,71; −0,71; −0,71, e de novo.

| o tom começa | esquerda-direita | cima-baixo |
|---|---|---|
| à direita | 4 | 0 |
| 45° abaixo | 2,83 | −2,83 |
| embaixo | 0 | −4 |

A caminhada da fileira do meio vai na diagonal, e Pitágoras diz até onde ela chegou: √(2,83² + 2,83²) dá 4. Então as três caminhadas terminam a 4 de onde começaram, cada uma na direção em que o ponto do seu tom começou.

[[diagram:shadows]]

::: /guess

A distância entre o começo e o fim de uma caminhada diz o quanto a gravação concorda com a roda de teste, e a gente vai chamar essa distância de **semelhança**. A direção em que ela termina diz a fase, que um detector de teclado pode ignorar sem problema.

## Por que girar a roda para trás?

A caminhada funciona, mas uma roda que anda para trás é uma ideia esquisita. A explicação está na lição 6. Um tom real são duas setas, cada uma com metade do tamanho do tom (um tom de tamanho 1 vai de +1 a −1). A seta direta gira para a frente, a seta espelhada gira para trás, e, quando você põe a segunda na ponta da primeira, as duas sempre param em cima do eixo horizontal, na amostra que você ouve.

[[diagram:mirror-arrows]]

A sua caminhada multiplica cada amostra pela seta da roda de teste, e multiplicar setas soma os ângulos delas, então as duas setas do tom são giradas pelo mesmo ângulo que a roda de teste já girou. Faça uma vez com números. Pegue o tom de 2.000 Hz, 1, 0, −1, 0, na amostra 1. A seta direta, de comprimento 0,5, girou 90° para a frente e aponta para cima. A roda de teste girou 90° para trás. Juntando dá 0°, então a seta direta aponta para a direita. A seta espelhada aponta para baixo, e mais 90° para trás deixam essa seta apontando para a esquerda. Meio passo à direita e meio passo à esquerda não dão passo nenhum, que é o que uma amostra igual a 0 deve fazer.

::: pencil
Agora a amostra 2. As duas setas giraram 180°, uma para cada lado, e a roda de teste também. Para onde vai o passo de cada uma?

:::: answer Confira
A seta direta gira 180° para a frente e 180° para trás, então aponta para a direita de novo. A seta espelhada gira 180° para trás e mais 180° para trás, uma volta inteira, então também aponta para a direita. Isso dá um passo à direita, o mesmo passo que você andou.
::::
:::

A mesma coisa acontece em toda amostra:

- A **seta direta** gira 90° para a frente, e a roda de teste gira essa seta 90° para trás. Ela fica parada, como um ventilador debaixo de uma luz estroboscópica que pisca uma vez por volta. Todos os passinhos dela apontam para o mesmo lado e se acumulam.
- A **seta espelhada** já estava girando para trás, e agora é girada mais ainda para trás, 180° por amostra. Ela dá um passo para lá, um passo para cá, um para lá, um para cá, e não vai a lugar nenhum.

[[diagram:unspin]]

Então só a seta direta avança, meio passo por amostra. Em quatro amostras isso dá 2, e em oito dá 4, justamente o que você andou. **Um tom de tamanho 1 que completa um número inteiro de voltas nas N amostras da sua gravação tem semelhança N ÷ 2 com a própria roda de teste**, não importa onde o ponto dele começou. Uma roda que girasse para a frente congelaria a seta espelhada, o que também funciona, e girar para trás é simplesmente a escolha que todo mundo fez.

Existem dois casos à parte. Um tom de 0 Hz não gira nunca, e um de 4.000 Hz só troca de lado, então cada um deles é o seu próprio espelho e as duas setas se acumulam. Eles podem chegar a N, mas só quando começam à direita ou à esquerda. Se começarem a um quarto de volta dali, todas as amostras são zero.

## Quais rodas de teste?

Você poderia montar uma roda de teste para qualquer tom que quisesse, 1.000 Hz, 1.001 Hz, 1.001,5 Hz. Quais delas vale a pena montar? O seu palpite lá de cima já dá a pista, porque o teste de 1.000 Hz não deu só um número pequeno naquele tom de 2.000 Hz. Ele deu exatamente zero.

Veja isso como uma caminhada. Uma roda de teste de 1.000 Hz gira 45° para trás por amostra, contra uma seta direta que avança 90°, então sobram 45° por amostra. Em oito amostras isso dá exatamente uma volta inteira, e por isso os oito passinhos apontam em oito direções bem espalhadas. Colocados um na ponta do outro, eles desenham um octógono, e você termina onde começou. Para a seta espelhada sobram 135° por amostra, o que dá três voltas inteiras, então ela também volta para casa.

[[diagram:polygon]]

Isso funciona sempre que o tom e a roda de teste dão, cada um, um **número inteiro de voltas** na gravação, e os dois números **não são iguais**, nenhum deles maior que N ÷ 2 (4 voltas em oito amostras, que são 4.000 Hz): a caminhada se fecha, e a semelhança é zero. Então o conjunto natural de rodas de teste é aquele em que cada uma dá um número inteiro de voltas, e um tom que está bem em cima de uma delas deixa as outras caladas. (Acima de 4.000 Hz tem uma pegadinha, e a gente já vai chegar nela.)

As amostras que você testa juntas vão se chamar **bloco**, e o comprimento dele é N. A roda que dá k voltas num bloco gira k × 360° ÷ N por amostra, o que é o tom de k × 8.000 ÷ N Hz. Para N = 8, são os tons de 0, 1.000, 2.000, 3.000 e 4.000 Hz.

[[diagram:bin-wheels]]

Cada uma dessas rodas ganha uma casinha numerada, chamada **bin**. O bin k é o da roda que dá k voltas num bloco.

::: pencil
A sua gravação tem N = 16 amostras. Que tom é o bin 3, e qual é o bin de 2.000 Hz?

:::: answer Confira
O bin 3 é 3 × 8.000 ÷ 16 = 1.500 Hz. Já o tom de 2.000 Hz dá 4 voltas em 16 amostras, então é o bin 4.
::::
:::

Faça o bloco caminhar contra a roda do bin k e desenhe uma seta do começo até o fim da caminhada. Essa seta se escreve X[k], e o comprimento dela é a semelhança do bin. A lista das setas de X[0] até X[N − 1], uma para cada um dos N bins, é a **DFT** (*discrete Fourier transform*, a transformada discreta de Fourier).

Aqui está uma caminhada em forma de programa:

::: formula
\[ \begin{aligned} \part{lr}{\text{esquerda-direita}} &= \sum_{n=0}^{N-1} x[n] \part{cos}{\cos\part{angle}{(2\pi k n / N)}} \\ \part{ud}{\text{cima-baixo}} &= -\sum_{n=0}^{N-1} x[n] \part{sin}{\operatorname{sen}(2\pi k n / N)} \\ \part{match}{\text{semelhança}} &= \sqrt{\text{esquerda-direita}^2 + \text{cima-baixo}^2} \end{aligned} \]

```python
import math

x = [0, 1, 0, -1, 0, 1, 0, -1]
N, k = 8, 2
lr = ud = 0
for n in range(N):
    angle = <<angle|2 * math.pi * k * n / N>>
    <<lr|lr += x[n] * <<cos|math.cos(angle)>>>>
    <<ud|ud -= x[n] * <<sin|math.sin(angle)>>>>
match = <<match|math.hypot(lr, ud)>>
print(round(match, 2))
```

```text
4.0
```

- angle: O quanto a roda de teste já girou na amostra n. O código conta uma volta inteira como 2π, os radianos da lição 6.
  Here: com k = 2 e N = 8, um quarto de volta por amostra.
- cos: A posição da roda da esquerda para a direita.
  Here: 1, 0, −1, 0, o seu primeiro tom de teste.
- sin: O quanto a roda aponta para baixo, já que ela gira no sentido horário.
  Here: 0, 1, 0, −1.
- lr: Some os passos para a direita e para a esquerda.
  Here: todos os produtos são zero, então dá 0. (O nome lr vem de *left-right*, esquerda-direita.)
- ud: Some os passos para cima e para baixo. O sinal de menos faz “para baixo” ser negativo.
  Here: −4. (O nome ud vem de *up-down*, cima-baixo.)
- match: Pitágoras, do começo da caminhada até o fim.
  Here: 4, o tom que estava escondido.
- all: Um bin são duas somas e uma raiz quadrada.
:::

Tem uma coisa que parece errada. São oito bins para N = 8, mas o bin 6 ficaria em 6.000 Hz, acima do limite de Nyquist. A roda dele gira 6 × 45° = 270° para trás por amostra, e girar 270° para trás cai exatamente no mesmo lugar que girar 90° para a frente. Então o bin 6 é, na verdade, uma roda de 2.000 Hz que gira para a frente, e ela congela a seta espelhada. É o alias da lição 4 outra vez. **Numa gravação de números comuns, o bin N − k sempre tem exatamente a mesma semelhança que o bin k**, então você só precisa dos bins de 0 a N ÷ 2.

[[diagram:dft-bars]]

Com isso dá para cumprir uma promessa da lição 1, a de que uma voz é um monte de tons somados e de que você ia ver isso com os próprios olhos. Pegue um bloco de voz, calcule a DFT dele, e os comprimentos das setas mostram quanto a gravação combina com cada uma das rodas.

::: fold Como o livro escreve isso
O livro que este curso segue, *Discrete-Time Signal Processing* (1989), de Oppenheim e Schafer, escreve a mesma caminhada numa fórmula só, no capítulo 8. Cada amostra ganha a seta \(e^{-j 2\pi k n / N}\), e X[k] é onde a caminhada termina. Essa é a seta da DFT, e a semelhança é o comprimento dela.

::: formula
\[ \part{end}{X[k]} = \part{sum}{\sum_{n=0}^{N-1}} \part{step}{x[n]\, \part{wheel}{e^{-j 2\pi k n / N}}} \]

```python
import cmath

x = [0, 1, 0, -1, 0, 1, 0, -1]
N, k = 8, 2
X = 0
<<sum|for n in range(N):>>
    w = <<wheel|cmath.exp(-2j * cmath.pi * k * n / N)>>
    <<sum|X += <<step|x[n] * w>>>>
print(round(<<end|abs(X)>>, 2))
```

```text
4.0
```

- wheel: A seta da roda de teste na amostra n. O sinal de menos é o giro para trás.
  Here: direita, baixo, esquerda, cima.
- step: Essa seta, esticada pela amostra, e virada ao contrário quando a amostra é negativa.
  Here: na amostra 1, um passo para baixo.
- sum: Coloque os passos um na ponta do outro.
  Here: oito amostras.
- end: X[k] é uma seta, e o comprimento dela, abs(X), é a semelhança.
  Here: 4.
:::
:::

::: fold Por que a caminhada se fecha, e por que a fase não importa, passo a passo
**O que vamos mostrar.** Para um tom que dá m voltas inteiras em N amostras, com m maior que 0 e menor que N ÷ 2, só os bins m e N − m não são zero, e a semelhança deles é N ÷ 2, não importa onde o ponto do tom começou. Os dois extremos, m = 0 e m = N ÷ 2, dão um resultado diferente.

*Prova.*

::: steps
Um tom que começa um ângulo φ atrasado é \(\tfrac12 e^{-j\varphi} e^{j 2\pi m n / N} + \tfrac12 e^{j\varphi} e^{-j 2\pi m n / N}\).
Why: são as duas meias setas, cada uma começando a φ da direita, em lados opostos.

No bin k, os passos da seta direta giram \(r = e^{j 2\pi (m-k)/N}\) de uma amostra para a seguinte.
Why: multiplicar setas soma os ângulos, e a roda de teste tira k voltas.

Quando r = 1, a soma \(1 + r + \dots + r^{N-1}\) vale N.
Why: todos os passos apontam para o mesmo lado.

Nos outros casos, chame essa soma de S. Então \(S - rS = 1 - r^N\), e por isso \(S = (1 - r^N)/(1 - r)\).
Why: multiplicar por r empurra cada termo uma posição, e todos se cancelam, menos dois.

Aqui \(r^N = 1\), então S = 0.
Why: m − k é um número inteiro, então N passos dão voltas inteiras. É o octógono fechado.

A seta espelhada funciona do mesmo jeito, com m + k no lugar de m − k, então ela só se acumula no bin N − m.
Why: ela gira para o outro lado.

Com m entre 0 e N ÷ 2, o bin m guarda, portanto, \(\tfrac12 e^{-j\varphi} N\), cujo comprimento é N ÷ 2.
Why: girar uma seta de φ não muda o comprimento dela. A direção é onde o ponto começou.

Nos dois extremos, m = 0 ou N ÷ 2, as duas setas caem no mesmo bin, e ele guarda N cos φ, que depende de φ.
Why: as duas meias setas são espelhadas, então as partes para cima e para baixo se cancelam.

Para qualquer gravação de números comuns, o bin N − k é a seta espelhada do bin k.
Why: a roda de teste dele é a roda do bin k virada de ponta-cabeça, então todos os passos também ficam virados.
:::

\(\blacksquare\)

O livro chama um N-ésimo de volta para trás de \(W_N = e^{-j 2\pi / N}\), e escreve cada passo como \(x[n]\, W_N^{kn}\). É a mesma seta.
:::

Já chega de teoria, vamos brincar. O laboratório faz a caminhada das amostras para você, uma setinha para cada uma, e deixa você mudar o tom, onde ele começa, o tamanho do bloco e a roda de teste. No caminho ele faz três perguntas, e a primeira destrava os controles.

[[lab]]

## Tons que caem no mesmo bin

Agora vamos voltar ao teclado, com as oito amostras que a gente vinha usando. Os bins delas ficam a 1.000 Hz um do outro, então os quatro tons das fileiras, de 697 a 941 Hz, ficam todos mais perto do bin 1. Esse bin acende para qualquer fileira e não sabe dizer qual foi.

Essa distância entre um bin e o vizinho, 8.000 ÷ N Hz, se chama **resolução em frequência**. Um bloco mais comprido deixa os bins mais juntos. Dito de outro jeito, N amostras duram N ÷ 8.000 segundos, e quanto mais tempo você escuta, mais fino consegue separar os tons.

::: guess
Com N = 40, os bins ficam a 200 Hz um do outro. Os tons de 770 Hz e 852 Hz, que são os das fileiras das teclas 5 e 8, caem em bins diferentes?
- Sim, 82 Hz de diferença bastam: Divida cada tom por 200 e arredonde para o bin mais próximo. Onde eles caem?
+ Não, os dois caem no bin 4: Isso. As teclas deles teriam a mesma cara.
- Só se começarem na mesma fase: O lugar onde um tom começa não muda o bin dele.
---
770 ÷ 200 dá 3,85 e 852 ÷ 200 dá 4,26, então o bin 4, em 800 Hz, é o mais próximo para os dois.
:::

[[diagram:bins]]

::: /guess

A figura mostra três tamanhos de bloco. Com 100 amostras, cada tom de fileira tem um bin só dele, mas esses bins são vizinhos de porta. Será que vale a pena aumentar o bloco, para sobrar um bin vazio entre eles?

Isso depende do que um tom faz com um bin em que ele não está. Pegue um tom exatamente no meio de dois bins. Nenhuma das duas rodas dá o número certo de voltas, então nenhuma das duas caminhadas se acumula por inteiro, e nenhuma se fecha. Num bloco comprido, e longe de 0 e de 4.000 Hz, cada um dos dois bins fica com cerca de 64% de uma semelhança completa. Essa parte que vai parar nos outros bins se chama **respingo**, e ele fica mais fraco quanto mais longe o bin está:

[[diagram:spill]]

::: fold De onde vêm os 64%, 21% e 13%
Pegue uma seta direta e uma roda de teste que está a d bins dela. Ao longo do bloco, os passos giram d voltas, então formam um arco que corresponde a d voltas, com N passos de comprimento. Somar esses passos é o quarto passo da prova lá em cima, com \(r^N\) igual a um giro de d × 360° e r igual a um giro de d × 360° ÷ N. A distância entre dois pontos de uma roda de raio 1 separados por um ângulo θ é 2 sen(θ ÷ 2). Pela fórmula da prova, o tamanho da soma é a distância de 1 até \(r^N\) dividida pela distância de 1 até r, e essas duas distâncias são 2 sen(180° × d) e 2 sen(180° × d ÷ N). Divida o resultado por N, e você tem a semelhança como fração do N cheio:

\[ \frac{|\operatorname{sen}(180^\circ \times d)|}{N \operatorname{sen}(180^\circ \times d / N)} \]

Num bloco comprido, isso dá cerca de 64% em d = 0,5, 21% em 1,5 e 13% em 2,5, e 0 quando a distância é de 1, 2, 3 bins e assim por diante. A seta espelhada soma ou tira um ou dois por cento, e por isso o texto diz “cerca de”.
:::

É para isso que serve um bin vazio. Um tom nunca está a mais de meio bin do bin mais próximo, então o bin dele fica com cerca de 64% ou mais. Quando o bin da fileira seguinte está dois ou mais adiante, ele fica a pelo menos um bin e meio do seu tom, e recebe no máximo cerca de 21% desse tom. É uma vantagem de três contra um. Sem um bin vazio, o rival, que é o bin da fileira vizinha, pode chegar muito mais perto. Com 100 amostras, a tecla 5 dá 77% ao bin da própria fileira e 48% ao bin vizinho, o de 697 Hz, o que é perto demais para ficar tranquilo.

## O silêncio precisa de uma nota de corte

Cada vez que alguém aperta uma tecla, isso é um **toque**, mas na maior parte do tempo ninguém está apertando nada, e a regra “pegue a fileira mais forte e a coluna mais forte” ainda assim apontaria uma tecla, porque num bloco de chiado fraquinho algum bin sempre é o mais forte. Então dê ao detector uma **nota de corte**: um tom só conta quando a semelhança do bin dele passa dessa nota, e uma tecla só conta quando exatamente uma fileira e exatamente uma coluna passam. No silêncio, nada passa.

Daqui em diante, leia toda semelhança como uma fração da semelhança completa, o N ÷ 2 que um tom de tamanho 1 alcança quando está bem em cima do seu bin. Onde a nota de corte deve ficar? Abaixo do que os bins da própria tecla recebem, cerca de 64% ou mais, e acima do respingo que passa de um bin vazio, cerca de 21%. O outro tom da tecla ainda acrescenta alguns por cento por cima disso, então **25%** fica acima dos respingos, sem muita sobra. Como os bins da própria tecla recebem muito mais que isso, até um toque fraco passa da nota de corte.

## Leia o número da conta

A linha de suporte pede o número da conta, de quatro dígitos, e os dígitos chegam como quatro bipes. Você não sabe quais são. Escolha um tamanho de bloco, depois leia cada toque, apontando o bin da fileira e o bin da coluna que passam da nota de corte, e o laboratório procura a tecla.

Os toques não chegam todos com o mesmo volume, então alguns vão ter uma semelhança menor que outros. No laboratório, cada bloco começa junto com o toque. Comece em N = 40, onde as fileiras de 770 e 852 Hz dividem um bin, e vá aumentando o bloco até sobrar espaço para todos os tons do teclado.

[[lab-act2]]

::: broccoli
Algum toque não dá para ler? Veja o número embaixo de cada triângulo. Dois tons com o mesmo número de bin pedem um bloco mais comprido, e um par sem bin vazio no meio também. Quando o laboratório disser que o bloco está comprido demais, encurte.
:::

## Como ler a tecla 5

Vários tamanhos funcionam, como você viu no laboratório. Então por que **205** amostras é a escolha clássica para detectores de teclado? Quase todo tamanho com um bin vazio entre os tons consegue separar um tom do outro. Só que, a 8.000 amostras por segundo, 205 também deixa os oito tons perto do meio dos seus bins, onde eles respingam menos (o [exemplo da MathWorks](https://www.mathworks.com/help/signal/ug/dft-estimation-with-the-goertzel-algorithm.html) escolhe esse número por isso). Eles caem nos bins 18, 20, 22, 24 e 31, 34, 38, 42, e o bloco dura 25,6 ms. Um receptor precisa aceitar toques curtos, de mais ou menos 40 ms, então o bloco cabe num toque.

Agora um cliente aperta o 5. A sua linha pega 205 amostras de 770 Hz mais 1.336 Hz, cada tom com tamanho 1, os dois começando à direita da roda, e faz a caminhada delas só contra os oito bins que interessam. Uma semelhança completa é N ÷ 2 = 102,5.

O bin 20, o dos 770 Hz, dá 90%. O bin 34, o dos 1.336 Hz, dá 92%. Nenhum dos outros seis passa de 13%. Fileira 770, coluna 1.336: aí está o seu 5. Quando os dois tons começam um quarto de volta atrasados, os vencedores marcam 88% e 91%, ou seja, a fase quase não faz diferença.

Por que não 100%? Um tom de 770 Hz dá cerca de 19,7 voltas em 205 amostras, que não é um número inteiro, então ele fica um pouco fora do bin e respinga: o bin 19 recebe 32% e o bin 21 recebe 20%. (O nome desse respingo é vazamento, *leakage* em inglês. A lição 10 usou a palavra para o que atravessa um filtro, e ela volta a aparecer mais para a frente.)

::: fold As oito semelhanças
| tom | bin | fração de 102,5 |
|---|---|---|
| 697 Hz | 18 | 13% |
| **770 Hz** | **20** | **90%** |
| 852 Hz | 22 | 12% |
| 941 Hz | 24 | 7% |
| 1.209 Hz | 31 | 8% |
| **1.336 Hz** | **34** | **92%** |
| 1.477 Hz | 38 | 6% |
| 1.633 Hz | 42 | 3% |

Os tons dos próprios bins são 702,4; 780,5; 858,5; 936,6; 1.209,8; 1.326,8; 1.482,9 e 1.639,0 Hz.
:::

Se a gente simular as dezesseis teclas com esse tamanho, em qualquer fase, com força total e sem nenhum outro ruído, os dois bins da própria tecla nunca ficam abaixo de 86%, e nenhum outro bin do teclado passa de cerca de 16%. A nota de corte de 25% fica entre os dois grupos, com margem dos dois lados, então uma tecla pode chegar com um terço da força total, quando os bins dela ainda marcam cerca de 29%, e mesmo assim contar, desde que o bloco fique inteiro dentro do toque.

[[diagram:key5-bars]]

::: romanesco
O detector só confere os oito bins do teclado. O bin 19 passa da nota de corte naquela figura, e não faz mal nenhum, porque ninguém pergunta nada a ele.
:::

::: fold E se um bloco começar no meio de um toque?
Um detector numa linha em funcionamento pega um bloco atrás do outro, e não tem como saber quando alguém vai apertar uma tecla. Só que um toque de 40 ms tem 320 amostras, então, caiam onde caírem os blocos, pelo menos um deles pega 160 amostras ou mais do toque, o que é mais de três quartos do bloco. Uma simulação das dezesseis teclas com força total, com 200 pares de fases sorteadas para cada uma e um bloco que tem 160 amostras do toque e silêncio no resto, lê todas corretamente: os bins da própria tecla ficaram em 69% ou mais, e os outros bins do teclado, em 21% ou menos.
:::

::: fold A DFT no círculo unitário da lição 6
A lição 6 apresentou H(z), o número pelo qual um tom \(z^n\) é multiplicado. Uma gravação tem uma coisa parecida, a transformada z que a lição 6 mencionou: some \(x[n]\, z^{-n}\) para todas as amostras. Faça \(z = e^{j 2\pi k / N}\), um de N pontos igualmente espaçados no círculo unitário, e a soma é exatamente X[k]. Então os bins são N leituras em volta do círculo onde você colocou os seus zeros e polos.

[[diagram:circle-bins]]
:::

## Resumindo

::: recap
- **DTMF:** uma tecla é o tom grave da sua fileira mais o tom agudo da sua coluna.
- A **semelhança** é a distância a que você vai parar quando cada amostra é um passo ao longo de uma **roda de teste** que gira para trás. Para um tom que está em cima de um bin, ela é a mesma onde quer que o ponto tenha começado.
- O **bin** k usa a roda que dá k voltas em N amostras, em k × 8.000 ÷ N Hz. A **DFT** é a lista das N setas X[k], e os comprimentos delas são as semelhanças.
- A **resolução em frequência** é 8.000 ÷ N Hz, então tons próximos pedem um bloco comprido.
- Uma tecla conta quando exatamente uma fileira e uma coluna passam da **nota de corte**.
:::

## Antes de seguir, dê um palpite

::: fold Um bloco de 8 amostras tem um tom de 3.000 Hz de tamanho 1. Quais bins não são zero?
Os bins 3 e 5, com 4 cada um. O bin 5 é o espelho do bin 3, porque 8 − 3 dá 5.
:::

::: fold A mesma tecla chega com metade do volume. O que acontece com as semelhanças dela?
Todas caem pela metade, tanto as dos bins da tecla quanto os respingos, porque todos os passos da caminhada têm metade do comprimento. Já a nota de corte fica onde está, e por isso ela precisa ter margem.
:::

::: fold O bin 20 marca 90%. O tom está em 780,5 Hz?
Não necessariamente. A DFT nunca diz onde um tom está, só o quanto a gravação combina com rodas escolhidas de antemão. Na tecla 5, o tom de 770 Hz faz o bin 20, que é o de 780,5 Hz, marcar 90%, e o bin 19 marcar 32%.
:::

## Achou o bug?

Alguém que trabalha com você escreveu a linha que descobre o bin de cada tom. Ela passa no teste que foi feito, que aperta o 5.

```python
N = 205
for tone in (697, 770, 852, 941):
    k = int(tone * N / 8000)
    print(tone, "Hz -> bin", k)
```

::: fold Mostra aí
`int` corta as casas depois da vírgula em vez de arredondar, então três das quatro fileiras vão para o bin errado, 17, 19 e 21 em vez de 18, 20 e 22 (a de 941 Hz continua no 24). Com o volume no máximo, a tecla 5 ainda é lida corretamente, mas só porque o bin 19 pega 32% do tom de 770 Hz, pouco acima da nota de corte. Com um sinal mais fraco, essa semelhança fica abaixo da nota, e o tom de 697 Hz, a 0,86 de um bin do bin 17, não passa de uns 16%. Use `round`.
:::

## Agora é com você

1. Você quer bins a 50 Hz um do outro. Qual é o tamanho do bloco, e quanto tempo ele dura?
2. Faça a caminhada de 0, −1, 0, 1 contra a roda de teste de 2.000 Hz. Onde você vai parar?
3. Rode o arquivo inicial, que está no alto desta página. Ele disca um número e lê esse número de volta com blocos curtos demais. Mude uma linha, e ache o menor bloco que faz o programa imprimir `done!` (pronto).

::: fold Confira as respostas
**A primeira.** 8.000 ÷ 50 = 160 amostras, que duram 20 ms.

**A segunda.** Dois passos acima. A amostra 1 é −1 quando a roda aponta para baixo, e a amostra 3 é 1 quando ela aponta para cima.

**O arquivo.** É a linha `N = 40`, e o menor bloco que imprime `done!` tem 166 amostras. O programa exige que o número seja lido corretamente, que exista um bin vazio entre tons vizinhos e que o bloco não passe de um toque de 40 ms.
:::

::: fold Para construir: o seu próprio detector de teclas
O método inteiro:

```
function decode(block):
    N = length(block)
    full = N / 2
    para cada um dos 8 tons do teclado:
        k = round(tone * N / 8000)
        share = match(block, k) / full
    se exatamente uma fileira e exatamente uma coluna tiverem share > 0.25:
        devolva a tecla onde elas se cruzam
    devolva nenhuma tecla
```

Um bin custa duas multiplicações por amostra. Quantas são num bloco de 205 amostras, com oito bins? Depois de contar, faça o seu detector dizer o quanto ele tem certeza, e dê a ele duas teclas apertadas ao mesmo tempo.
:::

::: fold A conta, para o detector que você construiu
8 × 205 × 2 = 3.280 multiplicações por bloco.
:::

## Na próxima ligação

O detector lê os números de conta, e o financeiro fica feliz por mais ou menos uma semana. Aí chega a reclamação de que algumas pessoas são transferidas no meio de uma frase. De vez em quando uma voz tem, por acaso, energia num tom de fileira e num tom de coluna ao mesmo tempo, e o seu detector ouve uma tecla que ninguém apertou.

Um toque de verdade tem pouca coisa além dos seus dois tons, mas uma voz tem energia espalhada por todo lado, então dá para separar um do outro olhando todos os bins, de 0 a 102. Cada um desses 103 bins custa 2 multiplicações para cada uma das 205 amostras, o que dá 42.230 por bloco, e, com cerca de 39 blocos por segundo, o total chega a 1,65 milhão. E aqui vai um número de que ninguém tinha precisado até hoje: o chip barato da lição 9 faz apenas cerca de um milhão de multiplicações por segundo.

Então o chip fica mais atrasado a cada ligação. Mas será que são mesmo 1,65 milhão de multiplicações *diferentes*?
