# A voz por baixo da voz

## Uma segunda voz em cada ligação

O disque-denúncia do jornal agora disfarça a voz de quem liga, e o disfarce funciona: as pessoas parecem mesmo desconhecidas, com a voz mais aguda e mais fina que a delas. O problema é que por baixo de cada voz disfarçada tem uma segunda voz, que diz as mesmas palavras ao mesmo tempo, tão alta quanto a primeira, só que mais grave.

Os repórteres não conseguem trabalhar desse jeito, e com razão. O curioso é que o seu programa faz muito pouco. Para subir todos os tons de uma ligação em 300 Hz, você só precisou multiplicar a ligação por um tom, que é o jeito de fazer uma roda girar mais depressa. Cada amostra da ligação é multiplicada pela amostra correspondente de um tom de 300 Hz, e o programa inteiro é isso. Ele não guarda nada nem toca nada duas vezes.

Então de onde sai uma segunda voz, se você só multiplicou?

## Um tom, multiplicado na mão

Uma voz é coisa demais para fazer na mão, então vamos dar ao seu programa o caso mais simples que existe: um único tom constante. Para as contas ficarem fáceis, a gente também vai trocar os números por um instante. Quem liga manda 2.000 Hz, você multiplica por 1.000 Hz e espera que saia um tom de 3.000 Hz.

Lembre do ponto da lição 3: ele gira 45° por amostra a cada 1.000 Hz, e o valor da amostra é a posição horizontal dele (1 na ponta direita, −1 na esquerda). Por isso é rápido escrever as duas listas, e o produto delas também:

| n | quem liga, 2.000 Hz | multiplicador, 1.000 Hz | produto |
|---|---|---|---|
| 0 | 1 | 1 | 1 |
| 1 | 0 | 0,71 | 0 |
| 2 | −1 | 0 | 0 |
| 3 | 0 | −0,71 | 0 |
| 4 | 1 | −1 | −1 |
| 5 | 0 | −0,71 | 0 |
| 6 | −1 | 0 | 0 |
| 7 | 0 | 0,71 | 0 |

Será que a coluna do produto é o tom de 3.000 Hz que você pediu? Um tom de 3.000 Hz de verdade gira 135° por amostra, e as amostras dele seriam 1; −0,71; 0; 0,71; −1; 0,71; 0; −0,71. Na amostra 1 esse tom vale −0,71, mas o seu produto vale 0, então não é.

::: pencil
Tem alguma coisa misturada ali. Some as amostras de 3.000 Hz que estão acima com as amostras de 1.000 Hz (a coluna do multiplicador), um par de cada vez, e divida cada soma por dois. Que lista aparece?

:::: answer Confira
1; 0; 0; 0; −1; 0; 0; 0. É o seu produto, com as oito amostras. Na amostra 1, por exemplo, −0,71 e 0,71 se cancelam. Então o produto é metade de um tom de 3.000 Hz mais metade de um tom de 1.000 Hz: você pediu um tom e recebeu dois.
::::
:::

::: guess
Agora o seu programa de verdade. Quem liga manda um tom de 1.000 Hz, e você multiplica por 300 Hz. Que tons saem?
- Só 1.300 Hz: É o que o programa deveria fazer. Mas o caso feito na mão não deu um tom só.
+ 700 e 1.300 Hz: Isso, metade de cada um.
- 1.000 e 1.300 Hz: A frequência original também não sobreviveu no caso feito na mão. Ande um deslocamento para cima e um para baixo.
- 300 e 1.300 Hz: 300 Hz é o tamanho do passo, e não um dos resultados. Partindo de 1.000, onde você vai parar com um passo para cada lado?
---
Confira na amostra 1. A ligação vale 0,707 e o tom de 300 Hz vale 0,972, então o produto fica em cerca de 0,69. Um tom de 1.300 Hz vale 0,52 ali, um tom de 700 Hz vale 0,85, e metade de cada um dá 0,69 de novo. Ou seja, uma voz com um tom só sai com dois.
:::

**Multiplicar por um tom transforma cada tom da ligação em duas cópias com metade do tamanho: uma sobe o valor do deslocamento, e a outra desce o mesmo valor.** (Isso vale para um tom da ligação entre 300 e 3.700 Hz, o que inclui as suas vozes. Fora dessas pontas, uma das cópias bate na borda da faixa e volta.)

::: /guess

Está explicado o problema dos repórteres. Uma voz inteira são muitos tons ao mesmo tempo, e cada um recebe o mesmo tratamento, então eles ouvem duas vozes. A que você queria a gente vai chamar de **cópia boa**, e a outra, de **fantasma**.

Talvez você lembre da lição 1 que tons novos não podem aparecer. Aquilo valia para sistemas que são lineares e também invariantes no tempo. Multiplicar por um tom cumpre a promessa sobre somar: dobre a ligação, ou some duas ligações, e a saída acompanha. Mas ele quebra a outra, a promessa sobre esperar (atrasar a entrada só atrasa a saída), porque a mesma amostra é multiplicada por um número diferente dependendo da hora em que chega, como no fade-in da lição 1.

## Não dá para filtrar?

Esse seria o conserto barato: deixar a multiplicação como está e remover o fantasma depois. Vamos ver onde cada coisa vai parar. Uma voz na sua linha vai mais ou menos de 300 a 3.400 Hz. Deslocada 300 Hz para cima, a cópia boa ocupa de 600 a 3.700 Hz. O fantasma ocupa de 0 a 3.100 Hz.

Esses dois trechos ficam quase um em cima do outro. Pegue um ponto qualquer, como 1.700 Hz. O fantasma de um tom de 2.000 Hz da ligação cai ali, e a cópia boa do tom de 1.400 Hz cai ali também. A lição 6 mostrou que um filtro trata um tom conforme o lugar onde ele está, sem saber como ele chegou lá, então tudo o que o filtro fizer com um, vai fazer com o outro.

[[diagram:split]]

Então é preciso barrar o fantasma antes que ele apareça, e para isso a gente tem que ver de onde ele vem.

## Todo tom é feito de duas setas

Para ver de onde vem o fantasma, a gente precisa de duas imagens de lições anteriores. Um tom é um ponto que gira no sentido anti-horário, e a linha telefônica leva só a posição horizontal dele, que é a **sombra**. Além disso, na lição 6 ficou claro que um tom real são duas setas pela metade do tamanho, girando em sentidos opostos. A que gira no sentido anti-horário, como o ponto, a gente vai chamar de **seta direta**. A outra gira no sentido horário e é a **seta espelhada**: as duas começam apontando para a direita, e daí em diante uma é sempre o reflexo da outra no eixo horizontal. As partes verticais das duas se cancelam, e as sombras somadas dão a amostra que você ouve.

Um ponto que gira no sentido horário se chama **tom negativo**: −1.000 Hz gira −45° por amostra. No telefone ele soa igual a +1.000 Hz e, se os dois pontos partirem de posições espelhadas, as sombras deles são iguais amostra por amostra. Uma seta espelhada, então, é um tom negativo com metade do tamanho.

[[diagram:negative-tone]]

Agora multiplique usando setas. Quando você multiplica duas setas, os giros delas se somam, como acontece com os pontos do círculo da lição 6. O tom de 300 Hz pelo qual você multiplica também são duas setas, uma girando +13,5° por amostra e outra girando −13,5°.

Comece pela de +13,5°. A seta direta da ligação gira 45° por amostra, então o produto gira 45 + 13,5 = 58,5° por amostra. São 1.300 Hz, a sua cópia boa.

::: guess
Agora a seta espelhada da ligação, que gira −45° por amostra, vezes a mesma seta de +13,5°. Em que frequência soa a sombra do produto?
- Em 1.300 Hz: Para isso o produto teria que girar 58,5° por amostra, para um lado ou para o outro. Some +13,5 a −45.
+ Em 700 Hz: Isso.
- Em 1.000 Hz: A multiplicação muda, sim, a velocidade do giro. Some +13,5 a −45.
- Em nenhuma, ela se cancela: Nada foi somado a nada ainda. Multiplicar só soma os giros.
---
−45 + 13,5 = −31,5° por amostra. A seta continua girando no sentido horário, só que mais devagar: um tom negativo, −700 Hz, com uma sombra que soa em 700 Hz. Esse é o fantasma, e **ele vem da própria ligação.** Todo tom de uma voz carrega uma seta espelhada. O seu deslocamento empurra todas as setas no sentido anti-horário, o que acelera as diretas e freia as espelhadas. Por isso, um multiplicador feito de uma seta só não salvaria você.

[[diagram:ghost-arrows]]

A outra seta do multiplicador, a de −13,5°, transforma as duas setas da ligação em +700 e −1.300 Hz, que são os parceiros que faltavam para formar os dois tons. As setas de +700 e −700 Hz formam um tom de 700 Hz, e as de +1.300 e −1.300 Hz formam um tom de 1.300 Hz. Cada uma das quatro setas tem um quarto do tamanho (metade vezes metade), então cada tom sai com metade do tamanho.
:::

::: /guess

Uma seta só não basta, porque o problema também está na ligação, mas ela já é metade do conserto. Será que um chip consegue multiplicar por uma seta só? Consegue. Uma seta são dois números, a parte horizontal e a parte vertical, e dentro do chip você pode guardar quantos números quiser para cada amostra. Só o que vai para a linha precisa ser um número único, a sombra. Falta descobrir como transformar o número único que vem da linha nos dois números de uma seta.

[[diagram:chip-boundary]]

Experimente no laboratório. Primeiro ele faz uma pergunta, e depois libera o controle do deslocamento e deixa você ver as setas se mexendo. (Uma linha telefônica não leva nada abaixo de 300 Hz, então os dois laboratórios tiram essa parte da voz gravada antes de qualquer coisa.)

[[lab]]

## Uma voz sem setas espelhadas

Se as setas espelhadas criam o fantasma, então a gente quer uma versão da ligação que não tenha nenhuma: tire todas as setas espelhadas e fique só com os tons positivos. O que sobra se chama **sinal analítico**.

Para um tom só, o sinal analítico é a seta direta sozinha, com o tamanho inteiro, ou seja, o próprio ponto. A parte horizontal dele, o cosseno, você já guarda. O que falta é a parte vertical, o seno. Para um tom de 1.000 Hz:

| n | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| cosseno (guardado) | 1 | 0,71 | 0 | −0,71 |
| seno (necessário) | 0 | 0,71 | 1 | 0,71 |

Olhe para a segunda fileira, a do seno. É a primeira, duas amostras atrasada: os mesmos números, um quarto de volta atrás.

[[diagram:analytic]]

Suponha, então, que você tivesse um filtro que gira um tom um quarto de volta para trás. Esse filtro só faria contas com números reais, e a lição 6 mostrou o que isso implica: o que ele fizer com a seta direta, faz espelhado com a outra. Um giro no sentido horário, visto num espelho, é um giro no sentido anti-horário, então a seta espelhada é girada para a frente.

Agora vamos usar o que o filtro entrega. Passe a ligação por ele, gire o resultado mais um quarto de volta para a frente (o **j** da lição 6) e some com a ligação. Teste na amostra 0, onde as duas meias setas apontam para a direita (a figura mais abaixo faz o mesmo na amostra 1). A seta direta entra no filtro apontando para a direita e sai apontando para baixo. O quarto de volta extra faz a seta voltar a apontar para a direita. Some a original, que também aponta para a direita, e você tem uma seta **com o dobro do comprimento**.

::: guess
Agora a seta espelhada, passando pelos mesmos dois giros. Ela começa apontando para a direita. Para onde aponta no final?
- Para a direita: É onde a seta direta terminou. A espelhada começa com um giro no sentido contrário.
+ Para a esquerda: Isso.
- Para cima: Aí é logo depois do filtro. Ainda falta um quarto de volta para a frente.
- Para baixo: O filtro gira a espelhada para a frente, ou seja, no sentido anti-horário. Comece assim e depois gire mais uma vez.
---
O filtro gira a seta para a frente, então ela aponta para cima, e o quarto de volta seguinte faz a seta apontar para a esquerda. A original aponta para a direita, então as duas se cancelam e **não sobra nada**. Acontece o mesmo em todas as amostras, porque todas as setas giram juntas. Em números, um quarto de volta para trás é multiplicar por −j:

- seta direta: \(1 + j \cdot (-j) = 1 + 1 = 2\), dobrada
- seta espelhada: \(1 + j \cdot (+j) = 1 - 1 = 0\), sumiu

[[diagram:hilbert]]

A seta direta tinha metade do tamanho, então dobrada ela é o ponto inteiro, e a seta espelhada sumiu.
:::

::: /guess

Esse filtro que a gente acabou de supor tem nome: **transformador de Hilbert**. Ele gira todo tom positivo um quarto de volta para trás e todo tom negativo um quarto de volta para a frente, sem mexer no tamanho deles. Isso faz dele um passa-tudo, como na lição 8, menos nas duas pontas. As pontas são 0 e 4.000 Hz, que não têm sentido de giro para diferenciar, e para elas o filtro não entrega nada. O que sai dele vai se escrever \(\hat x\), que se lê “x chapéu”. O sinal analítico é, então, a ligação mais j vezes isso:

\[ x_a[n] = x[n] + j\,\hat x[n] \]

::: fold A mesma coisa para um tom em símbolos, e onde ler mais sobre o método
A lição 6 escreve uma seta com parte horizontal c e parte vertical s como c + js. Para o tom \(\cos\omega n\), o sinal analítico é \(\cos\omega n + j\operatorname{sen}\omega n = e^{j\omega n}\), o ponto depois de n amostras. O método está no capítulo 10 de Oppenheim e Schafer, *Discrete-Time Signal Processing* (1989).
:::

::: guess
O seno era o cosseno com duas amostras de atraso. Então por que não esquecer o filtro e simplesmente atrasar a ligação em 2 amostras? Pense no que isso faz com um tom de 2.000 Hz.
- Fica um quarto de volta atrás também: Um ponto de 2.000 Hz gira duas vezes mais depressa que um de 1.000 Hz. Até onde ele chega em 2 amostras?
+ Fica meia volta atrás: Isso. Ele gira 90° por amostra, então 2 amostras são 180°.
- Fica um oitavo de volta atrás: É o que acontece em 500 Hz, onde o ponto é lento. Em 2.000 Hz ele é rápido.
---
Um atraso gira cada tom na proporção da frequência dele, que é a fase linear da lição 8. Duas amostras dão um quarto de volta em 1.000 Hz, meia volta em 2.000 Hz e um oitavo em 500 Hz. Nenhum atraso, longo ou curto, coloca todos os tons um quarto de volta atrás.

[[diagram:delay-vs-quarter-turn]]
:::

::: /guess

## Desloque e fique com a sombra

Agora dá para deslocar sem medo. Multiplique o sinal analítico por uma seta só, que gira a +300 Hz. Toda seta direta fica 300 Hz mais rápida, e não tem nenhuma espelhada para frear. A linha precisa de um número só por amostra, então mande a sombra.

Calcule a amostra 1 do tom de 1.000 Hz. Aqui x vale 0,707, \(\hat x\) também vale 0,707, e a seta do deslocamento já girou 13,5°, então o cosseno dela é 0,972 e o seno é 0,233. A sombra do produto é a ligação vezes o cosseno, menos a saída de Hilbert vezes o seno: 0,69 − 0,17 = **0,52**. É o que um tom de 1.300 Hz vale na amostra 1, e dos 700 Hz não ficou nem rastro.

::: pencil
Agora a amostra 2. Ali x vale 0, \(\hat x\) vale 1, o cosseno do deslocamento é 0,891 e o seno é 0,454. Que número vai para a linha?

:::: answer Confira
0 × 0,891 − 1 × 0,454 = **−0,454**. Um tom de 1.300 Hz já girou 117° nesse ponto, e cos 117° é −0,454.
::::
:::

Esta é a regra que você acabou de usar. Contado em radianos, do jeito da lição 6, o giro por amostra é \(\omega = 2\pi \times \text{tom} / 8{.}000\), e a gente vai escrever \(\omega_0\) para o giro do deslocamento, os 13,5° de um tom de 300 Hz:

::: formula
\[ \part{y}{y[n]} = \part{plain}{x[n] \part{cos}{\cos\omega_0 n}} - \part{hil}{\hat x[n] \part{sin}{\operatorname{sen}\omega_0 n}} \]

```python
import math

x, xh = 0.7071, 0.7071  # em n = 1
w0 = 2 * math.pi * 300 / 8000
c = <<cos|math.cos(w0)>>
s = <<sin|math.sin(w0)>>
y = <<plain|x * c>> - <<hil|xh * s>>
<<y|print(round(y, 3))>>
```

```text
0.522
```

- cos: A parte horizontal da seta do deslocamento na amostra n. O código usa n = 1, então ω₀n é ω₀.
  Here: 0,972.
- sin: A parte vertical dela.
  Here: 0,233.
- plain: A própria ligação vezes o cosseno. É o seu programa antigo.
  Here: cerca de 0,69, metade cópia boa e metade fantasma.
- hil: A saída de Hilbert vezes o seno.
  Here: cerca de 0,17. No fim das contas, é metade do fantasma menos metade da cópia boa.
- y: Faça a subtração, e as duas metades do fantasma se cancelam, enquanto a cópia boa fica com o tamanho inteiro.
  Here: 0,522, a amostra do tom de 1.300 Hz.
- all: Duas multiplicações e uma subtração a cada amostra, além do trabalho do próprio transformador de Hilbert.
:::

::: fold Por que a sombra do produto é essa, e oito amostras dela
Multiplique as duas setas por extenso:

\[ (x + j\hat x)(\cos\omega_0 n + j\operatorname{sen}\omega_0 n) \]

\[ = (x\cos\omega_0 n - \hat x\operatorname{sen}\omega_0 n) + j\,(x\operatorname{sen}\omega_0 n + \hat x\cos\omega_0 n) \]

O sinal de menos é j × j = −1. O primeiro parêntese não tem j, então ele é a sombra.

Para qualquer tom \(\cos\omega n\) com um giro deslocado \(\omega + \omega_0\) que fique abaixo de π (4.000 Hz), o produto das duas setas é \(e^{j\omega n} \cdot e^{j\omega_0 n} = e^{j(\omega + \omega_0)n}\), e a sombra dele é \(\cos((\omega + \omega_0)n)\): um tom só, deslocado para cima, com o tamanho inteiro. Uma voz é uma soma de tons, e todos os passos daqui preservam somas, então cada tom dela anda do mesmo jeito.

Para quem liga com 1.000 Hz:

| n | x | x̂ | y |
|---|---|---|---|
| 0 | 1,000 | 0,000 | 1,000 |
| 1 | 0,707 | 0,707 | 0,522 |
| 2 | 0,000 | 1,000 | −0,454 |
| 3 | −0,707 | 0,707 | −0,997 |
| 4 | −1,000 | 0,000 | −0,588 |
| 5 | −0,707 | −0,707 | 0,383 |
| 6 | 0,000 | −1,000 | 0,988 |
| 7 | 0,707 | −0,707 | 0,649 |

A última coluna é cos(58,5° × n), 1.300 Hz.
:::

As cópias que a multiplicação simples cria dos dois lados de um tom da ligação se chamam as duas **bandas laterais** dele. Um deslocamento que fica com uma só se chama **banda lateral única** (SSB, de *single sideband*), e aqui você ficou com a banda superior.

[[diagram:sideband]]

Desenhado como um circuito, são dois caminhos. A ligação desce pelos dois. No caminho do cosseno, ela é multiplicada pelo cosseno. No caminho de Hilbert, ela passa pelo transformador de Hilbert e é multiplicada pelo seno. No final você subtrai. O caminho do cosseno também tem uma caixa chamada “atraso”, e já vamos ver para que ela serve.

[[diagram:shifter]]

## Montando o transformador de Hilbert

Até aqui a gente só disse o que o transformador de Hilbert deve fazer. Para rodar o filtro, você precisa dos coeficientes, e a lição 2 ensinou como achar: eles são a resposta do filtro quando entra um estalo.

Dá para escrever em duas linhas o que a gente pede ao filtro. Na notação da lição 6, \(H(e^{j\omega})\) é o que um filtro faz com um tom que gira ω por amostra, e aqui ele vale \(-j\) para todo tom positivo e \(+j\) para todo tom negativo:

\[ \begin{aligned} H(e^{j\omega}) &= -j \ \text{ para } 0 < \omega < \pi \\ H(e^{j\omega}) &= +j \ \text{ para } -\pi < \omega < 0 \end{aligned} \]

Os coeficientes que fazem isso seguem uma regra curta. **Todo coeficiente par é zero, e todo ímpar é 2 ÷ (πn):**

| n | 1 | 3 | 5 | 7 | 9 |
|---|---|---|---|---|---|
| h[n] | 0,637 | 0,212 | 0,127 | 0,091 | 0,071 |

Para n negativo, os números são os mesmos, com sinal de menos.

::: fold De onde vem o 2 ÷ (πn)
**O que a gente vai mostrar.** Os coeficientes da resposta acima são h[n] = 2/(πn) para n ímpar e 0 para n par.

*Demonstração.*

::: steps
O coeficiente n é a média, sobre todos os tons de −4.000 a 4.000 Hz, da resposta vezes a seta \(e^{j\omega n}\).
Why: a resposta é a soma de todos os coeficientes h[k] girados por \(e^{-j\omega k}\). Vezes \(e^{j\omega n}\), cada termo dá voltas inteiras e a média dele é zero, menos o termo k = n, que fica parado. (A lição 10 tirava a média do ganho vezes o cosseno, o que basta quando um tom e o espelho dele recebem o mesmo ganho. Aqui eles recebem giros opostos.)

Um tom positivo e o parceiro negativo dele contribuem com \(-j\,e^{j\omega n} + j\,e^{-j\omega n} = 2\operatorname{sen}(\omega n)\).
Why: depois dos dois giros, as partes verticais ficam opostas e se cancelam, e as partes horizontais ficam iguais e se somam.

Então h[n] é a média de \(\operatorname{sen}(\omega n)\) para ω de 0 a π.
Why: cada par conta dois tons e traz duas vezes o seno.

Para n acima de 0, \(\operatorname{sen}(\omega n)\) faz n meias-ondas nesse trecho, uma para cima e outra para baixo, e, na largura de cada uma, a média do seno é 2 ÷ π.
Why: é quanto um morro do seno sobe em média, um [fato do cálculo](https://en.wikipedia.org/wiki/Sine_and_cosine#Integral_and_antiderivative).

Para n par, as meias-ondas se cancelam aos pares, e h[n] = 0. Para n ímpar, das n meias-ondas sobra uma para cima, sem par, então h[n] = (2 ÷ π) ÷ n.
Why: a que sobra ocupa a n-ésima parte do trecho.

h[0] = 0, e h[−n] = −h[n].
Why: \(\operatorname{sen} 0 = 0\), e \(\operatorname{sen}(-x) = -\operatorname{sen} x\).
:::

\(\blacksquare\)

[[diagram:h-sketch]]
:::

Sobram dois problemas, e você já topou com os dois. A lista de coeficientes não acaba nunca, porque 2 ÷ (πn) encolhe mas não chega a zero. E ela tem valores em n negativo, o que num filtro quer dizer usar amostras que ainda não chegaram. O remédio da lição 10 serve aqui também. Fique com n de −15 a 15, que são 31 coeficientes, vá apagando os das pontas com uma janela e entregue a lista inteira 15 amostras mais tarde, para que nada venha do futuro.

Como janela, a gente vai usar a de Hann da lição 14 para um bloco de N = 32. O primeiro peso dela é zero, então, tirando esse, sobram exatamente 31, com o meio em n = 0. É por isso que aparece um 16 aqui embaixo. (Se você colocar 31 na fórmula da lição 14, os pesos saem um pouco diferentes.)

::: formula
\[ \part{new}{\text{novo}[n]} = \part{ideal}{\frac{2}{\pi n}} \times \part{weight}{\left(\tfrac12 + \tfrac12\cos\part{angle}{\frac{\pi n}{16}}\right)} \]

```python
import math

n = 1
ideal = <<ideal|2 / (math.pi * n)>>
angle = <<angle|math.pi * n / 16>>
weight = <<weight|0.5 + 0.5 * math.cos(angle)>>
<<new|print(round(ideal * weight, 4))>>
```

```text
0.6305
```

- ideal: O coeficiente que a lista sem fim pede, para n ímpar.
  Here: 0,6366 em n = 1.
- angle: A distância até o meio. Em n = 16, um passo depois do fim, daria meia volta.
  Here: um dezesseis avos do caminho.
- weight: 1 no meio, descendo até 0 em n = 16.
  Here: 0,9904.
- new: O coeficiente que o chip guarda.
  Here: 0,6305.
- all: Cada coeficiente ideal, mais reduzido quanto mais longe está do meio.
:::

[[diagram:taps]]

## A caixa no caminho do cosseno

Uma lista que vai de −15 a 15 dá a resposta com 15 amostras de atraso. Por isso, agora o caminho de Hilbert do seu circuito está atrasado, e o caminho do cosseno não está, a não ser que você mande esse caminho esperar. É para isso que serve a caixa de atraso: segure x pelo mesmo tempo, 15 amostras, antes de os dois caminhos se encontrarem. Em geral, uma lista de −D a D fica D amostras atrasada, onde D é a distância do primeiro coeficiente até o do meio.

::: guess
Digamos que você esqueceu a caixa. Qual desses tons da ligação fica agora com o fantasma mais alto: 500, 1.000 ou 2.000 Hz?
- 500 Hz: Em 500 Hz, 15 amostras são 337,5°, só um pouco menos que uma volta inteira. Os caminhos quase andam juntos.
- 1.000 Hz: Aqui 15 amostras são 675°. É ruim, mas um dos outros fica ainda mais fora de compasso.
+ 2.000 Hz: Isso. Ali o fantasma fica tão alto quanto a cópia boa.
- Todos iguais: O atraso é o mesmo para todos, mas o quanto o ponto gira nesse tempo não é.
---
Sem o atraso, a saída de Hilbert fica ainda mais para trás, em 15 × o giro do tom por amostra, e as duas metades do fantasma não se cancelam mais. O fantasma volta com 20% do tamanho da cópia boa em 500 Hz, 41% em 1.000 Hz e 100% em 2.000 Hz. Em 3.000 Hz o fantasma chega a 241%, mais alto que a voz que você queria.

[[diagram:delay-catch]]
:::

::: /guess

::: fold A conta com setas por trás desses números
Pegue o transformador de Hilbert ideal e chame o giro extra de θ, que é 675° em 1.000 Hz. A seta direta que vem do transformador agora fica θ mais para o sentido horário, e a espelhada, θ para o outro lado. Monte o sinal analítico de novo. A seta direta é

\[ 1 + e^{-j\theta} = e^{-j\theta/2}\left(e^{j\theta/2} + e^{-j\theta/2}\right) = 2\cos(\theta/2)\, e^{-j\theta/2} \]

então o comprimento dela é \(2\left|\cos(\theta/2)\right|\), porque, como na lição 6, um cosseno é a soma de duas setas espelhadas. A seta espelhada é \(1 - e^{j\theta}\), o segmento de reta entre dois pontos do círculo, então pela lição 14 o comprimento dela é \(2\left|\operatorname{sen}(\theta/2)\right|\). Depois do deslocamento, a primeira vira a cópia boa e a segunda vira o fantasma, então o fantasma é \(\left|\tan(\theta/2)\right|\) da cópia boa: 41% para θ = 675°.
:::

## Disfarce as vozes

Essas são todas as peças da máquina, então vamos montar tudo em cima de uma voz de verdade. Você escolhe o comprimento do transformador de Hilbert e quanto o caminho do cosseno espera, e pode ouvir o resultado.

A meta do jornal é esta: em todos os tons de 300 a 3.400 Hz, o fantasma tem que ficar **abaixo de 5%** da cópia boa. O **medidor de fantasma** do laboratório mostra o fantasma no pior desses tons. Cada coeficiente aumenta a espera, então use o mínimo que resolver.

[[lab-act2]]

## O que um filtro curto não consegue fazer

O jornal com certeza vai perguntar por que 31 coeficientes não bateram a meta, se o atraso estava certo.

Olhe de novo para o que a gente pediu ao filtro. Logo acima de 0 Hz ele tem que girar um quarto de volta para um lado, e logo abaixo de 0 Hz, um quarto de volta para o outro. Isso é um salto, e a lição 10 mostrou o que um filtro de comprimento finito faz com um salto: ele não consegue dar o salto, então desce em rampa, numa faixa de transição.

[[diagram:hilbert-response]]

Por isso, perto de 0 Hz o filtro não deixa os tons passarem com a força inteira, e uma resposta fraca não consegue cancelar toda a seta espelhada. Digamos que ele deixe passar um certo tom com 0,9 em vez de 1, com a caixa de atraso ajustada direitinho. A seta direta é o 1 original mais os 0,9 que vêm do lado do filtro, ou seja, 1,9. A espelhada é 1 menos 0,9, então sobra 0,1. O fantasma é 0,1 ÷ 1,9 da cópia boa, cerca de 5%.

::: pencil
Agora o filtro deixa passar um tom com só 0,8. Quais são as duas setas, e qual é o tamanho do fantasma?

:::: answer Confira
1,8 e 0,2, então o fantasma é 0,2 ÷ 1,8, cerca de 11% da cópia boa.
::::
:::

Chamando o ganho de G, qualquer que seja ele, a conta é esta:

::: formula
\[ \part{ghost}{\text{fantasma}} = \frac{\part{left}{|1 - G|}}{\part{top}{1 + G}} \]

```python
G = 0.9004   # 31 coeficientes, 300 Hz
left = <<left|abs(1 - G)>>
top = <<top|1 + G>>
<<ghost|print(f"{left / top:.2%}")>>
```

```text
5.24%
```

- left: Quanto da seta espelhada sobrevive. As barras jogam fora o sinal de menos, porque G também pode passar um pouco de 1.
  Here: 0,0996.
- top: Quanto a seta direta soma, em vez de 2.
  Here: 1,9004.
- ghost: O fantasma como parte da cópia boa.
  Here: 5,24%, um pouco acima dos 5% do jornal.
- all: Quanto mais longe de 1 está o ganho, mais fantasma passa.
:::

A mesma coisa acontece perto de 4.000 Hz, onde fica a outra ponta do salto, mas a sua voz para em 3.400 Hz, e o transformador de Hilbert trabalha na voz antes do deslocamento. Um filtro mais comprido deixa a rampa de baixo mais íngreme, e foi por isso que o laboratório precisou de mais de 31.

E a janela? Sem ela, os 31 coeficientes deixam 6,79% em 300 Hz: é o fenômeno de Gibbs da lição 10, agora vazando fantasma para dentro da voz.

::: fold Ganhos e fantasmas com 31 coeficientes
| tom | ganho, Hann | fantasma | ganho, sem janela | fantasma |
|---|---|---|---|---|
| 100 Hz | 0,3866 | 44,2% | 0,7333 | 15,4% |
| 300 Hz | 0,9004 | 5,24% | 1,1458 | 6,79% |
| 1.000 Hz | 1,0016 | 0,08% | 0,9443 | 2,86% |
| 3.400 Hz | 1,0050 | 0,25% | 0,9644 | 1,81% |

Em 100 Hz a lista sem janela se sai melhor, mas nenhuma voz na sua linha desce tanto assim.

[[diagram:edges]]
:::

O que os repórteres ganham com 35 coeficientes em vez de 31? De ouvido, quase nada. Os tons que os 35 salvam ficam perto de 300 Hz, e os fantasmas deles caem perto de 0 Hz, onde ninguém ouve. De 500 Hz para cima, os dois comprimentos deixam menos de 1%. A meta de 5% é uma promessa sobre todos os tons da faixa, que um medidor consegue conferir e o seu ouvido não. O que o ouvido percebe mesmo é a multiplicação simples, ou uma caixa de atraso esquecida.

## Resumindo

::: recap
- Um tom real são duas setas pela metade do tamanho: uma seta direta e uma seta espelhada, que é um **tom negativo**.
- Multiplicar uma ligação por um tom dá a cada tom dela uma cópia boa acima e um fantasma abaixo. O fantasma vem das setas espelhadas da própria ligação, que ficam mais lentas enquanto as diretas ficam mais rápidas. As cópias se sobrepõem, e nenhum filtro consegue separar uma da outra.
- O **sinal analítico**, \(x + j\hat x\), não tem setas espelhadas. O **transformador de Hilbert** produz \(\hat x\) girando todo tom positivo um quarto de volta para trás e todo tom negativo para a frente.
- A **banda lateral única**, \(x\cos\omega_0 n - \hat x\operatorname{sen}\omega_0 n\), desloca a voz com uma cópia só e nenhum fantasma.
- Um transformador de Hilbert de verdade é truncado e passa por uma janela, então ele só acerta aproximadamente, e responde atrasado: o caminho do cosseno precisa esperar por ele.
:::

## Antes de seguir, dê um palpite

::: fold A linha soma uma pequena constante a todas as amostras. O que os repórteres ouvem depois do seu deslocador?
Um tom fraquinho de 300 Hz. Uma constante é um tom de 0 Hz, o transformador de Hilbert não entrega nada para ela, e o caminho do cosseno multiplica a constante pelo cosseno de 300 Hz. Sai um tom do tamanho da constante, que é pequena.
:::

::: fold Alguém passa a sua saída por um segundo deslocador, 300 Hz para baixo. Que voz sai?
A voz de quem ligou, quase como era, só que atrasada. O primeiro deslocador não deixou fantasma, então todos os tons simplesmente voltam para o lugar. Vale a pena avisar o jornal: esse disfarce pode ser desfeito por qualquer pessoa que adivinhe o deslocamento.
:::

## Achou o bug?

Um colega seu escreveu o próprio deslocador, conferiu que um tom de 1.000 Hz sai como um único tom limpo, com o tamanho inteiro e sem um segundo tom, e colocou o programa no ar.

```python
import math

w0 = 2 * math.pi * 300 / 8000
w = 2 * math.pi * 1000 / 8000
x = [math.cos(w * n) for n in range(80)]
# saída de Hilbert perfeita, 15 de atraso
xh = [math.sin(w * (n - 15))
      for n in range(80)]
y = [x[n - 15] * math.cos(w0 * n)
     + xh[n] * math.sin(w0 * n)
     for n in range(15, 80)]
print(round(max(y), 2))
```

::: fold Mostra aí
O sinal de mais deveria ser de menos. Com o mais, quem sobrevive é a outra banda lateral: um tom de 1.000 Hz sai como um tom limpo de 700 Hz, então todas as vozes descem em vez de subir. O teste contava os tons, mas nunca perguntava qual deles tinha saído.
:::

## Agora é com você

1. Você desloca 450 Hz. Alguém liga com um tom de 2.000 Hz. Que tons saem da multiplicação simples, e que tons saem da banda lateral única?
2. Um transformador de Hilbert deixa passar um certo tom com ganho de 0,9443. O fantasma é que parte da cópia boa?
3. Rode o arquivo inicial, que está no alto desta página. Ele ainda disfarça com a multiplicação simples. Mude três linhas até o programa imprimir `done!` (quer dizer “pronto”).

::: fold Confira as respostas
**A primeira.** Multiplicação simples: 2.450 e 1.550 Hz, cada um com metade do tamanho. Banda lateral única: só 2.450 Hz.

**A segunda.** 0,0557 ÷ 1,9443, que dá 2,86%.

**O arquivo.** Coloque `METHOD = "shifter"`, `LENGTH = 35` e `DELAY = 17`. Uma lista mais comprida também serve, com o atraso dela, que é metade do comprimento menos um.
:::

::: fold Faça a sua: uma amostra do deslocador
Escreva a função que pega uma amostra da ligação, mais a amostra correspondente da saída de Hilbert, e devolve a amostra que vai para a linha.

```python
import math

def shifted(x, xh, n, hz):
    ...

w = 2 * math.pi * 1000 / 8000
a = shifted(math.cos(w),
            math.sin(w), 1, 300)
assert round(a, 3) == 0.522
b = shifted(math.cos(2 * w),
            math.sin(2 * w), 2, 300)
assert round(b, 3) == -0.454
c = shifted(math.cos(3 * w),
            math.sin(3 * w), 3, 200)
assert round(c, 3) == -0.951
```

Um jeito de completar: com `a = 2 * math.pi * hz * n / 8000`, devolva `x * math.cos(a) - xh * math.sin(a)`.
:::

## Na próxima ligação

O disque-denúncia está funcionando, e o próximo serviço da sua linha é com uma rede parceira do outro lado do oceano. As ligações que passam por lá voltam com cada palavra dita duas vezes. Um eco você reconhece quando ouve, e na lição 2 você se livrou de um mandando um estalo pela linha e subtraindo o que tinha medido.

Só que desta vez o eco é criado dentro da rede da parceira, aonde o seu estalo não chega. Cada rota por dentro dela tem um atraso próprio, e ninguém conta para você qual rota a ligação pegou. Se você só tem a gravação da ligação, como vai descobrir o atraso?
