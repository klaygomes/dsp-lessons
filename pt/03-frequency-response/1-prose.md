# A parede no meio da linha

## Você disse sessenta ou cinquenta?

Uma padeira, cliente da sua linha, anota uma encomenda pelo telefone. “Sessenta pãezinhos para sábado”, diz a voz do outro lado, mas ela escreve cinquenta. No sábado, dez pessoas ficam sem pão.

Essa reclamação não é a única. O eco já foi embora, mas a sua empresa acabou de abrir uma rota nova para o leste. Ela passa por um cabo velho e por um circuitinho suavizador que alguém instalou anos atrás para esconder uma crepitação. As ligações pela rota leste completam, sem zumbido e sem eco, mas mesmo assim as pessoas reclamam: “Parece que a minha mãe está ligando de dentro do armário”, ou então “É como conversar através de uma parede”.

Você põe uma gravação para tocar, e todas as palavras estão lá. Só que os contornos sumiram, como se alguém tivesse enrolado cada voz num cobertor. (O telefone [já é ruim em separar um S de um F](https://en.wikipedia.org/wiki/Spelling_alphabet), porque joga fora os sons mais agudos. Essa rota está jogando fora ainda mais.)

Por onde começar? Não dá para desenterrar o cabo, mas você sabe mais sobre essa rota do que imagina. Vamos considerar que ela é **linear** e **invariante no tempo** (LTI, de *linear time-invariant*), como você fez com a caixa do eco. É uma suposição razoável para um cabo velho e meia dúzia de componentes passivos, mas nenhuma lista de testes conseguiria provar que ela vale. A lição 1 tirou dessa suposição uma garantia: passado o comecinho, quando a saída de um sistema desses estabiliza, um tom que entra nunca vem acompanhado de um tom de outra altura. Já a lição 2 ensinou a interrogar o sistema, e o jeito é mandar um estalo.

## Um estalo pela rota leste

Você manda uma única amostra de tamanho 1, depois só silêncio, e grava o que chega.

[[diagram:click]]

Então a resposta da rota ao estalo, que os livros chamam de *resposta ao impulso* e escrevem h, é 0,15; 0,70; 0,15. Um pouquinho do estalo atravessa na hora, a maior parte chega uma amostra depois, e mais um pouquinho chega com duas amostras de atraso. O circuito espalha cada amostra pelas vizinhas.

Como a rota é LTI, a rota inteira é só isso. Toda saída é uma convolução, com três parcelas:

```
out[n] = (0.15 * x[n]
          + 0.70 * x[n - 1]
          + 0.15 * x[n - 2])
```

Vamos chamar essa conta de *regra do estalo* da rota. Com ela dá para prever qualquer ligação, amostra por amostra. Agora leia os três números de novo. Onde está escrito “abafado”? Onde está escrito o que você precisa aumentar? Em lugar nenhum. A gente tem uma descrição perfeita da rota que não ajuda em nada, então vai ser preciso fazer outra pergunta.

::: fold A regra do estalo deslizando por um sinal
[[diagram:convolution]]
:::

## Mande um tom só

Uma voz é uma bagunça, então vamos mandar o som mais simples que existe, um tom constante, e escolher o de 2.000 Hz. Com 8.000 amostras por segundo, ele completa uma volta a cada quatro amostras: 1, 0, −1, 0, e tudo de novo.

::: guess
Você manda 1, 0, −1, 0, 1, 0, −1, 0, sem parar, pela regra do estalo aí de cima. Depois que a saída estabiliza, o que aparece na saída?
- Silêncio: Para isso, todas as parcelas teriam que se cancelar. O +1 e o −1 dos vizinhos se cancelam mesmo, mas o 0,70 do meio continua de pé.
+ O mesmo desenho, menor e um passo depois: Isso. A lição 1 disse que não aparece um tom de outra altura, e aqui você vê a promessa sendo cumprida.
- Um desenho novo e borrado, uma mistura de tudo: É o que a palavra “espalhar” dá a entender. Só que a lição 1 diz que um sistema LTI que estabiliza não tem como entregar um tom novo.
---
Suponha que o tom já está tocando há um tempo, de modo que as duas amostras antes de n = 0 também existem (elas valem −1 e 0). Aqui vão três saídas, com a conta inteira:

- n = 1: 0,15 × 0 + 0,70 × 1 + 0,15 × 0 = 0,70
- n = 2: 0,15 × (−1) + 0,70 × 0 + 0,15 × 1 = 0
- n = 3: 0,15 × 0 + 0,70 × (−1) + 0,15 × 0 = −0,70

[[diagram:tone-in-out]]

É o mesmo 1, 0, −1, 0, encolhido para 70% e uma amostra atrasado, sem borrão nenhum.
:::

::: /guess

Agora o tom mais sem graça de todos, o de 0 Hz, que nunca se mexe. A lista dele é 1, 1, 1, 1, então toda saída vale 0,15 + 0,70 + 0,15 = 1. Ele atravessa a rota intacto.

O quanto um sistema aumenta ou diminui um tom é o **ganho** dele naquele tom: o tamanho da saída dividido pelo tamanho da entrada. Em 0 Hz, o ganho da rota é 1, ou 100%.

Só que não basta medir o tamanho, porque também importa *quando* a saída aparece. Num estalo é fácil enxergar o atraso, mas o que quer dizer *estar atrás* para uma coisa que só se repete? Se um desenho tem quatro amostras, uma amostra atrás é igualzinho a três na frente. Para falar disso direito, a gente precisa de um jeito melhor de imaginar um tom.

## Ponha o tom numa roda

Qual é a coisa mais simples que se repete? Algo que gira. Então imagine um ponto na borda de uma roda de raio 1, e preste atenção só em quanto ele está para a esquerda ou para a direita. Todo à direita vale +1, e todo à esquerda vale −1.

Olhe de novo para 1, 0, −1, 0. Comece com o ponto à direita, onde ele vale 1. Leve o ponto para o alto, e ele vale 0. À esquerda ele vale −1, embaixo vale 0, e depois ele volta para casa. Ou seja, o tom de 2.000 Hz é um ponto que anda um quarto de volta, 90°, a cada amostra.

(Ele passa primeiro por cima ou por baixo? Pelas amostras não dá para saber, porque nos dois lugares o valor é 0. Então a gente escolhe: o ponto gira no sentido anti-horário. Guarde essa pequena escolha, porque mais para a frente ela volta para dar trabalho.)

Você já conhece essa regra. Na lição 1, o ângulo de um tom avançava 360° × frequência ÷ 8.000 a cada amostra, e a amostra era o cosseno do ângulo. O cosseno é a posição esquerda-direita do ponto. (A posição para cima ou para baixo é o seno.) Resumindo a ideia:

Daqui em diante, pense no **tom como roda**: um ponto que gira no sentido anti-horário, 360° × frequência ÷ 8.000 por amostra, e cuja posição esquerda-direita é a amostra.

Isso dá 45° para cada 1.000 Hz. O tamanho do tom é o raio da roda, e o ângulo onde ele começa é o lugar em que você põe o ponto em n = 0. São os dois ajustes da lição 1, só que agora dá para pegar neles.

::: guess
Um tom de 3.000 Hz começa com o ponto à direita. Onde o ponto está duas amostras depois?
- No alto, valendo 0: É onde o tom de 2.000 Hz está depois de uma amostra. Quanto o de 3.000 Hz anda de cada vez?
- Todo à esquerda, valendo −1: Esse é o de 2.000 Hz depois de duas amostras, 2 × 90°. O seu ponto é mais rápido.
+ Bem embaixo, valendo 0: Isso, são 135° por amostra, duas vezes, o que dá 270°.
- De volta à direita, valendo +1: Esse é o de 4.000 Hz, com duas meias voltas. O de 3.000 Hz gira menos do que isso.
---
Agora pegue a manivela e gire a roda. Cada passo é uma amostra, e as três linhas de código embaixo dela são tudo o que é preciso para fabricar um tom.
:::

[[crank-lab]]

Você achou os dois extremos? Em 0 Hz o ponto não sai do lugar. Em 4.000 Hz ele pula direto para o outro lado da roda a cada amostra, e as amostras só trocam de sinal: +1, −1, +1, −1. Todo tom que a sua linha carrega fica entre esses dois, girando de 0° a 180° por amostra. Aqui estão cinco deles lado a lado.

[[diagram:wheel]]

::: /guess

## Quantos graus atrás

Na roda, “estar atrás” finalmente faz sentido. Um tom atrasado em uma amostra é o mesmo ponto, girando com a mesma velocidade, só que atrás pelo tanto que ele gira em uma amostra. O número de graus que o ponto da saída fica atrás do ponto da entrada se chama **fase**.

[[diagram:phase]]

Então a fase da rota em 2.000 Hz é de 90°, porque o atraso é de uma amostra, e uma amostra vale 90° nessa roda. Será que uma amostra também vale 90° em 1.000 Hz?

[[diagram:same-delay]]

Não vale. O mesmo atraso no tempo dá menos graus para um ponto mais lento.

::: questions
**Dá para descobrir pela fase quantas amostras a saída está atrasada?** Com um tom só, não dá. Um ponto que está 90° atrás pode estar 90° mais uma volta inteira atrás, ou mais cinco voltas, e as amostras seriam as mesmas. Você viu isso na lição 2: um tom constante consegue enganar você sobre um atraso, e um estalo não consegue.

**A saída pode estar na frente?** Na roda, pode. Isso não quer dizer que o sistema adivinha o futuro, porque o tom já estava girando o tempo todo, e “um quarto de volta na frente” é o mesmo lugar que “três quartos atrás”. Você vai encontrar um caso desses em “Agora é com você”.
:::

## Todos os tons, um de cada vez

A gente já tem o ganho e a fase para 2.000 Hz e para 0 Hz. Só que uma voz tem muitos outros tons dentro dela, então vamos mandar todos, um por um. No laboratório, uma roda mostra o que entra na rota leste e a outra mostra o que sai dela. Avance os pontos passo a passo, mude o tom e ouça.

[[lab]]

Um ganho e uma fase para cada tom que você quiser mandar: esse par é o que há de mais útil para saber sobre um sistema LTI. Os livros dão a ele um nome que vem de *frequência*, a altura de um tom contada em Hz.

Junte esse par para todos os tons, e você tem a **resposta em frequência** de um sistema linear e invariante no tempo que estabiliza: quanto ele aumenta ou diminui cada tom (o ganho) e quanto ele atrasa cada um (a fase).

Esta é a resposta em frequência da rota leste, em alguns tons:

| tom | ganho | fase |
|---|---|---|
| 0 Hz | 1,000 | 0° |
| 500 Hz | 0,977 | 22,5° |
| 1.000 Hz | 0,912 | 45° |
| 2.000 Hz | 0,700 | 90° |
| 3.000 Hz | 0,488 | 135° |
| 4.000 Hz | 0,400 | 180° |

(Em 4.000 Hz, 180° atrás e 180° na frente são o mesmo lugar. A gente diz que é atrás porque essa rota atrasa todo tom em uma amostra, e uma amostra ali vale 180°.)

[[diagram:response]]

Aí está a sua parede! Os tons graves passam quase sem perder nada, e quanto mais agudo o tom, mais ele perde: 30% em 2.000 Hz, mais ou menos metade em 3.000 e 60% em 4.000. Uma parede de verdade faz quase a mesma coisa, porque [os sons graves a atravessam com mais facilidade que os agudos](https://commercial-acoustics.com/sound-advice/why-bass-is-hard-to-block/). É por isso que você ouve o grave da música do vizinho, mas não entende a letra.

E onde é que mora uma voz? Uma linha telefônica carrega a voz mais ou menos de [300 a 3.400 Hz](https://en.wikipedia.org/wiki/Voice_frequency). (Por que ela para antes dos 4.000 é uma história para mais tarde.) O corpo de uma vogal fica lá embaixo, nos graves. Os contornos nítidos das consoantes ficam lá em cima, justamente onde a rota tira mais. Um S é [quase todo mais agudo ainda](https://en.wikipedia.org/wiki/Sibilant), de modo que a sua linha só carregava as sobras dele, e agora a rota está cortando essas sobras pela metade.

Quanto à fase, são 45° para cada 1.000 Hz. Isso é o giro de uma amostra, em qualquer tom, ou seja, a ligação inteira chega uma amostra atrasada, o que dá um oitavo de um milésimo de segundo. Ninguém nunca vai perceber. (Se a rota atrasasse alguns tons mais do que outros, a história seria outra.) Então o atraso pode ficar, e o problema é o ganho.

## “Não dá só para aumentar o volume?”

Quem gerencia a sua área aparece na porta: “Está baixo e embolado? Aumente o volume. Tem um botão para isso.”

Antes de responder, vamos ver no que esse botão mexeria. Uma voz é feita de muitos tons ao mesmo tempo e, como a rota é linear, cada um passa por ela como se estivesse sozinho. Então vamos montar uma voz bem simples, com dois tons: um de 500 Hz, que faz o corpo de uma vogal, e um de 3.000 Hz, que faz o contorno de uma consoante. Cada um tem tamanho 0,5, para que a voz fique entre −1 e +1 mesmo onde os dois se empilham. A rota leste fica com 0,977 do primeiro e 0,488 do segundo, e atrasa os dois em uma amostra. Então a saída é simplesmente esta, em que `vowel` é a vogal e `consonant` é a consoante:

```
out[n] = (0.977 * vowel[n - 1]
          + 0.488 * consonant[n - 1])
```

[[diagram:two-tones]]

Olhe para dois momentos. Em n = 4, a parte da vogal por acaso vale 0, então o que entra é consoante pura, −0,50. Uma amostra depois, a rota entrega −0,244, ou seja, metade. Em n = 6, é a parte da consoante que vale 0, e a vogal pura, −0,35, aparece na saída como −0,345, quase sem mudança.

Pense na voz como uma receita. Ela entrou com uma parte de vogal para uma parte de consoante, e chega com 0,977 de vogal para 0,488 de consoante, de modo que a consoante agora tem só metade da força da vogal. Nada de novo entrou na receita, o que mudou foi a proporção.

::: fold Confira os dois tons pelo caminho longo, amostra por amostra
Estas são as duas partes e a soma delas:

| n | 500 Hz | 3.000 Hz | soma |
|---|---|---|---|
| 0 | 0,50 | 0,50 | 1,00 |
| 1 | 0,46 | −0,35 | 0,11 |
| 2 | 0,35 | 0,00 | 0,35 |
| 3 | 0,19 | 0,35 | 0,54 |
| 4 | 0,00 | −0,50 | −0,50 |
| 5 | −0,19 | 0,35 | 0,16 |
| 6 | −0,35 | 0,00 | −0,35 |
| 7 | −0,46 | −0,35 | −0,82 |
| 8 | −0,50 | 0,50 | 0,00 |
| 9 | −0,46 | −0,35 | −0,82 |

Primeiro pelo caminho difícil, aplicando a regra do estalo à soma. Cada saída precisa das duas amostras anteriores, e os dois tons começaram em n = 0, então as saídas estabilizadas começam em n = 2: 0,15 × 0,35 + 0,70 × 0,11 + 0,15 × 1,00 = 0,28. A tabela abaixo faz essa conta com as amostras sem arredondar, por isso mostra um terceiro algarismo.

Depois pelo caminho fácil, com a resposta em frequência: 0,977 vez a parte de 500 Hz de uma amostra atrás, mais 0,488 vez a parte de 3.000 Hz de uma amostra atrás.

| n | regra do estalo | parte de 500 Hz | parte de 3.000 Hz |
|---|---|---|---|
| 2 | 0,279 | 0,451 | −0,172 |
| 3 | 0,345 | 0,345 | 0,000 |
| 4 | 0,359 | 0,187 | 0,172 |
| 5 | −0,244 | 0,000 | −0,244 |
| 6 | −0,014 | −0,187 | 0,172 |
| 7 | −0,345 | −0,345 | 0,000 |
| 8 | −0,624 | −0,451 | −0,172 |
| 9 | −0,245 | −0,489 | 0,244 |

Em qualquer fileira, some as duas partes, e você chega ao número da regra do estalo. (Cada número foi arredondado separadamente, então o último algarismo pode diferir em um.)

[[diagram:parts-sum]]
:::

Agora ponha aquele botão no 2. O tom de 500 Hz chega com 1,95 vez o tamanho da entrada, e o de 3.000 Hz com 0,98 vez. O áudio ficou mais alto, mas 0,98 ÷ 1,95 continua dando 0,50: a receita e a parede são as mesmas, só que tudo ficou maior. Em alguns instantes, o áudio agora passa do tamanho que a voz tinha e até do limite de 1, e você lembra o que acontece aí: o corte da lição 1.

[[diagram:volume]]

Então a resposta para a gerência é não. Um botão só trata todos os tons do mesmo jeito, e o problema é que a rota não tratou.

## Devolva o que a parede levou

O que você quer é um botão para cada tom. São botões demais, então você vai se contentar com um por **faixa**: um trecho de tons vizinhos que fica por conta de um botão só, e que leva o nome do tom do meio. A sua nova caixa de reforço fica depois da rota e tem sete botões, em 500, 1.000, 1.500, 2.000, 2.500, 3.000 e 3.400 Hz.

Cada botão define o reforço no tom do meio da sua faixa (o reforço de verdade pode diferir um pouquinho do que você marcou, e difere mais quando os botões vizinhos estão muito diferentes), e entre um meio e o outro a caixa passa aos poucos do valor de um botão para o do seguinte. (Antes do primeiro e depois do último, vale o valor do botão da ponta.) Por dentro, ela é só mais uma regra do estalo, bem comprida, com 65 pesos calculados a partir dos seus sete botões.

Mas tem um porém. A rota *oeste*, aberta no mês passado, começou a gerar exatamente as mesmas reclamações, e o circuito suavizador dela ninguém documentou. É ela que você vai consertar primeiro. O estalo dela está escondido de você, e os números da rota leste não servem para ela, então vai ser preciso medir.

1. Mande um tom de teste para cada faixa. A leitura “passa” mostra quanto a rota deixa passar, e esse é o ganho.
2. Gire o botão de cada faixa até que a rota e o reforço, juntos, mantenham a faixa com a força original, e depois aperte Conferir a linha.

O serviço está pronto quando as sete faixas ficam entre 95% e 105%, e a voz de quem liga não soa mais como se viesse de trás de uma parede.

[[lab-act2]]

::: broccoli
Alguma faixa não entra no alvo? Olhe primeiro o botão de volume, que precisa estar em ×1,0. Depois se pergunte: que número, *vezes* o que a rota deixa passar, dá 100%?
:::

Esta é a regra que os seus botões seguem, numa frase só: **reforce cada faixa em 1 ÷ o ganho dela.** A rota leste deixa passar 70% do tom de 2.000 Hz, então o reforço dela ali é 1 ÷ 0,70 = 1,43, e 0,70 × 1,43 volta a dar 100%. Quando dois sistemas vêm em fila, os ganhos se multiplicam, porque o segundo aumenta ou diminui o que o primeiro já tinha mudado. (Já as fases se somam.) O pessoal do som tem um nome para uma fileira de botões como a sua: [equalizador](https://en.wikipedia.org/wiki/Equalization_%28audio%29).

[[diagram:cascade]]

| faixa | a rota deixa passar | reforço | juntos |
|---|---|---|---|
| 500 Hz | 0,977 | × 1,02 | 100% |
| 1.000 Hz | 0,912 | × 1,10 | 100% |
| 1.500 Hz | 0,815 | × 1,23 | 100% |
| 2.000 Hz | 0,700 | × 1,43 | 100% |
| 2.500 Hz | 0,585 | × 1,71 | 100% |
| 3.000 Hz | 0,488 | × 2,05 | 100% |
| 3.400 Hz | 0,433 | × 2,31 | 100% |

Espere aí. A faixa mais aguda da rota leste precisa de × 2,31, que é mais do que o × 2 do botão de volume, que já causava corte. Por que *esse* reforço não causa corte? Porque ele não deixa nada maior do que a pessoa falou, só devolve o que a rota tirou. Se o conserto fosse perfeito, a ligação chegaria do jeito que foi falada, só que atrasada.

O seu conserto não é perfeito. São sete botões e uma margem de tolerância, então aqui e ali um tom pode acabar alguns por cento maior do que entrou. Além disso, uma caixa de reforço de verdade precisa de um tempinho só para ela: a do laboratório olha para 65 amostras e responde com 32 amostras de atraso, cerca de quatro milésimos de segundo. Construir uma bem feita é um ofício para mais tarde. A folga existe justamente para esses poucos por cento, mas dobrar tudo não cabe nela.

Tem também um custo que é bom contar. O reforço aumenta *tudo* o que houver nesses tons, inclusive crepitação e chiado. A crepitação da rota leste já sumiu há muito tempo, então você não tem com o que se preocupar. Num cabo com ruído, porém, as consoantes ficariam mais nítidas, e o ruído também.

## A resposta estava com você o tempo todo

Você mediu a rota oeste um tom de cada vez. Só que a lição 2 disse que o estalo sabe tudo sobre um sistema LTI, então todos aqueles ganhos precisam estar escondidos, de algum jeito, em três números. Onde?

Veja o que a rota faz. Ela soma três cópias da entrada: uma fresquinha, uma com uma amostra de idade e uma com duas amostras de idade. Na roda, a cópia de um tom é o mesmo ponto, com a mesma velocidade, só que um pouco mais para trás. Como o ponto gira no sentido anti-horário, **o que é mais velho fica no sentido horário**. Em 1.000 Hz, o ponto com uma amostra de idade fica 45° atrás do fresquinho, no sentido horário, e o ponto com duas amostras de idade fica 90° atrás dele.

Agora desenhe cada cópia como uma seta que parte do centro, encolhida para o peso dela, 0,15; 0,70 ou 0,15, e some as setas colocando uma na ponta da outra.

[[diagram:arrows-turning]]

As três setas giram juntas, então a soma delas gira junto, com a mesma velocidade. A soma pode ficar mais comprida ou mais curta, e pode ficar para trás. O que ela não consegue é girar com outra velocidade, e outra velocidade seria outro tom. É a promessa da lição 1 de novo, só que desta vez dá para ver. Também dá para *ler* o resultado na figura: o comprimento da soma é o ganho, e o quanto ela está virada no sentido horário é a fase.

E qual é o comprimento da soma? Não precisa de régua. Separe cada seta em dois movimentos: quanto ela vai para a direita e quanto vai para baixo. São de novo as posições esquerda-direita e cima-baixo do ponto. Uma seta de comprimento 0,70 apontando 45° no sentido horário vai 0,70 × cos 45° = 0,495 para a direita e 0,70 × sen 45° = 0,495 para baixo.

| seta | para a direita | para baixo |
|---|---|---|
| 0,15 a 0° | 0,150 | 0,000 |
| 0,70 a 45° | 0,495 | 0,495 |
| 0,15 a 90° | 0,000 | 0,150 |
| a soma | 0,645 | 0,645 |

Some cada coluna, e Pitágoras faz o resto: o comprimento é √(0,645² + 0,645²) = 0,912. Esse é o ganho em 1.000 Hz. O ponto final está tanto para baixo quanto para a direita, então ele fica virado 45° no sentido horário, e essa é a fase. (Quando os dois números são diferentes, em Python, `degrees(atan2(down, right))` dá o ângulo no sentido horário, em que `down` é o quanto vai para baixo e `right`, o quanto vai para a direita. As duas funções moram no módulo `math`, e `atan2` sozinha responde em outra unidade.)

Quando o ângulo passa de um quarto de volta, o cosseno fica negativo sozinho, e depois de meia volta é a vez do seno. Um movimento negativo é um movimento para a esquerda ou para cima. Um peso abaixo de zero vira a seta dele ao contrário, de modo que os dois movimentos dela trocam de sinal. Se o último peso fosse −0,15, aquela seta apontaria para cima, e a soma desceria só 0,495 − 0,150 = 0,345.

Todos os números de que você precisou vieram do estalo. Ou seja, **um único estalo dá o ganho e a fase de todos os tons**, sem nenhum tom de teste (desde que a resposta ao estalo chegue ao fim, como esta chega).

Na rota leste, nem é preciso desenhar as setas. As duas pequenas formam o mesmo ângulo com a grande, uma de cada lado: uma está um giro na frente dela, e a outra, um giro atrás. O que elas têm para os lados se cancela. O que sobra aponta na direção da seta grande, e cada pequena contribui com 0,15 × cos do giro. Então, para qualquer tom,

::: formula
\[ \begin{aligned} \part{gain}{\text{ganho}} &= \part{big}{0{,}70} + \part{small}{0{,}30 \part{cos}{\cos(\part{turn}{\text{giro}})}} \\ \part{phase}{\text{fase}} &= \text{giro} \end{aligned} \]

```python
import math

tone = 1000
turn = <<turn|360 * tone / 8000>>

<<gain|gain>> = (<<big|0.70>>
        + <<small|0.30 * <<cos|math.cos(math.radians(turn))>>>>)
<<phase|phase>> = turn
print(round(gain, 3), phase)
```

```text
0.912 45.0
```

- turn: O quanto o ponto do tom gira a cada amostra.
  Here: em 1.000 Hz, ele gira 45°.
- cos: Quanto de uma seta pequena aponta na direção da grande. (O Python quer o ângulo em radianos, outra unidade para medir giros, e `math.radians` faz a conversão.)
  Here: cos 45° é 0,707.
- small: São duas setas pequenas de 0,15, então juntas elas dão 0,30 vez esse valor.
  Here: 0,30 × 0,707 = 0,212.
- big: A seta grande entra com o comprimento inteiro, seja qual for o tom.
  Here: 0,70.
- gain: Some as duas coisas, e você tem o comprimento da soma.
  Here: 0,70 + 0,212 = 0,912, o mesmo número que você achou com Pitágoras.
- phase: A soma aponta para o mesmo lado que a seta grande, e essa tem uma amostra de idade.
  Here: uma amostra em 1.000 Hz vale 45°.
- all: Um cosseno dá o ganho, e uma multiplicação dá a fase. Isso cobre todos os tons que essa rota consegue carregar.
:::

O giro é quanto o ponto do tom gira a cada amostra. A seta grande sempre ganha, porque são 0,70 contra no máximo 0,30, então a soma nunca vira para o outro lado, e a fase é de exatamente uma amostra em todos os tons.

::: pencil
Qual é o ganho em 1.500 Hz? Você só precisa de um cosseno.

:::: answer Confira
Em 1.500 Hz o ponto gira 67,5° por amostra, e cos 67,5° é 0,383. Então o ganho é 0,70 + 0,30 × 0,383 = 0,815. Você chegou lá sem mandar nenhum tom de teste. (Se quiser, mande um no laboratório e compare.)
::::
:::

A seta grande está lá em todos os tons, sempre com 0,70 de comprimento. O que muda é a direção das duas pequenas. Em 0 Hz as três apontam para o mesmo lado e juntas dão 1,00. Conforme o tom sobe, as pequenas se abrem, e em 2.000 Hz uma aponta contra a outra, então só sobra a grande. Em 4.000 Hz as duas apontam contra ela: 0,70 − 0,30 = 0,40.

Estas são as três setas em cinco tons. Repare como a fila de setas vai se enrolando conforme o tom fica mais agudo.

[[diagram:arrows]]

O atalho só funciona com um estalo cuja resposta é igual lida de trás para a frente, como é o caso desta. Já as setas funcionam com qualquer estalo.

::: cauliflower
O método você já tem: separar, somar e usar Pitágoras. A próxima parte prova que ela funciona com qualquer estalo cuja resposta chega ao fim, e pode esperar por um dia em que um cosseno pareça divertido.
:::

::: fold O método completo, para qualquer resposta ao impulso curta, em seis passos
**Teorema.** Suponha que h tem apenas um número finito de amostras diferentes de zero, e que um sistema calcula \(y[n] = \sum_k h[k]\,x[n-k]\). Chame de \(\omega\) o giro de um tom a cada amostra. Se \(x[n] = \cos(\omega n)\) entra, para todo n, então

\[ y[n] = G\cos(\omega n - \varphi), \]

em que G é a distância do centro até o ponto \((A, -B)\), \(\varphi\) é o quanto esse ponto está virado no sentido horário, a partir da direita, e

\[ A = \sum_k h[k]\cos(\omega k), \quad B = \sum_k h[k]\operatorname{sen}(\omega k). \]

*Prova.* O \(\sum_k\) quer dizer “some para todos os valores de k”. As fórmulas costumam contar uma volta inteira como \(2\pi\) em vez de 360° (essa unidade é o [radiano](https://en.wikipedia.org/wiki/Radian)), então \(\omega = 2\pi \times \text{frequência} \div 8{.}000\). Qualquer uma das duas unidades serve para o que vem a seguir.

::: steps
Coloque o tom na regra do estalo:
\[ y[n] = \sum_k h[k]\cos(\omega n - \omega k). \]
Why: a cópia de k amostras atrás é a mesma roda, atrasada em \(\omega k\).

Abra cada cosseno:
\[ \cos(a - b) = \cos a\cos b + \operatorname{sen} a\operatorname{sen} b. \]
Why: essa é uma das [identidades da diferença de ângulos](https://en.wikipedia.org/wiki/List_of_trigonometric_identities#Angle_sum_and_difference_identities), com \(a = \omega n\) e \(b = \omega k\).

Junte tudo o que depende de n:
\[ y[n] = A\cos(\omega n) + B\operatorname{sen}(\omega n). \]
Why: um número finito de parcelas pode ser reagrupado à vontade, e A e B não contêm n. São dois números fixos, definidos por h e pelo tom.

Leia A e B nas setas.
Why: a seta da cópia k tem comprimento h[k] e aponta \(\omega k\) no sentido horário, a partir da direita. (Um h[k] negativo dá uma seta de comprimento \(-h[k]\) apontando para o lado oposto.) A parte esquerda-direita dela é \(h[k]\cos\omega k\) e a parte cima-baixo é \(-h[k]\operatorname{sen}\omega k\), então a fila de setas termina em \((A, -B)\).

Descreva o ponto final por distância e ângulo:
\[ A = G\cos\varphi, \qquad B = G\operatorname{sen}\varphi. \]
Why: é isso que G e \(\varphi\) querem dizer, então \(G = \sqrt{A^2 + B^2}\).

Junte as duas ondas de volta numa só:
\[ y[n] = G\cos(\omega n - \varphi). \]
Why: a identidade do passo dois, lida de trás para a frente, transforma \(G\cos\varphi\cos\omega n + G\operatorname{sen}\varphi\operatorname{sen}\omega n\) nisso. \(\blacksquare\)
:::

Portanto, G é o ganho e \(\varphi\) é a fase. (Se G for 0, não aparece nada na saída, e não há ângulo para ler.) Um tom que só começou em n = 0 dá a mesma saída a partir do n em que todas as parcelas da soma já têm uma amostra para usar. Na rota leste, isso acontece a partir de n = 2.

**Tire o ângulo do ponto, e não da divisão B ÷ A.** É tentador escrever \(\tan\varphi = B / A\) e usar o arco tangente da calculadora. Só que a divisão não distingue o canto de baixo à esquerda do canto de cima à direita, e não funciona quando A é 0, como acontece na rota leste em 2.000 Hz.

[[diagram:point]]

**Experimente em 3.000 Hz**, onde a calculadora enganaria você. O giro é de 135°.

- \(A = 0{,}15 + 0{,}70\cos 135° + 0{,}15\cos 270° = -0{,}345\)
- \(B = 0{,}70\operatorname{sen} 135° + 0{,}15\operatorname{sen} 270° = 0{,}345\)
- A fila de setas termina em \((-0{,}345;\ -0{,}345)\), embaixo e à esquerda. A distância é 0,488, e o ângulo, 135° no sentido horário.

**O que os livros escrevem.** Eles guardam A e B num único [número complexo](https://en.wikipedia.org/wiki/Complex_number), em que j marca a parte cima-baixo, e chamam esse número de \(H(e^{j\omega})\):

::: formula
\[ \part{response}{H(e^{j\omega})} = \part{sum}{\sum_k}\, \part{product}{\part{weight}{h[k]}\,\part{arrow}{e^{-j\omega k}}} = \part{point}{A - jB} \]

```python
import cmath, math

h = [0.15, 0.70, 0.15]
w = 2 * math.pi * 3000 / 8000

<<response|H>> = <<sum|sum(<<product|<<weight|h[k]>> * <<arrow|cmath.exp(-1j * w * k)>>>>
        for k in range(len(h)))>>
print(<<point|round(H.real, 3), round(H.imag, 3)>>)
print(round(abs(H), 3))
```

```text
-0.345 -0.345
0.488
```

- arrow: Uma seta de comprimento 1, girada no sentido horário o equivalente a k amostras. O Python escreve j como `1j`.
  Here: em 3.000 Hz o giro é de 135° por amostra, então a seta de k = 1 aponta 135° no sentido horário.
- weight: O tamanho daquela cópia, tirado direto do estalo.
  Here: 0,70 para k = 1.
- product: A seta, encolhida para o peso dela.
- sum: Some todas as setas, uma na ponta da outra.
- point: O lugar onde a fila de setas termina, com A para a direita e B para baixo.
  Here: −0,345 e −0,345, embaixo e à esquerda, como você achou na mão.
- response: A fila de setas inteira num número só. O tamanho dele é o ganho.
  Here: 0,488. Os sinais de menos querem dizer esquerda e para baixo.
- all: É o mesmo método do teorema: separar, somar e usar Pitágoras. O número complexo só carrega as duas partes de uma vez.
:::

O tamanho desse número é o ganho. O ângulo dele é a fase com o sinal de menos, porque esse ângulo é contado no sentido anti-horário, e o nosso, no horário. Mais para a frente você vai conhecer esse j direito. Por hoje, as setas dizem tudo o que ele diz.
:::

## Nada foi acrescentado

Pergunte a qualquer pessoa o que aconteceu com uma voz abafada, e ela vai dizer que a voz ficou borrada porque a rota misturou alguma coisa nela. É um bom palpite, já que o estalo realmente aparece espalhado por três amostras. Só que espalhar no *tempo* não é o mesmo que criar um *som* novo.

Mande um tom sozinho pela rota leste e procure qualquer outro tom no que chega. Depois que a saída estabiliza, não há nenhum. Todo tom que aparece na saída tinha entrado. Além disso, nenhum deles fica mais forte do que entrou: o de 0 Hz mantém a força inteira, e os outros perdem um pedaço e chegam uma amostra atrasados. Aqui está uma voz desenhada com uma barra por tom, antes e depois.

[[diagram:tone-bars]]

Já uma caixa que entrega um tom que ninguém falou, mesmo depois de estabilizar, não é linear e invariante no tempo. Você conheceu uma dessas, o amplificador.

## Resumindo

::: recap
- Um **tom** é um ponto numa roda, que gira 360° × frequência ÷ 8.000 por amostra. A amostra é a posição esquerda-direita dele.
- Um sistema LTI que estabiliza nunca muda a altura de um tom. O **ganho** diz quanto o tom fica maior ou menor, e a **fase**, quanto o ponto fica para trás.
- A **resposta em frequência** são as duas coisas, para todos os tons. Meça com tons de teste, ou some as setas tiradas do estalo, lembrando que o que é mais velho fica no sentido horário.
- Uma linha abafada deixa passar menos dos tons agudos. Reforce cada faixa em 1 ÷ o ganho dela. Um botão de volume não resolve, porque trata todos os tons do mesmo jeito.
:::

## Antes de seguir, dê um palpite

::: fold Um sistema espera duas amostras e só então envia. Qual é o ganho dele, e qual é a fase em 1.000 Hz?
O ganho é 1, nesse tom e em todos, porque nada aumenta nem diminui. A fase é de 90°, duas amostras de 45° cada uma. Em 2.000 Hz, as mesmas duas amostras dariam 180°.
:::

::: fold Um sistema deixa passar 0% de um certo tom. Qual reforço traz o tom de volta?
Nenhum, porque qualquer número vezes 0 dá 0. O suavizador da lição 1 faz isso com 4.000 Hz: ele tira a média de +1 e −1, e não sobra nada para aumentar.
:::

::: fold Uma ligação passa duas vezes pela rota leste. O que acontece com o tom de 2.000 Hz?
Ele fica com 0,70 × 0,70 = 0,49 do tamanho e acaba 90° + 90° = 180° atrás. Os ganhos se multiplicam, e as fases se somam.
:::

## Achou o bug?

Alguém que trabalha com você mediu o ganho em 2.000 Hz e avisou que a rota leste engole esse tom inteirinho. Este é o código, em que `route` é a rota e `gain` é o ganho. O que aconteceu?

```python
import math

tone = [math.cos(math.pi / 2 * n)
        for n in range(12)]

def route(x, n):
    return (0.15 * x[n]
            + 0.70 * x[n - 1]
            + 0.15 * x[n - 2])

gain = route(tone, 4) / tone[4]
print(f"gain: {abs(gain):.2f}")
```

::: fold Mostra aí
O programa imprime `gain: 0.00`, e a conta está certa: em n = 4 a entrada é 1 e a saída é 0. Só que a saída vem uma amostra atrás, então em n = 4 ela ainda está mostrando o que a entrada fez em n = 3, que foi 0.

Um ganho compara *tamanhos*, e não duas amostras do mesmo instante. Pegue a soma dos quadrados das saídas, divida pela soma dos quadrados das entradas, ao longo de um número inteiro de repetições, e tire a raiz quadrada. Aqui dá 0,70. (Comparar as maiores amostras também funciona para este tom, mas não para todos. Lembre do topo que caiu entre dois pontos, na lição 1.)
:::

::: romanesco
Compare tamanhos, e nunca duas amostras no mesmo n, porque a saída em geral está atrasada.
:::

## Agora é com você

1. O suavizador da lição 1 tem h = 0,5; 0,5. Naquela lição, você ficou sabendo que a saída dele em 1.000 Hz é um pouco menor, 0,92, e está meia amostra atrasada. Chegue aos dois números por conta própria, com duas setas.
2. Pegue o arquivo inicial, no alto desta página, e rode. Uma rota abafa uma voz, e os botões de reforço estão todos em 1. Faça cada faixa marcar 100% medindo a rota com tons de teste, sem espiar os números dela.
3. A outra caixinha da lição 1 era `out[n] = x[n] - x[n - 1]`. Qual é o ganho dela em 1.000 Hz, e qual é a fase?

::: fold Confira as respostas
**O suavizador.** Uma seta de 0,5 vai 0,5 para a direita. A outra aponta 45° no sentido horário, ou seja, 0,354 para a direita e 0,354 para baixo. Juntas, elas dão 0,854 para a direita e 0,354 para baixo, então o comprimento é √(0,854² + 0,354²) = 0,92. Como as duas setas são iguais, a soma aponta bem no meio delas, 22,5° no sentido horário, que é metade dos 45° de uma amostra.

**O arquivo.** Compare o seu com o arquivo final. Ele manda o tom de cada faixa, mede o tamanho que chega e põe o botão em 1 ÷ esse tamanho.

**A outra caixa.** Um peso 1 vai 1 para a direita. O peso −1 é uma seta a 45° no sentido horário, virada ao contrário: 0,707 para a *esquerda* e 0,707 para *cima*. A soma vai 1 − 0,707 = 0,293 para a direita e 0,707 para cima. O comprimento é √(0,293² + 0,707²) = 0,77, como a lição 1 disse, e `degrees(atan2(-0.707, 0.293))` dá −67,5. Um número negativo no sentido horário quer dizer *anti*-horário, então o ponto da saída está na frente.
:::

## Na próxima ligação

Você ajustou também os botões da rota leste com a sua tabela, e agora as duas rotas soam nítidas. A padeira escreve sessenta quando alguém pede sessenta.

Aí uma clínica de audição, que faz exames pela sua linha, chega com uma boa notícia. Lá eles tocam um assobio puro de 5.000 Hz, um tom que muita gente de mais idade não consegue ouvir de jeito nenhum, e absolutamente todos os pacientes dizem que ouviram. É bom demais para ser verdade.

As suas rodas pararam em 4.000 Hz, onde o ponto dá meia volta por amostra. Em 5.000 Hz ele teria que girar mais do que isso. Então o que é que os pacientes andam ouvindo?
