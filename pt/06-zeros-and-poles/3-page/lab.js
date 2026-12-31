(() => {
  const K = window.Kit, FS = 8000, TAU = 2 * Math.PI;
  const { fmt, hz } = K;
  const VOICE_LO = 300, VOICE_HI = 3400, START_ZERO = 2000, LOCK_HZ = 20;
  const pctText = v => (v > 0 && v < 0.005 ? 'menos de 1%' : v >= 10 ? 'mais de 1.000%' : `${hz(Math.round(v * 100))}%`);
  const voiceText = v => (v >= 10 ? 'mais de 1.000%' : `${hz(Math.floor(v * 100 + 1e-9))}%`);
  const degText = d => `${K.local(String(Number(d.toFixed(2))))}°`;
  const omega = f => TAU * f / FS;
  const at = (P, r, th) => [P.cx + r * P.R * Math.cos(th), P.cy - r * P.R * Math.sin(th)];

  const VOICE = K.wav(window.LESSON_CALL);
  const VOICE_PEAK = VOICE.reduce((m, s) => Math.max(m, Math.abs(s)), 1e-6);

  const avgGain = f => { const g = Math.abs(Math.cos(omega(f) / 2)); return g < 1e-9 ? 0 : g; };

  function notch(zeroHz, r) {
    const th = omega(zeroHz), c = Math.cos(th);
    const raw = f => {
      const w = omega(f), x = Math.cos(w), y = Math.sin(w);
      const d = (px, py) => Math.hypot(x - px, y - py);
      const top = d(c, Math.sin(th)) * d(c, -Math.sin(th));
      const bottom = r > 0 ? d(r * c, r * Math.sin(th)) * d(r * c, -r * Math.sin(th)) : 1;
      return top / Math.max(bottom, 1e-12);
    };
    let peak = 0;
    for (let f = 0; f <= 4000; f += 5) peak = Math.max(peak, raw(f));
    const ref = raw(0), known = ref > 1e-9;
    const gain = f => raw(f) / ref;
    let sum = 0, n = 0;
    if (known) for (let f = VOICE_LO; f <= VOICE_HI; f += 10) { sum += gain(f); n++; }
    return { gain, known, voice: known ? sum / n : NaN, b: [1 / peak, -2 * c / peak, 1 / peak], a: [1, -2 * r * c, r * r], stable: r < 1 };
  }

  function runFilter(x, b, a) {
    const y = new Float32Array(x.length);
    for (let i = 0; i < x.length; i++) {
      let acc = 0;
      for (let k = 0; k < b.length; k++) if (i >= k) acc += b[k] * x[i - k];
      for (let k = 1; k < a.length; k++) if (i >= k) acc -= a[k] * y[i - k];
      y[i] = acc;
    }
    return y;
  }

  function call(whineHz) {
    const n = VOICE.length + FS / 2, x = new Float32Array(n);
    for (let i = 0; i < n; i++) x[i] = (i < VOICE.length ? 0.55 * VOICE[i] / VOICE_PEAK : 0) + 0.16 * Math.cos(omega(whineHz) * i);
    return x;
  }

  function newWhine(avoid) {
    let f;
    do { f = 2230 + 10 * Math.floor(Math.random() * 115); } while (f % 100 === 0 || Math.abs(f - avoid) < 400);
    return f;
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('filter-lab').content.cloneNode(true));
    host.dataset.mode = mode;
    const uid = `${host.id}-`;
    const $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore';
    const state = explore
      ? { revealed: false, tone: 2000, pinned: null, filter: true }
      : { unlocked: false, heard: false, poleAsked: false, poleReady: false, zero: START_ZERO, r: 0, whine: newWhine(START_ZERO), solved: false, everSolved: false, filter: true };
    const code = K.code($('code'), explore
      ? ['tone = {tone}  # Hz', 'step = 360 * tone / 8000  # graus', 'out[n] = (x[n] + x[n - 1]) / 2']
      : ['a = {a}  # zeros em {hz} Hz', 'r = {r}      # raio dos polos', 'g = {g}   # 0 Hz em 100%',
        'out[n] = g*(x[n] + a*x[n-1] + x[n-2])', '         - r*a*out[n-1]', '         - r*r*out[n-2]']);
    const zeroAt = () => (!explore && Math.abs(state.zero - state.whine) <= LOCK_HZ ? state.whine : state.zero);

    const layout = (w, h) => {
      if (w < 560) {
        const R = Math.min(w * 0.3, 104);
        return { circle: { cx: w / 2, cy: 30 + R, R }, chart: { x0: 46, x1: w - 22, y0: 2 * R + 96, y1: h - 40 } };
      }
      const R = Math.min(h * 0.36, 104);
      return { circle: { cx: 52 + R, cy: h / 2 + 4, R }, chart: { x0: 2 * R + 150, x1: w - 24, y0: 30, y1: h - 40 } };
    };

    function drawChart(s, C, gain, { unstable = false, mark = null, pin = null, whine = null, zero = null, hidden = false } = {}) {
      const { pen, c } = s, X = f => C.x0 + f / 4000 * (C.x1 - C.x0), Y = g => C.y1 - g * (C.y1 - C.y0);
      const note = (t, color) => {
        const x = (C.x0 + C.x1) / 2, y = (C.y0 + C.y1) / 2;
        s.ctx.font = '400 12px "Geist Mono", ui-monospace, monospace';
        const wd = s.ctx.measureText(t).width;
        pen.rect(x - wd / 2 - 8, y - 15, wd + 16, 22, c.paper);
        pen.text(t, x, y, { color, size: 12 });
      };
      if (!explore) {
        pen.rect(X(VOICE_LO), C.y0, X(VOICE_HI) - X(VOICE_LO), C.y1 - C.y0, c.paper2);
      }
      [0, 0.5, 1].forEach(g => { pen.line([[C.x0, Y(g)], [C.x1, Y(g)]], c.rule, 1); pen.text(`${g * 100}%`, C.x0 - 8, Y(g) + 4, { align: 'right', color: c.soft }); });
      pen.line([[C.x0, C.y1], [C.x1, C.y1]], c.soft, 1);
      [0, 1000, 2000, 3000, 4000].forEach(f => pen.text(f ? hz(f) : '0', X(f), C.y1 + 16, { color: c.soft, size: 10 }));
      pen.text('tom, Hz', C.x1, C.y1 + 32, { align: 'right', color: c.soft, size: 10 });
      if (whine !== null) pen.line([[X(whine), C.y1], [X(whine), C.y0 + 22]], c.soft, 3);
      const whineLabel = () => {
        if (whine === null) return;
        s.ctx.font = '400 10px "Geist Mono", ui-monospace, monospace';
        const wd = s.ctx.measureText('apito').width;
        pen.rect(X(whine) - wd / 2 - 3, C.y0 + 7, wd + 6, 12, c.paper);
        pen.text('apito', X(whine), C.y0 + 16, { color: c.soft, size: 10 });
      };
      if (zero !== null) pen.line([[X(zero), C.y1 + 1], [X(zero), C.y1 - 9]], c.input, 3);
      if (hidden) { note('a curva vem depois do palpite', c.soft); whineLabel(); return; }
      if (unstable) { note(state.r > 1 ? 'instável: não há ganho' : 'polos na borda: perigoso', c.accentInk); whineLabel(); return; }
      if (gain === null) { note('0 Hz removido: sem comparação', c.accentInk); whineLabel(); return; }
      const runs = [];
      let run = null, prev = null;
      for (let i = 0; i <= 800; i++) {
        const f = 4000 * i / 800, g = gain(f), p = [X(f), Y(Math.min(g, 1))], over = g > 1.005;
        if (!run || run.over !== over) { runs.push(run = { over, pts: prev ? [prev] : [] }); }
        run.pts.push(p); prev = p;
      }
      runs.forEach(r => pen.line(r.pts, c.ink, 2, r.over ? [4, 4] : []));
      whineLabel();
      if (!explore && (C.x1 - C.x0 > 420 || !runs.some(r => r.over))) pen.text('faixa da voz', X(VOICE_LO), C.y0 - 8, { align: 'left', color: c.soft, size: 10 });
      if (runs.some(r => r.over)) pen.text('tracejado: acima de 100%, mais forte que 0 Hz', C.x1, C.y0 - 8, { align: 'right', color: c.soft, size: 10 });
      if (pin !== null) { pen.line([[X(pin), C.y1], [X(pin), Y(gain(pin))]], c.input, 1.5, [4, 4]); pen.ring(X(pin), Y(gain(pin)), 5, c.input, 2); }
      if (mark !== null) pen.dot(X(mark), Y(gain(mark)), 5.5, c.accent);
    }

    function drawRim(s, P, mirror) {
      const { ctx, pen, c } = s;
      pen.line([[P.cx - P.R, P.cy], [P.cx + P.R, P.cy]], c.soft, 1);
      ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5; ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(P.cx, P.cy, P.R, Math.PI, 2 * Math.PI); ctx.stroke();
      ctx.strokeStyle = mirror ? c.soft : c.ink; ctx.setLineDash(mirror ? [1, 4] : []);
      ctx.beginPath(); ctx.arc(P.cx, P.cy, P.R, 0, Math.PI); ctx.stroke(); ctx.setLineDash([]);
      pen.text('0 Hz', P.cx + P.R + 5, P.cy + 15, { align: 'left', color: c.soft, size: 10 });
      pen.text('4.000 Hz', P.cx - P.R - 5, P.cy + 15, { align: 'right', color: c.soft, size: 10 });
      pen.text('2.000 Hz', P.cx, P.cy - P.R - 10, { color: c.soft, size: 10 });
    }

    function drawExplore(s) {
      const { pen, c, w, h } = s, L = layout(w, h), P = L.circle;
      drawRim(s, P, false);
      const w0 = omega(state.tone), [ox, oy] = at(P, 1, 0), [fx, fy] = at(P, 1, w0);
      const m = Math.cos(w0 / 2), [mx, my] = at(P, Math.abs(m), m >= 0 ? w0 / 2 : w0 / 2 + Math.PI);
      if (state.revealed) {
        pen.line([[fx, fy], [ox, oy]], c.ink, 1.4);
        pen.line([[P.cx, P.cy], [mx, my]], c.accent, 2);
        pen.dot(mx, my, 5.5, c.accent);
        pen.text(`${fmt(Math.abs(m))} do centro`, P.cx, P.cy + P.R + 22, { color: c.accentInk, size: 12 });
      }
      pen.ring(ox, oy, 6, c.ink, 2);
      pen.dot(fx, fy, 6.5, c.input);
      drawChart(s, L.chart, avgGain, { hidden: !state.revealed, mark: state.tone, pin: state.pinned });
    }

    function drawFix(s) {
      const { pen, c, w, h } = s, L = layout(w, h), P = L.circle, F = notch(zeroAt(), state.r), th = omega(zeroAt());
      drawRim(s, P, true);
      if (state.r > 0) {
        pen.line([[P.cx, P.cy], at(P, Math.max(state.r, 1), th)], c.rule, 1, [3, 4]);
        [th, -th].forEach((t, i) => { const [x, y] = at(P, state.r, t); const k = 6; pen.line([[x - k, y - k], [x + k, y + k]], c.input, 2.5, [], i ? 0.55 : 1); pen.line([[x - k, y + k], [x + k, y - k]], c.input, 2.5, [], i ? 0.55 : 1); });
      }
      [th, -th].forEach((t, i) => { const [x, y] = at(P, 1, t); s.ctx.globalAlpha = i ? 0.55 : 1; pen.ring(x, y, 7, c.input, 2.5); s.ctx.globalAlpha = 1; });
      const caption = [state.solved ? `apito ${hz(state.whine)} Hz` : '', state.r > 0 ? `polos com raio ${fmt(state.r)}` : ''].filter(Boolean).join(' · ');
      if (caption) pen.text(caption, P.cx, P.cy + P.R + 22, { color: c.ink, size: 11 });
      drawChart(s, L.chart, F.known ? F.gain : null, { hidden: !state.unlocked, unstable: !F.stable, whine: state.heard ? state.whine : null, zero: zeroAt() });
    }

    const stage = K.stage($('stage'), s => (explore ? drawExplore(s) : drawFix(s)), { height: w => (w < 560 ? 500 : 280) });

    function exploreWhy() {
      const f = state.tone, d = 360 * f / FS, m = avgGain(f);
      if (f === 0) return 'Um tom de 0 Hz é uma constante, 1, 1, 1. Os dois pontos ficam no mesmo lugar, então toda média dá 1. Passa tudo.';
      if (f === 4000) return 'É o seu apito. Os dois pontos ficam a 180° um do outro, em lados opostos. No meio do caminho entre eles está o centro, então o tom é removido.';
      const base = `Os dois pontos ficam a ${degText(d)} um do outro. O ponto do meio está a ${fmt(m)} do centro e ${degText(d / 2)} atrás do ponto de agora: passa ${pctText(m)}.`;
      if (f <= 1000) return `${base} Um tom lento quase não anda entre uma amostra e outra, então a média quase não mexe nele.`;
      if (f >= 3500) return `${base} Os pontos estão quase em lados opostos, e o ponto do meio está caindo para o centro.`;
      return base;
    }

    const offChart = F => F.stable && F.known && Math.max(F.gain(state.whine), F.voice) > 2;

    function fixMessage(F) {
      if (!state.unlocked) return 'Primeiro responda à pergunta lá em cima. Depois dá para mexer no par de zeros.';
      if (offChart(F)) return `Os seus zeros enfraquecem muito o 0 Hz, e todo tom é medido em relação a ele. Por isso as porcentagens passam de 100%. Leve os zeros na direção do apito.${state.heard ? '' : ' Toque a ligação: depois de ouvida, o medidor de frequência marca o apito.'}`;
      if (!F.stable) return state.r > 1
        ? `Polos em ${fmt(state.r)}, fora do círculo: a cada amostra, o resto de som é multiplicado por cerca de ${fmt(state.r)}. O filtro estoura. Traga os polos de volta para dentro.`
        : 'Polos exatamente no círculo caem em cima dos zeros. No papel eles se cancelam, e sobra um filtro estável que não faz nada. Mas o loop do seu programa continua na borda, e ele nunca esquece nada. Traga os polos para dentro.';
      if (!F.known) return 'Os seus zeros estão em 0 Hz, então o 0 Hz é removido e não sobra nada para comparar. O apito não está aí embaixo.';
      const whine = F.gain(state.whine);
      const listen = state.heard ? '' : ' Toque a ligação: depois de ouvida, o medidor de frequência marca o apito.';
      if (whine >= 0.005) {
        if (whine > 1.005) return `O apito continua aí, e passa ${pctText(whine)} dele: mais do que passa de 0 Hz, porque o 0 Hz agora está mais perto dos seus zeros do que o apito.${listen}`;
        if (state.r > 0) return `O apito continua aí: passa ${pctText(whine)}. Polo não remove tom. Só um zero no endereço dele consegue.${listen}`;
        return `O apito continua aí: passa ${pctText(whine)}.${listen}`;
      }
      const at = `o seu par de zeros está em ${hz(zeroAt())} Hz`;
      if (F.voice < 0.9) {
        if (state.r === 0) return state.poleReady
          ? `O apito sumiu: ${at}. Só que a voz fica com apenas ${voiceText(F.voice)}. Agora leve os polos do centro para perto dos zeros.`
          : `O apito sumiu: ${at}. Mas a voz fica com apenas ${voiceText(F.voice)}, com cara de meia na boca. Antes de ganhar os polos, mais uma pergunta.`;
        if (state.r < 0.7) return `O apito sumiu, e a voz já subiu para ${voiceText(F.voice)}. Tão longe da borda, o polo fica longe demais do zero para compensar o efeito dele.`;
        return `A voz fica com ${voiceText(F.voice)}, e você precisa de 90%. Os tons perto do apito ainda sentem mais os zeros que os polos.`;
      }
      return `Consertado! Do apito de ${hz(state.whine)} Hz passa 0%, e a voz fica com ${voiceText(F.voice)}. Os polos estão em ${fmt(state.r)}, dentro do círculo, então o que sobra vai sumindo.`;
    }

    function nowText() {
      const off = state.filter ? '' : explore ? ' Desligar o filtro muda só o som: a roda, o medidor e a curva continuam mostrando a média.' : ' Desligar o filtro muda só o som: os medidores e a curva continuam mostrando o seu filtro.';
      const route = state.filter ? (explore ? 'passando pela média' : 'passando pelo seu filtro') : 'com o filtro desligado';
      if (!audio.playing) return (explore ? `Parado. O botão de tocar roda a ligação, mais o tom escolhido no controle, ${route}.` : `Parado. O botão de tocar roda a ligação, com apito e tudo, ${route}.`) + off;
      return (explore ? `Tocando a ligação com um tom de ${hz(state.tone)} Hz, ${route}.` : `Tocando a ligação com o apito, ${route}.`) + off;
    }

    function render8k() {
      const x = call(explore ? state.tone : state.whine);
      if (!state.filter) return x;
      if (explore) return runFilter(x, [0.5, 0.5], [1]);
      const F = notch(zeroAt(), state.r);
      return runFilter(x, F.b, F.a);
    }
    const audio = K.player({ rate: FS, gain: 0.3, onChange: on => { $('play').textContent = on ? 'Parar' : 'Tocar a ligação'; $('now').textContent = nowText(); } });

    function render() {
      if (explore) {
        $('tone').value = state.tone; $('tone-out').textContent = `${hz(state.tone)} Hz`;
        code({ tone: state.tone });
        $('tone').disabled = !state.revealed; $('pin').disabled = !state.revealed;
        const g = avgGain(state.tone);
        $('result').replaceChildren(`Tom ${hz(state.tone)} Hz · `);
        if (state.revealed) {
          const sp = document.createElement('span'); sp.className = g < 0.995 ? 'changed' : ''; sp.textContent = state.tone === 4000 ? 'passa 0%, removido' : `passa ${pctText(g)}`;
          $('result').append(sp);
          $('why').textContent = exploreWhy();
          K.meter($('meter-a'), g, { max: 1 });
        } else {
          $('result').append('passa ?');
          $('why').textContent = 'Primeiro o palpite. Depois aparecem o ponto do meio, o medidor e a curva.';
          K.meter($('meter-a'), 0, { max: 1, known: false });
        }
        $('key-mid').hidden = !state.revealed;
        $('compare').hidden = state.pinned === null;
        if (state.pinned !== null) {
          const p = state.pinned, f = state.tone;
          $('compare').textContent = p === f ? `Tom de ${hz(p)} Hz marcado. Mexa no controle para comparar.`
            : `Marcado: de ${hz(p)} Hz passa ${pctText(avgGain(p))}. Agora: de ${hz(f)} Hz passa ${pctText(avgGain(f))}. O tom de ${hz(Math.max(p, f))} Hz gira mais por amostra, então os dois pontos dele ficam mais afastados, e o ponto do meio cai mais perto do centro.`;
        }
        $('key-pin').hidden = state.pinned === null;
        $('stage').setAttribute('aria-label', state.revealed
          ? `A roda em ${hz(state.tone)} Hz: o ponto de agora, o ponto de uma amostra antes e o ponto do meio, a ${fmt(avgGain(state.tone))} do centro. Ao lado, quanto passa de cada tom, de 100% em 0 Hz até 0% em 4.000 Hz.`
          : `A roda em ${hz(state.tone)} Hz: o ponto de agora e o ponto de uma amostra antes.`);
      } else {
        const F = notch(zeroAt(), state.r), locked = zeroAt() === state.whine;
        $('zero').value = state.zero; $('zero-out').textContent = locked ? `${hz(zeroAt())} Hz, travado no apito` : `${hz(state.zero)} Hz`;
        if (document.activeElement !== $('zero-typed')) $('zero-typed').value = String(zeroAt());
        $('zero').setAttribute('aria-valuetext', $('zero-out').textContent);
        $('pole').value = state.r;
        const a = -2 * Math.cos(omega(zeroAt())), r = state.r;
        code({ a: a.toFixed(3).replace(/^-0\.000$/, '0.000'), hz: hz(zeroAt()), r: r.toFixed(2), g: 2 + a > 1e-9 ? ((1 + r * a + r * r) / (2 + a)).toFixed(3) : 'indefinido' });
        $('pole-out').textContent = state.r === 0 ? (state.poleReady ? '0 (sem polos)' : '0 (ainda sem polos)') : `${fmt(state.r)}${state.r > 1 ? ' (fora do círculo)' : state.r === 1 ? ' (no círculo)' : ''}`;
        ['zero', 'zero-typed', 'play'].forEach(k => { $(k).disabled = !state.unlocked; });
        $('pole').disabled = !state.unlocked || !state.poleReady;
        $('key-pole').hidden = state.r === 0;
        $('key-spike').hidden = !state.heard;
        if (state.unlocked && F.stable && F.known && F.gain(state.whine) < 0.005 && !state.poleAsked) askPoles();
        const msg = fixMessage(F);
        const solvedNow = state.unlocked && F.stable && F.known && F.gain(state.whine) < 0.005 && F.voice >= 0.9;
        state.solved = solvedNow;
        if (!state.unlocked) {
          $('result').textContent = 'Do apito passa ? · a voz fica com ?';
          K.meter($('meter-a'), 0, { max: 1, known: false }); K.meter($('meter-b'), 0, { max: 1, known: false });
        } else if (!F.stable) {
          $('result').replaceChildren('Filtro: ');
          const sp = document.createElement('span'); sp.className = 'changed'; sp.textContent = state.r > 1 ? 'instável, estoura' : 'polos na borda, perigoso de rodar';
          $('result').append(sp);
          const why = state.r > 1 ? 'instável' : 'na borda';
          K.meter($('meter-a'), 0, { max: 1, text: why }); K.meter($('meter-b'), 0, { max: 1, text: why });
        } else if (!F.known) {
          $('result').replaceChildren('Zeros em 0 Hz · ');
          const sp = document.createElement('span'); sp.className = 'changed'; sp.textContent = 'nada para comparar';
          $('result').append(sp);
          K.meter($('meter-a'), 0, { max: 1, known: false }); K.meter($('meter-b'), 0, { max: 1, known: false });
        } else if (offChart(F)) {
          $('result').replaceChildren(`Zeros ${hz(zeroAt())} Hz · `);
          const sp = document.createElement('span'); sp.className = 'changed'; sp.textContent = '0 Hz quase sumiu, valores fora da escala';
          $('result').append(sp);
          K.meter($('meter-a'), 1, { max: 1, text: 'fora da escala' }); K.meter($('meter-b'), 1, { max: 1, text: 'fora da escala' });
        } else {
          const wv = F.gain(state.whine);
          $('result').replaceChildren(`Zeros ${hz(zeroAt())} Hz · polos ${state.r ? fmt(state.r) : 'nenhum'} · do apito passa `);
          const a = document.createElement('span'); a.className = wv >= 0.005 ? 'changed' : ''; a.textContent = pctText(wv);
          const b = document.createElement('span'); b.className = F.voice < 0.9 ? 'changed' : ''; b.textContent = voiceText(F.voice);
          $('result').append(a, ' · a voz fica com ', b);
          K.meter($('meter-a'), wv, { max: 1, text: wv < 0.005 ? '0%' : wv > 1 ? `${pctText(wv)}, além da barra` : pctText(wv) });
          K.meter($('meter-b'), F.voice, { max: 1, text: F.voice > 1 ? `${voiceText(F.voice)}, além da barra` : voiceText(F.voice) });
        }
        $('why').textContent = msg;
        $('another').hidden = !solvedNow;
        if (solvedNow && !state.everSolved) { state.everSolved = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' })); }
        $('stage').setAttribute('aria-label', `O círculo unitário com o seu par de zeros em ${hz(zeroAt())} Hz${state.r ? ` e polos com raio ${fmt(state.r)}` : ''}.${state.unlocked ? ` Ao lado, quanto passa de cada tom, comparado com 0 Hz, com a faixa da voz sombreada${state.heard ? ' e o apito marcado pelo medidor de frequência' : ''}.` : ' A curva ao lado aparece depois da sua resposta.'}`);
      }
      $('filter').setAttribute('aria-pressed', String(state.filter));
      $('filter').textContent = state.filter ? 'Filtro ligado' : 'Filtro desligado';
      stage.redraw();
      if (audio.playing) {
        if (!explore && state.filter && state.r >= 1) { audio.stop(); $('now').textContent = 'Parei: tocar um loop na borda ou fora dela não é seguro. Traga os polos de volta para dentro do círculo.'; }
        else audio.refresh();
      } else $('now').textContent = nowText();
    }

    function setZero(v) { state.zero = Math.max(0, Math.min(4000, v)); render(); }

    function askPoles() {
      state.poleAsked = true;
      $('ask-poles').hidden = false;
      K.ask($('ask-poles'), {
        question: 'Agora vêm os polos, que vão do centro em direção à borda, cada um ao lado do seu zero. O que o medidor de voz faz no caminho?',
        options: [['rise', 'Sobe'], ['fall', 'Cai mais ainda'], ['same', 'Fica parado']], right: 'rise',
        hints: { fall: 'O polo fica na parte de baixo da fração. Dividir por uma distância curta deixa o tom mais fraco ou mais forte?', same: 'Todo tom tem uma distância até os polos, não só o apito. O que acontece com a fração num tom perto do apito?' },
        explain: 'Perto da borda, o polo fica quase em cima do zero. Um tom longe do apito encontra as duas distâncias quase iguais, e elas se cancelam. Agora mexa nos polos.',
        onSolved: () => { state.poleReady = true; render(); }, focusAfter: () => $('pole'),
      });
    }

    if (explore) {
      K.ask($('ask'), {
        question: 'Faça a sua aposta. Um tom de 2.000 Hz passa pela média. Quanto dele sai do outro lado?',
        options: [['50', 'Cerca de 50%'], ['71', 'Cerca de 71%'], ['95', 'Cerca de 95%']], right: '71',
        hints: { 50: '2.000 é a metade de 4.000, então é um palpite justo. Mas os pontos estão a um quarto de volta um do outro. O ponto entre eles fica na metade do caminho até o centro?', 95: 'A média é gentil com tons lentos. Só que, a 90° por amostra, os dois pontos estão bem afastados. O ponto entre eles consegue ficar perto da borda?' },
        explain: 'Os dois pontos estão a um quarto de volta um do outro, então o ponto entre eles fica a 0,71 do centro: passa 71%. Agora arraste o controle de 0 a 4.000 Hz.',
        reveal: 'Pular: mostra aí',
        onSolved: () => { state.revealed = true; render(); }, focusAfter: () => $('tone'),
      });
    } else {
      $('task').hidden = false;
      $('task-text').textContent = 'A linha de teste. A menos de 20 Hz do apito, o par de zeros trava nele. Toda porcentagem é comparada com 0 Hz.';
      ['tone-control', 'pin', 'jump', 'key-explore'].forEach(k => { $(k).hidden = true; });
      ['zero-control', 'pole-control', 'key-fix', 'meter-b'].forEach(k => { $(k).hidden = false; });
      $('meter-a-label').textContent = 'Apito: quanto passa (meta: 0%)';
      $('play').disabled = true;
      K.ask($('ask'), {
        question: 'Antes de mexer em qualquer coisa: imagine que o seu par de zeros já está bem em cima do apito, sem nenhum polo. Quanto o medidor de voz marcaria?',
        options: [['most', 'Acima de 90%'], ['less', 'Bem abaixo de 90%'], ['none', 'Cerca de 0%']], right: 'less',
        hints: { most: 'Um apito, um tom a menos e o resto intacto? Lembre da meia na boca: um zero também puxa os vizinhos para baixo.', none: 'Só os tons perto de um zero ficam quase sem nada. E os que estão lá longe no círculo?' },
        explain: 'Um par de zeros puxa para baixo todos os tons vizinhos, então a voz fica abafada, como no chamado da meia. Agora o par de zeros está liberado: toque a ligação, ache o apito e ouça como fica abafado.',
        onSolved: () => { state.unlocked = true; render(); }, focusAfter: () => $('play'),
      });
    }

    $('tone').addEventListener('input', () => { state.tone = Number($('tone').value); render(); });
    $('pin').addEventListener('click', () => { state.pinned = state.tone; render(); });
    $('zero').addEventListener('input', () => { $('zero-msg').textContent = ''; $('zero-msg').className = ''; setZero(Number($('zero').value)); });
    $('zero-typed').addEventListener('change', () => {
      const raw = $('zero-typed').value.replace(/[.\s]/g, ''), v = Number(raw);
      if (!/^\d+$/.test(raw) || v > 4000) {
        $('zero-msg').textContent = 'Digite um número inteiro de hertz, de 0 a 4.000.'; $('zero-msg').className = 'bad';
        $('zero-typed').value = String(state.zero); return;
      }
      setZero(v);
      $('zero-msg').textContent = zeroAt() === state.whine ? `Par de zeros travado no apito, em ${hz(zeroAt())} Hz.` : `Par de zeros levado para ${hz(v)} Hz.`; $('zero-msg').className = '';
    });
    $('zero-typed').addEventListener('keydown', e => { if (e.key === 'Enter') $('zero-typed').dispatchEvent(new Event('change')); });
    $('pole').addEventListener('input', () => { state.r = Math.round(Number($('pole').value) * 100) / 100; render(); });
    $('play').addEventListener('click', () => {
      if (audio.playing) { audio.stop(); return; }
      if (!explore && state.filter && state.r >= 1) { $('now').textContent = 'Parado: tocar um loop na borda ou fora dela não é seguro. Primeiro traga os polos de volta para dentro do círculo.'; return; }
      audio.play(render8k);
      if (!explore && !state.heard) { state.heard = true; render(); }
    });
    $('filter').addEventListener('click', () => { state.filter = !state.filter; render(); });
    $('another').addEventListener('click', () => {
      audio.stop();
      Object.assign(state, { whine: newWhine(state.whine), zero: START_ZERO, r: 0, solved: false, heard: false });
      $('zero-msg').textContent = '';
      render(); $('zero').focus();
    });
    $('reset').addEventListener('click', () => {
      audio.stop();
      if (explore) Object.assign(state, { tone: state.revealed ? 2000 : state.tone, pinned: null, filter: true });
      else Object.assign(state, { zero: START_ZERO, r: 0, filter: true });
      $('zero-msg').textContent = '';
      render(); $('reset').focus();
    });
    render();
    return { stop: () => audio.stop() };
  }

  (function spiral() {
    const host = document.getElementById('spiral-lab'), $ = k => host.querySelector(`[data-k="${k}"]`);
    const MAX = 24, state = { r: 0.9, n: 0 };
    const code = K.code($('code'), ['p = {r} * 1j   # um quarto de volta', 'x = 1', 'for step in range({n}):', '    x = x * p', 'print(x.real)  # {re}']);
    const left = n => (n % 2 ? 0 : (n % 4 ? -1 : 1) * state.r ** n);
    const stage = K.stage($('stage'), s => {
      const { pen, c, w, h } = s, reach = 1.35, R = Math.min(w, h) / 2 / reach - 8, cx = w / 2, cy = h / 2;
      pen.line([[cx - R * reach, cy], [cx + R * reach, cy]], c.soft, 1);
      pen.ring(cx, cy, R, c.ink, 1.5);
      pen.text('borda, raio 1', cx, cy - R - 8, { color: c.soft, size: 10 });
      const pts = [];
      let gone = false;
      for (let n = 0; n <= state.n; n++) {
        const d = state.r ** n, a = n * Math.PI / 2;
        if (d > reach) { gone = true; break; }
        pts.push([cx + R * d * Math.cos(a), cy - R * d * Math.sin(a)]);
      }
      pen.line(pts, c.soft, 1, [3, 3]);
      pts.forEach(([x, y], n) => pen.dot(x, y, n === state.n ? 6.5 : 3.5, n === state.n ? c.accent : c.ink));
      if (gone) pen.text('o ponto saiu do desenho', cx, h - 6, { color: c.accentInk, size: 11 });
    }, { height: () => 290 });

    function render() {
      const { r, n } = state, d = r ** n, re = left(n);
      $('radius').value = r; $('radius-out').textContent = fmt(r);
      code({ r: r.toFixed(2), n, re: re.toFixed(2).replace(/^-0\.00$/, '0.00') });
      $('again').disabled = n >= MAX;
      $('result').textContent = `n = ${n} · distância do centro ${fmt(d, 2)} · horizontal ${fmt(re, 2)}`;
      const seen = Array.from({ length: n + 1 }, (_, i) => fmt(left(i), 2)).slice(-8).join('; ');
      $('list').textContent = `Leituras horizontais${n > 7 ? ', as oito últimas' : ''}: ${seen}`;
      const fate = r < 1 ? 'Cada passo fica mais perto do centro, então as leituras vão sumindo.' : r === 1 ? 'Na borda, o ponto nunca chega mais perto nem vai mais longe: 1, 0, −1, 0, para sempre.' : 'Fora da borda, cada passo vai mais longe que o anterior. Este aqui não sossega nunca.';
      $('why').textContent = n === 0 ? 'O ponto começa no 1. Cada aperto do botão multiplica o ponto por p mais uma vez.' : fate;
      $('stage').setAttribute('aria-label', `O círculo unitário e as primeiras ${n + 1} potências de ${fmt(r)}j. A mais nova está a ${fmt(d, 2)} do centro.`);
      stage.redraw();
    }

    const show = K.hold(host);
    K.ask($('ask'), {
      question: 'O ponto começa no 1. Você multiplica por 0,9j quatro vezes. Onde ele vai parar?',
      options: [['home', 'De volta no 1'], ['short', 'Na direita, antes de chegar no 1'], ['left', 'Na esquerda, antes de chegar no −1']], right: 'short',
      hints: { home: 'Quatro quartos de volta trazem mesmo o ângulo para o começo. E o que aconteceu com o tamanho, quatro vezes seguidas?', left: 'Conte os quartos de volta: cima, esquerda, baixo, e depois?' },
      explain: 'Quatro quartos de volta dão uma volta inteira, e o tamanho é 0,9 × 0,9 × 0,9 × 0,9, mais ou menos 0,66. Agora aperte o botão você.',
      onSolved: () => { show('ask'); render(); }, focusAfter: () => $('again'),
    });
    $('again').addEventListener('click', () => { state.n = Math.min(MAX, state.n + 1); render(); });
    $('start').addEventListener('click', () => { state.n = 0; render(); });
    $('radius').addEventListener('input', () => { state.r = Math.round(Number($('radius').value) * 100) / 100; render(); });
    render();
  })();

  const act1 = mount(document.getElementById('lab'), 'explore');
  document.getElementById('start-act2').addEventListener('click', () => {
    act1.stop();
    const holder = document.getElementById('act2-mount'), host = document.createElement('div');
    host.className = 'lab'; host.id = 'lab2';
    holder.replaceChildren(host);
    mount(host, 'fix');
    host.querySelector('.k-ask button').focus();
  });
})();
