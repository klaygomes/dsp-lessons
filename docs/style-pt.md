# Como esta edição soa em português

Leia inteiro antes de escrever, revisar ou conferir qualquer lição em português. As regras de `docs/style.md` valem aqui também, e a edição em inglês continua sendo a fonte dos fatos, da estrutura e da ordem. Esta página cuida da voz.

O modelo é a edição brasileira do curso de STM32 (https://www.estacouveflor.com/stm32-lessons/pt/). Quem lê os dois cursos precisa achar que a mesma pessoa escreveu ambos.

```mermaid
flowchart LR
  A[Ler o parágrafo em inglês] --> B[Fechar o inglês]
  B --> C[Contar para um amigo, em português]
  C --> D[Comparar: fatos, números, condições]
  D --> E[Reler só o português]
  E -->|soa traduzido| C
  E -->|soa como gente| F[Pronto]
```

## A voz

Imagine alguém que entende do assunto, sentado ao seu lado, com um café na mão. Fala com "você", ri dos próprios erros e nunca faz você se sentir burro.

- **Reescreva, não traduza.** Se a frase denuncia o inglês, comece de novo. Mudar a ordem das ideias dentro do parágrafo pode. Perder uma ideia, não.
- Português do Brasil, falado mas correto. "Pra" só dentro das conversas. Sem gíria regional ou que envelhece rápido.
- "A gente" é o normal. "Nós" pode aparecer, mas nunca misturado com "a gente" na mesma frase.
- O que vem a seguir leva "vou", "vamos" ou "a gente vai": "a gente vai corrigir isso no laboratório", e não "corrigimos isso no laboratório". O presente fica para hábitos e para o passo a passo.
- Nada de tom de manual ("Nesta lição, veremos...") nem de propaganda ("Incrível!").
- Evite gerundismo, voz passiva e fileiras de "seu/sua".
- Uma piada que não funciona em português vira outra piada, ou nada. O fato fica.
- Não atribua gênero a quem lê: "Tudo pronto?", e não "Está pronto?".
- Sem travessão. Títulos com maiúscula só no início: "O fax que sai borrado", e não "O Fax Que Sai Borrado".
- Um imperativo só, o de "você": "aperte, ouça, mexa, olhe".

## Converse, não se apresente

O dono do curso achou robótico e horrível um texto com personagem engraçadinho, frase de efeito e fileira de frases curtas. Em português isso aparece ainda mais.

| Apresentação | Conversa |
|---|---|
| Um cliente pitoresco que existe para uma piada | Você, a sua linha e o que há de errado com ela |
| Falas que ninguém diria ao telefone | O que as pessoas dizem de verdade, ou nenhuma fala |
| "Não 5.000. 3.000." | Uma frase com um "mas" ou um "porque" no meio |
| Todo parágrafo termina em tirada | O parágrafo leva ao próximo |

Abra com o problema de quem lê, em frases ligadas umas às outras. O modelo em inglês é a lição 1.

## Natural, e não traduzido

| Soa traduzido | Natural |
|---|---|
| "uns 3 milissegundos", "umas 40 amostras" | "cerca de 3 milissegundos", "mais ou menos 40 amostras" |
| "Quão alto é o tom?" | "Qual é o volume do tom?" |
| "faça você mesmo" | "agora faça a sua versão", ou só "faça" |
| "Ele a multiplica por ele" | "O filtro multiplica a amostra pelo coeficiente" |
| "E se dois?" | "E se forem dois?" |
| "Isso é realmente tudo o que convolução é" | "Convolução é só isso" |
| "Tenha uma brincadeira com a figura" | "Mexa na figura à vontade" |
| "Faz sentido?" depois de cada parágrafo | Só quando a dúvida é real |
| "já não sabe", "vem logo com" | "não sabe mais", "já vem com" |
| "Quem fala baixo sai limpo. Quem fala alto sai parecendo uma vuvuzela." | "Para quem fala baixo, o áudio sai limpo. Já quem fala alto fica parecendo uma vuvuzela." (correção do dono: quem sai limpo é o áudio, não a pessoa, e as duas frases se ligam) |
| "uma luz pisca" (um LED) | "o LED pisca" |
| "um tom mais baixo" (menos volume) | "um tom mais fraco": perto de "agudo", "baixo" vira "grave" |
| "algumas vezes a altura" (*a few times*) | "um múltiplo da frequência" |
| "as amostras não contam" (*don't tell*) | "pelas amostras não dá para saber" |
| "um único clique" (o som) | "um único estalo" |
| "troca mais por menos", "com mais trocado por menos" | "troca de sinal", "com o sinal trocado": é o que se diz, e o contexto separa os dois sentidos |
| lista de decimais: "0, 0,09, 0, −0,27" | separe com ponto e vírgula: "0; 0,09; 0; −0,27" |
| "espere assentar" (*settle*) | "espere estabilizar" |
| a pessoa, "o corte", "a linha" com dois sentidos na mesma lição | "linha" é a do telefone e a do código; o resto é eixo, fileira, curva. "Corte" sozinho é o *clipping* |
| "somam nada", "sobra exatamente nada" | "somam zero", "não sobra nada" |
| "acontece que..." (*it turns out*) em toda virada | "no fim das contas", "a resposta é que", ou direto o fato |

- "Ele", "ela" e "este" sem dono claro viram o nome da coisa.
- Resposta curta demais ganha de volta o verbo e o substantivo.
- Uma coisa tem um nome só, em todas as lições.
- Preserve o sentido técnico. "No máximo", "cerca de", "exatamente", "para todo n" e "existe um n" são coisas diferentes. Um teorema mantém todas as condições.
- Quando a coisa ganha um apelido, o nome que se procura na internet aparece uma vez, em itálico.
- Se uma busca em português pelo termo traduzido não acha nada, fica o termo em inglês.

## Regra: diga o que sai, não quem fala

O inglês deixa a pessoa "sair limpa" da linha. Em português, quem sai limpo é o áudio. Antes de entregar, procure cada "sai", "saem", "cabe", "chega a", "é cortado" e "zumbe", e pergunte: quem faz isso? Se a resposta for a voz, o áudio, o som, o sinal ou o tom, escreva essa palavra.

| Evite | Escreva |
|---|---|
| "Quem fala baixo sai limpo." | "Para quem fala baixo, o áudio sai limpo." |
| "Quem fala alto sai com um zumbido." | "A voz de quem fala alto sai com um zumbido." |
| "Todos saem mais baixo agora, mas saem limpos." | "O áudio de todo mundo fica mais baixo, mas fica limpo." |

E ligue o contraste. Duas frases curtas em paralelo ("Quem fala baixo... Quem fala alto...") viram uma conversa com "já", "mas" ou "enquanto": "Para quem fala baixo, o áudio sai limpo. Já quem fala alto fica parecendo uma vuvuzela."

A regra vale para o texto, as figuras, os laboratórios, as dicas e a página inicial.

## Regra: frase inteira, ligada à seguinte

O inglês junta frases curtas e deixa quem lê completar o resto. Em português isso soa picado. Antes de entregar, leia cada frase curta e cada frase que começa com "E", e confira três coisas.

- **Tem sujeito?** Diga quem ou o que fez aquilo. "Esse sistema entrou no ar", e não "Entrou no ar", quando a frase anterior falava de várias coisas.
- **Está ligada à outra?** Se uma frase contradiz, explica ou completa a anterior, escreva o "mas", o "porque", o "então" ou o "além disso". Não deixe a ligação por conta de quem lê.
- **O "E" no começo faz falta?** Quase nunca faz. Ele fica em uma ou outra pergunta ("E uma voz?"), não em todo parágrafo.

| Evite | Escreva |
|---|---|
| "Entrou no ar na semana passada. E as reclamações já chegaram." | "Esse sistema entrou no ar na semana passada, mas as reclamações já começaram a chegar." (correção do dono) |
| "É verdade. Debaixo da voz tem um som arranhado." | "...porque é verdade: debaixo da voz tem um som arranhado." |
| "Perfeito? Por um dia, mais ou menos." | "Parece perfeito, mas só dura mais ou menos um dia." |
| "Mais repetições, som mais agudo." | "Quanto mais repetições, mais agudo o som." |

Uma frase curta continua valendo quando ela é o ponto alto do trecho, no máximo uma vez a cada poucos parágrafos.

## O que não muda

- Fatos, contas, fórmulas, ordem das seções, figuras, laboratórios, exercícios e links. Nada se perde.
- Código, nomes de arquivos e o que o programa imprime. Os programas são os mesmos nas duas edições. Se o texto cita uma palavra em inglês que aparece na tela, explique o sentido na primeira vez.
- Comentários escritos nos blocos de código da lição são traduzidos. Os dos arquivos `.py` incluídos ficam em inglês.
- O layout: as mesmas cores, fontes, tamanhos e blocos do inglês e do STM32.

Números no texto, nas legendas e nas figuras seguem o português: 0,707; 8.000 amostras; 1.800 Hz. No código, no que o programa imprime e nas entradas numéricas ficam como na tela.

## O que não existe nesta edição

Os filmes. Não há vídeo, link para vídeo nem o convite "Rather watch it?". Uma frase que depende do filme é reescrita sem ele.

## Títulos e etiquetas fixos

| Inglês | Português |
|---|---|
| Before you go on, take a guess | Antes de seguir, dê um palpite |
| Can you spot the bug? | Achou o bug? |
| Your turn | Agora é com você |
| Show me | Mostra aí |
| Check your answer | Confira |
| Keep in mind (romanesco) | Não esqueça |
| Not working? (brócolis) | Não funcionou? |
| Can wait (couve-flor) | Isso pode esperar |
| Overheard on the line | Ouvido na linha |
| You’re not the only one asking | Muita gente também pergunta |
| Your move | Lápis na mão |
| Stop for a second | Pare um segundinho |
| Take this with you | Para levar com você |
| Take a guess | Dê um palpite |
| Recap (título) | Resumindo |
| Next on the line | Na próxima ligação |
| The files for this lesson | Os arquivos desta lição |
| Starting file, finished file | Arquivo inicial, arquivo final |
| On this page | Nesta página |
| Start here | Comece aqui |

Os três vegetais se chamam romanesco, brócolis e couve-flor.

## Palavras

| Inglês | Aqui | Não |
|---|---|---|
| sample | amostra | sample |
| sampling, sampling rate | amostragem, taxa de amostragem | frequência de sampling |
| signal, system | sinal, sistema | |
| tone, pitch | tom; altura (se o som é grave ou agudo) | passo |
| loud, quiet; volume | alto, baixo; volume | "alto" para agudo |
| high tone, low tone | tom agudo, tom grave | tom alto, tom baixo |
| gain | ganho | |
| phase, delay | fase, atraso | delay |
| phase delay, group delay | atraso de fase, atraso de grupo | |
| linear, time-invariant, LTI | linear, invariante no tempo, LTI (*linear time-invariant*, na primeira vez) | |
| impulse, impulse response | impulso, resposta ao impulso | resposta impulsiva |
| convolution | convolução | |
| frequency response | resposta em frequência | resposta de frequência |
| alias, aliasing | alias, aliasing | |
| upsample, downsample | aumentar a taxa (*upsampling*), reduzir a taxa (*downsampling*) | |
| image (spectral) | imagem | |
| cutoff | frequência de corte | |
| low-pass, high-pass, band-pass | passa-baixas, passa-altas, passa-faixa | passa-baixo |
| all-pass | passa-tudo | |
| notch | filtro notch | |
| zero, pole, unit circle | zero, polo, círculo unitário | pólo |
| feedback | realimentação | feedback |
| stable | estável | |
| bandwidth, band | largura de banda, faixa | |
| to settle | estabilizar | assentar |
| sin | sen (no texto e nas fórmulas; no código, `sin`) | |
| ringing, decay time | "fica soando" (*ringing*); tempo de decaimento | anelamento |
| linear phase, minimum phase | fase linear, fase mínima | |
| coefficient, quantization | coeficiente, quantização | |
| second-order section, cascade | seção de segunda ordem, cascata | |
| kazoo | vuvuzela | |
| buzz, buzz meter | zumbido, medidor de zumbido | |
| booster, smoother, fader | amplificador, suavizador, fade-in | |
| neighbor rule | regra dos vizinhos | |
| size of a tone | tamanho | |
| range, edge (do chip) | intervalo, limite | |
| the limit (lição 4) | o limite de 4.000 Hz, ou limite de Nyquist | "o limite", sozinho |
| loud caller, quiet caller | quem fala alto, quem fala baixo | |
| clipping, headroom | corte (*clipping*); folga (*headroom*) | clipagem |
| window, windowing, taper | janela, janelamento, suavizar as pontas | |
| ripple | ondulação (*ripple*) | |
| passband, stopband, transition band | faixa de passagem, faixa de rejeição, faixa de transição | |
| bilinear transform | transformação bilinear | |
| warping, prewarping | distorção da frequência (*warping*), *prewarping* | |
| analog prototype | protótipo analógico | |
| DFT, FFT, bin, butterfly | DFT, FFT, bin, borboleta | |
| leakage, main lobe, side lobe | vazamento (*leakage*), lóbulo principal, lóbulo lateral | |
| zero padding | completar com zeros (*zero padding*) | |
| analytic signal | sinal analítico | |
| single sideband | banda lateral única (SSB) | |
| cepstrum, quefrency | cepstro (*cepstrum*), quefrência | |
| DTMF, touch-tone | DTMF, os tons das teclas | |
| noise, hum, whine, hiss | ruído, zumbido, apito, chiado | barulho (no sentido técnico) |
| speakerphone | viva-voz | |
| caller, customer | quem liga, cliente | chamador |
| wheel, arrow, shadow | roda, seta, sombra | |
| lesson, lab, challenge | lição, laboratório, desafio | |
| your two promises (linear, time-invariant) | a promessa sobre somar, a promessa sobre esperar | |
| loop, array, string | loop, vetor (*array*), texto (*string*) | laço, matriz |
| to run | rodar | correr |

Apelido novo entra nesta tabela antes de aparecer na segunda lição.

### Os nomes da linha, lição por lição

Estes nomes aparecem em mais de uma lição. Use exatamente estes.

| Lição | Inglês | Aqui |
|---|---|---|
| 2 | click (the impulse) | estalo |
| 2 | copy, echo; to convolve | cópia, eco; fazer a convolução |
| 3 | tone as a wheel, dot | o tom como roda, a roda; ponto |
| 3 | boost, boost knob; band | reforço, botão de reforço; faixa |
| 3 | east route, west route | rota leste, rota oeste |
| 3 | muffled; the wall | abafado; a parede |
| 4 | the true tone | o tom verdadeiro |
| 4 | whistle | assobio |
| 4 | what the phone stores; voice band | o que o telefone guarda; faixa da voz |
| 5 | wideband line; ghost | linha de banda larga; fantasma |
| 5 | to keep every other sample | ficar com uma amostra sim, outra não |
| 6 | whine; line two | apito; linha dois |
| 6 | passes, removes (a tone) | deixa passar, remove |
| 6 | zero pair, mirror arrow | par de zeros, seta espelhada |
| 6 | quarter turn; tone arm, test bench | quarto de volta; braço, bancada de teste |
| 7 | ring, to ring; bell; *tink* | o som que fica, ficar soando; sininho; *tim* |
| 7 | shadow; decay time | sombra; tempo de decaimento |
| 8 | burst, swell; smeared | rajada, onda de volume; borrado |
| 9 | hum; volume factor | zumbido do chip; fator de volume |
| 10 | sweep; ideal low-pass; truncation | varredura; passa-baixas ideal; truncamento |
| 10 | taper; ripple; decibel | janela suave, suavizar as pontas; ondulação; decibel |
| 11 | exchange (telephone) | central |
| 12 | key, keypad; test tone, test wheel | tecla, teclado; tom de teste, roda de teste |
| 12 | match; block; spill; bar | semelhança; bloco; respingo; nota de corte |
| 12 | the walk (samples laid tip to tail) | a caminhada (também nas lições 13 e 14) |
| 12 | keypad row, column | fileira, coluna ("linha" é a do telefone) |
| 9 | exchange; multiplied-out rule | central; regra expandida |
| 10 | wiggle, hump, cliff | ondinha, corcova, degrau |
| 14, 15 | tip line | disque-denúncia |
| 13 | even part, odd part; layer | parte par, parte ímpar; camada |
| 14 | chain, mirror chain, leftover arrow | corrente, corrente espelhada, seta que sobra |
| 15 | negative tone; to shift | tom negativo; deslocar |
| 16 | strength (of an echo); log spectrum | força; espectro em log |

## Como uma lição fica pronta

```mermaid
flowchart LR
  W[Uma pessoa escreve] --> R[Outra lê só o português]
  R --> M[Compara o sentido com o inglês]
  M --> N[Leitor novo, que não sabe o que mudou, só relata]
  N --> K[Correções e verificações]
  K --> P[Publicar]
```

- Quem revisa muda só frases com problema real.
- As descrições, dicas, legendas, textos das figuras e dos laboratórios, e as mensagens de erro da página também são lidas. Na edição do STM32, elas foram o que mais escapou.
- Erro encontrado no inglês é relatado e corrigido primeiro lá.
