(() => {
  const K = window.Kit, FS = 8000, N = 16;
  const { fmt, hz, MINUS } = K;
  const clip = v => Math.max(-1, Math.min(1, v));
  const cosd = d => Math.cos(d * Math.PI / 180);
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const f2 = v => fmt(Math.round(v * 100 + 1e-7) / 100);
  const pctText = v => (v > 0 && v < 0.005 ? 'menos de 1%' : `${Math.round(v * 100)}%`);
  const joinList = items => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`);
  const toneFn = (f, size) => n => size * cosd(360 * f * n / FS);
  const list = fn => Array.from({ length: N }, (_, n) => fn(n));

  const VOICE = K.wav(window.LESSON_CALL);
  const VOICE_PEAK = VOICE.reduce((m, s) => Math.max(m, Math.abs(s)), 1e-6);
  const VOICE_AT = VOICE.reduce((best, s, i) => (Math.abs(s) > Math.abs(VOICE[best]) ? i : best), 0);

  const CASES = [
    { text: 'Uma segunda central acabou de entrar na sua linha, com as ligações de teste dela: uma pessoa que fala alto, uma que fala baixo e uma dupla no viva-voz. Os tamanhos estão nos gráficos. Ache a maior entrada e ajuste o amplificador para ela sair em 0,8, sem zumbido em lugar nenhum.', loud: 0.3, quiet: 0.1, pair: 0.2 },
    { text: 'De volta à sua linha: quem fala alto (0,5), quem fala baixo (0,2) e a dupla no viva-voz (duas vozes de 0,2). Ajuste o amplificador de novo e toque cada um para ouvir a diferença.', loud: 0.5, quiet: 0.2, pair: 0.2 },
    { text: 'A linha de uma sala de reunião: uma pessoa que fala alto, uma que fala baixo e um viva-voz em que duas pessoas dividem o microfone. Ajuste o amplificador.', loud: 0.6, quiet: 0.25, pair: 0.4 },
    { text: 'Uma linha com aparelhos fracos: aqui todo mundo sai baixo. Ajuste o amplificador.', loud: 0.25, quiet: 0.1, pair: 0.1 },
  ];
  const CALLER_NAMES = ['quem fala alto', 'quem fala baixo', 'a dupla no viva-voz'];

  function buzzOf(y, inputHz) {
    const tones = K.tones(y, FS);
    const own = tones.filter(t => inputHz.includes(t.f)), fresh = tones.filter(t => !inputHz.includes(t.f) && t.size > 1e-6);
    const voice = Math.hypot(...own.map(t => t.size));
    return { buzz: voice > 1e-9 ? Math.hypot(...fresh.map(t => t.size)) / voice : 0, fresh, voice };
  }

  function voiceBuzz(size) {
    let xy = 0, xx = 0;
    for (const s of VOICE) { const x = size * s / VOICE_PEAK; xy += x * clip(4 * x); xx += x * x; }
    if (xx < 1e-12) return 0;
    const a = xy / xx;
    let rr = 0, aa = 0;
    for (const s of VOICE) { const x = size * s / VOICE_PEAK, r = clip(4 * x) - a * x; rr += r * r; aa += a * a * x * x; }
    return Math.sqrt(rr / aa);
  }

  function neighborMarks(y, f) {
    const c = 2 * cosd(360 * f / FS), at = n => y[(n + N) % N];
    return y.map((v, n) => Math.abs(at(n - 1) + at(n + 1) - c * v) < 0.005);
  }

  function plotArea(x0, y0, w, h, ys) {
    return { X: (n, count) => x0 + (n + 0.5) * w / count, Y: v => y0 + h / 2 - Math.max(-ys, Math.min(ys, v)) / ys * h / 2 };
  }

  function drawStems(s, A, data, { count = data.y.length, ys = 2.2, marks = null, pinned = null, target = null, labelEvery = 4, uncut = false } = {}) {
    const { pen, c } = s, P = plotArea(A.x, A.y, A.w, A.h, ys);
    pen.rect(A.x, P.Y(1), A.w, P.Y(-1) - P.Y(1), c.inputSoft);
    pen.line([[A.x, P.Y(1)], [A.x + A.w, P.Y(1)]], c.input, 1, [5, 4]);
    pen.line([[A.x, P.Y(-1)], [A.x + A.w, P.Y(-1)]], c.input, 1, [5, 4]);
    pen.line([[A.x, P.Y(0)], [A.x + A.w, P.Y(0)]], c.soft, 1);
    pen.text('1', A.x - 6, P.Y(1) + 4, { align: 'right', color: c.soft });
    pen.text(`${MINUS}1`, A.x - 6, P.Y(-1) + 4, { align: 'right', color: c.soft });
    if (target !== null) pen.line([[A.x, P.Y(target)], [A.x + A.w, P.Y(target)]], c.accent, 1.5, [2, 3]);
    const step = A.w / count, r = Math.max(2.2, Math.min(4, step / 4));
    if (pinned) pinned.forEach((v, n) => { const x = P.X(n, count) + step * 0.22; pen.line([[x, P.Y(0)], [x, P.Y(v)]], c.input, 1.5, [3, 3]); pen.ring(x, P.Y(v), r - 0.5, c.input, 1.2); });
    data.y.forEach((v, n) => {
      const x = P.X(n, count), want = data.ideal ? data.ideal[n] : v, cut = !uncut && Math.abs(want) > 1 + 1e-9;
      if (cut) { pen.line([[x, P.Y(0)], [x, P.Y(want)]], c.soft, 1, [3, 3]); pen.ring(x, P.Y(want), r, c.soft, 1.2); }
      pen.line([[x, P.Y(0)], [x, P.Y(v)]], cut ? c.accent : c.ink, cut ? 2.5 : 1.8);
      pen.dot(x, P.Y(v), r, cut ? c.accent : c.ink);
      if (marks) { const my = A.y + A.h + 14; marks[n] ? pen.tick(x, my, c.input) : pen.cross(x, my, c.accent); }
      if (n % labelEvery === 0) pen.text(n === 0 ? 'n = 0' : String(n), x, A.y + A.h + (marks ? 32 : 16), { color: c.soft, size: 10 });
    });
  }

  function mountBooster(host, mode) {
    host.replaceChildren(document.getElementById('booster-lab').content.cloneNode(true));
    host.dataset.mode = mode;
    const uid = `${host.id}-`;
    const $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore';
    const state = { revealed: !explore, moved: false, size: 0.5, tone: 1000, pinned: null, ideal: false, gain: 4, caseIx: 0, caller: 0, solved: false, unlocked: !explore ? false : true };

    const exploreView = () => {
      if (state.tone === 'voice') {
        const start = Math.max(0, VOICE_AT - 24);
        const x = Array.from({ length: 48 }, (_, i) => state.size * (VOICE[start + i] || 0) / VOICE_PEAK);
        return { x, ideal: x.map(v => 4 * v), y: x.map(v => clip(4 * v)), marks: null, buzz: voiceBuzz(state.size), fresh: [] };
      }
      const x = list(toneFn(state.tone, state.size)), y = x.map(v => clip(4 * v));
      const b = state.size > 0 ? buzzOf(y, [state.tone]) : { buzz: 0, fresh: [], voice: 0 };
      return { x, ideal: x.map(v => 4 * v), y, marks: state.size > 0 ? neighborMarks(y, state.tone) : null, ...b };
    };
    const callerSignal = i => {
      const c = CASES[state.caseIx];
      if (i === 0) return toneFn(1000, c.loud);
      if (i === 1) return toneFn(1000, c.quiet);
      return n => toneFn(1000, c.pair)(n) + toneFn(500, c.pair)(n);
    };
    const fixView = () => [0, 1, 2].map(i => {
      const x = list(callerSignal(i)), ideal = x.map(v => state.gain * v), y = ideal.map(clip);
      return { x, ideal, y, peak: Math.max(...ideal), ...buzzOf(y, i === 2 ? [500, 1000] : [1000]) };
    });

    const showCode = K.code($('code'), explore
      ? ['input[n] = {size} * caller[n]', 'output[n] = max(-1.0, min(1.0, 4 * input[n]))']
      : ['output[n] = max(-1.0, min(1.0, {gain} * input[n]))']);

    const stage = K.stage($('stage'), s => {
      const { w, h } = s;
      if (explore) {
        const A = { x: 30, y: 16, w: w - 44, h: h - 56 }, v = exploreView();
        if (!state.revealed) drawStems(s, A, { y: v.x, ideal: null }, { count: v.x.length });
        else drawStems(s, A, state.ideal ? { y: v.ideal, ideal: null } : v, { uncut: state.ideal, count: v.y.length, marks: state.ideal ? null : v.marks, pinned: state.pinned && state.pinned.tone === state.tone ? state.pinned.y : null, labelEvery: v.y.length > 16 ? 8 : 4 });
        return;
      }
      const cols = fixView(), stacked = w < 560;
      cols.forEach((col, i) => {
        const A = stacked ? { x: 30, y: 26 + i * 176, w: w - 44, h: 112 } : { x: 30 + i * (w - 30) / 3, y: 30, w: (w - 30) / 3 - 22, h: 170 };
        const c = CASES[state.caseIx], size = i === 2 ? `${fmt(c.pair)} cada` : fmt(i === 0 ? c.loud : c.quiet);
        s.pen.text(`${CALLER_NAMES[i]}, ${size}`, A.x, A.y - 10, { align: 'left', color: s.c.ink, size: 13, font: 'body', weight: 600 });
        drawStems(s, A, state.ideal ? { y: col.ideal, ideal: null } : state.unlocked ? col : { y: col.y, ideal: null }, { uncut: state.ideal, count: N, target: 0.8, labelEvery: 8 });
        if (!state.unlocked) return;
        const cut = col.peak > 1 + 1e-9, edge = near(col.peak, 1);
        s.pen.text(`pico ${f2(Math.min(col.peak, 1))}${cut ? `, de ${f2(col.peak)}` : ''} · zumbido ${pctText(col.buzz)}`, A.x + A.w, A.y + A.h + 30, { align: 'right', color: cut || edge ? s.c.accentInk : s.c.ink, size: 11 });
      });
    }, { height: w => (explore ? (w < 560 ? 270 : 260) : (w < 560 ? 540 : 260)) });

    const freshList = v => v.fresh.filter(t => t.size >= 0.0005).map(t => `${hz(t.f)} Hz (${pctText(t.size / v.voice)})`);
    function exploreWhy(v) {
      const s = state.size, voice = state.tone === 'voice', peak = 4 * s;
      if (near(s, 0)) return 'Entrou silêncio, sai silêncio: não há o que cortar, e o medidor de zumbido marca 0%.';
      if (s < 0.25 - 1e-9) return `4 × ${fmt(s)} = ${fmt(peak)}, dentro do intervalo. Nada é cortado, então o amplificador age como um ×4 puro${voice ? '' : ': toda amostra passa na regra dos vizinhos'}, e o medidor de zumbido marca 0%.`;
      if (near(s, 0.25)) return '4 × 0,25 = 1,00: a amostra do topo cai exatamente no limite. Nada é cortado ainda, e o medidor de zumbido marca 0%, mas não sobra folga nenhuma.';
      if (voice) return `${near(s, 0.5) ? 'A ligação de teste mais alta. ' : ''}4 × ${fmt(s)} = ${fmt(peak)}, além do limite. Todo pico da voz que passa do intervalo é achatado no limite, e esse achatamento se ouve como zumbido: ${pctText(v.buzz)} da voz.`;
      if (near(s, 0.5) && state.tone === 1000) return `A ligação de teste mais alta: 4 × 0,50 = 2,00, o dobro do limite. A lista guardada é 1, 1, 0, ${MINUS}1, ${MINUS}1, ${MINUS}1, 0, 1: um tom de 1.000 Hz de tamanho 1,207 menos um tom de 3.000 Hz de tamanho 0,207. Esse tom de 3.000 Hz é o zumbido, mais ou menos um sexto da voz.`;
      const fails = v.marks.map((m, n) => (m ? null : n)).filter(n => n !== null);
      const failText = fails.length ? `, a regra dos vizinhos falha em n = ${fails.length > 4 ? `${fails.slice(0, 4).join(', ')} e outros` : joinList(fails.map(String))}` : '';
      const flat = state.tone === 1000 && s > 0.354 ? ' Acima de 0,35, mais ou menos, toda amostra diferente de zero já passou do limite, então a lista guardada, e o zumbido, param de mudar.' : '';
      return `${near(s, 0.5) ? 'A ligação de teste mais alta: ' : ''}4 × ${fmt(s)} = ${fmt(peak)}, além do limite. Os topos são achatados em 1,00${failText}, e aparecem tons novos: ${joinList(freshList(v))}. Zumbido: ${pctText(v.buzz)}.${flat}`;
    }
    function pinCompare(v) {
      const p = state.pinned, name = q => `${q.tone === 'voice' ? 'a voz' : `${hz(q.tone)} Hz`} com tamanho ${fmt(q.size)}`, now = { tone: state.tone, size: state.size };
      if (p.tone === now.tone && near(p.size, now.size)) return `Você marcou ${name(p)}. Mexa no controle para comparar.`;
      let tail;
      if (p.buzz < 0.005 && v.buzz < 0.005) tail = 'Os dois ficam dentro do intervalo: nenhum deles zumbe.';
      else if (p.tone !== now.tone && (p.tone === 'voice' || now.tone === 'voice')) tail = 'A voz só encosta no limite de vez em quando, nos picos, então não compare os dois números direto. Os tons novos de uma voz caem em tudo quanto é lugar, e o ouvido acha isso mais áspero.';
      else if (p.tone !== now.tone) tail = 'Outra altura, outros tons novos: o corte põe esses tons em três, cinco, sete vezes a frequência original, e os que passam de 4.000 Hz voltam refletidos para baixo.';
      else if (Math.abs(p.buzz - v.buzz) < 0.005) tail = 'O mesmo zumbido: o que o chip guarda quase não muda de um para o outro.';
      else tail = `${p.buzz > v.buzz ? 'No que você marcou' : 'Agora'}, o corte arranca um pedaço maior da onda, e o zumbido é maior.`;
      return `Marcado, ${name(p)}: zumbido ${pctText(p.buzz)}. Agora, ${name(now)}: zumbido ${pctText(v.buzz)}. ${tail}`;
    }
    function fixMessage(cols) {
      const c = CASES[state.caseIx], g = state.gain, loudest = Math.max(...cols.map(col => col.peak));
      const target = Math.round(0.8 / Math.max(c.loud, 2 * c.pair) * 10) / 10;
      const clipped = cols.map((col, i) => (col.peak > 1 + 1e-9 ? i : null)).filter(i => i !== null);
      state.solved = false;
      if (clipped.length) {
        const names = joinList(clipped.map(i => `${CALLER_NAMES[i]} chega a ${f2(cols[i].peak)}`));
        const sumNote = clipped.length === 1 && clipped[0] === 2 ? ' A voz de quem fala alto, sozinha, cabe: o que é cortado é a soma. Ajuste pela maior entrada, somas incluídas.' : '';
        return `Em ×${K.local(g.toFixed(1))}, ${names}, além do limite. Zumbido: ${joinList(clipped.map(i => pctText(cols[i].buzz)))}. Abaixe o amplificador.${sumNote}`;
      }
      if (near(loudest, 1)) return 'Bem em cima do limite: zumbido 0%, mas sem folga nenhuma. A primeira pessoa que falar um tiquinho mais alto vai ter a voz cortada de novo. Segure o maior pico em 0,8, um quinto abaixo do limite.';
      const shownPeak = Math.round(loudest * 100) / 100;
      if (loudest > 0.8 + 1e-9) return `Sem zumbido, mas a maior entrada sai em ${fmt(shownPeak)}: só sobra ${fmt(1 - shownPeak)} até o limite. Segure o maior pico em 0,8, um quinto abaixo do limite.`;
      if (!near(g, target) && loudest >= 0.7) return `Limpo, mas com um pouco mais de espaço do que a gente precisa: a maior entrada sai em ${f2(loudest)}, abaixo de 0,8, e a voz de quem fala baixo ficou em ${f2(cols[1].peak)}. Aumente um pouco o amplificador.`;
      if (!near(g, target)) return `Limpo, com muito espaço lá em cima, mas mais baixo do que precisava: a voz de quem fala baixo ficou em ${f2(cols[1].peak)}. Aumente o amplificador até a maior entrada sair em 0,8.`;
      state.solved = true;
      if (state.caseIx === 1) return 'Consertado. A voz de quem fala alto chega a 0,80, a da dupla no viva-voz a 0,64 e a de quem fala baixo a 0,32, e o medidor de zumbido marca 0% para os três. Agora dá para chegar a 0,625 antes de qualquer corte, um quarto acima da maior entrada que você já viu. Quem fala alto voltou a soar como gente falando alto.';
      const top = cols.reduce((b, col, i) => (col.peak > cols[b].peak ? i : b), 0);
      return `Consertado em ×${K.local(g.toFixed(1))}. A maior entrada, ${CALLER_NAMES[top]}, sai em 0,80, e o medidor de zumbido marca 0% para os três. A voz de quem fala baixo está em ${f2(cols[1].peak)}. Dá para chegar a ${f2(1 / g)} antes de qualquer corte.`;
    }

    function nowText() {
      if (!audio.playing) return 'Parado. Aperte Tocar para ouvir a saída do amplificador.';
      const what = explore ? (state.tone === 'voice' ? 'a voz gravada' : `o tom de ${hz(state.tone)} Hz`) + ` com tamanho ${fmt(state.size)}` : `${CALLER_NAMES[state.caller]}, em ×${K.local(state.gain.toFixed(1))}`;
      const clips = explore ? (state.tone === 'voice' ? state.size > 0.25 + 1e-9 : 4 * state.size > 1 + 1e-9) : fixView()[state.caller].peak > 1 + 1e-9;
      return state.ideal ? `Tocando ${what}, por um ×${explore ? 4 : K.local(state.gain.toFixed(1))} ideal, sem corte${clips ? ', com o volume reduzido para caber no seu alto-falante' : ''}.` : `Tocando ${what}, do jeito que o chip guarda: ${clips ? 'com corte no limite, repare no zumbido' : 'nada é cortado, então não há zumbido'}.`;
    }

    function render() {
      if (explore) {
        const v = exploreView();
        $('size').value = state.size; $('size-out').textContent = fmt(state.size);
        $('size').disabled = !state.revealed; $('pin').disabled = !state.revealed; $('play').disabled = !state.revealed; $('ideal').disabled = !state.revealed;
        host.querySelectorAll('[data-tone]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tone === String(state.tone))));
        const what = state.tone === 'voice' ? 'a voz gravada' : `${hz(state.tone)} Hz`;
        if (state.revealed) {
          const top = Math.max(...v.ideal.map(Math.abs)), cut = top > 1 + 1e-9;
          $('result').textContent = `${what} · tamanho ${fmt(state.size)} × 4 = ${fmt(4 * state.size)} · guardado: `;
          const sp = document.createElement('span'); sp.className = cut ? 'changed' : ''; sp.textContent = state.ideal ? `ideal: nada cortado, pico ${fmt(top)}` : cut ? 'cortado em 1,00' : `pico ${fmt(top)}`;
          if (state.ideal) sp.className = '';
          $('result').append(sp);
          $('why').textContent = state.ideal ? `Modo ideal ligado: o gráfico mostra o que um chip sem limite guardaria, ${fmt(4 * state.size)} no topo, nada cortado e nenhum zumbido. O chip de verdade corta: desligue o modo ideal para ver. Aperte Tocar para ouvir a diferença.` : exploreWhy(v);
          K.meter($('meter'), state.ideal ? 0 : v.buzz, state.ideal ? { text: '0% (ideal)' } : {});
        } else {
          $('result').textContent = `${what} · tamanho ${fmt(state.size)}, antes do amplificador`;
          $('why').textContent = 'Responda à pergunta acima para ver o que o amplificador guarda.';
          K.meter($('meter'), 0, { known: false });
        }
        $('key-marks').hidden = state.tone === 'voice' || !state.revealed;
        $('compare').hidden = !state.pinned;
        if (state.pinned) $('compare').textContent = pinCompare(v);
        $('key-pin').hidden = !state.pinned;
        $('stage').setAttribute('aria-label', state.revealed
          ? `${what} com tamanho ${fmt(state.size)}, passando pelo amplificador: ${v.buzz > 0.0001 ? 'algumas amostras são cortadas no limite' : 'todas as amostras ficam dentro do intervalo'}.`
          : `${what} com tamanho ${fmt(state.size)}, antes do amplificador.`);
      } else {
        const cols = fixView(), worst = Math.max(...cols.map(col => col.buzz));
        $('gain').value = state.gain; $('gain-out').textContent = `×${K.local(state.gain.toFixed(1))}`;
        $('gain').disabled = !state.unlocked; $('play').disabled = !state.unlocked;
        $('task-text').textContent = CASES[state.caseIx].text;
        host.querySelectorAll('[data-caller]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.caller) === state.caller)));
        $('result').textContent = state.unlocked ? `Amplificador ×${K.local(state.gain.toFixed(1))} · picos: alto ${f2(cols[0].peak)}, baixo ${f2(cols[1].peak)}, dupla ${f2(cols[2].peak)} · zumbido ` : `Amplificador ×${K.local(state.gain.toFixed(1))} · picos e zumbido aparecem depois do seu palpite`;
        const sp = document.createElement('span'); sp.className = worst > 0.0001 ? 'changed' : ''; sp.textContent = cols.map(col => pctText(col.buzz)).join(', ');
        if (state.unlocked) $('result').append(sp);
        const msg = fixMessage(cols);
        $('why').textContent = (state.ideal ? 'Modo ideal ligado: isto é o que um chip sem limite guardaria, sem cortar nada. O chip de verdade corta. ' : '') + (state.unlocked ? msg : 'Responda à pergunta acima para liberar o botão do amplificador.');
        K.meter($('meter'), state.ideal ? 0 : cols[state.caller].buzz, state.ideal ? { text: '0% (ideal)' } : { known: state.unlocked });
        $('meter-label').textContent = `Zumbido (${CALLER_NAMES[state.caller]}): tons novos em % da voz`;
        $('another').hidden = !state.solved;
        if (state.solved && state.caseIx === 1) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'own-line' }));
        $('another').textContent = state.caseIx === 0 ? 'Agora, de volta à sua linha' : 'Testar outra linha';
        $('stage').setAttribute('aria-label', `Amplificador em ×${K.local(state.gain.toFixed(1))}: quem fala alto, quem fala baixo e a dupla no viva-voz, com o intervalo e a linha do alvo em 0,8.`);
      }
      showCode({ size: state.size.toFixed(2), gain: state.gain.toFixed(1) });
      $('ideal').setAttribute('aria-pressed', String(state.ideal));
      stage.resize();
      if (audio.playing) audio.refresh();
      $('now').textContent = nowText();
    }

    function render8k() {
      let x;
      if (explore) {
        if (state.tone === 'voice') { x = new Float32Array(VOICE.length + FS / 2); VOICE.forEach((s, i) => { x[i] = state.size * s / VOICE_PEAK; }); }
        else { const f = toneFn(state.tone, state.size); x = Float32Array.from({ length: FS }, (_, n) => f(n)); }
        x = x.map(v => (state.ideal ? 4 * v : clip(4 * v)));
      } else {
        const f = callerSignal(state.caller);
        x = Float32Array.from({ length: FS }, (_, n) => (state.ideal ? state.gain * f(n) : clip(state.gain * f(n))));
      }
      const peak = x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
      return peak > 1 ? x.map(v => v / peak) : x;
    }
    const audio = K.player({ rate: FS, gain: 0.3, onChange: on => { $('play').textContent = on ? 'Parar' : 'Tocar'; $('now').textContent = nowText(); } });

    function buildAsks() {
      if (explore) {
        $('size-control').hidden = false;
        K.ask($('ask'), {
          question: 'O amplificador multiplica por 4, e depois o chip corta o que passar do limite. Com que tamanho de voz o zumbido começa?',
          options: [['0.1', 'Acima de 0,1'], ['0.25', 'Acima de 0,25'], ['0.5', 'Só em 0,5']], right: '0.25',
          hints: { '0.1': 'Com 0,1, o ×4 dá 0,40. Isso passa do limite, que é 1?', '0.5': 'O limite é 1. Que tamanho, vezes 4, cai exatamente no 1?' },
          explain: 'Vezes 4, o 0,25 cai exatamente no 1,00, que é o limite. Um pouco mais alto e as amostras do topo passam dele. Agora mexa no controle e olhe o gráfico.',
          reveal: 'Pular: mostra aí', solved: state.revealed ? 'right' : null,
          onSolved: () => { state.revealed = true; render(); document.dispatchEvent(new CustomEvent('k:solved', { detail: 'predict-clean' })); }, focusAfter: () => $('size'),
        });
        return;
      }
      $('ask2').replaceChildren();
      if (state.caseIx !== 0) { state.unlocked = true; return; }
      const q = document.createElement('div');
      $('ask2').append(q);
      K.ask(q, {
        question: 'Antes de mexer no botão: qual entrada vai decidir o ajuste do amplificador?',
        options: [['loud', 'Quem fala alto'], ['quiet', 'Quem fala baixo'], ['pair', 'A dupla no viva-voz']], right: 'pair',
        hints: { loud: 'A dupla são duas vozes num microfone só. O que o amplificador vê quando as duas chegam ao pico juntas?', quiet: 'A entrada mais baixa é a última a chegar no limite.' },
        explain: 'Quando as duas vozes chegam ao pico juntas, o amplificador vê a soma, que é maior que a voz de quem fala alto. É por ela que se ajusta. Agora ache o ponto no botão.',
        onSolved: () => { state.unlocked = true; render(); }, focusAfter: () => $('gain'),
      });
    }

    if (!explore) {
      ['size-control', 'tone-choice', 'pin', 'key-marks'].forEach(k => { $(k).hidden = true; });
      ['task', 'gain-control', 'callers', 'key-mark'].forEach(k => { $(k).hidden = false; });
      $('callers').setAttribute('aria-label', 'Quem você quer ouvir e medir');
      $('ideal').textContent = 'Ideal, sem corte';
    }
    buildAsks();

    $('size').addEventListener('input', () => { state.size = Math.round(Number($('size').value) * 100) / 100; state.moved = true; render(); });
    host.querySelectorAll('[data-tone]').forEach(b => b.addEventListener('click', () => { state.tone = b.dataset.tone === 'voice' ? 'voice' : Number(b.dataset.tone); render(); }));
    $('pin').addEventListener('click', () => { const v = exploreView(); state.pinned = { tone: state.tone, size: state.size, y: v.y.slice(), buzz: v.buzz }; render(); });
    $('play').addEventListener('click', () => (audio.playing ? audio.stop() : audio.play(render8k)));
    $('ideal').addEventListener('click', () => { state.ideal = !state.ideal; render(); });
    $('gain').addEventListener('input', () => { state.gain = Math.round(Number($('gain').value) * 10) / 10; render(); });
    host.querySelectorAll('[data-caller]').forEach(b => b.addEventListener('click', () => { state.caller = Number(b.dataset.caller); render(); }));
    $('another').addEventListener('click', () => {
      audio.stop(); state.caseIx = (state.caseIx % (CASES.length - 1)) + 1;
      Object.assign(state, { gain: 4, solved: false, caller: 0 }); buildAsks(); render(); land(host);
    });
    $('reset').addEventListener('click', () => {
      audio.stop();
      if (explore) Object.assign(state, { size: 0.5, tone: 1000, pinned: null, ideal: false });
      else Object.assign(state, { gain: 4, caller: 0, ideal: false, solved: false });
      render(); $('reset').focus();
    });
    render();
    return { stop: () => audio.stop() };
  }

  K.ask(document.getElementById('predict-clean'), {
    question: 'Quem sai como um tom limpo de 1.000 Hz?',
    options: [['quiet', 'Quem fala baixo'], ['loud', 'Quem fala alto'], ['both', 'Os dois'], ['neither', 'Nenhum dos dois']], right: 'quiet',
    hints: { loud: '4 \u00d7 0,5 = 2,0. O chip consegue guardar 2,0?', both: 'Um deles pede 2,0 para o chip, e o maior número que o chip guarda é 1.', neither: '4 \u00d7 0,2 = 0,8. O 0,8 está dentro do intervalo de \u22121 a +1?' },
    explain: '4 \u00d7 0,2 = 0,80 fica dentro do intervalo, e quem fala alto pede 2,00. Aqui estão os dois, amostra por amostra.',
    onSolved: () => document.dispatchEvent(new CustomEvent('k:solved', { detail: 'predict-clean' })),
  });

  function land(host) {
    const top = host.querySelector('[data-k="task-text"]');
    top.tabIndex = -1;
    top.focus({ preventScroll: true });
    top.scrollIntoView({ block: 'start' });
  }

  const act1 = mountBooster(document.getElementById('lab'), 'explore');
  document.getElementById('start-act2').addEventListener('click', () => {
    act1.stop();
    const mount = document.getElementById('act2-mount'), host = document.createElement('div');
    host.className = 'lab'; host.id = 'lab2';
    mount.replaceChildren(host);
    mountBooster(host, 'fix');
    land(host);
  });

  const SYSTEMS = {
    smoother: { rule: 'output[n] = (input[n] + input[n - 1]) / 2', run: x => n => (x(n) + x(n - 1)) / 2, moves: false,
      hint: 'Se você tirar a média das amostras vizinhas de um tom, volta a mesma onda, só que menor e deslocada, ou volta uma onda diferente?',
      why: 'O suavizador é linear e invariante no tempo. A saída é o mesmo tom de 1.000 Hz, de tamanho 0,92, meia amostra atrasado, e toda amostra passa na regra dos vizinhos, por isso o medidor de zumbido marca 0%. (Aqui o tom está tocando desde sempre, então em n = 0 existe um input[−1].)' },
    fader: { rule: 'output[n] = min(n / 8.0, 1.0) * input[n]', run: x => n => Math.min(n / 8, 1) * x(n), moves: true,
      hint: 'Veja por quanto ele multiplica a amostra 1 e a amostra 8. Ele trata todos os instantes do mesmo jeito?',
      why: 'O fade-in é linear, mas não é invariante no tempo: a rampa das primeiras 8 amostras entorta o tom. Em n = 1, os vizinhos somam 0, mas 1,414 × 0,09 dá 0,13, então a regra falha e o medidor se mexe. (Ele marca alto porque só enxerga 16 amostras, metade delas na rampa. Numa ligação de verdade, a rampa acaba depois de um milésimo de segundo.)' },
    add: { rule: 'output[n] = input[n] + 0.1', run: x => n => x(n) + 0.1, moves: true,
      hint: 'Mande silêncio para ela. O que sai?',
      why: 'Somar 0,1 não é linear: o silêncio sairia como 0,1. Essa subida é uma constante, um tom de 0 Hz e tamanho 0,1 que ninguém falou, por isso o medidor de zumbido marca 10%.' },
  };
  const sys = { name: 'smoother', solved: {} };
  const sysData = () => {
    const x = n => cosd(45 * n), y = SYSTEMS[sys.name].run(x), out = list(y), c = 2 * cosd(45);
    return { x: list(x), y: out, marks: list(n => (n < 1 || n > N - 2 ? null : Math.abs(y(n - 1) + y(n + 1) - c * y(n)) < 0.005)), ...buzzOf(out, [1000]) };
  };
  const stage2 = K.stage(document.getElementById('stage2'), s => {
    const { pen, c, w, h } = s, A = { x: 30, y: 12, w: w - 44, h: h - 48 }, d = sysData(), shown = sys.solved[sys.name];
    const P = plotArea(A.x, A.y, A.w, A.h, 1.3), step = A.w / N;
    pen.line([[A.x, P.Y(0)], [A.x + A.w, P.Y(0)]], c.soft, 1);
    pen.text('1', A.x - 6, P.Y(1) + 4, { align: 'right', color: c.soft }); pen.text(`${MINUS}1`, A.x - 6, P.Y(-1) + 4, { align: 'right', color: c.soft });
    d.x.forEach((v, n) => { const x = P.X(n, N) - (shown ? step * 0.18 : 0); pen.line([[x, P.Y(0)], [x, P.Y(v)]], c.soft, 1, [3, 3]); pen.ring(x, P.Y(v), 3, c.soft, 1.2); });
    if (!shown) return;
    if (sys.name === 'add') pen.line([[A.x, P.Y(0.1)], [A.x + A.w, P.Y(0.1)]], c.accent, 1.2, [5, 4]);
    d.y.forEach((v, n) => {
      const x = P.X(n, N) + step * 0.18;
      pen.line([[x, P.Y(0)], [x, P.Y(v)]], c.ink, 1.8); pen.dot(x, P.Y(v), 3.5, c.ink);
      if (d.marks[n] !== null) d.marks[n] ? pen.tick(P.X(n, N), A.y + A.h + 14, c.input) : pen.cross(P.X(n, N), A.y + A.h + 14, c.accent);
      if (n % 4 === 0) pen.text(n === 0 ? 'n = 0' : String(n), P.X(n, N), A.y + A.h + 32, { color: c.soft, size: 10 });
    });
  }, { height: w => (w < 560 ? 210 : 200) });
  function renderSystems(focusAsk = false) {
    const S = SYSTEMS[sys.name], d = sysData();
    document.querySelectorAll('[data-system]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.system === sys.name)));
    document.getElementById('sys-rule').textContent = S.rule;
    K.meter(document.getElementById('sys-meter'), d.buzz, { known: Boolean(sys.solved[sys.name]) });
    K.ask(document.getElementById('sys-ask'), {
      question: 'O medidor de zumbido se mexe com este sistema?',
      options: [['moves', 'O medidor se mexe'], ['still', 'Fica em 0%']], right: S.moves ? 'moves' : 'still',
      hints: { moves: S.hint, still: S.hint }, explain: S.why, solved: sys.solved[sys.name] || null,
      onSolved: shown => { sys.solved[sys.name] = shown ? 'shown' : 'right'; renderSystems(); document.querySelector('#sys-ask .k-feedback').focus(); },
    });
    stage2.redraw();
    if (focusAsk) document.querySelector('#sys-ask button:not(:disabled)')?.focus();
  }
  document.querySelectorAll('[data-system]').forEach(b => b.addEventListener('click', () => { sys.name = b.dataset.system; renderSystems(); }));
  renderSystems();

  const WANTED = [[1, (1 + cosd(45)) / 2], [2, cosd(45) / 2]];
  const smoothed = n => (cosd(45 * n) + cosd(45 * (n - 1))) / 2;
  const knob = { size: document.getElementById('knob-size'), start: document.getElementById('knob-start') };
  const showRest = K.hold(document.getElementById('knobs-lab'));
  const showWave = K.code(document.getElementById('knobs-code'), 'output[n] = {size} * cos(45 * n {start})');
  const mine = t => Number(knob.size.value) * cosd(45 * t + Number(knob.start.value));
  const onTarget = ([n, v]) => Math.abs(mine(n) - v) < 0.02;
  const stage3 = K.stage(document.getElementById('knobs-stage'), s => {
    const { pen, c, w, h } = s, A = { x: 30, y: 12, w: w - 44, h: h - 40 }, last = 8, top = 1.5;
    const X = t => A.x + (t + 0.4) * A.w / (last + 0.8), Y = v => A.y + A.h / 2 - v / top * A.h / 2, hit = WANTED.every(onTarget);
    pen.line([[A.x, Y(0)], [A.x + A.w, Y(0)]], c.soft, 1);
    [1, -1].forEach(v => pen.text(v > 0 ? '1' : `${MINUS}1`, A.x - 6, Y(v) + 4, { align: 'right', color: c.soft }));
    pen.line(Array.from({ length: 177 }, (_, i) => [X(i / 20 - 0.4), Y(mine(i / 20 - 0.4))]), c.input, 2);
    WANTED.forEach(([n, v]) => { pen.ring(X(n), Y(v), 8, c.ink, 2); if (onTarget([n, v])) pen.dot(X(n), Y(v), 4, c.ink); });
    if (hit) for (let n = 3; n <= last; n++) pen.dot(X(n), Y(smoothed(n)), 4, c.ink);
    for (let n = 0; n <= last; n++) pen.text(n ? String(n) : 'n = 0', X(n), A.y + A.h + 20, { color: c.soft });
  }, { height: w => (w < 560 ? 230 : 260) });
  function renderKnobs() {
    const size = Number(knob.size.value), start = Number(knob.start.value), hit = WANTED.every(onTarget);
    document.getElementById('knob-size-out').textContent = K.local(size.toFixed(2));
    document.getElementById('knob-start-out').textContent = `${fmt(start, 1)}°`;
    showWave({ size: size.toFixed(2), start: `${start < 0 ? '-' : '+'} ${Math.abs(start)}` });
    if (hit) showRest('hit');
    document.getElementById('knobs-say').textContent = hit
      ? 'Acertou os dois! E olhe os outros pontos, os que você nem mirou. A sua onda passa por cada um deles.'
      : WANTED.map(([n, v]) => `Em n = ${n} você precisa de ${f2(v)}, e está com ${f2(mine(n))}.`).join(' ');
    document.getElementById('knobs-stage').setAttribute('aria-label', `Uma onda de 1.000 Hz de tamanho ${K.local(size.toFixed(2))}, começando em ${start} graus. ${hit ? 'Ela passa pelas duas argolas e por todos os outros pontos.' : 'Ela erra pelo menos uma das duas argolas.'}`);
    stage3.redraw();
  }
  Object.values(knob).forEach(input => input.addEventListener('input', renderKnobs));
  renderKnobs();
})();
