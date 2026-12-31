# Fantasmas na linha de banda larga

## A segunda voz na linha

Na segunda-feira, você abriu uma ponte para outra linha telefônica. Do seu lado são 8.000 amostras por segundo. O outro lado é uma linha de [banda larga](https://en.wikipedia.org/wiki/Wideband_audio), e os telefones de lá tiram 16.000 amostras por segundo, por isso têm espaço para qualquer tom abaixo de 8.000 Hz. A sua ponte fica no meio e passa as ligações de um lado para o outro.

Na terça-feira, uma pessoa do lado de banda larga ligou para reclamar. Ela estava conversando com a mãe, que usa a sua linha, e tinha uma segunda voz atrás da voz da mãe. Como é meio difícil de acreditar, vocês três entram numa ligação e você pede para a mãe cantar uma escala. Ela começa no grave e vai subindo. A tal voz está lá mesmo, fina e distante: um fantasma que canta junto com ela, só que *descendo*.

Quando você pede para ela segurar uma nota, o fantasma também segura uma. Então não é outra pessoa na linha, porque aquela voz reage a tudo o que a mãe faz.

O que a sua ponte faz com uma voz no meio do caminho? Na verdade, pouca coisa. O lado de banda larga quer dois números para cada um que você tem, então você deixou passar cada amostra e colocou um zero depois dela:

```
entrada:  a     b     c     d
saída:    a  0  b  0  c  0  d  0
```

O programa é só isso, e tem até nome. **Aumentar a taxa** (*upsampling*) por 2 é colocar um zero entre cada duas amostras, e assim 8.000 amostras por segundo viram 16.000. A gente vai numerar as suas amostras com n, como sempre, e as da banda larga com m, de modo que a sua amostra n vai parar em m = 2n.

[[diagram:upsample]]

As suas amostras chegam intactas, cada uma no momento certo, e entre elas só tem zeros.

::: guess
Um colega faz um “hummm” contínuo de 1.000 Hz na sua linha. Que tons chegam ao telefone de banda larga?
- Só o de 1.000 Hz, um pouco mais fraco: Você acertou a parte do mais fraco, mas desse jeito a mãe estaria cantando sozinha.
- 1.000 Hz e 2.000 Hz: Tem um fantasma, sim. Só que esse subiria quando o tom do colega subisse, e o fantasma vai para o outro lado.
+ 1.000 Hz e 7.000 Hz: Isso, e é essa a parte estranha, porque a sua linha nem consegue guardar 7.000 Hz.
---
Você liga um medidor de frequência no lado de banda larga, que mostra o tamanho de cada tom. O tom do colega está lá, só que com metade do tamanho. O fantasma também está, exatamente do mesmo tamanho, em 7.000 Hz. Quando você pede para o colega descer até 500 Hz, o fantasma *sobe* para 7.500.
:::

[[diagram:meter]]

Então o fantasma existe mesmo. Ele soa fino e distante, mas o medidor diz que ele é tão grande quanto o que sobrou da voz da mãe. Toda voz que atravessa a sua ponte ganha um.

::: /guess

## Zero também é um número

Os zeros parecem bem inofensivos, mas o telefone da outra ponta enxerga a coisa de outro jeito.

::: talk
**O zero:** Eu só estou guardando lugar. Não falei nada.

**O telefone de banda larga:** Você disse zero.

**O zero:** No sentido de “eu não estava lá, não sei”.

**O telefone de banda larga:** Eu não tenho um número para isso. Para mim, zero quer dizer que o som estava exatamente no meio naquele instante.

**O zero:** E se a voz estivesse lá em cima, em 0,9?

**O telefone de banda larga:** Então você me contou que ela mergulhou de 0,9 até o meio e voltou, milhares de vezes por segundo. Foi isso que eu toquei.
:::

O telefone tem a sua razão. Mas espere um pouco, porque a lição 1 prometeu que um sistema linear e invariante no tempo, quando a saída estabiliza, nunca cria um tom novo, e esta caixinha criou um. Qual das duas promessas ela quebrou?

Pense no verdadeiro tom de banda larga, aquele que um telefone de 16.000 amostras por segundo teria gravado do seu colega. O que a sua ponte manda é esse tom com uma amostra sim, outra não, trocada por 0. Apagar amostras é linear, porque se você dobra o tom, o resultado dobra, e se soma dois tons, os resultados se somam. Isso vale para toda entrada, sem exceção.

Agora atrase o tom em uma amostra de banda larga. Os lugares apagados não andam junto, e os zeros passam a cair justamente nas amostras que antes escapavam. O resultado, portanto, não é a saída antiga uma amostra depois. A caixinha **não é invariante no tempo**, e a promessa sobre tons novos nunca foi feita para ela.

(Mas e a ponte inteira, com a sua lista entrando e a do outro lado saindo? Se você mandar a sua lista com uma amostra de atraso, a lista deles sai com *duas* posições de atraso. No relógio é o mesmo instante, mas a promessa da lição 1 conta posições numa lista, e exige exatamente uma. Portanto, pela lição 1, a ponte inteira também não é invariante no tempo.)

Com isso a gente sabe que um tom novo pode aparecer, mas ainda não sabe qual. Para descobrir, vamos precisar da roda.

## O mesmo tom, metade do giro

Você já conhece a ideia das lições 3 e 4: um tom é um ponto girando no sentido anti-horário, e cada amostra é a posição do ponto da esquerda para a direita, o cos do ângulo dele. Na sua linha, o ponto gira 360° × tom ÷ 8.000 por amostra.

Esse 8.000 na conta é a taxa de amostragem. Se você olhar o dobro de vezes por segundo, o ponto só vai andar metade do caminho entre uma olhada e outra. Por isso, na linha de banda larga, um tom gira 360° × tom ÷ 16.000 por amostra.

| tom (Hz) | a 8.000/s | a 16.000/s |
|---|---|---|
| 1.000 | 45° | 22,5° |
| 4.000 | 180°, meia volta | 90° |
| 7.000 | 315° | 157,5° |
| 8.000 | 360° | 180°, meia volta |

Veja a fileira dos 7.000 Hz. Na sua linha, o ponto dá quase a volta inteira e acaba onde estaria se tivesse andado 45° para trás, por isso se passa por 1.000 Hz: é o alias da lição 4. Na linha de banda larga, ele anda menos de meia volta, então ali é um tom perfeitamente honesto, com identidade própria. O limite subiu para 8.000 Hz.

[[diagram:wheel-two-speeds]]

Guarde mais uma coisa: na linha de banda larga, o tom de 1.000 Hz gira 22,5° e o de 7.000 Hz gira 157,5°. Experimente somar os dois.

## Confira o medidor na mão

Com o tom de 1.000 Hz passando pela ponte, o medidor mostra dois tons, metade do original em 1.000 Hz e um fantasma do mesmo tamanho em 7.000 Hz. Só que foi você quem *montou* o que a ponte manda: as suas amostras, com zeros no meio. As duas descrições podem ser verdade ao mesmo tempo? São poucos números, então vamos refazer as contas do medidor na mão.

::: guess
Pegue metade de um tom de 1.000 Hz e metade de um tom de 7.000 Hz, os dois a 16.000 amostras por segundo e começando no ponto mais à direita. Quanto dá a soma em m = 1?
- 0,92: Esse é o verdadeiro tom de 1.000 Hz em m = 1, o que um telefone de banda larga teria gravado. Calcule o ângulo de cada metade depois de um passo.
- 0,46: Essa é só a metade de 1.000 Hz, 0,5 × cos 22,5°. A outra metade girou 157,5° e foi parar bem do lado esquerdo.
+ 0: Exatamente o zero que a sua ponte colocou ali.
---
Em m = 1, as metades são 0,5 × cos 22,5° = 0,46 e 0,5 × cos 157,5° = −0,46, e uma cancela a outra. Vamos seguir mais uns passos:

| m | metade de 1.000 | metade de 7.000 | soma |
|---|---|---|---|
| 0 | 0,50 | 0,50 | 1,00 |
| 1 | 0,46 | −0,46 | 0 |
| 2 | 0,35 | 0,35 | 0,71 |
| 3 | 0,19 | −0,19 | 0 |
| 4 | 0,00 | 0,00 | 0 |

(A fileira 2 é 0,354 duas vezes, o que dá 0,707 antes de arredondar.) Agora leia a coluna da soma: 1; 0; 0,71; 0; 0. São as amostras do seu colega (1; 0,71; 0), com um zero depois de cada uma. O medidor estava certo.
:::

Bastaram cinco pares de números para resolver o mistério. **Um tom abaixo do seu limite, com um zero depois de cada amostra, *é* a soma de dois tons, cada um com metade do tamanho.** Os zeros nunca foram silêncio, e sim os lugares onde as duas metades se anulam.

[[diagram:stems]]

Isso também explica por que o tom do colega apareceu pequeno no medidor: metade do que você mandou continua em 1.000 Hz, e a outra metade se mudou.

Mas por que as metades concordam em todo m par e brigam em todo m ímpar? Cada passo do ponto de 7.000 Hz tem 157,5°, o que é o mesmo que dar meia volta (180°) e depois recuar 22,5°. Depois de m passos, o ponto deu m meias voltas e girou 22,5° × m no sentido contrário.

Quando m é par, as meias voltas se juntam em voltas inteiras e somem. O ponto fica em −22,5° × m, na posição espelhada do ponto de 1.000 Hz em relação ao eixo horizontal, que é o espelho da lição 4. Pontos espelhados assim dão a mesma leitura. (De um m par para o seguinte, ele andou 45° para trás enquanto o outro andou 45° para a frente.) Quando m é ímpar, sobra uma meia volta, que joga o ponto direto para o lado oposto da roda, e aí a leitura é exatamente a contrária.

[[diagram:two-dots]]

::: /guess

## Mexa no tom e vigie o fantasma

O tom do colega está num controle deslizante, de 0 Hz até o limite da sua linha. Você tem as duas rodas, as amostras com os zeros e o medidor de banda larga, e ainda pode ouvir.

O botão Tocar tem um probleminha só dele. O seu navegador toca o som bem mais rápido do que 8.000 amostras por segundo, e alguns navegadores, quando precisam esticar o som por conta própria, deixam os fantasmas passar, acima de 4.000 Hz. Então, antes que o seu alto-falante ouça qualquer coisa, esta página coloca os zeros e faz a filtragem ela mesma. Pois é: o seu navegador precisa do conserto desta lição.

Para liberar o controle deslizante, você precisa dar dois palpites, e tudo o que precisa saber para acertar está nas três últimas seções.

[[lab]]

## O espelho em 4.000 Hz

Então onde vai estar o fantasma, para um tom qualquer da sua linha? O argumento da roda não dependia do tom escolhido, que pode ser qualquer um de 0 a 4.000 Hz. Chame de φ o quanto o seu tom gira por amostra na linha de banda larga. (A lição 3 usou essa letra para a fase, mas hoje ela é o giro.) O fantasma gira 180° − φ, ou seja, meia volta menos o seu giro. Naquela linha, 180° quer dizer 8.000 Hz, portanto o fantasma fica sempre em **8.000 menos o seu tom**.

Agora o fantasma ganha o nome oficial. Uma **imagem** é uma cópia de um tom que o aumento da taxa cria na altura espelhada, 8.000 Hz menos o tom. O fantasma é a imagem da voz da mãe, e daqui em diante a gente vai usar as duas palavras. O seu tom e a imagem dele chegam, cada um, com metade do tamanho do seu tom.

Que espelho é esse? Imagine todos os tons dispostos numa faixa de 0 a 8.000 Hz, com um espelho em pé nos 4.000. Um tom e a imagem dele são reflexos um do outro, à mesma distância do vidro, cada um de um lado. Quando você anda na direção do espelho, o seu reflexo vem na sua direção. É esse o dueto da mãe.

[[diagram:mirror]]

Aumentar a taxa é uma operação linear. Por isso, uma voz, que é uma soma de tons, aparece do outro lado como todos esses tons mais todas as imagens deles. Uma voz ao telefone vai mais ou menos de [300 a 3.400 Hz](https://en.wikipedia.org/wiki/Voice_frequency), então as imagens ocupam de 4.600 a 7.700 Hz: é a voz inteira outra vez, de cabeça para baixo.

Um detalhe passa a importar quando um tom não começa no ponto mais à direita. **A imagem começa no ângulo espelhado:** se o seu tom começa 60° no sentido anti-horário a partir da direita, a imagem começa 60° no sentido horário. Os tamanhos não mudam, continua metade para cada um. Você já viu essa mesma inversão de cima para baixo na dobra da lição 4, e não é coincidência.

::: cauliflower
A demonstração disso, para qualquer tom e qualquer começo, está no quadro logo abaixo. São três passos com cossenos, e dá para consertar a ponte sem eles.
:::

::: fold Por que todo tom, começando de onde for, ganha exatamente uma imagem
**Teorema.** Tire amostras do tom \(A\cos(2\pi f t + \theta)\), com \(0 \le f \le 4{.}000\), 8.000 vezes por segundo, e aumente a taxa por 2. Chame o resultado de v. Então, para todo m,

\[ \begin{aligned} v[m] &= \tfrac{A}{2}\cos(\varphi m + \theta) \\ &\quad + \tfrac{A}{2}\cos\big((\pi - \varphi) m - \theta\big), \end{aligned} \]

Aqui \(\varphi = 2\pi f / 16{.}000\). Uma volta inteira vale \(2\pi\) em vez de 360°, então meia volta é \(\pi\). O primeiro termo é o seu tom, em f Hz. O segundo é um tom em 8.000 − f Hz, com ângulo inicial \(-\theta\).

*Prova.* O truque é escrever “fica, apaga, fica, apaga” como uma fórmula.

::: steps
Nos m pares, \(v[m] = A\cos(\varphi m + \theta)\), e nos m ímpares vale 0.
Why: a amostra n da sua linha foi tirada em \(t = n/8{.}000\). Ela fica em m = 2n, onde \(\varphi m\) é igual a \(2\pi f t\).

Uma fórmula só dá conta dos dois casos:
\[ v[m] = \tfrac12\big(1 + (-1)^m\big)\, A\cos(\varphi m + \theta). \]
Why: \((-1)^m\) vale 1, −1, 1, −1, então a parte da frente é um interruptor: 1, 0, 1, 0.

Multiplicar o tom por \((-1)^m\) transforma o tom na imagem:
\[ (-1)^m\cos(\varphi m + \theta) = \cos\big((\pi - \varphi)m - \theta\big). \]
Why: \((-1)^m\) troca o sinal nos m ímpares, o que é o mesmo que somar m meias voltas. Então o lado esquerdo é \(\cos(\pi m + \varphi m + \theta)\). Um cosseno não muda quando o ângulo dele troca de sinal, nem quando anda voltas inteiras \(2\pi m\). Basta trocar e depois somar \(2\pi m\).
:::

Abra o parêntese do segundo passo e use o terceiro em uma das metades. \(\blacksquare\)

Em f = 4.000, os dois termos giram um quarto de volta por amostra, ou seja, o tom é a própria imagem. Juntos eles dão \(A\cos\theta\cos(\tfrac{\pi}{2} m)\), um tom só, do tamanho da alternância que a sua linha guardou, e esse tamanho depende do começo, como a lição 4 mostrou.

Este é o terceiro passo na roda.

[[diagram:flip]]

Oppenheim e Schafer, em *Discrete-Time Signal Processing* (1989), tratam da mudança da taxa de amostragem no capítulo 3. Nas letras deles, as suas amostras são \(x[n]\), com os colchetes da lição 1, e a lista esticada é \(x_e[m]\), “e” de *expanded* (expandida): \(x[m/2]\) nos m pares e 0 nos ímpares. No sentido contrário, eles chamam a lista rala de \(x_d[n] = x[2n]\), “d” de *downsampled* (com a taxa reduzida).
:::

::: fold Por que zeros? Não dava para mandar cada amostra duas vezes?
Dava, e essa costuma ser a segunda ideia de todo mundo. Ela equivale a colocar os zeros e depois passar um filtro em que cada saída é a amostra atual mais a anterior, ou seja, a resposta ao impulso é 1, 1. A lição 3 acha o ganho dele com duas setas de comprimento 1, separadas por φ: \(2\cos(\varphi/2)\). Como os zeros já tinham cortado o tom ao meio, no fim sobra metade disso: \(\cos(\varphi/2)\).

Com isso, o tom de 1.000 Hz fica com 98%, mas a imagem em 7.000 Hz ainda passa com 20%. Em 3.000 Hz, são 83% para a voz e 56% para a imagem. Ajuda, mas não muito. Começar com zeros é melhor, porque deixa toda a decisão para um filtro só, que pode ser tão bom quanto o seu orçamento permitir.
:::

## Devolva uma metade e jogue a outra fora

O que você quer que aconteça com a lista cheia de zeros? É fácil dizer. Todo tom abaixo de 4.000 Hz perdeu metade, então precisa de um ganho de 2. Tudo o que está acima de 4.000 Hz é imagem, então o ganho ali é 0.

Na linguagem da lição 4, isso é um filtro com a frequência de corte em 4.000 Hz. Um filtro que deixa passar os tons graves e tira os agudos se chama **passa-baixas**. Este aqui roda depois dos zeros, sobre números a 16.000 por segundo, então é só código.

A tentativa mais simples é somar a cada amostra metade da anterior e metade da seguinte. As suas amostras passam intactas, porque os vizinhos delas são zeros, e cada zero vira a média dos dois vizinhos. Entre 1,00 e 0,71 isso dá 0,85, sendo que o tom verdadeiro estava em 0,92. Foi quase!

[[diagram:fill]]

Quão perto isso fica, para um tom qualquer? Escrito como convolução, esse filtro tem a resposta ao impulso 0,5; 1; 0,5. (Ele precisa da amostra que vem *depois* do buraco, por isso responde uma amostra atrasado.) A lição 3 ensinou você a achar o ganho de uma resposta ao impulso como essa, usando três setas.

::: guess
A seta do meio tem comprimento 1. As duas setas de 0,5 estão a um giro φ à frente e atrás dela, por isso as partes laterais se cancelam. Usando os giros da banda larga, qual é o ganho em 1.000 Hz e na imagem dele, em 7.000 Hz?
- 2 e 0: Essa é a lista de desejos, mas três pesos não conseguem atender. As setas laterais só apontam na mesma linha da seta do meio quando φ é 0° ou 180°.
- 1,5 e 0,5: Essa conta só tem uma seta lateral. São duas, e cada uma está inclinada em φ.
+ 1,92 e 0,08: Isso, com duas setas curtas e um cosseno.
---
Em 1.000 Hz, φ = 22,5° e cos φ = 0,92, então as setas somam 1 + 0,92 = 1,92. Em 7.000 Hz, cos 157,5° = −0,92, e a soma é 0,08.
:::

As mesmas três setas servem para qualquer tom: o ganho da média é **1 + cos φ**.

Lembre que os zeros já tinham cortado ao meio tanto o tom quanto o fantasma. Então o que sobra de um tom depois da viagem inteira é isto:

::: formula
\[ \text{sobra} = \part{half}{\tfrac12} \times \part{gain}{\big(\part{middle}{1} + \part{sides}{\cos \part{turn}{\varphi}}\big)} \]

```python
import math

def left(tone):
    turn = <<turn|2 * math.pi * tone / 16000>>
    gain = <<gain|<<middle|1>> + <<sides|math.cos(turn)>>>>
    return <<half|0.5>> * gain

print(round(left(1000), 2), round(left(7000), 2))
```

```text
0.96 0.04
```

- turn: O giro do tom por amostra, na linha de banda larga. (No código, uma volta inteira vale 2π em vez de 360°, porque é assim que o `math.cos` quer.)
  Here: 22,5° para o tom de 1.000 Hz e 157,5° para o fantasma em 7.000 Hz.
- middle: A seta do meio tem comprimento 1, para qualquer tom.
- sides: As duas setas laterais medem 0,5 cada uma. O que elas somam na direção da seta do meio é um cosseno só.
  Here: 0,92 para o tom e −0,92 para o fantasma.
- gain: As três juntas dão o ganho do filtro.
  Here: 1,92 e 0,08.
- half: Só que os zeros já tinham levado metade de cada um.
  Here: 0,96 e 0,04.
- all: O tom está quase de volta ao tamanho inteiro, e o fantasma quase sumiu.
:::

Bastou somar dois vizinhos e dividir por dois. Veja o que o mesmo filtro deixa de todos os outros tons:

[[diagram:average-gain]]

::: /guess

Portanto, a média é mesmo um filtro passa-baixas: o ganho fica perto de 2 nos tons graves e perto de 0 quando chega aos 8.000 Hz. Mas não coloque no ar ainda. Experimente 3.000 Hz, lá onde moram as consoantes nítidas da lição 3. Esse tom gira 67,5°, a voz fica com 69% e a imagem em 5.000 Hz fica com 31%, quase metade do tamanho do próprio tom.

O problema é a distância. Entre 1.000 Hz e a imagem dele há 6.000 Hz, e até um degrau bem suave consegue separar os dois. Entre 3.000 e 5.000 há só 2.000. O topo da voz, 3.400 Hz, está a meros 1.200 da imagem em 4.600. Para separar esses, o ganho precisa cair de uma vez em 4.000 Hz, como um degrau, mas o da média desce aos poucos.

Um filtro mais íngreme olha mais longe para cada lado. A equipe da ponte tem três na prateleira, com 7, 15 e 31 pesos, enquanto a média tem 3. Os pesos vêm da receita do degrau perfeito em 4.000 Hz, que não acaba nunca, e cada filtro fica só com os mais próximos do meio. (A receita fica para mais adiante.) Eles também têm uma propriedade bem jeitosa: assim como a média, deixam as suas amostras exatamente como estavam e só preenchem os buracos. Filtros desse tipo se chamam [filtros de meia banda](https://en.wikipedia.org/wiki/Half-band_filter) (*half-band*).

Vale a pena guardar mais uma coisa: os pesos de um filtro não sabem nada de hertz. Cada um desses tem o degrau num quarto de volta por amostra, sejam quais forem as amostras. Com 16.000 por segundo, isso dá 4.000 Hz. Com 8.000 por segundo, exatamente os mesmos pesos colocam o degrau em 2.000 Hz.

[[diagram:gain-curves]]

Olhe com atenção os filtros longos, porém. As curvas passam um pouco do ponto logo abaixo de 4.000 Hz e ficam ondulando logo acima. O filtro de 15 pesos deixa passar até 9,2% de uma imagem acima de 4.600 Hz. Dobrar para 31 só faz isso cair para 7,3%. Fique de olho nessa ondulação (*ripple*).

## O caminho de volta

A ponte funciona nos dois sentidos. Quando alguém da banda larga fala com a mãe, 16.000 amostras por segundo precisam virar 8.000, e o programa óbvio é ainda mais curto: jogar fora um número sim, outro não. **Reduzir a taxa** (*downsampling*) por 2 é ficar com uma amostra sim, outra não, e assim 16.000 amostras por segundo viram 8.000.

::: guess
Alguém na linha de banda larga diz “sssso”. Parte desse chiado fica em 6.000 Hz, que a sua linha não consegue levar. Você joga fora uma amostra sim, outra não. O que chega?
- Nada: Seria muito educado, mas as amostras que ficam continuam balançando, e a sua linha ouve todo balanço como algum tom.
- Um tom de 6.000 Hz mais fraco: A sua linha não guarda nada acima de 4.000 Hz, de tamanho nenhum.
+ Um tom de 2.000 Hz: Isso, e a mãe vai ouvir.
---
Na linha de banda larga, 6.000 Hz gira 135° por amostra. De uma amostra que fica até a próxima, gira o dobro, 270°. Andar 270° para a frente dá exatamente no mesmo lugar que andar 90° para trás, o que na sua linha é 2.000 Hz.

| m | 0 | 2 | 4 | 6 | 8 |
|---|---|---|---|---|---|
| fica | 1 | 0 | −1 | 0 | 1 |

É a dobra da lição 4: um tom entre 4.000 e 8.000 Hz é guardado como 8.000 menos ele mesmo, com o ângulo inicial espelhado. Além disso, nada encolhe no caminho, e o chiado chega em tamanho inteiro, bem no meio da voz.
:::

[[diagram:downsample]]

::: /guess

A regra é a dobra que você já domina, no mesmo espelho em 4.000 Hz. Ficar com uma amostra sim, outra não, dobra o giro de cada tom e deixa o começo onde estava. Por isso, tudo o que a lição 4 disse sobre a dobra vale aqui, sem tirar nem pôr: onde o tom vai parar, o tamanho, o começo espelhado e o fio da navalha exatamente em 4.000 Hz.

E as promessas da lição 1? Vamos conferir com o menor sinal que existe. Mande um único estalo em m = 0 por esse “uma sim, outra não”: o estalo fica e aparece na saída. Agora mande o mesmo estalo uma amostra depois, em m = 1. Ele é jogado fora, e não aparece absolutamente nada.

Uma entrada atrasada deveria dar uma saída atrasada, mas esta não deu saída nenhuma, então reduzir a taxa também não é invariante no tempo. (É linear: quando você dobra a entrada, o que fica também dobra, e quando soma duas entradas, o que fica se soma.) Se uma caixinha consegue engolir um estalo inteiro só porque ele chegou atrasado, desconfie também do que ela faz com a altura dos tons.

Por isso a ponte precisa de um passa-baixas na descida também. O filtro deve ficar antes ou depois do descarte? A lição 4 dá uma boa pista. Melhor ainda é experimentar os dois.

## Conserte a ponte nos dois sentidos

No laboratório há dois serviços esperando. Primeiro vem um aquecimento pedido pela equipe da ponte, um pequeno gateway com especificação própria. Depois vem a sua própria ponte, com uma ligação gravada em cada sentido: na subida, a voz do seu colega, e na descida, alguém da banda larga que fala com muitos “s”.

Em cada sentido você escolhe o filtro: nenhum, a média dos vizinhos ou um dos que estão na prateleira. Há também um de 47 pesos, que o chip da ponte não aguenta. O orçamento dele é de 31 pesos por amostra de saída, porque o programa passa por todos, um por um. (Existe um jeito mais esperto, no fim desta página.) Na descida, você também escolhe onde o filtro fica.

O medidor mostra o tamanho de cada tom na saída como uma porcentagem do tamanho dele na linha de onde veio. O serviço está pronto quando os dois sentidos atendem a estas condições:

- todo tom de voz de 300 a 3.400 Hz chega entre 90% e 110%;
- na subida, toda imagem de 4.600 a 7.700 Hz fica abaixo de 8%;
- na descida, todo tom de banda larga de 4.600 a 7.700 Hz, que iria cair dentro da voz, fica abaixo de 8%.

[[lab-act2]]

::: broccoli
A descida não dá certo? Confira onde o filtro está antes de mexer no comprimento dele. E se o problema é a subida, leia um número de cada vez, começando pela voz. Lembre também que o filtro mais curto que passa no gateway não é o que a sua ponte precisa.
:::

## Por que o lugar importa

Esta é a ponte do jeito que deve ser, com um filtro passa-baixas em cada sentido, em dois lugares diferentes.

[[diagram:bridge]]

**Na subida, primeiro os zeros, depois o filtro.** As imagens só passam a existir quando os zeros as criam. O ganho é 2, para devolver a metade que se mudou.

**Na descida, primeiro o filtro, depois o descarte.** Enquanto os números ainda chegam a 16.000 por segundo, um chiado de 6.000 Hz continua sendo um chiado de 6.000 Hz, e um programa consegue tirá-lo. (Na lição 4, esse serviço precisou de um circuito, porque o som ainda não tinha virado números.) O ganho é 1, porque nada foi cortado ao meio.

Se você fizer na ordem contrária, duas coisas dão errado ao mesmo tempo. O chiado já virou 2.000 Hz, e nada consegue distingui-lo de um tom de 2.000 Hz de verdade. Além disso, o degrau do filtro se mudou junto com a taxa de amostragem e foi parar em 2.000 Hz, de modo que o filtro arranca o topo da voz para caçar um chiado que não consegue pegar.

::: romanesco
Limpe antes de jogar qualquer coisa fora. Depois que as amostras foram descartadas, nada do que sobrou conta que o chiado um dia esteve em 6.000 Hz.
:::

Aqui está o seu filtro de 31 pesos, desenhado por cima da especificação.

[[diagram:target]]

::: fold O que passa do ponto e a ondulação são o mesmo número
Você reparou nos 107,3% para a voz e 7,3% para a imagem na subida, e no mesmo par outra vez na descida? Nestes filtros de meia banda, com ganho 2 depois dos zeros, o que sobra de um tom e o que sobra da imagem dele sempre somam exatamente 100%. (Conte o tamanho como negativo quando o filtro troca o sinal do tom.) A média mostra isso: 96% e 4%, ou 69% e 31%.

Assim, em 3.400 Hz o filtro de 31 pesos dá 107,3%, e na imagem, em 4.600 Hz, dá −7,3%. O medidor ignora o sinal de menos. A soma é sempre essa porque o filtro deixa as suas amostras exatamente como estavam, e o que formava essas amostras era o seu tom com metade do tamanho mais a imagem com metade do tamanho. Então, depois de filtrados, o tom e a imagem ainda precisam somar aquelas amostras. (Na descida, é o mesmo filtro com metade do ganho, e nada tinha sido cortado ao meio antes dele, por isso aparecem na descida os mesmos 107,3% e 7,3% da subida.)
:::

## “Então agora é banda larga?”

O pessoal de vendas reparou que a voz da mãe agora chega como 16.000 amostras por segundo. O dobro de dados! Tons de até 8.000 Hz! Com certeza a ligação soa mais rica, não?

Não tem como. Nada acima de 4.000 Hz jamais esteve nas suas amostras, porque o filtro da lição 4 tirou tudo isso de propósito, antes de a primeira amostra ser tirada. Zeros e filtros não trazem nada de volta. A única coisa que eles conseguem colocar lá em cima são imagens, e uma ponte perfeita não coloca nada. A voz da mãe continua tão parecida com a voz da mãe quanto era antes.

Aí o pessoal de vendas pergunta: “E se a gente for para 24.000?” Você já sabe a resposta.

::: fold E se a ponte colocasse dois zeros?
Com dois zeros depois de cada amostra, você tem 24.000 por segundo, e o limite passa a 12.000 Hz. O tom do colega vira 1; 0; 0; 0,71; 0; 0, e assim por diante. Sobra mais espaço lá em cima, e ele é ocupado: agora são dois fantasmas, em 7.000 *e* em 9.000 Hz, ou seja, 8.000 menos o tom e 8.000 mais o tom. O tom e as imagens ficam com um terço cada.

[[diagram:triple]]

No caso geral, para um tom estritamente entre 0 e 4.000 Hz, aumentar a taxa por L deixa o seu tom com 1/L do tamanho e cria L − 1 imagens, que ficam à distância do seu tom para cada lado de 8.000, de 16.000 e assim por diante, até o novo limite. O filtro passa-baixas continua com o degrau em 4.000 Hz, mas agora precisa de um ganho L.

A 24.000 amostras por segundo, o tom de 1.000 Hz gira 15° por amostra, o de 7.000 Hz gira 105° e o de 9.000 Hz gira 135°. Pegue um terço de cada um:

| m | 1.000 | 7.000 | 9.000 | soma |
|---|---|---|---|---|
| 0 | 0,33 | 0,33 | 0,33 | 1,00 |
| 1 | 0,32 | −0,09 | −0,24 | 0 |
| 2 | 0,29 | −0,29 | 0,00 | 0 |
| 3 | 0,24 | 0,24 | 0,24 | 0,71 |
| 4 | 0,17 | 0,17 | −0,33 | 0 |
| 5 | 0,09 | −0,32 | 0,24 | 0 |
| 6 | 0,00 | 0,00 | 0,00 | 0 |

(Cada número foi arredondado por conta própria, então uma soma pode parecer errada por 0,01.)

Por que, com um zero só, não aparece uma imagem em 9.000 Hz? Porque a 16.000 por segundo, 9.000 está acima do limite. Esse tom gira 202,5°, o que é o mesmo que 157,5° para trás. As amostras dele são as de 7.000 Hz, então não se trata de uma segunda imagem, e sim de outro nome para a primeira.

[[diagram:by-two]]
:::

## Resumindo

::: recap
- Para **aumentar a taxa** por 2, coloque um zero entre cada duas amostras. Para **reduzir a taxa** por 2, fique com uma sim, outra não. Nenhuma das duas operações é invariante no tempo, por isso as duas podem criar tons novos.
- Aumentar a taxa deixa cada tom com metade do tamanho, mais uma **imagem** do mesmo tamanho em 8.000 Hz menos o tom, espelhada em 4.000.
- Ao reduzir a taxa, um tom entre 4.000 e 8.000 Hz aparece refletido nesse mesmo espelho, em tamanho inteiro.
- Na subida: zeros e depois um passa-baixas com ganho 2. Na descida: um passa-baixas com ganho 1 e depois o descarte. Nos dois, a frequência de corte é 4.000 Hz.
- Quanto mais perto de 4.000 Hz está um tom, mais perto está a imagem dele, e mais longo precisa ser o filtro.
:::

## Antes de seguir, dê um palpite

::: fold Você aumenta a taxa por 2 e logo em seguida reduz por 2, sem filtro nenhum. O que chega no final?
Exatamente o que entrou. Você coloca zeros e depois joga fora justamente esses zeros.
:::

::: fold Alguém esquece o filtro em um dos sentidos. Em qual deles o esquecimento dói mais?
Na descida. As imagens ficam acima de 4.000 Hz, fora da voz, e um passa-baixas no lado de banda larga ainda poderia tirá-las depois. Já os aliases ficam dentro da voz, e nada consegue tirá-los mais tarde.
:::

::: fold Uma ligação de banda larga leva 2.000 Hz e 6.000 Hz, do mesmo tamanho, os dois começando no alto da roda. Você joga fora uma amostra sim, outra não. O que sobra?
Silêncio. O tom de 6.000 Hz é guardado em 2.000 Hz com o começo espelhado para baixo, então ele é o exato oposto do tom de 2.000 Hz verdadeiro.
:::

## Achou o bug?

Um amigo escreveu a ponte da subida com a média dos vizinhos. O teste dele usa um nível constante de 1, e o resultado vem errado. O que passou batido?

```python
def apply(x, w):
    c = len(w) // 2
    return [sum(w[i] * x[n + c - i]
                for i in range(len(w))
                if 0 <= n + c - i < len(x))
            for n in range(len(x))]

voice = [1.0] * 8
wide = [0.0] * 16
wide[::2] = voice
print(apply(wide, [0.25, 0.5, 0.25])[8])
```

::: fold Mostra aí
O programa imprime `0.5`. Esses pesos somam 1, e os zeros já tinham cortado o nível ao meio. O filtro da subida precisa de um ganho de 2, então os pesos são 0,5; 1 e 0,5. Com eles, o programa imprime `1.0`.
:::

## Agora é com você

1. Um tom de 2.500 Hz começa 30° no sentido anti-horário a partir da direita. A taxa é aumentada por 2 sem filtro. Quais são os dois tons que chegam do outro lado, com que tamanho e começando onde?
2. Pegue o arquivo inicial, no topo desta página, e rode. Ele monta a ponte sem filtro e faz as medições. Faça os dois sentidos atenderem à especificação com filtros de no máximo 31 pesos.
3. Um tom de banda larga de 7.000 Hz começa no alto da roda. Ele desce para a sua linha sem filtro. O que a mãe ouve, com que tamanho e começando onde?

::: fold Confira
**O primeiro.** 2.500 Hz com metade do tamanho, começando 30° no sentido anti-horário, e a imagem em 5.500 Hz, também com metade do tamanho, começando 30° no sentido *horário* a partir da direita.

**O arquivo.** Compare o seu com o arquivo final. Ele mostra qual comprimento resolve e onde o filtro fica: depois dos zeros com ganho 2 na subida, e antes do descarte com ganho 1 na descida.

**O último.** 1.000 Hz em tamanho inteiro, começando embaixo.
:::

::: fold Monte o filtro sem multiplicar por zero
O jeito preguiçoso passa os 31 pesos em todas as 16.000 saídas de cada segundo, e a maior parte desse trabalho é multiplicar por 0. Na subida, uma saída par é a própria amostra. Uma saída ímpar só precisa dos 16 pesos que alcançam uma amostra de verdade. No pseudocódigo abaixo, `w[k]` é o peso de ganho 1 a k posições do peso do meio (então `w[0]` é 0,5 e `w[-k]` é igual a `w[k]`), e `x` vale 0 antes do começo e depois do fim da gravação:

```
para cada amostra de entrada n:
    out[2n]   = x[n]
    out[2n+1] = 0
    para k em 1, 3, 5, ..., 15:
        near = x[n - (k-1)/2]
        far  = x[n + (k+1)/2]
        out[2n+1] += w[k] * (near + far)
    out[2n+1] *= 2
```

São 8 multiplicações para cada par de saídas, mais uma para o ganho. (Os pesos vêm em pares iguais, então some primeiro e multiplique uma vez só. Confira também os índices: em Python, `x[-1]` não dá erro e entrega a última amostra sem avisar.) Esse programa olha 8 amostras de entrada à frente, por isso responde atrasado, um pouco menos de um milésimo de segundo.

Na descida, calcule só as saídas que vão ficar: 8.000 por segundo, e não 16.000. Os pesos a uma distância par do meio continuam sendo 0, menos o do próprio meio, então cada saída custa 9 multiplicações.

O desafio: escreva os dois e confira se eles batem com o jeito preguiçoso, amostra por amostra.
:::

## Na próxima ligação

A ponte fica em silêncio acima da voz, ou quase isso: uma pequena ondulação continua lá, mas ninguém reclamou. O fantasma sumiu, e a mãe voltou a cantar sozinha.

Só que agora chega uma reclamação do seu próprio lado: toda ligação tem um apito fino e agudo. Você coloca uma gravação no medidor e aparece um tom constante em exatamente 4.000 Hz, bem em cima do espelho. Algum chip defeituoso no meio da linha está somando um tique próprio às amostras. Esse tique nunca passou por um microfone nem por um amostrador, por isso o filtro que fica na frente do amostrador não consegue pegá-lo.

Numa outra linha, a linha dois, tem ainda um segundo apito, em 2.000 Hz, que fica bem no meio da voz. Como é que se arranca um tom de uma lista de números sem mexer no que está em volta?
