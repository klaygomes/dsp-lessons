# O fax que sai borrado

## Um fax que nunca passa

Ninguém mais ouve o *tim*, e o próximo chamado é o do fax do cartório, que está tentando mandar uma única página desde cedo. Já foram dezessete tentativas, e em todas a máquina imprime um comprovante escrito ERRO.

Você já fez um teste rápido e todos os tons chegavam, mas a primeira suspeita continua sendo o filtro notch, então vale olhar os números. Você trouxe os polos dele para dentro, para 0,85, e com isso ele ficou mais largo do que era. Será que ele está removendo algum dos tons de que o fax precisa? Os tons do fax ficam entre 1.000 e 1.800 Hz, então você manda um de cada vez, agora medindo o tamanho. Todos chegam: o de 1.000 Hz com 98,7% do tamanho, o de 1.500 Hz com 93%, e até o de 1.800 Hz, o mais próximo do notch, com 70%. Isso é mais do que suficiente para um fax, então o problema não está no tamanho.

Esta é a regra que está rodando na sua linha, a do polo com raio 0,85:

```
output[n] =
    0.861 × (input[n] + input[n - 2])
    - 0.7225 × output[n - 2]
```

(0,7225 é 0,85 × 0,85, e 0,861 é (1 + 0,7225) ÷ 2, o que mantém 0 Hz em 100%.)

De que mais um fax precisa? O manual conta. O fax manda a página em **rajadas** curtas de tom, uma atrás da outra, e precisa que os tons da faixa dele cheguem com **no máximo 1,5 amostra de diferença entre si**, o que dá cerca de 0,19 milissegundo. A distância entre o tom que chega por último e o que chega primeiro a gente vai chamar de **espalhamento**, e a 1,5 amostra que o fax aceita é a **tolerância** dele.

Então você grava o que sai na outra ponta. As rajadas entraram uma logo atrás da outra, sem se sobrepor. As de baixo da faixa saem quase na hora. Já as de cima saem atrasadas, com o rabo deitado em cima da rajada seguinte. Onde duas rajadas se sobrepõem, a máquina que recebe não sabe onde uma termina e a outra começa. É isso que deixa o fax **borrado**.

[[diagram:smear]]

A lição 3 contou que uma linha linear e invariante no tempo faz duas coisas com cada tom: muda o tamanho e atrasa. Os tamanhos você já conferiu. Agora é a vez dos atrasos.

## O que a roda diz sobre o tempo

A ferramenta para isso você já tem. Um tom é um ponto que gira no sentido anti-horário, 360° × tom ÷ 8.000 por amostra, e o valor da amostra é quanto o ponto está para a direita (ou para a esquerda) do centro. Isso dá 45° para cada 1.000 Hz, então 1.800 Hz gira 81° por amostra.

Um filtro devolve o mesmo tom, girando na mesma velocidade, mas com duas mudanças. O **ganho** encolhe ou aumenta a roda. A **fase** puxa o ponto para trás: ela diz quantos graus o ponto da saída está atrás do ponto da entrada. O que é mais antigo fica no sentido horário, então uma saída atrasada aparece, no sentido dos ponteiros do relógio, atrás de onde estaria uma saída sem atraso.

[[diagram:wheel-phase]]

Em 1.800 Hz, o ponto do seu notch vem 45,5° atrás, e uma amostra de giro são 81°. Então as ondulações do tom (vou chamar de ondinhas) estão atrasadas 45,5 ÷ 81 = 0,56 amostra. De modo geral, para um tom constante,

> atraso em amostras = fase ÷ giro por amostra.

(Os livros chamam isso de [atraso de fase](https://en.wikipedia.org/wiki/Group_delay_and_phase_delay). Tem um porém, que você conheceu na lição 3: um tom sozinho não sabe contar voltas inteiras, porque 90° de atraso e 450° de atraso têm a mesma cara. Por isso a gente sempre conta a fase de 0 Hz para cima, deslizando o tom devagar, sem nunca deixar que ela pule uma volta.)

Então uma fase de 90° quer dizer uma amostra de atraso em 2.000 Hz, e duas amostras em 1.000 Hz, onde o ponto gira com metade da velocidade. Guarde bem essa regra. Ela é verdadeira, e daqui a pouco vai dar uma resposta completamente enganosa sobre o fax.

## Todo mundo três amostras atrasado

Antes de chegar ao notch, experimente a regra em filtros dos quais você já sabe a resposta. O mais simples é `output[n] = input[n - 3]`, que só espera. Enquanto ele espera, o ponto de cada tom anda três passos, então a saída fica três passos de giro para trás:

| Hz | giro | fase | fase ÷ giro |
|---|---|---|---|
| 500 | 22,5° | 67,5° | 3 |
| 1.000 | 45° | 135° | 3 |
| 2.000 | 90° | 270° | 3 |

A fase não é igual para todos, e nem devia ser. Se o tom dobra, a fase dobra. É essa a cara que “todo mundo três amostras atrasado” tem nas rodas.

Agora um velho conhecido, a média da lição 6, `(input[n] + input[n - 1]) / 2`. Você leu a fase dela em 500 Hz num ponto do meio: 11,25°, e esse tom gira 22,5° por amostra. Em 1.500 Hz são 33,75° para um giro de 67,5°, e em 3.000 Hz são 67,5° para um giro de 135°. Dá sempre meia amostra.

Faça o gráfico da fase de qualquer um desses dois filtros contra o tom, e sai uma reta que passa pelo zero. Isso tem nome. Um filtro de **fase linear** tem uma fase que cresce na proporção do tom, o que é o mesmo que dizer que ele atrasa todos os tons pelo mesmo número de amostras. Ele até pode mudar os tamanhos (a média com certeza muda), mas nunca separa os tons no tempo. Um fax não teria do que reclamar.

::: cauliflower
Uma nota de rodapé, que você pode pular por enquanto. Onde o ganho de um filtro passa por zero, a fase dele pode saltar 180°: dali em diante o tom sai de ponta-cabeça. Uma reta com saltos assim ainda conta como fase linear, porque os pedaços dos dois lados sobem com a mesma inclinação. (Mais abaixo você vai ver por que é isso que conta.)
:::

## A fase lida nos segmentos

O seu notch não é uma simples espera, então não dá para contar quantos passos o ponto anda. Como descobrir a fase dele?

Você já faz o desenho certo para o ganho: segmentos de reta que vão de cada zero e de cada polo até o ponto do tom, no círculo unitário. A lição 6 comparou os **comprimentos** desses segmentos. Os mesmos segmentos dão a fase, pela **direção** de cada um. Fique em cima do polo ou do zero, olhe para o ponto do tom e meça o ângulo no sentido anti-horário a partir de “apontando para a direita”. Aí,

> fase = soma das direções dos segmentos dos polos, menos a soma das direções dos segmentos dos zeros.

Os polos contam com mais, e os zeros com menos. O seu notch tem polos com raio 0,85 bem para cima e bem para baixo, e zeros no alto e embaixo do círculo. Aqui estão os quatro segmentos, olhando para 1.000 Hz, que mora em 45°.

[[diagram:phase-lines]]

| segmento que sai do | direção | soma |
|---|---|---|
| polo de cima | −11,4° | −11,4° |
| polo de baixo | +65,6° | +65,6° |
| zero do alto | −22,5° | +22,5° |
| zero de baixo | +67,5° | −67,5° |
| fase | | 9,2° |

Então 1.000 Hz fica 9,2° atrás.

::: fold Por que as direções dão a fase
A lição 6 escreveu um filtro como um número vezes um fator para cada zero, dividido por um fator para cada polo. Para o seu notch,

\[ H(z) = 0{,}861 \cdot \frac{(z - j)(z + j)}{(z - 0{,}85j)(z + 0{,}85j)} \]

*Prova.* Tome z no ponto do círculo onde está o seu tom.

::: steps
Cada fator, como \(z - j\), é a seta que vai daquele zero ou polo até o ponto do tom.
Why: é o que se soma a j para chegar em z.

O ângulo de H é a soma dos ângulos das setas dos zeros, menos a soma dos ângulos das setas dos polos.
Why: quando você multiplica pontos, os ângulos se somam, e quando divide, eles se subtraem. O 0,861 é um número positivo, com ângulo 0.

A fase conta quanto a saída fica para trás, então ela é o ângulo de H trocando mais por menos: polos menos zeros.
Why: o ângulo de H é contado no sentido anti-horário, e “ficar para trás” é no sentido horário.
:::

É essa a regra. \(\blacksquare\) Pode ser preciso somar ou tirar voltas inteiras, para que a fase comece em 0° em 0 Hz e nunca pule uma volta. Para o notch, e para o passa-tudo mais abaixo, a regra é só essa. Já o atraso puro e a média têm polos escondidos no centro, e os segmentos deles entram na conta.
:::

Faça o mesmo por toda a faixa do fax e você tem a tabela de fases do notch:

| Hz | giro | fase | fase ÷ giro |
|---|---|---|---|
| 1.000 | 45° | 9,2° | 0,20 |
| 1.250 | 56,25° | 13,6° | 0,24 |
| 1.500 | 67,5° | 21,3° | 0,31 |
| 1.650 | 74,25° | 29,7° | 0,40 |
| 1.750 | 78,75° | 39,0° | 0,50 |
| 1.800 | 81° | 45,5° | 0,56 |

Ponha os três filtros no mesmo gráfico e a diferença aparece na hora. O atraso puro e a média são retas feitas com régua. Já o notch vai se arrastando e depois dispara para o teto.

[[diagram:linear-phase]]

Então a fase dele não é linear. Mas veja o tamanho do problema. A última coluna vai de 0,20 a 0,56 amostra. A diferença é de mais ou menos um terço de amostra, 0,045 milissegundo, e o fax aceita uma e meia. Será que o notch é inocente?

Mande uma rajada de cada vez por ele e veja. Antes de mandar a rajada, o laboratório quer saber quanto atraso você espera para uma rajada em 1.650 Hz.

[[lab]]

## O que a tabela não contou

A tabela não mostrava isso. Uma rajada em 1.000 Hz sai 0,31 amostra atrasada, um pouco mais que o 0,20 das ondinhas dela. Já uma rajada em 1.800 Hz sai **3,24 amostras atrasada**. Não é 0,56, é quase seis vezes isso.

Afinal, qual vale? O tom de 1.800 Hz está atrasado meia amostra ou três?

Valem os dois, porque eles medem coisas diferentes. As ondinhas dentro da rajada estão mesmo só 0,56 amostra atrás. Mas uma rajada também tem um **formato**: ela cresce, se mantém e vai sumindo. É esse formato que o fax lê para achar onde cada rajada começa e termina, e o formato tem um atraso próprio.

Então uma rajada em 1.800 Hz não é simplesmente “um tom de 1.800 Hz”? Não exatamente. Um tom é um ponto numa roda, girando para sempre. Uma coisa que começa e para é feita desse tom mais os vizinhos dele, um pouco acima e um pouco abaixo, e quanto mais curta a rajada, mais espalhada é essa turma. (Por enquanto, aceite isso sem demonstração.)

[[diagram:burst-tones]]

Cada rajada, então, é uma turma inteira de tons próximos, e o notch dá a cada um deles uma fase própria. Para ver o que isso faz com o formato, pegue a menor turma que existe: dois.

## Dois tons fazem uma onda de volume

Toque 1.700 Hz e 1.800 Hz juntos. Ora eles se alinham e se somam, ora puxam para lados opostos e se cancelam, então a soma fica forte, depois fraca, depois forte outra vez. (Quem toca violão [afina ouvindo isso](https://en.wikipedia.org/wiki/Beat_%28acoustics%29).) A gente vai chamar esse sobe e desce de **onda de volume**. É a menor rajada que dá para montar: um formato com ondinhas por dentro.

Na roda, isso é uma perseguição. O ponto de 1.700 Hz gira 76,5° por amostra e o de 1.800 Hz gira 81°, então a cada amostra o mais rápido ganha 4,5°. Quando os dois apontam para o mesmo lado, a onda de volume está no pico. Depois de 80 amostras, o ponto mais rápido está uma volta inteira na frente (80 × 4,5° = 360°), e os dois se alinham de novo. Então aparece uma onda de volume a cada 80 amostras, e uma delas cai na amostra 1.600.

Agora mande a dupla pelo notch:

| pelo notch | 1.700 Hz | 1.800 Hz |
|---|---|---|
| fase | 33,9° | 45,5° |
| atraso das ondinhas, em amostras | 0,44 | 0,56 |

::: pencil
O notch puxou os dois pontos para trás em quantidades diferentes. Na outra ponta, onde vai parar o pico da onda de volume que ficava na amostra 1.600? Você tem as duas fases e sabe que o ponto mais rápido ganha 4,5° por amostra.

:::: answer Confira
Na amostra 1.600, os pontos da entrada se alinham. Os da saída não: o ponto de 1.800 Hz foi puxado 45,5° − 33,9° = 11,6° mais para trás que o de 1.700 Hz. Ele precisa recuperar esses 11,6° antes que os dois se alinhem:

\[ 11{,}6° \div 4{,}5° \text{ por amostra} = 2{,}58 \text{ amostras} \]

Então o pico da onda de volume chega 2,58 amostras atrasado, enquanto cada ondinha dentro dele atrasa só mais ou menos meia amostra. Rode o filtro amostra por amostra e é isso que aparece: o pico cai em 1.602,58.
::::
:::

[[diagram:catch-up]]

Faça o mesmo longe do notch, com 1.000 e 1.100 Hz. As fases são 9,2° e 10,7°, com só 1,5° de diferença, e o ponto mais rápido ganha outra vez 4,5° por amostra. Essa onda de volume atrasa apenas 0,34 amostra. Lá embaixo, o formato quase não sai do horário.

::: fold O notch encolhe os dois tons de jeitos diferentes. Isso muda o pico de lugar?
Não, e o motivo é este. Para quem olha do ponto mais lento, o mais rápido dá uma volta a cada 80 amostras. A soma é a mais comprida quando os dois apontam para o mesmo lado, sejam quais forem os comprimentos.

Depois do notch, os comprimentos são 0,83 e 0,70, e o ângulo entre os pontos na amostra n é 4,5°·n − 11,6°. A soma de duas setas de comprimento fixo é a maior possível quando esse ângulo é 0, ou seja, em n = 2,58 (e a cada 80 amostras depois disso). A diferença de comprimento só faz com que a parte fraca da onda de volume não desça mais até zero.
:::

## Atraso de grupo: a inclinação da fase

O atraso da onda de volume sai de uma divisão: uma diferença de fase por uma diferença de giro. No gráfico da fase, isso é a inclinação com que a curva sobe entre 1.700 e 1.800 Hz. Aproxime os dois tons, e a reta que passa pelos dois pontos vai se inclinando até só encostar na curva. A inclinação dela nesse ponto é o número que você quer.

Esse número tem nome, e dá para [procurar por ele](https://en.wikipedia.org/wiki/Group_delay_and_phase_delay). O **atraso de grupo** (*group delay*) de um filtro em um tom é quantas amostras atrasada chega uma rajada feita de tons próximos dele. Ele é igual à inclinação da fase ali: a diferença de fase entre dois tons muito próximos, dividida pela diferença de giro.

[[diagram:group-delay]]

::: pencil
Um filtro tem fase de 40° em 1.000 Hz e de 49° em 1.100 Hz. Qual é, mais ou menos, o atraso de uma rajada em 1.050 Hz? E o atraso das ondinhas dela, se a fase ali é de 44,5°?

:::: answer Confira
Os giros são 45° e 49,5°, com 4,5° entre eles, então a rajada atrasa cerca de 9 ÷ 4,5 = 2 amostras. O tom de 1.050 Hz gira 47,25° por amostra, então as ondinhas atrasam 44,5 ÷ 47,25 = 0,94 amostra. O filtro é o mesmo, o tom é o mesmo, e as duas respostas estão certas.
::::
:::

::: romanesco
Fase ÷ giro diz quando as ondinhas chegam. A inclinação da fase diz quando o formato chega. Numa espera pura, os dois números são iguais, e é por isso que é tão fácil confundir um com o outro.
:::

Um cuidado: “uma rajada chega com este atraso” é exato no limite, e muito bom para uma rajada comprida e suave. “Comprida” quer dizer que a turma de tons dela é estreita o bastante para o ganho ficar igual e a curva da fase ficar reta de um lado ao outro da turma. As rajadas de teste dos dois laboratórios têm 240 amostras, e no primeiro os formatos ficam a poucos centésimos de amostra do que a inclinação prevê.

::: fold Comprida quanto?
Aqui está o ponto em que o formato de uma rajada em 1.800 Hz sai do seu notch, medido no ponto mais alto, para várias durações de rajada:

| rajada, em amostras | 30 | 40 | 80 | 240 |
|---|---|---|---|---|
| o pico dela chega | 0,74 adiantado | 1,97 atrasado | 3,22 atrasado | 3,24 atrasado |

De 80 amostras (10 ms) para cima, o que vale é o atraso de grupo. Uma rajada de 30 amostras é feita de tons tão distantes uns dos outros que o notch dá tamanhos muito diferentes para as partes dela, e o formato sai torto: o pico chega até adiantado, enquanto o grosso da rajada continua atrasado. O atraso de grupo é o número certo para rajadas cujos tons ficam bem juntos, e uma boa aproximação para as outras.
:::

::: fold O mesmo raciocínio em símbolos
Chame de \(\omega\) o giro de um tom por amostra e de \(\varphi(\omega)\) a fase dele. Dois tons \(\omega_1\) e \(\omega_2\) se alinham onde os pontos apontam para o mesmo lado. Depois do filtro, cada um é puxado para trás pela própria fase, então eles se alinham quando

\[ \omega_2 n - \varphi_2 = \omega_1 n - \varphi_1 \]

com voltas inteiras a mais ou a menos. Ache o n mais perto de 0 e chame de \(\tau\):

::: formula
\[ \tau = \part{ratio}{\frac{\part{phases}{\part{second}{\varphi_2} - \part{first}{\varphi_1}}}{\part{turns}{\omega_2 - \omega_1}}} \]

```python
import cmath, math

def turn(tone):
    return 2 * math.pi * tone / 8000

def phase(tone):
    ago = cmath.exp(-2j * turn(tone))
    H = 0.86125 * (1 + ago) / (1 + 0.7225 * ago)
    return -cmath.phase(H)

up = <<phases|<<second|phase(1800)>> - <<first|phase(1700)>>>>
across = <<turns|turn(1800) - turn(1700)>>
print(round(<<ratio|up / across>>, 2))
```

```text
2.58
```

- first: Quanto o notch puxa para trás o ponto mais lento.
  Here: 33,9° em 1.700 Hz. (O programa conta em radianos, mas as unidades se cancelam no fim.)
- second: Quanto ele puxa para trás o ponto mais rápido.
  Here: 45,5° em 1.800 Hz.
- phases: Então isto é o que o ponto mais rápido precisa recuperar.
  Here: 11,6°.
- turns: Já isto é o que ele ganha a cada amostra.
  Here: 81° − 76,5° = 4,5°.
- ratio: Divida, e você sabe quantas amostras isso leva.
  Here: 11,6 ÷ 4,5 = 2,58.
- all: Quanto a fase sobe, dividido por quanto o giro sobe. É a inclinação da curva de fase entre os dois tons.
:::

À medida que os dois tons se juntam, essa razão vira a inclinação da curva em um tom só, que o cálculo escreve como uma derivada:

\[ \tau_g(\omega) = \frac{d\varphi}{d\omega} \]

Oppenheim e Schafer, em *Discrete-Time Signal Processing* (1989), o livro que este curso segue, definem assim o atraso de grupo no capítulo 5. Eles medem o ângulo no sentido anti-horário, por isso escrevem o sinal de menos na frente. Numa espera pura de D amostras, \(\varphi = D\omega\), e \(\tau_g = D\) em todos os tons.
:::

Agora, aqui está o seu notch na faixa do fax, com os tamanhos ao lado dos atrasos.

| tom | 1.000 Hz | 1.250 Hz | 1.500 Hz | 1.650 Hz | 1.800 Hz |
|---|---|---|---|---|---|
| ganho | 98,7% | 97,2% | 93,2% | 86,8% | 70,1% |
| atraso de grupo, em amostras | 0,31 | 0,49 | 0,96 | 1,65 | 3,24 |

Medindo bem de perto a faixa inteira, o tom que chega primeiro e o que chega por último ficam a 2,92 amostras um do outro, 0,37 milissegundo. A tolerância é 1,5, e é por isso que a página nunca passou.

## O mesmo atraso para todos tem um preço

Se a fase linear atrasa todos os tons por igual, será que um filtro que remove 2.000 Hz pode ter fase linear? Você já montou um. O filtro da lição 6 que usa a amostra de duas atrás, aquele da meia na boca, era `(input[n] + input[n - 2]) / 2`. Os pesos dele são 1/2, 0, 1/2, iguais lidos de frente para trás e de trás para a frente.

[[diagram:symmetry]]

Tome a amostra do meio como o “agora”. Na roda, a amostra mais nova está um passo à frente dela e a mais velha um passo atrás, exatamente com o mesmo ângulo, e as duas valem 1/2. Somadas, elas apontam bem na direção do ponto do meio. Então, seja qual for o tom, a saída é a amostra do meio vezes um certo tamanho, e a amostra do meio tem uma amostra de idade. **Pesos iguais lidos ao contrário, sem realimentação, dão fase linear.** O atraso é a distância até o meio.

::: fold A demonstração, para qualquer lista simétrica de pesos
Seja um filtro sem realimentação \(y[n] = \sum_k h[k]\,x[n-k]\), com pesos de \(h[0]\) a \(h[M]\) tais que \(h[k] = h[M-k]\).

*Prova.* Alimente o filtro com um tom constante de giro \(\omega\) e imagine a amostra que está M ÷ 2 passos atrás, a do meio. (Se M for ímpar, ela fica entre duas amostras, e o ponto está simplesmente na metade do caminho.)

::: steps
A cópia em k e a cópia em M − k ficam com o mesmo ângulo, \(\omega(M/2 - k)\), uma de cada lado do ponto do meio.
Why: uma é esse tanto de amostras mais nova que a do meio, e a outra é esse tanto mais velha.

As setas delas têm o mesmo comprimento, então a soma fica em cima da seta do meio, com comprimento \(2h[k]\cos\omega(M/2 - k)\).
Why: as partes atravessadas em relação à seta do meio se cancelam, e as partes ao longo dela são iguais.

Então a saída inteira é o ponto do meio vezes um número comum, \(A(\omega)\), a soma desses comprimentos (mais o próprio \(h[M/2]\), quando existe um peso do meio).
Why: todos os pares fazem a mesma coisa.
:::

Um número comum consegue esticar um ponto, mas não consegue girar, então a saída fica exatamente M ÷ 2 amostras atrás. \(\blacksquare\) Onde \(A(\omega)\) é negativo, a saída fica de ponta-cabeça: é o salto de 180°, que não mexe no atraso.
:::

O problema são os tamanhos. Esse filtrinho deixa 71% de 1.000 Hz, 38% de 1.500 Hz e 16% de 1.800 Hz. O fax chegaria na hora, mas quase sem volume.

Um filtro simétrico pode remover uma faixa tão estreita quanto você quiser, mas só ficando mais comprido. Aqui vai um projeto que mantém todos os tons até 1.800 Hz com 91% ou mais: são 49 pesos. O meio dele fica 24 amostras atrás, então ele segura a ligação inteira por 3 ms. Mesmo escrito com esperteza, ele faz 13 multiplicações por amostra, contra 2 do seu notch. (Outros projetos trocam comprimento por regularidade.)

Então que tal ficar com o notch barato e consertar só a pontualidade dele?

## Um filtro que não mexe no tamanho

Para isso você precisa de um filtro fora do comum, que deixe todos os tons exatamente com 100% e mude apenas a fase.

A regra da lição 6 diz quanto de um tom consegue sair: as distâncias até os zeros, divididas pelas distâncias até os polos, comparadas com o mesmo número em 0 Hz. Então você precisa de um zero e um polo cujas distâncias até um ponto **mantenham a mesma proporção onde quer que o ponto esteja** no círculo. Assim, todo tom sai na mesma proporção que 0 Hz.

Este par faz isso. Ponha um polo dentro do círculo, com raio 0,65, no ângulo de 1.200 Hz: 360° × 1.200 ÷ 8.000 = 54°. (Por que ali? Paciência.) Depois ponha um zero na mesma reta que sai do centro, só que *do lado de fora*, com raio 1 ÷ 0,65 = 1,54.

[[diagram:all-pass]]

Para qualquer tom, o zero está 1,54 vez mais longe que o polo. Os dois triângulos sombreados mostram por quê. Os dois têm um canto no centro, e o ângulo desse canto é o mesmo nos dois. Em um deles, os dois lados desse canto medem 0,65 (até o polo) e 1 (até o tom). No outro, medem 1 (até o tom) e 1,54 (até o zero). Os dois pares de lados estão na proporção de 0,65 para 1, então os triângulos têm o mesmo formato, um deles 1,54 vez maior que o outro. O terceiro lado de cada um, que é a distância, tem que estar nessa proporção também.

Um tom de verdade são duas setas, a seta direta em cima e a seta espelhada embaixo, então o polo ganha um espelho em −54°, e o zero também. Cada par contribui com um 1,54 constante, então os dois juntos também dão sempre o mesmo número (1,54 × 1,54), igual ao de 0 Hz, e o ganho fica em 100%.

Um filtro que deixa passar todos os tons com 100% e muda só a fase se chama **passa-tudo** (*all-pass*). Cada polo dele fica dentro do círculo unitário, com um zero do lado de fora, na mesma reta que sai do centro, a uma distância de um dividido pelo raio do polo.

A lição 6 fez a multiplicação de um par de zeros no círculo. Puxe o par para o raio r, e a mesma conta dá \(1 - 2r\cos\theta\, z^{-1} + r^2 z^{-2}\).

Os polos, com raio 0,65, dão a parte de baixo do H(z) do passa-tudo: \(1 - 0{,}764\, z^{-1} + 0{,}4225\, z^{-2}\), porque 2 × 0,65 × cos 54° = 0,764 e 0,65 × 0,65 = 0,4225. Os zeros, com raio 1,54, dão a parte de cima, pela mesma conta: \(1 - 1{,}81\, z^{-1} + 2{,}37\, z^{-2}\). Multiplique essa parte de cima por 0,4225, para que 0 Hz fique em 100%, e ela vira \(0{,}4225 - 0{,}764\, z^{-1} + z^{-2}\). As duas partes viram um programa:

```
output[n] = 0.4225 × input[n]
            - 0.764 × input[n - 1]
            + input[n - 2]
            + 0.764 × output[n - 1]
            - 0.4225 × output[n - 2]
```

Compare a entrada com a saída. Os números da entrada são 0,4225; −0,764; 1. Os da parte de baixo do H(z) são 1; −0,764; 0,4225 (no programa, os dois números da realimentação aparecem com o sinal trocado, porque atravessaram o sinal de igual). São os mesmos três números, lidos de trás para a frente. É assim que se reconhece um passa-tudo no código de alguém.

Os polos estão dentro, então ele é estável: partindo do repouso, as sobras do começo vão sumindo, e depois todo tom sai exatamente com o tamanho que tinha.

Seria de esperar que os dois brigassem, já que um polo reforça os tons perto dele e um zero enfraquece. Acontece que um tom que está perto do polo também está razoavelmente perto do zero do lado de fora, e um tom longe de um está longe do outro, sempre na mesma proporção. Por isso os tamanhos não mudam nada. O que muda é o horário, e é disso que a gente vai tratar agora.

## Onde um passa-tudo segura os tons

Está na hora de olhar o relógio. O atraso de grupo é a rapidez com que a fase sobe, e a fase vem das direções dos segmentos. Então o que importa é a rapidez com que os segmentos **viram** enquanto o tom anda. Comece por um deles, o do polo.

Fique na beira da estrada e veja um carro passar. Enquanto ele está longe, a sua cabeça quase não vira. Quando ele passa bem na sua frente, a cabeça vira de uma vez. O polo é você, e o ponto do tom é o carro. Suba o tom em 100 Hz perto do polo, por volta de 1.200 Hz, e o segmento do polo vira 12,8°. Faça o mesmo longe dele, por volta de 1.800 Hz, e ele vira só 7,2°.

Agora o zero, do outro lado da estrada. Ele vê o carro do lado oposto, então o segmento dele vira no sentido contrário. Os segmentos dos zeros contam com menos, por isso uma virada ao contrário também **soma** na fase.

[[diagram:swing]]

Por último, o par espelhado, do outro lado do círculo, longe do carro. Os dois segmentos dele viram no mesmo sentido, um contando com mais e o outro com menos (+3,0° e −1,5° perto de 1.200 Hz), então sobra só um pouquinho. Aqui está quanto cada parte soma à fase quando o tom sobe 100 Hz:

| soma na fase | perto de 1.200 Hz | perto de 1.800 Hz |
|---|---|---|
| segmento do polo | 12,8° | 7,2° |
| segmento do zero | 8,3° | 2,7° |
| par espelhado | 1,5° | 1,1° |
| subida da fase | 22,6° | 11,0° |
| ÷ 4,5°, em amostras | 5,0 | 2,4 |

Ou seja, um passa-tudo segura mais os tons que ficam perto do ângulo do polo dele. Ele é um morro de atraso, e você escolhe onde o morro fica. O seu notch atrasou o alto da faixa. Ponha o morro embaixo, e os tons adiantados podem esperar pelos atrasados. É daí que vem o 54°.

::: fold Por que um passa-tudo só faz os tons esperarem
Tome um polo p de raio r < 1, com o zero em \(1/r\) na mesma reta, e seja T o ponto do tom no círculo. Os giros são em radianos.

*Prova.*

::: steps
À medida que o tom sobe, o segmento que vai de um ponto q até T vira de acordo com a parte do movimento de T que é atravessada ao segmento, dividida pelo comprimento d do segmento. Isso dá
\[ \text{taxa de virada} = \frac{1 - r_q\cos\delta}{d^2}, \]
em que \(r_q\) é o raio de q e δ é o ângulo entre q e T, visto do centro.
Why: T anda pela borda, em ângulo reto com a própria seta. A fração desse movimento que é atravessada ao segmento é a projeção de \(T - q\) sobre a seta de T, dividida por d. Essa projeção vale \(1 - r_q\cos\delta\).

Para o polo, isso é \((1 - r\cos\delta)/d^2\). Para o zero, cuja distância é \(d/r\), é \((r^2 - r\cos\delta)/d^2\).
Why: ponha 1/r no lugar de \(r_q\) e use a proporção entre as distâncias que os triângulos deram.

Polo menos zero é
\[ \frac{1 - r^2}{d^2} > 0. \]
Why: os cossenos se cancelam, e r é menor que 1.
:::

Então o atraso de grupo é positivo em todos os tons, e maior onde d é pequeno, perto do polo. \(\blacksquare\) Vários pares simplesmente se somam. Com \(d^2 = 1 - 2r\cos\delta + r^2\), o seu passa-tudo chega a 5,03 amostras no pico e nunca desce abaixo de 0,53.
:::

Por que 0,65? O ângulo disse *onde* o morro fica. O raio diz a cara dele: quanto mais perto do círculo, mais alto e mais estreito.

::: guess
O espalhamento do notch é grande demais para a tolerância. Aí alguém sugere um morro mais alto: levar o polo do passa-tudo de 0,65 para 0,8. O que acontece com o espalhamento da linha inteira?
- Fica menor ainda: um morro mais alto de fato soma mais atraso no pico. Mas ele também fica mais estreito, e só os tons bem embaixo dele ganham o extra.
- Fica mais ou menos igual: o raio é o ajuste que mais pesa no morro, então alguma coisa muda.
+ Fica muito pior: isso mesmo. O morro vira um novo borrão, por conta própria.
---
Aqui estão três raios, todos com o polo em 1.200 Hz:

| raio do polo | 1.000 Hz | 1.800 Hz | espalhamento da linha |
|---|---|---|---|
| 0,5 | 3,39 | 2,47 | 2,00 amostras |
| 0,65 | 4,52 | 2,43 | 0,95 amostra |
| 0,8 | 6,22 | 1,81 | 5,25 amostras |

(As colunas do meio são o passa-tudo sozinho.) Com 0,5, o morro é baixo demais para compensar o notch. Com 0,8, ele é um espeto alto e fino: os tons perto de 1.200 Hz esperam que não acaba mais. Mudar o ângulo, saindo de 1.200 Hz, também atrapalha: o espalhamento é de 1,88 em 900 Hz e de 3,89 em 1.500 Hz.
:::

::: /guess

Então aqui está a linha inteira, o notch e depois o passa-tudo:

| tom, em Hz | passa-tudo | notch | os dois |
|---|---|---|---|
| 1.000 | 4,52 | 0,31 | 4,84 |
| 1.200 | 5,03 | 0,44 | 5,48 |
| 1.500 | 3,92 | 0,96 | 4,88 |
| 1.600 | 3,37 | 1,35 | 4,72 |
| 1.800 | 2,43 | 3,24 | 5,67 |

(Atrasos de grupo em amostras. Cada um foi arredondado separadamente, então uma fileira pode parecer errada em 0,01.)

[[diagram:delay-fix]]

Agora todos os tons de 1.000 a 1.800 Hz chegam com um atraso entre 4,72 amostras (perto de 1.600 Hz) e 5,67 (em 1.800 Hz). Isso dá um espalhamento de 0,95, dentro da tolerância, e nenhum tamanho mudou. Você acrescenta as cinco linhas novas de código, o cartório tenta mais uma vez, e desta vez o comprovante diz **OK**.

O preço está na última coluna. Agora tudo chega mais ou menos cinco amostras atrasado, quando antes os tons graves chegavam quase na hora. Você não tirou o atraso a mais do notch, você deu o mesmo atraso para todos os outros.

## Conserte o fax da gráfica

A gráfica vizinha do cartório ficou de olho. O fax deles é mais antigo e usa tons de 800 a 1.800 Hz, com a mesma tolerância de 1,5 amostra. O laboratório mostra o atraso de grupo da sua linha na faixa deles, um medidor de ganho do passa-tudo e uma página de teste que o fax do outro lado tenta imprimir.

1. Ligue o passa-tudo.
2. Arraste o polo dele. O ângulo escolhe quais tons esperam mais, e o raio, o quanto essa espera se concentra ali.
3. O serviço está pronto quando a curva couber dentro da tolerância e a página de teste sair limpa.

[[lab-act2]]

::: broccoli
A página continua embaralhada? Leia a mensagem embaixo do gráfico: ela diz se o problema é o ângulo ou o raio, ou se os dois ainda não combinam. O ângulo diz onde o morro fica, e o raio, o quanto ele sobe.
:::

## O mais cedo que um filtro consegue ser

Os faxes já estão passando, então esta parte é para quem ficou com curiosidade. Ela começa com o pessoal da gráfica, que liga para agradecer e depois solta: “Só que agora tudo chega um pouco mais tarde. Por que você não adiantou os tons atrasados, em vez disso?”

Tente fazer isso com o menor atraso que existe, um filtro que espera uma amostra. Mande 3, 5, 2 e sai 0, 3, 5, 2. Para desfazer isso, um segundo filtro teria que responder 3 enquanto ainda está recebendo o 0, mas o 3 só chega a ele uma amostra depois. A regra desse filtro é `output[n] = input[n + 1]`: ela precisa da amostra de amanhã, e numa ligação ao vivo o amanhã ainda não chegou. O seu passa-tudo é um jeito mais elaborado de esperar, e quem tenta desfazer o que ele faz bate no mesmo muro.

::: fold Desfazer o passa-tudo, e o que dá errado
Desfazer um filtro é trocar os polos pelos zeros. Então o zero em 1,54 vira um polo em 1,54, **do lado de fora** do círculo, e você sabe o que acontece lá: o resto de som cresce em vez de sumir.

[[diagram:inverse]]

Existe um segundo jeito de rodar esse mesmo filtro trocado sem que ele estoure, mas ele trabalha de trás para a frente no tempo, da amostra mais nova para a mais velha, então precisa que a ligação já tenha acabado.
:::

Então será que existe um piso, um atraso mínimo para um certo conjunto de tamanhos? Aqui estão dois filtros minúsculos:

```
A: output[n] =
     input[n] - 0.5 × input[n - 1]
B: output[n] =
     -0.5 × input[n] + input[n - 1]
```

::: pencil
Calcule o que cada um devolve para um estalo. Depois ache o tamanho de cada um em 0 Hz (mande 1, 1, 1, …) e em 4.000 Hz (mande 1, −1, 1, …).

:::: answer Confira
Os estalos: A responde 1 e depois −0,5. B responde −0,5 e depois 1. Em 0 Hz, A dá 1 − 0,5 = 0,5 e B dá −0,5 + 1 = 0,5. Em 4.000 Hz, A dá um tamanho de 1,5, e B também (de ponta-cabeça). Os tamanhos são iguais, mas os horários não: A põe a parte grande na frente, e B deixa para depois.
::::
:::

A igualdade não vale só para esses dois tons. A e B têm o mesmo tamanho em todos os tons, 1,118 em 2.000 Hz, por exemplo. Num medidor de ganho, eles são gêmeos.

[[diagram:minimum-phase]]

A tem o zero em 0,5, dentro do círculo. B tem o zero em 2, do lado de fora, na mesma reta. Na verdade, B é exatamente A seguido de um passa-tudo com polo em 0,5 e zero em 2. Esse passa-tudo faz uma rajada lenta perto de 0 Hz esperar 3 amostras a mais, e uma perto de 4.000 Hz esperar um terço de amostra a mais.

Um filtro cujos polos e zeros ficam todos dentro do círculo unitário se chama **de fase mínima**. De todos os filtros estáveis que dão o mesmo ganho a cada tom e partem do repouso, ele é o que menos atrasa, em todos os tons. Cada um dos outros é o de fase mínima seguido de algum passa-tudo (uma espera pura também é um passa-tudo), e talvez trocando mais por menos.

::: fold Por quê, com todos os detalhes
Isto vale para filtros com um número finito de coeficientes, estáveis, que partem do repouso e não têm nenhum zero exatamente no círculo. Aqui, “dentro” vale também para os zeros: nenhum pode ficar fora, e um filtro que começa com uma espera pura não conta.

**Virar um zero não muda os tamanhos.** Um fator \(1 - q z^{-1}\), com q fora do círculo, pode ser escrito como

\[ (1 - q z^{-1}) = (z^{-1} - \bar q) \cdot \frac{1 - q z^{-1}}{z^{-1} - \bar q} \]

em que \(\bar q\) é o espelho de q. A primeira parte tem o zero dentro, em \(1/\bar q\). A fração deixa passar todos os tons com tamanho 1, com o polo em \(1/\bar q\) e o zero em q, a uma distância de um dividido por aquele raio, na mesma reta. Ela é um passa-tudo, a não ser por um número fixo de tamanho 1. Esse número é \(q / \bar q\). Para um q real ele vale 1, então a fração já é o passa-tudo do jeito que está, como em B, e para um par formado por q e o espelho dele os dois números se cancelam. Ou seja, todo zero de fora pode ser trocado por um zero de dentro mais um passa-tudo, e A e B, lá em cima, são o menor caso possível.

**Só existe um filtro de fase mínima para um conjunto de ganhos, a não ser pelo sinal, de mais ou de menos.** *Prova.* Sejam dois filtros assim com ganhos iguais, e seja R(z) um H(z) dividido pelo outro.

::: steps
No círculo, \(R(z)\,R(1/z) = 1\).
Why: com números comuns como coeficientes, \(R(1/z)\) ali é o espelho de R(z), com o mesmo tamanho, e o tamanho é 1.

Então isso vale 1 para todo z.
Why: uma fração de polinômios que é igual a 1 em infinitos pontos é igual a 1 em todo lugar.

Os zeros e polos de R estão todos dentro do círculo, então os de \(R(1/z)\) estão todos fora.
Why: os dois filtros são de fase mínima, e \(z \to 1/z\) troca o dentro pelo fora.

Nada de um consegue cancelar nada do outro, então R não tem mais nenhum zero nem polo: é um número fixo, e o quadrado dele é 1.
Why: o produto é 1.
:::

Então R é 1 ou −1. \(\blacksquare\)

**Juntando tudo.** Vire todos os zeros de fora de qualquer filtro com esses ganhos, e você chega ao de fase mínima. Portanto o filtro é esse, seguido de passa-tudos, e cada um deles soma um atraso maior que zero. Um zero exatamente no círculo é o próprio reflexo, então não há o que trocar.
:::

O seu notch tem os polos dentro, mas os zeros ficam exatamente no círculo. Esse é o caso de fronteira: a [definição usual](https://en.wikipedia.org/wiki/Minimum_phase) quer os zeros estritamente dentro. Mesmo assim, virar um zero desses para uma distância de um dividido pelo raio deixa o zero onde estava. Então, para os tamanhos que tem, o seu notch já era o mais pontual que um filtro consegue ser. Para agradar o fax, você abriu mão disso de propósito, e essa é a resposta para a gráfica.

::: fold Um atraso de grupo pode ser negativo?
Pode, e o filtro A tem um: −1 amostra perto de 0 Hz. Uma rajada comprida, lenta e suave sai com o pico uma amostra *adiantado*. Não precisa de bola de cristal: A se apoia na rapidez com que a entrada está mudando, e uma rajada suave avisa para onde vai. O de B ali é +2, o mesmo −1 mais os 3 do passa-tudo.

Isso não ajuda no caso do seu notch, porque A muda os tamanhos. Mantendo os tamanhos como estão, a fase mínima é o piso.
:::

## Resumindo

::: recap
- A **fase** diz quanto o ponto da saída fica para trás. As ondinhas de um tom constante atrasam fase ÷ giro por amostra.
- Uma rajada é uma turma de tons próximos, e o formato dela atrasa o **atraso de grupo**: a inclinação com que a fase sobe ali. É o número que vale para rajadas compridas e suaves.
- A **fase linear** atrasa todos os tons por igual. Pesos simétricos sem realimentação dão fase linear, e um filtro simétrico que remove uma faixa estreita é comprido.
- Um **passa-tudo** deixa passar todos os tons com 100% e só atrasa, mais ainda perto dos polos: cada polo fica dentro, com um zero do lado de fora, à distância de um dividido pelo raio.
- A **fase mínima** (tudo dentro) é o mais cedo que um filtro com aqueles tamanhos consegue ser. Para igualar os atrasos, você segura os tons adiantados.
:::

## Antes de seguir, dê um palpite

::: fold A fase de um filtro é de 90° em 1.000 Hz e de 180° em 2.000 Hz. Ele tem fase linear?
Não dá para saber. Nos dois tons as ondinhas atrasam 2 amostras, o que combina com uma reta, mas entre esses dois tons e além deles a curva pode fazer qualquer coisa. Fase linear é uma promessa sobre todos os tons.
:::

::: fold Você põe dois passa-tudos em fila. O que acontece com os tamanhos e os atrasos?
Os tamanhos ficam como estão: 100% de 100%. As fases se somam, então os atrasos de grupo se somam também. Tem gente que faz essa fila de propósito, para [consertar desvios de fase](https://en.wikipedia.org/wiki/All-pass_filter) acumulados pelo caminho.
:::

::: fold Outro filtro atrasa todos os tons em exatamente 200 amostras e não muda tamanho nenhum. O fax se importa?
Nem um pouco. Tudo chega 25 ms atrasado, e o espalhamento é 0. A tolerância compara os tons uns com os outros.
:::

## Achou o bug?

Alguém que trabalha com você confere a sua linha com o programa abaixo, não acha nada de errado e fica sem entender por que o cartório reclamou. O que o programa deixou de fora?

```python
import cmath, math

def late(hz):
    w = 2 * math.pi * hz / 8000
    d = cmath.exp(-1j * w)
    top = 0.86125 * (1 + d**2)
    H = top / (1 + 0.7225 * d**2)
    return -cmath.phase(H) / w

t = [late(f) for f in range(1000, 1801)]
print(max(t) - min(t))
```

::: fold Mostra aí
O programa imprime mais ou menos `0.36`, bem abaixo de 1,5. Mas `late` (“atraso”) calcula fase ÷ giro, que é quando as ondinhas chegam, e o fax lê os formatos. Peça a inclinação: a fase em `hz + 1` menos a fase em `hz - 1`, dividida pela diferença entre os dois giros. Aí o espalhamento dá 2,92.
:::

## Agora é com você

1. Um filtro tem fase de 30° em 1.000 Hz e de 48° em 1.100 Hz. Qual é o atraso de uma rajada comprida em 1.050 Hz?
2. Pegue o arquivo inicial, no alto desta página, e rode. Um cliente que você ainda não conhece tem um fax cuja faixa e cuja tolerância estão lacradas no arquivo. O programa manda esse fax pelo seu notch e por um passa-tudo com o polo no centro, que não faz nada além de esperar. Mexa no polo até o espalhamento caber na tolerância deles.
3. O que `output[n] = (input[n] + input[n - 4]) / 2` faz com o horário do fax, e com os tons dele?

::: fold Confira as respostas
**A primeira.** A fase sobe 18° enquanto o giro sobe 4,5°, então o atraso é de cerca de 4 amostras.

**O arquivo.** Compare o seu com o arquivo final. Ele usa um polo com raio 0,72, em 1.410 Hz. O seu pode ser diferente, porque muitos polos servem.

**A terceira.** Os pesos 1/2, 0, 0, 0, 1/2 são simétricos, então todo tom que consegue sair atrasa exatamente 2 amostras: um horário perfeito. Mas esse filtro remove por completo 1.000 Hz, o começo da faixa do fax.
:::

::: fold Monte: deixe o computador achar o passa-tudo
Você pode caçar o polo do jeito sem graça e garantido:

```
para r de 0.30 a 0.95, passo 0.01:
  para f de 0 a 2000, passo 10:
    para tom de 1000 a 1800, passo 10:
      atraso = notch(tom) + passa_tudo(tom)
    espalhamento = maior atraso - menor atraso
    guarde o polo com o menor espalhamento
```

São 66 raios × 201 ângulos × 81 tons, mais ou menos um milhão de atrasos. Para `passa_tudo`, o atraso de grupo dele, some \((1 - r^2) / (1 - 2r\cos\delta + r^2)\) duas vezes: uma com δ igual ao giro do tom menos o ângulo do polo, e outra com o giro mais o ângulo. O desafio é escrever isso e ver qual polo ganha. Depois experimente com dois passa-tudos, e pense em por que você não procuraria quatro desse jeito.
:::

## Na próxima ligação

O fax do cartório passa, e o da gráfica também. A empresa fica tão contente que encomenda dez mil chips baratos de 8 bits para rodar os seus filtros em todas as centrais.

Os filtros também ganharam um serviço novo. O apito voltou, e agora ele pula entre 1.900, 2.000 e 2.100 Hz, conforme o chip do relógio esquenta. A sua equipe monta três filtros notch estreitos, um para cada altura, e multiplica os três numa regra só. No seu notebook, funciona perfeitamente.

No chip de 8 bits, a mesma regra começa a zumbir, e o zumbido cresce até não dar para ouvir mais nada. Como a mesma regra pode se comportar tão diferente em outra máquina?
