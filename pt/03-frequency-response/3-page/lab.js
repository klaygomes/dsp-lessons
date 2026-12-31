(() => {
  const K = window.Kit, FS = 8000;
  const { fmt, hz } = K;
  const cosd = d => Math.cos(d * Math.PI / 180), sind = d => Math.sin(d * Math.PI / 180);
  const turnOf = f => 360 * f / FS;
  const pct = v => `${Math.round(v * 100)}%`;
  const degText = d => { const r = Math.round(d * 10) / 10; return `${Number.isInteger(r) ? r : K.local(r.toFixed(1))}°`; };
  const codeDeg = d => `${Math.round(d * 10) / 10}°`;
  const joinList = a => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} e ${a[a.length - 1]}`);
  const EAST = [0.15, 0.7, 0.15];
  const BANDS = [500, 1000, 1500, 2000, 2500, 3000, 3400];
  const CASES = [
    { name: 'rota oeste', h: [0.1, 0.8, 0.1], text: 'A rota oeste: o estalo dela está escondido de você. Mande um tom de teste para cada faixa e depois ajuste o reforço de cada uma.' },
    { name: 'rota norte', h: [0.125, 0.75, 0.125], text: 'Outra reclamação: a rota norte também soa abafada, e ninguém guardou o estalo dela. Meça cada faixa de novo, porque os números da rota oeste não servem aqui.' },
    { name: 'rota do porto', h: [0.05, 0.9, 0.05], text: 'A rota do porto: quem liga diz que o som só fica um pouco apagado. Meça cada faixa e reforce o que se perdeu, por menor que seja.' },
  ];

  const response = (h, f) => {
    let A = 0, B = 0;
    h.forEach((v, k) => { A += v * cosd(turnOf(f) * k); B += v * sind(turnOf(f) * k); });
    const G = Math.hypot(A, B);
    let phi = G < 1e-9 ? 0 : ((Math.atan2(B, A) * 180 / Math.PI) % 360 + 360) % 360;
    if (phi > 359.95) phi = 0;
    return { G, phi };
  };
  const conv = (x, h) => { const y = new Float32Array(x.length); for (let n = 0; n < x.length; n++) { let s = 0; for (let k = 0; k < h.length && k <= n; k++) s += h[k] * x[n - k]; y[n] = s; } return y; };
  const convLoop = (x, h) => Float32Array.from(x, (_, n) => h.reduce((s, hk, k) => s + hk * x[(n - k + x.length) % x.length], 0));

  const RAW = K.wav(window.LESSON_CALL);
  const RAW_PEAK = RAW.reduce((m, s) => Math.max(m, Math.abs(s)), 1e-6);
  const VOICE = Float32Array.from(RAW, s => 0.45 * s / RAW_PEAK);

  function boostFilter(knobs) {
    const N = 65, M = 32;
    const D = f => {
      if (f <= BANDS[0]) return knobs[0];
      if (f >= BANDS[BANDS.length - 1]) return knobs[knobs.length - 1];
      const i = BANDS.findIndex((c, j) => f >= c && f <= BANDS[j + 1]);
      const t = (f - BANDS[i]) / (BANDS[i + 1] - BANDS[i]);
      return knobs[i] * (1 - t) + knobs[i + 1] * t;
    };
    return Array.from({ length: N }, (_, n) => {
      let s = D(0);
      for (let k = 1; k <= M; k++) s += 2 * D(k * FS / N) * Math.cos(2 * Math.PI * k * (n - M) / N);
      return s / N;
    });
  }

  function stage(canvas, draw) {
    const ctx = canvas.getContext('2d');
    const s = { ctx, pen: K.pen(ctx), c: K.colors(), w: 1, h: 1, dpr: 1 };
    s.redraw = () => { ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0); ctx.clearRect(0, 0, s.w, s.h); draw(s); };
    s.fit = () => {
      const r = canvas.getBoundingClientRect();
      s.w = Math.max(1, r.width); s.h = Math.max(1, r.height); s.dpr = Math.min(devicePixelRatio || 1, 2);
      const W = Math.round(s.w * s.dpr), H = Math.round(s.h * s.dpr);
      if (canvas.width !== W) canvas.width = W;
      if (canvas.height !== H) canvas.height = H;
      s.redraw();
    };
    let queued = false;
    new ResizeObserver(() => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; s.fit(); }); }).observe(canvas);
    s.fit();
    return s;
  }

  const P = (cx, cy, r, a) => [cx + r * cosd(a), cy - r * sind(a)];
  function ringDash(s, cx, cy, r, color, width = 1.2, dash = [4, 4]) {
    const { ctx } = s; ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  }
  function wedge(s, cx, cy, r, a0, a1) {
    const { ctx, c } = s;
    ctx.fillStyle = c.accentSoft; ctx.strokeStyle = c.accent; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, -a0 * Math.PI / 180, -a1 * Math.PI / 180, true); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  function drawWheels(s, { cx1, cx2, cy, R, angle, G, phi, pinned = null, small = false }) {
    const { pen, c } = s, fs = small ? 11 : 12;
    [cx1, cx2].forEach(cx => pen.line([[cx - R - 8, cy], [cx + R + 8, cy]], c.rule, 1));
    pen.ring(cx1, cy, R, c.ink, 1.5);
    pen.line([[cx1, cy], P(cx1, cy, R, angle)], c.soft, 1, [3, 3]);
    pen.dot(...P(cx1, cy, R, angle), small ? 5 : 6.5, c.input);
    ringDash(s, cx2, cy, R, c.soft);
    if (G > 0.005) pen.ring(cx2, cy, R * G, c.ink, 1.5);
    if (phi > 0.5) wedge(s, cx2, cy, Math.max(R * G - 8, 6), angle - phi, angle);
    if (pinned) ringDash(s, cx2, cy, R * pinned.G, c.input, 2, [6, 4]);
    pen.ring(...P(cx2, cy, R, angle), small ? 4 : 5.5, c.soft, 1.5);
    pen.line([[cx2, cy], P(cx2, cy, R * G, angle - phi)], c.ink, 1.2);
    pen.dot(...P(cx2, cy, R * G, angle - phi), small ? 5 : 6.5, c.accent);
    pen.text('entra na rota', cx1, cy - R - 14, { color: c.ink, size: fs + 1, font: 'body', weight: 600 });
    pen.text('sai da rota', cx2, cy - R - 14, { color: c.ink, size: fs + 1, font: 'body', weight: 600 });
    pen.text('tamanho 1,00', cx1, cy + R + 20, { color: c.soft, size: fs });
    if (small || s.w < 560) { pen.text(`tamanho ${fmt(G)}`, cx2, cy + R + 18, { color: c.accentInk, size: fs }); pen.text(`${degText(phi)} atrás`, cx2, cy + R + 32, { color: c.accentInk, size: fs }); }
    else pen.text(`tamanho ${fmt(G)} · ${degText(phi)} atrás`, cx2, cy + R + 20, { color: c.accentInk, size: fs });
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('route-lab').content.cloneNode(true));
    host.dataset.mode = mode;
    const uid = `${host.id}-`;
    const $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore';
    const fresh = () => ({ caseIx: 0, measured: BANDS.map(() => null), knobs: BANDS.map(() => 1), volume: 1, checked: null, solved: false, lastTone: null, boostOn: true });
    const state = { revealed: !explore, unlocked: false, tone: 2000, source: 'tone', routeOn: true, pinned: null, n: 3, ...fresh() };
    const routeH = () => (explore ? EAST : CASES[state.caseIx].h);
    const seenH = () => (state.routeOn ? EAST : [1]);
    const toneNow = () => (explore ? state.tone : state.lastTone);

    const sampleAt = (f, m) => cosd(turnOf(f) * m);
    const outAt = (f, m, h) => h.reduce((acc, hk, k) => acc + hk * sampleAt(f, m - k), 0);

    const st = stage($('stage'), s => {
      const { pen, c, w, h } = s;
      if (explore) {
        const f = state.tone, { G, phi } = response(seenH(), f), R = Math.min(72, w * 0.17), cy = 106;
        drawWheels(s, { cx1: w * 0.27, cx2: w * 0.73, cy, R, angle: turnOf(f) * state.n, G, phi, pinned: state.pinned });
        const top = 232, mid = top + 42, amp = 36, cols = 16, x0 = 34, cw = (w - x0 - 12) / cols;
        pen.line([[x0, mid], [w - 12, mid]], c.soft, 1);
        pen.text('1', x0 - 8, mid - amp + 4, { align: 'right', color: c.soft, size: 10 });
        pen.text('−1', x0 - 8, mid + amp + 4, { align: 'right', color: c.soft, size: 10 });
        for (let j = 0; j < cols; j++) {
          const m = state.n - cols + 1 + j, x = x0 + (j + 0.5) * cw, vi = sampleAt(f, m), vo = outAt(f, m, seenH());
          pen.line([[x - 3, mid], [x - 3, mid - amp * vi]], c.input, 1, [3, 3]); pen.ring(x - 3, mid - amp * vi, 2.6, c.input, 1.2);
          pen.line([[x + 3, mid], [x + 3, mid - amp * vo]], c.accent, 1.8); pen.dot(x + 3, mid - amp * vo, 3, c.accent);
        }
        pen.text(`n = ${state.n}`, w - 12, mid + amp + 18, { align: 'right', color: c.soft, size: 10 });
        pen.text(state.routeOn ? (w < 560 ? '16 últimas: entrada (azul), saída' : 'as últimas 16 amostras: entrada (azul, tracejada) e saída') : 'rota desligada: sai a própria entrada', x0, top - 4, { align: 'left', color: c.soft, size: 10 });
        return;
      }
      const narrow = w < 560, h2 = routeH();
      const f = state.lastTone, wheelsW = narrow ? w : w * 0.38, R = narrow ? Math.min(44, w * 0.13) : Math.min(46, wheelsW * 0.17), cy = 86;
      if (f === null) { pen.text('Mande um tom de teste', wheelsW / 2, cy - 4, { color: c.soft, size: 12 }); pen.text('e veja ele passar pela rota.', wheelsW / 2, cy + 14, { color: c.soft, size: 12 }); }
      else { const { G, phi } = response(h2, f); drawWheels(s, { cx1: wheelsW * 0.27, cx2: wheelsW * 0.73, cy, R, angle: turnOf(f) * state.n, G, phi, small: true }); pen.text(`tom de teste ${hz(f)} Hz`, wheelsW / 2, cy + R + 52, { color: c.ink, size: 12 }); }
      const A = narrow ? { x: 46, y: 240, w: w - 60, h: h - 290 } : { x: wheelsW + 40, y: 46, w: w - wheelsW - 54, h: h - 96 };
      const top = Math.max(1.5, ...(state.checked || []), ...state.measured.filter(m => m !== null)), vmax = Math.ceil(top * 1.15 * 2) / 2, tickStep = vmax > 3 ? 1 : 0.5, X = fq => A.x + fq / 4000 * A.w, Y = v => A.y + A.h - v / vmax * A.h;
      pen.text('por faixa: só a rota, e com reforço', A.x, A.y - 26, { align: 'left', color: c.ink, size: 12, font: 'body', weight: 600 });
      pen.line([[A.x, Y(0)], [A.x + A.w, Y(0)]], c.soft, 1);
      Array.from({ length: Math.floor(vmax / tickStep) }, (_, i) => [(i + 1) * tickStep, `${Math.round((i + 1) * tickStep * 100)}%`]).forEach(([v, t]) => { pen.line([[A.x, Y(v)], [A.x + A.w, Y(v)]], c.rule, 1); pen.text(t, A.x - 6, Y(v) + 4, { align: 'right', color: c.soft, size: 11 }); });
      pen.line([[A.x, Y(0.95)], [A.x + A.w, Y(0.95)]], c.soft, 1, [4, 3]); pen.line([[A.x, Y(1.05)], [A.x + A.w, Y(1.05)]], c.soft, 1, [4, 3]);
      BANDS.forEach((b, i) => {
        const x = X(b), m = state.measured[i];
        pen.text(narrow ? (b >= 1000 ? `${K.local(String(b / 1000))}k` : String(b)) : hz(b), x, Y(0) + 16, { color: c.soft, size: 11 });
        if (m === null) pen.text('?', x, Y(0) - 6, { color: c.soft, size: 12 });
        else pen.rect(x - 5, Y(m), 10, Y(0) - Y(m), c.ink);
        if (state.checked) {
          const t = state.checked[i], ok = Math.round(t * 100) >= 95 && Math.round(t * 100) <= 105, y = Y(t);
          pen.dot(x, y, 5, ok ? c.input : c.accent);
          ok ? pen.tick(x, y - 14, c.input) : pen.cross(x, y - 14, c.accent);
        }
      });
      pen.text('Hz', A.x + A.w, Y(0) + 30, { align: 'right', color: c.soft, size: 11 });
    });

    function exploreWhy(f) {
      const { G, phi } = response(EAST, f);
      if (!state.routeOn) return 'Rota desligada: o tom passa direto, com o mesmo tamanho e sem atraso. Ligue a rota de novo para ver o que ela tira.';
      if (f === 0) return 'É uma constante: toda amostra vale 1, e na saída fica 0,15 + 0,70 + 0,15 = 1. Ganho de 100%, fase de 0°. (Nem precisa apertar Tocar, porque uma constante não mexe o alto-falante.)';
      if (f === 2000) return 'O seu velho conhecido 1, 0, −1, 0. Na saída ele tem 0,70 do tamanho e está uma amostra atrás, o que aqui dá 90°.';
      if (f === 4000) return 'As amostras ficam alternando: 1, −1, 1, −1. As vizinhas são sempre o contrário da do meio, então a regra do estalo dá 0,70 − 0,15 − 0,15 = 0,40. Ganho de 40%, fase de 180°.';
      const mood = G > 0.9 ? 'Esse tom quase não sente a rota.' : G > 0.7 ? 'A rota tira um pedacinho dele.' : 'A rota tira um pedação dele.';
      return `${mood} Ele fica com ${pct(G)}, e o ponto da saída vem ${degText(phi)} atrás, o giro de uma amostra.`;
    }
    function pinText() {
      const p = state.pinned, now = response(seenH(), state.tone);
      const how = p.routeOn ? 'com a rota' : 'sem a rota';
      if (!state.routeOn) return `Fixado: ${hz(p.f)} Hz ${how}, ganho de ${pct(p.G)}. Agora a rota está desligada, então todo tom passa com 100%, sem atraso.`;
      if (!p.routeOn) return `Fixado: ${hz(p.f)} Hz sem a rota, ganho de 100%. Agora, passando pela rota, o tom de ${hz(state.tone)} Hz fica com ${pct(now.G)} e vem ${degText(now.phi)} atrás.`;
      if (p.f === state.tone) return `Fixado: ${hz(p.f)} Hz, ganho de ${pct(p.G)}, fase de ${degText(p.phi)}. Mude o tom para comparar.`;
      const hi = state.tone > p.f;
      return `Fixado: ${hz(p.f)} Hz, ganho de ${pct(p.G)}, fase de ${degText(p.phi)}. Agora, ${hz(state.tone)} Hz: ganho de ${pct(now.G)}, fase de ${degText(now.phi)}. O tom mais ${hi ? 'agudo' : 'grave'} fica com ${hi ? 'menos' : 'mais'} e vem ${hi ? 'mais' : 'menos'} graus atrás, mas os dois tons chegam exatamente uma amostra atrasados.`;
    }

    const together = i => response(routeH(), BANDS[i]).G * state.knobs[i] * state.volume;
    function checkMessage() {
      const t = BANDS.map((_, i) => together(i)), r = t.map(v => Math.round(v * 100));
      const bad = BANDS.map((b, i) => i).filter(i => r[i] < 95 || r[i] > 105);
      if (!bad.length) return null;
      const volOff = Math.abs(state.volume - 1) > 0.05, ratio = t[0] / t[t.length - 1], allSame = state.knobs.every(k => Math.abs(k - state.knobs[0]) < 1e-9);
      if (volOff) {
        const v = state.volume, set = `×${K.local(v.toFixed(1))}`, moves = v > 1 ? 'aumenta' : 'diminui';
        const alone = t.map(x => Math.round(x / v * 100));
        const off = alone.findIndex(x => x < 95 || x > 105);
        const start = `Comece pelo botão de volume: em ${set} ele ${moves} todas as faixas pelo mesmo número. Agora a faixa de 500 Hz marca ${r[0]}%, e a de 3.400 Hz, ${r[6]}%.`;
        if (off < 0) return `${start} Os seus reforços já estão no alvo. Volte o volume para ×1,0.`;
        if (allSame) return `${start} Ele muda o volume, mas não a receita: a faixa de 3.400 Hz continua com só ${pct(1 / ratio)} da força da de 500 Hz. Volte o volume para ×1,0 e use os botões das faixas.`;
        return `${start} Os reforços também precisam de ajuste: sem o botão de volume, a faixa de ${hz(BANDS[off])} Hz estaria em ${alone[off]}%. Volte o volume para ×1,0 e confira de novo.`;
      }
      if (allSame && Math.abs(state.knobs[0] - 1) > 0.005) return `Um reforço igual em todas as faixas é só outro botão de volume: a faixa de 500 Hz fica em ${r[0]}%, e a de 3.400 Hz, em ${r[6]}%. Cada faixa perdeu um tanto diferente, então cada uma precisa do seu próprio reforço.`;
      const lines = bad.slice(0, 3).map(i => {
        const g = response(routeH(), BANDS[i]).G, k = state.knobs[i], east = 1 / response(EAST, BANDS[i]).G, name = `A faixa de ${hz(BANDS[i])} Hz fica em ${r[i]}%`;
        if (Math.abs(k - g) < 0.015 && g < 0.98) return `${name}: × ${K.local(k.toFixed(2))} é o que essa faixa deixa passar, então a perda da rota foi aplicada duas vezes. O reforço tem que desfazer a perda, e não repetir.`;
        if (Math.abs(k - (2 - g)) < 0.02 && Math.abs(g - 1) > 0.02) return `${name}: × ${K.local(k.toFixed(2))} soma de volta os ${Math.round((1 - g) * 100)} pontos que a rota tirou, mas o reforço multiplica o que sobrou, então ainda falta. Em vez de somar, divida.`;
        if (Math.abs(k - Math.round(east * 100) / 100) < 0.006 && Math.abs(east - 1 / g) > 0.03) return `${name}: × ${K.local(k.toFixed(2))} é o reforço da rota leste para essa faixa, mas esta rota deixa passar ${pct(g)} aqui, e não ${pct(1 / east)}. Use o que você mediu nesta rota.`;
        return `${name}, ${r[i] < 95 ? 'que é pouco: aumente o botão dela' : 'que é demais: diminua o botão dela'}.`;
      });
      const more = bad.length > 3 ? ` Há mais ${bad.length - 3} ${bad.length > 4 ? 'faixas' : 'faixa'} fora do intervalo de 95% a 105%.` : '';
      return `${lines.join(' ')}${more}`;
    }

    function render8k() {
      if (explore) {
        if (state.source === 'tone') { const x = Float32Array.from({ length: FS }, (_, n) => 0.5 * sampleAt(state.tone, n)); return state.routeOn ? convLoop(x, EAST) : x; }
        const x = new Float32Array(VOICE.length + FS / 2); x.set(VOICE);
        return state.routeOn ? conv(x, EAST) : x;
      }
      const x = new Float32Array(VOICE.length + FS / 2); x.set(VOICE);
      let y = conv(x, routeH());
      if (state.boostOn) y = conv(y, boostFilter(state.knobs));
      return y.map(v => Math.max(-1, Math.min(1, v * state.volume)));
    }
    function fixPeak() {
      const x = new Float32Array(VOICE.length); x.set(VOICE);
      let y = conv(x, routeH());
      if (state.boostOn) y = conv(y, boostFilter(state.knobs));
      return y.reduce((m, v) => Math.max(m, Math.abs(v)), 0) * state.volume;
    }
    const audio = K.player({ rate: FS, gain: 0.3, onChange: on => { $('play').textContent = on ? 'Parar' : (explore ? 'Tocar' : 'Tocar quem liga'); $('now').textContent = nowText(); } });
    function nowText() {
      if (!audio.playing) return explore ? 'Nada tocando. Aperte Tocar para ouvir o tom ou uma voz, passando pela rota ou direto.' : 'Nada tocando. Aperte Tocar quem liga para ouvir esta rota.';
      if (explore) {
        const what = state.source === 'tone' ? `o tom de ${hz(state.tone)} Hz` : 'a voz de quem liga';
        const edge = state.source === 'tone' && state.tone === 4000 ? ' Um tom bem em 4.000 Hz pode soar fraco ou sumir no seu alto-falante, porque fica no limite da linha, uma história para mais tarde.' : state.source === 'tone' && state.tone === 0 ? ' 0 Hz é uma constante, então o que se ouve é silêncio.' : '';
        return `Tocando ${what} ${state.routeOn ? (state.source === 'tone' ? `pela rota leste (ela deixa passar ${pct(response(EAST, state.tone).G)} desse tom)` : 'pela rota leste') : 'direto, sem a rota'}.${state.source === 'voice' ? ` As rodas continuam mostrando o tom de ${hz(state.tone)} Hz, e o controle deslizante não muda a voz.${state.routeOn ? ' Desligue a rota para ouvir a diferença.' : ''}` : ''}${edge}`;
      }
      const peak = fixPeak(), clip = peak > 1;
      return `Tocando quem liga pela ${CASES[state.caseIx].name}, reforço ${state.boostOn ? 'ligado' : 'desligado'}, volume ×${K.local(state.volume.toFixed(1))}.${clip ? ` As amostras maiores pedem ${fmt(peak)} e são cortadas em 1, então o zumbido de corte da lição 1 voltou.` : ''}`;
    }

    function buildBands() {
      const box = $('bands'); box.replaceChildren();
      const tip = document.createElement('p'); tip.className = 'note'; tip.textContent = 'As setas do teclado mexem o botão de 0,05 em 0,05, e Page Up e Page Down, de 0,25 em 0,25. Com Shift e uma seta, o passo é de 0,01.';
      box.append(tip);
      BANDS.forEach((b, i) => {
        const row = document.createElement('div'); row.className = 'band-row';
        const name = document.createElement('span'); name.className = 'b-name'; name.textContent = `${hz(b)} Hz`;
        const send = document.createElement('button'); send.type = 'button'; send.textContent = 'Mandar tom de teste'; send.setAttribute('aria-label', `Mandar o tom de teste de ${hz(b)} Hz`);
        const info = document.createElement('span'); info.className = 'b-info';
        const keeps = document.createElement('span'); keeps.className = 'b-keeps';
        const tog = document.createElement('span'); tog.className = 'b-together';
        info.append(keeps, document.createTextNode(' · '), tog);
        const knob = document.createElement('div'); knob.className = 'b-knob';
        const id = `${uid}knob-${b}`;
        const lab = document.createElement('label'); lab.htmlFor = id; lab.textContent = 'Reforço ';
        const out = document.createElement('output'); lab.append(out);
        const input = document.createElement('input'); input.type = 'range'; input.setAttribute('aria-label', `Reforço da faixa de ${hz(b)} Hz`); input.min = '0.5'; input.max = '3'; input.step = '0.01'; input.id = id;
        knob.append(lab, input);
        row.append(name, send, info, knob);
        box.append(row);
        send.addEventListener('click', () => {
          const h2 = routeH(), x = Array.from({ length: 120 }, (_, n) => 0.5 * sampleAt(b, n)), y = conv(Float32Array.from(x), h2).slice(40);
          state.measured[i] = Math.sqrt(2 * y.reduce((s, v) => s + v * v, 0) / y.length) / 0.5;
          state.lastTone = b; state.n = 0; render();
          (input.disabled ? send : input).focus();
        });
        input.addEventListener('keydown', e => {
          const big = { ArrowRight: 0.05, ArrowUp: 0.05, ArrowLeft: -0.05, ArrowDown: -0.05, PageUp: 0.25, PageDown: -0.25 }[e.key];
          if (!big || (e.shiftKey && e.key.startsWith('Arrow'))) return;
          e.preventDefault();
          input.value = String(Math.min(3, Math.max(0.5, Math.round((Number(input.value) + big) * 100) / 100)));
          input.dispatchEvent(new Event('input'));
        });
        input.addEventListener('input', () => { state.knobs[i] = Math.round(Number(input.value) * 100) / 100; state.checked = null; state.solved = false; render(); });
        row.ui = { send, keeps, tog, out, input };
      });
    }

    function render() {
      const f = toneNow();
      if (explore) {
        const { G, phi } = response(seenH(), state.tone);
        $('tone').value = state.tone; $('tone-out').textContent = `${hz(state.tone)} Hz`;
        $('tone').disabled = !state.revealed; $('pin').disabled = !state.revealed;
        exploreCode({ f: state.tone, t: codeDeg(turnOf(state.tone)), g: G.toFixed(3), p: codeDeg(phi), rule: state.routeOn ? 'out[n] = (0.15 * x[n]\n          + 0.70 * x[n - 1]\n          + 0.15 * x[n - 2])' : 'out[n] = x[n]' });
        $('result').textContent = `${hz(state.tone)} Hz · gira ${degText(turnOf(state.tone))} por amostra · ${state.routeOn ? '' : 'rota desligada · '}ganho ${fmt(G, 3)} (${pct(G)}) · fase ${degText(phi)}`;
        $('tone').setAttribute('aria-valuetext', `${hz(state.tone)} Hz`);
        $('why').textContent = state.revealed ? exploreWhy(state.tone) : 'Responda à pergunta aí em cima para liberar o controle do tom.';
        $('compare').hidden = !state.pinned; if (state.pinned) $('compare').textContent = pinText();
        $('key-pin').hidden = !state.pinned;
        host.querySelectorAll('[data-source]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.source === state.source)));
        $('route').setAttribute('aria-pressed', String(state.routeOn));
        $('stage').setAttribute('aria-label', `Duas rodas para o tom de ${hz(state.tone)} Hz. O ponto da saída tem ${pct(G)} do tamanho do ponto da entrada e vem ${degText(phi)} atrás. Embaixo, as últimas 16 amostras de entrada e de saída.`);
      } else {
        const c = CASES[state.caseIx];
        $('task-text').textContent = c.text;
        const k = state.knobs.map(v => v.toFixed(2));
        fixCode({ k0: k[0], k1: k[1], k2: k[2], k3: k[3], k4: k[4], k5: k[5], k6: k[6], v: state.volume.toFixed(1) });
        const rows = [...$('bands').querySelectorAll('.band-row')];
        rows.forEach((row, i) => {
          const u = row.ui, m = state.measured[i];
          u.keeps.textContent = m === null ? 'passa ?' : `passa ${pct(m)}`;
          u.input.disabled = !state.unlocked || m === null;
          u.input.value = state.knobs[i]; u.out.textContent = `×${K.local(state.knobs[i].toFixed(2))}`; u.input.setAttribute('aria-valuetext', `vezes ${K.local(state.knobs[i].toFixed(2))}`);
          if (state.checked) { const r = Math.round(state.checked[i] * 100); u.tog.textContent = `juntos ${r}%`; u.tog.classList.toggle('k-bad', r < 95 || r > 105); }
          else { u.tog.textContent = 'juntos ?'; u.tog.classList.remove('k-bad'); }
        });
        $('volume').disabled = !state.unlocked; $('volume').value = state.volume; $('volume-out').textContent = `×${K.local(state.volume.toFixed(1))}`; $('volume').setAttribute('aria-valuetext', `vezes ${K.local(state.volume.toFixed(1))}`);
        const done = state.measured.filter(m => m !== null).length;
        $('result').textContent = `${c.name} · ${done} de 7 faixas medidas${state.checked ? ` · ${state.checked.filter(t => { const r = Math.round(t * 100); return r >= 95 && r <= 105; }).length} de 7 no alvo` : ''}`;
        $('boost').setAttribute('aria-pressed', String(state.boostOn)); $('boost').textContent = state.boostOn ? 'Reforço ligado' : 'Reforço desligado';
        $('another').hidden = !state.solved;
        if (!state.unlocked) $('why').textContent = 'Responda à pergunta aí em cima para liberar os botões. Os tons de teste você já pode mandar.';
        else if (!state.checked) $('why').textContent = done < 7 ? 'Mande um tom de teste para cada faixa, e a leitura diz quanto do tom a rota deixa passar. O botão de cada faixa libera depois que você mede.' : 'As sete faixas estão medidas. Ajuste cada botão para que rota e reforço juntos mantenham a faixa com a força original, e depois aperte Conferir a linha.';
        $('stage').setAttribute('aria-label', `A ${c.name}: ${done} de 7 faixas medidas${f !== null ? `, último tom de teste ${hz(f)} Hz` : ''}.`);
      }
      st.redraw();
      if (audio.playing) audio.refresh();
      $('now').textContent = nowText();
    }

    function runCheck() {
      if (state.measured.some(m => m === null)) {
        const left = BANDS.filter((_, i) => state.measured[i] === null).map(b => `${hz(b)} Hz`);
        $('why').textContent = `Meça primeiro: falta mandar o tom de teste de ${joinList(left)}. ${left.length > 1 ? 'Sem eles, você não sabe quanto essas faixas perderam.' : 'Sem ele, você não sabe quanto essa faixa perdeu.'}`;
        return;
      }
      state.checked = BANDS.map((_, i) => together(i));
      const msg = checkMessage();
      if (msg) { state.solved = false; render(); $('why').textContent = msg; return; }
      const first = !state.solved; state.solved = true;
      render();
      const worst = state.checked.reduce((b, t, i) => (Math.abs(t - 1) > Math.abs(state.checked[b] - 1) ? i : b), 0);
      const wr = Math.round(state.checked[worst] * 100);
      $('why').textContent = `Consertado. Todas as faixas ficam entre 95% e 105% (${wr === 100 ? 'todas em 100%' : `a mais distante é a de ${hz(BANDS[worst])} Hz, em ${wr}%`}). Aperte Tocar quem liga: a voz não soa mais como se viesse de trás de uma parede, e está mais ou menos no volume em que foi falada. Ela chega cerca de quatro milésimos de segundo atrasada, uma amostra por causa da rota e mais 32, que são o atraso da própria caixa de reforço.${state.caseIx === 0 ? '' : ' O método é o mesmo, em outra rota.'}`;
      if (first) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      $('another').focus();
    }

    function buildAsk() {
      if (explore) {
        K.ask($('ask'), {
          question: 'O suavizador da lição 1 transforma 1, −1, 1, −1 em nada, e esta rota é um tipo de suavizador. Em 4.000 Hz, quanto ela deixa passar?',
          options: [['none', 'Nada'], ['tenth', 'Cerca de um décimo'], ['four', 'Cerca de quatro décimos']], right: 'four',
          hints: { none: 'O suavizador dá o mesmo peso às duas amostras, então a alternância se cancela por completo. Os pesos daqui são iguais?', tenth: 'Passe 1, −1, 1, −1 pela regra do estalo. A amostra do meio vale 0,70, e cada vizinha, 0,15.' },
          explain: '40%. As duas vizinhas são o contrário da amostra do meio, então brigam com ela e perdem: 0,70 − 0,15 − 0,15 = 0,40. Agora mexa no controle do tom.',
          solved: state.revealed ? 'right' : null, onSolved: () => { state.revealed = true; render(); document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' })); }, focusAfter: () => $('tone'),
        });
        return;
      }
      K.ask($('ask'), {
        question: 'Primeiro um palpite: suponha que você ponha o botão de todas as faixas no mesmo × 1,30. Onde vão parar a faixa de 500 Hz e a de 3.400 Hz, com rota e reforço juntos?',
        options: [['both', 'As duas perto de 100%'], ['split', '500 Hz acima de 105%, 3.400 Hz abaixo de 95%'], ['over', 'As duas acima de 105%']], right: 'split',
        hints: { both: 'Os tons graves passam quase sem perder nada. O que × 1,30 faz com uma faixa que a rota mal tocou?', over: 'Uma rota abafada tira mais dos agudos. Será que × 1,30 basta para recuperar uma faixa que perdeu muito?' },
        explain: 'Um número só para todas as faixas faz a vogal passar da força original antes de a consoante voltar, porque cada faixa perdeu um tanto diferente. Agora meça, ajuste e confira.',
        solved: state.unlocked ? 'right' : null, onSolved: () => { state.unlocked = true; render(); }, focusAfter: () => $('bands').querySelector('button'),
      });
    }

    if (!explore) {
      ['tone-control', 'source', 'route', 'next', 'prev', 'pin', 'key-explore'].forEach(k => { $(k).hidden = true; });
      ['task', 'bands', 'volume-control', 'check', 'boost', 'key-fix'].forEach(k => { $(k).hidden = false; });
      $('play').textContent = 'Tocar quem liga';
      buildBands();
    }
    buildAsk();
    const exploreCode = explore ? K.code($('code'), 'turn = 360 * {f} / 8000   # {t}\n{rule}\n# ganho {g}, fase {p}') : null;
    const fixCode = explore ? null : K.code($('code'), 'boost = [{k0},   #  500 Hz\n         {k1},   # 1000 Hz\n         {k2},   # 1500 Hz\n         {k3},   # 2000 Hz\n         {k4},   # 2500 Hz\n         {k5},   # 3000 Hz\n         {k6}]   # 3400 Hz\nvolume = {v}\ny = boost_box(route(x), boost)\nout = [volume * s for s in y]');

    $('tone').addEventListener('input', () => { state.tone = Number($('tone').value); render(); });
    host.querySelectorAll('[data-source]').forEach(b => b.addEventListener('click', () => { state.source = b.dataset.source; render(); }));
    $('route').addEventListener('click', () => { state.routeOn = !state.routeOn; render(); });
        $('next').addEventListener('click', () => { state.n += 1; st.redraw(); });
    $('prev').addEventListener('click', () => { state.n -= 1; st.redraw(); });
    $('pin').addEventListener('click', () => { const r = response(seenH(), state.tone); state.pinned = { f: state.tone, routeOn: state.routeOn, ...r }; render(); });
    $('play').addEventListener('click', () => (audio.playing ? audio.stop() : audio.play(render8k)));
    $('boost').addEventListener('click', () => { state.boostOn = !state.boostOn; render(); });
    $('volume').addEventListener('input', () => { state.volume = Math.round(Number($('volume').value) * 10) / 10; state.checked = null; state.solved = false; render(); });
    $('check').addEventListener('click', runCheck);
    $('another').addEventListener('click', () => {
      audio.stop();
      Object.assign(state, fresh(), { caseIx: (state.caseIx + 1) % CASES.length });
      render(); $('bands').querySelector('button').focus();
    });
    $('reset').addEventListener('click', () => {
      audio.stop();
      if (explore) Object.assign(state, { tone: 2000, source: 'tone', routeOn: true, pinned: null, n: 3 });
      else Object.assign(state, fresh(), { caseIx: state.caseIx });
      render(); $('reset').focus();
    });
    render();
    return { stop: () => audio.stop() };
  }

  (() => {
    const root = document.getElementById('crank-lab');
    if (!root) return;
    const $ = k => root.querySelector(`[data-k="${k}"]`);
    const code = K.code($('code'), 'turn = 360 * {f} / 8000   # {t}\nangle = turn * {n}          # {a}\nx[{n}] = cos(angle)         # {v}');
    const state = { f: 1000, n: 0, crank: 0 };
    let geo = null, drag = null;
    const deg2 = d => `${Number(d.toFixed(2))}°`;
    const st = stage($('stage'), s => {
      const { pen, c, w, h } = s, phone = w < 560, t = turnOf(state.f);
      const R = phone ? 74 : 86, cx = phone ? w / 2 : R + 34, cy = R + 24;
      geo = { cx, cy, R };
      pen.line([[cx - R - 12, cy], [cx + R + 12, cy]], c.soft, 1);
      pen.ring(cx, cy, R, c.ink, 1.5);
      for (let m = 0; m < state.n; m++) pen.dot(...P(cx, cy, R, t * m), 3, c.soft);
      const [dx, dy] = P(cx, cy, R, t * state.n);
      pen.line([[cx, cy], [dx, dy]], c.soft, 1, [3, 3]);
      pen.line([[dx, dy], [dx, cy]], c.accent, 1.2, [2, 3]);
      pen.line([[cx, cy], [dx, cy]], c.accent, 3);
      pen.dot(dx, dy, 9, c.accent);
      pen.dot(dx, cy, 3.5, c.accent);
      pen.text('−1', cx - R - 14, cy - 5, { align: 'right', color: c.soft, size: 11 });
      pen.text('+1', cx + R + 14, cy - 5, { align: 'left', color: c.soft, size: 11 });
      const A = phone ? { x: 30, y: 2 * R + 100, w: w - 40 } : { x: 2 * R + 108, y: cy, w: w - 2 * R - 118 };
      const amp = phone ? 46 : 70, X = m => A.x + (m + 0.5) * A.w / 33;
      pen.line([[A.x, A.y], [A.x + A.w, A.y]], c.soft, 1);
      pen.text('1', A.x - 6, A.y - amp + 4, { align: 'right', color: c.soft, size: 10 });
      pen.text('−1', A.x - 6, A.y + amp + 4, { align: 'right', color: c.soft, size: 10 });
      pen.text('amostras até agora', A.x, A.y - amp - 12, { align: 'left', color: c.ink, size: 12, font: 'body', weight: 600 });
      for (let m = 0; m <= state.n; m++) {
        const y = A.y - amp * cosd(t * m), now = m === state.n;
        pen.line([[X(m), A.y], [X(m), y]], now ? c.accent : c.ink, now ? 2 : 1.5);
        pen.dot(X(m), y, now ? 4 : 2.6, now ? c.accent : c.ink);
      }
      [0, 8, 16, 24, 32].forEach(m => pen.text(String(m), X(m), A.y + amp + 18, { color: c.soft, size: 10 }));
    });
    function why() {
      const { f, n } = state, t = turnOf(f), v = fmt(cosd(t * n));
      if (f === 0) return n ? 'Você gira a manivela e o ponto não vai a lugar nenhum. Em 0 Hz ele anda 0° por amostra, então toda amostra vale 1.' : 'Em 0 Hz o ponto anda 0° por amostra. Gire a manivela e veja o que acontece.';
      if (n === 0) return 'O ponto está esperando à direita, então x[0] = 1. Aperte Próxima amostra, ou arraste o ponto pela roda com o dedo.';
      const turns = n * f / 8000;
      if (f === 4000) return `Meia volta de cada vez, direto para o outro lado da roda: x[${n}] = ${v}. As amostras só trocam mais por menos.`;
      if (Number.isInteger(turns)) return `De volta para casa! Foram ${n} amostras e ${turns} ${turns === 1 ? 'volta completa' : 'voltas completas'}. Daqui em diante a lista se repete.${f === 1000 ? ' Agora experimente 3.000 Hz: quantas amostras até voltar para casa, e quantas voltas?' : f === 3000 ? ' O de 1.000 Hz também leva 8 amostras, mas dá uma volta só.' : ''}`;
      return `${n} × ${K.local(deg2(t))} = ${K.local(deg2(n * t))}, e a posição esquerda-direita do ponto ali é ${v}. Essa é a amostra.`;
    }
    function render() {
      const { f, n } = state, t = turnOf(f);
      $('tone').value = f; $('n').value = n;
      $('tone-out').textContent = `${hz(f)} Hz`; $('n-out').textContent = String(n);
      $('tone').setAttribute('aria-valuetext', `${hz(f)} Hz`);
      $('next').disabled = n >= 32; $('back').disabled = n <= 0;
      code({ f, t: deg2(t), n, a: deg2(n * t), v: cosd(n * t).toFixed(2).replace('-', '−').replace('−0.00', '0.00') });
      $('why').textContent = why();
      $('stage').setAttribute('aria-label', `Uma roda com o ponto do tom de ${hz(f)} Hz na amostra ${n}, valendo ${fmt(cosd(n * t))}, e as amostras até aqui.`);
      st.redraw();
    }
    const go = n => { state.n = Math.max(0, Math.min(32, n)); state.crank = state.n * turnOf(state.f); render(); };
    $('tone').addEventListener('input', () => { state.f = Number($('tone').value); go(0); });
    $('n').addEventListener('input', () => go(Number($('n').value)));
    $('next').addEventListener('click', () => go(state.n + 1));
    $('back').addEventListener('click', () => go(state.n - 1));
    const canvas = $('stage');
    const angle = e => { const r = canvas.getBoundingClientRect(); return Math.atan2(geo.cy - (e.clientY - r.top), e.clientX - r.left - geo.cx) * 180 / Math.PI; };
    canvas.addEventListener('touchstart', e => {
      const r = canvas.getBoundingClientRect(), t = e.touches[0];
      if (Math.hypot(t.clientX - r.left - geo.cx, t.clientY - r.top - geo.cy) <= geo.R + 28) e.preventDefault();
    }, { passive: false });
    canvas.addEventListener('pointerdown', e => {
      const r = canvas.getBoundingClientRect();
      if (Math.hypot(e.clientX - r.left - geo.cx, e.clientY - r.top - geo.cy) > geo.R + 28) return;
      drag = angle(e); canvas.setPointerCapture(e.pointerId); e.preventDefault();
    });
    canvas.addEventListener('pointermove', e => {
      if (drag === null) return;
      const now = angle(e), turn = turnOf(state.f);
      let d = now - drag; if (d > 180) d -= 360; if (d < -180) d += 360;
      drag = now;
      if (!turn) return;
      state.crank = Math.max(0, Math.min(32 * turn, state.crank + d));
      const n = Math.floor(state.crank / turn + 0.5);
      if (n !== state.n) { state.n = n; render(); }
    });
    ['pointerup', 'pointercancel'].forEach(type => canvas.addEventListener(type, () => { drag = null; }));
    render();
  })();

  const act1 = mount(document.getElementById('lab'), 'explore');
  document.getElementById('start-act2').addEventListener('click', () => {
    act1.stop();
    const m = document.getElementById('act2-mount'), host = document.createElement('div');
    host.className = 'lab'; host.id = 'lab2';
    m.replaceChildren(host);
    mount(host, 'fix');
    host.querySelector('.k-ask button').focus();
  });
})();
