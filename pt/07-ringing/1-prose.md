# O sininho depois do estalo

## Um tim em cada ligação

O apito da linha dois sumiu, e você podia encerrar o dia. Só que agora dá para ouvir um *tim* bem pequeno no começo de cada ligação, como se alguém tivesse batido de leve num copo. Ele é tão fraquinho que quase ninguém ia comentar. Mas um cliente comenta, e, depois que você ouve uma vez, não consegue mais deixar de ouvir.

Vamos pensar no que pode ter mudado. Foi uma coisa só: o filtro notch que você colocou para tirar aquele apito. Esta é a regra, exatamente como ela está rodando agora:

```
out[n] = 0.905 * (x[n] + x[n - 2])
         - 0.81 * out[n - 2]
```

Um par de zeros fica em cima do apito, no alto do círculo unitário, e um par de polos fica bem ao lado, com raio 0,9.

Para descobrir de onde vem o *tim*, você grava uma ligação no momento em que a chamada conecta. Toda ligação da sua linha começa com um estalo: um relé fecha e, durante uma única amostra, o sinal dá um pulo e volta. Um estalo tem um pouco de cada tom, todos em quantidades iguais, e depois que ele passa não devia sobrar nada para ouvir.

O medidor de frequências da lição 5 consegue conferir isso. Lá ele media tons constantes, mas desta vez você vai deixar que ele escute só o que sai logo *depois* do estalo.

[[diagram:meter]]

Só que tem alguma coisa ali: um pico fino exatamente em 2.000 Hz, em cima de um piso baixo. Isso quer dizer que um som continua depois que o estalo acabou, e esse é o seu *tim*. Daqui para a frente a gente vai chamar esse resto de som de **o som que fica**. (Para pesquisar, o nome é *ringing*.)

Espere aí, 2.000 Hz? É justamente o tom que o seu filtro existe para remover, e agora é o filtro que está **produzindo** esse tom. Você esperaria um erro no código, mas não tem erro nenhum. Até o fim desta lição você vai saber por que um notch tão estreito sempre deixa um som para trás, e vai poder escolher quanto tempo ele dura.

## Um estalo, amostra por amostra

A lição 2 mostrou como interrogar um filtro: mande um estalo para o notch, uma única amostra valendo 1 e depois só zeros, e anote tudo o que volta. Essa é a resposta ao impulso.

Cada saída é 0,905 vezes a soma da entrada de agora com a entrada de duas amostras atrás, menos 0,81 vezes a saída de duas amostras atrás. Antes do estalo só existe silêncio, e o filtro começa em repouso.

::: guess
O estalo acaba na mesma hora e, depois de n = 2, o lado da entrada na regra só recebe zeros. Quando é que a saída para?

- Logo depois de n = 0: Em n = 2 a regra ainda encontra o estalo, duas amostras atrás. Além disso, ela olha para a própria saída antiga.
- Depois de n = 2, quando o estalo sai da memória: O lado da entrada para mesmo aí. Agora olhe a outra linha da regra, a que tem out.
+ Nunca, ela só vai diminuindo: Isso. Toda saída volta para dentro do filtro duas amostras depois, então sempre sobra um pouquinho para realimentar.
---
Estas são as primeiras amostras. As ímpares nunca recebem nada, então são todas 0, e a tabela nem mostra.

| n | da entrada | da realimentação | saída |
|---|---|---|---|
| 0 | 0,905 | 0 | 0,905 |
| 2 | 0,905 | −0,733 | 0,172 |
| 4 | 0 | −0,139 | −0,139 |
| 6 | 0 | 0,113 | 0,113 |
| 8 | 0 | −0,091 | −0,091 |
| 10 | 0 | 0,074 | 0,074 |
:::

O estalo já acabou faz tempo, mas ainda está saindo alguma coisa. Ela vai ficando cada vez menor, só que nunca chega de vez a zero.

[[diagram:click-ring]]

Esse resto de som tem um formato. Comece em n = 2 e conte todas as amostras, inclusive as vazias: sobe, nada, desce, nada, sobe. Isso é 1, 0, −1, 0, um ponto que dá um quarto de volta por amostra, o que na sua linha quer dizer 2.000 Hz. É o seu *tim*.

E os tamanhos? De n = 4 em diante o lado da entrada fica calado, então cada saída é −0,81 vezes a de duas amostras antes: 0,172 dá −0,139, que por sua vez dá 0,113. A cada duas amostras, o som que fica conserva 0,81, que é 0,9 × 0,9. Então, a cada amostra ele conserva 0,9, o raio dos seus polos. A lição 6 disse que o raio de um polo é quanto do som sobrevive a cada amostra, e agora esse número apareceu nas suas próprias contas.

::: /guess

## Uma espiral e a sombra dela

Você já viu esse desenho. Na lição 6, você pegou o ponto p = 0,9j, multiplicou por ele mesmo várias vezes e viu o ponto descer em espiral para o centro, dando um quarto de volta e encolhendo para 0,9 a cada passo.

O que você ouve é essa espiral vista de lado. Trace uma reta do ponto até o eixo horizontal, para baixo ou para cima. O lugar onde ela cai é a **sombra** do ponto, a posição horizontal dele. Você lê amostras nas rodas desse jeito desde a lição 3, só que agora a roda vai encolhendo debaixo do ponto. Para um ponto no ângulo θ, a uma distância R do centro, a sombra é R cos θ. Isso também explica as amostras vazias: passo sim, passo não, o ponto está bem em cima ou bem embaixo do centro, e a sombra marca zero, por maior que a espiral ainda esteja.

[[diagram:spiral]]

Então os dois números que dizem onde o seu polo está também dizem o que você ouve. O **ângulo** dele é quanto o ponto gira por amostra, por isso decide a altura do som que fica. Já o **raio** é quanto o ponto encolhe por amostra, por isso decide com que rapidez o som morre.

A sombra dessa espiral vai 1, 0, −0,81, 0, 0,66. O seu som vai 0,172, 0, −0,139, 0, 0,113 de n = 2 em diante. As duas listas se parecem, então vamos ver qual é a relação entre elas.

::: guess
De n = 2 em diante, o som que fica é a sombra da espiral vezes um número fixo. Em n = 2 a sombra é −0,81 e a saída é 0,172. Em n = 0 a sombra é 1. Pelo padrão, quanto a amostra 0 “devia” ter sido?

- 0,905: Esse é o valor que ela teve. Divida 0,172 por −0,81 para achar o número fixo e multiplique pela sombra da amostra 0. Dá 0,905?
- 0,212: O tamanho está certo. Agora veja se o número é positivo ou negativo, porque a sombra era negativa em n = 2 e positiva em n = 0.
+ −0,212: Isso. 0,172 ÷ (−0,81) dá −0,212, e isso vezes 1 é −0,212.
---
Mas a amostra 0 saiu 0,905! Não é erro de arredondamento, porque a amostra 0 é a soma de duas coisas: o som que fica, que está só começando, com −0,212, e o próprio estalo atravessando o filtro, com 1,117. Some os dois, 1,117 − 0,212, e você recupera o seu 0,905.
:::

[[diagram:split-zero]]

Então o notch responde a um estalo com **um estalo mais a sombra de uma espiral**. (Esse é um jeito novo de repartir os mesmos números. A tabela separava o que vinha da entrada do que vinha da realimentação.) Com mais casas decimais, os dois números são 1,1173 e −0,2123, e daqui a pouco você vai ver de onde eles saem.

::: /guess

Mas por que uma sombra que encolhe obedeceria à regra do seu programa? Olhe duas amostras para trás. O ponto estava meia volta antes, então a sombra dele estava do outro lado do zero, com um sinal de menos em relação à de agora. Além disso, ele estava mais longe do centro, porque ainda faltava encolher duas vezes.

[[diagram:half-turn]]

Então a sombra nova é a antiga vezes −0,9 × 0,9, que dá −0,81. Essa é a linha de realimentação do seu programa, sem tirar nem pôr. A espiral não é só parecida com o som que fica: ela é o que o loop faz quando não entra mais nada de novo.

::: fold Todo par de polos fica soando assim, com a prova
**Teorema.** Pegue um par de polos com raio r > 0 e ângulo θ, com θ estritamente entre 0 e π. A regra de realimentação dele, sem entrada nenhuma, é

\[ y[n] = 2r\cos\theta\; y[n-1] - r^2\, y[n-2]. \]

As listas que obedecem a essa regra são exatamente \(y[n] = A\, r^n \cos(\theta n + \varphi)\), uma para cada tamanho A e cada ângulo inicial φ.

No seu notch, θ é um quarto de volta, então cos θ é 0 e a regra vira \(y[n] = -r^2 y[n-2]\).

Aqui, \(e^{j\theta}\) é o ponto do círculo unitário no ângulo θ, ou seja, cos θ + j sen θ.

*Prova.* Seja \(p = r e^{j\theta}\) o polo e \(\bar p\) o espelho dele.

::: steps
O polo satisfaz
\[ p^2 = 2r\cos\theta\; p - r^2. \]
Why: \((p - r e^{j\theta})(p - r e^{-j\theta}) = 0\) e, fazendo a multiplicação, as duas setas do meio somam 2r cos θ.

Então a lista \(p^n\) obedece à regra, e a lista \(\bar p^{\,n}\) também.
Why: multiplique a igualdade de cima por \(p^{n-2}\).

A lista \(A\, r^n \cos(\theta n + \varphi)\) obedece também.
Why: ela é a parte horizontal de \(A e^{j\varphi} p^n\), e os pesos da regra são números comuns, então as partes horizontais continuam sendo partes horizontais.

Sempre existem um A e um φ que acertam as duas primeiras amostras, quaisquer que sejam.
Why: a gente precisa de \(A\cos\varphi = y[0]\) e \(r A\cos(\theta + \varphi) = y[1]\). A primeira condição fixa a parte horizontal da seta (A, φ) e, como sen θ não é 0, a segunda fixa a parte vertical.

Duas amostras determinam todo o resto, então toda lista que obedece à regra é uma dessas.
Why: os dominós da lição 1. \(\blacksquare\)
:::

Ou seja, um par de polos fora do eixo horizontal, dentro do círculo e sem zeros bem em cima dele, sempre fica soando no próprio ângulo e vai sumindo no ritmo do próprio raio. O que depende do resto do filtro é o tamanho desse som e em que ponto da volta ele começa. O livro que este curso acompanha, *Discrete-Time Signal Processing*, de Oppenheim e Schafer (1989), trata disso no capítulo 5.
:::

## Por quanto tempo fica soando?

Então quanto tempo dura esse som? No papel ele nunca chega a zero, por isso a gente precisa combinar quando dá o assunto por encerrado. O **tempo de decaimento** é o tempo que o som leva para encolher até 1% do tamanho que tinha no começo.

(Quem estuda a acústica de salas faz a mesma coisa, só que lá a [meta](https://en.wikipedia.org/wiki/Reverberation) é um milésimo, e não um centésimo.)

Com raio 0,9, o som conserva 0,9 por amostra, então depois de n amostras sobra 0,9ⁿ dele. Experimente alguns valores: 0,9¹⁰ dá 0,35, e 0,9²⁰ dá 0,12. Para acertar o 0,01 em cheio, pergunte a um logaritmo:

```python
import math
print(math.log(0.01) / math.log(0.9))
```

Ele imprime 43.708 e mais uma fileira de algarismos. São 43,7 amostras, o que, a 8.000 por segundo, dá 5,5 milissegundos. Nesse tempo cabem cerca de 11 oscilações de uma onda de 2.000 Hz, o bastante para o ouvido perceber uma nota.

[[diagram:decay-time]]

Repare no que ficou de fora dessa conta: o tamanho que o som tinha no começo. Um estalo mais forte deixa um som mais forte, e os dois levam os mesmos 5,5 ms para cair a 1% do próprio começo.

Agora, lembra onde a lição 6 deixou você? Polos em 0,98 pareciam uma melhoria de graça, porque o tom de 1.900 Hz ficava com 97% em vez de 60%. Antes de colocar isso na linha, o laboratório tem uma pergunta para você. Escolha uma resposta e só depois use o controle deslizante e os ouvidos.

[[lab]]

| raio do polo | amostras | ms |
|---|---|---|
| 0,80 | 20,6 | 2,6 |
| 0,85 | 28,3 | 3,5 |
| 0,90 | 43,7 | 5,5 |
| 0,95 | 89,8 | 11,2 |
| 0,98 | 228 | 28,5 |
| 0,99 | 458 | 57,3 |

Então, com 0,98, o seu *tim* ia ficar cinco vezes mais comprido. Olhe também o que acontece com a distância entre o polo e o círculo, 1 − r. De 0,90 para 0,95 ela cai pela metade, de 0,10 para 0,05, e o tempo de decaimento fica 2,05 vezes maior. De 0,98 para 0,99 ela cai pela metade de novo, e o tempo fica 2,01 vezes maior. **Corte a distância pela metade, e o som passa a durar mais ou menos o dobro**, e quanto mais perto do círculo, mais perto do dobro exato.

[[diagram:pole-gaps]]

## Quando o apito liga

O estalo não é o único suspeito. O chip baratinho que faz o apito só começa a funcionar quando a chamada conecta, então o apito não chega de mansinho. Ele começa de uma vez, em n = 0, depois de um silêncio: 1, 0, −1, 0, e assim por diante.

::: guess
O seu par de zeros remove os 2.000 Hz exatamente. Um apito de 2.000 Hz e tamanho 1 liga em n = 0. O que sai?

- Nada, nunca: É o que acontece com um apito que está tocando desde sempre, mas este acabou de chegar.
- Um estalinho curto e depois nada: Bom raciocínio, e valeria para os zeros sozinhos. Só que o seu filtro também escuta a si mesmo.
+ Um tom de 2.000 Hz que vai sumindo: Isso. Justamente o tom que você quer remover consegue passar no começo.
---

| n | x[n] | da entrada | da realimentação | saída |
|---|---|---|---|---|
| 0 | 1 | 0,905 | 0 | 0,905 |
| 2 | −1 | 0 | −0,733 | −0,733 |
| 4 | 1 | 0 | 0,594 | 0,594 |
| 6 | −1 | 0 | −0,481 | −0,481 |
| 8 | 1 | 0 | 0,390 | 0,390 |
| 10 | −1 | 0 | −0,316 | −0,316 |
:::

De n = 2 em diante, cada amostra do apito é o contrário exato da que veio duas antes, então x[n] + x[n − 2] dá zero. O lado da entrada faz o serviço com perfeição. Mesmo assim o apito passa, porque a primeira amostra não tinha um par para se anular, e a realimentação vem passando essa amostra adiante desde então.

[[diagram:whine-on]]

De n = 2 em diante, o lado da entrada só entrega zeros. O lado da realimentação continua fazendo circular o 0,905 que recebeu no começo, e não tem como parar, porque o trabalho dele é justamente conservar 0,81 disso a cada duas amostras. Então o apito só para de sair quando o loop esquece como começou, cerca de 5,5 ms depois.

Era isso que o “depois que estabiliza” deixava de fora toda vez que aparecia. Um notch não remove o tom dele desde a primeira amostra: ele deixa o começo passar e vai apagando esse começo ao longo do tempo de decaimento.

Então qual dos dois é o tim das reclamações, o estalo ou o apito ligando? Os dois. Eles chegam juntos, soam na mesma altura e somem no mesmo ritmo. É por soarem na mesma altura que o medidor mostra um pico só. Quando o apito começa no ponto mais alto da onda, como aqui, o som que ele deixa começa com 0,905 do tamanho do próprio apito. Parece muito, mas o apito é bem fraco perto do estalo. (Na linha, os dois sons se somam e, dependendo do ponto da oscilação em que o apito começa, o tim pode ficar um pouco maior ou menor.) A boa notícia é que um único ajuste, o raio do polo, encurta os dois.

::: fold E se o apito começar em outro ponto da oscilação?
Um tom de 2.000 Hz com qualquer ângulo inicial começa com duas amostras, digamos a e b, e depois repete a, b, −a, −b. Nem a nem b têm um par duas amostras atrás. O lado da entrada entrega 0,905a e 0,905b, e de n = 2 em diante é zero. A partir daí o loop conserva −0,81 de cada uma a cada duas amostras. Então as saídas pares começam em 0,905a e as ímpares em 0,905b, e cada conjunto é multiplicado por −0,81 várias vezes. Juntos, eles formam outra vez a sombra de uma espiral. O tamanho dela pede um cuidado: as amostras ímpares começam um passo atrasadas, quando a espiral já encolheu 0,9 uma vez. Por isso o tamanho é \(0{,}905\sqrt{a^2 + (b/0{,}9)^2}\). Para um apito de tamanho 1, isso fica entre 0,905 e 1,006, dependendo do ponto da oscilação em que ele começa.
:::

::: /guess

## Estreito quanto?

O raio do polo sempre teve duas funções, e você já conheceu as duas: perto do círculo o notch é estreito e a voz sobrevive, mas perto do círculo o som que fica também dura muito. Para trocar uma coisa pela outra, você precisa de um número para “estreito” também.

A **largura de banda** é a largura do notch, em Hz, entre os dois tons, um de cada lado dele, que o notch deixa passar com 71%.

[[diagram:bandwidth]]

Por que logo 71%? Essa é a [borda de uma faixa](https://en.wikipedia.org/wiki/Bandwidth_%28signal_processing%29) que todo mundo usa. A energia de um som acompanha o quadrado do tamanho dele, e 0,71 × 0,71 dá 0,5, então um tom com 71% chega com metade da energia. (Você já topou com esse número: a média da lição 6 deixava passar 2.000 Hz com 71%.)

Com raio 0,9, as duas bordas ficam em 1.867 e 2.133 Hz, então o seu notch tem 266 Hz de largura. Dentro dessa faixa o notch tira bastante, e o tom de 1.900 Hz fica com só 60%. Com 0,98, as bordas vão para 1.974,3 e 2.025,7 Hz, uma largura de banda de apenas 51 Hz.

Agora ponha os dois números lado a lado, com o tempo de decaimento em segundos. Hz quer dizer “por segundo”, então a largura de banda vezes o tempo de decaimento não fica com unidade nenhuma. É um número puro.

| raio | largura de banda, Hz | decaimento, s | produto |
|---|---|---|---|
| 0,80 | 550 | 0,00258 | 1,42 |
| 0,85 | 407 | 0,00354 | 1,44 |
| 0,90 | 266 | 0,00546 | 1,45 |
| 0,99 | 25,6 | 0,05728 | 1,47 |

Olhe a última coluna: ela quase não se mexe! A largura muda mais de vinte vezes, o tempo muda para compensar, e neste notch, com raio de 0,8 para cima, o produto fica sempre entre 1,42 e 1,47. Um notch dez vezes mais estreito fica soando cerca de dez vezes mais tempo.

[[diagram:trade-off]]

::: romanesco
A largura de banda vezes o tempo de decaimento dá mais ou menos 1,46. Você não escolhe os dois, só escolhe em que ponto da curva quer ficar.
:::

::: questions
**E se eu colocar os polos bem no centro?** Aí não sobra realimentação nenhuma, e você fica com o filtro de duas amostras atrás da lição 6, aquele que deixa todo mundo falando como se tivesse uma meia na boca. O som dele acaba depois de duas amostras, e a largura de banda é de 2.000 Hz, metade de tudo o que a sua linha carrega. É a outra ponta da mesma troca. (A regra do produto já deixou de valer faz tempo lá embaixo.)

**Um programa mais esperto não poderia perceber o estalo e cortar esse som?** Ele podia tentar. Só que aí ele passaria a tratar uma amostra forte e repentina de um jeito diferente de uma fraca, então deixaria de ser linear, e você sabe pela vuvuzela o que isso pode fazer com uma voz. Além disso, ele teria que saber a diferença entre um estalo e uma consoante. Hoje a gente fica com os filtros que cumprem as duas promessas.
:::

## O som que fica é o próprio notch

Sobraram duas perguntas: por que 1,46? E como um filtro que remove 2.000 Hz consegue produzir 2.000 Hz? Vamos começar pela segunda, porque a resposta ajuda a entender a primeira.

Você descobriu que o notch responde a um estalo com um estalo mais uma espiral. Dá para escrever H(z) desse jeito também:

\[ \frac{0{,}905\,(1 + z^{-2})}{1 + 0{,}81\,z^{-2}} = 1{,}1173 - \frac{0{,}2123}{1 + 0{,}81\,z^{-2}} \]

Lida em voz alta, a fórmula diz que o notch é um número comum menos um loop. O número comum é o estalo atravessando o filtro. A fração da direita é pura realimentação, o loop da lição 6 sozinho, que responde a um estalo com 1, 0, −0,81, 0, 0,66: a sombra da espiral. Então a resposta ao impulso é

::: formula
\[ h[n] = \part{click}{1{,}1173\,\part{delta}{\delta[n]}} - \part{ring}{0{,}2123\,\part{shadow}{s[n]}} \]

```python
import math

for n in range(0, 9, 2):
    delta = <<delta|1 if n == 0 else 0>>
    s = <<shadow|0.9**n * math.cos(math.pi / 2 * n)>>
    h = <<click|1.1173 * delta>> - <<ring|0.2123 * s>>
    print(n, round(h, 3))
```

```text
0 0.905
2 0.172
4 -0.139
6 0.113
8 -0.091
```

- delta: O estalo da lição 2: vale 1 em n = 0 e 0 em todo o resto.
- click: O estalo atravessa o filtro, um pouco maior.
  Here: 1,1173 em n = 0, e nada depois disso.
- shadow: A sombra da espiral: ela encolhe para 0,9 a cada amostra e gira um quarto de volta.
  Here: 1 em n = 0 e depois −0,81 em n = 2. As amostras ímpares são 0, por isso o programa pula todas.
- ring: O som que fica é essa sombra, multiplicada por um número.
  Here: 0,2123 em n = 0 e −0,172 em n = 2.
- all: Tire do estalo o som que fica, e saem os números da tabela do começo: 0,905, 0,172, −0,139, e assim por diante.
:::

Ou seja, uma fórmula só entrega a tabela inteira, sem realimentação nenhuma dentro dela.

::: fold De onde saem o 1,1173 e o 0,2123, exatamente
Chame os dois números do notch de \(c = 0{,}905\) e \(r^2 = 0{,}81\), e procure dois números fixos A e B tais que

\[ \frac{c\,(1 + z^{-2})}{1 + r^2 z^{-2}} = A - \frac{B}{1 + r^2 z^{-2}}. \]

*Prova.*

::: steps
Ponha o lado direito num denominador só:
\[ \frac{(A - B) + A r^2 z^{-2}}{1 + r^2 z^{-2}}. \]
Why: A vezes o de baixo, menos B.

Os numeradores são iguais para todo z quando
\[ A r^2 = c, \qquad A - B = c. \]
Why: iguale os termos com z⁻² e depois os termos sem z.

Então A = c ÷ r² = 1,1173 e B = A − c = 0,2123.
Why: 0,905 ÷ 0,81 = 1,11728, e 1,11728 − 0,905 = 0,21228.
:::

A separação inteira é essa. \(\blacksquare\) Nos livros ela se chama [decomposição em frações parciais](https://en.wikipedia.org/wiki/Partial_fraction_decomposition): uma fração reescrita como uma soma de frações mais simples.
:::

Até aqui, “o som que fica” era um som que vai sumindo. Só que a coisa que produz esse som, o loop, é um filtro como outro qualquer, e você pode dar a ele uma entrada que não para. Dê um tom constante. Os polos dele estão dentro do círculo, então ele estabiliza, e sai o mesmo tom, só que de outro tamanho e um pouco girado. Para um tom constante, o loop tem uma seta só dele.

Qual é o comprimento dela? Lembra do balanço da lição 6? Em 2.000 Hz, todo empurrão cai no ritmo do que já está balançando, e eles vão se acumulando até onde o enfraquecimento deixa, 5,3 vezes a entrada. Em 0 Hz, um empurrão ajuda e o outro atrapalha, e o máximo que sai é 0,55 vez. Multiplique esses dois números por 0,2123 e você tem a **seta do som que fica**: 1,117 de comprimento em 2.000 Hz e 0,117 em 0 Hz.

Numa fórmula, ela é \(0{,}2123 \div (1 + 0{,}81 z^{-2})\). A seta do estalo é sempre 1,1173, apontando para a direita, e o que sai do notch é essa seta **menos** a do som que fica. Dê um palpite sobre o que sobra e depois arraste o tom para lá e para cá.

[[arrows-lab]]

Percebeu? Setas não se subtraem como tamanhos. Longe do apito, a seta do som que fica é curta e tira bem pouco. (Em 0, em 2.000 e em 4.000 Hz ela fica deitada em cima da seta do estalo, mas nas outras frequências ela se inclina.) Perto de 2.000 Hz ela cresce, gira e se alinha com a seta do estalo. Em 2.000 Hz exatamente, z é um quarto de volta, então \(z^{-2}\) é meia volta, ou seja, −1. A seta do som que fica vale então 0,2123 ÷ 0,19 = 1,117, com o mesmo comprimento e a mesma direção da seta do estalo. Uma menos a outra dá zero.

[[diagram:click-minus-ring]]

**Então o som que fica é o jeito que o seu notch tem de remover os 2.000 Hz.** Para arrancar só um pedacinho estreito de tons, o loop tem que ser grande em 2.000 Hz e já ficar pequeno logo ali ao lado.

É por isso também que esse som é comprido. O que sai do loop num instante é a soma de todas as entradas passadas, cada entrada antiga multiplicada pelo que ainda resta do som que fica desde que ela chegou (a convolução da lição 2). Então esse som é a memória do loop. Agora pegue 2.000 e 2.050 Hz: os dois tons continuam quase gêmeos por um bom tempo e precisam de 10 milissegundos para se afastar meia volta um do outro. Um loop que esquecesse tudo depois de meio milissegundo só veria trechos em que os dois são parecidos, e teria que responder igual aos dois. Para tratar um diferente do outro, ele precisa se lembrar por tempo suficiente para notar a diferença. Só que um loop que se lembra por tanto tempo também fica soando por tanto tempo.

Então, enquanto um apito constante toca, a seta do som que fica tira exatamente o que a seta do estalo deixa passar, e você não ouve nada. Aí acontece alguma coisa de repente, um estalo ou o apito ligando. Durante alguns milissegundos o equilíbrio se desfaz, e você ouve.

## Por que não dá para ter as duas coisas

Agora, o 1,46. O truque é que a duração do som e a largura do notch são mandadas pelo mesmo número pequeno, a distância 1 − r. Uma conta divide por ele, a outra multiplica, e no produto ele desaparece.

**A duração.** O som chega a 1% quando \(r^n = 0{,}01\), então \(n = \ln 100 \div (-\ln r)\), onde ln é o `math.log` do Python. Para r um pouco abaixo de 1, \(-\ln r\) é quase a própria distância: \(-\ln 0{,}9 = 0{,}105\). Então

\[ n \approx \frac{4{,}6}{1 - r} \text{ amostras.} \]

Com 0,9, isso dá 46, contra o valor verdadeiro de 43,7.

**A largura.** Coloque um tom na borda do círculo, um passinho depois do apito. Chame esse passo de a, em radianos, para que ele também seja o comprimento do arco. Dos quatro pontos do seu notch, só o zero de cima e o polo de cima estão perto o bastante para fazer diferença. A distância até o zero é mais ou menos a. O polo fica logo abaixo do zero, a uma distância de 1 − r. Então os três formam, quase certinho, um triângulo retângulo.

[[diagram:triangle]]

Pela lição 6, o ganho num tom é a distância até o zero dividida pela distância até o polo, comparada com a mesma divisão feita em 0 Hz. Aqui essa divisão fica

\[ \frac{a}{\sqrt{a^2 + (1-r)^2}} \]

A divisão em 0 Hz e os dois pontos distantes, juntos, só multiplicam o resultado por cerca de 0,95 com raio 0,9 (a figura mostra a conta), por isso a gente considera que é 1.

Quando a = 1 − r, os dois lados curtos são iguais, e a razão é 1 ÷ √2, os nossos 71%. Então as bordas do notch ficam a cerca de 1 − r radianos de cada lado do apito. A largura total é 2(1 − r) radianos e, como 2π radianos são 8.000 Hz, isso dá

\[ \text{largura de banda} \approx (1 - r) \times \frac{8{.}000}{\pi} \text{ Hz.} \]

Com 0,9, a conta dá 255 Hz, contra os 266 verdadeiros.

**Multiplique.** Passe as amostras para segundos dividindo por 8.000:

\[ \frac{4{,}6}{(1-r) \times 8{.}000} \times \frac{(1-r) \times 8{.}000}{\pi} = \frac{4{,}6}{\pi} \]

A distância se cancela, o 8.000 se cancela, e 4,6 ÷ π dá 1,46. Não sobra raio nem taxa de amostragem!

::: cauliflower
Essas contas usaram duas aproximações, e o trecho a seguir diz quanto elas erram, onde foram parar o zero e o polo distantes e qual é a largura exata. Dá para consertar o tim sem isso.
:::

::: fold Quanto erram as duas aproximações, e a largura exata
| raio | duração, a mais | largura, a menos |
|---|---|---|
| 0,80 | 11% | 7% |
| 0,90 | 5% | 4% |
| 0,95 | 2,5% | 2,4% |
| 0,98 | 1% | 1% |

Os dois erros vão encolhendo até zero conforme r se aproxima de 1, e valem mais ou menos metade da distância. Eles também puxam para lados opostos, por isso o produto aguenta melhor do que cada um deles. Longe do círculo, não confie nas aproximações.

**Os pontos que a gente ignorou.** Para um tom perto do topo, o zero de baixo está a cerca de 2, e o polo de baixo, a cerca de 1 + r. A conta do ganho também compara com 0 Hz, onde as mesmas quatro distâncias dão \(2 \div (1 + r^2)\). Juntos, eles multiplicam a sua razão por \((1 + r^2) \div (1 + r)\), que é 0,95 com r = 0,9 e 0,99 com 0,98. Então o ganho verdadeiro em a = 1 − r é um pouco menor que 71%, e a borda verdadeira fica um pouco mais para fora.

**A largura exata.** Neste notch, com os zeros em 2.000 Hz, não é preciso aproximar nada.

*Prova.* Seja \(z = e^{j\omega}\), o ponto do círculo unitário no ângulo ω, e seja \(C = \cos 2\omega\).

::: steps
O tamanho do ganho, ao quadrado, é
\[ \frac{(1 + r^2)^2}{4} \cdot \frac{2 + 2C}{1 + r^4 + 2r^2 C}. \]
Why: \(z^{-2}\) é uma seta no ângulo \(-2\omega\). Some 1 a ela, ou some 1 a \(r^2\) vezes ela, e Pitágoras entrega esses dois comprimentos ao quadrado.

Igualando isso a ½, sobra
\[ C = -\frac{2r^2}{1 + r^4}. \]
Why: faça as multiplicações, e quase tudo se cancela.

Nas duas bordas, 2ω vale meia volta menos Δ e meia volta mais Δ, onde cos Δ = −C.
Why: cos(π ± Δ) = −cos Δ. Então as bordas, medidas em ω, ficam separadas por Δ.

Esse mesmo Δ é
\[ \Delta = 2\arctan\frac{1 - r^2}{1 + r^2}. \]
Why: com t = tan(Δ/2), cos Δ é (1 − t²) ÷ (1 + t²), e \(t = (1-r^2)/(1+r^2)\) faz isso dar \(2r^2/(1+r^4)\).
:::

Então a largura de banda é exatamente \(\frac{8{.}000}{\pi}\arctan\frac{1 - r^2}{1 + r^2}\) Hz. \(\blacksquare\) Com r = 0,9 ela dá 266,3, e com r = 0 dá os 2.000 do filtro da meia na boca.
:::

Isso não é exclusividade do seu filtro. Aqui estão os tais gêmeos, 2.000 e 2.050 Hz, lado a lado.

[[diagram:drift]]

Num notch como o seu, conservar 90% do tom de 2.050 Hz pede polos em cerca de 0,981 e um som que dura 30 ms. Os engenheiros medem essa precisão com um número chamado [fator Q](https://en.wikipedia.org/wiki/Q_factor), e a regra prática é a mesma em todo lugar: quanto mais exata é a nota que uma coisa escolhe, mais tempo ela leva para parar de soar. É por isso que um bom sino, com a sua nota bem clara, fica soando, enquanto uma palma, que é uma mistura de alturas, acaba na hora.

## Dois pedidos da chefe do suporte

De volta aos chamados. A chefe do suporte leu todos e tem dois pedidos. “Dê um jeito nesse tim. O pessoal que faz os nossos testes de audição diz que, se o som cair abaixo de 1% em até 4 ms, ele desaparece dentro do estalo do relé e ninguém ouve nota nenhuma. E, já que você vai mexer aí, deixe a voz mais nítida: o tom de 1.800 Hz tem que ficar com 90% ou mais.”

Então existe um limite para o som que fica e outro para a voz, e um botão só para os dois. A curva usa a largura de banda, que é medida em 71%, mas o pedido dela fala em 90%. Por isso você precisa de mais um número: a que distância do apito um tom volta a subir até 90%?

[[diagram:ninety]]

**Mais ou menos uma largura de banda.** Com 0,9, o notch tem 266 Hz de largura, e os 90% chegam a 272 Hz do apito. Com 0,95, ele tem 130 Hz de largura, e os 90% ficam a 134 Hz. Com raio de 0,8 para cima, os dois números nunca se afastam mais que cerca de 3% um do outro.

::: fold Por que mais ou menos uma largura de banda, pelo triângulo
Faça \(a \div \sqrt{a^2 + (1-r)^2} = 0{,}9\) e eleve os dois lados ao quadrado: \(a^2 = 0{,}81\,(a^2 + (1-r)^2)\). Isso dá \(a = (0{,}9 \div \sqrt{0{,}19})(1 - r)\), mais ou menos 2,06 × (1 − r). A borda de 71% ficava em 1 − r, então os 90% ficam mais ou menos duas vezes mais longe, o que é a largura inteira do notch.
:::

O laboratório mostra o seu notch em cima da curva, com medidores para as três coisas que importam para ela. Responda antes de encostar no controle, faça o possível para agradar a chefe e depois leve para ela o que você descobriu.

[[lab-act2]]

Você mostra a curva para a chefe. Ter 1.800 Hz com 90% custa cerca de 7,5 ms de som sobrando, quase o dobro do que o teste de audição permite, e nenhum ajuste do seu único botão tira você da curva. Ela fica um bom tempo olhando. “Tá bom”, ela diz. “Então deixe 1.500 Hz com 90%, e esse som abaixo de 4 ms.” Esse pedido dá para atender. Faça isso no laboratório, com o apito ainda em 0%.

::: broccoli
Não consegue fazer os três medidores passarem? Um som comprido quer dizer que os polos estão perto demais do círculo. Uma voz fraca quer dizer que eles estão longe demais. O medidor do apito não é problema seu, porque os zeros nunca saem do lugar.
:::

[[diagram:radius-strip]]

Qualquer raio de 0,816 até um tiquinho abaixo de 0,866 resolve. Você coloca 0,85 na linha: o som cai abaixo de 1% em 3,5 ms, e o tom de 1.500 Hz fica com 93%. O tim continua lá, só que agora ele acaba antes que alguém consiga dizer que nota era, escondido dentro do estalo do relé.

Dá vontade de pensar que um filtro que remove 2.000 Hz não pode também produzir 2.000 Hz, então o tim só pode ser um defeito que algum remendo resolve. Mas você acabou de ver por que não há o que remendar. O som que fica é a metade do notch que faz a remoção. O que você pode escolher é quanto tempo ele dura, e o preço de um som curto é um notch largo.

## Resumindo

::: recap
- Um notch responde a um estalo com um estalo mais um **som que fica**, na altura dos polos. Ele faz o mesmo com o próprio tom que remove, quando esse tom liga.
- No tempo, um par de polos é a **sombra** de uma espiral: o ângulo decide a altura, e o raio decide quanto ela encolhe por amostra.
- O **tempo de decaimento** é o tempo até chegar a 1%: 5,5 ms com raio 0,9, e mais ou menos o dobro cada vez que a distância até o círculo cai pela metade.
- A **largura de banda** é a largura do notch em 71%. Multiplicada pelo tempo de decaimento, ela dá cerca de 1,46, então um notch mais estreito fica soando por mais tempo.
- O som que fica é o jeito que o notch tem de funcionar. Você escolhe a duração dele e paga em largura.
:::

## Antes de seguir, dê um palpite

::: fold O relé fica gasto, e o estalo dele passa a sair dez vezes mais forte. O tim dura mais?
Pela medida do tempo de decaimento, não. O notch é linear, então o som inteiro fica dez vezes maior e cai a 1% do próprio começo depois dos mesmos 5,5 ms. Mas pode ser que você *ouça* o tim por mais tempo, já que ele começa muito mais forte.
:::

::: fold As mesmas duas linhas de código rodam numa linha que tira 16.000 amostras por segundo. Onde fica o notch, e quanto tempo ele fica soando?
Os zeros dão um quarto de volta por amostra, o que agora são 4.000 Hz. O som ainda precisa de 43,7 amostras, que agora são 2,7 ms. A largura de banda dobra para cerca de 533 Hz, e o produto continua em 1,45.
:::

::: fold Um notch tem os polos com raio 0,99. Mais ou menos quanto dura o som dele, e qual é a largura?
Cerca de 57 ms e 26 Hz. De 0,9 para 0,99 a distância encolheu dez vezes, então o som dura mais ou menos dez vezes mais, e o notch é mais ou menos dez vezes mais estreito.
:::

## Achou o bug?

Um amigo seu não confia em logaritmos e mede o tempo de decaimento direto na resposta ao impulso. Pela conta dele, o som acaba em uma amostra. “Aqui não tem tim nenhum”, ele diz.

```python
h = [0.0] * 200
for n in range(200):
    x0 = 1.0 if n == 0 else 0.0
    x2 = 1.0 if n == 2 else 0.0
    old = h[n - 2] if n >= 2 else 0.0
    h[n] = 0.905 * (x0 + x2) - 0.81 * old

print(next(n for n in range(200)
           if abs(h[n]) < 0.01 * abs(h[0])))
```

::: fold Mostra aí
O programa imprime `1`. A amostra 1 é 0, o que com certeza é menos que 1% de qualquer coisa, mas o som não acabou: ele só está passando pelo zero. Procure a **última** amostra que ainda é grande, e não a primeira que é pequena. Além disso, h[0] é o estalo mais o som que fica, então não é dali que o som começou. Ele começou em 0,2123.
:::

## Agora é com você

1. Um par de polos fica com raio 0,9, em 45° (e −45°). Em que altura ele fica soando, e qual é o tempo de decaimento?
2. Pegue o arquivo inicial, no alto desta página, e rode. Ele simula o começo de uma ligação passando pelo seu notch. Mude o raio até o som cair abaixo de 1% em até 4 ms e o tom de 1.500 Hz ficar com 90% ou mais.
3. Ligue o apito de 2.000 Hz direto nos zeros sozinhos, `out[n] = (x[n] + x[n - 2]) / 2`. O que sai?

::: fold Confira
**A primeira.** 45° por amostra são 1.000 Hz. O tempo de decaimento não liga para o ângulo, então continua sendo 43,7 amostras, ou 5,5 ms.

**A segunda (o arquivo).** Compare o seu com o arquivo final, que usa 0,85.

**A terceira.** Sai 0,5 em n = 0, e depois nada, para sempre. (Com outros ângulos iniciais, saem as duas primeiras amostras, cada uma pela metade.) Nada fica soando, porque não existe realimentação. Só que também não existe notch estreito.
:::

::: fold Faça: meça a largura de qualquer notch
Você não precisa do triângulo para achar uma largura de banda. Precisa de um jeito de perguntar a um tom quanto dele passa, e de ir cortando o intervalo pela metade:

```
function passes(hz):
    z = o ponto de hz no círculo unitário
    return tamanho de H(z)

function edge(low, high, falling):
    repita 30 vezes:
        middle = (low + high) / 2
        above = passes(middle) > sqrt(0.5)
        if above == falling:
            low = middle
        else:
            high = middle
    return low

lower = edge(0, 2000, true)
upper = edge(2000, 4000, false)
```

Trinta divisões pela metade num trecho de 2.000 Hz deixam a borda presa com um erro de cerca de dois milionésimos de hertz, ao custo de trinta contas de H. Uma varredura em passos de 0,01 Hz precisaria de 200.000. Abaixo do apito o ganho cai quando o tom sobe, e acima dele o ganho cresce, por isso a segunda busca tem que ficar com a outra metade.

O desafio: escreva o programa, rode com r = 0,9 e obtenha 266,3 Hz. Depois confira com o arco tangente do bloco sobre a largura exata.
:::

## Na próxima ligação

Com os polos em 0,85, ninguém mais fala do *tim*.

Aí um cartório liga um aparelho de fax na sua linha, e não passa uma página sequer. Você testa todos os tons que o fax manda, e todos chegam do outro lado, com volume de sobra. Só que o fax manda rajadas curtas de tom, uma logo depois da outra, e na outra ponta elas se embolam. Parece que alguns tons demoram mais que outros para chegar. Um filtro consegue fazer isso?
