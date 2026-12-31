# O eco sem endereço

## Cada palavra, duas vezes

Você já venceu um eco antes. Quem ligava ouvia a própria voz voltar, então você mandou um estalo pela linha, viu com quanto atraso ele voltava e subtraiu uma cópia do que a pessoa tinha dito. Por isso os novos chamados não assustam muito você no começo, mesmo parecendo graves: “A pessoa do outro lado fala tudo duas vezes.” “Parece que estou conversando com alguém dentro de uma igreja enorme.”

Os chamados começaram quando a empresa fechou um acordo e a sua linha passou a falar com uma rede parceira do outro lado do mar. Você pega a gravação de uma dessas ligações, e lá está: cada palavra, e um pouco depois uma cópia mais fraca dela. Só que desta vez o eco acontece em algum lugar dentro da rede parceira, e o que chega até você já vem misturado, a voz de quem está lá longe com o eco dela grudado. Você não tem uma cópia limpa para prever o eco, nem como mandar um estalo para dentro do equipamento deles.

A situação ainda piora, porque as ligações fazem caminhos diferentes pela rede parceira, e cada caminho tem o seu próprio atraso. O seu cancelador de eco continua ajustado para o atraso antigo. Quando o eco de uma ligação chega antes ou depois disso, o cancelador subtrai na hora errada e ainda acrescenta um segundo eco, feito por ele mesmo.

No fim, você só tem uma gravação, com a voz e o eco embolados, e ninguém para dizer com quanto atraso a cópia chega. Será que dá para descobrir isso só com a gravação? Dá. Você pega o espectro da ligação (quanto tem de cada tom ali dentro, o tamanho de cada bin), tira o logaritmo disso e depois tira um espectro do resultado, ou seja, o espectro de um espectro. Para chegar lá, vamos começar por um caso tão pequeno que dá para fazer com um lápis.

## Um eco para calcular à mão

Imagine um eco absurdamente curto, com 4 amostras de atraso e metade do tamanho do original. Cada amostra passa, e 4 amostras depois a metade dela passa de novo:

```text
heard[n] = call[n] + 0,5 × call[n − 4]
```

Aqui, `call` é a ligação como saiu da boca de quem falou, e `heard` é o que se ouve. O 0,5 é a **força** do eco, ou seja, o tamanho da cópia comparado com o do original. Você viu na lição 3 o que uma linha linear e invariante no tempo consegue fazer com um tom constante: mudar o tamanho dele e atrasá-lo, e mais nada. Então vamos ver quanto esta linha aqui muda o tamanho.

::: guess
O eco soma meia cópia a cada tom. Será que todo tom sai com 1,5 vez o tamanho?
- Sim, porque é meia cópia a mais: Seria assim se a cópia sempre chegasse alinhada com o original. Pense em onde o tom estava 4 amostras atrás.
+ Não, uns ficam maiores e outros menores: Isso. Depende de onde o tom estava 4 amostras atrás.
- Não, todos ficam menores: Alguns encolhem mesmo. Mas pegue um tom que se repete a cada 4 amostras e veja onde a cópia dele cai.
---
Comece pelo tom de 2.000 Hz, que faz 1, 0, −1, 0 e se repete a cada quatro amostras. Quatro amostras atrás ele estava exatamente onde está agora, então a cópia cai bem em cima dele:

```text
tom         1    0   −1    0
cópia      0,5   0  −0,5   0
se ouve    1,5   0  −1,5   0
```

Depois que o eco começa, esse tom sai com 1,5 vez o tamanho.
:::

::: pencil
Agora o tom de 1.000 Hz, que leva oito amostras para se repetir. As amostras 4 a 7 dele são −1, −0,71, 0 e 0,71, e quatro amostras antes ele estava em 1, 0,71, 0 e −0,71. O que se ouve nas amostras 4 a 7?

:::: answer Confira
Some à lista nova a metade da antiga, e o resultado é −0,5, −0,35, 0 e 0,35. Quatro amostras atrás esse tom estava do lado oposto, então o eco puxa contra ele, e o tom sai com metade do tamanho.

[[diagram:echo-samples]]
::::
:::

Experimente mais alguns. Passadas as quatro primeiras amostras, os tons de 0, 2.000 e 4.000 Hz saem com 1,5, os de 1.000 e 3.000 Hz saem com 0,5, e o de 500 Hz fica no meio do caminho, com 1,12. Se você desenhar o ganho de todos os tons, vai aparecer uma curva que sobe e desce sem parar:

[[diagram:gain-ripple]]

::: /guess

## O eco na roda

A roda da lição 3 mostra de onde vêm esses números. Um tom é um ponto girando numa roda de raio 1, e entre uma amostra e a seguinte ele gira 360° × tom ÷ 8.000, o que dá 45° para cada 1.000 Hz. O eco é o mesmo ponto com 4 amostras de atraso, por isso ele fica quatro desses passos para trás.

Para 2.000 Hz, são 4 × 90° = 360° de atraso, uma volta inteira, então o eco cai de novo em cima do original e as duas setas somam 1,5. Para 1.000 Hz, são 4 × 45° = 180°, o lado oposto da roda: uma seta de comprimento 1, mais uma de comprimento 0,5 apontando direto para trás, deixam 0,5.

::: pencil
Pegue 1.500 Hz. Quanto o eco fica para trás, e qual é o comprimento da soma das duas setas?

:::: answer Confira
O ponto gira 67,5° por amostra, então quatro amostras deixam o eco 270° para trás, o que forma um ângulo reto. Pitágoras dá √(1² + 0,5²) ≈ 1,12.
::::
:::

Veja as setas em três tons:

[[diagram:echo-wheel]]

Dá para escrever o ganho de qualquer tom numa conta só. É o mesmo Pitágoras, com a seta do eco dividida na parte esquerda-direita e na parte cima-baixo. A força ganha a letra de costume, α (“alfa”), e o atraso é de D amostras.

::: formula
\[ \part{gain}{\text{ganho}} = \sqrt{\part{lr}{(1 + \alpha \cos \part{behind}{\omega D})^2} + \part{ud}{(\alpha \operatorname{sen} \part{behind}{\omega D})^2}} \]

```python
import math

f, D, a = 1000, 4, 0.5
w = 2 * math.pi * f / 8000
behind = <<behind|w * D>>
lr = <<lr|1 + a * math.cos(behind)>>
ud = <<ud|a * math.sin(behind)>>
gain = <<gain|math.hypot(lr, ud)>>
print(round(gain, 2))
```

```text
0.5
```

- behind: Quanto o eco fica para trás. ω é o giro por amostra nos radianos da lição 6, em que uma volta inteira vale 2π.
  Here: um oitavo de volta por amostra, quatro vezes, ou seja, meia volta.
- lr: A seta original, de comprimento 1, mais a parte esquerda-direita do eco.
  Here: 1 − 0,5 = 0,5.
- ud: A parte cima-baixo do eco. A seta original não tem nenhuma.
  Here: 0.
- gain: O comprimento da soma.
  Here: 0,5, o tom de 1.000 Hz com metade do tamanho.
:::

Agora vá subindo pelos tons. Cada 1.000 Hz a mais acrescenta 45° a cada passo da roda, e por isso acrescenta 180° ao atraso do eco. A cada 2.000 Hz, o eco completa mais uma volta, e o desenho começa de novo. Esse sobe e desce de um ganho você já conhece da lição 10, com o nome de *ripple*. Aqui ele é perfeitamente regular, subindo e descendo em passos iguais conforme você sobe pelos tons, e o desenho inteiro é uma **ondulação**. Esta tem os picos a 2.000 Hz um do outro, e esses 2.000 vieram do atraso.

::: guess
Faça o eco chegar com 8 amostras de atraso em vez de 4. Qual é a distância entre os picos agora?
- 4.000 Hz: Um atraso maior deixa o eco mais para trás em todos os tons. Então ele completa uma volta mais cedo ou mais tarde conforme o tom sobe?
- Continua 2.000 Hz: 2.000 Hz é um pico de novo, mas experimente 1.000 Hz. Quanto o eco fica para trás ali?
+ 1.000 Hz: Isso. Com o dobro do atraso, cada volta se completa com a metade dos hertz.
- 500 Hz: Em 500 Hz o ponto gira 22,5° por amostra, e oito passos desses dão meia volta. Ali é um vale.
---
Em 1.000 Hz, oito passos de 45° dão uma volta inteira. Ou seja, o eco volta a ficar em cima do original já na metade do caminho até 2.000 Hz.
:::

**Um eco com D amostras de atraso cria no ganho uma ondulação que se repete a cada 8.000 ÷ D Hz.** Então um atraso mais longo cria uma ondulação mais apertada, o contrário do que a palavra “longo” sugere. Com 40 amostras, os picos ficam a 200 Hz um do outro. Com 2.000 amostras, o seu eco antigo, ficam a 4 Hz, ou seja, mil picos espremidos abaixo de 4.000 Hz.

[[diagram:delay-vs-ripple]]

::: /guess

## A voz atrapalha

Numa ligação de verdade, o que você consegue olhar é o espectro dela, o tamanho de cada bin, e o espectro de uma voz não tem nada de plano. Digamos que a voz seja forte perto de 700 Hz, com tamanho 100, e fraca perto de 3.000 Hz, com tamanho 1. O eco multiplica cada tom pelo ganho dele, então multiplica o espectro da voz pela ondulação. Perto de 700 Hz, o espectro agora vai e volta entre 150 e 50. Perto de 3.000 Hz, vai e volta entre 1,5 e 0,5. É a mesma ondulação, cem vezes maior num lugar do que no outro, montada em cima de um formato que você não conhece.

Seria muito mais fácil se a ondulação fosse *somada* à voz. Existe uma ferramenta que faz exatamente isso, o logaritmo, que você já usou para contar decibéis. Ele responde “elevado a quanto?”, e os expoentes se somam quando os números se multiplicam: 100 × 1.000 é 10² × 10³, que dá 10⁵. Um número abaixo de 1 tem log negativo, porque só se chega nele com um expoente negativo. No geral:

\[ \log(a \times b) = \log a + \log b \]

Aqui, log é o logaritmo natural, o `math.log` do Python. Depois do log, o lugar forte vai de log 50 = 3,91 a log 150 = 5,01, uma variação de 1,10. O lugar fraco vai de log 0,5 = −0,69 a log 1,5 = 0,41, e a variação também é de 1,10, mesmo que um lugar seja cem vezes o outro.

[[diagram:log-spectrum]]

::: pencil
Aumente a força do eco para 0,8. O lugar fraco agora vai e volta entre 1,8 e 0,2. Qual é o tamanho dessa variação depois do log? E no lugar forte, sem calcular mais nenhum log?

:::: answer Confira
log 1,8 é 0,59 e log 0,2 é −1,61, então a variação é de 2,20. No lugar forte ela também é de 2,20, sem você precisar calcular os logs de lá. A variação entre dois logs só depende do maior ÷ o menor, e isso é 1,8 ÷ 0,2 = 9, faça a voz o que fizer. Quem decide é a força.
::::
:::

Tire o log do tamanho de cada bin, e você tem uma lista nova, o **espectro em log**. Nele, o formato da voz e a ondulação do eco estão simplesmente somados, e a ondulação tem o mesmo tamanho em todo lugar. (Numa gravação de verdade isso é quase verdade, e não exatamente, porque um bloco sempre separa algumas palavras das cópias delas.) Se desse para pescar a ondulação nessa soma, você leria o atraso nela: 8.000 ÷ a distância entre os picos.

## O espectro de um espectro

Esqueça a voz por um momento e volte ao eco miudinho, de 4 amostras. Anote o log do ganho dele em 0, 500, 1.000 e 1.500 Hz, e vão sair 0,41, 0,11, −0,69 e 0,11. Continue subindo, e os mesmos quatro números voltam sem parar. Se você pegar 16 tons, a 500 Hz um do outro (de 0 a 7.500 Hz, uma volta quase completa na roda), vai ter esse grupo de quatro exatamente quatro vezes.

Então agora você tem uma lista de números que se repete, e quer saber quantas vezes. É para isso que servem os tons de teste da lição 12. Um tom de teste que dá 4 voltas em 16 amostras faz 1, 0, −1, 0 e começa outra vez, então multiplique um grupo de quatro por ele:

```text
lista de logs    0,41  0,11  −0,69  0,11
tom de teste      1     0     −1     0
produtos         0,41   0     0,69   0
```

Os produtos somam 1,10, e os quatro grupos juntos dão cerca de 4,4. Já os tons de teste com 1, 2, 3, 5, 6 ou 7 voltas tiram exatamente zero dessa lista. Quer dizer que a lista completa 4 voltas, e 4 é o atraso.

::: pencil
Esta é a lista de outro eco, nos mesmos 16 tons: 0,41, 0,34, 0,11, −0,31, −0,69, −0,31, 0,11, 0,34, e depois os mesmos oito de novo. Qual é o atraso deste?

:::: answer Confira
O desenho leva oito posições, então ele passa duas vezes em 16. Quem responde é o tom de teste com 2 voltas, e o eco tem 2 amostras de atraso.
::::
:::

Por que o número de voltas tem que ser o atraso? Suba pelos tons de 0 até 8.000 Hz, que é uma volta completa na roda. Com uma amostra de atraso, o eco fica para trás o mesmo tanto que o tom gira por amostra, e em 2.000 Hz isso dá 90°:

```text
tom (Hz)     0 2000 4000 6000 8000
atraso 1    0°  90° 180° 270° 360°
atraso 2    0° 180° 360° 540° 720°
atraso 4    0° 360° 720° 1080° 1440°
```

Com 1 amostra de atraso, o eco vai ficando para trás até completar uma volta inteira na subida: em cima, depois do lado oposto, depois em cima de novo, e isso é uma ondulação. Com 2 amostras, ele fica o dobro para trás em cada tom, então são duas voltas e duas ondulações. Com 4 amostras, quatro.

[[diagram:lapping-echo]]

**Um eco com D amostras de atraso põe D ondulações na lista, e quem responde é o tom de teste com D voltas.** O número de voltas dele *é* o atraso, contado em amostras.

Esse é o método, e ele tem nome. O **cepstro** (*cepstrum*) é o que sai quando você calcula a DFT do espectro em log e divide pelo número de posições, N. Ele mostra quantas vezes o espectro em log se repete, então um eco com D amostras de atraso põe um pico na posição D. (Nem todo pico é um eco, como você vai ver.) Aqui está uma posição dele em código. A lista é igual lida de trás para a frente, então as partes cima-baixo das setas se cancelam, e a soma esquerda-direita é tudo de que você precisa. G é o ganho no tom número k.

::: formula
\[ \part{c}{c[q]} = \part{avg}{\frac{1}{N}} \part{sum}{\sum_{k=0}^{N-1}} \part{log}{\log G_k}\, \part{test}{\cos(2\pi q k / N)} \]

```python
import math

N, D, q = 16, 4, 4
total = 0
<<sum|for k in range(N):>>
    w = 2 * math.pi * k / N
    lr = 1 + 0.5 * math.cos(w * D)
    ud = 0.5 * math.sin(w * D)
    g = math.hypot(lr, ud)
    test = <<test|math.cos(w * q)>>
    <<sum|total += <<log|math.log(g)>> * test>>
<<c|print(round(<<avg|total / N>>, 2))>>
```

```text
0.27
```

- log: O log do ganho no tom número k. `lr`, `ud` e `g` calculam esse ganho, do mesmo jeito que você fez na roda.
  Here: 0,41 no tom 0.
- test: O tom de teste que dá q voltas em N posições.
  Here: com q = 4, ele faz 1, 0, −1, 0.
- sum: Multiplique posição por posição e some.
  Here: 4,39.
- avg: Divida por N, para a resposta não crescer junto com a lista.
  Here: 4,39 ÷ 16.
- c: Uma posição do cepstro, a posição q.
  Here: 0,27 na posição 4.
:::

::: fold Os 16 tons todos, e o cepstro inteiro
Os 16 tons dão uma volta no círculo unitário da lição 6, então são os 16 bins de uma DFT de 16 pontos. Os que estão acima de 4.000 Hz ficam na metade de baixo, e são os espelhos dos de cima.

[[diagram:tone-circle]]

Aqui estão todas as posições. A posição 12 é o espelho da posição 4 (16 − 4), então só a primeira metade traz novidade. A posição 8 é pequena e negativa, e a próxima seção explica por quê.

[[diagram:list-dft]]
:::

Agora mexa nos três retratos de um mesmo eco ao mesmo tempo: o ganho, o log do ganho e o cepstro. O laboratório começa com o seu eco miudinho e pede que você crie uma ondulação específica.

[[lab]]

## De onde vêm os piquinhos?

No laboratório apareceu uma porção de piquinhos, no dobro do atraso, no triplo e mais adiante. Se o eco é um só, o que são eles?

Olhe de novo o log do ganho. Ele sobe até 0,41 e desce até −0,69. O log achata os números grandes e estica os pequenos, por isso os vales são mais fundos do que os picos são altos, e a ondulação não é um cosseno puro. Para descrever uma ondulação torta assim, você precisa do cosseno principal mais alguns mais rápidos, e cada um dos mais rápidos vira um piquinho mais adiante.

[[diagram:lopsided-log]]

Eles não são outros ecos. Vão encolhendo, trocando de positivo para negativo, e todos pertencem ao pico grande. Ainda por cima são úteis: se você acha que encontrou um eco forte em 1.200, procure um vale em 2.400. (Quando o eco é fraco, o vale é pequeno demais para aparecer no meio da voz.)

::: fold Por que o pico vale mais ou menos α ÷ 2: a prova em cinco passos
Este é o raciocínio do capítulo 12 do livro que este curso segue, Oppenheim e Schafer, *Discrete-Time Signal Processing* (1989). **O que vamos mostrar.** Para um eco de força α, com 0 < α < 1, e um atraso D de pelo menos 1 amostra, o cepstro do eco sozinho, calculado em N tons espalhados por igual no círculo, com N muito maior que D, é quase exatamente α/2 em D, −α²/4 em 2D, α³/6 em 3D e assim por diante, com os espelhos deles, e 0 em todas as outras posições, fora a posição 0.

Três lembretes da lição 6. O giro por amostra em radianos é \(\omega = 2\pi \times \text{tom} / 8000\). A letra \(j\) é um quarto de volta no sentido anti-horário, então \(j \times j = -1\). E \(e^{j\theta}\) é o ponto no ângulo θ do círculo unitário.

*Prova.*

::: steps
A linha ouve \(y[n] = x[n] + \alpha\, x[n - D]\), então cada tom é multiplicado por \(H = 1 + \alpha e^{-j\omega D}\), e \(|Y| = |X|\,|H|\).
Why: atrasar um tom em D amostras gira o tom ωD para trás, o que é o mesmo que multiplicar por \(e^{-j\omega D}\).

Então \(\log|Y| = \log|X| + \log|H|\).
Why: o log transforma um produto numa soma.

Para \(|u| < 1\), \(\log(1 + u) = u - \tfrac{u^2}{2} + \tfrac{u^3}{3} - \cdots\), e a parte real do log de uma seta é o log do comprimento dela.
Why: a série está provada na próxima caixa que abre. Quanto ao comprimento, escreva a seta como \(r e^{j\theta}\), e o log dela é \(\log r + j\theta\).

Coloque \(u = \alpha e^{-j\omega D}\) e fique com as partes reais:
\[ \log|H| = \alpha \cos(\omega D) - \tfrac{\alpha^2}{2}\cos(2\omega D) + \tfrac{\alpha^3}{3}\cos(3\omega D) - \cdots \]
Why: u tem comprimento α, menor que 1, e a parte esquerda-direita de \(u^k\) é \(\alpha^k \cos(k\omega D)\).

O cosseno que dá kD voltas no círculo combina com os tons de teste das posições kD e N − kD, e cada um fica com metade do tamanho dele. Isso dá \(c[D] = \tfrac{\alpha}{2}\), \(c[2D] = -\tfrac{\alpha^2}{4}\), \(c[3D] = \tfrac{\alpha^3}{6}\).
Why: é a regra da lição 12. Um cosseno é a soma de uma seta direta e uma seta espelhada, que giram em sentidos opostos, e todos os outros tons de teste tiram zero.
:::

\(\blacksquare\)

Com α = 0,5, os picos valem 0,25, −0,0625 e 0,021. Com apenas 16 tons, os picos e os espelhos deles caem uns em cima dos outros: o pico em 3D = 12 tem o espelho em 16 − 12 = 4, bem em cima do primeiro, e é por isso que você achou 0,27 em vez de 0,25. Uma lista de 64 dá 0,25, −0,0625 e 0,021 nas posições 4, 8 e 12.

A voz acrescenta o \(\log|X|\) dela, e por isso o cepstro dela entra por cima. Uma gravação de verdade também é dividida em blocos, o que encolhe o pico quando o atraso é longo. Então, numa ligação de verdade, o pico não vale exatamente α/2. O capítulo 12 do livro também mostra uma versão que guarda o ângulo θ, o cepstro complexo, com a qual dá para fazer o caminho de volta. Para achar um atraso, bastam os comprimentos. O livro usa a DFT inversa onde a gente usou a DFT, mas um espectro em log feito de tamanhos é o espelho dele mesmo, e para uma lista assim as duas dão os mesmos números.
:::

::: fold De onde vem a série de log(1 + u)
Esta parte pede um pouco de cálculo. A gente só usou a parte real, \(\log|1 + \alpha e^{j\theta}|\), então é ela que vamos provar, para \(0 \le \alpha < 1\).

*Prova.*

::: steps
\(|1 + \alpha e^{j\theta}|^2 = 1 + 2\alpha\cos\theta + \alpha^2\).
Why: Pitágoras nas duas partes da seta.

A derivada da metade do log disso em relação a α é \((\cos\theta + \alpha) / (1 + 2\alpha\cos\theta + \alpha^2)\), que é a parte real de \(e^{j\theta} / (1 + \alpha e^{j\theta})\).
Why: multiplique o numerador e o denominador dessa fração por \(1 + \alpha e^{-j\theta}\).

\(1 / (1 + \alpha e^{j\theta}) = 1 - \alpha e^{j\theta} + \alpha^2 e^{2j\theta} - \cdots\)
Why: é a série geométrica, e ela converge porque α é menor que 1.

Então a derivada é \(\cos\theta - \alpha\cos 2\theta + \alpha^2 \cos 3\theta - \cdots\)
Why: multiplique por \(e^{j\theta}\) e fique com as partes reais.

Integre a partir de 0, onde o log vale 0: \(\alpha\cos\theta - \tfrac{\alpha^2}{2}\cos 2\theta + \tfrac{\alpha^3}{3}\cos 3\theta - \cdots\)
Why: para α abaixo de 1, a série pode ser integrada termo a termo.
:::

\(\blacksquare\)
:::

## A ligação da rede parceira

Agora vamos à ligação do chamado. Digamos que o caminho dela atrase o eco em 0,15 s, o que dá 0,15 × 8.000 = 1.200 amostras, com força 0,5. Você ainda não sabe disso, é claro. A ondulação se repete a cada 8.000 ÷ 1.200 ≈ 6,67 Hz, tão apertada que o espectro inteiro só parece meio felpudo.

Ela é tão apertada que você pode nem enxergá-la. Você pega um bloco de N amostras e calcula a DFT, e os bins são amostras da ondulação. Na lição 4 você viu o que a amostragem exige: mais de duas amostras em cada ciclo. Os bins ficam a 8.000 ÷ N Hz um do outro, então cada ondulação tem N ÷ D bins, e **o bloco precisa ter mais que o dobro de amostras do atraso: N > 2D.** Para esse eco, são mais de 2.400.

::: guess
Agora ignore a regra e use 2.048 amostras, sem voz nenhuma, só o eco. Onde a busca encontra o pico mais alto?
- Em 1.200: O eco continua com 1.200 amostras de atraso. Mas será que há bins suficientes para enxergar a ondulação dele?
- Em lugar nenhum: Uma ondulação amostrada poucas vezes não desaparece. Lembre do assobio da lição 4.
+ No lugar errado: Isso, igual a um alias.
---
O pico aparece em 848, que é 2.048 − 1.200, o espelho da resposta certa. Com 1.024 amostras, ele cai em 176 (1.200 − 1.024), porque deu a volta.
:::

[[diagram:bins-vs-ripple]]

::: /guess

A posição no cepstro tem um nome próprio, porque ela não é uma frequência. Uma **quefrência** é uma posição no cepstro, contada em amostras ou em segundos. Um pico na quefrência de 1.200 amostras quer dizer que alguma coisa na ligação volta 1.200 amostras, ou 0,15 s, depois. Os dois nomes esquisitos são uma piada antiga. Em 1963, Bogert, Healy e Tukey usaram esse truque para achar ecos em registros sísmicos e, como estavam tratando um espectro como se fosse um sinal, embaralharam as palavras em inglês: o “spec” de *spectrum* virou ao contrário e deu *cepstrum*, e *frequency* virou *quefrency*.

## A voz também tem picos

Com uma voz na linha, N > 2D é só o mínimo, então pegue blocos de 8.192 amostras, cerca de um segundo, com a janela de Hann da lição 14. O comprimento do bloco nem é o pior problema. A voz vibra numa certa altura, e essa vibração é um som que se repete. Tudo o que se repete no tempo ondula o espectro, por isso a altura da voz ganha um pico próprio: uma voz em 125 Hz se repete a cada 64 amostras e faz picos no cepstro nas posições 64, 128, 192 e assim por diante. Num bloco só, um desses picos pode ficar mais alto do que um eco fraco ou muito atrasado.

O que separa uma coisa da outra é o resto da ligação. O equipamento da rede parceira não muda enquanto duas pessoas conversam, mas a altura de quem está falando sobe e desce o tempo todo.

::: guess
Você divide a ligação em 8 blocos, calcula o espectro em log de cada um e tira a média. O que acontece com os picos do cepstro?
- Tudo encolhe junto: A média só encolhe o que muda de um bloco para outro. Será que tudo muda?
+ O pico do eco fica, e os picos da voz somem: Isso. Só um deles está no mesmo lugar todas as vezes.
- Tudo cresce: É uma média, e não uma soma, então nada pode ficar mais alto do que já era em algum bloco.
---
O pico do eco fica em 1.200 em todos os blocos, então a média dele continua alta como sempre. Já os picos que vêm da altura da voz caem num lugar diferente a cada bloco, então cada um é dividido entre os blocos e afunda.
:::

[[diagram:real-cepstrum]]

::: /guess

Com isso, a receita está completa. Em vez de calcular um cepstro por bloco e tirar a média deles, dá para tirar a média dos espectros em log e fazer a segunda transformada uma vez só, porque o resultado é o mesmo:

1. Divida a ligação em blocos de 8.192 amostras, cada um começando no meio do anterior, e aplique a janela.
2. Calcule a DFT de cada bloco (com a FFT, claro) e o log do tamanho de cada bin.
3. Tire a média dessas listas, calcule a FFT da média e divida por 8.192.
4. Procure o pico mais alto entre a quefrência 100 e a metade do bloco, 4.096.

Por que começar em 100? Abaixo disso fica o formato geral do espectro da voz, com alguns morros e vales, que é uma ondulação muito lenta. E por que parar na metade? Porque a outra metade é o espelho.

[[diagram:cepstrum]]

O método tem limites. Na voz inventada do arquivo desta lição, com 8 blocos, ele acha todos os atrasos que testamos, de 200 a 3.000 amostras, com forças de 0,2 a 0,8. Ele para de funcionar quando um eco muito fraco (0,1 ou menos) também chega muito atrasado. Se o atraso for maior que meio bloco (4.096 amostras) ou menor que 100, onde a busca começa, o método erra sem avisar e aponta um atraso errado, como 3.692 para um eco em 4.500. Além disso, ele precisa que a altura da voz fique mudando, porque numa voz que segura uma nota só os picos não saem do lugar e sobrevivem à média.

## Conserte a linha

Agora você já sabe ler o atraso. Para tirar o eco, você subtrai uma cópia atrasada, como antes. Mas uma cópia de quê? Da outra vez você tinha a voz limpa na mão. Agora a única gravação que você tem é a que vem com o eco dentro.

Tente o caminho óbvio com um único estalo passando pelo eco miudinho, que chega como 1 na amostra 0 e 0,5 na amostra 4. Subtraia metade do que você **ouviu** 4 amostras antes. Na amostra 4, isso dá 0,5 − 0,5 = 0, como devia. Na amostra 8 não chegou nada, mas 4 amostras antes você ouviu 0,5, então sai 0 − 0,25. Você tirou o eco e criou um novo, com o dobro do atraso.

::: guess
Agora subtraia metade do que você já **limpou** 4 amostras antes: `clean[n] = heard[n] − 0,5 × clean[n − 4]`. O que sai na amostra 8?
- −0,25 de novo: Isso era com o que você ouviu. Quanto ficou o resultado limpo na amostra 4?
+ Nada: Isso, e não sai mais nada dali em diante.
- 0,25: Não chegou nada na amostra 8, e o que você subtrai ali é metade de clean[4]. Quanto vale isso?
---
A amostra 0 sai como 1. Na amostra 4, fica 0,5 − 0,5 × 1 = 0. Na amostra 8, fica 0 − 0,5 × 0 = 0, e assim para sempre.

[[diagram:canceller]]
:::

Então a única voz limpa que existe para subtrair é a que sai do seu próprio cancelador. O cancelador olha para a própria saída, e isso é a realimentação da lição 6. No código abaixo, `clean` é a voz já limpa, e `strength` é a força:

```text
clean[n] = heard[n] − strength × clean[n − D]
```

Com o D certo e a força certa, rodando desde o começo da ligação, ele devolve exatamente a voz que entrou no eco.

::: fold Por que isso é exato, e por que não estoura
Escreva a regra como \(\text{Clean}(z)\,(1 + \alpha z^{-D}) = \text{Heard}(z)\), como na lição 6. O cancelador multiplica por \(1 / (1 + \alpha z^{-D})\), e o eco tinha multiplicado por \(1 + \alpha z^{-D}\), então os dois juntos dão 1.

Os polos dele ficam no raio \(\alpha^{1/D}\), menor que 1 para qualquer α abaixo de 1, então ele é estável. Para α = 0,5 e D = 1.200, o raio é de mais ou menos 0,9994. Já o cancelador que subtrai o que ouviu multiplica por \((1 - \alpha z^{-D})\), e \((1 - \alpha z^{-D})(1 + \alpha z^{-D}) = 1 - \alpha^2 z^{-2D}\). Aí está a sua sobra, com força α², em 2D.
:::

::: /guess

Para a força, o cepstro dá um primeiro palpite. O pico vale, no melhor caso, mais ou menos metade de α, então dobre o valor dele. Esse palpite costuma ficar abaixo do certo, e mais ainda quanto mais longo o atraso. Cada bloco só enxerga o eco dos sons que aparecem nele duas vezes: o original e, D amostras depois, a cópia. Quanto mais longo o atraso, menos pares assim cabem num bloco, e a janela ainda enfraquece o som do par que cair perto de uma ponta. Para um eco de 0,5 em blocos de 8.192, o 0,25 que você esperava fica em cerca de 0,20 com 1.200 amostras e 0,12 com 2.400. Então vá aumentando a força a partir do seu palpite, de olho no pico.

A ligação de hoje está no laboratório, uma gravação mais comprida, com um atraso e uma força que ninguém contou para você.

[[lab-act2]]

::: broccoli
O pico não some? Confira se o seu atraso está exatamente em cima dele, usando a vista de perto e os botões −1 e +1, porque basta errar por uma amostra para o pico continuar lá. No seu próprio código, um bin de tamanho 0 também faz o `log` falhar, então dê a todo tamanho um piso bem pequeno.
:::

## Resumindo

::: recap
- Um eco com D amostras de atraso cria no ganho uma **ondulação**, que se repete a cada 8.000 ÷ D Hz. Quanto mais longo o atraso, mais apertada a ondulação.
- O **espectro em log** transforma voz vezes ondulação em voz mais ondulação.
- O **cepstro**, uma DFT do espectro em log, põe um pico na **quefrência** D. Ele vale mais ou menos metade da força quando D é bem menor que o bloco, e menos que isso quando não é.
- A média entre os blocos conserva o eco, que fica parado, e apaga os picos que vêm da altura da voz, porque eles mudam de lugar a cada bloco.
- Cancele com uma cópia deslocada da sua própria saída, nunca do que você ouviu.
:::

## Antes de seguir, dê um palpite

::: fold Uma ligação tem dois ecos ao mesmo tempo, com 300 e 700 amostras de atraso. O que o cepstro dela mostra?
Um pico em cada atraso, com mais ou menos metade da força daquele eco, então dá para ler os dois. Também aparecem piquinhos que não são ecos, em múltiplos e somas, como 600 e 1.000.
:::

::: fold Alguém fica cantarolando uma nota comprida pela rede parceira. Você ainda consegue achar o eco?
Não dá para confiar. A nota também se repete, a altura dela não muda, então os picos dela sobrevivem à média e podem ficar mais altos que o do eco. Espere aparecer um pouco de conversa comum.
:::

## Achou o bug?

Alguém que trabalha com você escreveu a busca pelo pico. O cepstro de mentirinha do teste tem um valor grande perto do começo, que vem da voz, e um eco na posição 1.200.

```python
c = [0.0] * 8192
c[3] = 0.9
c[1200] = 0.2

tail = c[100:4096]
print(tail.index(max(tail)))
```

::: fold Mostra aí
O programa imprime 1100. A lista `tail` começa na posição 100, então todo índice dentro dela fica 100 abaixo do certo. O certo é `100 + tail.index(max(tail))`. Um cancelador ajustado em 1.100 nem encosta no eco, e ainda acrescenta um eco por conta própria.
:::

## Agora é com você

1. Um caminho pode atrasar o eco em até 3.000 amostras. Qual é o menor bloco com tamanho de potência de dois que cumpre a regra? Você usaria esse bloco?
2. Rode o arquivo inicial, que está no alto desta página. Ele chuta o atraso antigo, o cancelador dele está desligado e, além disso, ele subtrai a coisa errada. Conserte os três problemas até o programa imprimir `done!`, que quer dizer “pronto”.

::: fold Confira as respostas
**A primeira.** Você precisa de mais de 6.000, então 8.192 cumpre a regra. Funciona, mas com pouca sobra: em 3.000 o pico já perdeu mais da metade do tamanho. Com 16.384 sobra espaço.

**O arquivo.** A função `find_delay` devolve a posição do maior valor de 100 até N ÷ 2 (a outra metade é o espelho), a `cancel` subtrai `clean[n - delay]`, e a `STRENGTH` começa perto do dobro do pico e vai subindo até aparecer `done!`. O arquivo final, ao lado dele, acha a força sozinho.
:::

::: fold Construa: o seu próprio cancelador
Escreva `cancel(heard, D, s)`, que devolve a lista limpa. Ela parte do silêncio, então antes da amostra D não há nada para subtrair.

```python
def cancel(heard, D, s):
    ...

heard = [1, 0, 0, 0.5, 0, 0, 0]
assert cancel(heard, 3, 0.5) == [
    1, 0, 0, 0, 0, 0, 0]
heard = [4, 4, 1, 2, 4, 6]
out = cancel(heard, 2, 0.25)
assert out == [4, 4, 0, 1, 4, 5.75]
```
:::

::: fold Um jeito de escrever
```python
def cancel(heard, D, s):
    clean = list(heard)
    for n in range(D, len(clean)):
        clean[n] -= s * clean[n - D]
    return clean

print(cancel([1, 0, 0, 0.5, 0], 3, 0.5))
```
:::

## A linha que você construiu

Esse era o último chamado. Antes de desligar, lembre do dia em que a voz de quem fala alto começou a sair com zumbido, quando tudo o que você sabia sobre a própria linha era que uma lista de números entrava por uma ponta.

Agora você consegue mandar um estalo por um sistema e saber o que ele vai fazer com qualquer voz. Também enxerga por que um tom sai maior ou atrasado, ou volta com outra altura porque ninguém filtrou antes da amostragem. Você sabe mudar a taxa de amostragem de uma ligação sem deixar cópias para trás, colocar um zero em cima de um apito, copiar o som de uma central antiga num filtro digital, projetar um filtro e acompanhar o que o arredondamento faz com ele. Sabe dizer que tecla alguém apertou, fazer um chip pequeno dar conta do serviço, explicar por que uma gravação curta espalha um tom pelos vizinhos e subir a altura de uma voz sem deixar um fantasma. Para completar, hoje você descobriu um atraso só com a gravação na mão.

Se quiser continuar, o livro que este curso segue é o *Discrete-Time Signal Processing*, de Oppenheim e Schafer. Na edição de 1989, a que o curso usa, o capítulo 12 leva o truque de hoje até o cepstro complexo, que consegue separar dois sinais, além de medir o atraso entre eles. (Na terceira edição é o capítulo 13.) Aqui vão também três lugares gratuitos, todos em inglês:

- *The Scientist and Engineer’s Guide to DSP*, de Steven W. Smith. [O fim do capítulo sobre áudio](https://www.dspguide.com/ch22/7.htm) usa um logaritmo para transformar sinais multiplicados em sinais somados, faz o mesmo com ecos e conta por que as gravações de verdade complicam a história.
- [Think DSP](https://greenteapress.com/wp/think-dsp/), de Allen Downey, se você gosta de aprender rodando Python em sons de verdade.
- O [6.341](https://ocw.mit.edu/courses/6-341-discrete-time-signal-processing-fall-2005/) do MIT OpenCourseWare, o curso do próprio Alan Oppenheim, com listas de exercícios e soluções. As notas de aula não chegam ao cepstro, mas são um ótimo treino de quase tudo o que vem antes.

Na próxima vez que uma linha de verdade zumbir, ficar soando ou fizer eco, dê uma olhada nos números dela. Você vai saber o que perguntar a eles.
