# O zumbido de quem fala alto

## O chefe que fala dentro de uma vuvuzela

Parabéns, agora você cuida de uma linha telefônica! Ela transforma a voz em números, manda os números para o outro lado do país e, na outra ponta, transforma tudo em voz de novo. Esse sistema entrou no ar na semana passada, mas as reclamações já começaram a chegar.

Dá para separar as reclamações em dois montes. Quem fala baixo está feliz: “Dá para ouvir direitinho.” Já quem fala alto reclama: “Tem um zumbido áspero, rachado, em cima da minha voz.” E tem uma que resume tudo: “Meu chefe parece que está gritando dentro de uma vuvuzela.”

Então você põe para tocar a gravação de alguém que fala alto, e faz uma careta, porque é verdade: debaixo da voz tem um som arranhado, como um alto-falante barato que alguém aumentou demais.

Estranho, não é? A sua linha roda exatamente o mesmo código para todo mundo. Ela não sabe quem está gritando. Quem fala mais alto devia sair mais alto, e pronto! Por que ela transformaria uma pessoa em vuvuzela?

Este curso tem dezesseis bugs como este esperando por você, e este é o primeiro. Vamos ver o que está passando de verdade por esse fio.

## O que passa pelo fio?

Quando você fala, você empurra o ar. Um microfone sente esses empurrões e transforma tudo numa tensão que sobe e desce do mesmo jeito. A sua linha mede essa tensão 8.000 vezes por segundo, e a cada vez anota um número. Um número desses se chama **amostra**: uma medida do som num instante.

É só isso que passa pelo fio: não tem voz nem chefe, só uma lista muito comprida de números.

[[diagram:samples]]

Avance pela figura passo a passo e guarde o último quadro na cabeça: as amostras são pontos em cima de uma onda lisa, e a onda continua existindo entre um ponto e outro. Você vai precisar dessa imagem daqui a pouco.

Uma lista de números assim, um para cada instante, se chama **sinal**. A gente escreve x[n] para o número que está na posição n. Então x[0] é a primeira amostra, x[1] é a seguinte, e um segundo de ligação vai de x[0] até x[7999]. (Quem programa se sente em casa. É um vetor (*array*), e ainda por cima começa no zero.)

Só que a voz é uma coisa complicada. A gente queria algo mais simples para fazer experiências, e o som mais simples que existe é o de um diapasão. Um som assim se chama **tom**: uma onda constante, que se repete num ritmo fixo. A gente conta as repetições por segundo em hertz (Hz), e esse número é a frequência do tom. O ouvido percebe a frequência como a **altura** do som. Quanto mais repetições, mais agudo o som.

De onde saem os números de um tom? Eles saem do cosseno, aquela onda das aulas de matemática. Comece num ângulo de 0° e, a cada amostra, avance

\[ 360° \times \text{a frequência do tom em Hz} \div 8{.}000. \]

Para 1.000 Hz, isso dá 45° por amostra. Depois de oito passos você deu a volta inteira, e o desenho começa outra vez.

[[diagram:tone-steps]]

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| ângulo | 0° | 45° | 90° | 135° | 180° | 225° | 270° | 315° | 360° |
| tom de 1.000 Hz | 1,00 | 0,71 | 0,00 | −0,71 | −1,00 | −0,71 | 0,00 | 0,71 | 1,00 |

Você vai ver muito essa fileira de números hoje. Um tom mais fraco é a mesma lista, multiplicada por um número pequeno que a gente chama de tamanho do tom. Com tamanho 0,2, ela fica 0,20; 0,14; 0,00; −0,14; e assim por diante.

::: pencil
Quantos graus um tom de 500 Hz avança por amostra? E depois de quantas amostras ele começa de novo?

:::: answer Confira
360° × 500 ÷ 8.000 dá 22,5° por amostra, então são 16 amostras para completar a volta. Com metade da frequência, a volta leva o dobro de amostras.
::::
:::

::: questions
**Mas os meus clientes não ficam tocando diapasão uns para os outros. Por que testar com tons?**
Porque uma voz, no fim das contas, é um monte de tons de alturas diferentes, todos somados. É uma afirmação e tanto, e você vai ver com os próprios olhos mais para a frente. Por hoje, confie em mim. (Se não der para esperar, a palavra mágica é [série de Fourier](https://en.wikipedia.org/wiki/Fourier_series).)

**A linha carrega qualquer tom que eu quiser?**
Não, só até 4.000 Hz, que é a metade das 8.000 amostras por segundo, e bem no limite a coisa já fica meio bamba. Esse limite se chama [frequência de Nyquist](https://en.wikipedia.org/wiki/Nyquist_frequency), e mais para a frente ele ainda vai dar trabalho.
:::

## Uma caixa com uma tarefa só

Entre o microfone e o ouvido lá na outra ponta, os seus números passam por uma fila de programinhas. Cada um recebe um sinal, faz alguma coisa com ele e passa outro sinal adiante. Qualquer regra desse tipo se chama **sistema**: entra um sinal, sai um sinal.

[[diagram:system]]

“Multiplique cada amostra por 4” é um sistema. “Tire a média entre cada amostra e a anterior” é um sistema, e “espere 2.000 amostras e só então envie” também é. A sua linha inteira é um sistema, feito de outros menores.

Nas fórmulas, o sistema se chama T, e a saída dele é y[n] = T{x[n]}. A notação assusta mais do que deveria: T é a regra, x entra e y sai.

Uma dessas caixas fabrica a vuvuzela. De qual você desconfiaria primeiro?

## Conheça o amplificador

Os números da linha seguem uma escala em que 1 é o máximo. O microfone de um telefone barato entrega números miudinhos. O maior que as suas ligações de teste já registraram foi 0,5, e isso já conta o viva-voz, em que duas pessoas falam ao mesmo tempo no mesmo microfone. Por isso, logo no começo da fila tem uma caixa que a gente vai chamar de amplificador. O amplificador tem uma linha de código, e morre de orgulho dela:

```
output[n] = 4 * input[n]
```

Só que ele não é o último a mexer no número. Logo depois vem o chip, que guarda o resultado num inteiro de 16 bits, e um inteiro desses tem um máximo e um mínimo. O maior representa +1, e o menor, −1. (Para ser bem chato: o maior é um tiquinho menor que +1. Vamos chamar de 1.)

::: talk
**Amplificador:** Toma, este aqui é 1,41.

**Chip:** Eu não tenho 1,41. Tenho 1.

**Amplificador:** Mas eu calculei com o maior carinho!

**Chip:** Acredito. Só que a minha prateleira acaba no 1, então anotei 1. É o mais perto que eu tenho.

**Amplificador:** E você nem pensou em avisar alguém?

**Chip:** Ninguém perguntou. Eu faço isso o dia inteiro.
:::

Achatar no limite tudo o que passa do intervalo se chama **corte** (*clipping*). Acontece com toda amostra grande demais, de qualquer pessoa, sem mensagem de erro e sem aviso. Então o que o amplificador faz de verdade é “multiplicar por 4 e depois cortar tudo o que passar de −1 ou +1”.

Antes de continuar, faça a sua aposta. Uma pessoa que fala baixo e outra que fala alto mandam um tom de 1.000 Hz cada uma, a primeira com tamanho 0,2, a segunda com 0,5.

[[predict-clean]]

Vamos mandar os dois pelo amplificador, amostra por amostra. Primeiro o de quem fala baixo:

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| entrada | 0,20 | 0,14 | 0,00 | −0,14 | −0,20 | −0,14 | 0,00 | 0,14 |
| × 4 | 0,80 | 0,57 | 0,00 | −0,57 | −0,80 | −0,57 | 0,00 | 0,57 |
| guardado | 0,80 | 0,57 | 0,00 | −0,57 | −0,80 | −0,57 | 0,00 | 0,57 |

Nada sai do intervalo, então o chip não tem o que cortar. É o mesmo tom, só que quatro vezes maior, uma beleza. Agora é a vez do chefe:

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| entrada | 0,50 | 0,35 | 0,00 | −0,35 | −0,50 | −0,35 | 0,00 | 0,35 |
| × 4 | 2,00 | 1,41 | 0,00 | −1,41 | −2,00 | −1,41 | 0,00 | 1,41 |
| guardado | 1,00 | 1,00 | 0,00 | −1,00 | −1,00 | −1,00 | 0,00 | 1,00 |

Ai. Alguém pegou um morro redondinho e passou a faca no topo.

[[diagram:clip]]

Então o volume faz diferença, sim, mesmo com o código igual para todo mundo. O amplificador pede números que o chip não consegue anotar, mas só quando alguém fala alto.

## Ainda é o mesmo tom?

Como saber se uma lista de números é um tom puro ou outra coisa? Existe um testezinho maravilhoso para isso, e você só precisa de um lápis.

Pegue um tom qualquer e escolha uma amostra qualquer. Some a que vem antes dela com a que vem depois. O resultado é sempre a amostra do meio vezes um número fixo! Para 1.000 Hz, esse número é 1,414, ou seja, 2 × cos 45°. Cada frequência tem o seu número, que é sempre 2 × o cosseno do ângulo que o tom avança por amostra. Vamos chamar isso de **regra dos vizinhos**. (Por que funciona? A gente vai ver mais adiante, ainda nesta lição.)

Olhe de novo para a última linha da tabela do chefe: 1, 1, 0, −1, −1, −1, 0, 1. Ela continua se repetindo a cada oito amostras. Será que ainda é um tom de 1.000 Hz, só que mais feinho? Vamos perguntar aos vizinhos.

[[diagram:neighbor-rule]]

| qual lista | vizinhos | 1,414 × a do meio | bate? |
|---|---|---|---|
| limpa, n = 1 | 1,00 + 0,00 = 1,00 | 1,00 | sim |
| limpa, n = 4 | −0,707 − 0,707 = −1,414 | −1,414 | sim |
| cortada, n = 1 | 1 + 0 = 1 | 1,414 | não |
| cortada, n = 4 | −1 − 1 = −2 | −1,414 | não |

A lista limpa passa e a cortada não. Então, seja lá o que está saindo do amplificador, não é mais um tom puro de 1.000 Hz.

Então o que é? Aí vem a surpresa: são *dois* tons. A lista achatada é exatamente um tom de 1.000 Hz de tamanho 1,207, menos um tom de 3.000 Hz de tamanho 0,207. Não acredita? Confira as duas primeiras amostras (o de 3.000 Hz avança 135° por vez):

| n | 1,2071 × cos(45° × n) | 0,2071 × cos(135° × n) | o primeiro menos o segundo |
|---|---|---|---|
| 0 | 1,207 | 0,207 | 1,00 |
| 1 | 0,854 | −0,146 | 1,00 |

Aqui estão as oito amostras de uma vez:

[[diagram:two-tones]]

(Como é que uma das partes pode ser 1,207, se o chip para no 1? É que o tom pequeno puxa para baixo justamente onde o grande ia passar do ponto.)

Está aí a sua vuvuzela. Ninguém falou nada em 3.000 Hz naquele telefone. Foi o amplificador que fabricou esse tom, do nada, com mais ou menos um sexto do tamanho da própria voz. Já a voz de quem fala baixo nunca encosta no limite, por isso nunca ganha esse tom de brinde.

Agora vá ouvir o amplificador com os seus próprios ouvidos. Aumente a voz de quem está falando, um pouquinho de cada vez, e ache o ponto onde o zumbido começa.

[[lab]]

## Duas promessas

Quer dizer que o amplificador inventa tons. Será que todo sistema faz isso? Se a gente soubesse quais *não conseguem*, saberia que tipo de caixa usar. E a resposta é que basta o sistema cumprir duas promessas.

**A primeira promessa é sobre somar.** Dobre a entrada, e a saída dobra. Some duas entradas, e sai a soma das duas saídas. Um sistema que sempre faz isso se chama **linear**. Numa fórmula só, para quaisquer dois sinais \(x_1\) e \(x_2\) e quaisquer dois números a e b:

::: formula
\[ \part{left}{T\{\part{mix}{a\,x_1[n] + b\,x_2[n]}\}} = \part{right}{a\,\part{one}{T\{x_1[n]\}} + b\,\part{two}{T\{x_2[n]\}}} \]

```python
def T(x):
    return 4 * x

a, b = 2, 1
x1, x2 = 0.2, 0.1

print(<<left|T(<<mix|a * x1 + b * x2>>)>>)
print(<<right|a * <<one|T(x1)>> + b * <<two|T(x2)>>>>)
```

```text
2.0
2.0
```

- mix: Multiplique cada sinal pelo seu número e some os dois, antes que o sistema veja qualquer coisa.
  Here: T é um ×4 perfeito, sem chip nenhum atrás. Uma amostra de cada sinal já resolve: 2 × 0,2 + 1 × 0,1 = 0,5.
- left: Passe essa mistura pelo sistema. Esse é o lado esquerdo.
  Here: 4 × 0,5 = 2.
- one: Agora comece de novo e passe o primeiro sinal sozinho.
  Here: 4 × 0,2 = 0,8.
- two: O segundo também passa sozinho.
  Here: 4 × 0,1 = 0,4.
- right: Só agora multiplique cada saída pelo seu número e some as duas. Esse é o lado direito.
  Here: 2 × 0,8 + 1 × 0,4 = 2, igual ao lado esquerdo.
- all: Num sistema linear, os dois lados são iguais para todo par de sinais e para quaisquer a e b. Um exemplo que funciona não prova que o sistema é linear, mas um só que falhe já prova que não é.
:::

Leia como dois caminhos para casa. No da esquerda, você multiplica e soma primeiro, e depois passa pelo sistema. No da direita, passa pelo sistema primeiro, e depois multiplica e soma. **Para um sistema linear, tanto faz o caminho que você pega.** (Essa linha é conhecida como o princípio da [superposição](https://en.wikipedia.org/wiki/Superposition_principle).)

[[diagram:superposition]]

E o amplificador, cumpre essa promessa? Dê 0,2 para o amplificador de verdade, com o chip atrás, e sai 0,8. Dobre para 0,4, e devia sair 1,6, mas sai 1. Então ele não cumpre a promessa: o amplificador de verdade não é linear. Ele só se comporta como o ×4 linear enquanto as saídas ficam dentro do intervalo.

**A segunda promessa é sobre esperar.** Mande a mesma coisa mais tarde, e a saída é a mesma de antes, atrasada o mesmo tanto. Um sistema assim se chama **invariante no tempo**: a regra dele vale do mesmo jeito em qualquer instante. Se x[n] dá y[n], então, para todo número inteiro \(n_0\):

\[ x[n - n_0] \to y[n - n_0] \]

Digamos que \(n_0\) seja 3. Aí tudo entra três amostras mais tarde, e sai três amostras mais tarde. (Ele também pode ser negativo. Aí tudo acontece mais cedo.) Nisso o amplificador vai bem. Ele trata a amostra 5 exatamente como trata a amostra 5.000.

[[diagram:time-invariance]]

Então o amplificador cumpre uma promessa e quebra a outra. Um sistema que cumpre as duas é linear e invariante no tempo, ou, abreviando, **LTI** (*linear time-invariant*). Daqui para a frente você vai topar com essas três letras em todo canto.

Aqui vão mais três caixas que podem aparecer numa linha telefônica. Elas inventam tons? Dê um palpite para cada uma antes de olhar.

[[systems]]

## Quatro suspeitos

Vamos interrogar um de cada vez, com números de verdade.

### O amplificador e o viva-voz

Duas pessoas que falam baixo dividem um viva-voz, uma com um tom de 1.000 Hz, a outra com um de 500 Hz, os dois de tamanho 0,2. Quando só uma fala, a voz dela sai do amplificador com 0,8, limpinha. Então, com as duas falando juntas, o áudio também vai sair limpo, certo?

| n | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| amplificadas separadas, depois somadas | 1,60 | 1,31 | 0,57 | −0,26 |
| somadas, depois amplificadas | 1,00 | 1,00 | 0,57 | −0,26 |

[[diagram:speakerphone]]

Não vai, não. Cada voz passa bem sozinha, mas as duas juntas fazem zumbido. Aí tem uma armadilha danada. Você podia testar o amplificador com cem pessoas falando baixo, uma depois da outra, e ele ia passar cem vezes. Aí você pensa: “Então é linear!” Não é. Ser linear é uma promessa sobre *somas*, para *toda* entrada, e você não testou soma nenhuma.

### O suavizador

Ele devolve a média de cada amostra com a anterior:

```
output[n] = (input[n] + input[n - 1]) / 2
```

Dobre tudo, e a média dobra. Some dois sinais, e as médias deles se somam. Então o suavizador é linear. Ele também faz a mesma coisa em qualquer n, então é invariante no tempo. São as duas promessas cumpridas! Mas olhe o que ele faz com o nosso tom. (A primeira célula está vazia porque não existia amostra antes da ligação.)

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| entrada | 1,00 | 0,71 | 0,00 | −0,71 | −1,00 | −0,71 | 0,00 | 0,71 | 1,00 |
| saída | | 0,85 | 0,35 | −0,35 | −0,85 | −0,85 | −0,35 | 0,35 | 0,85 |

Isso não tem cara de ser o mesmo tom, nem de longe. O maior número é 0,85, e tudo escorregou para o lado. Será que a gente pegou outra vuvuzela?

::: pencil
Pergunte à regra dos vizinhos. Pegue a saída do suavizador em n = 2, e depois em n = 4. Essa saída passa no teste?

:::: answer Confira
Passa. Em n = 2, os vizinhos são 0,85 e −0,35, que juntos dão 0,50, e 1,414 × 0,35 dá 0,49. Em n = 4, são −0,35 e −0,85, que juntos dão −1,20, e 1,414 × −0,85 dá −1,20. (O 0,01 que falta é só arredondamento nosso.) Funciona em todo n a partir do 2. Continua sendo um tom puro de 1.000 Hz!
::::
:::

Lembra daquele quadro do começo, os pontos em cima de uma onda lisa? Desenhe a onda passando pelos pontos do suavizador, e o mistério acaba:

[[diagram:smoother]]

É a mesma onda, só que um pouco menor e meia amostra atrasada. O topo dela fica em 0,92, mas cai bem no meio de dois pontos, e por isso nenhuma amostra mostra esse valor.

### O fade-in

Este pede licença para entrar: em vez de começar no volume máximo, vai aumentando ao longo das primeiras 8 amostras da ligação:

```
output[n] = min(n / 8.0, 1.0) * input[n]
```

Cada amostra só é multiplicada por um número próprio. Então, se você dobra a entrada, a saída dobra, e se soma duas entradas, as saídas se somam. Então o fade-in é linear. Mas a amostra 1 é multiplicada por 1/8, e a amostra 8, por 1. Faz diferença *quando* você fala, então ele não é invariante no tempo. O nosso tom sai como 0; 0,09; 0; −0,27; −0,50; −0,44; 0; 0,62; 1,00. Em n = 1, a soma dos vizinhos dá 0, mas 1,414 × 0,09 dá 0,13, então a saída não é um tom puro.

[[diagram:fader]]

### Somar uma constante

“Some 0,1 a cada amostra.” Essa regra parece inofensiva, e até cumpre a promessa sobre esperar. Mas uma pergunta rápida mostra o defeito dela: o que sai se você mandar silêncio? Silêncio é uma entrada qualquer multiplicada por 0. Se o sistema é linear, a saída também tem que vir multiplicada por 0, e isso é silêncio. Então, num sistema linear, **entrou silêncio, sai silêncio**. Este aqui transforma silêncio em 0,1, 0,1, 0,1, então não é linear.

[[diagram:constant]]

Ele levanta a onda inteira para fora da linha do zero. Se você pensar bem, uma constante também é um tom, só que muito preguiçoso: 0 Hz. Esse tom também ninguém falou.

São quatro caixas, então, e só a que cumpriu as *duas* promessas deixou o nosso tom em paz. Isso é sorte ou é lei?

## Um sistema LTI não consegue inventar tons

É lei, e isso é uma ótima notícia, porque quer dizer que você não precisa testar um sistema com todos os tons do mundo. **Mande um tom para um sistema LTI, espere estabilizar, e sai um tom da mesma altura. Ele pode sair maior ou menor, pode até sumir, e pode sair deslocado. Mas nunca vem acompanhado de um tom novo.**

A prova é um pequeno truque de mágica, e funciona assim. (Imagine um tom que está tocando desde sempre, então não existe um começo para atrapalhar. Uma ligação de verdade começa em algum momento, e as primeiras amostras podem ser diferentes, como a célula vazia do suavizador. Depois disso o sistema estabiliza, e a lei vale. Existem umas poucas caixas esquisitas que nunca estabilizam, como uma que vai somando tudo o que já ouviu na vida. O termo para pesquisar é [estabilidade](https://en.wikipedia.org/wiki/BIBO_stability). As nossas caixas de hoje não têm esse problema.)

Pegue três cópias do tom: uma adiantada em uma amostra, uma atrasada em uma amostra, e uma que fica no lugar, multiplicada por −1,414, que é o número da regra dos vizinhos para 1.000 Hz com o sinal trocado. Some as três. A regra dos vizinhos diz que não sobra nada, nada mesmo. Você construiu silêncio com três tons.

Agora mande esse silêncio pelo sistema. Entrou silêncio, sai silêncio. Só que o sistema não sabe que era um truque! Ele tem que tratar as três cópias como sempre trata. Ele cumpre a promessa sobre esperar, então as cópias deslocadas saem deslocadas do mesmo jeito. E cumpre a promessa sobre somar, então as três saídas continuam somando zero.

[[diagram:proof]]

Mas três cópias da *saída* somando zero são a regra dos vizinhos outra vez, com o mesmo 1,414. Quer dizer que a saída passa no teste de um tom de 1.000 Hz.

Será que tudo o que passa no teste precisa mesmo ser um tom? Precisa, e essa é a segunda metade do truque. Se você conhece duas amostras seguidas, a regra entrega a próxima, depois a outra, como dominós caindo:

[[diagram:chain]]

Ou seja, dois números decidem a lista inteira. E um tom de 1.000 Hz tem exatamente dois botões, o tamanho e o ângulo onde ele começa. Dois números para acertar, dois botões para girar. Experimente com os dois primeiros números da saída do suavizador:

[[knobs]]

Quando a sua onda passa pelos dois pontos, os dominós fazem o resto. Todas as outras amostras têm que bater também. Então a saída *é* aquele tom.

E uma voz? Uma voz é uma soma de tons, e um sistema linear trata cada um deles como se estivesse sozinho. Por isso um sistema LTI não consegue colocar numa voz um único tom que não estava lá antes. Não é que ele não faça. Ele *não consegue*.

::: cauliflower
A prova completa está escondida logo abaixo, passo a passo. Se você acredita no truque de mágica, pode pular hoje. Nada do que vem depois nesta lição depende dela.
:::

::: fold A prova completa, passo a passo
**O que vamos mostrar.** Seja T linear e invariante no tempo, e suponha que ele tenha uma resposta para um tom sem começo nem fim. Se entra \(x[n] = \cos(\omega_0 n)\), então sai \(y[n] = A\cos(\omega_0 n + \varphi)\), para algum tamanho A e algum ângulo inicial \(\varphi\). Aqui, \(\omega_0\) é o passo do ângulo por amostra, 45° no nosso tom de 1.000 Hz.

::: steps
O tom obedece à regra dos vizinhos, com \(c = 2\cos\omega_0\):
\[ x[n+1] + x[n-1] = c\,x[n]. \]
Why: \(\cos(A + B) + \cos(A - B) = 2\cos A\cos B\), com \(A = \omega_0 n\) e \(B = \omega_0\). É uma das [identidades de produto em soma](https://en.wikipedia.org/wiki/List_of_trigonometric_identities#Product-to-sum_identities). Para 1.000 Hz, c vale 1,414, e para 2.000 Hz vale 0.

Passe tudo para um lado só e chame de w. Ele é 0 para todo n:
\[ w[n] = x[n+1] + x[n-1] - c\,x[n] = 0. \]
Why: é o primeiro passo, reorganizado. Este é o silêncio feito de três cópias.

As duas cópias deslocadas saem como saídas deslocadas:
\[ T\{x[n+1]\} = y[n+1], \qquad T\{x[n-1]\} = y[n-1]. \]
Why: T é invariante no tempo. Na primeira, tome \(n_0 = -1\), porque \(x[n - (-1)]\) é \(x[n+1]\), e na segunda, \(n_0 = 1\).

Então w sai como
\[ T\{w[n]\} = y[n+1] + y[n-1] - c\,y[n]. \]
Why: w é uma soma de sinais multiplicados por números e T é linear, então a saída dele é a mesma soma das saídas deles.

Mas w é silêncio, então essa saída é 0 para todo n, e
\[ y[n+1] + y[n-1] = c\,y[n]. \]
Why: um sistema linear transforma silêncio em silêncio. Agora y obedece à mesma regra dos vizinhos, com o mesmo c.

Duas amostras seguidas determinam todas as outras.
Why: escrita como \(y[n+1] = c\,y[n] - y[n-1]\), a regra constrói cada amostra a partir das duas anteriores. Virada ao contrário, ela também funciona para trás.

Toda onda \(A\cos(\omega_0 n + \varphi)\) obedece a essa mesma regra.
Why: a identidade do primeiro passo vale para qualquer ângulo inicial, e multiplicar por A não muda nada.

Existe um ajuste de A e \(\varphi\) que acerta \(y[0]\) e \(y[1]\).
Why: faça \(P = y[0]\) e \(Q = (y[1] - P\cos\omega_0) \div \operatorname{sen}\omega_0\). Então \(P\cos(\omega_0 n) + Q\operatorname{sen}(\omega_0 n)\) acerta os dois. E isso é uma onda só: seja A a distância do ponto \((P, -Q)\) até a origem e \(\varphi\) o ângulo dele, de modo que \(A\cos\varphi = P\) e \(A\operatorname{sen}\varphi = -Q\).

Essa onda e y têm as mesmas duas amostras e a mesma regra, então são iguais em todo lugar: \(y[n] = A\cos(\omega_0 n + \varphi)\).
Why: os dominós. Duas amostras determinam todas as outras. \(\blacksquare\)
:::

**Aqui estão os dominós com números**, começando do 0,854 e do 0,354 do suavizador. (A gente arredonda em cada passo, então o último algarismo pode variar em 1.)

| 1,414 × a última − a anterior | resultado | suavizador |
|---|---|---|
| 1,414 × 0,354 − 0,854 | −0,353 | −0,35 |
| 1,414 × −0,353 − 0,354 | −0,853 | −0,85 |
| 1,414 × −0,853 − (−0,353) | −0,853 | −0,85 |

**Duas alturas pedem uma conversa à parte.** Em 0 Hz e em 4.000 Hz, \(\operatorname{sen}\omega_0\) é 0, e não dá para dividir por ele. (Nesses casos, mudar o ângulo inicial só muda o tamanho, então os dois botões fazem o papel de um só.) Mas essas duas são ainda mais fáceis. Uma constante continua igual depois de um deslocamento de uma amostra, então a saída dela também tem que continuar igual, e isso é uma constante. E 4.000 Hz é 1, −1, 1, −1, então deslocar uma amostra só troca o sinal de cada uma. A saída tem que fazer o mesmo, e isso é um tom de 4.000 Hz outra vez.

**Por que “sem começo”?** Pegue a caixa que vai somando tudo e comece um tom de 1.000 Hz de tamanho 1 em n = 0. Sai um tom de 1.000 Hz, mais uma constante de 0,5 que nunca vai embora. Ela é a lembrança do começo. Para um tom sem começo, essa caixa não tem resposta nenhuma, porque a soma dela nunca chega a um valor fixo. Um sistema estável sempre tem uma resposta, e a lembrança que ele guarda do começo vai se apagando.

**Em que passo cada suspeito cai fora?** O amplificador cumpre a promessa sobre esperar, então o terceiro passo funciona. Ele não é linear, então o quarto falha. Com o fade-in é o contrário: ele é linear, mas já o terceiro passo falha. Você precisa das duas promessas. Perdeu uma, os tons novos conseguem entrar.
:::

## Onde mora o zumbido

Agora você sabe o que deu errado. Enquanto as saídas ficam dentro do intervalo, o amplificador se comporta como o ×4 linear, e esse não consegue inventar nada. Quando uma saída passa do limite, a proteção acaba.

Mas onde é que os tons novos vão parar? Com um tom só, eles são surpreendentemente arrumadinhos. A nossa lista cortada continua se repetindo a cada 8 amostras. Para caber num padrão desses, um tom precisa completar um número inteiro de voltas nessas 8 amostras. Por isso os novos ficam em múltiplos inteiros da altura original: três vezes, cinco vezes, e assim por diante. Esses tons se chamam [harmônicos](https://en.wikipedia.org/wiki/Harmonic). (A ideia de que toda lista que se repete é feita de tons assim é a série de Fourier outra vez, então por hoje fica na base da confiança.)

Por que não duas e quatro vezes? Olhe a lista mais uma vez. Depois de meia volta, quatro amostras, ela virou de ponta-cabeça: 1, 1, 0 se transformou em −1, −1, 0. Então todo tom que está ali dentro tem que virar de ponta-cabeça nessas quatro amostras também. O tom com o triplo da frequência dá uma volta e meia, então vira. O do dobro dá exatamente uma volta inteira, e volta para onde estava, sem virar. Por isso o tom do dobro não pode estar ali.

E cadê o de cinco vezes, o de 5.000 Hz? A linha acaba em 4.000 Hz, mas o tom não desaparece. Ele avança 225° por amostra, e isso cai nos mesmos lugares que 135° andando para trás. Então, nas amostras, ele fica exatamente com a cara de um tom de 3.000 Hz, e se esconde ali. (Isso se chama [aliasing](https://en.wikipedia.org/wiki/Aliasing), e mais para a frente ganha uma lição só para ele.) É por isso que o tom de 1.000 Hz parecia ter dado um tom novo só.

Um tom de 500 Hz tem mais espaço abaixo de 4.000. Aqui está ele, com tamanho 0,5, depois de passar pelo amplificador:

| tom | tamanho na saída cortada | comparado com o de 500 Hz |
|---|---|---|
| 500 Hz | 1,212 | 100% |
| 1.500 Hz | 0,266 | 22% |
| 2.500 Hz | 0,059 | 5% |
| 3.500 Hz | 0,005 | menos de 1% |

Só que ninguém fala num tom só. Pegue dois tons, um de 1.000 Hz e um de 1.500 Hz, cada um com tamanho 0,25. Juntos, o pico chega a 0,5, e o amplificador corta. Aí acaba a arrumação, porque o corte mistura os dois. O corte pega um múltiplo da frequência de um e soma ou subtrai um múltiplo da frequência do outro. Estes são os quatro maiores recém-chegados:

| tom novo | tamanho | como é a mistura |
|---|---|---|
| 500 Hz | 0,085 | 2 × 1.000 − 1.500 |
| 2.000 Hz | 0,125 | 2 × 1.500 − 1.000 |
| 3.500 Hz | 0,165 | 2 × 1.000 + 1.500 |
| 4.000 Hz | 0,130 | 2 × 1.500 + 1.000 |

Agora tem até um *abaixo* das duas vozes. Essa bagunça se chama [intermodulação](https://en.wikipedia.org/wiki/Intermodulation), e é ela que faz uma voz cortada soar tão áspera. Perto disso, um tom cortado é quase bonito.

[[diagram:buzz-bars]]

Agora vem a parte triste. Digamos que uma gravação cortada tenha um tom de 1.500 Hz. Foi a pessoa que falou isso, ou foi o amplificador que fabricou?

[[diagram:tangled]]

Pelas amostras não dá para saber. Elas só dizem quanto tem de 1.500 Hz, e não quem trouxe. Então, depois que o zumbido entrou, não dá mais para tirar com segurança. O jeito é não deixar que ele seja fabricado.

## Abaixe o volume!

Então vamos impedir isso. Mantenha toda saída dentro do intervalo, e o amplificador sempre se comporta como o ×4 linear. E dá para trocar o 4 por um número menor, que ele continua linear. Melhor assim, porque ×4 é claramente demais.

Então, quanto é o certo? O viva-voz mostrou para onde olhar. Não é a *pessoa* que fala mais alto, é a maior entrada que o amplificador chega a ver, somas incluídas. Na sua linha, isso é 0,5.

Você podia escolher ×2, e o 0,5 cai exatamente no 1. Parece perfeito, mas só dura mais ou menos um dia. Aí alguém liga com 0,51, e a vuvuzela volta. Por isso é costume deixar um espaço sobrando lá em cima, para quem falar mais alto do que todo mundo que você já mediu. Isso se chama [folga](https://en.wikipedia.org/wiki/Headroom_%28audio_signal_processing%29) (*headroom*). Vamos segurar o maior pico em 0,8, um quinto abaixo do limite. Então o amplificador fica com 0,8 ÷ 0,5 = 1,6. E aí alguém pode chegar a 0,625 antes de qualquer corte, um quarto acima da maior entrada que você já mediu.

[[diagram:fix]]

Agora ponha a mão no botão. Uma central nova acabou de entrar na sua linha. Comece por ela. Depois você volta para o seu próprio pessoal: quem fala alto, quem fala baixo e a dupla do viva-voz.

1. Passe cada um pelo amplificador e preste atenção no zumbido.
2. Gire o botão do amplificador até o maior pico na saída chegar a 0,8. Assim sobra um pouco de espaço antes do limite. O medidor de zumbido mostra quanto da saída é coisa que ninguém falou.

Você termina quando o medidor marcar 0% para os três e ainda der para ouvir bem quem fala baixo.

[[lab-act2]]

Você vai notar que isso não sai de graça. Com ×1,6, a voz de quem fala baixo sai com 0,32 em vez de 0,80, e a da dupla do viva-voz, com 0,64. O áudio de todo mundo fica mais baixo, mas fica limpo. O que está baixo dá para aumentar na outra ponta, mas um zumbido não dá para tirar.

::: broccoli
Continua zumbindo? Então toque os três de novo e fique de olho no medidor. O último que ainda zumbe é o que manda no ajuste do amplificador, e nem sempre é quem você imagina.
:::

::: questions
**O amplificador não podia abaixar o volume sozinho quando alguém grita?**
Podia, e muitos telefones fazem isso. Chama-se [controle automático de ganho](https://en.wikipedia.org/wiki/Automatic_gain_control). Mas pense nele com o que você aprendeu hoje: o número que ele usa para multiplicar depende do volume da sua voz. Então ele não é linear, e também pode inventar tons. O truque é fazer com que ele reaja devagar, e aí quase ninguém percebe os tons novos.

**Por que não guardar números maiores e esquecer o limite?**
Dentro da linha, dá. Muitos programas de áudio fazem as contas com números de ponto flutuante exatamente por isso. Mas no fim sempre tem um chip ou um alto-falante que não vai além. Você só muda o limite de lugar, e alguém ainda precisa tomar conta dele.
:::

## Resumindo

::: recap
- Um **sinal** é uma lista de números, um para cada instante. Cada um deles é uma **amostra**, e a sua linha tira 8.000 por segundo.
- Um **sistema** é uma regra: entra um sinal, sai um sinal.
- **Linear** é a promessa sobre somar, para toda entrada, somas incluídas. **Invariante no tempo** é a promessa sobre esperar.
- Mande um tom para um sistema LTI, espere estabilizar, e sai um tom da mesma altura. O tamanho e o começo podem mudar, ele pode até sumir, mas nenhuma altura nova se junta a ele.
- O amplificador de verdade não é linear. Ajuste o amplificador pela maior entrada, somas incluídas, e deixe uma folga para quem falar mais alto do que todo mundo até agora.
:::

## Antes de seguir, dê um palpite

::: fold Duas pessoas num viva-voz, as duas com tamanho 0,12, e o amplificador ainda em ×4. Dá zumbido?
Não. No pior caso, as duas chegam ao pico no mesmo instante, e isso dá 0,24. Quatro vezes isso é 0,96, então cabe por pouco. Mas não deixe uma terceira pessoa entrar na sala!
:::

::: fold Uma caixa multiplica cada amostra por ela mesma. Você manda um tom de 1.000 Hz de tamanho 1. O que você ouve?
Você ouve 2.000 Hz, e nem sombra dos 1.000! O quadrado de um cosseno é ½ mais meio cosseno que gira duas vezes mais depressa. Então sai um tom de 2.000 Hz de tamanho 0,5 e uma constante de 0,5, que é 0 Hz, e essa não dá para ouvir. Elevar ao quadrado não é linear, então vale tudo.
:::

## Achou o bug?

Alguém que trabalha com você escreveu um teste para sistemas lineares. O teste dobra cada ligação e confere se a saída dobra também. O amplificador passa, com zumbido e tudo. E lá vem: “Viu? O seu amplificador está ótimo.” O que ficou de fora?

```python
def booster(x):
    return [max(-1.0, min(1.0, 4 * v))
            for v in x]

def is_linear(system, calls):
    for call in calls:
        once = system(call)
        twice = system([2 * v for v in call])
        if any(abs(b - 2 * a) > 1e-9
               for a, b in zip(once, twice)):
            return False
    return True

calls = [[0.1, 0.05, -0.1],
         [0.12, 0.0, -0.08]]
print(is_linear(booster, calls))
```

::: fold Mostra aí
O programa imprime `True`, e não devia. Faltam duas coisas.

Todas as ligações do teste são baixas demais. A mais alta chega a 0,12. Dobrada, dá 0,24, e vezes 4 dá 0,96, então nada chega perto do limite. Acrescente uma ligação que tenha um 0,2, e o teste diz `False`.

Além disso, o teste nunca soma duas ligações. Dobrar é só metade da promessa. Uma caixa que devolve o maior valor entre cada amostra e a anterior passa em qualquer teste de dobrar que você inventar, e mesmo assim não é linear.

Nenhuma lista de exemplos consegue provar que um sistema é linear, porque a promessa é sobre *toda* entrada. Um teste desses serve para reprovar um sistema, nunca para aprovar.
:::

## Agora é com você

1. Pegue o “espere 2.000 amostras e só então envie” lá do começo. Ele cumpre as duas promessas? Diga por quê, com uma frase para cada uma.
2. Pegue o arquivo inicial, no alto desta página, e rode. Ele imita a voz do chefe com três tons e passa tudo pelo amplificador em ×4, para você ouvir a vuvuzela no seu próprio computador. Depois conserte. (Dica de amigo: primeiro faça o programa imprimir a maior entrada.)
3. Aqui vai uma caixa nova: `output[n] = input[n] - input[n - 1]`. Ela é LTI? Depois mande para ela uma constante e, em seguida, o nosso tom de 1.000 Hz. O que acontece com cada um?

::: fold Confira as respostas
**A primeira** cumpre as duas promessas. Ela não muda número nenhum, então soma continua soma e dobro continua dobro. Ela também atrasa tudo em 2.000 amostras, não importa quando você começa.

**Na segunda**, compare o seu programa com o arquivo final. A maior entrada é 0,50, então o amplificador fica com ×1,6.

**A terceira** é LTI, pelos mesmos motivos do suavizador. Uma constante menos ela mesma dá 0, então a caixa engole a constante inteirinha. O tom de 1.000 Hz continua sendo um tom de 1.000 Hz, é claro, com cerca de 0,77 do tamanho. Ou seja, essa linhazinha de código tira por completo o tom de 0 Hz de uma ligação. Lembra da caixa que somava 0,1? Pois está aí um remédio. Mas é um remédio bruto: um tom de 200 Hz sai com só 0,16 do tamanho, então a voz fica fina. Mais para a frente você vai fazer melhor.
:::

## Na próxima ligação

O zumbido sumiu, e o chefe voltou a falar como gente, pelo menos no telefone.

Mas o sossego só dura um dia. Aí chega um chamado novo, meio assombrado: “Estou me ouvindo. Cada palavra que eu falo volta para mim, fraquinha, mais ou menos um quarto de segundo depois.”

Então você liga para uma linha de teste e diz “alô”. Um instante depois, a linha responde: “...alô”. É a sua própria voz, como se você estivesse num cânion.

Em algum lugar por aí, um pedaço da sua voz dá meia-volta e retorna, só que você não tem como ver onde. Mas agora a sua linha cumpre as duas promessas, desde que ninguém a empurre além do limite, e é só disso que você precisa para pegar um eco, com um único estalo.
