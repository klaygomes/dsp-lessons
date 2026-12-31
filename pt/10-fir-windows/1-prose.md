# O fantasma na varredura

## Um fantasma na linha de banda larga

Lembra da linha de banda larga da lição 5? Para uma ligação dela chegar à sua linha, primeiro um filtro tem que remover tudo o que está acima de 4.000 Hz, e depois você fica com uma amostra sim, outra não. Uma engenheira de testes acabou de conferir o serviço, tocando um tom que sobe dali até 8.000 Hz. Do seu lado não deveria dar para ouvir nada, mas o que aparece é um fantasma bem fraco do tom dela, *descendo* pelo meio das vozes.

Um filtro desses é o **passa-baixas** da lição 5, que deixa passar os tons graves e remove os agudos. Já um tom que desliza sem parar de uma altura para outra se chama **varredura** (*sweep*), e a dela leva dez segundos. Ela começa com um pio curtinho bem no topo da sua linha, que daria para ignorar como coisa de quem está no limite. Só que o fantasma não para aí. Enquanto desce, ele cresce, some e cresce de novo, e depois daquele primeiro pio ainda chega a 9% da força do tom dela. As ligações de verdade mostram um segundo sintoma: a parte mais aguda de uma voz de banda larga chega à sua linha 9% *mais alta* do que saiu.

Você já consegue explicar por que o fantasma desce. A lição 5 mostrou que, ficando com uma amostra sim, outra não, um tom entre 4.000 e 8.000 Hz vira um alias em 8.000 menos a frequência dele, então uma varredura que sobe aparece descendo. Mas por que alguma coisa consegue atravessar o filtro? Por que ela vem em ondas? E como um filtro que só multiplica e soma consegue deixar um tom mais alto do que ele era?

O filtro é um que a equipe da ponte tirou da prateleira. A lição 5 contou de onde vinham os números dele (uma receita de um degrau perfeito, interrompida depois de um tempo) e deixou a receita para depois. Então vamos montar esse filtro de novo, do zero, incluindo a receita.

## A roda, com o dobro de amostras

Na linha de banda larga, o círculo unitário da lição 6 muda em um número só. São 16.000 amostras por segundo, então o ponto de um tom gira 360° × tom ÷ 16.000 de uma amostra para a outra. Vamos chamar esse ângulo de **passo** do tom. Com isso, 4.000 Hz fica a um quarto de volta, lá no alto, e 8.000 Hz, o máximo que essa linha carrega, fica a meia volta, na ponta esquerda.

Assim, o que a gente quer do filtro é fácil de dizer: guardar o quarto de cima à direita da roda e remover o de cima à esquerda. A metade de baixo dá para ignorar, porque ela só guarda as setas espelhadas da lição 6. (Um tom de verdade são duas setas de meio tamanho girando em sentidos opostos, a seta direta e a seta espelhada, e a espelhada não conta nada de novo.)

[[diagram:wheel16k]]

Desenhado como a resposta em frequência da lição 3, com o ganho em cada tom de 0 a 8.000 Hz, esse desejo é um degrau: fica em 1 até 4.000 Hz, cai de uma vez para 0 e continua ali. A lição 4 chamou de **frequência de corte** o tom em que um filtro passa de guardar para remover. Nesta lição a gente vai medir essa frequência onde o ganho vale 0,5, na metade do degrau, então o nosso fica em 4.000 Hz.

[[diagram:cutoff]]

## O filtro perfeito

Um passa-baixas com ganho exatamente 1 para todo tom abaixo da frequência de corte e exatamente 0 para todo tom acima se chama **passa-baixas ideal**. Que cara ele teria em forma de programa?

Um filtro sem realimentação é só uma lista de números. Você multiplica a amostra mais nova pelo primeiro, a amostra anterior pelo segundo, e assim por diante, e soma tudo. A lição 9 chamou esses números fixos de coeficientes (a lição 5 chamava de pesos), e a gente vai escrever h[0], h[1], h[2], sendo que h[n] multiplica a amostra de n amostras atrás. A letra h não está aí por acaso. Se você mandar um único estalo, o que sai, uma amostra por vez, é a própria lista, então esses coeficientes são a resposta ao impulso da lição 2.

Por isso ele se chama **filtro FIR** (de *finite impulse response*, resposta ao impulso finita): sem realimentação, a lista sai inteira e depois acaba.

[[diagram:fir]]

Daqui para a frente fica mais prático contar a partir do meio: o coeficiente do meio é h[0], os vizinhos dele são h[1] e h[−1], e assim por diante, para os dois lados.

Agora, que números fazem o degrau perfeito? Aí vai a receita para uma frequência de corte de 4.000 Hz com 16.000 amostras por segundo, e por enquanto você confia em mim (a conta vem mais para a frente). Ela mede os ângulos nos radianos da lição 6, em que uma volta inteira é 2π, então π/2 é um quarto de volta. O sen que aparece nas fórmulas é o seno (no código ele se escreve `sin`): quanto o ponto está acima ou abaixo do meio da roda depois de girar esse tanto.

::: formula
\[ h[n] = \part{share}{\frac{\part{sine}{\operatorname{sen}\big(\part{angle}{\pi n / 2}\big)}}{\pi n}} \]

```python
import math

n = 3
angle = <<angle|math.pi * n / 2>>
h = <<share|<<sine|math.sin(angle)>> / (math.pi * n)>>
print(round(h, 4))
```

```text
-0.1061
```

- angle: Conte um quarto de volta para cada posição que se afasta do meio.
  Here: n vale 3, então são três quartos de volta, 270°.
- sine: Veja quanto o ponto está acima ou abaixo do meio depois desse giro.
  Here: em 270° o ponto está bem embaixo, então o seno é −1.
- share: Divida por π vezes n, o que deixa menores os coeficientes mais afastados.
  Here: −1 ÷ 9,42 dá −0,1061.
- all: Esse é o coeficiente que fica n posições depois do meio. O que fica n posições antes sai igual.
:::

Tem um lugar em que a receita quebra. Em n = 0 ela pede 0 ÷ 0, então o coeficiente do meio ganha um valor só dele, h[0] = 0,5. É o valor médio do degrau, já que metade dos tons passa.

::: pencil
Calcule h[1], h[2] e h[5] pela receita.

:::: answer Confira
h[1] é 1 ÷ π, ou seja, 0,3183. h[2] é 0, porque depois de dois quartos de volta o ponto está no meio, com seno 0. Depois de cinco quartos de volta ele está no alto outra vez, então h[5] é 1 ÷ (5π), ou 0,0637.
::::
:::

[[diagram:ideal]]

Todo coeficiente par, tirando o do meio, é zero, o que poupa trabalho. O problema é que a lista se estende para os dois lados, então ela pede amostras que ainda não chegaram, e além disso não acaba nunca. Os coeficientes ímpares encolhem como 1 ÷ n, ou seja, devagar: em n = 101 um deles ainda vale 0,0032, e em n = 1.001 vale 0,0003. O seu filtro perfeito precisa de infinitas multiplicações a cada amostra.

## A lista cortada

Então você faz o que a equipe da ponte fez: guarda os 31 coeficientes do meio, de n = −15 até 15, e joga o resto fora. Guardar só um pedaço da lista de um filtro e zerar o resto se chama **truncamento**.

Precisar de amostras que ainda não chegaram se resolve fácil. Você atrasa tudo em 15 amostras, cerca de 0,94 milissegundo, e como a lista é a mesma lida de qualquer uma das pontas, todo tom chega com o mesmo atraso, que é a fase linear da lição 8.

O tom mais fácil para procurar estragos é o de 0 Hz. Mande 1, 1, 1, 1 para o filtro, e cada saída é a soma dos coeficientes, que na lista ideal dá exatamente 1. Na nossa, só somamos os que sobraram.

[[predict-zero]]

Logo o primeiro par já passa de 1 e vai a 114%. O seguinte puxa o total de volta para baixo, a 92%, e assim vai, pulando de um lado para o outro, cada balanço menor que o anterior. Com os 31 coeficientes, o tom de 0 Hz sai com 98%.

::: fold Os nove totais numa tabela
| coeficientes guardados | par somado | total acumulado = ganho em 0 Hz |
|---|---|---|
| 1 (n = 0) | | 0,5000 |
| 3 (até ±1) | +0,6366 | 1,1366 |
| 7 (até ±3) | −0,2122 | 0,9244 |
| 11 (até ±5) | +0,1273 | 1,0517 |
| 15 (até ±7) | −0,0909 | 0,9608 |
| 19 (até ±9) | +0,0707 | 1,0315 |
| 23 (até ±11) | −0,0579 | 0,9737 |
| 27 (até ±13) | +0,0490 | 1,0226 |
| 31 (até ±15) | −0,0424 | 0,9802 |

Os totais foram somados antes de arredondar, então o último algarismo de uma fileira pode diferir em um.
:::

[[diagram:truncation]]

Para os outros tons, a gente precisa ver o que um par de coeficientes faz, e a lição 6 já adiantou quase todo o serviço. Um tom é uma seta girando, e o passo dele é o ângulo que ela gira a cada amostra: 45° para 2.000 Hz nesta roda. O coeficiente h[m] trabalha na entrada de m amostras atrás, que é a seta voltada m passos para trás. O parceiro dele, h[−m], trabalha na entrada de m amostras à frente, a seta girada para a frente. Os dois coeficientes são iguais, então juntos eles somam uma seta e o espelho dela. As partes para cima e para baixo se cancelam, e o que sobra fica deitado.

[[diagram:pair-cosine]]

Qual é o comprimento dessa parte deitada? Para isso serve o cosseno, o parceiro do seno: é a posição do ponto da esquerda para a direita, que vale 1 antes de girar, 0 depois de um quarto de volta e −1 depois de meia volta. O par dá \(2\,h[m]\cos(m \times \text{passo})\), um número comum, que pode ser positivo ou negativo. Para achar o ganho do filtro num tom, você pega o coeficiente do meio e soma o que cada par dá.

::: formula
\[ \text{ganho} = \part{middle}{h[0]} + \part{sum}{\sum_{m=1}^{15}} \part{pair}{2\,h[m]\,\part{flat}{\cos(m \times \part{turn}{\text{passo}})}} \]

```python
import math

def h(m):
    if m == 0:
        return 0.5
    top = math.sin(math.pi * m / 2)
    return top / (math.pi * m)

turn = <<turn|2 * math.pi * 3500 / 16000>>
gain = <<middle|h(0)>>
<<sum|for m in range(1, 16):>>
    <<sum|gain += <<pair|2 * h(m) * <<flat|math.cos(m * turn)>>>>>>
print(round(gain, 3))
```

```text
1.09
```

- turn: Escolha um tom e descubra o passo dele, quanto ele gira por amostra. (O código conta a volta inteira como 2π, porque é isso que o `math.cos` espera.)
  Here: o passo de 3.500 Hz é 78,75°.
- flat: O coeficiente número m olha a m amostras de distância, então a seta girou m vezes mais. Pegue a posição dela da esquerda para a direita.
  Here: para m = 1 é cos 78,75°, que dá 0,195.
- pair: Multiplique pelo coeficiente, duas vezes, uma para cada parceiro.
  Here: 2 × 0,3183 × 0,195 dá 0,124.
- sum: Faça isso com todos os pares que você guardou e some.
  Here: m vai de 1 a 15.
- middle: O coeficiente do meio não tem parceiro. Ele trabalha na amostra do meio, então não há o que girar, e ele conta uma vez só, do jeito que está.
  Here: 0,5.
- all: O ganho em qualquer tom é o coeficiente do meio mais um cosseno para cada par.
:::

É por isso que a voz saía alta demais: em 3.500 Hz o ganho é 1,09.

Cada um desses cossenos, acompanhado por todos os tons, é uma curva que sobe e desce. Vamos chamar cada uma de **ondinha**, ou seja, um cosseno sozinho. (Não são as ondinhas da lição 8, que eram as oscilações do som dentro de uma rajada. Estas são curvas do ganho ao longo dos tons.)

Tem um tom especial. Na frequência de corte, 4.000 Hz, o passo é 90°, e cos(m × 90°) é zero para todo m ímpar. Os coeficientes pares já eram zero, então só o do meio sobrevive, e o ganho é exatamente 0,5 com qualquer comprimento. Todo filtro truncado desse jeito deixa passar metade do tom da frequência de corte, e daí vem o pio bem no começo da varredura.

Agora experimente outros comprimentos. O laboratório pede primeiro um palpite, e depois o controle deslizante e a varredura começam a funcionar. A curva é o ganho em cada tom, e a tira embaixo dela desenha a varredura da engenheira do jeito que chega à sua linha, mais grossa onde está mais alta. Dá para ouvir também, com o filtro ligado ou desligado.

[[lab]]

## Acima de um e abaixo de zero

Você viu a curva passar de 1 pouco antes do degrau e mergulhar abaixo de 0 logo depois dele. Esse sobe e desce em volta do degrau, que aparece quando você soma só parte das ondinhas, é aquela **ondulação** (*ripple*) da lição 5, e cada lombada ou mergulho dele também é uma ondulação. Um ganho abaixo de zero parece bobagem, até você lembrar que o ganho é uma soma de cossenos, e cosseno pode ser negativo. Um ganho de −0,09 quer dizer que 9% do tom atravessa o filtro de cabeça para baixo.

Agora dá para conferir as anotações da engenheira com o seu filtro. Ela anotou onde ouviu cada coisa e com que volume, e a lição 5 diz qual tom de entrada vai parar ali:

| ouvido em | volume | tom de entrada | ganho |
|---|---|---|---|
| 4.000, o pio | 50% | 4.000 | 0,500 |
| 3.500, a onda mais alta | 9% | 4.500 | −0,090 |
| 3.000 | 5% | 5.000 | 0,050 |
| 1.000 | 2% | 7.000 | 0,021 |
| 3.500, as vozes | 109% | 3.500 | 1,090 |

Em todas as fileiras, o volume é o tamanho do ganho, sem o sinal de menos.

Olhe o tom de 4.500 Hz, cujo passo é de 101,25°. O coeficiente do meio dá 0,5, e depois todos os pares puxam para o outro lado, −0,124, −0,118, −0,106 e assim até −0,008, até gastarem o 0,5 inteiro e irem um pouco além.

[[diagram:pair-bars]]

E as ondas, separadas por pouco mais de um segundo? Entre uma onda de volume e a seguinte, o ganho precisa cruzar o zero, indo de positivo para negativo ou o contrário. Isso acontece perto de 4.306, 4.778 e 5.267 Hz, e continua mais ou menos a cada 500 Hz. A varredura sobe 400 Hz por segundo, então leva pouco mais de um segundo para ir de um ponto de silêncio ao próximo.

[[diagram:sweep-ghost]]

No fim das contas, as três perguntas têm a mesma resposta. O truncamento deixou uma ondulação no degrau: acima de 1 de um lado, o que deixa as vozes mais altas, e em volta de 0 do outro, o que cria o fantasma.

## Então é só usar mais coeficientes?

Guardar mais coeficientes parecia funcionar em 0 Hz. Perto do degrau, porém, você viu a lombada chegar mais perto da frequência de corte e ficar mais estreita, mas continuar passando cerca de 9% do degrau.

Esse excesso que não diminui é o **fenômeno de Gibbs**: quando você soma só algumas das ondinhas que formam um degrau, a soma passa dele em cerca de 9% do tamanho dele, não importa quantas você guarde. O valor exato é 8,95%. O nome vem de Josiah Willard Gibbs, que descreveu o efeito em 1899, apesar de [Henry Wilbraham já ter feito a conta em 1848](https://en.wikipedia.org/wiki/Gibbs_phenomenon) sem quase ninguém notar.

[[diagram:gibbs]]

Quem projeta filtros não costuma falar em vazamento de 9%. A conta deles é em **decibéis**, escritos dB, que são 20 × log10 do tamanho do ganho, ou seja, do ganho sem o sinal. (O log10 de um número é a potência de dez que dá esse número, então o log10 de 0,01 é −2.) Cada fator de dez vale 20: um ganho de 10% é −20 dB, 1% é −40 dB e 0,1% é −60 dB. O vazamento de Gibbs fica em mais ou menos −21 dB.

\[ \text{dB} = 20 \log_{10}(\text{tamanho do ganho}) \]

[[diagram:decibels]]

::: questions
**Então um filtro mais comprido não é uma cópia melhor do ideal?** Ele acerta em mais tons, porque as ondulações se apertam perto do degrau e morrem mais cedo. O que ele não consegue é encurtar a mais alta delas.
:::

Se não é o comprimento, o que decide o tamanho desse excesso? Para responder, a gente precisa saber de onde vem a receita.

## De onde vêm os coeficientes

Com o que vem agora, você transforma qualquer curva de ganho que quiser na lista (sem fim) de coeficientes que produz essa curva, e não fica preso aos formatos que outra pessoa já calculou. O livro que este curso segue, *Discrete-Time Signal Processing* (1989), de Oppenheim e Schafer, trata desse método no capítulo 7. A regra é curta: **cada coeficiente é a média, sobre todos os tons, do ganho que você quer vezes a ondinha desse coeficiente.**

\[ h[m] = \text{média de } \big(\text{ganho} \times \cos(m \times \text{passo})\big) \]

Experimente em miniatura, com duas ondinhas, cos(passo) e cos(3 × passo), e só quatro tons:

| passo | 22,5° | 67,5° | 112,5° | 157,5° |
|---|---|---|---|---|
| ondinha 1 | 0,92 | 0,38 | −0,38 | −0,92 |
| ondinha 3 | 0,38 | −0,92 | 0,92 | −0,38 |
| 1 × 3 | 0,35 | −0,35 | −0,35 | 0,35 |
| 1 × 1 | 0,85 | 0,15 | 0,15 | 0,85 |

Tire a média das duas últimas fileiras. Duas ondinhas diferentes multiplicadas dão média 0, e uma ondinha multiplicada por ela mesma dá média 0,5.

::: pencil
Uma curva é feita de uma quantidade A da ondinha 1 e de uma quantidade qualquer da ondinha 3. Nos quatro tons ela vale 4,46, −0,32, 0,32 e −4,46. Multiplique a curva pela ondinha 1 e tire a média. Quanto vale A?

:::: answer Confira
Os produtos são mais ou menos 4,10, −0,12, −0,12 e 4,10, e a média deles é 2. A ondinha 3 sumiu na média, e a ondinha 1 vezes ela mesma deixou a metade de A, então A vale 4.
::::
:::

Na curva de um filtro, a quantidade da ondinha m é 2 h[m], então a média, que é a metade da quantidade, é o próprio h[m].

::: cauliflower
A prova para qualquer número de ondinhas e para todos os tons está no bloco que abre, logo abaixo. Você pode pular hoje sem perder nada de que precise nos laboratórios.
:::

::: fold A prova, passo a passo, com uma conferida a lápis
**O que vamos mostrar.** Suponha que a curva de ganho seja h[0] mais as ondinhas \(2\,h[k]\cos(k\theta)\), com k = 1, 2 e assim por diante, onde θ é o passo. Então a média da curva vezes \(\cos(m\theta)\), sobre todos os tons, é h[m].

::: steps
De 0 a 8.000 Hz, o passo θ vai de 0° a 180°, e \(\cos(k\theta)\) faz k meias oscilações, cada uma indo de um pico a um vale ou voltando.
Why: cos θ sozinho faz uma, de 1 até −1, e \(k\theta\) vai k vezes mais longe.

Para k a partir de 1, a média de \(\cos(k\theta)\) sobre todos os tons é zero.
Why: cada meia oscilação passa o mesmo tanto acima e abaixo de zero, e o número delas é inteiro.

O produto de duas ondinhas são duas ondinhas: \(\cos(m\theta)\cos(k\theta) = \tfrac12\cos((m-k)\theta) + \tfrac12\cos((m+k)\theta)\).
Why: é a identidade dos dois cossenos da lição 1.

Portanto, se m e k são diferentes, a média do produto é zero.
Why: nem m − k nem m + k é zero, então as duas metades somem na média.

Se m e k são iguais e não são zero, a média é 0,5.
Why: a primeira metade é ½ cos 0, que vale sempre ½, e a segunda continua com média zero.

Multiplique a curva por \(\cos(m\theta)\) e tire a média, e só um termo sobrevive: \(2\,h[m] \times \tfrac12 = h[m]\). Para m = 0, a média da própria curva é h[0].
Why: a média de uma soma é a soma das médias.
:::

[[diagram:wiggles]]

[[diagram:average]]

**O passa-baixas ideal, a lápis.** O ganho dele é 1 na primeira metade dos tons e 0 no resto, então h[0], o ganho médio, é 0,5. Para os outros, pegue só oito tons, os do meio de oito fatias iguais, com passos de 11,25°, 33,75° e assim até 168,75°. Os quatro primeiros passam e trazem os seus cossenos, e os quatro últimos não trazem nada:

\[ h[1] \approx \tfrac{1}{8}(0{,}9808 + 0{,}8315 + 0{,}5556 + 0{,}1951) = 0{,}3204 \]

A receita diz 0,3183. Para h[2], os quatro cossenos são os de 22,5°, 67,5°, 112,5° e 157,5°, que somam exatamente 0. Com mil tons no lugar de oito, você chega a 0,5, 0,3183, 0, −0,1061, 0, 0,0637.

**Com todos os tons, exatamente.** Pegue um número par N de fatias, cada uma com largura d = π ÷ N, de modo que N ÷ 2 delas passam. O meio de cada uma fica no passo \((k + \tfrac12)d\), e para m a partir de 1 a gente quer \(\tfrac1N\) vezes a soma de \(\cos(m(k+\tfrac12)d)\) sobre as fatias que passam.

::: steps
\(2\operatorname{sen}(md/2)\cos(m(k+\tfrac12)d) = \operatorname{sen}(m(k+1)d) - \operatorname{sen}(mkd)\).
Why: é a diferença de dois senos, \(\operatorname{sen}(a+b) - \operatorname{sen}(a-b) = 2\cos a \operatorname{sen} b\).

Some isso para k de 0 até N ÷ 2 − 1. Tudo se cancela, menos \(\operatorname{sen}(m\pi/2)\).
Why: o primeiro seno de cada parcela é o segundo da parcela seguinte, o primeiro de todos é sen 0, e \((N/2)\,d = \pi/2\).

Então a média é \(\operatorname{sen}(m\pi/2)\) dividido por \(2N\operatorname{sen}(m\pi/(2N))\).
Why: divida por \(2\operatorname{sen}(md/2)\) e depois por N.

Conforme N cresce, \(2N\operatorname{sen}(m\pi/(2N))\) chega tão perto de \(m\pi\) quanto você quiser.
Why: para um passo muito pequeno em radianos, o seno é quase o caminho que o ponto andou na borda, então \(\operatorname{sen} x\) é quase x.
:::

Sobra \(h[m] = \operatorname{sen}(m\pi/2) / (\pi m)\), a receita. \(\blacksquare\)

(Uma coisa a gente aceitou sem discutir: que dá para montar o degrau, com a queda reta e tudo, só com ondinhas. Dá, com infinitas delas, em todo lugar menos no próprio degrau, onde a soma cai no meio do caminho. Para pesquisar, o nome é [série de Fourier](https://en.wikipedia.org/wiki/Fourier_series).)

Isso também mostra o que o truncamento faz: ele guarda as ondinhas lentas e joga fora todas as rápidas de uma vez. Veja os pares construindo o degrau.

[[diagram:gibbs-build]]
:::

## As pontas afiadas do truncamento

Tem outro jeito de descrever o truncamento. Guardar 31 coeficientes é a mesma coisa que multiplicar a lista ideal, número por número, por uma segunda lista, com 1 onde você guarda e 0 onde joga fora. Uma lista de pesos assim, pela qual você multiplica os coeficientes ideais para ficar com um pedaço finito deles, se chama **janela**. O truncamento simples usa a mais bruta que existe, um retângulo: todos os pesos valem 1 até as pontas e 0 depois delas.

[[diagram:window]]

Uma janela é uma lista de números, então ela tem uma resposta em frequência só dela, e essa resposta explica o estrago. Para achar o ganho do filtro truncado num tom, você centraliza a resposta da janela nesse tom e soma a parte dela que cai onde o degrau desejado vale 1. (É a convolução da lição 2, feita entre tons em vez de amostras.)

Antes das curvas de verdade, experimente num brinquedo. Digamos que a resposta de uma janela seja só seis números, com um negativo em cada ponta: −0,1, 0,1, 0,5, 0,5, 0,1, −0,1. Juntos eles somam exatamente 1. Nas fileiras abaixo, o símbolo ‖ marca o degrau, e só conta o que está à esquerda dele.

**Bem longe do degrau:** −0,1, 0,1, 0,5, 0,5, 0,1, −0,1 ‖

Os seis contam, então o ganho é 1.

::: guess
Deslize uma posição, de modo que o último número passe para o outro lado do degrau: −0,1, 0,1, 0,5, 0,5, 0,1 ‖ −0,1. Quanto é o ganho agora?
- 0,9: Isso seria tirar 0,1. Mas olhe o sinal do número que passou para o outro lado.
+ 1,1: Isso. Você perdeu um número negativo, então a soma subiu.
- Continua 1: Continuaria, se o número perdido fosse um zero.
---
−0,1 + 0,1 + 0,5 + 0,5 + 0,1 dá 1,1. Bastou chegar um pouco mais perto do degrau para o ganho passar de 1.
:::

**No meio da travessia:** −0,1, 0,1, 0,5 ‖ 0,5, 0,1, −0,1

Contam três números, que somam 0,5, o ganho de 0,5 que você encontrou na frequência de corte.

Agora as curvas de verdade. A resposta do retângulo tem um **morro** alto no meio e, de cada lado, lombadas e mergulhos menores, chamados de **lóbulos laterais**. O primeiro de cada lado é negativo, e desce cerca de 22% do que o morro sobe, e depois eles se alternam, encolhendo devagar. A origem deles são as pontas afiadas do retângulo. Uma janela do mesmo comprimento, mas com pesos que vão diminuindo suavemente de 1 no meio até quase nada nas pontas, é uma **janela suave** (*taper*). A da figura tem um morro mais ou menos duas vezes mais largo e lóbulos laterais pequenos demais para enxergar.

[[diagram:rect-response]]

É daí também que vêm os 9%. Centralize a resposta do retângulo bem longe do degrau, e quase tudo conta, então o ganho fica perto de 1. Vá deslizando até o morro encostar no degrau. Agora o primeiro lóbulo negativo e tudo o que vem depois dele ficaram do outro lado, e juntos eles valem cerca de −9% da área total. Se você deixa de fora uma parte que vale *menos* 9%, o que fica é 109%.

Aumentar o comprimento não ajuda, porque a resposta de um retângulo mais comprido tem quase o mesmo formato, só que espremido, então a parte que fica de fora continua valendo cerca de −9%.

[[diagram:smear]]

::: fold Por que multiplicar as listas faz as curvas deslizarem
Chame de \(\theta_0\) o passo do tom que interessa, de G(θ) o degrau ideal e de \(W(\varphi)\) a resposta da própria janela, a soma de \(w[m]\cos(m\varphi)\) para m de −M a M.

*Demonstração.*

::: steps
O ganho do filtro truncado em \(\theta_0\) é a soma de \(w[m]\,h[m]\cos(m\theta_0)\) para m de −M a M.
Why: é a fórmula do ganho, com cada par escrito como os seus dois parceiros iguais.

Cada h[m] é a média, sobre θ de 0° a 180°, de \(G(\theta)\cos(m\theta)\).
Why: é o resultado da seção anterior.

Então o ganho é a média de G(θ) vezes a soma de \(w[m]\cos(m\theta)\cos(m\theta_0)\).
Why: a soma de várias médias é a média da soma.

Essa soma é \(\tfrac12 W(\theta_0 - \theta) + \tfrac12 W(\theta_0 + \theta)\).
Why: o produto de dois cossenos é a metade da soma de outros dois, a mesma identidade de antes.

As duas metades são uma única média de \(G(\theta)\,W(\theta_0 - \theta)\) sobre a roda inteira, de −180° a 180°.
Why: o degrau é igual para um passo e para o espelho dele, então a segunda metade é a parte de baixo da roda.
:::

Portanto, o ganho é o degrau vezes a resposta da janela, deslizada até \(\theta_0\), na média sobre a roda. \(\blacksquare\) E como a média da própria W é w[0] = 1, o resultado é a fração da área da resposta que cai onde o degrau vale 1.
:::

O remédio, então, não é uma janela mais comprida, e sim uma janela sem pontas afiadas.

## Onde a rampa pode ficar

A janela suave não sai de graça. O morro dela é mais largo, então o degrau vira uma rampa, e alguns tons um pouco acima de 4.000 Hz vão conseguir passar. Se dá para conviver com eles depende de quem vai ouvir. Uma linha telefônica promete carregar vozes até 3.400 Hz, e a lição 4 chamou tudo até ali de faixa da voz. (Uma voz de verdade na linha começa em torno de 300 Hz. Aqui a gente vai cobrar o mesmo padrão de tudo o que está abaixo de 3.400, até o 0.)

::: guess
Digamos que um restinho de um tom de 4.300 Hz consiga passar e, depois de você ficar com uma amostra sim, outra não, ele vá parar em 3.700 Hz. Isso é problema para as vozes?
- Sim, é um fantasma: Passar ele passou. Mas olhe onde as vozes terminam.
+ Não, está acima delas: Isso. Lá em cima não tem voz nenhuma para atrapalhar.
- Só se for alto: Alto ou fraco, ele vai parar em 3.700 Hz, então pergunte o que mais existe ali.
---
Os sistemas telefônicos deixam vazio de propósito o trecho de 3.400 a 4.000 Hz. É uma margem, pensada justamente para uma rampa dessas.
:::

Com isso, uma entrada entre 4.000 e 4.600 Hz cai na margem, onde não incomoda ninguém, enquanto uma entrada acima de 4.600 Hz cai no meio das vozes.

::: /guess

O serviço, então, é este:

1. Deixar passar todo tom de 0 a 3.400 Hz com erro de no máximo 1%.
2. Remover todo tom acima de 4.600 Hz até sobrar menos de 1%, que são −40 dB.
3. Deixar a rampa ficar entre 3.400 e 4.600 Hz, centrada na frequência de corte.

[[diagram:spec]]

O truncamento simples até faz o serviço, na força bruta: com coeficientes suficientes, ele empurra as ondulações grandes para dentro da margem. O mais curto que resolve tem 271 coeficientes, com a rampa indo de 3.408 a 4.592 Hz.

O seu chip aguenta 47. (A ponte passou a usar um chip mais rápido que o da lição 5, que dava conta de 31.)

## Uma janela de pontas suaves

A janela suave mais conhecida para isso é a janela de Hamming, batizada em homenagem a [Richard Hamming](https://en.wikipedia.org/wiki/Window_function), e os pesos dela são um cosseno, encolhido e deslocado para cima. Numa lista de N coeficientes, você multiplica cada coeficiente ideal por um peso:

::: formula
\[ \text{novo}[n] = \part{ideal}{h[n]} \times \part{weight}{\big(0{,}54 + 0{,}46\cos\part{angle}{(2\pi n / (N-1))}\big)} \]

```python
import math

N, n = 31, 3
<<ideal|top = math.sin(math.pi * n / 2)>>
<<ideal|ideal = top / (math.pi * n)>>
angle = <<angle|2 * math.pi * n / (N - 1)>>
weight = <<weight|0.54 + 0.46 * math.cos(angle)>>
print(round(ideal * weight, 4))
```

```text
-0.0968
```

- angle: Espalhe uma volta inteira pela lista toda, de modo que cada ponta fique a meia volta do meio.
  Here: o coeficiente 3 de 31 está em 36°.
- weight: O cosseno começa em 1 e cai até −1 nas pontas. Encolhido para 0,46 e levantado em 0,54, ele dá um peso de 1 no meio e de 0,08 nas pontas.
  Here: 0,54 + 0,46 × 0,809 dá 0,912.
- ideal: O coeficiente que a receita pediu.
  Here: −0,1061.
- all: Cada coeficiente ideal, reduzido um pouco mais quanto mais longe está do meio. Aqui −0,1061 vira −0,0968.
:::

Os números 0,54 e 0,46 não têm nada de profundo: foram escolhidos para deixar os lóbulos laterais pequenos. Veja a janela por cima da lista ideal:

[[diagram:taper]]

Ela achata os coeficientezinhos de fora, justamente os que causaram o problema ao sumir de repente.

::: fold A conta a lápis dos 31 coeficientes
| n | h[n] ideal | peso | novo coeficiente |
|---|---|---|---|
| 0 | 0,5000 | 1,000 | 0,5000 |
| ±1 | 0,3183 | 0,990 | 0,3151 |
| ±3 | −0,1061 | 0,912 | −0,0968 |
| ±5 | 0,0637 | 0,770 | 0,0490 |
| ±7 | −0,0455 | 0,588 | −0,0267 |
| ±9 | 0,0354 | 0,398 | 0,0141 |
| ±11 | −0,0289 | 0,232 | −0,0067 |
| ±13 | 0,0245 | 0,120 | 0,0029 |
| ±15 | −0,0212 | 0,080 | −0,0017 |

Os pares continuam zero, porque zero vezes qualquer coisa é zero.
:::

A janela suave só traz vantagem? Não. Olhe um tom logo depois da frequência de corte, 4.300 Hz, com os dois filtros do mesmo comprimento, 31. O truncamento simples deixa passar 0,6% dele, e o Hamming deixa passar 22%. Esse é o preço: o morro mais largo transforma o degrau em rampa. (Acontece que 4.300 Hz fica colado num dos pontos de silêncio do truncamento simples, em 4.306 Hz, então esse tom sozinho faz o truncamento simples parecer melhor do que é.)

A rampa tem um nome exato. A **faixa de transição** começa onde o ganho sai pela primeira vez de 1 ± 0,01 e termina onde ele entra em 0 ± 0,01 e não sai mais. A gente vai continuar falando em rampa, e a largura dela é a largura dessa faixa. No Hamming com 31 coeficientes, ela vai de 3.191 a 4.809 Hz, cerca de 1.600 Hz, larga demais para o seu serviço, que só tem lugar para 1.200. Com uma lista de 89, ela estreita para cerca de 540 Hz, de 3.729 a 4.271. O truncamento simples de 31 não tem faixa de transição. A ondulação dele é maior que 1% desde 0 Hz até 8.000, então não há um ponto em que dê para dizer que a rampa começa ou termina.

[[diagram:transition-band]]

::: romanesco
O **formato** da janela decide o tamanho das ondulações. Já a largura da rampa depende do **comprimento e do formato juntos**. Então, se as suas ondulações estão altas demais, troque de janela, porque o comprimento não encurta a mais alta. Se a rampa está larga demais, aumente o comprimento ou, quando o seu orçamento acabar, pegue uma janela de morro mais estreito. A descida dela é mais íngreme, mas as ondulações são mais altas, então isso só funciona num serviço que aguente essas ondulações.
:::

[[diagram:trade]]

Agora compare as duas com o mesmo comprimento, 45, que o seu chip consegue rodar.

::: fold Tom por tom, as duas com 45 coeficientes
| tom de entrada | truncamento simples, 45 | Hamming, 45 |
|---|---|---|
| 1.000 | 0,989 | 0,999 |
| 3.000 | 1,023 | 1,001 |
| 3.400 | 0,982 | 0,998 |
| 3.500 | 1,039 | 0,981 |
| 4.300 | −0,073 | 0,125 |
| 4.600 | 0,018 | 0,002 |
| 5.000 | −0,023 | −0,001 |
:::

O truncamento simples ainda balança até 5% na faixa da voz e vaza até 5% acima de 4.600 Hz. O Hamming segura a faixa da voz dentro de 0,24% e vaza no máximo 0,24% acima de 4.600 Hz, que são −52 dB, e esse pior vazamento fica bem em 4.600, no finzinho da rampa.

Por que não menos coeficientes? Com 31 o Hamming é curto demais. Com 41 ele já passa, raspando, com 0,93%, e a comparação acima usa 45 para ficar bem abaixo de 1% (0,24%) sem estourar os 47 do chip. O primeiro instante da varredura ainda vaza, mas cai na margem vazia, e o mesmo vale para a parte mais aguda de uma voz de banda larga, que agora sai com 98% em vez de 109%.

## Faça um filtro sem fantasma

Agora quem escolhe a janela e o comprimento é você. Dois medidores mostram quanto o pior tom desejado se afasta do valor inteiro e com que volume aparece o pior fantasma.

Antes, porém, tem outro cliente com pressa. O interfone da doca de carga traz os próprios limites e o próprio chip, e nenhum dos dois é igual ao seu, então pense antes de pegar uma janela. Depois dele, é a sua linha:

1. Manter a faixa da voz dentro de 1%.
2. Manter o fantasma abaixo de 1%.
3. Usar no máximo 47 coeficientes.

O comprimento anda de dois em dois aqui, porque um filtro de Hamming muda a cada comprimento ímpar. O truncamento simples só muda de quatro em quatro, e o texto do resultado avisa quando dois comprimentos dão o mesmo filtro.

[[lab-act2]]

::: broccoli
Os medidores não descem do limite? Leia a frase embaixo deles, que diz se as ondulações estão altas demais ou se a rampa está larga demais. Se um filtro passa nos dois medidores mas o laboratório não aceita, conte os seus coeficientes.
:::

Neste laboratório, os dois medidores mostram sempre o mesmo número. Isso não é acaso, e poupa trabalho: consertando um, você conserta o outro.

::: fold Por que os dois medidores sempre concordam
Pegue um tom e o espelho dele do outro lado de 4.000 Hz. Os passos deles são θ e 180° − θ. Para todo m ímpar, \(\cos(m(180° - \theta)) = -\cos(m\theta)\), e os coeficientes pares são zero, com janela ou sem janela. Então todos os pares trocam de sinal enquanto o 0,5 do meio fica onde está, e os dois ganhos somam exatamente 1. Tudo o que falta num tom da faixa vaza no espelho dele, acima da frequência de corte.
:::

É assim que fica o serviço pronto: a curva se mantém dentro das zonas de passar e de remover, e só vai de uma para a outra onde ninguém vai ouvir.

[[diagram:done]]

## Resumindo

::: recap
- O **passa-baixas ideal** deixa passar inteiro todo tom abaixo da **frequência de corte** e remove todo tom acima dela, e os coeficientes dele não acabam nunca.
- O **truncamento** guarda um pedaço finito. O truncamento simples passa do degrau em cerca de 9%, mais ou menos −21 dB, com qualquer comprimento: é o **fenômeno de Gibbs**.
- Uma **janela** é a lista de pesos que guarda o pedaço. A curva do filtro é o degrau ideal borrado pela resposta da própria janela.
- O formato da janela decide a ondulação. O comprimento e o formato juntos decidem a **faixa de transição**, que vai de onde o ganho sai de 1 ± 0,01 até onde ele fica de vez em 0 ± 0,01.
- Antes de projetar, descubra onde cada tom vai parar. Uma rampa numa margem vazia não custa nada.
:::

## Antes de seguir, dê um palpite

::: fold O ganho de um filtro num certo tom é −0,05. O que sai?
5% do tom, de cabeça para baixo. Para o ouvido, ele soa no mesmo volume que 5% sem inverter.
:::

::: fold Use os 31 coeficientes da lição 5 num sinal de 8.000 amostras por segundo, em vez de 16.000. Onde fica o degrau?
Em 2.000 Hz. A lista só conhece passos, e o degrau dela fica num quarto de volta por amostra, que a 8.000 amostras por segundo são 2.000 Hz.
:::

::: fold A rampa de um filtro de Hamming tem o dobro da largura que você pode aceitar. O que você muda?
O comprimento, para mais ou menos o dobro de coeficientes. Trocar para o truncamento simples deixaria a descida mais íngreme, mas traria os 9% de volta.
:::

## Achou o bug?

Um colega copiou a janela de Hamming de um livro e usou com n contado a partir do meio.

```python
import math

N = 31
for n in [0, 1, 15]:
    turn = 2 * math.pi * n / (N - 1)
    w = 0.54 - 0.46 * math.cos(turn)
    print(n, round(w, 2))
```

::: fold Mostra aí
O programa imprime um peso de 0,08 para o meio e de 1 para as pontas, então a janela está de cabeça para baixo: ela quase apaga o maior coeficiente e guarda inteiros os de fora. Os livros costumam contar n de 0 a N − 1, e aí o sinal é de menos. Contando a partir do meio, tem que ser de mais.
:::

## Agora é com você

1. Pegue o truncamento simples com 7 coeficientes. Qual é o ganho dele em 8.000 Hz?
2. Pegue o arquivo inicial, no topo desta página, e rode. Ele passa a varredura pelo filtro da lição 5. Mude `design()` até o fantasma ficar abaixo de 1%, com no máximo 47 coeficientes.
3. O Hamming com 31 coeficientes vaza 5,3% em 4.600 Hz. Quanto é isso em decibéis, e quanto falta para cumprir o serviço?

::: fold Confira as respostas
**A primeira.** Em 8.000 Hz o passo é 180°, então o cosseno de todo par ímpar é −1. Isso dá 0,5 − 0,6366 + 0,2122, que é 0,0756.

**O arquivo.** Compare o seu com o final. A diferença está no comprimento e num fator a mais em cada coeficiente.

**A terceira.** 20 × log10 de 0,053 dá cerca de −25,5 dB. O serviço pede −40, então faltam 14,5 dB, um fator de pouco mais de cinco.
:::

::: fold Faça o seu: um projetista de filtros
O método inteiro cabe em poucas linhas:

```
função projetar(N, janela):
    M = (N - 1) / 2
    para n de -M até M:
        h[n] = 0.5 se n for 0,
               senão sin(pi*n/2) / (pi*n)
        h[n] = h[n] * janela(n, N)
    devolva h
```

Cada amostra de saída custa uma multiplicação para cada coeficiente diferente de zero, e como os dois parceiros de um par são iguais, você pode somar as amostras deles primeiro e multiplicar uma vez só. Com 31 coeficientes, são 9 multiplicações por saída.

O desafio: experimente a [janela de Blackman](https://en.wikipedia.org/wiki/Window_function#Blackman_window), com pesos 0,42 + 0,5 cos(2πn/(N − 1)) + 0,08 cos(4πn/(N − 1)). As ondulações dela são menores ainda. Ache a mais curta que faz o serviço da sua linha e decida se você colocaria essa janela no ar.

A resposta: são 55 coeficientes, mais do que o seu chip aguenta. Ela gasta comprimento com ondulações muito abaixo de tudo o que você pediu.
:::

## Na próxima ligação

O fantasma no meio das vozes está abaixo de 1%, e o seu chefe já mudou de assunto: agora é o porão, onde a velha central analógica está sendo desligada. O som dela vem de um filtro passa-baixas próprio, e os clientes estão acostumados com ele, então a linha digital nova precisa soar igualzinho.

Parece fácil. O manual da central descreve o filtro, com a frequência de corte em 3.400 Hz, e existe uma receita pronta, de livro, que transforma um filtro analógico num digital. Você segue a receita, instala o resultado, e um técnico mede a nova frequência de corte: 2.363 Hz. Se você copiou o filtro fielmente, como é que a frequência de corte dele andou mil hertz?
