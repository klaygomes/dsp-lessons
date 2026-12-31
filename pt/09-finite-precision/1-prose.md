# O chip que fica zumbindo

## Um zumbido que não para

Os seus filtros agora rodam em dez mil chips baratos de 8 bits, um em cada central, e o filtro mais novo está dando problema. No seu notebook ele era perfeito. No chip, qualquer coisinha, como uma tosse na linha, dispara um zumbido alto, e o zumbido não para nunca, nem depois que a pessoa do outro lado já ficou quieta.

O filtro novo existe porque o apito voltou, e desta vez ele não fica parado em 2.000 Hz. Ele passeia entre 1.900, 2.000 e 2.100 Hz, conforme esquenta o relógio da central. Um filtro notch estreito o bastante para poupar as vozes não dá conta dos três, então a sua equipe fez três filtros notch, um para cada altura.

Você já conhece a receita da lição 6. Um tom fica no círculo unitário, no ângulo 360° × tom ÷ 8.000, então 2.000 Hz fica bem no alto. Um par de zeros em cima do círculo remove o tom, e um par de polos logo por dentro, no mesmo ângulo, deixa o notch estreito. A sua equipe usou raio de polo 0,98 nos três, para que os tons da voz que ficam longe do apito, como 1.500 Hz, passem quase sem um arranhão. (Com esse raio, o filtro fica soando por mais tempo do que com o 0,85 da lição 7. Mas três notches largos como aquele, lado a lado, iam arrancar um belo pedaço da voz.)

[[diagram:three-notches]]

Depois, para facilitar a vida do chip, a sua equipe multiplicou os três filtros, e assim o chip só precisa rodar uma regra em um loop, que a gente vai chamar de regra expandida:

```
output[n] = 0.9418 × input[n]
          + 2.8021 × input[n - 2]
          + 2.8021 × input[n - 4]
          + 0.9418 × input[n - 6]
          - 2.8576 × output[n - 2]
          - 2.7444 × output[n - 4]
          - 0.8858 × output[n - 6]
```

No notebook, o apito some nas três alturas, um tom de voz de 1.500 Hz mantém 99,6% do tamanho, e um estalo vai morrendo sem fazer alarde. No chip, o mesmo estalo começa uma coisa que cresce a cada amostra, até bater nos maiores números que o chip consegue guardar, e daí ela fica pulando de um limite ao outro enquanto a ligação durar.

[[diagram:hum]]

O código é o mesmo nas duas máquinas, então o que o chip faz de diferente? Vamos começar pelos números da regra.

## Uma régua com 256 risquinhos

Olhe a regra outra vez, em números como 0,9418 e 2,8576. Cada um deles é um **coeficiente**: um número fixo na regra de um filtro, pelo qual uma amostra é multiplicada. Se você troca um deles, já é outro filtro. Aqui está o filtro notch da lição 6 desmontado, para você ver os três coeficientes dele, cada um no seu fio.

[[diagram:coefficients]]

O seu notebook guarda um número desses com uns dezesseis algarismos. Nesta história, o chip tem 8 bits para isso, e com 8 bits só dá para distinguir 256 coisas: os números inteiros de −128 a 127. Não tem nenhum 0,81 ali dentro, e nem o 0,5 existe.

Por isso o chip usa um truque chamado [aritmética de ponto fixo](https://en.wikipedia.org/wiki/Fixed-point_arithmetic). Ele escolhe um **passo**, digamos 1/128, que você pode imaginar como a distância entre os risquinhos de uma régua. Depois ele guarda *quantos passos* chegam mais perto do número. Veja como fica para o 0,81:

::: formula
\[ \text{vale} = \part{count}{\text{round}\Big(\part{steps}{\frac{\text{valor}}{\text{passo}}}\Big)} \times \part{step}{\text{passo}} \]

```python
value, step = 0.81, 1 / 128
stored = <<count|round(<<steps|value / step>>)>>
print(stored, stored * <<step|step>>)
```

```text
104 0.8125
```

- steps: Quantos passos cabem no número?
  Here: 0,81 ÷ (1/128) é o mesmo que 0,81 × 128, que dá 103,68.
- count: O chip só consegue guardar um número inteiro de passos, então ele pega o mais próximo. Esse é o número que ele guarda de verdade.
  Here: 104.
- step: Quando o filtro roda, o número guardado vale essa quantidade de passos.
  Here: 104 × 1/128 = 0,8125.
- all: O chip trabalha com um número perto de 0,81, mas que não é 0,81.
:::

Arredondar um número para o valor mais próximo que o chip consegue guardar se chama **quantização**. O valor guardado nunca erra por mais de meio passo, mas quase nunca é exato.

Um passo de 1/128 tem um porém: o maior número inteiro é 127, então ele só chega a 127/128, um tiquinho menos que 1. Um coeficiente maior precisa de um passo maior. Um passo de 1/64 chega a 1,98, e um de 1/32 chega a 3,97. Além disso, este chip usa **um passo só para a regra inteira**, o que pesa mais do que parece, porque os coeficientes pequenos têm que se virar com o passo de que o maior precisa.

Imagine que o 0,81 caísse na mesma regra que o 2,8576. A conversa entre os dois seria mais ou menos assim:

::: talk
**0,81:** Por que estão me guardando em passos de 1/32? Eu ficaria muito bem com passos de 1/128.

**2,8576:** Porque eu não ficaria. Com passos de 1/128, eu ia precisar de 366 deles, e o chip para no 127.

**0,81:** Quer dizer que, só porque você é grande, o meu arredondamento fica quatro vezes mais grosso?

**2,8576:** Fica, enquanto a gente estiver na mesma regra, porque uma regra só ganha um passo.

**0,81:** E se você não estivesse na regra?

**2,8576:** Aí você ganhava de volta os seus passos fininhos.
:::

A figura mostra as duas réguas, e em cada uma um coeficiente pulando para o risquinho mais próximo. Avance passo a passo.

[[diagram:chip-steps]]

::: cauliflower
As amostras também precisam ser guardadas, e você pode pular isto na primeira leitura. Nesta lição, o chip guarda as amostras e as somas com 16 bits, como o chip da lição 1, e todos os números aqui arredondam **só os coeficientes**, além do corte em −1 e +1 da lição 1. Arredondar as amostras também acrescenta um chiado fraquinho. Pode até sobrar um restinho de som que continua depois que a entrada parou, conhecido como [ciclo limite](https://ccrma.stanford.edu/~dattorro/EffectDesignPart1.pdf) (*limit cycle*). Numa simulação com as amostras arredondadas para o valor de 16 bits mais próximo, o conserto que você vai montar hoje deixa, depois de um estalo, um som que fica abaixo de 0,05% do maior valor que o chip consegue guardar.
:::

## Um notch só no chip, sem estrago

Antes de caçar o zumbido, coloque no chip um filtro em que você confia: o filtro notch da lição 6.

```
output[n] = 0.905 × input[n]
          + 0.905 × input[n - 2]
          - 0.81 × output[n - 2]
```

O maior coeficiente dele é menor que 1, então ele ganha a régua fina, a de 1/128.

| número | × 128 | guardado | vale | erro |
|---|---|---|---|---|
| 0,905 | 115,84 | 116 | 0,90625 | +0,00125 |
| 0,81 | 103,68 | 104 | 0,8125 | +0,0025 |

Então o chip roda um filtro um pouquinho diferente. Onde é que isso colocou os polos? Lembre da lição 6 que a **função de sistema H(z)** tem o lado da entrada em cima e o lado da realimentação embaixo, onde o `-0.81` do programa vira +0,81:

\[ H(z) = \frac{0{,}905\,(1 + z^{-2})}{1 + 0{,}81\,z^{-2}} \]

Os polos ficam onde a parte de baixo é zero: \(z^2 = -0{,}81\), ou seja, raio \(\sqrt{0{,}81} = 0{,}9\), um bem no alto e outro bem embaixo. No chip, \(z^2 = -0{,}8125\), então o raio é \(\sqrt{0{,}8125} = 0{,}9014\). Os polos andaram 0,0014 para fora, e o estrago é só esse.

E os zeros? Os dois coeficientes da entrada foram arredondados do mesmo jeito, então a parte de cima é 0,90625 × (1 + z⁻²), que continua sendo exatamente zero em 2.000 Hz. O apito continua sendo removido. A voz mal percebe: o tom de 1.500 Hz mantinha 96,9% no notebook e mantém 97,0% no chip.

E 0 Hz? Tem um atalho. No círculo, 0 Hz é o ponto z = 1, e toda potência de 1 é 1. Então o ganho em 0 Hz é a soma dos coeficientes de cima dividida pela soma dos de baixo. No chip, isso é 1,8125 ÷ 1,8125, que continua dando exatamente 100%.

O 0,905 que multiplica as duas entradas está ali para que 0 Hz saia desse jeito. A gente chama esse número de **fator de volume**: o número na frente do lado da entrada de um filtro, escolhido para que o tom de 0 Hz saia com exatamente 100%.

O filtro notch que a sua linha roda hoje, o da lição 7, com polos em 0,85, também escapa ileso: os polos dele vão parar em 0,848.

Agora o chip é você. No laboratório, escolha um passo, veja os dois coeficientes pularem para o risquinho e repare onde os polos vão parar. Faça o possível para quebrar esse filtro.

[[lab]]

(A resposta, em palavras: só com o passo 1/2 o arredondamento leva o 0,81 até 1, e isso coloca os polos exatamente no círculo, bem em cima dos zeros. Eles nunca passam dali. Mas um loop com os polos no círculo não é estável, mesmo quando no papel os zeros cancelam os polos. A lição 6 avisou que ninguém deveria pôr isso no ar.)

Então um notch sozinho sobrevive ao chip quase sem mudar. Por que três não sobrevivem?

## Três notches no chip

O maior coeficiente da regra expandida é 2,8576. O passo de 1/64 para em 1,98, então o chip é obrigado a usar 1/32, uma régua quatro vezes mais grossa que a do notch sozinho. Este é o lado da realimentação, a parte que cria os polos:

| notebook | × 32 | guardado | vale | erro |
|---|---|---|---|---|
| 2,8576 | 91,44 | 91 | 2,84375 | −0,0138 |
| 2,7444 | 87,82 | 88 | 2,75 | +0,0056 |
| 0,8858 | 28,35 | 28 | 0,875 | −0,0108 |

O lado da entrada também é arredondado. O 0,9418 vira 30/32 e o 2,8021 vira 90/32, então os quatro números de entrada do chip são 30, 90, 90 e 30, que é 30 vezes 1, 3, 3, 1. Essa fileira aparece quando se multiplicam três parênteses iguais:

(1 + x)(1 + x)(1 + x) = 1 + 3x + 3x² + x³

Com z⁻² no lugar do x, o lado da entrada no chip é 0,9375 × (1 + z⁻²)³: o par de zeros de 2.000 Hz, três vezes repetido. Os zeros que estavam em 1.900 e 2.100 Hz se mudaram para 2.000, e com isso dois dos seus três notches desapareceram.

Isso deixaria o apito passar, mas não criaria um zumbido. Para entender o zumbido, a gente precisa olhar os polos.

::: guess
Cada coeficiente da realimentação está errado em mais ou menos um centésimo. Os polos ficam no raio 0,98, a só 0,02 do círculo. Quanto esses erros vão deslocar os polos?
- Cerca de 0,01: Esse é o tamanho dos erros, e o notch da lição 6 andou até menos que os erros dele. Estes polos vão muito mais longe.
- Cerca de 0,03: Isso já bastaria para um polo atravessar o círculo, mas eles vão mais longe que isso.
+ Cerca de 0,1: Isso mesmo, dez vezes os erros. Veja onde eles vão parar.
- Cerca de 0,3: Seriam trinta vezes os erros, e os deslocamentos de verdade são menores.
---
O computador encontra os pontos em que a parte de baixo do H(z) do chip, com os números arredondados, é zero:

| par de polos | notebook | chip |
|---|---|---|
| 1.900 Hz | 0,98 | **1,0567** em 1.817 Hz |
| 2.000 Hz | 0,98 | 0,8378 em 2.000 Hz |
| 2.100 Hz | 0,98 | **1,0567** em 2.183 Hz |

[[diagram:pole-drift]]

Os dois pares de fora saíram do círculo. Pela lição 6, você sabe o que isso quer dizer: o raio de um polo é quanto do som que fica sobrevive a cada amostra, e com 1,0567 sobrevive *mais do que o som inteiro*. O som que fica depois de um estalo cresce 5,7% a cada amostra. Depois de 50 amostras, cerca de 6 ms, ele está 15,8 vezes maior. Depois de 50 ms, quase quatro bilhões de vezes.

Um filtro assim é instável, ou, como se diz, ele estoura. Se ele começa em repouso e não tem um teto, a saída passa de qualquer número que você disser. Se entra silêncio, continua saindo silêncio. Mas um estalo, uma respiração ou uma sílaba já bastam para começar.

O chip de verdade tem um teto. Uma tosse chega lá em poucos milissegundos, e daí em diante toda amostra que quer passar é cortada, o mesmo corte da lição 1. Daria para pensar que achatar a onda acalmaria as coisas, mas não acalma, porque as amostras cortadas voltam direto para o loop e estouram o limite de novo.
:::

Você não precisa acreditar no computador quando ele diz que um polo está do lado de fora. Dá para confirmar isso à mão.

::: pencil
A parte de baixo no chip é 1 + (91/32)z⁻² + (88/32)z⁻⁴ + (28/32)z⁻⁶. Multiplique por 32z⁶ e escreva w no lugar de z². Você fica com um polinômio, que é uma soma de potências, e os valores de w que fazem o polinômio dar 0 se chamam raízes:

\[ Q(w) = 32w^3 + 91w^2 + 88w + 28 \]

Calcule Q(−0,7) e Q(−0,71). Depois use este fato: as três raízes de Q multiplicadas dão −28/32. O que isso diz sobre as outras duas?

:::: answer Confira
Q(−0,7) = +0,014, e Q(−0,71) é cerca de −0,060. O resultado passa de positivo para negativo, então existe uma raiz \(w_1\) entre os dois pontos, e o tamanho dela é menor que 0,71. Os tamanhos das outras duas, multiplicados, têm que dar mais que 0,875 ÷ 0,71, que passa de 1,2. Então pelo menos uma delas é maior que 1. Um polo é um ponto em que \(z^2 = w\), então esse polo também está fora do círculo. Você mostrou isso com números exatos, sem perguntar ao computador.

(Por que as raízes multiplicadas dão isso? Q(w) é 32(w − w₁)(w − w₂)(w − w₃), e em w = 0 essa igualdade diz que 28 = −32 w₁w₂w₃.)
::::
:::

::: fold O próprio zumbido, conferido à mão
Depois que o estalo passa, olhe uma amostra sim, outra não (as do meio são 0). Cada uma é −(91 × a última + 88 × a de antes + 28 × a anterior a essa) ÷ 32, e depois vem o corte.

Suponha que as três últimas foram 1, depois −1, depois 0,05. (Ou seja, 1/20.)

| as três últimas, da mais antiga à mais nova | a regra dá | depois do corte |
|---|---|---|
| 1, −1, 0,05 | 1,73 | 1 |
| −1, 0,05, 1 | −2,11 | −1 |
| 0,05, 1, −1 | 0,05 | 0,05 |

Você voltou para 1, −1, 0,05, então isso roda para sempre: 1, 0, −1, 0, 0,05, 0, um padrão de seis amostras. Na simulação, um único estalo chega a esse padrão (dependendo do estalo, às vezes começando em outro ponto ou com os sinais trocados) e não sai mais. Um padrão de seis amostras é um tom de 1.333 Hz. Só que uma amostra sim, outra não, desse padrão é 0, e pela lição 5 você sabe o que zeros no meio fazem: eles criam uma imagem, aqui um parceiro do mesmo tamanho em 4.000 − 1.333 = 2.667 Hz. Então o zumbido cortado nem sequer fica na altura dos polos. Um estalo de tamanho 0,1 bate no teto pela primeira vez depois de 76 amostras (9,5 ms), e um cem vezes menor, depois de 162 (20 ms).
:::

Então o chip está rodando uma regra que é só parecida com a sua, e a parecida não é estável.

Mas isso é só *o que* aconteceu. O notch da lição 6 também tinha erros, e os de agora são só umas cinco vezes maiores. Mesmo assim, contando o raio e o ângulo (o polo de 1.900 Hz foi parar em 1.817), estes polos andaram de 0,10 a 0,14, algo entre setenta e cem vezes mais longe. Alguma coisa nesta regra aumenta erros minúsculos, e os polos nem sequer andam todos para o mesmo lado.

::: /guess

## De onde vêm os números grandes

Separados, os seus três filtros têm números perfeitamente razoáveis. A receita da lição 6 para um par de pontos no ângulo θ, com o raio colocado como na lição 8, é \(1 - 2r\cos\theta\,z^{-1} + r^2 z^{-2}\). Com r = 0,98, os três lados da realimentação são:

| notch | ângulo | lado da realimentação |
|---|---|---|
| 1.900 | 85,5° | 1; −0,1538; 0,9604 |
| 2.000 | 90° | 1; 0; 0,9604 |
| 2.100 | 94,5° | 1; +0,1538; 0,9604 |

(Cada fileira traz os números que vão na frente de 1, z⁻¹ e z⁻².) Repare como dá para ler cada um. 0,9604 é o raio ao quadrado. 0,1538 entrega o ângulo. Nada passa de 1. Agora multiplique os três e veja os números se empilharem.

[[diagram:pile-up]]

::: fold A multiplicação, passo a passo
Comece pelo primeiro e pelo terceiro, porque as potências ímpares deles se cancelam:

\[ 1 + (2 \times 0{,}9604 - 0{,}1538^2)\,z^{-2} + 0{,}9604^2 z^{-4} \]

Isso é 1 + 1,8972 z⁻² + 0,9224 z⁻⁴. Agora vezes o do meio, 1 + 0,9604 z⁻²:

\[ 1 + 2{,}8576\,z^{-2} + 2{,}7444\,z^{-4} + 0{,}8858\,z^{-6} \]

Esse é o lado da realimentação da regra, escrito com sinais de mais. O programa escreve sinais de menos porque passa esses termos para o outro lado do igual. O cancelamento também explica por que só aparecem atrasos pares.

O lado da entrada vem dos pares de zeros, que ficam no círculo e por isso não têm raio: 1 − 0,1569 z⁻¹ + z⁻² para 1.900 Hz, 1 + z⁻² para 2.000, e 1 + 0,1569 z⁻¹ + z⁻² para 2.100. O produto deles é 1 + 2,9754 z⁻² + 2,9754 z⁻⁴ + z⁻⁶.

Cada notch também tem um fator de volume, tirado do atalho de 0 Hz: 0,98022, 0,98020 e 0,98019. Multiplicados, eles dão 0,94177, o 0,9418 da regra. E 0,94177 × 2,97538 = 2,8021.
:::

Duas coisas deram errado ao mesmo tempo. Os números **cresceram**, do mesmo jeito que expandir (1 + x)³ dá 1, 3, 3, 1, e isso obrigou todo mundo a usar a régua grossa. Além disso, **não dá mais para ler nada neles**. Nenhum coeficiente é mais “o raio do polo de 1.900”. Cada um é uma mistura dos seis polos, então um erro em qualquer um deles desloca os seis.

O quanto eles andam depende da distância entre eles, o que é mais fácil de ver numa conta menor.

## Polos perto demais

Deixe os filtros de lado por um minuto e olhe esta equação: x(x − 2) = 0. Isso é verdade quando x é 0 e quando x é 2. Os valores que fazem uma expressão dar zero são as raízes dela, e estas duas estão bem longe uma da outra.

Agora dê uma cutucada, somando 0,0021: x(x − 2) + 0,0021 = 0. Para onde vai a raiz que estava em 0? Chame o novo lugar dela de m, assim m também é o quanto ela andou. Dá para achar esse valor à mão.

1. Coloque o m: m × (m − 2) + 0,0021 = 0.
2. Vire a conta: m × (2 − m) = 0,0021. Ela se lê **quanto andou × distância até a vizinha = cutucada**.
3. O deslocamento é minúsculo, então a distância continua sendo mais ou menos 2. Daí m = 0,0021 ÷ 2 = 0,00105.
4. Confira: 0,00105 × 1,99895 = 0,0021.

Agora faça o caso com uma vizinha próxima, x(x − 0,1) + 0,0021 = 0. A conta vira do mesmo jeito, em m × (0,1 − m) = 0,0021.

::: guess
A mesma cutucada, e a vizinha a só 0,1 de distância. Onde vai parar a raiz que estava em 0?
- Em 0,021: Isso é 0,0021 ÷ 0,1, como no passo 3. Mas confira: 0,021 × 0,079 dá só 0,0017, porque desta vez o deslocamento não é minúsculo perto da distância.
+ Em 0,03: Isso, 0,03 × 0,07 dá 0,0021.
- Em 0,05: Confira: 0,05 × 0,05 dá 0,0025, um pouco demais.
---
Ela vai parar em 0,03. A mesma cutucada deslocou a raiz 0,00105 com uma vizinha distante e 0,03 com uma vizinha próxima, quase trinta vezes mais.
:::

Nos dois casos, o quanto ela andou vezes a distância tinha que dar 0,0021. Com uma distância de 2, um deslocamento minúsculo basta. Com uma distância menor que 0,1, o deslocamento precisa ser muito maior para chegar ao mesmo produto.

::: /guess

O seu filtro tem uma equação do mesmo tipo, com seis raízes. Multiplique a parte de cima e a de baixo de H(z) por z⁶, e a parte de baixo vira este polinômio:

\[ P(z) = z^6 + 2{,}8576\,z^4 + 2{,}7444\,z^2 + 0{,}8858 \]

As raízes dele são os seis polos, então ele também é o produto de seis fatores (z − p), um por polo. O tamanho de cada fator é uma distância, como na lição 6. Por isso, quando o arredondamento cutuca essa equação, cada polo tem **cinco** vizinhos em vez de um:

**quanto andou × as cinco distâncias = cutucada**

Mas de que tamanho é a cutucada? Quando o chip muda um coeficiente por algum erro, o que se soma à equação é esse erro vezes a potência de z do coeficiente. Perto de um polo, essa potência tem tamanho entre 0,92 e 1, então a cutucada é quase do tamanho do erro. Agora divida:

**Um polo anda mais ou menos o erro dividido pelo produto das distâncias dele até os outros polos.**

Isso vale para deslocamentos pequenos. Um dividido pelo produto é o **multiplicador** do polo, o número de vezes que um erro é aumentado. A figura mede as distâncias para os seus polos amontoados e para um par solitário.

[[diagram:crowd]]

O polo de 2.000 Hz tem um vizinho a 0,077 de cada lado, e mais três do outro lado do círculo, o polo espelho dele e os dos dois vizinhos, a cerca de 1,96:

::: formula
\[ \text{multiplicador} = \part{over}{\frac{1}{\part{product}{\part{near}{0{,}077 \times 0{,}077} \times \part{far}{1{,}96 \times 1{,}96 \times 1{,}96}}}} \]

```python
import cmath, math

def pole(tone):
    turn = 2 * math.pi * tone / 8000
    return cmath.rect(0.98, turn)

def away(tone):
    return abs(pole(2000) - pole(tone))

near = <<near|away(1900) * away(2100)>>
far = <<far|math.prod(away(-tone) for tone
                in [1900, 2000, 2100])>>
product = <<product|near * far>>
print(round(product, 3),
      round(<<over|1 / product>>))
```

```text
0.045 22
```

- near: Os dois vizinhos, um de cada lado. Essas distâncias são minúsculas.
  Here: 0,077 × 0,077 dá mais ou menos 0,006.
- far: Os três espelhos, do outro lado do círculo. (No programa, um espelho é o polo no tom com sinal de menos.)
  Here: 1,96 × 1,96 × 1,96 dá mais ou menos 7,5.
- product: As cinco distâncias juntas.
  Here: Cerca de 0,045. As duas curtas ganham.
- over: Um dividido por isso, e você sabe por quanto um erro é multiplicado.
  Here: 1 ÷ 0,045 dá cerca de 22.
- all: Quanto mais perto os vizinhos, menor o produto, e mais longe o polo vai.
:::

Então o multiplicador dele é cerca de **22**. Para os polos de 1.900 e 2.100 Hz, é cerca de 11. Um par sozinho, que só tem o próprio espelho a 1,96, tem 0,5. Os dois polos da lição 6 estão a 1,8 um do outro, então 1 ÷ 1,8 = 0,56, e 0,0025 × 0,56 = 0,0014. É exatamente o tanto que você viu o polo andar.

Aí está o seu problema: quando os polos ficam amontoados, os erros de arredondamento são ampliados. Um par que está sozinho costuma encolher os erros, desde que esteja bem longe de 0 e de 4.000 Hz. Perto dessas pontas, o próprio polo espelho vira um vizinho próximo: um par em 200 Hz tem multiplicador de mais ou menos 3.

Os erros também **empurram** em direções definidas, e os empurrões se somam como setas, uma na ponta da outra. No polo do meio, todos apontam para dentro, na direção do centro. Nos vizinhos dele, apontam para fora.

[[diagram:push]]

Essas setas exageram: elas somam 0,32 e 0,65, mas o computador encontra deslocamentos de 0,10 e 0,14, porque as distâncias aumentam enquanto o polo se afasta. O que a estimativa acerta é a direção de cada empurrão, e o aviso de que esses polos vão parar longe de onde você os colocou.

::: fold Por que a estimativa exagera, e o número exato
A estimativa considera as distâncias como eram antes de o polo andar. Um deslocamento de 0,14 é maior que os 0,077 até o vizinho, então elas não ficam como estavam.

Coloque o polo do meio onde o computador o encontrou, em 0,8378, e meça de novo. As duas distâncias curtas dele agora medem 0,159 em vez de 0,077, e o produto das cinco cresceu de 0,045 para 0,152.

A cutucada nesse ponto, um pedaço para cada coeficiente arredondado (erro × potência de z), é 0,00680 + 0,00394 + 0,01084 = 0,02158.

Dividindo, 0,02158 ÷ 0,152 = 0,142, que é o quanto o computador viu o polo andar.
:::

Isso não é uma esquisitice dos filtros. Existe um exemplo famoso, o [polinômio de Wilkinson](https://en.wikipedia.org/wiki/Wilkinson%27s_polynomial), em que uma mudança na sétima casa decimal de um coeficiente leva várias raízes para bem longe.

::: fold De onde vem essa conta, passo a passo
**O que vamos mostrar.** Seja P um polinômio que começa com \(z^6\) e tem seis raízes diferentes, de \(p_1\) a \(p_6\), e suponha que o arredondamento some a ele um pequeno polinômio E. Se \(q\) é a nova raiz perto de \(p_1\), então

\[ (q - p_1)(q - p_2)\cdots(q - p_6) = -E(q) \]

exatamente, e, para um deslocamento pequeno, \(q - p_1\) é mais ou menos \(-E(p_1)\) dividido por \((p_1 - p_2)\cdots(p_1 - p_6)\).

*Demonstração.*

::: steps
P é o produto dos seus seis fatores \((z - p)\).
Why: multiplicar a parte de cima e a de baixo de H(z) por \(z^6\) não muda nenhum valor de H. A nova parte de baixo é um polinômio cuja potência mais alta tem o número 1 na frente, e que tem seis raízes diferentes, os polos. Um polinômio assim é exatamente o produto desses seis fatores.

Arredondar um coeficiente em ε soma \(\varepsilon z^4\), \(\varepsilon z^2\) ou ε. Juntos, os erros somam E(z).
Why: o chip muda os coeficientes, e mais nada.

Um novo polo q satisfaz \(P(q) + E(q) = 0\), que é a igualdade acima.
Why: ele é uma raiz da nova parte de baixo.

Divida pelos cinco fatores que não são o de \(p_1\), calculados em q. Isso dá \(q - p_1\) exatamente.
Why: q está perto de \(p_1\), então nenhum deles é 0.

Se q está perto de \(p_1\) em comparação com as outras distâncias, coloque \(p_1\) no lugar de q do lado direito.
Why: E e os cinco fatores quase não mudam nesse trecho curto.
:::

Olhando só os tamanhos, sai a conta em negrito lá de cima, porque o tamanho de um produto é o produto dos tamanhos, e \(|z^4|\) e \(|z^2|\) são um pouco menores que 1 perto de um polo. \(\blacksquare\)

Esse produto de cinco diferenças também aparece em Cálculo, a matéria. Ele é a inclinação de P quando se passa por \(p_1\), que lá se chama derivada. A figura desenha isso para uma curva comum: levante uma curva achatada, e o ponto onde ela cruza o zero escorrega bastante.

[[diagram:tangent]]

O livro que este curso segue, *Discrete-Time Signal Processing* (1989), de Oppenheim e Schafer, trata do arredondamento de coeficientes no capítulo 6.
:::

::: fold Os três empurrões no polo de cima, à mão
Pegue o polo em \(0{,}98j\), bem no alto. (O j da lição 6 é o quarto de volta, com j × j = −1.) Ali, \(z^2 = -0{,}9604\) e \(z^4 = 0{,}922\), números comuns.

| erro, em | erro × potência |
|---|---|
| −0,0138, em \(z^4\) | −0,0127 |
| +0,0056, em \(z^2\) | −0,0054 |
| −0,0108, em 1 | −0,0108 |

As três cutucadas são negativas. Os cinco fatores \((p_1 - p_k)\), multiplicados, dão tamanho 0,0445. Quanto aos ângulos, as duas setas curtas que vêm dos vizinhos apontam para 180° e 0°, e as três compridas que vêm de baixo apontam para 90° cada uma. Isso soma 450°, uma volta e um quarto, então o produto aponta bem para cima, como j.

O empurrão é −E dividido por isso: um número positivo dividido por uma coisa a 90°, o que cai em −90°, bem para baixo. São três empurrões na direção do centro, de mais ou menos 0,29, 0,12 e 0,24, que somam 0,65.
:::

## Cada par no seu canto

Como o problema vem de amontoar os seis polos numa regra só, o conserto é manter os polos separados. Monte um notch de cada vez, como na lição 6, e nunca multiplique um pelo outro.

Uma **seção de segunda ordem** é um filtro que olha no máximo duas amostras para trás, na entrada e na saída. Por isso ela tem um par de polos e um par de zeros, e nada mais. O notch da lição 6 é uma, e o passa-tudo da lição 8 também. O pessoal também chama isso de [biquad](https://en.wikipedia.org/wiki/Digital_biquad_filter).

Esta é a de 1.900 Hz:

- **Zeros** no círculo, em 85,5°: o lado da entrada é 1; −0,1569; 1.
- **Polos** logo por dentro, em 0,98: o lado da realimentação é 1; −0,1538; 0,9604.
- **Fator de volume:** em z = 1, a parte de cima soma 1,8431 e a de baixo, 1,8066. Então multiplique por 1,8066 ÷ 1,8431 = 0,9802.

```
output[n] = 0.9802 × (input[n]
            - 0.1569 × input[n - 1]
            + input[n - 2])
          + 0.1538 × output[n - 1]
          - 0.9604 × output[n - 2]
```

[[diagram:section]]

Depois rode as três seções uma atrás da outra, com a saída da primeira alimentando a segunda, e assim por diante. Filtros que rodam um depois do outro, cada um passando a saída para a entrada do próximo, formam uma **cascata**.

[[diagram:cascade]]

Com contas exatas, a cascata *é* a regra expandida: a mesma saída para qualquer entrada. No chip, as duas se comportam de um jeito bem diferente, porque cada seção é arredondada sozinha, com o seu próprio passo, e assim um erro em uma não consegue deslocar os polos da outra.

::: fold Por que é o mesmo filtro no papel
Escreva \(A_1\) e \(B_1\) para os lados da realimentação e da entrada da primeira seção, lidos como “combine estas cópias atrasadas”, e \(A_2\), \(B_2\) para os da segunda. As duas seções começam em repouso.

*Demonstração.*

::: steps
A primeira seção diz \(A_1 y_1 = B_1 x\), e a segunda, \(A_2 y_2 = B_2 y_1\).
Why: é cada um dos programas, com a realimentação passada para a esquerda.

Então \(A_1 A_2 y_2 = A_1 B_2 y_1 = B_2 A_1 y_1 = B_2 B_1 x\).
Why: cada um só atrasa, multiplica por um número e soma. Multiplicar e somar podem ser feitos antes ou depois de um atraso, porque um atraso é linear, e dois atrasos podem trocar de lugar, porque ele é invariante no tempo (lição 1). Por isso \(A_1\) e \(B_2\) trocam de lugar.

Então \(y_2\) obedece à regra expandida, e começa em repouso.
Why: os dois produtos são os dois lados dessa regra.

Uma regra que começa em repouso tem uma saída só.
Why: cada amostra é fixada pelas que vieram antes.
:::

Então as duas saídas são iguais, e uma terceira seção não muda nada no argumento. \(\blacksquare\)
:::

Por enquanto, deixe os fatores de volume fora das seções. Assim o maior número de cada seção é 1, e ela pode usar um passo de 1/64. Este é o 1.900 Hz no chip:

| | lado da entrada | lado da realimentação |
|---|---|---|
| notebook | 1; −0,1569; 1 | −0,1538; 0,9604 |
| guardado | 64, −10, 64 | −10, 61 |

(Os números guardados são contagens de 1/64.) A seção de 2.000 Hz tem 0 onde esta tem −10, e a de 2.100 Hz tem +10.

::: romanesco
Em uma seção, você lê os polos direto nos números guardados. Para um par fora do eixo horizontal, o raio é a raiz quadrada do último número da realimentação, aqui \(\sqrt{61/64}\), e os coeficientes das outras seções não têm nada a ver com isso.
:::

| seção | polo no notebook | polo no chip |
|---|---|---|
| 1.900 Hz | 0,98 | 0,9763, em 1.898 Hz |
| 2.000 Hz | 0,98 | 0,9763, em 2.000 Hz |
| 2.100 Hz | 0,98 | 0,9763, em 2.102 Hz |

O raio de cada polo encolheu menos de 0,004, ou seja, todos se mexeram para dentro. A conta do multiplicador concorda: 0,9604 foi arredondado 0,0073 para baixo, o multiplicador de um par sozinho é 1 ÷ 1,96, e 0,0073 ÷ 1,96 = 0,0037.

Os zeros quase não se mexem: 1.900,4, 2.000 e 2.099,6 Hz. Os três fatores de volume das seções arredondadas se juntam em um número só, 0,931, guardado à parte como 119/128. No fim das contas, do apito sobra 0% em 2.000 Hz e 1,3% nas outras duas alturas, a voz mantém 99,5% em 1.500 Hz e 95,3% em 1.800 Hz, e o tom de 0 Hz sai com 99,85%.

::: questions
**Erros minúsculos só podem causar problemas minúsculos, não é?** Para um par sozinho e bem longe de 0 e de 4.000 Hz, sim: em 2.000 Hz, o multiplicador é 0,5. Para os seus polos amontoados, ele vai de 11 a 22. Além disso, um polo em 0,98 e um em 1,0567 não dão filtros só um pouco diferentes, porque o som do primeiro morre e o do segundo não para nunca, e só o primeiro serve para alguma coisa. Um empurrãozinho pode levar um polo para o outro lado do círculo.

**Por que não guardar cada fator de volume dentro da sua seção?** Dá para fazer, e o filtro continua estável, com polos em 0,9803 e um passo de 1/128. Só que aí os números da entrada são arredondados depois de multiplicados pelo fator, o que desloca os zeros das seções de fora para 1.898 e 2.102 Hz, fora do apito. Com isso, passa cerca de 7,4% do apito em 1.900 e 2.100 Hz, o que é demais. Por isso o fator fica separado.

**A ordem das seções importa?** No papel, não. No chip pode importar, porque cada seção reforça um pouco alguns tons antes de passar para a próxima, e uma amostra que fica grande demais é cortada. A caixa logo abaixo mostra como evitar isso.
:::

::: fold A ordem, e a folga no topo
Sem o fator de volume, cada seção reforça o tom mais forte dela em até 2,8%, e duas seguidas em até 5,1%. Coloque o fator único, 119/128, bem na frente. Aí, para um tom constante de tamanho até 1, nada passa de 1 entre as seções nem no final, em qualquer ordem: o maior valor é cerca de 0,999. Uma entrada maldosa, montada de propósito, poderia chegar por um instante a quase duas vezes e meia o tamanho dela entre as seções, e é por isso que os projetos de verdade deixam alguma folga.
:::

## Mais bits resolveriam?

Você pode perguntar por que não comprar logo um chip melhor. Isso até funciona no fim, mas exige mais bits do que parece. Aqui está a regra expandida em chips com 8 a 16 bits por coeficiente.

[[diagram:bits]]

| bits | passo | onde os polos vão parar |
|---|---|---|
| 8 | 1/32 | dois pares fora: o zumbido |
| 9 a 12 | 1/64 a 1/512 | um par no círculo |
| 13 | 1/1.024 | todos entre 0,9797 e 0,9805 |
| 16 | 1/8.192 | todos entre 0,9798 e 0,9805 |

De 9 a 12 bits, o filtro se equilibra na beirada. São precisos 13 para que os seis polos voltem para perto de 0,98.

::: fold Um polo no círculo com um zero em cima
Com 9 a 12 bits, um par de polos guardado e um par de zeros guardado ficam exatamente em 2.000 Hz. Com contas exatas, eles se cancelam, e depois de um estalo a saída vai morrendo. Mas o loop do programa continua com aquele polo no círculo, e um loop assim não é estável. Quando o chip arredonda também as amostras, errinhos entram no loop *depois* que os zeros já fizeram o trabalho deles, e o que os errinhos colocam ali nunca escoa. Numa simulação com 9 bits e amostras de 16 bits arredondadas para o valor mais próximo, um único estalo foi crescendo até bater nos limites do chip.

Os zeros também não ficam certos: com 9 bits, os dois de fora ficam em 1.917,8 e 2.082,2 Hz. E mais bits não ajudam de forma constante. Com 14 bits, os polos se espalham de novo, para raios de 0,970 a 0,985, até que 15 bits os acomodam.
:::

Cada bit a mais custa área no chip e energia em cada multiplicador, e um filtro mais afiado, com os polos mais apertados, pediria ainda mais. A cascata elimina a causa, por isso funciona com 8.

## Coloque a cascata no chip

Agora o controle é seu. A central do litoral deixa o relógio esquentar, então o apito dela passeia entre três alturas próprias, e você vai ter que encontrar quais são.

1. Carregue a regra expandida no chip e ouça o zumbido.
2. Mude para a cascata, depois de responder à pergunta do laboratório sobre ela. Leia as alturas do apito no gráfico da ligação e dê uma para cada seção.
3. O trabalho termina quando todos os polos do chip estiverem dentro do círculo, o apito estiver abaixo de 2% nas três alturas e a voz em 1.500 Hz estiver acima de 95%.

[[lab-act2]]

::: broccoli
Se o apito continuar ali, mude o gráfico para 100 Hz de largura e leia o pico de novo, porque estes filtros são estreitos. Se a voz estiver fraca demais, os seus polos estão muito para dentro. E se um notch sumiu por completo, olhe o raio dele, porque um raio muito perto de 1 é arredondado para exatamente 1.
:::

## Resumindo

::: recap
- Um filtro são os **coeficientes** dele, e a **quantização** arredonda cada um para um número inteiro de passos. Um coeficiente grande obriga todos a usar um passo grosso.
- Um polo anda mais ou menos o erro dividido pelo **produto das distâncias** dele até os outros polos. Polos amontoados ampliam os erros. Um par sozinho e bem longe de 0 e de 4.000 Hz encolhe os erros.
- Multiplicados numa regra só, os seus três filtros amontoam seis polos, e com 8 bits dois pares saem do círculo.
- Uma **cascata** de **seções de segunda ordem** é o mesmo filtro no papel, e no chip cada par de polos é arredondado sozinho.
:::

## Antes de seguir, dê um palpite

::: fold O maior coeficiente de uma regra é 1,5. Que passo o chip usa?
1/64. O passo de 1/128 para em 0,99, e o de 1/64 chega a 1,98.
:::

::: fold Um filtro sem realimentação tem zeros amontoados. O arredondamento pode deixar esse filtro instável?
Não. O arredondamento pode levar os zeros para bem longe, e o filtro pode deixar de remover o que devia. Mas, sem realimentação, os polos ficam no centro, e não existe loop em que alguma coisa possa crescer.
:::

::: fold Você tira o notch de 2.000 Hz e multiplica só os outros dois. O polo de 1.900 Hz continua sensível?
Muito menos. As distâncias dele agora são 0,154, 1,95 e 1,96, um produto de 0,59, então o multiplicador é cerca de 1,7 em vez de 11. A companhia próxima caiu de dois polos para um, e esse está duas vezes mais longe do que estava o mais próximo. Arredondados com passo de 1/64, os dois pares ficam no raio 0,980.
:::

## Achou o bug?

Um colega confere o seu arredondamento antes do próximo pedido de chips. “Todos os números erram menos de meio passo”, ele diz. “Pode mandar.”

```python
def chip(c, step=1/128):
    return round(c / step) * step

for c in [2.8576, 2.7444, 0.8858]:
    print(c, "->", chip(c))
```

::: fold Mostra aí
O programa imprime valores com cara de razoáveis, como 2.859375, mas o chip não consegue guardar esses valores. O primeiro são 366 passos de 1/128, e um chip de 8 bits para no 127. A função nunca confere se a contagem cabe. Com `max(-128, min(127, round(c / step)))`, o primeiro coeficiente sairia como 0,992, o que dá um filtro completamente diferente. O passo tem que ser escolhido a partir do maior coeficiente: aqui, 1/32.
:::

## Agora é com você

1. Um coeficiente de 5,3 entra numa regra. Que passo o chip precisa usar, o que ele guarda e qual é o tamanho do erro?
2. Pegue o arquivo inicial, no alto desta página, e rode. Ele carrega a regra expandida no chip. Transforme a regra numa cascata.
3. A seção de 1.900 Hz tem o lado da entrada 1; −0,1569; 1. Por que o chip não pode usar um passo de 1/128 nele?

::: fold Confira
**A primeira.** 1/32 para em 3,97, então 1/16, que chega a 7,94. O chip guarda 85, que vale 5,3125: um erro de +0,0125. Além disso, todos os outros números dessa regra passam a usar a mesma régua grossa.

**O arquivo.** Compare o seu com o arquivo final. Ele entrega ao chip três regras curtas e um fator de volume, onde o arquivo inicial entrega uma regra comprida.

**A terceira.** Este chip guarda todos os números de uma regra, inclusive os 1, e com 1/128 um 1 seriam 128 passos, um a mais do que o chip tem. Por isso ele usa 1/64. Colocar o fator de volume para dentro deixaria todos os números da entrada abaixo de 1, mas aí os zeros arredondados erram os apitos de fora, que passam com 7,4%.
:::

::: fold Monte um chip só seu
Para um filtro, um chip de 8 bits inteiro cabe em poucas linhas:

```
function chip(regra):
    passo = o 1/2^k mais fino com
            127 × passo >= o maior número
    arredonde cada número para passos inteiros
    return a regra arredondada

sinal = entrada
for regra in cascata:
    sinal = run(chip(regra), sinal)
```

Os 1 são guardados, mas ninguém precisa multiplicar por eles, então são 1 multiplicação para o lado da entrada e 2 para a realimentação, por seção e por amostra, mais 1 para o volume. O desafio: escreva `run` com um corte em −1 e +1, depois dê o mesmo raio às três seções e ache o menor raio que mantém a voz em 1.500 Hz acima de 95%.

A resposta: o que conta é o r² guardado. Com 55/64, a voz mantém um pouco menos de 95%, e com 56/64 ela mantém 96%, o que dá um raio de 0,935 no chip.
:::

## Na próxima ligação

Os chips voltam para as centrais com a cascata dentro, e desta vez removem o apito sem zumbir.

Aí a linha de banda larga da lição 5 começa a aprontar. O filtro anti-aliasing dela devia barrar tudo acima de 4.000 Hz antes de a taxa cair. Uma engenheira de testes toca uma varredura de 4.000 até 8.000 Hz e espera silêncio. Em vez disso, ela ouve um fantasma fraquinho da varredura *descendo* pela faixa da voz, e os agudos de toda voz na banda larga chegam um pouco altos demais. Não dá para simplesmente pedir um filtro mais rigoroso, porque os números dele já vêm da receita para um degrau perfeito. Então de onde vem o fantasma?
