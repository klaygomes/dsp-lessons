# O assobio que mudou de nota

## Boas notícias da clínica

O som que passa pela rota leste voltou a ficar nítido, e por umas duas semanas ninguém reclama de nada. Aí chegam notícias de uma clínica de audição, que faz exames pela sua linha. O paciente fica em casa com fones de ouvido, a clínica toca assobios de teste puros, uma altura de cada vez, e o paciente responde “sim, estou ouvindo” ou “não”. Nesta semana a própria fonoaudióloga liga para você e, pela voz, está radiante.

“Todos os pacientes ouvem o assobio de 5.000 Hz”, ela conta. “Até o seu Duarte, que há anos não ouve nem a campainha da própria casa!”

É bom demais para ser verdade. Muita gente perde primeiro os tons agudos quando envelhece, então você pede para ela conferir. Desta vez ela entrega a cada paciente um gerador de tons e pede: gire o botão até ficar igual ao que você ouviu. Todos param no mesmo lugar, só que não é em 5.000, e sim em **3.000 Hz.**

O que eles ouvem não é um 5.000 meio embaçado, nem um 5.000 fraquinho com um chiado por cima. É um 3.000 claro e firme. Ou seja, o seu Duarte, que talvez nem consiga ouvir 5.000 Hz, acabou de passar num teste com esse tom. Uma linha que some com um tom já é ruim, mas a sua troca um tom por outro, e ninguém percebe.

Quem foi? O assobio da clínica é mesmo de 5.000 Hz, e um medidor ligado direto no aparelho da clínica confirma. A sua caixa de reforço da lição 3 é linear e invariante no tempo, então, quando a saída estabiliza, ela não consegue transformar uma altura em outra. Nenhuma outra caixa da linha que cumpra essas duas promessas consegue fazer isso.

Só que repare onde as promessas começam. Elas falam de sistemas que recebem uma lista de números e devolvem outra. Antes de qualquer um deles entrar em ação, alguma coisa pega um *som* e monta a lista, e ninguém olhou para esse passo até agora.

## Entre uma amostra e outra, ninguém está olhando

O som no ar é uma ondulação suave de pressão. O alto-falante da clínica produz uma, e o microfone do telefone capta. Esse som, o que entrou no telefone antes da amostragem, a gente vai chamar de **tom verdadeiro**. É ele que o paciente devia receber.

O telefone não fica com a ondulação. Você sabe desde a lição 1 o que ele guarda: cada amostra é uma medida do som num instante. O número de amostras em um segundo é a **taxa de amostragem**, e na sua linha ela é de 8.000. Então, de uma olhada até a próxima, passa 1 ÷ 8.000 de segundo, que são 125 microssegundos. O que o som faz nesse meio-tempo? O telefone não faz a menor ideia, porque não está olhando. (Quem faz essa medição é o amostrador.)

[[diagram:sampler]]

O que sobra no final é uma lista de números. Essa lista é o que o telefone **guarda**, e nada além dela sobrevive à amostragem. Todas as caixas que você construiu trabalham na lista, e todos os programas que você ainda vai escrever para esta linha também. Nenhum deles chegou a conhecer o tom verdadeiro.

::: guess
Será que dois tons verdadeiros diferentes poderiam entregar ao telefone exatamente a mesma lista, amostra por amostra?
- Não, nunca: Parece mesmo impossível! Mas o telefone não vê nada entre as amostras. Será que duas ondas não poderiam discordar só nos intervalos?
- Só com volumes diferentes: Um tom mais forte dá números maiores, então a lista dele é diferente. Pense na altura.
+ Podem, sim: Isso, e é bom desconfiar nesse serviço.
---
Duas ondas que concordam em todas as amostras e só discordam nos intervalos dão a mesma lista, e o telefone nunca vê os intervalos. Além disso, as duas podem ter alturas bem distantes. Vamos procurar.
:::

## Vamos juntar os suspeitos

Você já tem tudo o que precisa desde a lição 3. Um tom é um ponto girando no sentido anti-horário numa roda, 360° × tom ÷ 8.000 por amostra, e a amostra é a posição do ponto da esquerda para a direita: na extrema direita vale +1, e na extrema esquerda, −1. (Nas palavras da lição 1, é o cosseno do ângulo do ponto.) Isso dá 45° para cada 1.000 Hz.

Esse par você já viu na lição 1, quando o tom de 5.000 Hz do amplificador se escondeu em 3.000, mas a explicação passou correndo. Para ver com calma, vamos pegar o suspeito, o assobio de 5.000 Hz, e colocar do lado dele um tom de 3.000 Hz como o que os pacientes encontraram. Os dois pontos começam na direita.

::: pencil
Anote as amostras de 0 a 4 de cada tom. O assobio avança 225° por amostra, o tom de 3.000 Hz avança 135°, e o único número chato de que você precisa é cos 45° = 0,71.

:::: answer Confira
| n | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| 5.000 Hz | 1 | −0,71 | 0 | 0,71 | −1 |
| 3.000 Hz | 1 | −0,71 | 0 | 0,71 | −1 |

É a mesma lista. Pode continuar até cansar, que as duas não se separam nunca. (Se um computador fizer dez mil amostras, ele até acha uma diferença, lá pela décima primeira casa decimal, mas isso é arredondamento dele.)
::::
:::

São dois tons com 2.000 Hz de distância, e o telefone não tem como saber qual deles ouviu. Desenhados como ondas, eles não se parecem em nada, e mesmo assim você vai ver os dois concordando.

[[diagram:same-dots]]

Esse é o defeito. Um tom como esse de 3.000 Hz se chama **alias**: um tom falso, mais grave, que dá as mesmas amostras que um verdadeiro, mais agudo.

Mas por que os pacientes recebem o falso, e não o verdadeiro? Na outra ponta, a linha transforma a lista em som outra vez. Ela só recebe a lista, então precisa de uma regra para escolher, e a regra é esta: de todos os tons que poderiam ter feito essas amostras, toque o grave, o que não passa de 4.000 Hz. Para qualquer tom que estava mesmo abaixo de 4.000 Hz, a escolha é certa, mas para o assobio ela é errada.

Esse tom, o mais grave que dá a lista, é o que a gente vai chamar de **tom guardado**. O telefone guarda só números, então dizer que ele guarda 3.000 Hz é um atalho.

## Mais de meia volta

Só que por que essas duas listas batem? Será que 5.000 e 3.000 são um par de sorte? A resposta está na roda.

As rodas da lição 3 paravam em 4.000 Hz, onde o ponto pula 180°, direto para o outro lado, a cada amostra. Ninguém disse que um tom precisa parar aí.

Veja quanto alguns tons giram o ponto entre uma amostra e a outra:

- 1.000 Hz: 45°
- 3.000 Hz: 135°
- 4.000 Hz: 180°, um bate e volta
- 5.000 Hz: 225°
- 7.000 Hz: 315°
- 8.000 Hz: 360°, uma volta inteira

O ponto do assobio gira 225° entre duas olhadas. Comece na direita, ande 225° no sentido anti-horário, e você para embaixo, à esquerda. O ponto de 3.000 Hz gira 135° e para em cima, à esquerda. Trace um eixo horizontal pelo centro da roda, e um lugar é o reflexo do outro nesse eixo: um em cima, outro embaixo, os dois exatamente à mesma distância para a esquerda. Uma amostra só lê da esquerda para a direita, por isso não consegue distinguir um do outro.

Isso não é coincidência, porque 360° − 225° = 135°. O ponto do assobio para 135° *antes* de completar a volta, então fica 135° abaixo do começo, enquanto o outro fica 135° acima. Depois de n amostras, são n × 135° para baixo contra n × 135° para cima. Avance passo a passo e veja os dois continuarem emparelhados.

[[diagram:mirror]]

Agora olhe para o ponto do assobio com os olhos do telefone. Ele aparece 135° no sentido horário a partir do começo, depois mais 135° no sentido horário, e assim por diante. **Um ponto que gira mais de meia volta por amostra, mas menos de uma volta inteira, parece um ponto mais lento girando para trás.** Girar para trás dá as mesmas amostras que girar para a frente, porque os lugares espelhados têm a mesma leitura. Na lição 3, a gente escolheu o sentido anti-horário mesmo sabendo que as amostras não distinguem os dois sentidos, e é aqui que isso pesa.

Então o problema começa onde o ponto gira mais de meia volta. **O limite de Nyquist**, que apareceu na lição 1, é a metade da taxa de amostragem, aqui 4.000 Hz, e os tons abaixo dele são guardados como são. Bem em cima dele é o fio da navalha, e mais adiante a gente vai olhar esse caso de perto.

Você provavelmente já viu tudo isso no cinema. O filme tira [24 fotos por segundo](https://en.wikipedia.org/wiki/Frame_rate). Digamos que a roda de um carro dê 23 voltas por segundo. Entre uma foto e a outra, ela completa 23 ÷ 24 de volta, ou 345°, que são 15° a menos que o círculo inteiro. Na tela, ela [se arrasta para trás](https://en.wikipedia.org/wiki/Wagon-wheel_effect), 15° por foto, uma volta preguiçosa por segundo, enquanto o carro dispara para a frente.

[[diagram:cinema]]

A câmera não borrou nada, só não olhou vezes suficientes.

## Mexa no tom verdadeiro

Agora quem gira o botão é você. O laboratório tem um tom verdadeiro que dá para arrastar de 0 a 8.000 Hz, uma roda que mostra onde o ponto é apanhado em cada amostra e um medidor do tom que o telefone guarda. O laboratório começa no nosso assobio.

Antes de o controle destravar, dê três palpites. Você tem uma roda e um espelho, o que é mais que suficiente.

[[lab]]

## Sobe, e depois desce

É isto que o laboratório mostra. O tom guardado sobe fielmente junto com o verdadeiro, até chegar a 4.000 Hz. Aí ele faz a curva, e cada passo *para cima* no tom verdadeiro vira um passo *para baixo* no guardado: no lugar de 4.500 o telefone guarda 3.500, no lugar de 7.000 guarda 1.000, e no lugar de 7.800, um ronco grave de 200. Em 8.000 Hz o ponto dá exatamente uma volta por olhada, então parece que nem se mexe, e o tom guardado desceu até 0.

::: guess
Antes de ver o desenho, use o padrão. Onde vai parar um tom verdadeiro de 6.000 Hz?
- 6.000 Hz: Nada acima de 4.000 Hz é guardado como é. Qual ponto mais lento cai nos lugares espelhados?
- 4.000 Hz: O limite de Nyquist é só onde o tom guardado faz a curva. Quanto 6.000 passa dele?
+ 2.000 Hz: Isso, são 2.000 acima do limite de Nyquist, então ele cai 2.000 abaixo. Na roda, 270° para a frente têm a mesma cara que 90° para trás.
---
Aqui estão a subida e a descida inteiras num desenho só.
:::

[[diagram:turn-round]]

::: /guess

Tem um jeito de levar esse sobe e desce inteiro na cabeça. Escreva os tons verdadeiros numa tira de papel e dobre a tira no limite de Nyquist, de modo que a parte acima de 4.000 volte por baixo. **Todo tom verdadeiro entre 4.000 e 8.000 Hz é guardado tão abaixo do limite de Nyquist quanto na verdade estava acima dele.** O assobio está 1.000 acima, então cai 1.000 abaixo: 3.000.

[[diagram:fold]]

Repare no que a dobra não faz. Ela não borra o tom nem o enfraquece. Ela pega o tom, inteirinho, e coloca em outro lugar.

## Tirando o assobio

Hora de consertar alguma coisa. O que você queria é uma caixa que deixe a voz passar e tire o assobio. O nome disso é filtro, e você já sabe descrever um: é a resposta em frequência da lição 3, um ganho para cada tom. Perto de 100% para os tons que você quer, e perto de 0% para os que não quer. O tom em que um filtro passa de manter para tirar é a **frequência de corte** dele. (Não confunda com o corte da lição 1, que achatava as amostras grandes demais.)

Nenhum filtro de verdade consegue despencar de 100% para 0% entre um hertz e o outro, por isso ele desce em rampa. O seu mantém tudo até 600 Hz abaixo da frequência de corte, deixa passar metade bem na frequência de corte e não deixa passar nada a partir de 600 Hz acima dela.

A chamada da clínica não está sozinha. Tem a voz de quem liga, que numa linha telefônica vai até mais ou menos [3.400 Hz](https://en.wikipedia.org/wiki/Voice_frequency). Tudo o que vai até aí a gente vai chamar de **faixa da voz**. Tem o assobio de 5.000 Hz. Além disso, um ventilador gasto na sala acrescenta um guincho fininho em 4.600 Hz. O guincho tem o mesmo tipo de problema que o assobio, e o problema tem nome: um tom entre 4.000 e 8.000 Hz **se dobra**. Ele é guardado tão abaixo do limite de Nyquist quanto na verdade estava acima. Então 4.600, que está 600 acima, é guardado em 3.400.

Será que isso ainda funciona quando os números são feios? Um tom de 4.600 Hz avança 207° por amostra, e 360° − 207° = 153°, que é o avanço de 3.400 Hz. Desta vez não tem nenhum 0,71 arrumadinho:

| n | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| 4.600 Hz | 1 | −0,89 | 0,59 | −0,16 | −0,31 | 0,71 |
| 3.400 Hz | 1 | −0,89 | 0,59 | −0,16 | −0,31 | 0,71 |

É uma bagunça, mas, com ângulos bonitos ou não, continua sendo a mesma lista.

Agora quem escolhe o lugar do filtro é você, porque nenhuma fórmula faz isso. O filtro pode ficar **antes** do amostrador, trabalhando no som, ou **depois** dele, trabalhando na lista. Experimente nos dois lugares e deslize a frequência de corte. A tarefa está cumprida quando todos os aliases estiverem fora da faixa da voz, e a voz mantiver pelo menos 90% de cada tom até 3.400 Hz.

[[lab-act2]]

::: broccoli
Não funcionou? Veja onde o filtro está antes de mexer na frequência de corte. Depois leia um medidor de cada vez: quanto de algum alias ainda está guardado, e quanto sobrou do tom mais agudo da voz. Se nenhuma frequência de corte deixa os dois medidores bons, o problema é o lugar do filtro.
:::

## Por que não dá para consertar depois

Será que um programa bem esperto não poderia olhar a lista, achar o 3.000 falso e levar o tom de volta para 5.000?

Não dá. Imagine que o seu programa receba as amostras de um tom de 3.000 Hz de verdade e as do assobio. O tom de verdade entrega a ele 1, −0,71, 0, 0,71, −1, e o assobio amostrado entrega exatamente os mesmos cinco números. O assobio era 2.000 Hz mais agudo, só que aquilo que fazia a diferença aconteceu entre as amostras, e ninguém anotou.

É o fim da ideia de resolver por software, e não é porque ninguém achou o truque ainda. Um programa recebe a lista e mais nada. Se entra a mesma lista, sai a mesma resposta. A não ser que alguém conte de fora qual tom estava lá de verdade, **só com as amostras é impossível desfazer um alias.**

::: romanesco
Tom que iria se dobrar tem que sumir *antes* da amostragem. Depois, não dá para separar o alias do tom de verdade que ele imita.
:::

Veja o que estava na lista da clínica, sem filtro em lugar nenhum.

[[diagram:voice-aliases]]

Por isso o filtro depois do amostrador não tinha como ganhar. Ele só encontra os aliases, em 3.000 e 3.400 Hz, sentados no meio dos tons da própria voz. Para tirar o alias do assobio com a sua rampa, a frequência de corte tem que ser de 2.400 Hz ou menos, e isso come a voz de 1.800 Hz para cima. Se a frequência de corte ficar perto do topo da voz, os dois aliases passam quase inteiros. Em qualquer ponto do meio, você perde um pedaço da voz e ainda fica com parte do alias do assobio.

Então o conserto tem que acontecer enquanto 5.000 Hz ainda é 5.000 Hz. Você tem dois jeitos de fazer isso.

**Amostrar mais rápido.** Com 16.000 amostras por segundo, o limite de Nyquist sobe para 8.000 Hz, e o assobio avança só 112,5° por amostra, bem menos que meia volta. Ele seria guardado como é. Só que todos os telefones e centrais da sua linha trabalham a 8.000, e não é uma mudança para fazer nesta semana.

**Filtrar primeiro.** Coloque o filtro entre o microfone e o amostrador. Ali ainda não existe número nenhum, então esse filtro não pode ser um programa. Ele é um pequeno circuito eletrônico que trabalha na tensão do som. A resposta em frequência vale para ele também: ele muda o tamanho e atrasa cada tom, como a rota leste fazia. O nome dele é [filtro anti-aliasing](https://en.wikipedia.org/wiki/Anti-aliasing_filter).

Ele também responde a uma pergunta que a lição 3 deixou em aberto: por que uma linha telefônica para antes dos 4.000 Hz? Porque nenhum filtro consegue descer de uma vez. Ele precisa de um trecho de tons para descer, e nesse trecho não pode ter voz. Por isso as linhas telefônicas só levam a voz até mais ou menos 3.400 Hz, o que ainda deixa a voz bem longe do fio da navalha. (Quem montou a sua linha respeitou os 3.400 e esqueceu o filtro, que era o motivo desse número.)

[[diagram:filter-first]]

A frequência de corte que resolve fica em 4.000 Hz, ou um tiquinho abaixo: de 3.900 a 4.000 no seu controle. Por que uma escolha tão apertada? Abaixo de 3.900, a rampa já leva mais de um décimo do tom mais agudo da voz. Acima de 4.000, um pouco do que vaza se dobra para *baixo* de 3.400, para dentro da voz.

Com a frequência de corte em 4.000, a rampa vai de 3.400 a 4.600. Então um tom verdadeiro entre 4.000 e 4.600 vaza mesmo, enfraquecido, e se dobra para algum ponto entre 3.400 e 4.000, acima da voz, onde não tem como cobrir uma palavra. O trecho entre 3.400 e 4.000 Hz serve para duas coisas: ali começa a descida do filtro, e ali vão parar os vazamentos dobrados. (Não é perfeito. Um tom forte de 4.200 Hz ainda passaria como um 3.800 falso e fraco. Um filtro mais íngreme deixa vazar menos.)

Com o filtro no lugar, a clínica toca 5.000 Hz e os pacientes não ouvem nada. Essa é a resposta honesta: a sua linha não consegue levar essa altura, e agora ela diz isso.

## A dobra também mexe no ponto de partida

Até aqui, todo ponto começou na direita. Um assobio de verdade não começa sempre na direita. A lição 3 deixou você colocar o ponto em qualquer lugar em n = 0, então vamos mudar os dois de lugar.

::: guess
O ponto de 5.000 Hz e o ponto de 3.000 Hz começam os dois no *alto* da roda. As listas deles ainda batem?
- Batem, sim: É o que parece mais natural esperar. Mas experimente a amostra 1. Onde ficam 90° + 225° e 90° + 135°?
+ Não, uma fica positiva e a outra negativa: Isso mesmo. Os dois lugares não são mais espelho um do outro. Eles ficam frente a frente, um à esquerda e outro à direita.
- Não, ficam com alturas diferentes: Cada lista continua balançando no mesmo ritmo, então a altura não mudou. Olhe se a amostra 1 é positiva ou negativa.
---
Em n = 1, o ponto do assobio está em 315°, embaixo à direita, e o ponto de 3.000 Hz está em 225°, embaixo à esquerda. Então um marca 0,71, e o outro, −0,71.
:::

Então não basta os dois começarem juntos. O tom de 3.000 Hz que bate mesmo com o assobio que começa no alto é o que começa **embaixo**:

| n | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| 5.000, no alto | 0 | 0,71 | −1 | 0,71 | 0 |
| 3.000, embaixo | 0 | 0,71 | −1 | 0,71 | 0 |

::: /guess

O que uma dobra faz, então, com o ponto de partida? A resposta está no mesmo espelho. Pegue qualquer lugar da roda e reflita no eixo horizontal: ele vai de cima para baixo, mas a leitura da esquerda para a direita não se mexe. Então você pode refletir a *viagem inteira* do assobio sem mudar nenhuma amostra. Acontecem duas coisas com ela:

- O giro se inverte. 225° no sentido anti-horário viram 225° no sentido horário, que param nos mesmos lugares que 135° no sentido anti-horário. Isso é um ponto de 3.000 Hz.
- O ponto de partida também é refletido. Um começo acima do eixo vai para a mesma distância abaixo dele.

Experimente um começo 30° acima da direita. A próxima amostra do assobio fica em 30° + 225° = 255°. O parceiro dele começa 30° *abaixo* da direita e gira 135°, o que o leva a 105°. Esses dois lugares são o reflexo um do outro, e os dois marcam −0,26.

A regra para essa faixa é esta. **Um tom entre 4.000 e 8.000 Hz é guardado como 8.000 menos a frequência dele, com o mesmo tamanho, e com o ângulo de partida virado de cima para baixo.** Se começou no alto, é guardado como se tivesse começado embaixo. A extrema direita e a extrema esquerda são o reflexo de si mesmas, e como até aqui todo ponto começava na direita, essa virada não aparecia.

## Bem em cima do limite de Nyquist

Agora vamos ao fio da navalha. Um tom verdadeiro de exatamente 4.000 Hz avança meia volta por amostra. Comece na direita, e ele guarda 1, −1, 1, −1, um bate e volta limpo, de tamanho cheio. O que acontece se o mesmo tom começar em outro instante? Descubra.

[[knife-lab]]

É um comportamento estranho para um tom. A altura é a mesma, o volume é o mesmo, e quanto dele chega à lista depende da hora em que o telefone resolveu olhar. Meia volta para a frente e meia volta para trás são o mesmo pulo, então o tom cai em cima do próprio reflexo, e os dois podem se somar ou se anular.

Acima de 0 Hz e abaixo do limite de Nyquist, um tom não consegue se esconder assim. O ponto dele pode nunca acertar as extremidades, e pode até ficar voltando sempre aos mesmos poucos lugares. Mas você sabe quanto ele gira. Como você sabe o giro, a amostra 0 dá a parte esquerda-direita do começo, e com a amostra 1 dá para calcular a parte de cima para baixo. Pitágoras dá o tamanho, como na lição 3. A conta da amostra 1 só falha quando o pulo é de exatamente meia volta, de volta nenhuma ou de uma volta inteira.

## Até lá em cima

Por que parar em 8.000? Uma volta inteira entre duas olhadas é invisível, então tire quantas quiser. 9.000 Hz é uma volta e 45°, por isso é guardado como 1.000. 13.000 Hz é uma volta e os 225° do assobio, por isso é guardado como 3.000.

[[diagram:zigzag]]

A subida e a descida se repetem para sempre. O atalho é este: a frequência guardada é a distância até o múltiplo de 8.000 mais próximo.

::: formula
\[ \text{guardado} = \part{size}{\Big|\, \part{rest}{f - \part{multiple}{8000 \times \part{laps}{\text{round}\big(\part{turns}{\tfrac{f}{8000}}\big)}}} \,\Big|} \]

```python
f = 13000
laps = <<laps|round(<<turns|f / 8000>>)>>
rest = <<rest|f - <<multiple|8000 * laps>>>>
print(<<size|abs(rest)>>)
```

```text
3000
```

- turns: Quantas voltas o ponto dá entre uma amostra e a outra.
  Here: 13.000 ÷ 8.000 = 1,625 volta.
- laps: Arredonde para voltas inteiras, porque essas ninguém vê.
  Here: 2.
- multiple: De volta para hertz. Este é o múltiplo de 8.000 mais próximo.
  Here: 2 × 8.000 = 16.000.
- rest: O que sobra depois de tirar as voltas inteiras. Pode dar negativo, e aí o ponto parece andar para trás.
  Here: 13.000 − 16.000 = −3.000.
- size: A altura é a distância até o múltiplo, não importa para que lado.
  Here: 3.000 Hz.
- all: Tire as voltas inteiras, e o que sobra é o tom que o seu telefone guarda.
:::

O ângulo de partida depende do lado em que esse múltiplo fica. 9.000 está *acima* de 8.000: você só tirou uma volta, e o começo continua onde estava. 13.000 está *abaixo* de 16.000: o ponto anda para trás, como o do assobio, então o começo vira.

Quando o tom cai bem em cima de um múltiplo, como 8.000 ou 16.000, todas as amostras repetem a primeira. Se começa na direita, um tom verdadeiro de furar o ouvido vira 1, 1, 1, 1, uma constante que ninguém consegue ouvir. Se começa no alto, vira uma fileira de zeros.

## Por que a dobra é exata

Você viu a dobra funcionar com um punhado de tons. Ela funciona com todos, e a prova é curta, porque é a roda escrita em fórmulas.

::: cauliflower
Abaixo há duas provas. A primeira é a própria regra da dobra. A segunda mostra que, abaixo do limite de Nyquist, não tem o que confundir. As duas podem esperar, se o assobio já cansou você.
:::

::: fold A regra da dobra, passo a passo, com as letras do livro
**Teorema.** Amostre o tom \(A\cos(2\pi f t + \theta)\), com \(f \ge 0\), 8.000 vezes por segundo. Seja \(8000k\) um múltiplo inteiro de 8.000 que esteja o mais perto possível de f, e seja \(r = f - 8000k\). Então, para todo n, as amostras são as de um tom de \(|r|\) Hz, do mesmo tamanho A, com ângulo de partida \(\theta\) se \(r \ge 0\) e \(-\theta\) se \(r < 0\).

As letras seguem Alan V. Oppenheim e Ronald W. Schafer, *Discrete-Time Signal Processing* (1989), capítulo 3. Uma volta inteira se escreve \(2\pi\) em vez de 360°, e t é o tempo em segundos.

*Prova.*

::: steps
A amostragem lê o tom verdadeiro nos instantes \(t = nT\), com \(T = 1/8000\) de segundo:
\[ x[n] = x_c(nT). \]
Why: é isso que uma amostra é. O livro escreve \(x_c\) para o som contínuo, com parênteses, e \(x\) para a lista, com colchetes.

Para o nosso tom, isso é
\[ x[n] = A\cos(\omega n + \theta), \qquad \omega = 2\pi \times \frac{f}{8000}. \]
Why: coloque \(t = n/8000\) em \(2\pi f t\). Esse \(\omega\) é o passo do ângulo por amostra da lição 3.

Tire k voltas inteiras do passo do ângulo por amostra:
\[ x[n] = A\cos\Big(2\pi \frac{r}{8000}\, n + \theta\Big). \]
Why: o que você tirou foi \(2\pi k n\), e como k e n são números inteiros, isso é um número inteiro de voltas.

Se \(r \ge 0\), pode parar. Este é um tom de r Hz com ângulo de partida \(\theta\).
Why: ele já está nesse formato.

Se \(r < 0\), então
\[ x[n] = A\cos\Big(2\pi \frac{|r|}{8000}\, n - \theta\Big). \]
Why: \(\cos(-a) = \cos a\). Uma roda girando para trás tem as mesmas leituras que uma girando para a frente a partir do começo refletido.
:::

O múltiplo mais próximo nunca fica a mais de 4.000 de distância, então \(|r| \le 4000\): todo tom cai entre 0 e o limite de Nyquist. (Se f estiver bem no meio de dois múltiplos, qualquer um dos dois dá as mesmas amostras.) \(\blacksquare\)

Para o assobio, \(\omega = 5\pi/4\). Tirando uma volta, fica \(-3\pi/4\), e \(\tfrac{3\pi}{4} \div 2\pi \times 8000 = 3000\) Hz. Aqui está a volta que você tira, desenhada para um tom de 9.000 Hz.

[[diagram:full-lap]]
:::

::: fold Por que, abaixo do limite de Nyquist, uma lista pertence a um som só
A dobra diz quais tons *dividem* uma lista. Será que dois sons que ficam abaixo do limite de Nyquist também poderiam dividir uma? Se pudessem, nem o filtro salvaria você.

**Teorema.** Pegue dois sons, cada um deles uma soma de uma quantidade finita de tons constantes, com frequências a partir de 0 e menores que 4.000 Hz (o próprio 4.000 fica de fora). Se as amostras dos dois são iguais para todo n, eles são o mesmo som.

*Prova.* O truque é usar a regra dos vizinhos, da lição 1, como uma peneira.

::: steps
Subtraia um som do outro e chame a diferença de D.
Why: tons de mesma altura somados dão um tom só dessa altura (as setas da lição 3), então D é uma soma de tons com alturas todas diferentes, e toda amostra de D é 0. A gente precisa mostrar que cada um desses tons é mudo.

Escolha em D um tom j, com número dos vizinhos \(c_j = 2\cos\omega_j\), e monte uma lista nova:
\[ w[n] = D[n+1] + D[n-1] - c_j\, D[n]. \]
Why: D é só zeros, então w também é só zeros.

Em w, o tom j sumiu, e todos os outros tons k continuam lá, multiplicados por \(c_k - c_j\).
Why: pela regra dos vizinhos, os dois vizinhos de um tom somam \(c_k\) vezes a amostra do meio.

Nenhum multiplicador \(c_k - c_j\) é 0.
Why: de 0° a 180° o cosseno só desce, então alturas diferentes nesse intervalo têm números dos vizinhos diferentes.

Peneire todos os tons menos um, que vamos chamar de m. O que sobra é o tom m vezes um número que não é 0, e isso é só zeros. Então o tom m não tem nada além de amostras zeradas.
Why: cada peneirada tira um tom e só muda o tamanho dos outros.

Então o tom m é mudo.
Why: acima de 0 Hz, as amostras 0 e 1 dele dizem \(A\cos\theta = 0\) e \(A\cos(\omega_m + \theta) = 0\), e daí sobra \(A\operatorname{sen}\omega_m\operatorname{sen}\theta = 0\). Como \(\operatorname{sen}\omega_m\) não é 0, tanto \(A\cos\theta\) quanto \(A\operatorname{sen}\theta\) são 0, e portanto \(A = 0\). Em 0 Hz, o tom é a constante \(A\cos\theta\), que é 0.
:::

Então D é silêncio. \(\blacksquare\)

O último passo é onde os 4.000 Hz ficam de fora. Ali, \(\operatorname{sen}\omega\) é 0, e \(A\cos\theta = 0\) não diz nada sobre A: é o ponto que começa no alto.
:::

A ideia vai muito além de somas de alguns tons. **Se tudo o que há num som fica abaixo da metade da taxa de amostragem, as amostras dele, todas elas, determinam o som.** Esse é o [teorema da amostragem](https://en.wikipedia.org/wiki/Nyquist%E2%80%93Shannon_sampling_theorem). Você tem a prova para somas de tons. Para sons em geral, por enquanto fica na base da confiança.

## Um tom errado, mas nada borrado

Pense numa foto com poucos pixels. Você perde detalhe, e ela fica com um aspecto grosseiro. Então amostras de menos também deveriam deixar o assobio áspero, ou abafado, ou fraco, certo? É um palpite sensato, e está completamente errado. Um tom sozinho acima do limite de Nyquist não vira uma versão piorada de si mesmo. Ele vira um tom diferente, perfeitamente limpo, porque as amostras dele *são* as amostras de um tom limpo. (Em exatamente 4.000, 8.000, 12.000 Hz e assim por diante, o tamanho pode mudar com o começo, como você viu, mas o som continua sem ficar áspero.)

Foi isso que deixou o defeito tão traiçoeiro. Um assobio com som de coisa quebrada teria sido denunciado na primeira manhã. O som deste era perfeito, então ninguém tinha motivo para reclamar.

## Resumindo

::: recap
- O **tom verdadeiro** é o som antes da amostragem. O telefone olha para ele 8.000 vezes por segundo, que é a **taxa de amostragem**, e **guarda** a lista de amostras.
- Um tom gira o ponto 360° × tom ÷ 8.000 por amostra.
- **O limite de Nyquist** é a metade da taxa de amostragem, 4.000 Hz. Os tons abaixo dele são guardados como são.
- Um tom acima do limite de Nyquist é guardado como um **alias**, à distância dele até o múltiplo de 8.000 mais próximo: 5.000 vira 3.000.
- Um giro entre meia volta e uma volta inteira por amostra tem a cara de um ponto mais lento andando para trás, por isso a dobra também pode virar o ângulo de partida.
- Só com as amostras não dá para desfazer um alias. Filtre antes de amostrar.
:::

## Antes de seguir, dê um palpite

::: fold Um tom verdadeiro pode ser guardado mais agudo do que é de verdade?
Não. A frequência guardada é a distância até o múltiplo de 8.000 *mais próximo*, e 0 também é um múltiplo. Então ela nunca passa da distância até 0, que é a própria frequência verdadeira.
:::

::: fold Uma linha tira 16.000 amostras por segundo. O que ela guarda de um tom de 11.000 Hz?
5.000 Hz. Agora o limite de Nyquist é 8.000, e o tom está 3.000 acima dele, então cai 3.000 abaixo. É a mesma dobra, numa tira mais comprida.
:::

::: fold Um tom de 1.000 Hz e um de 7.000 Hz, com o mesmo volume, começam os dois no alto. O telefone guarda silêncio. Como?
7.000 Hz fica 1.000 antes de 8.000, então é guardado em 1.000 Hz com o começo virado: um tom de 1.000 Hz que começa embaixo. Cada amostra dele é o exato contrário da amostra do tom de 1.000 Hz de verdade, e a soma das duas listas é só zeros.
:::

## Achou o bug?

Um amigo escreve uma função que diz onde qualquer tom vai ser guardado. Para o assobio, ela acerta. O que o seu amigo deixou passar?

```python
def stored(hz):
    if hz > 4000:
        return 8000 - hz
    return hz

print(stored(5000), stored(13000))
```

::: fold Mostra aí
O programa imprime `3000 -5000`. A segunda resposta devia ser 3.000. A função dobra uma vez e não tira as voltas inteiras antes. Comece com `m = hz % 8000` e depois devolva `min(m, 8000 - m)`.
:::

## Agora é com você

1. Um tom de 6.600 Hz começa com o ponto no alto. O que é guardado: qual frequência, e começando onde?
2. Pegue o arquivo inicial, lá no alto desta página, e rode. Um assobio e um guincho caem dentro da voz. Tire os dois, e mantenha o tom de 3.400 Hz da voz com 90% ou mais.
3. O carro do cinema acelera, e a roda dele agora dá 25 voltas por segundo. O que a tela mostra?

::: fold Confira
**O primeiro.** 1.400 Hz, porque 8.000 − 6.600 = 1.400, e o começo vira para baixo.

**O arquivo.** Compare o seu com o arquivo final. Ele passa o som pelo filtro antes do amostrador, com uma frequência de corte de 3.950 Hz.

**A roda.** Entre uma foto e a outra, ela agora dá 25 ÷ 24 de volta: uma volta inteira, que é invisível, e mais 15°. Ela se arrasta *para a frente*, uma volta por segundo.
:::

## Na próxima ligação

O filtro entra na linha. A clínica toca 5.000 Hz, e desta vez ninguém ouve, nem o seu Duarte. A fonoaudióloga risca esse assobio do exame por telefone e pede que o seu Duarte vá à clínica fazer o teste pessoalmente, porque ali ficar sem resposta é muito melhor que anotar uma errada.

Depois a empresa conecta a sua linha a uma linha nova de banda larga, que trabalha com 16.000 amostras por segundo e leva vozes com tons de até quase 8.000 Hz. Para juntar as duas, você precisa mudar a taxa de amostragem, então constrói uma ponte entre elas. No segundo dia, um cliente liga: tem um fantasma atrás de toda voz que atravessa a ponte, uma segunda voz, acima de 4.000 Hz, onde ninguém estava falando.

De onde vem essa segunda voz?
