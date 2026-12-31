# As teclas que se confundem

## Um 4 forte, descartado

Você baixou a nota de corte do detector de 25% para 12% para que as ligações fracas passassem, e durante uma semana ficou tudo bem. Só que depois o detector começou a ignorar o cliente de volume alto, aquele cujas teclas chegam bem fortes, quando ele aperta o 4, porque a fileira do 7 passa da nova nota de corte junto com a fileira do próprio 4, e duas fileiras ao mesmo tempo querem dizer tecla nenhuma.

Além disso, quem liga pela longa linha rural, e chega fraquinho, continua sem conseguir. O estranho é que dá para ver as teclas dessas pessoas na tela de espectro dos engenheiros (o espectro é quanto tem de cada tom ali dentro), que desenha a semelhança em todos os bins, e não só nos oito de que o teclado precisa.

[[diagram:spectrum-screen]]

Então você mexe no mesmo botão de novo e baixa a nota de corte para a metade. As teclas da linha rural passam, mas agora todo toque forte nas três fileiras de cima é descartado, junto com um monte da fileira de baixo. Você sobe a nota de corte de volta, e as teclas da linha rural somem de novo.

No papel não tem nada de errado, porque cada tom do teclado tem um bin só dele. Então por que a tecla de uma fileira acende um bin que é de outra?

## Quatro amostras que você percorre na mão

Vamos encolher o problema até ele caber num lápis e num papel. Pegue um bloco de só quatro amostras. Os bins dele são 0, 2.000 e 4.000 Hz, e uma semelhança completa é a que você achou na lição 12 para um tom que cai em cima do próprio bin: metade do número de amostras em passos, ou seja, 2 passos aqui.

Um tom de 2.000 Hz, 1, 0, −1, 0, se comporta direitinho. A roda dele caminha 2 passos, o que dá 100%, e os outros dois bins marcam 0%.

Agora toque 1.000 Hz, bem no meio entre os dois primeiros bins. O ponto dele gira só 45° por amostra, então as quatro amostras são 1; 0,71; 0 e −0,71.

::: guess
Dos três bins, 0, 2.000 e 4.000 Hz, quantos marcam zero?
- Um, o mais distante: 4.000 Hz fica bem longe de 1.000 Hz, então ele parece seguro. Percorra e veja.
- Os três: Tem um tom na lista, então pelo menos um bin precisa ouvir alguma coisa.
+ Nenhum deles: Todos pegam alguma coisa, até o mais distante.
---
Comece pelo bin 0, cuja roda nunca gira, então é só somar: 1 + 0,71 + 0 − 0,71 dá 1 passo. Isso é metade de uma semelhança completa, 50%, em 0 Hz, onde não tem nada tocando.
:::

::: pencil
Agora percorra os outros dois. A roda do bin 1 (2.000 Hz) aponta para a direita, para baixo, para a esquerda e para cima. A do bin 2 (4.000 Hz) aponta para a direita, para a esquerda, para a direita e para a esquerda. A que distância do começo cada caminhada termina?

:::: answer Confira
**Bin 1:** 1 passo para a direita, depois 0,71 para baixo, depois nada, e depois −0,71 no sentido “para cima”, o que dá mais 0,71 para baixo. No total são 1 para a direita e 1,41 para baixo, e por Pitágoras isso dá 1,73 passo: **87%**.

**Bin 2:** 1 − 0,71 + 0 + 0,71 dá 1 passo: **50%**.

[[diagram:four-walks]]
::::
:::

Ou seja, um tom sozinho chegou aos três bins, e nenhum deles conta a história direito.

::: /guess

## A mesma coisa com oito amostras

Com oito amostras são cinco bins, separados por 1.000 Hz, de 0 a 4.000. Um tom de 1.000 Hz cai em cima de um deles, e as cinco semelhanças dão 0, 100, 0, 0 e 0%. Leve o tom para o meio do caminho até o próximo bin, 1.500 Hz, e elas passam a dar 25, 60, 70, 30 e 25%.

[[diagram:leakage]]

Você viu isso na lição 12, onde a gente chamou de respingo tudo o que vai parar em outros bins e contou que o nome mais usado para ele é vazamento. Aqui o que interessa é a parte desse respingo que vai mais longe, então é nesse sentido que a gente vai usar o nome. **Vazamento** (*leakage*) é o que um tom deixa nos bins além de um ou dois mais próximos dele. Ele acontece porque o bloco termina no meio de uma volta.

Dá para ver essa última parte acompanhando os dois pontos. Em oito amostras, o ponto de 1.000 Hz dá exatamente uma volta e está de novo onde começou. Já o de 1.500 Hz dá uma volta e meia, então o bloco para quando o ponto está do outro lado.

[[diagram:mid-turn]]

Mas por que o lugar onde o tom para faria diferença para um bin? Vamos ver o que um bin faz com um tom que não terminou a volta.

## A seta que sobra

Lembre da lição 6 que um tom de verdade são a **seta direta** e a **seta espelhada**, duas setas de meio tamanho girando em sentidos opostos.

[[diagram:two-arrows]]

Um bin pega a sua roda de teste e gira as duas setas para trás, amostra por amostra. Depois ele emenda as setas já giradas, uma na ponta da outra. É a caminhada da lição 12, feita uma vez para cada seta. Vamos chamar a caminhada da seta direta de **corrente**, e a da outra de **corrente espelhada**.

Siga primeiro a corrente. Quando o tom cai em cima do bin, a roda de teste tira exatamente o giro que o tom acrescenta, então a seta fica parada e todas as cópias dela se alinham numa reta. Uma corrente reta é uma semelhança completa, os 100% contra os quais toda semelhança é medida.

Fora do bin, a seta não fica parada. Ela continua girando na diferença entre as duas velocidades, e vamos chamar essa seta de **seta que sobra**, porque o giro dela é o que sobra depois que a roda desconta o seu. Na sua caminhada de quatro amostras, o tom girava 45° por amostra e a roda do bin 1 girava 90° para trás, o que deixa 45° por amostra no sentido horário. Quatro setas abertas em leque desse jeito não chegam tão longe quanto quatro em linha reta.

Agora pegue oito amostras de 1.500 Hz contra o bin de 1.000 Hz. O tom gira 67,5° por amostra e a roda devolve 45°, então a seta que sobra gira 22,5°. Em oito amostras isso dá meia volta.

[[diagram:leftover]]

A corrente se abre em leque e para a 64% da distância de uma reta. A segunda corrente da figura, para um tom de 2.000 Hz, é o octógono da lição 12: a seta que sobra dá uma volta inteira, então a corrente faz o contorno todo e termina onde começou.

**Quando a seta que sobra dá no bloco uma, duas, três ou mais voltas inteiras, a corrente dela fecha e não soma nada. (A exceção é ela dar voltas inteiras a cada amostra, porque aí fica parada, como se não girasse.) Quando ela não gira, você tem uma semelhança completa, mas um pedaço de volta deixa alguma coisa para trás.**

::: pencil
Oito amostras de novo, agora no bin de 3.000 Hz, cuja roda gira 135° para trás por amostra. A corrente da seta direta fecha para um tom de 1.000 Hz? E para um de 1.500 Hz?

:::: answer Confira
O tom de 1.000 Hz gira 45° por amostra, então a seta que sobra gira 90° no sentido horário. Em oito amostras isso dá 720°, duas voltas inteiras, e a corrente fecha. Com o de 1.500 Hz, que gira 67,5°, a seta que sobra gira 67,5° no sentido horário, e 540° é uma volta e meia: a corrente não fecha.
::::
:::

Um tom que cai em cima de um bin dá voltas inteiras no bloco, então contra qualquer outro bin as correntes dele fecham, as duas. É por isso que ele não vaza para lugar nenhum.

## A corrente espelhada

A seta espelhada também monta a corrente dela. Depois da roda de teste ela costuma girar rápido, então as setas quase se cancelam e a corrente fica curta. No bin de 1.000 Hz, para o nosso tom de 1.500 Hz, a corrente é de 64% e a corrente espelhada, de 15%.

A semelhança do bin é o resultado das duas emendadas uma na outra. Se a corrente espelhada apontasse no mesmo sentido da outra, o total seria 79%, e se apontasse direto para trás, seria 49%. Para onde ela aponta depende de onde o ponto estava quando o bloco começou.

Com a nossa partida, ela aponta meio para trás no bin de 1.000 Hz e meio para a frente no bin de 2.000 Hz. É por isso que os dois bins mais próximos marcam 60% e 70%, mesmo que a corrente principal tenha 64% nos dois.

[[diagram:two-chains]]

Então, quando você olha um bin entre 0 e 4.000 Hz, a corrente diz mais ou menos o tamanho do vazamento, e a corrente espelhada empurra esse valor um pouco para cima ou para baixo, conforme a partida. Perto das duas pontas o empurrão é grande, e nos próprios bins das pontas as duas correntes têm o mesmo comprimento, como no bin 0 das suas quatro amostras.

Agora mexa você: no tom, no ponto de partida e no comprimento do bloco.

[[lab]]

## Uma curva só por trás de todos os bins

Quando você arrasta o tom de um bin até o próximo, as semelhanças não pulam ao acaso. Deixe a corrente espelhada de lado por um momento, e a corrente segue uma única curva suave, centrada no tom. Cada bin só lê a curva no lugar onde ele calhou de estar.

Os zeros têm explicação. Um bin que está a d bins do tom vê uma seta que sobra dando d voltas no bloco. Então a um bin de distância ela dá uma volta, a dois bins dá duas voltas, e a curva tem que encostar no zero em cada um desses pontos.

No meio, em volta do tom, fica um formato que você já conhece. Na lição 10 ele era a resposta do truncamento da lista de um filtro, e o seu bloco é um truncamento do som, somando as mesmas setas girando. O nome mais usado para ele é **lóbulo principal**: o morro de semelhanças em volta de um tom, até o primeiro zero de cada lado. Com o bloco do jeito que está, truncado nas duas pontas, o lóbulo alcança um bin para cada lado. Num bloco de 256 amostras, são 31,25 Hz.

[[diagram:main-lobe]]

Entre os outros zeros a curva volta a subir, várias vezes. São os lóbulos laterais da lição 10: cada **lóbulo lateral** é um morro menor além do lóbulo principal, que leva vazamento para bins distantes do tom. O primeiro chega a 22% de uma semelhança completa, mais ou menos a um bin e meio de distância, e os seguintes diminuem devagar.

[[diagram:side-lobes]]

Dá para escrever a curva toda numa fórmula só. Chame de d a distância do tom até o bin, contada em bins, e de N o comprimento do bloco, como antes. Os ângulos estão nos radianos da lição 6, em que π é meia volta.

::: formula
\[ \part{match}{\text{semelhança}} = \part{size}{\left| \frac{\part{top}{\operatorname{sen}(\part{turns}{\pi d})}}{\part{bottom}{N \operatorname{sen}(\pi d / N)}} \right|} \]

```python
import math

N, d = 8, 0.5
x = <<turns|math.pi * d>>
top = <<top|math.sin(x)>>
bottom = <<bottom|N * math.sin(x / N)>>
<<match|print(round(<<size|abs(top / bottom)>>, 2))>>
```

```text
0.64
```

- turns: Meia volta para cada bin de distância.
  Here: meio bin, portanto um quarto de volta.
- top: É zero sempre que d é um número inteiro. São os zeros da curva.
  Here: o seno de um quarto de volta, que é 1.
- bottom: Cresce conforme você se afasta do tom, então os lóbulos laterais diminuem.
  Here: 8 × sen(11,25°), cerca de 1,56.
- size: Uma semelhança é um comprimento, então o sinal de menos vai embora.
  Here: 1 ÷ 1,56.
- match: A corrente sozinha, sem janela, para d diferente de 0. Em d = 0 a semelhança é 1.
  Here: 0,64, o seu leque de oito setas.
:::

::: fold De onde vem a fórmula, em quatro passos
O livro que este curso segue, Oppenheim e Schafer, *Discrete-Time Signal Processing* (1989), faz essa conta no capítulo 11. O que vamos mostrar: sem janela, uma seta de um tom a d bins de um bin forma uma corrente cujo comprimento, como fração de uma semelhança completa, é a fórmula de cima.

Três lembretes da lição 6. O ângulo por amostra em radianos é \(\omega = 2\pi \times \text{tom} / 8000\). A letra \(j\) é um quarto de volta no sentido anti-horário, então \(j \times j = -1\). Já \(e^{j\omega n}\) é o próprio ponto depois de \(n\) amostras.

*Demonstração.*

::: steps
Pegue a seta direta no tamanho inteiro e a roda de teste do bin k, que gira \(\omega_k = 2\pi k / N\) para trás por amostra. O bin soma
\[ X[k] = \sum_{n=0}^{N-1} e^{j\omega n} e^{-j\omega_k n} = \sum_{n=0}^{N-1} e^{j\Delta n}, \qquad \Delta = \omega - \omega_k. \]
Why: os dois giros se juntam num só, que é a seta que sobra, girando \(\Delta\) por amostra.

Se \(\Delta\) é zero ou um número inteiro de voltas por amostra, todas as setas apontam para o mesmo lado. Em todos os outros casos,
\[ \sum_{n=0}^{N-1} e^{j\Delta n} = \frac{1 - e^{j\Delta N}}{1 - e^{j\Delta}}. \]
Why: é a soma da demonstração da lição 12. O numerador é o vão entre o começo e o fim da corrente.

Para qualquer ângulo x, \(\left|1 - e^{jx}\right| = 2\left|\operatorname{sen}(x/2)\right|\).
Why: \(1 - e^{jx} = e^{jx/2}\left(e^{-jx/2} - e^{jx/2}\right) = -2j\, e^{jx/2} \operatorname{sen}(x/2)\), e \(-j\) e \(e^{jx/2}\) só giram uma seta.

Então o comprimento é \(\left| \operatorname{sen}(N\Delta/2) / \operatorname{sen}(\Delta/2) \right|\). Divida por N, o comprimento de uma corrente reta de N setas de tamanho inteiro, e coloque \(\Delta = 2\pi d / N\):
\[ \text{semelhança} = \left| \frac{\operatorname{sen}(\pi d)}{N \operatorname{sen}(\pi d / N)} \right| \]
Why: um tom d bins acima do bin dá d voltas a mais que a roda ao longo do bloco (se estiver d abaixo, d voltas a menos, e o comprimento é o mesmo). As setas de um tom de verdade e a semelhança completa dele têm metade do comprimento, as duas, então a fração não muda.
:::

\(\blacksquare\)

A seta espelhada dá a mesma soma com \(-\omega\) no lugar de \(\omega\): é a corrente espelhada.

Aqui estão o vão do segundo passo e a corda do terceiro.

[[diagram:chain-gap]]

[[diagram:chord]]

Para uma distância de muitos bins, mas ainda pequena perto de N, o numerador oscila entre 0 e 1 e o denominador é cerca de \(\pi d\). Então os lóbulos laterais encolhem como 1 ÷ (π d): 22% perto de um bin e meio, e ainda 3% a dez bins e meio.
:::

## De volta ao 4 forte

Os seus blocos têm 256 amostras, então os bins ficam separados por 31,25 Hz. Os quatro tons de fileira do teclado são lidos nos bins 22, 25, 27 e 30, e nenhum deles cai em cima do próprio bin. O tom de fileira do 4, 770 Hz, fica cerca de um terço de bin abaixo do bin 25, então ele vaza.

Para onde ele vaza? O bin 27, onde você lê a fileira do 7, fica a pouco mais de dois bins dali, no segundo lóbulo lateral.

[[diagram:keypad-leak]]

Um tom forte de 770 Hz marca 81% no próprio bin e 13% no bin do 7, o que já passa da sua nota de corte, sem ajuda de ninguém.

::: fold Os quatro tons de fileira nos quatro bins de fileira
Cada tom sozinho, com força total, partindo do lado direito da roda.

| tom | bin 22 | bin 25 | bin 27 | bin 30 |
|---|---|---|---|---|
| 697 Hz | **86%** | 10% | 5% | 3% |
| 770 Hz | 10% | **81%** | 13% | 6% |
| 852 Hz | 5% | 11% | **89%** | 8% |
| 941 Hz | 2% | 2% | 4% | **98%** |

Os bins 22, 25, 27 e 30 são onde você lê as fileiras do 1, do 4, do 7 e do *.
:::

Um 4 de verdade também traz o tom de coluna, de 1.209 Hz, e cada tom começa onde calhar. Isso muda as correntes menores, então o vazamento de um 4 forte no bin do 7 vai parar em qualquer lugar entre 8,9% e 14,6%. De 256 pares de partidas, espalhados por igual em volta da roda, 204 fazem o toque ser descartado: 144 por causa da fileira do 7, e os outros 60 por causa da fileira do 1.

::: fold Por que só às vezes: as correntes, uma por uma
A corrente que vai de 770 Hz para o bin 27 é de 12,2%. A seta espelhada está a cerca de 52 bins desse bin, então a corrente espelhada é minúscula, 0,6%. O tom de coluna acrescenta uma corrente própria, de 2,3%, com uma partida que não tem relação com a outra.

[[diagram:phase-wobble]]
:::

Agora coloque as teclas da linha rural na mesma escala. Elas chegam com um décimo da força, então os bins delas marcam de 7,7% a 10,2%.

[[diagram:bar-seesaw]]

Para ouvir todas as teclas da linha rural, a nota de corte precisa ficar abaixo de 7,7%. Para manter todo 4 forte fora da fileira do 7, ela precisa ficar em 14,6% ou mais. **O próprio tom de uma tecla fraca pode ser menor que o vazamento de uma tecla forte**, e nesse caso não existe nota de corte que funcione. Então mexer nela não resolve.

## Suavize as pontas

O problema começa nas duas pontas do bloco. A volta é interrompida ali, e as setas dessa ponta são tão compridas quanto as do meio, então o pedaço que não terminou conta por inteiro.

Você já consertou um truncamento brusco antes. Na lição 10, truncar o filtro ideal fazia o ganho ondular, e você suavizou as pontas com uma janela de Hamming. Faça o mesmo com as amostras: antes da FFT, multiplique o bloco por pesos que sobem a partir do zero e depois voltam para ele. Vamos usar uma prima próxima da janela de Hamming, a **janela de Hann**, um cosseno só que começa em 0, sobe até 1 no meio e desce de novo.

Agora a semelhança precisa de uma nova semelhança completa como referência, porque a janela encolheu as setas. Por isso a gente divide pela metade da soma dos pesos, e um tom em cima do próprio bin continua marcando 100%.

::: formula
\[ \begin{aligned} \part{weight}{w[n]} &= \tfrac12 - \tfrac12 \cos(2\pi n / N) \\ \part{match}{\text{semelhança}} &= \frac{\part{walk}{\left| \sum_{n=0}^{N-1} \part{soft}{w[n]\, x[n]}\, \part{wheel}{e^{-j 2\pi k n / N}} \right|}}{\part{full}{\tfrac12 \sum_{n=0}^{N-1} w[n]}} \end{aligned} \]

```python
import cmath, math

N, k = 256, 27
X = full = 0
for n in range(N):
    a = 2 * math.pi * n / N
    w = <<weight|0.5 - 0.5 * math.cos(a)>>
    x = math.cos(2*math.pi*770*n/8000)
    wheel = <<wheel|cmath.exp(-1j * a * k)>>
    <<walk|X += <<soft|w * x>> * wheel>>
    <<full|full += w / 2>>
<<match|print(round(<<walk|abs(X)>> / full, 3))>>
```

```text
0.027
```

- weight: Metade de um menos um cosseno: 0 no começo do bloco, 1 no meio, e de volta rumo ao 0.
  Here: na amostra 64, a um quarto do caminho, o peso é um meio.
- soft: Cada amostra diminuída pelo seu peso, com uma multiplicação para cada uma.
  Here: as primeiras e as últimas amostras quase somem.
- wheel: A roda de teste do bin k na amostra n, girando para trás.
  Here: o bin 27, onde você lê a fileira do 7.
- walk: A mesma caminhada de sempre, agora sobre as amostras suavizadas, e o comprimento dela.
  Here: um tom forte de 770 Hz.
- full: O que um tom no próprio bin caminharia, uma semelhança completa: metade de todos os pesos.
  Here: 64 passos, no lugar de 128.
- match: A fração de uma semelhança completa.
  Here: 2,7%, onde o bloco sem janela marcava 13%.
:::

[[diagram:hann-taper]]

Olhe as duas pontas das correntes. A corrente sem janela para no meio de uma volta com uma seta de tamanho inteiro, enquanto a suavizada entra e sai de mansinho, então termina quase onde começou. O primeiro lóbulo lateral cai de 22% para 2,7%. O preço são 256 multiplicações por bloco, pouco perto das 4.096 da FFT.

Agora teste todas as teclas completas (fileira e coluna), dos dois clientes, com 256 pares de partidas para cada uma. O pior vazamento é de 2,7%, o tom forte mais fraco marca 92% no próprio bin, e o mais fraco da linha rural marca 9,2%. Coloque a nota de corte em 5% e as 32 teclas são reconhecidas, desde que o bloco fique inteirinho dentro do toque.

::: fold Por que Hann e não Hamming
A janela de Hamming, 0,54 − 0,46 cos(2πn/N), também conserta este teclado. Só que os lóbulos laterais distantes dela morrem mais devagar: a dez bins e meio, Hamming vaza 0,4% e Hann, 0,03%. Além disso, Hann chega a exatamente 0 nas pontas, enquanto Hamming para em 0,08.
:::

## Por que não esperar só a metade?

Uma colega se animou. “Os vazamentos estão minúsculos agora”, ela diz, “então vamos usar blocos de 128 amostras e responder duas vezes mais rápido.”

::: guess
Você mantém a janela de Hann e reduz o bloco à metade. O que acontece com os vazamentos?
- Continuam minúsculos: A janela ainda suaviza as pontas, então parece seguro. Mas conte a que distância os bins estão agora.
- Os distantes aumentam: Os lóbulos laterais distantes continuam tão baixos quanto antes, então olhe para os vizinhos.
+ Os vizinhos explodem: Isso mesmo, o vazamento passa da metade do próprio tom.
---
Um 1 forte, em 697 Hz, marca **61%** no bin que você usa para 770 Hz. Isso não é lóbulo lateral: o tom da fileira vizinha agora está dentro do lóbulo principal.
:::

Uma janela abaixa os lóbulos laterais, mas também alarga o lóbulo principal. Repare onde fica o peso dela: ele só passa de um meio na metade central do bloco. Então o bloco suavizado age mais ou menos como um bloco com a metade do comprimento, e um bloco mais curto tem um lóbulo mais largo.

[[diagram:effective-length]]

Na verdade, o lóbulo principal de Hann chega exatamente duas vezes mais longe que o do bloco sem janela, dois bins para cada lado.

::: fold Por que exatamente dois bins
O cosseno da janela são duas setas espelhadas, cada uma girando o equivalente a um bin ao longo do bloco, em sentidos opostos. Então uma corrente de Hann são três correntes sem janela somadas como setas: metade da que está no tom, menos um quarto da que está deslocada um bin para cada lado. Cada curva sem janela é zero em todo bin inteiro menos no centro dela, então a soma é zero em todo bin inteiro, menos no do próprio tom e nos dois ao lado.

[[diagram:hann-three-curves]]
:::

Com 128 amostras, dois bins são 125 Hz de cada lado, e 770 Hz está a só 73 Hz de 697. Com 256 amostras são 62,5 Hz, e o vizinho fica de fora.

[[diagram:window-trade]]

Essa é a troca que toda janela faz. Com lóbulos laterais baixos você consegue ouvir um tom fraco longe de um forte, e com um lóbulo principal estreito você consegue separar dois tons próximos. O bloco sem janela tem o lóbulo principal mais estreito e os piores lóbulos laterais, e uma janela suave troca uma coisa pela outra.

::: /guess

## Onde os bins caem

Você já tem a janela, mas ainda falta escolher o comprimento do bloco. Tem uma conta que parece resolver isso. Exija que um lado do lóbulo principal de Hann, 2 × 8.000 ÷ N Hz, seja menor que os 73 Hz que separam os tons mais próximos, e você precisa de mais de 219 amostras.

::: pencil
Antes de confiar nessa conta, teste com 224 amostras, que passam nela. Os bins ficam separados por 8.000 ÷ 224 = 35,7 Hz, e você lê a fileira do 1 no bin 20. A quantos bins dali está um tom de 770 Hz?

:::: answer Confira
O bin 20 fica em 20 × 35,7 = 714,3 Hz. São 55,7 Hz até 770 Hz, ou **1,56 bin**: bem dentro do lóbulo principal, onde um 4 forte coloca 14% na fileira do 1. É demais.
::::
:::

O detector nunca vê a curva, só os bins. Então o que conta é a distância entre um tom vizinho e o bin que você lê de verdade, onde quer que esse bin tenha caído. Perto da borda o lóbulo principal de Hann já está baixo, então o vizinho não precisa estar totalmente do lado de fora. **Com teclas fortes mais ou menos dez vezes maiores que as fracas, o tom de cada fileira ou coluna vizinha precisa estar a pelo menos 1,75 bin, aproximadamente, do bin que você lê.** Uma linha com volume mais alto faz vazamentos maiores e precisa de mais espaço.

Também existe um teto. Um toque de tecla pode durar só cerca de 40 ms, o que são 320 amostras, e um bloco precisa caber dentro de um toque. As suas 256 amostras cabem, e com elas o tom vizinho mais próximo fica a 2,26 bins.

::: fold Todos os comprimentos de 176 a 336 amostras
Perto da borda do lóbulo principal, a curva de Hann marca cerca de 9% a 1,67 bin e 5% a 1,79. Um bloco mais comprido não é automaticamente melhor.

[[diagram:lobe-vs-length]]
:::

::: fold Um bloco mais comprido não dispensaria a janela?
Quase nunca. O bloco mais comprido que cabe num toque, de 320 amostras sem janela, ainda vaza até 10,7%, enquanto a tecla mais fraca da linha rural marca 6,8%. De todos os comprimentos até 320, exatamente um bloco sem janela passa raspando, o de 299 amostras: o pior vazamento dele é de 8,9% e a tecla mais fraca marca 9,0%. Com uma amostra a mais ou a menos ele falha, e falha também numa linha com volume um pouquinho mais alto. A janela abre o vão de 2,7% até 9,2%.
:::

## Alguns toques ainda somem

Uma semana depois o cliente de volume alto volta: “De vez em quando um toque rápido simplesmente desaparece.” A janela está lá e a nota de corte está certa. O que você ainda não olhou foi onde os blocos caem.

O seu detector pega um bloco depois do outro, um novo a cada 256 amostras, e um toque pode durar só 320. Quando nenhum bloco fica inteiro dentro do toque, o toque se divide entre blocos, e cada um fica com um pedaço. Um bloco assim tem o começo ou o fim do toque em algum lugar no meio dele: uma borda brusca que a janela não suaviza. Então ele vaza, e um toque forte acaba descartado. Numa simulação com 4.000 toques fortes de 40 ms, cerca de um terço nunca foi lido.

[[diagram:blocks-apart]]

::: pencil
De quantas em quantas amostras um bloco novo precisa começar, para que sempre um deles fique inteiro dentro de um toque de 320 amostras? O seu chip aguenta o custo? Ele consegue fazer 32.000 multiplicações a cada 256 amostras, e um bloco custa 4.096 para a FFT e 256 para a janela.

:::: answer Confira
A cada 320 − 256 = **64 amostras**. São quatro blocos onde havia um, 4 × 4.352 = 17.408 multiplicações, então o chip aguenta.

Na mesma simulação, todos os toques fortes e todos os da linha rural passaram a ser lidos, e nenhum como tecla errada. Uma tecla que vários blocos relatam continua contando uma vez só.

[[diagram:blocks-overlap]]
::::
:::

## Não dá para só acrescentar zeros?

A sua colega tem mais uma ideia. “Deixa o bloco curto”, ela diz, “e cola um monte de zeros no final. A FFT recebe uma lista maior, então os bins ficam mais juntos.” Sobre os bins ela tem razão. Isso se chama **completar com zeros** (*zero padding*): acrescentar zeros no fim de um bloco antes da DFT, o que deixa os bins dela mais juntos.

Complete as suas 256 amostras de 770 Hz até 2.048, e os bins ficam separados por 3,9 Hz. Um deles agora cai quase em cima do tom e marca praticamente 100%. Mas o bin em 843,75 Hz, onde você lê a fileira do 7, marca o mesmo que antes.

[[diagram:zero-padding]]

Os zeros não acrescentam som nenhum, então não têm como mudar a curva. Eles só fazem a curva ser lida em passos mais finos. **Completar com zeros nunca estreita o lóbulo principal.** Um bloco de Hann de 128 amostras com um tom forte de 697 Hz continua marcando 38% exatamente em 770 Hz, por mais zeros que você coloque (os 61% de antes eram no bin de 750 Hz). Para separar tons próximos, você precisa de mais amostras de verdade.

::: fold O mesmo morro com poucos pontos e com muitos
[[diagram:padding-myth]]
:::

## Conserte o seu detector

Chegou a hora de ajustar o detector por conta própria. Uma central de atendimento entrou na linha, com fones tão fortes que as teclas dela chegam com o dobro da força das do cliente de volume alto. A central e o cliente rural apertam, cada um, as 16 teclas. Você escolhe a janela, o comprimento do bloco e a nota de corte.

1. Faça os 32 toques serem reconhecidos.
2. Mantenha o bloco dentro de um toque de 40 ms.

No laboratório, todo bloco começa junto com o toque. Na sua linha, blocos que começam com frequência suficiente garantem que um deles pegue o toque inteiro. O laboratório marca, na mesma escala, o pior vazamento de todas as teclas fortes e o bin próprio mais fraco de todas as teclas rurais. Você termina quando o vazamento está à esquerda, a tecla rural à direita e a sua nota de corte no meio dos dois.

[[lab-act2]]

::: broccoli
Um toque foi descartado? Algum vazamento está acima da nota de corte. Um toque nunca foi ouvido? A nota de corte está acima de uma tecla de verdade. Se nenhuma nota de corte resolve as duas coisas, as duas marcas estão na ordem errada, e quem precisa mudar é a janela ou o comprimento.
:::

## Resumindo

::: recap
- O **vazamento** vem de o bloco terminar no meio de uma volta da **seta que sobra**. Uma, duas ou mais voltas inteiras no bloco fecham a corrente (a não ser que a seta dê voltas inteiras a cada amostra).
- Cada bin monta uma **corrente** e uma **corrente espelhada**. Entre os bins das pontas, a corrente define o tamanho de um vazamento, e a corrente espelhada empurra esse valor conforme a partida.
- As semelhanças seguem uma curva só: o **lóbulo principal** em volta do tom e, depois, os **lóbulos laterais**, que levam vazamento para bins distantes.
- Uma **janela de Hann** abaixa o primeiro lóbulo lateral de 22% para 2,7% e dobra o alcance do lóbulo principal, então o comprimento do bloco precisa levar em conta onde caem os bins dos vizinhos.
- Um detector ao vivo também precisa que os blocos comecem com frequência suficiente para um deles ficar dentro do toque mais curto: aqui, a cada 64 amostras.
- **Completar com zeros** lê a mesma curva em passos mais finos, mas nunca estreita o lóbulo principal.
:::

## Antes de seguir, dê um palpite

::: fold Um bloco de 64 amostras tem exatamente 5 voltas de um tom. Sem janela, o que vaza para o bin 9?
Nada. Contra o bin 9, a seta que sobra dá 4 voltas e a espelhada dá 14, então as duas correntes fecham.
:::

::: fold Um bloco de 400 amostras. Até quantos Hz o lóbulo principal de Hann chega de cada lado?
Os bins ficam separados por 8.000 ÷ 400 = 20 Hz, e dois bins são 40 Hz. Só que esse bloco dura 50 ms, comprido demais para o seu teclado.
:::

::: fold Um tom fraco fica a cerca de 10 bins de um forte que não está em cima de um bin. Com janela ou sem?
Com janela. Sem ela, os lóbulos laterais nessa distância ainda chegam a cerca de 3% do tom forte. Os de Hann são umas cem vezes mais baixos.
:::

## Achou o bug?

Um colega coloca a janela de Hann no detector e testa com um tom que cai bem em cima do bin 32.

```python
import cmath, math

N, k = 256, 32
total = 0
for n in range(N):
    a = 2 * math.pi * n / N
    w = 0.5 - 0.5 * math.cos(a)
    x = math.cos(a * k)
    total += w * x * cmath.exp(-1j * a * k)

full = N / 2
print(round(abs(total) / full, 2))
```

::: fold Mostra aí
O programa imprime 0.5, e devia imprimir 1. O código ainda divide por N ÷ 2, a semelhança completa de um bloco sem janela, mas a janela jogou fora metade disso. Toda semelhança cai pela metade, então, com a nota de corte em 5%, a tecla rural mais fraca, que marca 9,2% quando é medida direito, marca 4,6% e nunca é ouvida. Uma semelhança completa é metade da soma dos pesos.
:::

## Agora é com você

1. Oito amostras, um tom de 3.500 Hz e o bin de 3.000 Hz. Quanto a seta que sobra gira ao longo do bloco, e a corrente fecha?
2. Você completa um bloco com zeros até 2.048 amostras. Qual é a distância entre os bins, e qual deles está mais perto de 770 Hz?
3. Rode o arquivo inicial, que está no começo desta página. Ele aperta as 16 teclas nas duas linhas, descarta teclas fortes e nunca ouve as fracas. Mude duas linhas até o programa imprimir `done!` (pronto).

::: fold Confira
**A primeira.** 157,5° − 135° dá 22,5° por amostra, o que soma meia volta. A corrente não fecha.

**A segunda.** Os bins ficam separados por 8.000 ÷ 2.048, cerca de 3,9 Hz, e o mais próximo de 770 é o bin 197, em 769,5 Hz.

**O arquivo.** É `WINDOW = "hann"` e um `BAR` acima do pior vazamento e abaixo da tecla fraca mais fraca, como 0.05. As 256 amostras podem ficar.

Sem janela você precisaria de `N = 299` e um `BAR` de 0.09, sem nenhuma margem. Experimente, e depois tente 298.
:::

::: fold Construa: a sua própria semelhança com janela
Escreva `match(x, k)`: entram um bloco de amostras e o número de um bin, e a função devolve a fração de uma semelhança completa, com uma janela de Hann. Os testes usam o tom forte de 770 Hz de antes.

```python
import cmath, math

def match(x, k):
    ...

x = [math.cos(2*math.pi*770*n/8000)
     for n in range(256)]
assert round(match(x, 25), 2) == 0.92
assert round(match(x, 27), 3) == 0.027
```
:::

::: fold Um jeito de escrever
```python
import cmath, math

def match(x, k):
    N = len(x)
    total = full = 0
    for n in range(N):
        a = 2 * math.pi * n / N
        w = 0.5 - 0.5 * math.cos(a)
        total += w * x[n] * cmath.exp(-1j*a*k)
        full += w / 2
    return abs(total) / full

x = [math.cos(2*math.pi*770*n/8000)
     for n in range(256)]
print(round(match(x, 25), 2))
print(round(match(x, 27), 3))
```
:::

## Na próxima ligação

O teclado funciona, e o próximo pedido vem de um jornal. As pessoas vão ligar para o disque-denúncia deles com histórias que não deveriam estar contando, então toda voz precisa ser disfarçada antes de um repórter ouvir. O plano é subir todos os tons da ligação em 300 Hz, o que mantém as palavras e esconde quem está falando.

Você sabe como fazer uma roda girar mais rápido: é só multiplicar por outra roda. Então você multiplica a ligação por um tom de 300 Hz e coloca no ar. Uma hora depois os repórteres ligam para dizer que existe uma segunda voz por baixo de cada pessoa, um pouco mais grave, resmungando as mesmas palavras.

De onde veio essa segunda voz, se tudo o que você fez foi multiplicar?
