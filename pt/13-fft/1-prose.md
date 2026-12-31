# O detector que não dava conta

## Os dígitos chegam atrasados

O seu detector de teclas não cai mais na conversa das vozes, porque agora ele olha todos os bins antes de acreditar numa tecla. Aí você coloca o detector no chip barato da linha, e aparece um problema novo. Quem liga digita um código, os dígitos certos aparecem, mas aparecem atrasados, e quanto mais comprida a ligação, maior o atraso.

O motivo é pura aritmética. Para olhar todos os bins, o detector precisa de cerca de 1,65 milhão de multiplicações por segundo, e o chip faz mais ou menos um milhão. Nada está quebrado. Só existe mais trabalho do que tempo, e por isso cada segundo de som tem que esperar na fila atrás do segundo anterior.

Dá para comprar um chip mais rápido para cada central. Antes de gastar esse dinheiro, porém, vale perguntar se são mesmo 1,65 milhão de multiplicações *diferentes*.

## Para onde vai o tempo?

Vamos ver com o que o chip está ocupado. A gente vai contar **multiplicações**, um número vezes outro, e mais nada. Num chip como este são elas que tomam tempo, enquanto somar é barato.

Para calcular um bin, você faz a caminhada da lição 12, em que as amostras são emendadas ponta com ponta. Cada amostra vira uma seta que aponta para onde a roda de teste aponta e tem o comprimento da amostra (uma amostra negativa aponta para o lado contrário). Uma seta tem duas partes, o quanto ela anda para a direita e o quanto anda para cima, então montar uma seta custa duas multiplicações.

Um bin de um bloco de 205 amostras pede 205 setas dessas. Já a checagem de voz precisa de todos os bins até 4.000 Hz, do 0 ao 102: uma tecla de verdade tem pouca coisa longe dos seus dois tons, enquanto uma voz tem energia por toda parte, e por isso a checagem soma todo o resto e compara. Um bloco custa então 2 × 103 × 205, ou 42.230 multiplicações, e um bloco novo chega a cada 25,6 ms.

[[diagram:work-grid]]

O chip dá conta de cerca de 61% da grade de um bloco antes da hora em que o próximo bloco chega. O resto fica para depois, e o atraso se acumula.

Agora olhe para essa grade com olhos de programador. São muitas casinhas, mas as setas dentro delas só apontam para um conjunto limitado de direções, que se repetem a cada volta da roda. Seria surpreendente se o chip nunca fizesse a mesma conta duas vezes.

## Quatro amostras na mão

Vamos caçar uma repetição num bloco minúsculo, de quatro amostras. A roda de teste do bin k dá k voltas no bloco, então aqui ela gira para trás k × 90° a cada amostra. (Para trás quer dizer no sentido horário, como na lição 12.) A roda do bin 0 não gira nunca, e a do bin 2 dá meia volta de cada vez.

Pegue a gravação 3, 2, 1, 1, e faça as duas caminhadas:

```text
amostra          x[0]     x[1]     x[2]     x[3]
gravação            3        2        1        1
bin 0 aponta  direita  direita  direita  direita
bin 2 aponta  direita esquerda  direita esquerda
```

O bin 0 termina em 3 + 2 + 1 + 1 = 7 para a direita. O bin 2 termina em 3 − 2 + 1 − 1 = 1.

Veja o que você acabou de somar duas vezes. As setas de x[0] e x[2] são iguais nas duas caminhadas, e juntas dão 4. As setas de x[1] e x[3] dão 3, e a única diferença é que no bin 2 elas apontam para o lado contrário. Então basta somar cada par uma vez, e depois:

- bin 0 = 4 + 3 = 7
- bin 2 = 4 − 3 = 1

Essas duas somas ganham nome. As setas das amostras de número par, somadas uma vez só, são a **parte par** (aqui, 4). As setas das amostras de número ímpar, somadas uma vez só, são a **parte ímpar** (aqui, 3).

::: pencil
Agora a caminhada é sua. A mesma gravação, 3, 2, 1, 1, nos bins 1 e 3. A roda do bin 1 gira um quarto de volta para trás a cada amostra, então ela aponta para a direita, para baixo, para a esquerda e para cima. A roda do bin 3 gira três quartos, o que dá direita, cima, esquerda, baixo.

Caminhe por x[0] e x[2] uma vez, depois por x[1] e x[3] uma vez, e veja se isso basta para os dois bins.

:::: answer Confira
**Parte par:** 3 para a direita, depois 1 passo para a “esquerda” (é o x[2]). Você está 2 à direita, e as duas rodas concordam nisso.

**Parte ímpar, bin 1:** 2 para baixo (x[1]), depois 1 para cima (x[3]). Você está 1 abaixo. No bin 3 as duas setas ficam invertidas, então é 1 acima.

Assim, o bin 1 é 2 à direita e 1 para baixo, e o bin 3 é 2 à direita e 1 para cima: parte par mais parte ímpar, e parte par menos parte ímpar.
::::
:::

Funcionou de novo, e os dois bins custaram pouco mais que um.

## O bin 1 encontra o bin 5

Um bloco de quatro é de brinquedo. Antes de confiar no truque, vamos testar com oito amostras, em que as rodas têm mais direções para escolher. A roda do bin 1 gira 45° para trás a cada amostra. A do bin 5 gira cinco vezes isso, 225°.

::: guess
Em quais amostras, de n = 0 a 7, as duas rodas apontam para o mesmo lado?
- Só em n = 0: É verdade que elas começam juntas. Agora teste n = 2, em que o bin 1 girou 90° e o bin 5 girou 450°.
- Em n = 0 e n = 4: Essas duas funcionam, mas você parou cedo. Teste n = 2.
+ Em todo n par: Nas quatro.
- Em n = 0, e depois nunca mais: Elas parecem diferentes demais para se encontrarem. Teste n = 2, e lembre que 450° é uma volta inteira mais um quarto.
---
Nas amostras 0, 2, 4 e 6 as duas apontam exatamente para o mesmo lado, e nas amostras 1, 3, 5 e 7 apontam exatamente para lados opostos. O bin 5 gira 180° por amostra a mais que o bin 1. Depois de um número par de amostras, essa sobra se acumulou em voltas inteiras, que não mudam nada, e depois de um número ímpar fica faltando meia volta.
:::

[[diagram:shared-arrows]]

::: /guess

## Oito amostras na mão

Agora vamos calcular para valer o bin 1 de um bloco de oito amostras, e tirar o bin 5 do mesmo trabalho. Pegue uma gravação que você já conhece, o tom cortado que o seu amplificador fabricou lá na lição 1: 1, 1, 0, −1, −1, −1, 0, 1.

**As amostras pares** são 1, 0, −1, 0. De uma para a outra passam duas amostras, então a roda do bin 1 anda um quarto de volta: direita, baixo, esquerda, cima. É uma caminhada de quatro amostras, justo a que você fez na lição 12, e ela termina 2 à direita.

**As amostras ímpares** são 1, −1, −1, 1. Elas também ficam a duas amostras uma da outra, então caminhe por elas do mesmo jeito, começando pela “direita”. Você termina 2 à direita e 2 acima.

Só que essa soma ainda está apontando para o lado errado. Cada amostra ímpar chega uma amostra depois da sua vizinha par, e, nesse intervalo, a roda do bin 1 girou mais 45° para trás. Como esses 45° a mais são os mesmos para as quatro, você não precisa refazer nada: pegue a caminhada pronta e gire ela inteira 45° para trás, uma vez só.

[[diagram:odd-walk]]

::: pencil
A parte par é 2 à direita. A parte ímpar, depois de girada, é 2,83 à direita. A roda do bin 5 concorda com a do bin 1 nas amostras pares e aponta para o lado oposto nas ímpares. Quanto dão o bin 1 e o bin 5?

:::: answer Confira
O bin 1 é parte par mais parte ímpar: 2 + 2,83 = **4,83**, apontando para a direita. A roda do bin 5 aponta para o lado oposto em toda amostra ímpar, então ele é parte par menos parte ímpar: 2 − 2,83 = **−0,83**, uma seta de comprimento 0,83 apontando para a esquerda.
::::
:::

Tem uma coisa nessa conta que custa mais do que parece. Montar uma seta a partir de uma amostra custava duas multiplicações, porque uma amostra é um número comum. Já girar a parte ímpar é girar uma seta com outra seta, a da roda, e isso mistura as duas partes de uma com as duas partes da outra. São quatro multiplicações.

[[diagram:multiply-cost]]

Mesmo assim, você paga essas quatro uma vez, e o resultado serve a dois bins. O método rápido inteiro é feito desse pequeno movimento, então vamos dar um nome a ele. Uma **borboleta** gira a parte ímpar com uma seta da roda de teste, depois soma o resultado à parte par para dar o bin k, e subtrai para dar o bin k + N ÷ 2. (N continua sendo o comprimento do bloco.)

[[diagram:butterfly]]

Isso não vale só para os bins 1 e 5, nem só para oito amostras. **Para qualquer N par, o bin k e o bin que fica meio bloco adiante são a soma e a diferença das mesmas duas coisas.** Na fórmula, X[k] é a seta do bin k, E[k] e O[k] são as partes par e ímpar (do inglês *even* e *odd*), e \(W_N^k\) é a seta da roda de teste depois de girar para trás k dos N pedaços de uma volta. (No programa abaixo, a parte ímpar está escrita `2 + 2j`: o j da lição 6 é um quarto de volta, então `2j` quer dizer 2 para cima.)

::: formula
\[ \begin{aligned} \part{bin}{X[k]} &= \part{even}{E[k]} + \part{turned}{\part{wheel}{W_N^{k}}\, \part{odd}{O[k]}} \\ \part{partner}{X[k + N/2]} &= E[k] - W_N^{k}\, O[k] \end{aligned} \]

```python
import cmath

N, k = 8, 1
E = <<even|2>>
O = <<odd|2 + 2j>>
w = <<wheel|cmath.exp(-2j * cmath.pi * k / N)>>
T = <<turned|w * O>>
<<bin|print(round((E + T).real, 2))>>
<<partner|print(round((E - T).real, 2))>>
```

```text
4.83
-0.83
```

- even: A caminhada das amostras pares, somada uma vez só.
  Here: 2 à direita.
- odd: A caminhada das amostras ímpares, antes do giro extra.
  Here: `2 + 2j`, ou seja, 2 à direita e 2 para cima.
- wheel: A seta da roda de teste, girada para trás k das N posições do círculo.
  Here: uma posição de oito, então 45° para trás.
- turned: Uma seta vezes outra. É aqui que vão as quatro multiplicações.
  Here: 2,83, apontando para a direita.
- bin: Some, e você tem o bin k.
  Here: o bin 1.
- partner: Subtraia, e você tem o bin que fica meio bloco adiante.
  Here: o bin 5, sem nenhuma multiplicação nova.
- all: Dois bins a partir de uma parte par, uma parte ímpar e um giro.
:::

::: fold Por que funciona para todo N par e todo k, em cinco passos
**Enunciado.** Seja N par, e sejam E e O as DFTs das amostras de número par e de número ímpar, cada uma com N ÷ 2 amostras. Então, para todo k de 0 a N ÷ 2 − 1:

\[ \begin{aligned} X[k] &= E[k] + W_N^{k} O[k] \\ X[k + N/2] &= E[k] - W_N^{k} O[k] \end{aligned} \]

Primeiro, a notação. A lição 6 apresentou \(e^{j\theta}\), o ponto no ângulo θ do círculo unitário, com os ângulos em radianos: 2π é uma volta inteira, então 45° é 2π ÷ 8. Um giro para trás de um N-ésimo de volta é \(W_N = e^{-j2\pi/N}\).

[[diagram:back-wheel]]

*Prova.*

::: steps
A DFT é
\[ X[k] = \sum_{n=0}^{N-1} x[n]\, W_N^{kn}. \]
Why: é a caminhada da lição 12, uma seta por amostra.

Separe os termos em amostras pares, \(n = 2r\), e ímpares, \(n = 2r + 1\), com r indo de 0 a N ÷ 2 − 1:
\[ \begin{aligned} X[k] &= \sum_r x[2r]\, W_N^{2rk} \\ &\quad + \sum_r x[2r+1]\, W_N^{(2r+1)k} \end{aligned} \]
Why: toda amostra é de um tipo ou do outro, e numa soma a ordem não importa.

Tire o giro extra de dentro da segunda soma:
\[ \begin{aligned} X[k] &= \sum_r x[2r]\, W_N^{2rk} \\ &\quad + W_N^{k} \sum_r x[2r+1]\, W_N^{2rk} \end{aligned} \]
Why: \(W_N^{(2r+1)k} = W_N^{2rk}\, W_N^{k}\), e \(W_N^{k}\) é igual em todos os termos.

As duas somas são DFTs com metade do comprimento, então \(X[k] = E[k] + W_N^{k} O[k]\).
Why: duas posições num círculo de N posições são uma posição num círculo de (N ÷ 2), \(W_N^2 = W_{N/2}\).

Meio bloco adiante, \(E\) e \(O\) dão a volta e se repetem, e \(W_N^{k}\) troca de lado: \(X[k + N/2] = E[k] - W_N^{k} O[k]\).
Why: numa DFT de (N ÷ 2) amostras, o bin k + N ÷ 2 dá uma volta inteira a mais por amostra, então é igual ao bin k. Além disso, \(W_N^{k+N/2} = -W_N^{k}\), porque N ÷ 2 posições são meio círculo.
:::

\(\blacksquare\)

Veja esse “dar a volta e se repetir” numa roda de quatro amostras:

[[diagram:wrap-wheel]]

O livro que este curso segue, *Discrete-Time Signal Processing* (1989), de Oppenheim e Schafer, faz isso no capítulo 9. Lá, as nossas E[k] e O[k] se chamam G[k] e H[k].
:::

## Agora é você quem divide

Hora de colocar a mão nas amostras. O laboratório começa com uma pergunta, e o resto dele abre depois que você responder. Se você acertar três de primeira, é porque já entendeu a borboleta. (Mais abaixo, a fileira “Os oito bins por:” conta o que acontece se você continuar dividindo, que é a nossa próxima parada.)

[[lab]]

## Por que parar numa divisão só?

Vamos contar quanto você economizou. Do jeito simples, todos os oito bins de oito amostras custam 8 bins × 8 amostras × 2, ou 128 multiplicações.

Dividindo uma vez, você fica com duas DFTs de quatro amostras, uma para as pares e outra para as ímpares, a 2 × 4 × 4 = 32 cada. Por cima vêm quatro borboletas, a 4 multiplicações cada. Dá 32 + 32 + 16 = 80, o que é melhor, mas não muito.

Agora repare no que são essas duas coisas menores. Uma DFT de quatro amostras é uma DFT, então dá para dividir ela também. Aliás, você já fez isso: era o 3, 2, 1, 1. Sobram DFTs de duas amostras, que se dividem mais uma vez em amostras soltas, e a DFT de uma amostra é a própria amostra, então não custa nada.

[[diagram:split-tree]]

No fim só restam borboletas, arrumadas em colunas. Uma **camada** é o conjunto das borboletas que juntam DFTs pequenas de um tamanho em DFTs com o dobro desse tamanho.

[[diagram:butterfly-network]]

::: pencil
Agora siga sem desenho. Quantas camadas tem um bloco de 16 amostras, quantas borboletas há em cada uma, e quantas multiplicações isso dá? E com 32 amostras? Compare com a DFT simples, 2 × 16 × 16 e 2 × 32 × 32.

:::: answer Confira
O 16 pode ser cortado ao meio uma vez a mais que o 8, então são quatro camadas de 8 borboletas, 32 no total. Isso dá 128 multiplicações, contra 512. Com 32 são cinco camadas de 16, 80 borboletas, ou seja, 320 multiplicações, contra 2.048.
::::
:::

O padrão vale para qualquer bloco que dê para cortar ao meio até o fim. Cada camada entrega N números, e cada borboleta entrega dois deles, então uma camada tem N ÷ 2 borboletas. Já o número de camadas é o número de vezes que dá para dividir N por 2 até chegar em 1, o que os matemáticos escrevem log₂ N. Para 256, por exemplo, são 8.

Isso tem um nome que você com certeza já ouviu. **Quando N é uma potência de dois, dividir em amostras pares e ímpares, de novo e de novo, até só restarem borboletas, é a FFT**, a transformada rápida de Fourier (*fast Fourier transform*). Ela usa (N ÷ 2) × log₂ N borboletas. A gente conta quatro multiplicações para cada uma, embora os programas de verdade pulem os giros de 0° e 90°, que não custam nada.

Até aqui a economia é modesta. Mas deixe o N crescer.

[[diagram:growth]]

Com 1.024 amostras, a DFT simples precisa de cerca de 2,1 milhões de multiplicações e a FFT de 20.480, mais ou menos cem vezes menos. É por causa dessa diferença que os blocos compridos são calculados com a FFT. A versão mais conhecida se chama [Cooley–Tukey](https://en.wikipedia.org/wiki/Cooley%E2%80%93Tukey_FFT_algorithm), por causa de um artigo de 1965, embora Gauss já tivesse tido a ideia por volta de 1805, enquanto calculava as órbitas de asteroides.

::: fold Por que as entradas da rede chegam embaralhadas
Cada divisão manda as amostras pares para cima e as ímpares para baixo, então, depois de todas as divisões, as amostras estão numa ordem nova: 0, 4, 2, 6, 1, 5, 3, 7. Existe uma regrinha bonita para essa ordem. Numere os lugares da fila a partir de 0, escreva o número do lugar em binário e leia de trás para a frente. O lugar 1 é 001, que ao contrário dá 100, ou seja, 4, e por isso a amostra 4 vai para o lugar 1. O nome disso é ordem de bits invertidos (*bit-reversed order*).

[[diagram:bit-reverse]]
:::

## 205 não se divide ao meio

De volta à sua linha, onde existe um porém. A FFT corta o bloco ao meio, corta ao meio outra vez e continua até chegar em 1. O seu bloco tem 205 amostras, e 205 = 5 × 41. Não dá para cortar ao meio nem uma vez.

Então o bloco precisa mudar, e a próxima potência de dois é 256. Será que o detector continua bom? A lição 12 diz o que conferir. Os bins ficam mais próximos, a 8.000 ÷ 256 = 31,25 Hz um do outro, e o bloco dura 32 ms, ainda menos que o toque de tecla mais curto, de cerca de 40 ms.

[[diagram:bins-256]]

Cada tom do teclado tem o seu próprio bin, com um bin vazio entre os vizinhos. Com a nota de corte de 25% da lição 12, as dezesseis teclas foram lidas corretamente em todas as fases iniciais que a gente testou, numa linha limpa, com volume máximo e com o bloco inteiro dentro do toque. Os dois bins da própria tecla chegam a pelo menos 77% de uma semelhança completa, e nenhum outro bin do teclado passa de 15%.

Agora o orçamento. O chip faz um milhão de multiplicações por segundo, e um bloco de 256 amostras dura o bastante para 32.000 delas. Quanto custa um bloco? Pare de dividir onde quiser e conte duas coisas:

- cada DFT pequena que você não dividiu custa 2 × tamanho × tamanho (uma de uma amostra só não custa nada),
- cada divisão que você fez acrescentou uma camada de 128 borboletas, a 4 multiplicações cada.

Tem uma diferença em relação a antes: daqui para a frente a gente conta todos os 256 bins, os espelhados incluídos, enquanto o seu detector antigo parava no bin 102. Sem divisão nenhuma, isso dá 131.072. (Deixar os espelhados de fora daria mais ou menos a metade, 66.048, o que ainda é o dobro do orçamento.)

[[diagram:budget]]

Com duas divisões ainda não cabe, porque são 33.792. Com três a conta cabe no orçamento, com 17.920. Indo até o fim são 1.024 borboletas, 4.096 multiplicações, cerca de um oitavo do que o chip consegue fazer.

## Faça o detector dar conta

Aqui está o seu chip, com alguém na linha digitando um código. Você controla o comprimento do bloco e o número de divisões. O medidor mostra quanto custa um bloco, numa escala em que cada marca com número vale dez vezes a anterior, e a marca tracejada é o que o chip consegue fazer antes de o próximo bloco chegar.

Você terminou quando o medidor não passar da marca e os dígitos aparecerem na hora em que são digitados. Depois da sua central, há outras esperando, com chips mais rápidos e mais lentos.

[[lab-act2]]

::: broccoli
Ainda passou da marca? Primeiro confira o comprimento do bloco, porque 205 não se divide. Depois conte as duas coisas da lista acima para o número de divisões em que você está.
:::

::: questions
**A gente perdeu precisão para ganhar velocidade?** Não. A FFT não é uma DFT mais grosseira. Ela calcula exatamente os mesmos N números numa ordem mais esperta. Num teste com 256 amostras aleatórias, as duas diferiram em cerca de 0,000000000002, que é arredondamento nas últimas casas.

**Então ela ouve melhor?** Também não. Os bins continuam a 8.000 ÷ N um do outro. A diferença é que as respostas ficam prontas antes de o próximo bloco chegar.
:::

## Precisa mesmo de todos os bins?

Uma colega, que acompanhou tudo, faz uma observação: “O seu primeiro detector só olhava oito bins. Tem máquina que só precisa ouvir teclas, então por que pagar por todos?”

Não precisa pagar. Nos seus blocos antigos de 205 amostras, calcular apenas oito bins do jeito da DFT simples custa 3.280. Além disso, dá para calcular cada um desses bins por cerca de metade do preço, com um filtro que você quase já sabe construir.

Lembre da lição 6. Um **polo** é um ponto em que a parte de baixo do H(z) de um filtro vale zero, e um polo bem em cima do círculo unitário faz o filtro ficar soando para sempre no tom daquele ponto. Foi por isso que você deixou os seus polos do lado de dentro. Agora quebre a regra de propósito: coloque um polo exatamente no ponto do bin k, mais o polo espelhado, como todo filtro de verdade precisa. Um tom no bin k empurra esse filtro exatamente no ritmo em que ele quer soar, e um tom bem próximo faz quase o mesmo, como quem empurra um balanço sempre na hora certa, e a saída do filtro vai crescendo. Já um tom em outro ritmo empurra contra o balanço tantas vezes quanto a favor.

A figura mostra isso com o bin 20, o bin de 770 Hz, recebendo a tecla 5.

[[diagram:goertzel-swing]]

Um filtro assim não é estável, e aqui isso não importa. Você roda o filtro por um bloco, lê o resultado e começa de novo do zero. Só precisa das duas últimas saídas dele.

::: formula
\[ \begin{aligned} s[n] &= \part{new}{x[n]} + \part{cos}{2\cos(2\pi k / N)}\, \part{one}{s[n-1]} - \part{two}{s[n-2]} \\ |X[k]| &= \part{len}{\left| s[N-1] - \part{back}{W_N^{k}}\, s[N-2] \right|} \end{aligned} \]

```python
import cmath, math

N, k = 205, 20
step = 2 * math.pi * k / N
c = <<cos|2 * math.cos(step)>>
s1 = s2 = 0
for n in range(N):
    t = 2 * math.pi * n / 8000
    x = <<new|math.cos(770 * t)>>
    x <<new|+= math.cos(1336 * t)>>
    s = <<new|x>> + c * <<one|s1>> - <<two|s2>>
    s1, s2 = s, s1
back = <<back|cmath.exp(-1j * step)>>
print(round(<<len|abs(s1 - back * s2)>>, 1))
```

```text
91.8
```

- new: A amostra que acabou de chegar.
  Here: a tecla 5, 770 Hz mais 1.336 Hz.
- cos: O dobro de quanto o polo está à direita do centro. É um número comum, calculado uma vez só.
  Here: o bin 20 fica 35,1° para cima, então o número é 1,636.
- one: A saída de uma amostra atrás, vezes esse número. É a única multiplicação por amostra.
  Here: ela cresce conforme o filtro vai soando mais forte.
- two: A saída de duas amostras atrás, subtraída.
  Here: somar e subtrair não custam nada na nossa contagem.
- back: Depois da última amostra, uma seta da roda de teste.
  Here: 35,1° para trás.
- len: Gire a penúltima saída com essa seta, subtraia da última e meça o comprimento.
  Here: 91,8, a mesma semelhança que a DFT encontra no bin 20.
- all: Deixe soar por um bloco, e um pequeno passo final transforma o som que ficou no bin.
:::

Esse é o [algoritmo de Goertzel](https://en.wikipedia.org/wiki/Goertzel_algorithm): um filtro com um par de polos no círculo unitário, no ponto de um bin, rodado por N amostras, cujas duas últimas saídas dão aquele bin.

::: fold De onde vem o número 2 cos
Chame de p o ponto do bin k no círculo unitário, e de \(\bar p\) o espelho dele. A parte de baixo do H(z), com um polo em cada um, é

\[ \left(1 - p\, z^{-1}\right)\left(1 - \bar p\, z^{-1}\right) = 1 - \left(p + \bar p\right) z^{-1} + p \bar p\, z^{-2} \]

Em \(p + \bar p\), as partes para cima e para baixo se cancelam e as partes para a direita se dobram, o que dá \(2\cos\) do ângulo. Já \(p \bar p\) multiplica duas setas de comprimento 1 em ângulos opostos, então vale 1. A parte de baixo é \(1 - 2\cos(2\pi k / N)\, z^{-1} + z^{-2}\). Lido como realimentação, do jeito que você leu o filtro notch na lição 6, isso é a linha do s[n] ali em cima.
:::

::: fold Por que as duas últimas saídas dão exatamente o bin
**O que os dois polos fazem.** Cada amostra que chega dá partida em duas setinhas: a seta direta gira para a frente no ângulo de p a cada passo, e a seta espelhada gira para trás. Elas são espelhadas, como as da lição 6, então as partes para cima e para baixo se cancelam e s continua sendo um número comum. A caminhada da DFT tem só uma seta por amostra, por isso a gente quer se livrar de uma das duas.

**O menor caso.** Pegue o bin 1 de quatro amostras. O polo fica um quarto de círculo para cima, 2 cos 90° é 0, e a regra é apenas s[n] = x[n] − s[n − 2]. Dê a ela um único 1 e depois zeros, e ela fica soando 1, 0, −1, 0.

Agora tire de cada saída a saída anterior, girada um quarto de volta para trás (isso é o \(\bar p\), apontando para baixo). Chame o resultado de y[n] = s[n] − \(\bar p\) s[n − 1]. Ele dá direita, cima, esquerda, baixo: uma seta só, girando para a frente. A seta espelhada sumiu.

**As suas quatro amostras.** Passe 3, 2, 1, 1 pela regra, e s é 3, 2, −2, −1. Só o último y interessa: o último s, −1, menos “baixo vezes −2”, que é 2 para cima. Sobra 1 à esquerda e 2 para baixo. O bin 1 era 2 à direita e 1 para baixo. O comprimento é o mesmo, só que girado.

**Por que sempre funciona.** Como \(p + \bar p = 2\cos\) e \(p \bar p = 1\), a regra de dois polos pode ser rearrumada como

\[ y[n] = p\, y[n-1] + x[n] \]

Ou seja, a cada passo y gira para a frente no ângulo de p e soma a amostra nova. Depois da última, a amostra m girou para a frente N − 1 − m vezes. Isso é o mesmo que girar essa amostra para trás m vezes, que é o que a DFT faz, e depois girar a caminhada inteira para a frente N − 1 vezes. Girar uma caminhada inteira não muda o comprimento dela.

[[diagram:goertzel-final]]
:::

Vamos fazer a conta. É uma multiplicação por amostra, porque \(2\cos\) é um número comum e cada saída também, mais duas no final para transformar s[N − 2] numa seta. Oito bins de 205 amostras custam 8 × 207 = 1.656, cerca de metade do que a DFT simples gasta. (O seletor de detector do laboratório, que aparece quando a sua linha passa a dar conta, mostra isso no mesmo medidor.)

Mas Goertzel não ganha da FFT em tudo, porque Goertzel paga por cada bin, e a FFT paga uma vez por todos. Para comparar os dois, a gente precisa passar para 256 amostras, o comprimento que a sua FFT exige. Ali um bin de Goertzel custa 258, e a FFT, 4.096 pelo pacote todo.

[[diagram:crossover]]

As duas curvas se cruzam em cerca de 16 bins. Abaixo disso, use Goertzel, e muitos detectores de teclado fazem assim. (Uma FFT que aproveita o fato de as amostras serem números comuns faz mais ou menos metade do trabalho, então com ela as curvas se cruzam em menos bins.) A sua linha quer todos os bins, para descartar vozes, então ela roda a FFT. Para ficarem curtos, os programas desta lição deixam essa checagem de voz de fora e só leem as teclas.

## Resumindo

::: recap
- Bins separados por meio bloco dividem o trabalho: a **parte par** é a mesma nos dois, e a **parte ímpar** só troca mais por menos.
- Uma **borboleta** gira a parte ímpar com uma seta da roda de teste, depois soma para dar o bin k e subtrai para dar o bin k + N ÷ 2.
- A **FFT** divide até o fim: (N ÷ 2) × log₂ N borboletas. Essa versão precisa que N seja uma potência de dois, e dá exatamente a DFT.
- O seu detector passou de 205 amostras para 256, e de 42.230 multiplicações por bloco para 4.096.
- **Goertzel** tira um bin de um filtro que fica soando, e ganha quando você só precisa de poucos.
:::

## Antes de seguir, dê um palpite

::: fold Toda amostra de número ímpar num bloco de 8 amostras é zero. O que dá para dizer sobre os oito bins?
A parte ímpar é zero em todos os bins, então o bin k e o bin k + 4 são os dois iguais à parte par. A segunda metade da lista repete a primeira.
:::

::: fold Com 1.024 amostras, a partir de quantos bins a FFT ganha de Goertzel?
A FFT custa 20.480. Um bin de Goertzel custa 1.024 + 2 = 1.026. A divisão 20.480 ÷ 1.026 dá um pouco menos de 20, então de 20 bins para cima a FFT ganha.
:::

::: fold Dá para rodar uma FFT num bloco de 100 amostras?
Não esta. O 100 vira 50 e depois 25, e aí para. Dá para dividir duas vezes e fazer quatro DFTs simples de 25 amostras, o que já economiza bastante, mas não são borboletas até o fim. (Existem FFTs para outros comprimentos, feitas com a mesma ideia e divisões de outros tamanhos.)
:::

## Achou o bug?

Uma colega escreve a própria FFT e testa com um sinal constante. O teste passa.

```python
import cmath

def fft(x):
    N = len(x)
    if N == 1:
        return x
    h = N // 2
    E, O = fft(x[:h]), fft(x[h:])
    w = -2j * cmath.pi / N
    r = range(h)
    T = [cmath.exp(w * k) * O[k]
         for k in r]
    return ([E[k] + T[k] for k in r]
          + [E[k] - T[k] for k in r])

X = fft([1] * 8)
print([round(abs(v), 2) for v in X])
```

::: fold Mostra aí
O programa divide em **primeira metade e segunda metade**, `x[:h]` e `x[h:]`, quando a borboleta precisa das **amostras pares e ímpares**, `x[0::2]` e `x[1::2]`. Um sinal constante não revela a diferença, porque toda amostra é igual a todas as outras. Por isso o programa imprime 8 no bin 0 e nada nos outros, como deveria. Com um tom, os bins ficam errados. Teste uma transformada com alguma coisa que varia, e compare com a DFT simples.
:::

## Agora é com você

1. Caminhe pela gravação 1, 4, 1, 2 para os bins 0 e 2. Some a parte par e a parte ímpar uma vez só.
2. De quantas multiplicações precisa uma FFT de 2.048 amostras?
3. Rode o arquivo inicial, no alto desta página. Ele disca um número e não dá conta. Mude duas linhas até aparecer done (“pronto”), usando um bloco cujo tamanho seja uma potência de dois.

::: fold Confira as respostas
**A primeira.** A parte par é 1 + 1 = 2, e a parte ímpar é 4 + 2 = 6. O bin 0 é 8, e o bin 2 é −4, ou seja, 4 à esquerda.

**A segunda.** O 2.048 se divide ao meio 11 vezes, então são 1.024 × 11 borboletas, a 4 multiplicações cada: 45.056. A DFT simples precisaria de mais de 8 milhões.

**O arquivo.** Uma resposta é `N = 256` com `SPLITS = 8`, que divide até o fim, embora 3 já bastem para este chip. Mudar só o `SPLITS` não faz efeito nenhum com 205 amostras.
:::

::: fold Construa a sua própria FFT
O método inteiro:

```
função fft(x):
    se comprimento(x) == 1:
        devolva x
    E = fft(amostras pares de x)
    O = fft(amostras ímpares de x)
    para k de 0 até comprimento(x) / 2 - 1:
        T = roda(k) * O[k]
        X[k] = E[k] + T
        X[k + comprimento(x) / 2] = E[k] - T
    devolva X
```

Ela custa (N ÷ 2) × log₂ N borboletas. Agora escreva em Python. Os testes são bins que você calculou na mão: dois das oito amostras e um das quatro.

```python
import cmath

def fft(x):
    ...

X = fft([1, 1, 0, -1, -1, -1, 0, 1])
assert round(X[1].real, 2) == 4.83
assert round(X[5].real, 2) == -0.83
Y = fft([3, 2, 1, 1])
assert round(Y[1].real, 2) == 2
assert round(Y[1].imag, 2) == -1
```
:::

::: fold Um jeito de escrever
```python
import cmath

def fft(x):
    N = len(x)
    if N == 1:
        return x
    E, O = fft(x[0::2]), fft(x[1::2])
    w = -2j * cmath.pi / N
    T = [cmath.exp(w * k) * O[k]
         for k in range(N // 2)]
    p = list(zip(E, T))
    return ([e + t for e, t in p]
          + [e - t for e, t in p])

X = fft([1, 1, 0, -1, -1, -1, 0, 1])
print(round(X[1].real, 2))
print(round(X[5].real, 2))
```
:::

## Na próxima ligação

Agora o detector dá conta, ao vivo, no chip barato. Antes de ele ir para todas as centrais, a equipe de operações pede uma pequena mudança: como alguns clientes falam muito fraco, será que a nota de corte podia descer de 25% para 12%? Parece inofensivo, e você concorda.

Por uma semana, tudo vai bem. Aí um 4 digitado com volume alto começa a ser jogado fora, porque o bin de outra fileira do teclado passa da nova nota de corte junto com o bin do próprio 4, e para o seu detector isso são duas teclas ao mesmo tempo. Enquanto isso, numa linha rural comprida, as teclas fracas não entram de jeito nenhum, embora você consiga ver todas com clareza numa tela que desenha todos os bins.

Você já encontrou o respingo na lição 12, e ele parecia bem-comportado. Até onde ele consegue chegar de verdade, e será que dá para fazer ele parar?
