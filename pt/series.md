# A linha telefônica: plano da edição brasileira

Mesma ordem e mesma história de `../series.md`. O texto de cada linha é o que aparece na página inicial e nas dicas dos links. Uma lição só entra no site quando a situação dela é `pronta`. Com `COURSE_DRAFT=1`, os rascunhos também aparecem.

## Lessons

| n | assunto | o defeito | situação |
|---|---|---|---|
| 1 | Sinais e sistemas (ch. 2) | a voz de quem fala alto sai com um zumbido áspero, mas a de quem fala baixo sai limpa | pronta |
| 2 | Resposta ao impulso e convolução (ch. 2) | quem liga ouve a própria voz voltar 0,25 s depois | rascunho |
| 3 | Resposta em frequência (ch. 2) | as ligações saem abafadas, como se viessem de trás de uma parede | rascunho |
| 4 | Amostragem e aliasing (ch. 3) | um assobio de 5.000 Hz sai em 3.000 Hz | rascunho |
| 5 | Mudança da taxa de amostragem (ch. 3) | ao receber uma linha de banda larga, de 16.000 amostras por segundo, aparece uma cópia fantasma de cada voz acima de 4.000 Hz | rascunho |
| 6 | Zeros e polos (ch. 4) | dois apitos acompanham toda ligação, um em 4.000 Hz e outro em 2.000 Hz | rascunho |
| 7 | Por quanto tempo um filtro fica soando (ch. 5) | no começo de cada ligação sobra um som fraquinho em 2.000 Hz, como o de um sininho | rascunho |
| 8 | Fase e atraso (ch. 5) | os tons do fax chegam borrados, mesmo com volume de sobra | rascunho |
| 9 | Precisão finita (ch. 6) | o filtro que funciona no computador zumbe e estoura no chip barato de 8 bits | rascunho |
| 10 | Projeto de filtros FIR com janelas (ch. 7) | uma varredura de tons agudos volta como um fantasma que desce pela faixa da voz | rascunho |
| 11 | Copiar um filtro analógico: a transformação bilinear (ch. 7) | a cópia do filtro da central antiga corta na frequência errada | rascunho |
| 12 | A DFT (ch. 8) | a linha precisa descobrir, pelos dois tons, que tecla foi apertada | rascunho |
| 13 | A FFT (ch. 9) | o detector de teclas é lento demais para rodar ao vivo no chip | rascunho |
| 14 | Análise de espectro com janelas (ch. 11) | o detector às vezes confunde um 4 com duas teclas e não percebe as mais fracas | rascunho |
| 15 | A transformada de Hilbert (ch. 10) | deslocar a voz em 300 Hz, para disfarçar quem faz uma denúncia, cria outra voz 300 Hz abaixo da original | rascunho |
| 16 | O cepstro (ch. 12) | pela rede de uma parceira, cada palavra chega duas vezes, e ninguém sabe com quanto atraso | rascunho |

## Glossary

- amostra: uma medida do som em um momento (lição 1)
- sinal: uma lista de números, um por momento; uma ligação é um sinal (lição 1)
- tom: uma onda constante, que se repete sempre no mesmo ritmo (lição 1)
- altura: o que o ouvido percebe do ritmo de um tom, contado em hertz (Hz), repetições por segundo: quanto mais rápido, mais agudo (lição 1)
- sistema: uma regra que recebe um sinal e devolve outro (lição 1)
- corte: achatar no limite tudo o que passa do intervalo de −1 a +1 (lição 1)
- folga: espaço deixado vazio abaixo do limite, para quem falar mais alto do que todo mundo até agora (lição 1)
- regra dos vizinhos: some a amostra de antes com a de depois num tom, e o resultado é sempre a do meio vezes um número fixo, 2 × cos do passo do tom (1,414 para 1.000 Hz) (lição 1)
- linear: dobrar a entrada dobra a saída, e duas entradas somadas dão as saídas somadas; tem que valer para toda entrada, somas incluídas (lição 1)
- invariante no tempo: atrasar a entrada só atrasa a saída; a regra é igual em todo instante (lição 1)

## End
