# O apito na linha dois

## Uma nota que não para nunca

Tem um apito agudo e fininho na sua linha. Ele está lá enquanto as pessoas falam, e continua lá quando elas ficam quietas. Como um dos seus clientes é afinador de pianos, você descobre até que nota é essa: “Fica entre o si e o dó mais agudos.”

O seu medidor concorda, porque marca 4.000 Hz, que de fato fica [entre essas duas teclas](https://en.wikipedia.org/wiki/Piano_key_frequencies). Lembra do chip defeituoso do fim da lição 5, que ficava fazendo tique-tique bem no limite? É ele. Ele soma o próprio tique às amostras, em algum ponto dentro da linha. Esse som nunca passou por um microfone nem por um amostrador, e por isso o filtro que fica antes do amostrador não tem como pegá-lo.

Além disso, a linha dois tem um apito só dela, exatamente uma oitava abaixo. São 2.000 Hz, bem no meio da voz.

Os dois apitos já estão misturados aos seus números, junto com tudo o que as pessoas dizem, e no chip você não consegue mexer. Será que algumas linhas de código conseguem tirar um tom de uma lista de números e deixar o resto em paz?

## O filtro mais preguiçoso do mundo

Comece pelo fácil, o de 4.000 Hz. Que cara ele tem na lista? Você viu na lição 4 que o ponto de um tom de 4.000 Hz dá meia volta por amostra, então as amostras dele só sabem alternar: para cima, para baixo, para cima, para baixo, todas do mesmo tamanho. A voz vem somada por cima, e um filtro que cumpre as duas promessas da lição 1 trata cada tom como se ele estivesse sozinho. Por isso dá para olhar só o apito, com tamanho 1.

A coisa mais preguiçosa que você pode tentar é entregar a média de cada amostra com a anterior. É o suavizador da lição 1 de volta, então você já deve desconfiar do que vem por aí.

```
out[n] = (x[n] + x[n - 1]) / 2
```

::: guess
O apito passa por essa linha de código. O que sobra dele?
- Mais ou menos a metade: Tem mesmo uma divisão por 2 ali. Mas olhe quais são os dois números que você soma primeiro.
+ Nada de nada: Isso mesmo. Todo par tem um número para cima e um para baixo.
- Tudo, com meia amostra de atraso: É quase o que acontece com um tom lento. Só que este é o tom mais rápido que existe.
---

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| apito na entrada | +1 | −1 | +1 | −1 | +1 | −1 | +1 | −1 |
| saída |  | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

Toda média dá zero, porque cada amostra é cancelada exatamente pela vizinha. Com uma linha de código, o apito sumiu.

[[diagram:average]]

E aquela casa vazia em n = 0? Ali o programa pede uma amostra de antes da ligação. A gente vai fazer como na lição 2 e considerar que antes de n = 0 só existe silêncio. Então a primeira saída é (1 + 0) / 2 = 0,5, uma amostra solitária de apito que escapa.

:::

::: /guess

Antes de continuar, vale criar um hábito. Bem no começo de uma ligação, um filtro que olha para trás não encontra nada de verdade para olhar, então a primeira ou as duas primeiras saídas podem ser esquisitas. Por isso, vale aqui o mesmo cuidado das lições anteriores: julgue um filtro só quando a saída **estabiliza**.

Agora vem a outra metade do serviço, que é a voz. Qualquer pessoa acaba com um apito tirando o cabo da tomada, então veja o que essa regra faz com todo o resto. O som mais sem graça que existe, um 1, 1, 1 constante, sai como 1, 1, 1, sem perder nada. Já um tom de voz de 500 Hz muda devagar, então as amostras vizinhas são quase iguais:

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| entrada | 1,00 | 0,92 | 0,71 | 0,38 | 0,00 | −0,38 | −0,71 | −0,92 | −1,00 |
| saída |  | 0,96 | 0,82 | 0,54 | 0,19 | −0,19 | −0,54 | −0,82 | −0,96 |

É o mesmo tom, um tiquinho menor e meia amostra atrasado.

Você fala em “filtro” desde a lição 4 e agora já está escrevendo os seus, então vamos deixar a palavra bem explicada. Um **filtro** é uma regra que monta cada amostra de saída com amostras da entrada e, quando há realimentação, também com saídas anteriores dele mesmo. (A realimentação aparece mais para a frente, ainda hoje.) As somas com pesos da lição 5 eram filtros, e essa média também é: uma convolução com a resposta ao impulso ½, ½.

O quanto de um tom um filtro **deixa passar** é o ganho dele, o mesmo da lição 3, escrito em porcentagem. Quando um tom sai com 0%, a gente diz que o filtro **remove** esse tom.

## Por que funciona: um ponto no meio do caminho

Como é que uma regra tão preguiçosa consegue ser tão seletiva? Você já tem a figura que responde isso: o tom como roda, da lição 3. Um ponto gira no sentido anti-horário, 360° × a frequência do tom ÷ 8.000 por amostra, e a amostra é a posição dele da esquerda para a direita. Isso dá 45° para cada 1.000 Hz.

[[diagram:wheel]]

Agora olhe o que o filtro soma: o ponto de agora e a cópia dele com uma amostra de idade. Como mais velho quer dizer no sentido horário, o ponto antigo fica um passo atrás. Some os dois, divida por dois, e você achou o ponto exatamente **no meio do caminho entre eles**.

No caso do apito, os dois pontos ficam em lados opostos da roda, e no meio do caminho está o centro, onde não sobra nada. Já o ponto de um tom de 500 Hz gira só 22,5° por amostra, então os dois são vizinhos de porta, e o ponto do meio fica só um pouquinho para dentro da borda.

[[diagram:midpoint]]

Ou seja, a média devolve a mesma roda, um pouco menor (0,98 do raio) e girada meio passo para trás (11,25°). Isso é o ganho e a fase, lidos direto de um desenho: 98% passa, com meia amostra de atraso. O pico de verdade da onda que sai, em 500 Hz, cai entre duas amostras, como o do suavizador da lição 1. É assim que o suavizador da lição 1 ganha um emprego novo.

Agora experimente com todas as outras alturas. O laboratório desenha os dois pontos de cada tom, o ponto do meio e uma curva de quanto passa, mas antes ele quer o seu palpite.

[[lab]]

## Todos os tons numa roda só

A curva começa em 100%, ainda está em 92% nos 1.000 Hz, depois vai caindo e por fim despenca até zero nos 4.000 Hz. Dá para tirar essa curva inteira de um único desenho, e vale a pena conhecer esse desenho com calma, porque ele vai acompanhar você pelo resto do curso.

Até agora, cada tom teve uma roda só para ele. Pegue uma única roda de raio 1 e dê a cada tom um ponto nela: o lugar aonde o ponto dele chega depois de uma amostra, saindo da direita. O tom de 0 Hz não se mexe, então fica na direita. O de 2.000 Hz gira um quarto de volta, então mora no topo. O de 4.000 Hz gira meia volta, então mora na extrema esquerda. Todo tom que a sua linha carrega tem o próprio endereço na metade de cima. Essa roda se chama **círculo unitário**.

[[diagram:unit-circle]]

Ponha o dedo onde mora o tom de 1.000 Hz. Ele gira 45° por amostra, então fica na metade do caminho entre o ponto de partida e o topo, e todo tom tem um lugar marcado desse jeito. A metade de baixo fica vazia por enquanto, mas você vai precisar dela antes do que imagina.

## O ponto onde nada passa

Vamos voltar à média. Um lugar do círculo é especial: a extrema esquerda, onde a saída do filtro é nada de nada. Um ponto assim se chama um **zero** do filtro. Ele afeta todos os tons, não só o que está ali.

**O quanto de um tom passa é a distância dele até o zero, comparada com a mesma distância para 0 Hz.**

Distância aqui é a linha reta entre os dois pontos, que corta por dentro do círculo como um atalho pelo gramado. O tom de 0 Hz está na extrema direita, a 2 de distância do zero, então todos os tons são medidos em relação a 2.

[[diagram:zero]]

Confira. O tom de 4.000 Hz mora *em cima* do zero: distância 0, nada passa. O de 2.000 Hz está uma unidade para o lado e uma para cima, então por Pitágoras a distância é √2 ≈ 1,41, e √2 ÷ 2 são os 71% que você viu no laboratório. O de 500 Hz está a 1,96, e 1,96 ÷ 2 são os 98%. Um tom em cima de um zero é removido, um tom perto de um zero fica mais fraco, e um tom bem longe passa numa boa.

Mas o que *distância* tem a ver com som? A desconfiança é justa, e a demonstração vem mais abaixo.

Primeiro você põe a média no ar, porque tem gente esperando. Os chamados dos 4.000 Hz param de chegar. Uma ou outra pessoa diz que a linha um está “um pouco abafada, mas muito melhor”, e a regra explica o motivo: a média deixa passar só 56% em 2.500 Hz e 38% em 3.000 Hz. A parte mais aguda da voz levou uma aparada. Dá para viver com isso por enquanto, e você anota o problema num post-it.

Agora é a vez da linha dois e do apito de 2.000 Hz. A média deixa passar 71% dele, o que quase não ajuda. Você precisa de um zero em outro lugar: no topo do círculo, onde moram os 2.000 Hz. Na roda, esse ponto gira um quarto de volta por amostra, então são necessárias *duas* amostras para dar meia volta. Cada amostra fica do lado oposto à de **dois** passos atrás:

```
out[n] = (x[n] + x[n - 2]) / 2
```

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| apito na entrada | 1 | 0 | −1 | 0 | 1 | 0 | −1 | 0 |
| saída |  |  | 0 | 0 | 0 | 0 | 0 | 0 |

Quando a saída estabiliza, o apito some. (Desta vez são as duas primeiras saídas que não têm nada dois passos atrás.) O truque é o mesmo, só que buscando uma amostra mais longe.

Se a história da distância for verdade, esse filtro tem um zero no topo do círculo. Para ir lá conferir, você precisa de um jeito de dar *nome* a esse ponto, para poder fazer contas com ele.

## Um quarto de volta chamado j

Pense no número 1 como uma seta que vai do centro da roda até a borda da direita. Agora invente um número chamado **j** que quer dizer “um quarto de volta no sentido anti-horário”. Então 1 vezes j é a seta apontando direto para cima, e por isso o topo do círculo se chama j. Multiplique por j de novo: é mais um quarto de volta, e a seta aponta para a esquerda, ou seja, para o −1.

Portanto, j × j = −1. Nenhum número comum faz isso, e é por isso que os matemáticos o chamam de “unidade imaginária”, um nome que assusta muito mais do que a coisa merece. Aqui ele é um quarto de volta, e dois quartos de volta viram a seta para o outro lado. Se você abriu aquela parte da lição 3 sobre o que os livros escrevem, este é o j que ficou prometido lá.

[[diagram:j-turn]]

Com o j você dá nome a qualquer ponto do plano em volta da roda: *quanto para a direita, mais j vezes quanto para cima*. O topo é j, o fundo é −j, e o ponto da borda que fica no meio do caminho entre a direita e o topo é 0,71 + 0,71j. Para somar dois pontos, você soma as partes horizontais entre si e as verticais entre si, que são as setas da lição 3, uma na ponta da outra.

A parte divertida é multiplicar. Você faz como na álgebra de sempre e, toda vez que aparecer j × j, escreve −1. Experimente multiplicar o ponto dos 45° por ele mesmo, com 0,71 no lugar de 0,7071:

\[ \begin{aligned} &(0{,}71 + 0{,}71j)(0{,}71 + 0{,}71j) \\ &= 0{,}5 + 0{,}5j + 0{,}5j + 0{,}5\,j^2 \\ &= 0{,}5 + j - 0{,}5 = j \end{aligned} \]

Você saiu dos 45° e foi parar nos 90°, ou seja, os ângulos se somaram! Agora tente 0,9j vezes 0,9j. Isso dá 0,81 × j × j, que é −0,81. Duas setas de comprimento 0,9 a 90° produziram uma de comprimento 0,81 a 180°.

**Quando você multiplica dois pontos, os tamanhos se multiplicam e os ângulos se somam.** (O tamanho de um ponto é a distância dele até o centro.) A divisão desfaz isso: os tamanhos se dividem e os ângulos se subtraem.

[[diagram:multiply]]

Agora dá para aproveitar. Em 2.000 Hz, o ponto gira um quarto de volta por amostra, então “uma amostra depois” é simplesmente “vezes j”. Duas amostras depois é vezes j vezes j, que é vezes −1. Então, onde quer que o ponto esteja agora, duas amostras atrás ele estava exatamente do lado oposto, e x[n] + x[n − 2] dá 0. Você acabou de demonstrar que o seu filtro de duas amostras atrás funciona, para toda amostra depois que a saída estabiliza, sem preencher nenhuma tabela.

::: cauliflower
Já a regra dos tamanhos e dos ângulos você só viu em dois exemplos. A demonstração dela, para quaisquer dois pontos, está logo abaixo e usa identidades do mesmo tipo das da lição 3.
:::

::: fold Por que os tamanhos se multiplicam e os ângulos se somam, para quaisquer dois pontos
Um ponto de tamanho r no ângulo α é \(r(\cos\alpha + j\operatorname{sen}\alpha)\): a parte horizontal mais j vezes a parte vertical. Pegue um segundo ponto, de tamanho s no ângulo β.

*Prova.*

::: steps
Multiplique os dois e troque \(j^2\) por −1:
\[ \begin{aligned} rs\,\big[\,&\cos\alpha\cos\beta - \operatorname{sen}\alpha\operatorname{sen}\beta \\ +\; &j(\operatorname{sen}\alpha\cos\beta + \cos\alpha\operatorname{sen}\beta)\big] \end{aligned} \]
Why: é álgebra comum, mais a única regra nova do j.

Os dois agrupamentos de senos e cossenos são velhos conhecidos:
\[ rs\,\big[\cos(\alpha+\beta) + j\operatorname{sen}(\alpha+\beta)\big]. \]
Why: são as [identidades da soma de ângulos](https://en.wikipedia.org/wiki/List_of_trigonometric_identities#Angle_sum_and_difference_identities).
:::

Esse é o ponto de tamanho \(rs\) no ângulo \(\alpha + \beta\). \(\blacksquare\)
:::

::: questions
**O j é “de verdade”? O meu chip precisa acreditar nele?** Os seus filtros nunca mandam um j pela linha, porque tanto as amostras quanto os pesos são números comuns. O j é papel de rascunho para descobrir o que um filtro vai fazer, do mesmo jeito que você usaria duas coordenadas para calcular onde uma bola vai cair.

**O meu professor de matemática chamava isso de i.** É a mesma coisa. Como os engenheiros já gastam a letra i com a corrente elétrica, eles pegaram a seguinte.
:::

## Um filtro num número só

Em 2.000 Hz, “uma amostra atrás” acabou sendo um giro bem simples. E num tom que não é tão arrumadinho? Pegue o de 500 Hz, que gira 22,5° por amostra. Em n = 1, o ponto dele é 0,924 + 0,383j, e uma amostra atrás ele estava no ponto de partida, o 1.

Para voltar de agora até antes, você precisa girar 22,5° no sentido horário. Como girar é multiplicar, multiplique pelo ponto que fica 22,5° *abaixo* do ponto de partida, 0,924 − 0,383j. Acertar uma vez pode ser sorte, então tente três:

| na amostra | ponto agora | × (0,924 − 0,383j) |
|---|---|---|
| 1 | 0,924 + 0,383j | 1 |
| 2 | 0,707 + 0,707j | 0,924 + 0,383j |
| 3 | 0,383 + 0,924j | 0,707 + 0,707j |

Cada resultado é o ponto de uma amostra antes, e o primeiro deles é o ponto de partida, 1. (Os números são arredondados, então o último algarismo pode variar em um.) **“Uma amostra atrás” é sempre o mesmo girinho para trás.**

Agora veja o que isso faz com a média. Ela pega o ponto de agora, soma o ponto de antes e divide por dois. Como o ponto de antes é o de agora vezes o giro para trás, o ponto pode ir para fora dos parênteses:

\[ \begin{aligned} &\tfrac{1}{2}\big(\text{ponto} + \text{ponto} \times (0{,}924 - 0{,}383j)\big) \\ &= \text{ponto} \times (0{,}962 - 0{,}191j) \end{aligned} \]

Pare e olhe bem para isso. Para esse tom, o programa inteiro é **uma única multiplicação por um ponto fixo**. O tamanho dele é √(0,962² + 0,191²) = 0,98, e ele está 11,25° no sentido horário. É o seu ponto do meio: passa 98%, com meia amostra de atraso. Confira com a tabela dos 500 Hz. Em n = 1, a parte horizontal desse produto é 0,924 × 0,962 + 0,383 × 0,191 = 0,962, e a tabela diz 0,96.

Agora vêm os nomes. Chame de **z** o giro que uma amostra dá. Para 500 Hz, z = 0,924 + 0,383j, que é o próprio endereço do tom no círculo. Voltar essa mesma quantidade é dividir por z, o que se escreve \(z^{-1}\), e esse é o seu 0,924 − 0,383j. Depois de n amostras, o ponto foi girado n vezes, então ele é \(z^n\). A cópia com uma amostra de idade é

\[ z^{n-1} = z^{-1} \times z^n \]

Em voz alta, fica assim: “a cópia antiga é o ponto de agora vezes z elevado a menos um”. Essa fórmula curtinha é a ideia principal da lição: **num filtro, todo “uma amostra atrás” vira um fator \(z^{-1}\).**

[[diagram:delay]]

Então, com qualquer tom que entrar, a média faz isto:

\[ \tfrac{1}{2}\big(z^n + z^{-1}z^n\big) = \underbrace{\tfrac{1}{2}\big(1 + z^{-1}\big)}_{H(z)} \times z^n \]

O mesmo ponto aparece na saída, multiplicado por um ponto que não depende de n. Esse ponto é a **função do sistema** do filtro, **H(z)**: o número pelo qual um tom \(z^n\) é multiplicado quando passa pelo filtro. Em 500 Hz, é o seu 0,962 − 0,191j. Como multiplicar muda o tamanho e gira, o tamanho de H(z) é o ganho, e o ângulo dele diz o quanto o ponto da saída está girado. Esse giro, contado no sentido horário, é a fase da lição 3.

Um tom é removido quando H(z) = 0. Na média, \(1 + z^{-1} = 0\) quer dizer \(z = -1\), a extrema esquerda. E no seu filtro que olha duas amostras atrás?

\[ H(z) = \tfrac{1}{2}\big(1 + z^{-2}\big) = 0 \quad\text{quando}\quad z^2 = -1 \]

Quem resolve é z = j, como você acabou de descobrir, e esse é o seu zero no topo. Só que um quarto de volta para o *outro* lado também resolve: z = −j, no fundo do círculo. Esse veio sem você pedir.

Deixe o computador conferir os seus 500 Hz. Tem um porém: o Python não aceita ângulos em graus, e quem escreve filtro quase sempre também não usa. O costume são os **radianos**, como o `math.radians` do programa da lição 3. O radiano mede um giro pela distância que você anda na borda de uma roda de raio 1. A volta completa é uma caminhada de 2π, mais ou menos 6,28. Então a volta inteira é 2π, meia volta é π e um quarto de volta é π/2. (Tem mais sobre [radianos](https://en.wikipedia.org/wiki/Radian) aqui.)

[[diagram:radians]]

O giro de um tom por amostra, em radianos, ganha a letra grega ω (ômega):

\[ \omega = 2\pi \times \frac{\text{tom}}{8000} \]

É o seu 360° × tom ÷ 8.000, com 2π no lugar de 360°. Assim, π quer dizer 4.000 Hz, π/2 quer dizer 2.000 Hz, e os nossos 500 Hz são π/8. No Python, `cmath.rect(1, w)` é o ponto de tamanho 1 no ângulo w:

```python
import cmath, math
w = 2 * math.pi * 500 / 8000
z = cmath.rect(1, w)
H = (1 + 1 / z) / 2
print(abs(H), math.degrees(cmath.phase(H)))
```

O programa mostra 0.981 e −11.25 (e uma cauda comprida de algarismos), o que confirma as suas contas.

Agora vem a regra da distância, como prometido. Escreva |a| para o tamanho de a. Então |a − b| é a distância do ponto b até o ponto a, o comprimento da seta entre os dois. Para a média, com z no círculo:

\[ \Big|\tfrac{1}{2}\big(1 + z^{-1}\big)\Big| = \Big|\frac{z + 1}{2z}\Big| = \frac{|z - (-1)|}{2} \]

Num produto, os tamanhos se multiplicam, e z tem tamanho 1, então \(|2z| = 2\). O que sobra em cima é, literalmente, a distância do seu tom até o zero. Não tem mágica nenhuma: é a mesma fórmula, lida como um desenho.

::: fold A regra da distância para qualquer filtro, não só para a média
Um filtro com uma quantidade finita de pesos tem um H(z) que é uma fração, e o [teorema fundamental da álgebra](https://en.wikipedia.org/wiki/Fundamental_theorem_of_algebra) permite separar em fatores o que está em cima e o que está embaixo:

\[ H(z) = g\,\frac{(1 - q_1 z^{-1})(1 - q_2 z^{-1})\cdots}{(1 - p_1 z^{-1})(1 - p_2 z^{-1})\cdots} \]

Aqui, g é um número fixo, cada q é um ponto onde a parte de cima zera, e cada p é um ponto onde a de baixo zera. (Se o primeiro peso de cima for 0, há também um atraso simples na frente, que só gira e nunca muda o tamanho.)

*Prova.*

::: steps
Olhe um fator:
\[ 1 - q z^{-1} = \frac{z - q}{z}. \]
Why: os dois termos foram postos sobre z.

No círculo unitário, o tamanho dele é
\[ \big|1 - q z^{-1}\big| = |z - q|. \]
Why: os tamanhos se dividem, e |z| = 1.

Então o tamanho de H é |g| vezes todas as distâncias até os q, dividido por todas as distâncias até os p.
Why: os tamanhos se multiplicam e se dividem.

Divida pela mesma expressão em z = 1, que é 0 Hz, e o g se cancela.
Why: ele é o mesmo número em cima e embaixo.
:::

Essa é a regra, para todo filtro desse tipo, desde que nenhum q nem p esteja em 0 Hz e que nenhum p esteja no seu tom. Ela é o *ganho* de um tom quando, além disso, todos os p estão dentro do círculo, para que a saída estabilize, e quando o volume está ajustado para dar 100% em 0 Hz. \(\blacksquare\)

A média, escrita com z como \((z + 1) / 2z\), também tem um p bem no centro. Como o centro está a 1 de distância de todos os tons, ele não muda nada.

Os livros chamam essa história toda de transformada z. O livro que este curso segue é o de Oppenheim e Schafer, *Discrete-Time Signal Processing* (1989), e esse assunto é o capítulo 4 dele.
:::

## A seta que ninguém pediu

Então por que o filtro de duas amostras atrás veio com um segundo zero lá no fundo?

Olhe o que você deu de verdade para ele. O ponto que gira tem uma parte horizontal e uma parte vertical. Já uma amostra na sua linha é um número comum, só a parte horizontal.

Antes de consertar isso, tem uma grafia que todo livro usa. O ponto no ângulo θ, que está cos θ para a direita e sen θ para cima, se escreve

\[ e^{j\theta} = \cos\theta + j\operatorname{sen}\theta \]

Então \(z = e^{j\omega}\), e o seu ponto que gira é

\[ z^n = e^{j\omega n} \]

Por que escrever um ponto como uma potência? Porque multiplicar pontos *soma* os ângulos deles, então \(e^{j\alpha} \times e^{j\beta} = e^{j(\alpha + \beta)}\), exatamente como os expoentes se somam. Por isso, com essa forma de escrever, a álgebra faz a conta certa sozinha.

::: fold E por que logo o número e?
Talvez você conheça o e como o número do qual \((1 + x/N)^N\) vai chegando perto, com x = 1, à medida que N cresce: juros pagos em fatias cada vez menores. Com um x comum qualquer, essa expressão vai chegando perto de \(e^x\). Então o que \(e^{j\theta}\) deveria querer dizer? Ponha jθ no lugar de x e veja.

Cada fator \(1 + j\theta/N\) é o ponto 1 com um empurrãozinho para cima. O passo sobe reto em vez de acompanhar a borda, mas, quando ele é tão curtinho, as duas coisas são quase iguais. Então ele é um giro de quase exatamente θ/N radianos. O passo também deixa o tamanho um tiquinho maior que 1, cerca de \(\theta^2/2N^2\) a mais. Faça isso N vezes, e os giros somam θ. Os tamanhos não atrapalham: N desses tiquinhos dão mais ou menos \(\theta^2/2N\), e isso vai a 0 quando N cresce. Você vai parar em cima do círculo, no ângulo θ.

```python
N = 1_000_000
print((1 + 1j / N) ** N)
```

O programa mostra, com uma aproximação ótima, 0.5403 + 0.8415j, que são cos 1 e sen 1. Isso só funciona com o ângulo em radianos. A história completa é a [fórmula de Euler](https://en.wikipedia.org/wiki/Euler%27s_formula).
:::

[[diagram:spinning-arrow]]

Agora, para ficar só com a parte horizontal, traga uma segunda seta, \(e^{-j\omega n}\), que gira com a mesma velocidade, mas no sentido horário. Ela é o reflexo da primeira no eixo horizontal, o ponto da lição 4 que anda para trás e faz a mesma sombra. Dê metade do tamanho a cada seta e some as duas. As partes verticais se cancelam (quando uma seta sobe, a outra desce), e as horizontais se somam:

\[ \cos(\omega n) = \tfrac{1}{2}e^{j\omega n} + \tfrac{1}{2}e^{-j\omega n} \]

Em 1.000 Hz, uma amostra depois da partida, metade de 0,71 + 0,71j mais metade de 0,71 − 0,71j dá 0,71, que é a amostra. **Um tom real são duas setas de meio tamanho girando em sentidos opostos.** A que gira no sentido anti-horário é a **seta direta**. A que gira no sentido horário se chama **seta espelhada**, e é na metade de baixo do círculo que todas as setas espelhadas moram. Era por elas que a metade de baixo estava esperando.

[[diagram:mirror-arrow]]

Como o filtro é linear, ele pega cada seta separadamente e multiplica pelo H do endereço dela. Um zero só na seta direta removeria metade do seu tom e deixaria a outra metade girando. Para remover um tom real, você precisa de um zero para cada seta: um **par de zeros**.

Quando os pesos são números comuns, você ganha o par de graça, e é por isso que o j e o −j apareceram juntos. Só 0 Hz e 4.000 Hz se viram com um zero só, porque ficam no eixo horizontal, e cada um é o próprio espelho. A média teve vida fácil.

::: fold Por que o ganho de um tom real é o tamanho de H
Sejam os pesos números comuns, e seja \(z = e^{j\omega}\).

*Prova.*

::: steps
No endereço espelhado, H dá a resposta espelhada: \(H(e^{-j\omega})\) é \(H(e^{j\omega})\) com a parte j trocando mais por menos.
Why: trocar mais por menos em todo j transforma z no ponto espelhado e não mexe nos pesos, e somas, produtos e frações sobrevivem todos à troca.

Escreva \(H(e^{j\omega})\) como um tamanho G no ângulo α. O tom \(\cos(\omega n + \theta)\) são as duas setas \(\tfrac12 e^{\pm j(\omega n + \theta)}\), e elas saem como \(\tfrac{G}{2} e^{\pm j(\omega n + \theta + \alpha)}\).
Why: os tamanhos se multiplicam e os ângulos se somam, e cada seta é multiplicada pelo próprio H.

Some as duas:
\[ G\cos(\omega n + \theta + \alpha). \]
Why: é o mesmo cancelamento das partes verticais que você viu antes.
:::

Então o ganho é o tamanho de H, e a fase é o ângulo dele, contado no sentido horário. É a receita das setas da lição 3 numa fórmula só. \(\blacksquare\)
:::

## Falando com uma meia na boca

Você põe o filtro de duas amostras atrás na linha dois. Quando a saída estabiliza, o apito some, e por cerca de uma hora você se acha um gênio. Aí chega o chamado: “Todo mundo parece que está falando com uma meia na boca.”

A média só tinha aparado a ponta mais aguda da voz, mas este filtro morde bem no meio. O efeito de um zero não se limita ao tom em que ele está. Ele puxa para baixo a vizinhança inteira, e é na vizinhança dos 2.000 Hz que ficam os contornos nítidos das consoantes.

::: pencil
Quanto sobra do tom de 1.500 Hz? O endereço dele é mais ou menos 0,38 para a direita e 0,92 para cima, e os zeros estão em j e −j. Ache as duas distâncias com Pitágoras, multiplique uma pela outra e compare com o mesmo produto para 0 Hz.

:::: answer Confira
Até j: \(\sqrt{0{,}38^2 + 0{,}08^2} = 0{,}39\). Até −j: \(\sqrt{0{,}38^2 + 1{,}92^2} = 1{,}96\). O produto é mais ou menos 0,76. Do ponto de 0 Hz, os dois zeros ficam a 1,41, o que dá um produto de 2. Então o tom de 1.500 Hz fica com 0,76 ÷ 2, só 38%.

[[diagram:dull]]
::::
:::

Quando há mais de um zero, você **multiplica todas as distâncias** e compara com o mesmo produto para 0 Hz. Essa é a regra da distância para qualquer filtro: H tem um fator para cada zero.

O próximo apito pode aparecer em qualquer lugar, então vamos arrumar a receita geral. Para pôr um zero num ponto q qualquer, use o fator \(1 - q z^{-1}\), porque em z = q ele vale 1 − 1 = 0. Um par no ângulo θ e no espelho dele, depois de multiplicado, fica assim:

\[ \begin{aligned} &\big(1 - e^{j\theta} z^{-1}\big)\big(1 - e^{-j\theta} z^{-1}\big) \\ &= 1 - 2\cos\theta\; z^{-1} + z^{-2} \end{aligned} \]

(Os dois termos do meio são as duas setas espelhadas outra vez, que somadas dão 2 cos θ. No último, os ângulos se cancelam e sobra um simples 1.) Leia cada \(z^{-1}\) como “uma amostra atrás”, e você tem um programa:

```
out[n] = x[n]
         - 2 * cos(theta) * x[n - 1]
         + x[n - 2]
```

[[diagram:zero-pair]]

Com θ = π/2, o peso do meio é 0, e você está de volta ao x[n] + x[n − 2], o seu filtro de duas amostras atrás sem o ½. Aquele ½ só ajustava o volume.

Então os zeros conseguem remover o tom que você quiser, só que levam os vizinhos junto. Falta alguma coisa que fique ao lado de um zero e empurre os vizinhos de volta para cima.

## Um filtro que ouve a si mesmo

Até agora, todos os filtros olharam só para a entrada. Agora deixe um deles olhar também para as próprias saídas passadas. Isso se chama **realimentação**:

```
out[n] = 0.905 * (x[n] + x[n - 2])
         - 0.81 * out[n - 2]
```

Tem dois números esquisitos aí. O 0,81 é 0,9 × 0,9, e o 0,905 ajusta o volume. Já explico os dois.

Com realimentação, é preciso falar mais um pouco sobre o começo, porque um restinho do começo fica preso no loop, cada vez menor. Então dizer que a saída *estabilizou* passa a significar que esse resto ficou pequeno demais para fazer diferença, e isso pode demorar um pouco: cerca de 50 amostras neste filtro.

E onde começa o loop? Para calcular `out[0]`, o programa pede `out[−2]`. A gente diz que o filtro **começa em repouso**: toda entrada e toda saída antes de n = 0 valem 0.

[[diagram:feedback]]

O que ele faz com um tom? É a mesma jogada de antes. Ponha \(x[n] = z^n\) na entrada e procure uma saída com a forma \(H(z)\,z^n\). Cada “duas atrás” custa um \(z^{-2}\):

\[ \begin{aligned} H(z)\,z^n = {} & 0{,}905\,\big(1 + z^{-2}\big)\,z^n \\ & - 0{,}81\,z^{-2}\,H(z)\,z^n \end{aligned} \]

Divida por \(z^n\), junte os dois H(z) de um lado só, e o resultado é este:

::: formula
\[ H(z) = \part{fraction}{\frac{\part{top}{0{,}905\,(1 + \part{ago}{z^{-2}})}}{\part{bottom}{1 + 0{,}81\,\part{ago}{z^{-2}}}}} \]

```python
import cmath, math

w = 2 * math.pi * 500 / 8000
z = cmath.rect(1, w)

top = <<top|0.905 * (1 + <<ago|z**-2>>)>>
bottom = <<bottom|1 + 0.81 * <<ago|z**-2>>>>
H = <<fraction|top / bottom>>
print(round(abs(H), 3))
```

```text
0.999
```

- ago: “Duas amostras atrás”, para este tom: o giro para trás, feito duas vezes. Ele aparece uma vez em cima e uma vez embaixo.
  Here: 500 Hz gira 22,5° por amostra, então este é um giro de 45° no sentido horário.
- top: O lado da entrada no programa: a amostra de agora mais a de duas atrás, vezes o volume.
- bottom: O lado da realimentação no programa.
- fraction: Divida um pelo outro, e você tem o único número pelo qual este tom é multiplicado. O tamanho desse número é o ganho.
  Here: 0,999, então 500 Hz passa quase sem um arranhão.
- all: O lado da entrada vai em cima, e o da realimentação vai embaixo. Dá para ler o programa de um filtro direto do H(z) dele, e também fazer o caminho contrário.
:::

O lado da entrada do programa fica em cima, como antes. A novidade é o lado da realimentação, que fica **embaixo**. (O sinal de menos do programa vira um sinal de mais no denominador, porque o termo mudou de lado na igualdade.)

O trecho abaixo, que você pode abrir, já vai falar em **polo**. Um polo é um ponto onde o denominador dessa fração dá zero, e a gente vai conhecer os polos com calma logo depois.

::: fold A saída do programa vai mesmo para lá?
Achar uma solução da regra não é a mesma coisa que mostrar que um programa que começa em repouso acaba nela. Este trecho fecha essa lacuna, para um filtro que olha duas amostras para trás, escrito assim: y[n] = (entradas) − a₁ y[n−1] − a₂ y[n−2].

*Prova.* Dê \(z^n\) como entrada a partir de n = 0, e seja \(d[n] = y[n] - H(z)\,z^n\) o que separa o programa da solução.

::: steps
A partir de n = 2, d obedece ao lado da realimentação do filtro, sem entrada nenhuma: \(d[n] = -a_1 d[n-1] - a_2 d[n-2]\).
Why: tanto y quanto \(H(z)z^n\) obedecem à regra inteira ali, então a entrada se cancela quando você subtrai.

Sem realimentação, \(a_1 = a_2 = 0\): d é 0 a partir de n = 2.
Why: nesse caso, toda saída é exata assim que cada termo tem uma amostra de verdade.

Um polo \(p\), como no filtro da linha um (\(a_2 = 0\), \(p = -a_1\)): \(d[n] = d[1]\,p^{n-1}\).
Why: cada sobra é p vezes a anterior.

Dois polos diferentes \(p\) e \(q\), um par espelhado ou dois pontos no eixo horizontal: \(d[n] = c_1 p^n + c_2 q^n\).
Why: tanto \(p^n\) quanto \(q^n\) obedecem à regra das sobras, já que um polo resolve \(p^2 + a_1 p + a_2 = 0\). Duas amostras seguidas fixam todo o resto (os dominós da lição 1) e, com \(p \ne q\), dois números \(c_1, c_2\) conseguem acertar quaisquer duas amostras.

Um polo repetido, \(p = q\): \(d[n] = (c_1 + c_2 n)\,p^n\).
Why: \(n p^n\) também obedece à regra, porque \(2p\,(n-1)p^{n-1} - p^2 (n-2) p^{n-2} = n p^n\), e outra vez dois números acertam duas amostras.
:::

Se todo polo tem tamanho menor que 1, cada uma dessas sobras encolhe até sumir. Isso inclui \(n p^n\): a partir de algum n, cada passo multiplica o tamanho dele por \(\frac{n+1}{n}|p|\), que fica abaixo de um número fixo menor que 1. Então a saída estabiliza em \(H(z)z^n\). Com um polo de tamanho 1 ou mais, isso pode não acontecer, e aí não existe ganho de que falar. Um tom real é a parte da esquerda para a direita de \(z^n\) e, como os pesos são números comuns, o mesmo vale para ele. \(\blacksquare\)
:::

Para filtros que olham mais para trás, a ideia é a mesma, com mais polos, e o enunciado geral é a [estabilidade BIBO](https://en.wikipedia.org/wiki/BIBO_stability).

Até aqui, z sempre foi o endereço de um tom, um ponto na borda. Mas H(z) é só uma conta, então você pode dar a ela *qualquer* ponto do plano, dentro ou fora da borda. Nenhum tom mora ali, então para que se dar ao trabalho? Porque os pontos onde a parte de cima ou a parte de baixo de uma fração vira 0 dão forma à coisa toda, inclusive à borda, e eles não precisam estar na borda.

Onde é que a parte de baixo dessa fração dá zero? Quando \(z^2 = -0{,}81\), ou seja, em z = 0,9j e z = −0,9j: direto para cima e direto para baixo, mas só até 0,9 do caminho até a borda. Um ponto assim, onde a parte de baixo de H(z) é zero, se chama um **polo**. Perto de um zero, você multiplica por quase nada. Perto de um polo, você *divide* por quase nada, e a resposta dispara. A distância do polo até o centro é o **raio** dele.

A parte de cima e a de baixo se separam em fatores, um para cada ponto:

\[ H(z) = 0{,}905 \cdot \frac{(z - j)(z + j)}{(z - 0{,}9j)(z + 0{,}9j)} \]

Como o tamanho de cada fator é uma distância, a regra ganha mais um pedaço:

**Multiplique as distâncias até os zeros, divida pelas distâncias até os polos e compare com o mesmo número para 0 Hz.**

E o 0,905? Vistas de 0 Hz, as distâncias até os zeros multiplicadas dão 2, e as distâncias até os polos dão 1,81. Então 0,905 × 2 ÷ 1,81 é exatamente 1. Com isso, 0 Hz passa com 100%, e o número da regra *é* o ganho.

Dá para desenhar a coisa toda. Imagine o tamanho de H como um relevo em cima do plano. Cada zero é um buraco, cada polo é um pico bem alto, e os tons são caminhantes que nunca saem da trilha em volta da borda.

[[diagram:z-plane]]

Agora você pode percorrer essa trilha com a própria mão. Nesta bancada de teste, um braço faz o papel do tom e a ponta dele anda pela metade de cima do círculo, com um fio até o zero em 2.000 Hz e outro até o polo. Arraste o tom, deslize o polo para dentro e para fora ao longo do raio r e fique de olho no mostrador.

[[machine]]

O truque é este. Vistos de longe, um zero e o polo ao lado dele parecem estar no mesmo lugar. Por isso, um tom distante tem as duas distâncias quase iguais, e uma praticamente cancela a outra na fração. Só um tom que chega perto consegue distinguir os dois.

Em 1.500 Hz, o zero está a 0,39 e o polo a 0,38. O zero e o polo de baixo também quase se cancelam, e agora passa **97%** do tom de 1.500 Hz, em vez de 38%. Em 2.000 Hz, a distância até o zero é exatamente 0, e não há divisão que transforme nada em alguma coisa, então o apito continua removido.

[[diagram:notch]]

Um filtro com esse formato, uma única fenda estreita numa resposta que no resto é plana, se chama um **filtro notch** ([mais sobre filtros notch](https://en.wikipedia.org/wiki/Band-stop_filter)).

::: talk
**O zero:** Eu removo os 2.000 Hz, tudinho.

**O polo:** E eu fico logo atrás de você, um décimo do raio mais perto do centro.

**O zero:** Você está desfazendo o meu trabalho!

**O polo:** Só para quem vê de longe. Pergunte aos 1.500 Hz se dá para notar a distância entre nós.

**O zero:** E o apito?

**O polo:** O apito está em cima de você. Não existe divisão que aumente o seu 0.
:::

Aqui estão os seus três filtros lado a lado.

[[diagram:gain-curves]]

Quando você leva os polos para mais perto do círculo, a fenda fica mais estreita. Com os polos em 0,9, um tom de 1.900 Hz, a míseros 100 Hz do apito, fica com 60%. Em 0,98, ele fica com 97%. Quanto mais perto, melhor! Então por que parar em 0,98? Por que não pôr os polos bem em cima do círculo, ou até fora dele?

## Quão perto é perto demais?

Para ver o que um polo faz ao longo do tempo, basta fazer contas com ele. Pegue o ponto p = 0,9j e multiplique por ele mesmo, várias e várias vezes. Você já sabe o que multiplicar faz com os pontos. Dê o seu palpite, depois faça o ponto andar e, em seguida, experimente um raio de 1 e um maior que 1.

[[spiral-lab]]

Você desenhou uma espiral, e ela não é um enfeite. É o que o lado da realimentação do seu filtro faz sozinho. Pegue só o loop, \(y[n] = x[n] - 0{,}81\,y[n-2]\), mande um estalo, e ele responde 1; 0; −0,81; 0; 0,66; 0; −0,53: a sombra horizontal da espiral, ou seja, um tom de 2.000 Hz sumindo aos poucos. O ângulo dos polos decidiu a altura do tom. O raio deles, 0,9, é **quanto do som sobrevive a cada amostra**. Depois de 50 amostras, cerca de 6 milissegundos, esse resto de som caiu para meio por cento.

[[diagram:echo]]

Com raio 1,1, o resto de som cresce em vez de sumir. Depois de 50 amostras, ele está 117 vezes maior que o estalo, e ainda não acabou. Esse é um filtro com um polo fora do círculo, tão útil quanto um microfone encostado no próprio alto-falante.

O caso interessante é o que fica bem na fronteira.

::: guess
Ponha os polos exatamente em cima do círculo: \(y[n] = x[n] - y[n-2]\). Com um estalo, ele fica soando com tamanho 1 para sempre, sem crescer. Agora mande um tom constante de 2.000 Hz, de tamanho 1. Depois de 100 amostras, qual é o tamanho da saída?
- Mais ou menos 1: O estalo ficou com tamanho 1, então é um palpite razoável. Só que aqui chega um empurrão novo a cada duas amostras.
- Mais ou menos 2: A primeira sobra e o tom novo somam mesmo 2. Siga por mais uma rodada.
+ Mais ou menos 50, e subindo: Isso. Cada empurrão chega no ritmo do som que ficou, como quando você empurra uma criança no balanço.
---
As saídas, de duas em duas amostras, são 1, −2, 3, −4, 5, e em n = 100 você chegou a 51. Entra um tom de tamanho 1, e a saída cresce sem parar. Não crescer com um estalo não garante nada.
:::

::: /guess

Então aqui vão as palavras exatas. Um filtro é **estável** quando todos os polos dele estão estritamente dentro do círculo unitário. (Se a parte de cima e a de baixo de H(z) tiverem um fator em comum, cancele o fator primeiro.) Nesse caso, começando em repouso, as sobras do começo vão sumindo, todo tom estabiliza no seu ganho, e uma entrada que não passa de um certo limite dá uma saída que também não passa de um limite. Essas promessas valem para polos estritamente dentro do círculo, e para mais nenhum.

E um filtro sem realimentação? Escrita com z em vez de \(z^{-1}\), a média é \((z + 1) / 2z\), e essa parte de baixo só é 0 em z = 0, o centro. Todo filtro sem realimentação é assim: no denominador só sobra z elevado a alguma coisa. Então os polos dele ficam todos no centro, a 1 de distância de cada tom, onde não mudam ganho nenhum, e ele é sempre estável. O risco está na realimentação.

::: fold Por que um polo do lado de dentro mantém a saída dentro de um limite, no caso do loop
Tome \(y[n] = x[n] - r^2\,y[n-2]\) com r menor que 1, em repouso antes de n = 0, e uma entrada que nunca passa de M em tamanho.

*Prova.* Vamos mostrar que \(|y[n]| \le M / (1 - r^2)\) para todo n.

::: steps
Isso vale antes de n = 0.
Why: ali a saída é 0.

Se vale duas amostras atrás, então
\[ |y[n]| \le M + r^2\,\frac{M}{1 - r^2}. \]
Why: o tamanho de uma soma é no máximo a soma dos tamanhos.

O lado direito é \(M / (1 - r^2)\) outra vez.
Why: os dois termos foram postos sobre \(1 - r^2\).
:::

Então o limite passa de cada amostra para a que vem duas depois, e cobre todas elas. \(\blacksquare\) Com r = 0,9, a saída nunca passa de 5,3 vezes a maior amostra da entrada. A mesma afirmação para qualquer conjunto de polos dentro do círculo é a [estabilidade BIBO](https://en.wikipedia.org/wiki/BIBO_stability), do inglês *bounded input, bounded output*: entrada limitada, saída limitada.
:::

::: romanesco
Os polos ficam estritamente dentro do círculo. “Em cima” não conta como “dentro”.
:::

(O filtro notch completo com raio 1 é uma curiosidade. Os polos caem em cima dos zeros e se cancelam, então, pela regra acima, o filtro no papel é estável: ele deixa tudo passar sem mudar nada. Mas o loop dentro do programa continua com os polos na borda, e ninguém deveria pôr isso no ar.)

## Tire o apito da linha dois

Você poderia digitar os zeros em ±j e os polos em 0,9 e dar a linha dois por resolvida. Só que a equipe de manutenção traz más notícias: estão aparecendo chips defeituosos por toda parte, e cada um apita numa altura própria. Então, antes de pôr qualquer coisa no ar, aprenda a mirar. Uma linha de teste está esperando por você, com um apito numa altura que você não sabe qual é.

1. Toque a ligação e escute. Depois leve o par de zeros para cima do apito, até ele ser removido.
2. Leve os polos do centro em direção à borda, até a voz ficar nítida outra vez, sem deixar que eles encostem no círculo.

O medidor de voz faz a média de quanto passa de cada tom da faixa da voz, de 300 a 3.400 Hz. Você termina quando o apito marcar 0% e a voz marcar 90% ou mais.

[[lab-act2]]

::: broccoli
O apito não vai embora? Polo não remove nada, então mexa nos zeros. A voz continua abafada? Veja onde estão os polos: se o raio é 0, é como se não houvesse polo nenhum.
:::

Agora é a linha dois, para valer. Você põe zeros em 2.000 Hz e polos em 0,9 bem ao lado, em duas linhas de código, e publica. Os chamados param, todos menos um. Uma mulher da linha dois assobia pelo telefone para o periquito dela, lá na casa dela, um tom de 2.000 Hz perfeito, e o periquito não ouve nada. Isso não é um defeito. É fácil imaginar o filtro *caçando* o apito, encontrando e depois subtraindo, mas ele não faz nada disso. Ele trata todo tom pelo endereço no círculo, não importa quem mandou, e não tem como saber se um tom veio do seu chip ou de alguém assobiando.

A linha um, por sua vez, ainda tem aquele post-it: “um pouco abafada”. Agora você pode jogar fora. Ponha um zero em −1 e um polo logo ao lado, em −0,9. Um de cada é suficiente, porque 4.000 Hz é o próprio espelho.

```
out[n] = 0.95 * (x[n] + x[n - 1])
         - 0.9 * out[n - 1]
```

Quando a saída estabiliza, o apito continua removido, e agora passa 99% do tom de 3.000 Hz, do qual a média só deixava 38%.

## Resumindo

::: recap
- Um **filtro** monta cada saída com entradas e, quando há **realimentação**, também com saídas anteriores dele mesmo.
- Todo tom tem um ponto no **círculo unitário**, no ângulo ω = 2π × tom ÷ 8.000. Um tom real também tem uma **seta espelhada** na metade de baixo.
- O **j** é um quarto de volta. Multiplicar pontos multiplica os tamanhos e soma os ângulos, e “uma amostra atrás” vira \(z^{-1}\).
- Quanto passa: as distâncias até os **zeros** multiplicadas, divididas pelas distâncias até os **polos**, comparadas com 0 Hz. Um par de zeros num apito, mais um par de polos logo por dentro, formam um **filtro notch**.
- O raio de um polo é quanto do som sobrevive a cada amostra. **Estável** quer dizer todos os polos estritamente dentro do círculo.
:::

## Antes de seguir, dê um palpite

::: fold A caixa out[n] = x[n] − x[n − 1], da lição 1, engole uma constante. Onde está o zero dela?
Em z = 1, porque \(1 - z^{-1}\) se anula ali: na extrema direita do círculo, 0 Hz. Ela tem um zero só porque 0 Hz é o próprio espelho. Isso também mostra por que essa caixa deixa a voz magrinha. Aqui o ganho de um tom é a distância pura até esse zero, e os tons graves moram pertinho dele.
:::

::: fold Um filtro tem um par de zeros em π/4 e nenhum polo. Que tom ele remove?
O de 1.000 Hz. A volta inteira, 2π, são 8.000 Hz, então π/4 é um oitavo disso.
:::

::: fold Você desliza os polos de um filtro notch até o centro. O que sobra?
Sobram só os zeros, com toda a voz abafada que eles trazem. Como o centro está a 1 de distância de todos os tons, dividir por essas distâncias não muda nada.
:::

## Achou o bug?

Um colega digita o seu filtro notch e testa com uma constante, que deveria sair sem mudança. O que essa pessoa fez de errado?

```python
x = [1.0] * 200
y = [0.0] * 200
for n in range(200):
    old_x = x[n - 2] if n >= 2 else 0.0
    old_y = y[n - 2] if n >= 2 else 0.0
    y[n] = 0.905 * (x[n] + old_x) + 0.81 * old_y
print(round(y[-1], 2))
```

::: fold Mostra aí
O programa mostra `9.53`. A realimentação foi somada, e ela precisa ser subtraída. Com o mais, a parte de baixo de H(z) vira \(1 - 0{,}81 z^{-2}\), então os polos se mudaram para 0,9 e −0,9, no eixo horizontal, bem ao lado de 0 Hz e de 4.000 Hz. Os zeros continuam removendo o apito, então um teste só com o apito passaria, enquanto os tons mais graves e os mais agudos saem estrondando, e uma constante sai quase dez vezes maior do que devia.
:::

## Agora é com você

1. Quatro amostras, em média: `out[n] = (x[n] + x[n-1] + x[n-2] + x[n-3]) / 4`. Que tons esse filtro remove? (Procure pontos que anulem \(1 + z^{-1} + z^{-2} + z^{-3}\), e experimente o j.)
2. Pegue o arquivo inicial, lá no alto desta página, e rode. Ele põe os dois apitos em cima de uma voz, e o filtro dele ainda não faz nada. Remova os dois apitos e mantenha os tons da voz em 90% ou mais.
3. Na lição 1, `x[n] - x[n - 1]` deixava passar só 16% de um tom de 200 Hz, e você ficou com a promessa de coisa melhor. Acrescente um polo para manter esse tom quase inteiro. Onde ele vai?

::: fold Confira as respostas
**A primeira.** Os pontos z = j, −1 e −j zeram a soma, então o filtro remove 2.000 Hz *e* 4.000 Hz: os dois chamados com uma linha de código só. Mas não ponha no ar, porque ele deixa passar só 65% em 1.000 Hz e 27% em 3.000 Hz.

**O arquivo.** Compare o seu com o arquivo final. Ele roda dois filtros notch, um depois do outro, um para cada apito.

**A terceira.** Bem ao lado do zero, dentro do círculo: um polo em 0,99, por exemplo. Aí `out[n] = 0.995 * (x[n] - x[n-1]) + 0.99 * out[n-1]` conserva mais de 99% dos 200 Hz e continua removendo uma constante. (Aqui o 0,995 não tem como ajustar 0 Hz para 100%, porque 0 Hz é justamente o que você está removendo. Então ele faz isso para 4.000 Hz.)
:::

::: fold Monte: o filtro notch no chip barato
Para cada amostra, o filtro notch em qualquer ângulo precisa de muito pouco:

```
a = -2 * cos(theta)          uma vez só
para cada amostra x:
    top = x + a * x1 + x2
    y = g * top - r*a * y1 - r*r * y2
    x2, x1 = x1, x
    y2, y1 = y1, y
```

Com r·a e r·r calculados uma vez só, são quatro multiplicações e quatro somas por amostra, mais quatro números de memória, seja qual for o ângulo. Um filtro sem realimentação precisaria de muito mais pesos para abrir uma fenda estreita como essa.

O desafio: ache o g que faz 0 Hz passar com 100%, para qualquer θ que não seja 0. Depois confira com θ = π/2 e r = 0,9.

A resposta: em z = 1, a parte de cima é 2 + a e a de baixo é 1 + r·a + r², então g é a de baixo dividida pela de cima. Em π/2, isso dá 1,81 ÷ 2 = 0,905.
:::

## Na próxima ligação

O apito sumiu, e a voz está nítida de novo.

Mas apareceu uma novidade no começo de cada ligação: um *tim* bem fraquinho, como se alguém tivesse batido de leve num copo. A única coisa que mudou na linha foi o seu filtro notch novo. Será que um filtro que tira um som consegue fabricar outro por conta própria?
