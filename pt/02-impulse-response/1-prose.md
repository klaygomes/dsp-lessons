# A sua própria voz, um quarto de segundo depois

## Alô? ...alô.

O zumbido sumiu. Agora o amplificador multiplica por 1,6 em vez de 4, quem fala alto soa só como uma pessoa que fala alto, e você está se achando. Aí chega o chamado: “Estou me ouvindo. Cada palavra que eu falo volta para mim, fraquinha, um instante depois. Parece que estou falando dentro de um cânion.”

Você liga para uma linha de teste e diz “alô”. Um instante depois, bem no seu ouvido, pequeno e meio borrado, chega um “...alô”. Você pergunta “quem está aí?”, e ouve “...quem está aí?”. É você, o que não ajuda muito.

O pior é que isso não é só chato. Ouvir a própria voz atrasada atrapalha, e tem gente que começa a tropeçar nas palavras. (O efeito tem nome: [retorno auditivo atrasado](https://en.wikipedia.org/wiki/Delayed_Auditory_Feedback).) Na ligação de teste, o atraso é de um quarto de segundo. Com 8.000 amostras por segundo, isso dá 0,25 × 8.000 = 2.000 amostras. Ou seja, em algum lugar lá longe na linha, um pedaço da voz de quem liga dá meia-volta e retorna com 2.000 amostras de atraso.

Este desenho mostra quem está onde.

[[diagram:the-line]]

Na esquerda está **quem liga**, que é o cliente do chamado, com o equipamento da sua empresa bem ao lado. Tudo o que essa pessoa fala e ouve passa por ele, amostra por amostra. Na direita está **a pessoa do outro lado**. A sua linha digital vai até uma caixa numa esquina de outra cidade, e ali ela entrega a ligação para um velho par de fios de cobre que entra na casa dessa pessoa. O problema é que a caixa não é perfeita: um pouquinho do que chega de quem liga vaza de volta, e esse vazamento é o eco. (O pessoal de telefonia chama uma caixa dessas de [híbrida](https://en.wikipedia.org/wiki/Telephone_hybrid).)

Você não pode abrir a caixa, nem trocar por outra. Mas imagine que desse para saber de antemão, amostra por amostra, que eco ela vai devolver para qualquer palavra de quem liga. Aí era só subtrair o eco.

Então será que dá para prever o que faz uma caixa que você não pode olhar por dentro?

## A caixa que você não pode abrir

Pelo menos dá para fazer umas perguntas a ela.

::: talk
**Você:** Oi, caixa. Você é linear?

**Caixa:** Passei em todos os testes que você fez comigo. Se entra o dobro, volta o dobro.

**Você:** E duas palavras ao mesmo tempo?

**Caixa:** Voltam os dois ecos, somados.

**Você:** E se eu falar dez segundos mais tarde?

**Caixa:** O mesmo eco, dez segundos mais tarde.

**Você:** Então você é linear e invariante no tempo.

**Caixa:** Até hoje ninguém provou o contrário.
:::

Essa última resposta é esperta, e a caixa tem razão. Você viu na lição 1 que nenhuma lista de testes consegue provar uma promessa sobre *toda* entrada. Por isso a gente vai tomar isso como hipótese, uma hipótese boa para uma caixa assim: o caminho do eco é **linear** (se a entrada dobra, a saída dobra, e se duas entradas se somam, as saídas também se somam, para qualquer entrada) e **invariante no tempo** (se a entrada atrasa, a saída só atrasa junto). Resumindo, ele é um sistema linear e invariante no tempo, ou LTI. Tudo o que vem hoje depende disso, então, se um dia uma caixa quebrar uma das promessas, nada mais está garantido.

A gente vai escrever do mesmo jeito da lição passada. O sistema é T, o sinal que entra é x (a voz de quem liga), e o que sai é y (o eco). Então y[n] = T{x[n]}.

Na lição 1, as duas promessas renderam uma coisa boa: passado o comecinho, quando a saída estabiliza, um sistema assim nunca coloca um tom que não estava lá. Hoje elas valem muito mais do que isso, porque com uma única medida, bem pequena, você vai saber o que a caixa faz com qualquer palavra que alguém disser nela, enquanto a caixa continuar igual.

## Cutuque a caixa com um impulso

O que você mandaria pela linha para descobrir o máximo sobre essa caixa?

Uma palavra é uma péssima escolha, porque ela dura um tempo e fica subindo e descendo, e os ecos das amostras dela se empilham uns sobre os outros. Um tom é pior ainda, porque não acaba nunca. O que você quer é o som mais curto que existe, um único estalo: uma amostra valendo 1 e todas as outras valendo 0. O nome oficial dele é **impulso**, um sinal que vale 1 em n = 0 e 0 em todo o resto. A gente escreve \(\delta[n]\), com a letra grega delta.

Você também vai querer mudar o impulso de lugar e de tamanho.

[[diagram:impulse]]

Por que “menos 3” empurra o estalo para *mais tarde*? Porque \(\delta[n - 3]\) só vale 1 quando \(n - 3 = 0\), e isso acontece em n = 3. Subtrair dentro dos colchetes quer dizer “isso acontece mais tarde”. Já \(0{,}8\,\delta[n]\) é o mesmo estalo, um pouco mais fraco.

Agora mande o impulso para dentro da caixa e grave o que volta. O que um sistema devolve quando a entrada é o impulso se chama **resposta ao impulso** dele, e a gente escreve h[n]. A figura mostra o que a sua linha devolve, um passo de cada vez.

[[diagram:impulse-response]]

Não volta nada durante 2.000 amostras. Depois vem 0,4, depois 0,2, e depois nada, nunca mais. Então, um quarto de segundo depois do estalo, a caixa devolve 40% dele, e mais 20% vão para a amostra logo em seguida. Esses 20% que chegam uma amostra depois, vou chamar de respingo. Escrito como lista, h tem 2.002 números, de h[0] até h[2001]: dois mil zeros, depois 0,4 e 0,2. Mas tudo o que interessa cabe em três números, que são um atraso de 2.000 e dois tamanhos.

::: questions
**Eu preciso mesmo estourar um estalo no volume máximo no ouvido de alguém?** Não. Mande um de tamanho 0,1, e a caixa devolve 0,04 e 0,02. Como ela é linear, um estalo inteiro traria de volta dez vezes isso. Divida o que você recebeu pelo tamanho que mandou, 0,1, e lá está h outra vez: 0,4 e 0,2.

**E se a pessoa do outro lado estiver falando bem nessa hora?** Aí a voz dela cai em cima da sua gravação, e o h que você mede não serve para nada. Por isso o estalo vai num momento de silêncio, como o começo de uma ligação ou uma pausa. Uma linha de verdade sempre chia um pouco, e a divisão por 0,1 também deixa esse chiado dez vezes maior. Como a linha do laboratório de hoje é totalmente silenciosa nas pausas, lá a sua medida sai exata.
:::

Então você tem um atraso e dois tamanhos. Será que eles conseguem mesmo dizer qual é o eco de uma palavra que você nunca mandou?

## Uma palavra é só uma fileira de estalos

Vamos pegar uma palavra bem curta. Uma palavra de verdade dura milhares de amostras, mas a nossa, um “oi”, tem só quatro, para caber na página: 0,8; 0,4; −0,6 e −0,2.

::: guess
A palavra tem quatro amostras, e h tem dois números diferentes de zero. Quantas amostras do eco vão fazer som?

- 4: Seria assim se o eco fosse só uma cópia mais fraca da palavra. Mas esta caixa também deixa um pouco para a amostra seguinte.
+ 5: Uma a mais que a palavra, por causa do respingo.
- 8: Quatro amostras vezes dois tamanhos dão mesmo oito pequenos produtos, mas alguns deles caem na mesma amostra.
---
Vamos ver de onde saem essas cinco, que é a parte mais divertida.
:::

A única coisa que você sabe é o que a caixa faz com um estalo. Então transforme a palavra em estalos! Ela já é uma fileira deles.

[[diagram:word-as-clicks]]

O primeiro é um estalo de tamanho 0,8 em n = 0, o segundo é um estalo de tamanho 0,4 em n = 1, e assim por diante. Somando os quatro, você tem a palavra de volta, exatinha.

Você já sabe o que a caixa faz com cada um. O primeiro estalo tem tamanho 0,8, então ele volta como h vezes 0,8 (isso é a linearidade): 0,32 e 0,16, a partir de n = 2.000. O seguinte tem tamanho 0,4 e entra uma amostra depois, então ele volta como h vezes 0,4, começando uma amostra depois, em 2.001 (isso é a invariância no tempo). Cada estalo solta a sua própria **cópia** de h, com duas barrinhas. Como a palavra é a soma desses quatro estalos, o eco dela é a soma dessas quatro cópias, o que é a linearidade outra vez.

[[diagram:copies]]

A tabela mostra os mesmos números.

| estalo | n = 2.000 | n = 2.001 | n = 2.002 | n = 2.003 | n = 2.004 |
|---|---|---|---|---|---|
| 0,8 | 0,32 | 0,16 | | | |
| 0,4 | | 0,16 | 0,08 | | |
| −0,6 | | | −0,24 | −0,12 | |
| −0,2 | | | | −0,08 | −0,04 |
| **eco** | **0,32** | **0,32** | **−0,16** | **−0,20** | **−0,04** |

Olhe para n = 2.001. Duas cópias caem ali, 0,4 × 0,4 do segundo estalo e 0,8 × 0,2 do primeiro, e elas se somam. Já em 2.005 não cai nada, então ali o eco é 0.

Quer dizer que o eco começa exatamente em 2.000, porque antes disso h é só silêncio. O pico dele é 0,32, que aparece duas vezes e fica bem abaixo do 0,8 da própria palavra. E ele soa durante cinco amostras. Contando o tamanho das listas, a palavra tem 4 números e h tem 2.002, então o eco tem 4 + 2.002 − 1 = 2.005: a última cópia começa na última amostra da palavra e dura o comprimento inteiro de h. As primeiras 2.000 são silêncio, e restam as cinco que fazem som.

Você reparou que o eco não é só a palavra mais fraca? Uma cópia mais fraca seria 0,32; 0,16; −0,24; −0,08. A caixa borrou cada amostra para cima da seguinte, e é esse o borrão que você ouviu.

Com um atraso e dois tamanhos, medidos com um estalo, você acabou de prever o eco de uma palavra que nunca mandou.

::: /guess

Agora é a sua vez de mandar uma palavra. O laboratório dá uma nova, “eu”, e pede que você adivinhe o eco dela antes de desenhar qualquer coisa. Depois disso, arraste as amostras, mude h e ouça a voz gravada junto com o eco dela.

[[lab]]

## O nome disso é convolução

O que você acabou de fazer tem nome. Montar a saída como uma soma de cópias deslocadas da resposta ao impulso, cada uma multiplicada por uma amostra da entrada, se chama **convolução**. Não se assuste com a fórmula. Ela só diz que cada amostra solta a sua própria cópia de h, multiplicada pelo tamanho daquela amostra, e que as cópias se somam:

::: formula
\[ \part{y}{y[n]} = \part{sum}{\sum_{k}}\, \part{product}{\part{x}{x[k]}\, \part{h}{h[n - k]}} \]

```python
x = [0.8, 0.4, -0.6, -0.2]
h = [0.0] * 2000 + [0.4, 0.2]
n = 2001

y = <<sum|sum(<<product|<<x|x[k]>> * <<h|h[n - k]>>>>
        for k in range(len(x)))>>
print(round(<<y|y>>, 2))
```

```text
0.32
```

- x: Escolha um estalo da entrada, o que está na posição k.
  Here: k = 0 é a primeira amostra do “oi”, 0,8.
- h: A cópia de h desse estalo começou em k. Então, em n, essa cópia tem n − k amostras de idade, e é isto que ela está devolvendo agora.
  Here: n é 2.001, então a primeira cópia está em h[2001], que vale 0,2.
- product: Multiplique a cópia pelo tamanho do estalo dela.
  Here: 0,8 × 0,2 = 0,16.
- sum: Faça isso para cada estalo e some tudo. O Σ grandão é um sigma maiúsculo, e quer dizer só “some tudo”.
  Here: O estalo em k = 1 traz mais 0,4 × 0,4 = 0,16. As outras duas cópias ainda estão caladas.
- y: Isso é uma amostra da saída.
  Here: 0,16 + 0,16 = 0,32, o mesmo número da tabela.
- all: Cada amostra da entrada solta a sua própria cópia de h, multiplicada pelo tamanho dela. Em cada n, você soma o que todas as cópias estão devolvendo.
:::

Leia em voz alta: “a saída em n é a entrada em k, vezes h em n menos k, somado para todo k.” O \(h[n - k]\) é só uma cópia de h que começa k amostras mais tarde, o mesmo “menos quer dizer mais tarde” do estalo que mudou de lugar.

“Todo k” quer dizer todo número inteiro, o que parece um trabalhão. Só que não é, porque um termo só conta quando \(x[k]\) e \(h[n - k]\) são os dois diferentes de zero. Para n = 2.001, isso acontece em k = 0 e k = 1: 0,8 × 0,2 + 0,4 × 0,4 = 0,32.

O programa embaixo da fórmula calcula uma única amostra da saída. Para calcular todas, você coloca um segundo loop em volta dele.

[[diagram:convolution-rule]]

O programa é curto, mas com as nossas listas ele passa quase o tempo todo multiplicando por zero. A gente vai consertar isso quando for montar o cancelador.

Agora vem o asterisco. As pessoas escrevem \(y[n] = x[n] * h[n]\). Então imagine você programando tarde da noite, com dois vetores e uma fórmula com um asterisco no meio. É claro que você digita `x * h`. Só que o NumPy lê esse asterisco como “multiplique amostra por amostra”. Complete a palavra com zeros até o comprimento de h, para que [o NumPy aceite](https://numpy.org/doc/stable/user/basics.broadcasting.html), e saem 2.002 zeros. A palavra fica em n = 0 a 3, os dois números de h ficam em 2.000 e 2.001, e eles nunca se encontram.

[[diagram:pointwise]]

O seu programa diz que não tem eco nenhum, mas o seu ouvido continua escutando “...alô”. Um som mais comprido, que passasse de n = 2.000, até daria algum número diferente de zero em `x * h`, mas só naqueles dois lugares, e não seria o eco. O que você quer é `np.convolve(x, h)`, a [função de convolução](https://numpy.org/doc/stable/reference/generated/numpy.convolve.html) do NumPy.

## Uma amostra de saída por vez: virar e deslizar

Até aqui a gente fez a conta uma amostra de entrada por vez, com uma cópia inteira para cada uma. Você também pode perguntar sobre uma única amostra da saída: quais cópias caem em n = 2.002?

Escreva a palavra em cima e, embaixo de cada x[k], o número de h que encontra com ele, que é h[2002 − k]:

| k | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| x[k] | 0,8 | 0,4 | −0,6 | −0,2 |
| h[2002 − k] | 0 | 0,2 | 0,4 | 0 |
| produto | 0 | 0,08 | −0,24 | 0 |

Os produtos somam −0,16, e esse é y[2002], o eco naquela amostra. Agora olhe a fileira do h. Cada passo para a direita na palavra é um passo para a *esquerda* em h, então os dois números de h aparecem de trás para a frente: primeiro o 0,2, depois o 0,4. Para conseguir a próxima amostra da saída, você desliza esse par invertido um passo para a direita. É por isso que se diz “vire h, deslize, multiplique, some”.

[[diagram:flip-slide]]

::: pencil
Quem liga diz uma coisa nova: 0,5; −0,5 e 1, a partir de n = 0. Deslize o par invertido até n = 2.002. Quais são as duas amostras que ficam em cima dele, e quanto vale y[2002]?

:::: answer Confira
São x[1] e x[2]: −0,5 × 0,2 = −0,1 e 1 × 0,4 = 0,4. Então y[2002] = 0,3.
::::
:::

## Não é só para ecos

Será que isso é um truque só para ecos, ou funciona com qualquer sistema LTI? Vamos testar com um velho conhecido, o suavizador da lição 1, que devolve a média de cada amostra com a anterior.

Ele é linear e invariante no tempo, então deve ter uma resposta ao impulso. Mande um estalo para ele. Em n = 0 a média é (1 + 0) / 2 = 0,5, em n = 1 é (0 + 1) / 2 = 0,5, e daí em diante as duas amostras são 0. Então h = 0,5; 0,5, a partir de n = 0. Esses dois números dizem tudo sobre o suavizador.

Agora faça a convolução desses dois números com o nosso tom de 1.000 Hz, aquele que dá a volta a cada 8 amostras, 45° por passo, e que é silêncio antes de n = 0. Cada amostra da saída recebe duas cópias, \(0{,}5\,x[n] + 0{,}5\,x[n-1]\):

| n | tom que entra | saída |
|---|---|---|
| 0 | 1,000 | 0,500 |
| 1 | 0,707 | 0,854 |
| 2 | 0,000 | 0,354 |
| 3 | −0,707 | −0,354 |
| 4 | −1,000 | −0,854 |
| 5 | −0,707 | −0,854 |
| 6 | 0,000 | −0,354 |
| 7 | 0,707 | 0,354 |
| 8 | 1,000 | 0,854 |

[[diagram:smoother-response]]

De n = 1 em diante, esses são os números do suavizador na lição 1, que lá apareciam arredondados para 0,85; 0,35 e assim por diante. Repare também em n = 0! A lição 1 deixou essa posição em branco, porque a média precisava de uma amostra de antes da ligação. Aqui o tom é silêncio antes de n = 0, então a posição fica com (1,000 + 0) / 2 = 0,500.

Então um estalo descreveu o caminho do eco, e um estalo descreveu o suavizador. Por que parar aí? Vamos mandar um estalo também para o amplificador antigo, o do ×4 que cortava (*clipping*). Um estalo de tamanho 1 sairia como 4, mas é cortado em 1,0.

::: guess
Pegue esse 1,0 como a “resposta ao impulso” do amplificador. Agora você manda um estalo de tamanho 0,1. O que sai do amplificador?

- 0,1: É o que a convolução prevê, 0,1 × 1,0. Só que o amplificador não faz isso.
+ 0,4: 4 × 0,1, abaixo do limite.
- 1,0: Só quando 4 vezes o estalo chega ao limite. Este é pequeno demais para isso.
---
O amplificador devolve 0,4, quatro vezes o que a convolução prevê. O amplificador não é linear, então a resposta dele a um estalo não diz nada de confiável sobre o resto.
:::

[[diagram:booster-fails]]

::: /guess

Ou seja, o “LTI” não está ali de enfeite. Com as duas promessas, um estalo descreve o sistema inteiro. Se uma delas quebra, o estalo não diz nada sobre o resto.

## Por que um estalo basta

Funcionou com o suavizador. Mas por que *tem* que funcionar?

**Num sistema linear e invariante no tempo, a resposta ao impulso, e mais nada, decide a saída para toda entrada que começa e termina.** O truque tem três jogadas. Todo sinal é um monte de estalos. A linearidade deixa você mandar os estalos um de cada vez e somar o que sai. E a invariância no tempo diz que um estalo mandado k amostras mais tarde volta como h, k amostras mais tarde. Cada promessa é usada exatamente uma vez.

[[diagram:pile-of-clicks]]

::: cauliflower
O enunciado exato e a demonstração estão no item recolhido logo abaixo. São as mesmas três jogadas, com letras no lugar dos números, então, se você está doido para pegar aquele eco, pode voltar aqui outro dia.
:::

::: fold O teorema e a demonstração, passo a passo
**Teorema.** Seja T linear e invariante no tempo, e seja h[n] o que ele devolve para o impulso δ[n]. Então, para toda entrada x com uma quantidade finita de amostras diferentes de zero, e para todo n,

\[ T\{x[n]\} = \sum_{k} x[k]\, h[n - k]. \]

*Prova.*

::: steps
A entrada é um monte de estalos:
\[ x[n] = \sum_{k} x[k]\,\delta[n - k]. \]
Why: escolha um n qualquer. Todo termo tem \(\delta[n - k] = 0\), menos o termo com k = n, e esse vale x[n].

T cuida de um estalo de cada vez:
\[ T\{x[n]\} = \sum_{k} x[k]\,T\{\delta[n - k]\}. \]
Why: T é linear. A promessa vale para dois sinais e dois números, e usando a promessa várias vezes ela vale para qualquer quantidade finita deles. (Se x é só silêncio, sai silêncio, e os dois lados são 0.)

Cada estalo atrasado dá um h atrasado:
\[ T\{\delta[n - k]\} = h[n - k]. \]
Why: T é invariante no tempo, e h é o que sai quando entra δ.
:::

Coloque isso no segundo passo, e o que aparece é o enunciado.

\(\blacksquare\)

**Por que “uma quantidade finita”?** Porque a linearidade é uma promessa sobre dois sinais por vez, e isso se estende a qualquer quantidade *finita* deles. Uma quantidade infinita de uma vez só é um passo a mais, que pede uma condição extra do sistema. Toda ligação começa e termina, então todas as ligações estão cobertas. No caso do suavizador, dá também para conferir a fórmula direto pela regra dele, inclusive com um tom sem fim.
:::

De quebra, tem mais uma coisa. Na soma, k conta posições na palavra. Você podia muito bem contar posições em h, e juntaria os mesmos produtos em outra ordem. Então **\(x * h = h * x\)**: tanto faz qual dos dois você chama de entrada.

::: fold Por que a ordem não importa
Faça \(m = n - k\), e então \(k = n - m\). Quando k percorre todos os números inteiros, m percorre todos também. Com isso a soma vira

\[ \sum_{k} x[k]\, h[n - k] = \sum_{m} h[m]\, x[n - m], \]

que é \(h * x\) em n. Só uma quantidade finita de termos é diferente de zero, então a gente pode somar em qualquer ordem.
:::

Para um eco, essa segunda leitura ajuda muito. Como h só tem dois números diferentes de zero, a soma inteira encolhe para dois termos. O eco é a voz inteira, atrasada 2.000 amostras e multiplicada por 0,4, mais a voz inteira, atrasada 2.001 amostras e multiplicada por 0,2. Você pode escolher entre quatro cópias de h ou duas cópias da palavra.

[[diagram:two-readings]]

## Pegue o eco

De volta ao cliente irritado. O que chega no fone dele? A voz da pessoa do outro lado, que ele quer ouvir, mais o próprio eco, que ele não quer:

\[ \text{fone}[n] = \text{outro}[n] + (x * h)[n] \]

Na voz do outro lado, outro[n], você não pode mexer. Mas olhe o que você *tem* na mão. O sinal x é a voz de quem liga, e ela saiu pelo seu próprio equipamento, então você viu cada amostra dela. E dá para medir h desse mesmo lugar. Então calcule \(x * h\) por conta própria e tire do que chegou:

\[ \text{fone}[n] - (x * h)[n] = \text{outro}[n] \]

Isso é um [cancelador de eco](https://en.wikipedia.org/wiki/Echo_suppression_and_cancellation). Vamos chamar de D o atraso que você lê no estalo, e de a e b os dois tamanhos que vêm depois dele. Na linha que a gente vem medindo, D é 2.000, a é 0,4 e b é 0,2. Com a leitura de dois termos, você nem precisa fazer um loop pelos zeros:

```
guess = a * voice[n - D]
      + b * voice[n - D - 1]
clean = earpiece[n] - guess
```

Aqui `guess` é o seu palpite do eco, `voice` é a voz de quem liga, `earpiece` é o que chega no fone, e `clean` é o que sobra para essa pessoa ouvir.

[[diagram:canceller]]

Isso funciona porque a caixa cumpre as promessas. Se ela cortasse como o amplificador antigo, o eco não seria \(x * h\), e você subtrairia a coisa errada. Além disso, só funciona enquanto a caixa continuar do jeito que estava quando você mediu. Uma caixa de verdade pode ir mudando, com a temperatura, por exemplo, e aí você mede de novo. (Os canceladores que continuam medindo sozinhos usam um [filtro adaptativo](https://en.wikipedia.org/wiki/Adaptive_filter).)

Mais uma coisa antes do laboratório: como saber se você se saiu bem? O laboratório tem um **medidor de eco**. Ele eleva ao quadrado cada amostra do eco que sobrou, soma os quadrados e compara o total com o mesmo total do eco sozinho. Sem cancelador nenhum ele marca 100%, e quando o eco some, 0%. Por que quadrados? Para que uma sobra de −0,3 conte tanto quanto uma de +0,3, e para que uma sobra grande conte mais que várias pequenininhas.

O chamado de hoje está esperando. Aquela ligação mudou de rota e a caixa dela mudou de comportamento, então os números lá de cima não servem. Você vai ter que medir por conta própria.

1. Espere um momento de silêncio, mande um estalo e veja o que volta. Leia o atraso e divida os dois números que vêm depois do silêncio pelo tamanho do seu estalo.
2. Digite os três números no cancelador e toque a ligação.

Você termina quando o medidor de eco marcar 0%, e no fone só sobrar a pessoa do outro lado.

[[lab-act2]]

::: broccoli
O medidor não desce até 0%? Confira três coisas, nesta ordem. Você mandou o estalo num momento de silêncio? Dividiu o que voltou por 0,1? E o seu atraso é o n da *primeira* amostra que não é silêncio?
:::

## O seu palpite precisa ser muito exato?

Você chegou a 0% porque a linha do laboratório é boazinha. Na vida real, toda medida sai um pouco errada. Quanto isso custa?

**Tamanhos um pouco errados.** Digamos que você mediu 0,36 e 0,18, os dois 10% menores do que deviam, com o atraso certo. No “oi”, o seu palpite é 0,288; 0,288; −0,144; −0,18 e −0,036. O que sobra é 0,032; 0,032; −0,016; −0,02 e −0,004, um décimo do eco, amostra por amostra. Pela linearidade, isso vale para qualquer palavra. O medidor eleva ao quadrado, então ele marca 0,1 × 0,1 = 1%. Em vez de um cânion, fica um sussurro bem fraquinho. Nada mau!

**Atraso errado em uma amostra.** Agora os tamanhos estão perfeitos, mas o seu palpite chega uma amostra atrasado.

[[diagram:off-by-one]]

O medidor marca 133%, o que é *pior* do que não fazer nada! Olhe o que sobrou: com o palpite uma amostra atrasado, cada sobra é o quanto o eco mudou desde a amostra anterior. O problema é que no “oi” ele muda aos saltos. Ele pula do silêncio para 0,32 e, mais adiante, cai de 0,32 para −0,16. Elevados ao quadrado e somados, esses saltos pesam mais que o próprio eco.

Mas ainda não dá para generalizar. Uma onda lenta dá passos pequenos de uma amostra para a outra, então sobra pouco. No tom constante de 1.000 Hz, o mesmo atraso de uma amostra deixa 59%. A figura mostra como fica em cada altura:

[[diagram:slip-tones]]

Ou seja, um atraso de uma amostra estraga mais quanto mais agudo é o som. Num tom constante, tudo o que está acima de mais ou menos 1.333 Hz fica pior do que sem cancelador nenhum. (Com atrasos maiores, deixa de valer que quanto mais agudo, pior, como você já vai ver.)

::: fold De onde saem essas porcentagens
Pegue um tom constante, com os tamanhos certos e um palpite atrasado em k amostras, de modo que guess[n] = echo[n − k]. O eco de um tom constante é um tom da mesma altura (lição 1), digamos \(A\cos(\omega n + \varphi)\), em que ω é o passo do ângulo por amostra, 360° × f ÷ 8.000. A identidade \(\cos P - \cos Q = -2\operatorname{sen}\frac{P+Q}{2}\operatorname{sen}\frac{P-Q}{2}\), uma das [identidades de soma em produto](https://en.wikipedia.org/wiki/List_of_trigonometric_identities#Sum-to-product_identities), mostra o que sobra:

\[ \begin{aligned} &A\cos(\omega n + \varphi) - A\cos(\omega (n-k) + \varphi) \\ &= -2A\operatorname{sen}\tfrac{\omega k}{2}\,\operatorname{sen}(\omega n + \varphi - \tfrac{\omega k}{2}). \end{aligned} \]

Isso é um tom outra vez, \(2\operatorname{sen}\frac{\omega k}{2}\) vezes maior (não importa aqui se esse número é positivo ou negativo). Abaixo de 4.000 Hz, e contando um número inteiro de repetições, a soma dos quadrados de um tom depende só do tamanho dele. Não importa em que ponto do ciclo ele começa, nem se você chama de seno ou de cosseno. Então o medidor marca

\[ 4\operatorname{sen}^2\tfrac{\omega k}{2} = 2 - 2\cos(\omega k). \]

Em 4.000 Hz a fórmula também vale, como dá para conferir com 1, −1, 1, −1. Para um atraso de uma amostra em 1.000 Hz, ela dá 2 − 2 cos 45° = 0,586. A tabela mostra esse caso, amostra por amostra, bem depois que o eco começou:

| n | eco | palpite | sobra |
|---|---|---|---|
| 2.100 | −0,541 | −0,283 | −0,259 |
| 2.101 | −0,483 | −0,541 | 0,059 |
| 2.102 | −0,141 | −0,483 | 0,341 |
| 2.103 | 0,283 | −0,141 | 0,424 |
| 2.104 | 0,541 | 0,283 | 0,259 |
| 2.105 | 0,483 | 0,541 | −0,059 |
| 2.106 | 0,141 | 0,483 | −0,341 |
| 2.107 | −0,283 | 0,141 | −0,424 |

(Cada número é arredondado separadamente, então uma diferença pode parecer errada em 0,001.)
:::

Então quanto mais atrasado o palpite, pior fica? Teste num tom, mas antes faça a sua aposta.

[[slip-lab]]

Um tom constante consegue enganar você direitinho: ele fica igual depois de cada repetição, então não dá para saber por ele se você está no tempo certo ou uma repetição inteira atrasado. Um estalo não engana assim, porque ele acontece uma vez só, então o lugar onde ele volta só pode ser o atraso certo. É por isso que você lê o atraso num estalo.

Se o atraso estiver muito errado, digamos 20 amostras, a sobra de um tom constante pode dar qualquer valor entre 0% e 400%, dependendo da altura. Na média, dando o mesmo peso a todos os tons de 300 a 3.400 Hz, ela fica em cerca de 200%.

E uma voz de verdade? Ela é quase toda feita de ondas lentas. Na ligação gravada do laboratório, mais de 90% do som fica abaixo de 1.333 Hz, e um atraso de uma amostra deixa só mais ou menos um quarto do eco. Experimente: depois de consertar a sua linha, coloque o atraso uma amostra além do certo, com o medidor na ligação.

## Resumindo

::: recap
- Um **impulso** é um único estalo: 1 em n = 0 e 0 em todo o resto. A **resposta ao impulso** h[n] é o que um sistema devolve para ele.
- A **convolução**, \(x * h\), soma cópias deslocadas de h, uma para cada amostra da entrada, multiplicada por essa amostra. O asterisco não é multiplicação.
- Num sistema LTI, h dá a saída para toda entrada que começa e termina. Num sistema que não é LTI, como o amplificador que corta, um estalo diz muito pouco.
- O seu eco é \(x * h\), e você tem x. Então meça h com um estalo num momento de silêncio, e subtraia.
- Tamanhos um pouco errados deixam um pouco de eco. Um atraso errado em uma única amostra já estraga bastante, principalmente nas partes mais agudas e rápidas da voz.
:::

## Antes de seguir, dê um palpite

::: fold Qual é a resposta ao impulso de “espere 2.000 amostras e só então envie”?
Um único 1 em n = 2.000, e zeros em todo o resto. Isso é \(\delta[n - 2000]\): o estalo entra, e 2.000 amostras depois sai o mesmo estalo.
:::

::: fold Você faz a convolução de uma ligação inteira com δ[n]. O que sai?
Sai a ligação, sem mudança nenhuma. Cada amostra solta uma “cópia” que é uma única barra, do tamanho dela e no lugar dela. O sistema que não faz nada tem δ[n] como resposta ao impulso.
:::

::: fold Um estalo de tamanho 0,1 volta como 0,05 e depois −0,01. Quanto vale h depois do silêncio?
0,5 e −0,1. É só dividir cada um pelo tamanho do estalo. Um tamanho pode ser negativo, e aí aquela parte do eco volta de cabeça para baixo.
:::

## Achou o bug?

Um colega não acredita no seu eco. “Eu fiz a convolução”, ele garante, “e não tem nada lá.” Este é o código. O que aconteceu?

```python
word = [0.8, 0.4, -0.6, -0.2]
h = [0.0] * 2000 + [0.4, 0.2]

def convolve(x, h):
    y = [0.0] * len(x)
    for n in range(len(y)):
        for k in range(n + 1):
            y[n] += x[k] * h[n - k]
    return y

print(convolve(word, h))
```

::: fold Mostra aí
O programa imprime quatro zeros, e todos eles estão certos! A lista de saída só tem o comprimento da palavra, então ela para em n = 3, e o eco só começa em n = 2.000. Um eco dura mais que a palavra que o criou. A saída completa tem `len(x) + len(h) - 1` amostras, 2.005 neste caso, e o loop precisa pular todo par que caia fora de uma das duas listas.
:::

## Agora é com você

1. Um sistema tem h = 1, 1, a partir de n = 0. Mande para ele as duas amostras 2 e −1. O que sai?
2. Pegue o arquivo inicial, no alto desta página, e rode. Ele coloca um eco numa ligação, e o cancelador dele ainda não faz nada. Faça o medidor de eco (na tela do programa, `Echo meter`) marcar 0% medindo a caixa com um estalo, sem espiar os números dela.
3. Passe o sinal pelo suavizador duas vezes seguidas. Qual é a resposta ao impulso dessa dupla?

::: fold Confira as respostas
**Na primeira**, a saída é 2, 1, −1. As cópias são 2, 2 e, uma amostra depois, −1, −1.

**Na segunda**, compare o seu programa com o arquivo final. Ele manda um estalo de 0,1, procura a primeira amostra que não é silêncio e divide por 0,1.

**Na terceira** a resposta é 0,25; 0,5; 0,25. Um estalo sai do primeiro suavizador como 0,5; 0,5, e o segundo suavizador transforma cada um desses números numa cópia própria de 0,5; 0,5. É outra convolução, de h com h.
:::

## Na próxima ligação

O eco sumiu. O cliente agora termina uma frase inteira sem discutir com ninguém, e ainda agradece.

Só que aí a sua empresa abre uma rota nova para o leste, e começam os chamados: “Todo mundo está com a voz abafada, como se falasse atrás de uma parede.” Você vai ouvir, e as palavras estão todas lá. Não tem zumbido nem eco, mas a voz perdeu a nitidez.

A sua linha é linear e invariante no tempo, então ela não pode ter inventado nada. Alguma coisa foi tirada da voz. O que foi, exatamente? E como colocar de volta?
