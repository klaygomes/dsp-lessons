(() => {
  const K = window.Kit, FS = 8000;
  const { MINUS } = K;
  const num = (v, d = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const hz = f => num(Math.round(f));
  const codeR = r => { const s = r.toFixed(3); return s.endsWith('0') ? s.slice(0, -1) : s; };
  const fmtR = r => K.local(codeR(r));
  const pct = g => `${Math.round(g * 100)}%`;
  const pctVs = g => (g < 0.9 && g >= 0.895 ? `${num(Math.floor(g * 1000) / 10, 1)}%` : pct(g));
  const msVs = (ms, limit) => (ms > limit && ms < limit + 0.05 ? num(ms, 3) : msText(ms));
  const decayN = r => Math.log(0.01) / Math.log(r);
  const decayMs = r => decayN(r) / 8;
  const samplesText = n => (n < 100 ? num(n, 1) : num(Math.round(n)));
  const msText = ms => num(ms, 1);
  const gainAt = (r, f) => {
    const w = 2 * Math.PI * f / FS, r2 = r * r;
    return ((1 + r2) / 2) * Math.abs(2 * Math.cos(w)) / Math.hypot(1 + r2 * Math.cos(2 * w), r2 * Math.sin(2 * w));
  };
  const edge = (r, level, side) => {
    let lo = side < 0 ? 0 : 2000, hi = side < 0 ? 2000 : 4000;
    for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if ((side < 0) === (gainAt(r, m) > level)) lo = m; else hi = m; }
    return (lo + hi) / 2;
  };
  const bandwidth = r => edge(r, Math.SQRT1_2, 1) - edge(r, Math.SQRT1_2, -1);
  const radiusFor = f => { let lo = 0.3, hi = 0.999; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (gainAt(m, f) >= 0.9) hi = m; else lo = m; } return hi; };
  function notch(x, r) {
    const b = (1 + r * r) / 2, a = r * r, y = new Float32Array(x.length);
    for (let n = 0; n < x.length; n++) y[n] = b * (x[n] + (n >= 2 ? x[n - 2] : 0)) - (n >= 2 ? a * y[n - 2] : 0);
    return y;
  }

  const VOICE = K.wav(window.LESSON_CALL);
  const VOICE_PEAK = VOICE.reduce((m, s) => Math.max(m, Math.abs(s)), 1e-6);
  const CALL_AT = Math.round(0.3 * FS), CALL_LEN = CALL_AT + VOICE.length + Math.round(0.4 * FS);
  function callInput() {
    const x = new Float32Array(CALL_LEN);
    x[0] = 0.8;
    for (let n = 0; n < CALL_LEN; n++) x[n] += 0.06 * Math.cos(Math.PI / 2 * n);
    VOICE.forEach((s, i) => { x[CALL_AT + i] += 0.5 * s / VOICE_PEAK; });
    return x;
  }

  let oneShot = null;
  function playOnce(data) {
    oneShot = oneShot || new AudioContext();
    const b = oneShot.createBuffer(1, data.length, FS); b.copyToChannel(data, 0);
    const src = oneShot.createBufferSource(), g = oneShot.createGain();
    g.gain.value = 0.3; src.buffer = b; src.connect(g); g.connect(oneShot.destination); src.start();
  }

  const CASES = [
    { limitMs: 4, tone: 1500, start: 0.9, text: 'A chefe do suporte aceitou: “Tá bom. Deixe 1.500 Hz com 90%, e o som que fica abaixo de 4 ms.” Agora atenda o pedido, com o apito ainda em 0%. Mexa no raio do polo até os três medidores passarem.' },
    { limitMs: 6, tone: 1600, start: 0.97, text: 'Uma segunda central tem linhas mais ruidosas, que escondem melhor o som que fica, então lá basta ele cair abaixo de 1% em até 6 ms. Quem liga por ela quer 1.600 Hz com 90% ou mais. Ache um raio que atenda os dois pedidos.' },
    { limitMs: 3, tone: 1400, start: 0.9, text: 'Uma terceira central tem linhas muito silenciosas, então o som que fica precisa cair abaixo de 1% em até 3 ms. Deixe 1.400 Hz com 90% ou mais. Ache um raio que atenda os dois pedidos.' },
    { limitMs: 8, tone: 1700, start: 0.97, text: 'Uma quarta central aceita que o som que fica leve até 8 ms para cair abaixo de 1% e quer 1.700 Hz com 90% ou mais. Ache um raio que atenda os dois pedidos.' },
    { limitMs: 10, tone: 1750, start: 0.98, text: 'Uma quinta central aceita que o som que fica leve até 10 ms para cair abaixo de 1% e quer 1.750 Hz com 90% ou mais. Ache um raio que atenda os dois pedidos.' },
  ];
  CASES.forEach(c => { c.lo = radiusFor(c.tone); c.hi = 0.01 ** (1 / (c.limitMs * 8)); });
  const PHASE_A = { limitMs: 4, tone: 1800, lo: radiusFor(1800), hi: 0.01 ** (1 / 32) };

  function meterRow(label, max, scaleRight) {
    const el = document.createElement('div'); el.className = 'k-meter';
    el.innerHTML = '<span></span><div class="bar" aria-hidden="true"><div class="fill"></div><i class="r7-limit"></i></div><output aria-live="off">?</output><div class="scale" aria-hidden="true"><span>0</span><span></span></div>';
    el.querySelector('span').textContent = label;
    el.querySelector('.scale span:last-child').textContent = scaleRight;
    el.dataset.max = max;
    return el;
  }
  function setMeter(el, value, { limit, ok, text }) {
    const max = Number(el.dataset.max);
    K.meter(el, value, { max, text });
    el.querySelector('.fill').classList.toggle('r7-ok', Boolean(ok));
    const lim = el.querySelector('.r7-limit');
    lim.hidden = limit === undefined;
    if (limit !== undefined) lim.style.left = `${Math.min(limit / max, 1) * 100}%`;
  }

  function mountLab(host, mode) {
    host.replaceChildren(document.getElementById('ring-lab').content.cloneNode(true));
    const uid = `${host.id}-`;
    const $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore';
    const state = { r: 0.9, progress: Infinity, filter: true, pinned: null, q1: false, q2: false, phase: 'a', caseIx: 0, seenRing: false, seenTone: false, solved: false, unlocked: false };

    const radius = $('radius');
    const code = K.code($('code'), 'r = {r}\nout[n] = {g} * (x[n] + x[n - 2])\n         - {k} * out[n - 2]');
    if (!explore) { radius.step = '0.005'; $('fine').hidden = false; }
    const spec = () => (state.phase === 'a' ? PHASE_A : CASES[state.caseIx]);

    const meters = {};
    if (explore) {
      meters.decay = meterRow('Tempo de decaimento', 60, '60 ms');
      $('meters').append(meters.decay);
    } else {
      meters.decay = meterRow('Decaimento', 10, '10 ms');
      meters.tone = meterRow('Ganho em 1.800 Hz', 1, '100%');
      meters.w = meterRow('Ganho em 2.000 Hz, o apito', 1, '100%');
      $('meters').append(meters.decay, meters.tone, meters.w);
    }

    const drawExplore = s => {
      const { pen, c, w, h } = s, stacked = w < 560;
      if (w < 120) return;
      const side = stacked ? Math.min(w - 20, 220) : Math.min(h - 30, 230);
      const cx = stacked ? w / 2 : 14 + side / 2, cy = stacked ? 12 + side / 2 : h / 2, R = Math.max(4, side / 2 - 18);
      pen.line([[cx - R - 10, cy], [cx + R + 10, cy]], c.soft, 1);
      pen.ring(cx, cy, R, c.soft, 1);
      const r = state.r, shown = Math.min(state.progress, decayN(r) * 1.5 + 4);
      const X = n => cx + R * r ** n * Math.cos(Math.PI / 2 * n), Y = n => cy - R * r ** n * Math.sin(Math.PI / 2 * n);
      const zero = (y) => { pen.ring(cx, y, 4.5, c.ink, 1.6); };
      zero(cy - R); zero(cy + R);
      [[cx, cy - R * r], [cx, cy + R * r]].forEach(([x, y]) => { pen.line([[x - 5, y - 5], [x + 5, y + 5]], c.ink, 2); pen.line([[x - 5, y + 5], [x + 5, y - 5]], c.ink, 2); });
      if (isFinite(state.progress)) {
        const last = Math.floor(shown), pts = [];
        for (let i = 0; i <= last * 8; i++) pts.push([X(i / 8), Y(i / 8)]);
        pen.line(pts, c.ink, 1.2, [], 0.6);
        pen.dot(X(last), Y(last), 4.5, c.ink);
      } else {
        const pts = []; for (let i = 0; i <= Math.min(decayN(r), 120) * 8; i++) pts.push([X(i / 8), Y(i / 8)]);
        pen.line(pts, c.ink, 1.2, [], 0.6);
      }
      pen.text(`raio do polo ${fmtR(r)}`, cx, stacked ? cy + R + 30 : h - 6, { color: c.soft, size: 11 });
      const A = stacked ? { x: 40, y: side + 62, w: w - 56, h: h - side - 98 } : { x: side + 60, y: 22, w: w - side - 76, h: h - 62 };
      const longest = Math.max(decayMs(r), state.pinned ? decayMs(state.pinned.r) : 0);
      const T = [5, 10, 20, 40, 60, 80, 120].find(t => t >= longest * 1.25) || 120, Xt = ms => A.x + ms / T * A.w, Yv = v => A.y + A.h / 2 - v * A.h / 2 * 0.95;
      pen.line([[A.x, Yv(0)], [A.x + A.w, Yv(0)]], c.soft, 1);
      pen.text('1', A.x - 6, Yv(1) + 4, { align: 'right', color: c.soft });
      pen.text(`${MINUS}1`, A.x - 6, Yv(-1) + 4, { align: 'right', color: c.soft });
      [0, T / 2, T].forEach(ms => pen.text(ms === T ? `${ms} ms` : String(ms), Xt(ms), A.y + A.h + 16, { color: c.soft, size: 10, align: ms === T ? 'right' : 'center' }));
      if (state.pinned) {
        const p = state.pinned, env = [];
        for (let ms = 0; ms <= T; ms += 0.25) env.push([Xt(ms), Yv(p.r ** (ms * 8))]);
        pen.line(env, c.input, 1.5, [5, 4]);
        pen.line(env.map(([x, y]) => [x, 2 * Yv(0) - y]), c.input, 1.5, [5, 4]);
      }
      const env = [];
      for (let ms = 0; ms <= T; ms += 0.25) env.push([Xt(ms), Yv(r ** (ms * 8))]);
      pen.line(env, c.soft, 1.2, [6, 5]); pen.line(env.map(([x, y]) => [x, 2 * Yv(0) - y]), c.soft, 1.2, [6, 5]);
      const nMax = Math.min(T * 8, Math.floor(shown));
      for (let n = 0; n <= nMax; n += 2) {
        const v = r ** n * Math.cos(Math.PI / 2 * n);
        pen.line([[Xt(n / 8), Yv(0)], [Xt(n / 8), Yv(v)]], c.ink, 1.2);
      }
      const d = decayMs(r);
      if (d <= T && shown >= decayN(r)) {
        pen.line([[Xt(d), A.y], [Xt(d), A.y + A.h]], c.accent, 2);
        pen.text(`1% em ${msText(d)} ms`, Xt(d) + (d > 40 ? -6 : 6), A.y + 10, { align: d > 40 ? 'right' : 'left', color: c.accentInk, size: 12 });
      } else if (d > T) pen.text(`1% em ${msText(d)} ms, fora do gráfico`, A.x + A.w, A.y + 10, { align: 'right', color: c.accentInk, size: 12 });
      pen.text('o som que fica, comparado com o começo', A.x, A.y - 8, { align: 'left', color: c.soft, size: 11 });
    };

    const drawFix = s => {
      const { pen, c, w, h } = s, stacked = w < 560, S = spec(), r = state.r;
      if (w < 120) return;
      const A = stacked ? { x: 44, y: 24, w: w - 60, h: 140 } : { x: 44, y: 24, w: (w - 100) / 2, h: h - 66 };
      const B = stacked ? { x: 44, y: 224, w: w - 60, h: 160 } : { x: A.x + A.w + 50, y: 24, w: (w - 100) / 2, h: h - 66 };
      const Fx = f => A.x + (f - 1000) / 2000 * A.w, Gy = g => A.y + A.h - g * A.h;
      pen.text('ganho, de 1.000 a 3.000 Hz', A.x, A.y - 10, { align: 'left', color: c.soft, size: 11 });
      pen.line([[A.x, Gy(0)], [A.x + A.w, Gy(0)]], c.soft, 1);
      pen.line([[A.x, Gy(0.9)], [A.x + A.w, Gy(0.9)]], c.soft, 1, [2, 3]);
      pen.text('90%', A.x - 6, Gy(0.9) + 4, { align: 'right', color: c.soft, size: 10 });
      pen.text('0%', A.x - 6, Gy(0) + 4, { align: 'right', color: c.soft, size: 10 });
      [1000, 2000, 3000].forEach(f => pen.text(f === 3000 ? '3.000 Hz' : hz(f), Fx(f), Gy(0) + 16, { color: c.soft, size: 10, align: f === 3000 ? 'right' : f === 1000 ? 'left' : 'center' }));
      const tf = S.tone;
      pen.line([[Fx(tf), A.y], [Fx(tf), Gy(0)]], c.soft, 1, [2, 3]);
      pen.text(`${hz(tf)} Hz`, Fx(tf) - 4, Gy(0) - 6, { align: 'right', color: c.soft, size: 10 });
      const pts = []; for (let f = 1000; f <= 3000; f += 4) pts.push([Fx(f), Gy(gainAt(r, f))]);
      pen.line(pts, c.ink, 2);
      const g = gainAt(r, tf);
      pen.dot(Fx(tf), Gy(g), 5, g >= 0.9 ? c.input : c.accent);
      const Tx = ms => B.x + ms / 30 * B.w, By = bw => B.y + B.h - bw / 900 * B.h;
      pen.text('largura (Hz) contra decaimento', B.x, B.y - 10, { align: 'left', color: c.soft, size: 11 });
      pen.line([[B.x, By(0)], [B.x + B.w, By(0)]], c.soft, 1);
      pen.line([[B.x, B.y], [B.x, By(0)]], c.soft, 1);
      [0, 10, 20, 30].forEach(ms => pen.text(ms === 30 ? '30 ms' : String(ms), Tx(ms), By(0) + 16, { color: c.soft, size: 10, align: ms === 30 ? 'right' : 'center' }));
      [0, 300, 600, 900].forEach(bw => pen.text(String(bw), B.x - 6, By(bw) + 4, { align: 'right', color: c.soft, size: 10 }));
      const cur = []; for (let rr = 0.7; rr <= 0.9805; rr += 0.0025) cur.push([Tx(decayMs(rr)), By(bandwidth(rr))]);
      pen.line(cur, c.ink, 1.5);
      const xl = Tx(S.limitMs), yl = By(bandwidth(S.lo));
      pen.line([[xl, B.y], [xl, By(0)]], c.soft, 1.5, [2, 3]);
      pen.line([[B.x, yl], [B.x + B.w, yl]], c.soft, 1.5, [2, 3]);
      pen.text(`${S.limitMs} ms`, xl + 4, B.y + 10, { align: 'left', color: c.soft, size: 10 });
      pen.text(`${hz(S.tone)} Hz com 90%`, B.x + B.w, yl - 6, { align: 'right', color: c.soft, size: 10 });
      if (decayMs(r) <= 30) pen.dot(Tx(decayMs(r)), By(bandwidth(r)), 6, c.input);
      if (decayMs(r) > 30) pen.text(`o seu notch: ${msText(decayMs(r))} ms, fora do gráfico →`, B.x + B.w, B.y + 26, { align: 'right', color: c.soft, size: 10 });
    };

    const stage = K.stage($('stage'), s => (explore ? drawExplore(s) : drawFix(s)), { height: w => (explore ? (w < 560 ? 470 : 270) : (w < 560 ? 420 : 250)) });
    const loop = K.loop(host, dt => {
      const per = Math.max(1, decayN(state.r) / 75);
      state.progress += per * Math.max(1, Math.round(dt * 30));
      if (state.progress >= decayN(state.r) * 1.5 + 4) { state.progress = Infinity; loop.stop(); }
      stage.redraw();
    });

    function exploreWhy() {
      const r = state.r, d = decayMs(r), swings = Math.round(d * 2);
      if (r < 0.8 - 1e-9) return `Some em ${msText(d)} ms, cerca de ${swings} oscilações. Quase nem dá para chamar de tim. O problema não aparece aqui: este notch é muito largo.`;
      if (r < 0.9 - 1e-9) return `O som cai a 1% em ${msText(d)} ms, cerca de ${swings} oscilações de 2.000 Hz. É mais rápido que o notch da sua linha, e você paga por isso em largura.`;
      if (Math.abs(r - 0.9) < 1e-9) return 'É isto que está rodando na sua linha: 43,7 amostras, 5,5 ms, cerca de 11 oscilações de 2.000 Hz. Esse é o seu tim, medido.';
      if (r < 0.98 - 1e-9) return `Mais perto do círculo: ${samplesText(decayN(r))} amostras, ${msText(d)} ms, cerca de ${swings} oscilações. O som está ficando comprido.`;
      if (Math.abs(r - 0.98) < 1e-9) return 'A melhoria de graça da lição 6: 228 amostras, 28,5 ms, cerca de 57 oscilações. É bem mais comprido que o seu tim, e isso depois de cada estalo.';
      if (r < 0.995 - 1e-9) return `Quase em cima do círculo: ${samplesText(decayN(r))} amostras, ${msText(d)} ms. A esta altura você já ouviria um sino.`;
      return `O fim do controle: ${samplesText(decayN(r))} amostras, ${msText(d)} ms. É muito tempo para ficar numa nota só. Em cima do círculo, com 1, o som não ia parar nunca.`;
    }
    function pinText() {
      const p = state.pinned, r = state.r;
      if (Math.abs(p.r - r) < 1e-9) return `Fixado em ${fmtR(p.r)}: ${msText(decayMs(p.r))} ms. Mexa no controle para comparar.`;
      const ratio = decayMs(r) / decayMs(p.r), gapGrow = (1 - r) / (1 - p.r);
      const gapWords = gapGrow > 1 ? `${num(gapGrow, 1)} vezes maior` : `${num(1 / gapGrow, 1)} vezes menor`;
      const ringWords = ratio >= 1 ? `dura ${num(ratio, 1)} vezes o que durava` : `fica ${num(1 / ratio, 1)} vezes mais curto`;
      return `Fixado em ${fmtR(p.r)}: ${msText(decayMs(p.r))} ms, distância até o círculo ${num(1 - p.r, 3)}. Agora em ${fmtR(r)}: ${msText(decayMs(r))} ms, distância ${num(1 - r, 3)}. A distância está ${gapWords} que a fixada, e o som ${ringWords}.`;
    }

    function fixMessage() {
      const S = spec(), r = state.r, d = decayMs(r), ringOk = d <= S.limitMs + 1e-9, g = gainAt(r, S.tone), toneOk = g >= 0.9;
      const tone = `${hz(S.tone)} Hz`;
      state.solved = false;
      if (state.phase === 'a') {
        if (ringOk) state.seenRing = true;
        if (toneOk) state.seenTone = true;
        const both = state.seenRing && state.seenTone;
        const justAsked = both && !state.compromise;
        if (justAsked) { state.compromise = true; askCompromise(); requestAnimationFrame(() => { $('ask').querySelector('.k-q')?.scrollIntoView({ block: 'nearest' }); $('ask').querySelector('button:not(:disabled)')?.focus(); }); }
        let msg;
        if (ringOk && !toneOk) msg = `O som cai abaixo de 1% em ${msVs(d, S.limitMs)} ms, dentro dos 4 ms do teste de audição, mas o tom de ${tone} fica com só ${pctVs(g)}. O notch está largo demais para a voz. Leve os polos para perto do círculo e fique de olho no tempo de decaimento.`;
        else if (toneOk && !ringOk) msg = `O tom de ${tone} fica com ${pctVs(g)}, mas o som que fica dura ${msVs(d, S.limitMs)} ms, mais que os 4 ms do teste de audição. Afaste os polos do círculo e fique de olho em ${tone}.`;
        else msg = `Aqui nenhum dos dois pedidos é atendido: o som que fica dura ${msVs(d, S.limitMs)} ms, mais que 4 ms, e o tom de ${tone} fica com só ${pctVs(g)}.`;
        if (justAsked) msg += ' Você já atendeu cada pedido separado, mas nunca os dois juntos. O laboratório tem uma pergunta nova para você, lá no alto.';
        else if (!state.seenRing) msg += ' Ache também um ajuste em que o tempo de decaimento passe.';
        else if (!state.seenTone) msg += ' Ache também um ajuste em que 1.800 Hz passe.';
        return msg;
      }
      if (!ringOk && !toneOk) return `O som que fica dura ${msVs(d, S.limitMs)} ms, e o tom de ${tone} fica com só ${pctVs(g)}.`;
      if (!ringOk) return `O tom de ${tone} fica com ${pctVs(g)} e o apito está em 0%, mas o som que fica dura ${msVs(d, S.limitMs)} ms, mais que o limite de ${S.limitMs} ms. Os polos estão perto demais do círculo, então puxe os dois para dentro.`;
      if (!toneOk) return `O som cai abaixo de 1% em ${msVs(d, S.limitMs)} ms, dentro dos ${S.limitMs} ms, mas o tom de ${tone} fica com só ${pctVs(g)}, porque o notch está largo demais e morde a voz. Leve os polos para perto do círculo.`;
      state.solved = true;
      if (state.caseIx === 0) return `Consertado com raio ${fmtR(r)}. O som cai abaixo de 1% em ${msVs(d, S.limitMs)} ms, o tom de 1.500 Hz fica com ${pctVs(g)}, e o apito continua em 0%. O tim ainda está lá, mas agora morre rápido demais para alguém ouvir uma nota. Os chamados param.`;
      return `Consertado com raio ${fmtR(r)}: o som cai abaixo de 1% em ${msVs(d, S.limitMs)} ms, dentro dos ${S.limitMs} ms, e o tom de ${tone} fica com ${pctVs(g)}. O apito continua em 0%.`;
    }

    function nowText() {
      if (!audio.playing && !state.filter) return 'Com o notch desligado, um estalo é só um estalo, por isso o botão Estalo está desativado. Ligue o notch para ouvir o tim, ou toque a ligação para ouvir o apito.';
      if (!audio.playing) return explore ? 'Nada tocando. Aperte Estalo para ouvir um tim, ou toque o começo de uma ligação.' : 'Nada tocando. Toque o começo de uma ligação para ouvir o tim com o seu raio.';
      const tink = decayMs(state.r) <= 4 + 1e-9 ? 'um som curto demais para soar como nota' : 'um tim em 2.000 Hz';
      return state.filter ? `Tocando o começo de uma ligação pelo notch com raio ${fmtR(state.r)}: o estalo do relé, ${tink} e depois a voz sem o apito.` : 'Tocando a ligação com o notch desligado: o estalo do relé e um apito constante de 2.000 Hz debaixo da voz, mas sem tim.';
    }

    function render() {
      const r = state.r;
      radius.value = r; $('radius-out').textContent = fmtR(r);
      code({ r: codeR(r), g: codeR((1 + r * r) / 2), k: String(Number((r * r).toFixed(6))) });
      $('filter').setAttribute('aria-pressed', String(state.filter)); $('filter').textContent = state.filter ? 'Notch ligado' : 'Notch desligado';
      $('click').disabled = !state.filter || (explore && !state.q1) || (!explore && !state.unlocked);
      if (explore) {
        radius.disabled = !state.q1; $('pin').disabled = !state.q1;
        const d = decayMs(r);
        setMeter(meters.decay, d, { text: `${msText(d)} ms${d > 60 ? ', demais' : ''}` });
        $('result').textContent = `raio ${fmtR(r)} · conserva ${fmtR(r)} por amostra · tempo de decaimento de ${samplesText(decayN(r))} amostras, ${msText(d)} ms`;
        $('why').textContent = state.q1 ? exploreWhy() : 'Faça a sua aposta lá em cima, e o controle é todo seu.';
        $('compare').hidden = !state.pinned; if (state.pinned) $('compare').textContent = pinText();
        $('key-pin').hidden = !state.pinned;
        $('stage').setAttribute('aria-label', `Par de polos com raio ${fmtR(r)} e o som que fica depois de um estalo: ele cai a 1% em ${msText(d)} ms.`);
      } else {
        const S = spec(), d = decayMs(r), gT = gainAt(r, S.tone);
        radius.disabled = !state.unlocked;
        host.querySelectorAll('[data-nudge]').forEach(b => { b.disabled = !state.unlocked; });
        $('task-text').textContent = state.phase === 'a'
          ? 'A chefe do suporte pede duas coisas: o som que fica abaixo de 1% em até 4 ms e o tom de 1.800 Hz com 90% ou mais. Tente atender os dois pedidos. Se não der, passe em cada um pelo menos uma vez e veja o que acontece.'
          : CASES[state.caseIx].text;
        setMeter(meters.decay, d, { limit: S.limitMs, ok: d <= S.limitMs + 1e-9, text: `${msVs(d, S.limitMs)} ms${d > 10 ? ', demais' : ''}` });
                meters.tone.querySelector('span').textContent = `Ganho em ${hz(S.tone)} Hz`;
        setMeter(meters.tone, gT, { limit: 0.9, ok: gT >= 0.9, text: pctVs(gT) });
        setMeter(meters.w, 0, { text: '0%, removido', ok: true });
        $('result').textContent = `raio ${fmtR(r)} · decaimento ${msVs(d, S.limitMs)} ms · largura de banda ${hz(bandwidth(r))} Hz · ${hz(S.tone)} Hz com ${pctVs(gT)}`;
        $('why').textContent = state.unlocked ? fixMessage() : 'Primeiro responda à pergunta de cima, e aí o controle abre.';
        $('another').hidden = !state.solved;
        if (state.solved && state.caseIx === 0) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
        $('stage').setAttribute('aria-label', `Notch com raio ${fmtR(r)}: de ${hz(S.tone)} Hz passam ${pct(gT)} e, na curva de largura de banda contra tempo de decaimento, o seu notch está em ${msText(d)} ms, com os limites do pedido pontilhados.`);
      }
      if (!loop.running) stage.redraw();
      if (audio.playing) audio.refresh();
      $('now').textContent = nowText();
    }

    const renderCall = () => { const x = callInput(); return state.filter ? notch(x, state.r) : x; };
    const audio = K.player({ rate: FS, gain: 0.3, onChange: on => { $('play').textContent = on ? 'Parar' : 'Tocar o começo de uma ligação'; $('now').textContent = nowText(); } });

    function buildAsks() {
      if (explore) {
        K.ask($('ask'), {
          question: 'Com raio 0,9, o tim dura 5,5 ms. E os tais polos tentadores em 0,98, por quanto tempo ficariam soando?',
          options: [['2', 'Cerca de 11 ms, o dobro'], ['5', 'Cerca de 28 ms, cinco vezes mais'], ['20', 'Cerca de 110 ms, vinte vezes mais']], right: '5',
          hints: {
            2: 'A cada amostra, 0,9 perde 10% do som e 0,98 perde 2%. Quantas vezes mais lenta é uma perda de 2%?',
            20: 'A cada amostra, 0,9 perde 10% e 0,98 perde 2%. É mais lento, mas não vinte vezes mais lento.',
          },
          explain: 'São 28,5 ms, 5,2 vezes o que dura com 0,9. Agora ponha o controle em 0,98, aperte Estalo e ouça o que você quase colocou na linha.',
          solved: state.q1 ? 'right' : null,
          onSolved: () => { state.q1 = true; render(); askSecond(); }, focusAfter: () => $('ask2').querySelector('button'),
        });
        if (state.q1) askSecond(true);
        return;
      }
      $('ask').replaceChildren();
      K.ask($('ask'), {
        question: 'Antes de encostar no controle: 1.800 Hz fica a 200 Hz do apito, e para ele ficar com 90% a largura de banda tem que ser de 195 Hz ou menos. Que tempo de decaimento a curva obriga você a aceitar?',
        options: [['2', 'Cerca de 2 ms, bem abaixo de 4 ms'], ['4', 'Cerca de 4 ms, bem no limite'], ['7', 'Cerca de 7,5 ms, quase o dobro do limite']], right: '7',
        hints: {
          2: 'Um notch estreito quer dizer um som comprido. A largura de banda × o tempo de decaimento fica perto de 1,46, então divida 1,46 por 195 Hz.',
          4: 'Um som de 4 ms pede uma largura de banda de 1,46 ÷ 0,004 s = 365 Hz. Os 195 Hz são mais estreitos, então o som é mais comprido.',
        },
        explain: '1,46 ÷ 195 Hz dá 0,0075 s, ou 7,5 ms, quase o dobro do limite do teste de audição. Mesmo assim, tente atender os dois pedidos.',
        onSolved: () => { state.unlocked = true; render(); }, focusAfter: () => radius,
      });
    }
    function askCompromise() {
      $('ask2').replaceChildren();
      K.ask($('ask'), {
        question: 'Nenhum raio que você testou atende os dois pedidos. O que você leva para a chefe do suporte?',
        options: [['tone', 'Manter os 4 ms e pedir um tom de voz mais grave com 90%'], ['ring', 'Manter 1.800 Hz com 90% e deixar o som durar cerca de 7,5 ms'], ['split', 'Pedir um pouco de cada, com 6 ms de som e 1.700 Hz com 90%']], right: 'tone',
        hints: {
          ring: 'Os chamados são sobre o tim. Um som de 7,5 ms é quase o dobro do limite do teste de audição, então quem liga continuaria ouvindo.',
          split: 'Pelo teste de audição, um som de mais de 4 ms ainda soa como nota, então com 6 ms o tim continua. E é do tim que os clientes reclamam.',
        },
        explain: 'Os clientes reclamaram do tim, então quem tem que ceder é o tom da voz. Agora decida quanto.',
        onSolved: () => askTone(), focusAfter: () => $('ask2').querySelector('button'),
      });
    }
    function askTone() {
      const need = f => msText(decayMs(radiusFor(f)));
      K.ask($('ask2'), {
        question: 'Com o som abaixo de 4 ms, o notch tem no mínimo 365 Hz de largura, mais ou menos. Que tom de voz você pode prometer com 90% ou mais?',
        options: [['1750', '1.750 Hz'], ['1700', '1.700 Hz'], ['1500', '1.500 Hz']], right: '1500',
        hints: {
          1750: `1.750 Hz fica a só 250 Hz do apito. Para esse tom ficar com 90%, o som tem que durar pelo menos ${need(1750)} ms, além do limite de 4 ms.`,
          1700: `1.700 Hz fica a 300 Hz do apito, menos que uma largura de banda de 365 Hz. Esse tom pede um som de pelo menos ${need(1700)} ms, ainda além dos 4 ms.`,
        },
        explain: '1.500 Hz fica a 500 Hz do apito, mais que uma largura de banda de 365 Hz, então esse pedido dá para atender com folga. É o que você leva para a chefe.',
        onSolved: () => {
          state.phase = 'b'; state.caseIx = 0; state.r = CASES[0].start;
          $('ask').replaceChildren(); $('ask2').replaceChildren();
          document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2a' }));
          render(); radius.focus();
        },
      });
    }
    function askSecond(silent = false) {
      K.ask($('ask2'), {
        question: 'Agora corte a distância pela metade, de 0,90 (distância 0,10) para 0,95 (distância 0,05). O que acontece com o tempo de decaimento?',
        options: [['half', 'Cai pela metade'], ['same', 'Fica igual'], ['double', 'Mais ou menos dobra'], ['four', 'Fica quatro vezes maior']], right: 'double',
        hints: {
          half: 'Mais perto do círculo, o ponto conserva mais do som a cada amostra. Isso deixa o som mais curto ou mais comprido?',
          same: 'O raio é quanto o som conserva por amostra. Se ele conserva mais, será que leva o mesmo tempo para cair a 1%?',
          four: 'Agora cada amostra perde cerca de 5% em vez de 10%. Quantas vezes mais lento é isso?',
        },
        explain: 'São 11,2 ms contra 5,5, mais ou menos o dobro. A cada amostra o som perde mais ou menos metade do que perdia antes (cerca de 5% em vez de 10%), então precisa de mais ou menos o dobro de amostras para chegar a 1%. Fixe um raio e compare você mesmo.',
        solved: state.q2 ? 'right' : null,
        onSolved: () => { state.q2 = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' })); render(); }, focusAfter: () => radius,
      });
      if (!silent && state.q2) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' }));
    }

    function startClick() {
      state.progress = 0;
      const n = Math.min(Math.round(decayN(state.r) * 2) + 800, FS);
      const x = new Float32Array(n); x[0] = 1;
      playOnce(state.filter ? notch(x, state.r) : x);
      if (K.reduced.matches || !explore) state.progress = Infinity; else loop.start();
      render();
    }

    if (!explore) {
      ['pin', 'jump', 'key-explore'].forEach(k => { $(k).hidden = true; });
      ['task', 'key-fix'].forEach(k => { $(k).hidden = false; });
    }
    buildAsks();

    radius.addEventListener('input', () => {
      state.r = Math.round(Number(radius.value) * 1000) / 1000;
      if (explore) { state.progress = Infinity; loop.stop(); }
      render();
    });
    $('click').addEventListener('click', startClick);
    host.querySelectorAll('[data-nudge]').forEach(b => b.addEventListener('click', () => {
      if (radius.disabled) return;
      state.r = Math.min(0.995, Math.max(0.7, Math.round((state.r + Number(b.dataset.nudge)) * 1000) / 1000)); render();
    }));
    $('play').addEventListener('click', () => (audio.playing ? audio.stop() : audio.play(renderCall)));
    $('filter').addEventListener('click', () => { state.filter = !state.filter; render(); });
    $('pin').addEventListener('click', () => { state.pinned = { r: state.r }; render(); });
    $('another').addEventListener('click', () => {
      audio.stop();
      state.caseIx = (state.caseIx % (CASES.length - 1)) + 1;
      $('ask').replaceChildren(); $('ask2').replaceChildren();
      state.r = CASES[state.caseIx].start; state.solved = false;
      render(); radius.focus();
    });
    $('reset').addEventListener('click', () => {
      audio.stop(); loop.stop();
      if (explore) Object.assign(state, { r: 0.9, progress: Infinity, pinned: null, filter: true });
      else Object.assign(state, { r: spec() === PHASE_A ? 0.9 : CASES[state.caseIx].start, filter: true });
      render(); $('reset').focus();
    });
    render();
    return { stop: () => { audio.stop(); loop.stop(); } };
  }

  (function arrows() {
    const host = document.getElementById('arrows-lab'), $ = k => host.querySelector(`[data-k="${k}"]`);
    const A = 1.1173, B = 0.2123;
    const state = { f: 1800, open: false };
    const ringArrow = f => {
      const w = 2 * Math.PI * f / FS, re = 1 + 0.81 * Math.cos(2 * w), im = -0.81 * Math.sin(2 * w), d = re * re + im * im;
      return [B * re / d, -B * im / d];
    };
    const code = K.code($('code'), 'import cmath, math\nf = {f}\nz = cmath.exp(2j*math.pi*f/8000)\nring = 0.2123 / (1 + 0.81 / z**2)\nprint(abs(1.1173 - ring))');
    const stage = K.stage($('stage'), s => {
      const { pen, c, w, h } = s;
      if (w < 120) return;
      const [x, y] = ringArrow(state.f), unit = Math.min((w - 60) / 1.3, (h - 40) / 1.25);
      const ox = (w - A * unit) / 2, oy = h * 0.62, P = (a, b) => [ox + a * unit, oy - b * unit];
      const head = (from, to, color, width) => {
        pen.line([from, to], color, width);
        const t = Math.atan2(to[1] - from[1], to[0] - from[0]), n = Math.min(10, Math.hypot(to[0] - from[0], to[1] - from[1]));
        [-0.45, 0.45].forEach(a => pen.line([to, [to[0] - n * Math.cos(t + a), to[1] - n * Math.sin(t + a)]], color, width));
      };
      pen.line([[10, oy], [w - 10, oy]], c.soft, 1, [2, 4]);
      head(P(0, 0), P(A, 0), c.soft, 2);
      pen.text('estalo 1,117', P(A, 0)[0], oy + 18, { align: 'right', color: c.soft, size: 12 });
      if (!state.open) {
        head(P(0, 0), P(x, y), c.input, 2.5);
      } else {
        head(P(0, 0), P(x, y), c.input, 2.5);
        if (Math.hypot(A - x, y) > 0.012) head(P(x, y), P(A, 0), c.accent, 3);
        else pen.dot(...P(A, 0), 6, c.accent);
      }
      pen.text('som que fica', P(x, y)[0], P(x, y)[1] - 10, { color: c.input, size: 12 });
      if (state.open && Math.hypot(A - x, y) > 0.15) pen.text('o que sobra', (P(x, y)[0] + P(A, 0)[0]) / 2 + 8, (P(x, y)[1] + oy) / 2 - 8, { align: 'left', color: c.accentInk, size: 12 });
    }, { height: w => (w < 560 ? 240 : 260) });
    function render() {
      const f = state.f, [x, y] = ringArrow(f), ring = Math.hypot(x, y), left = Math.hypot(A - x, y), bySize = A - ring;
      $('f').value = f; $('f').disabled = !state.open; $('f-out').textContent = `${hz(f)} Hz`;
      code({ f });
      $('result').textContent = state.open ? `seta do som que fica ${num(ring, 3)} · sobra ${num(left, 3)}, então passam ${pct(left)}` : `${hz(f)} Hz · seta do estalo 1,117 · seta do som que fica ${num(ring, 3)}`;
      let why = 'Primeiro o palpite, depois o controle é liberado.';
      if (state.open) {
        if (left < 0.0005) why = 'Mesmo comprimento, mesma direção. Uma menos a outra dá zero, e lá se vai o apito. (Se você rodar o código com esses números arredondados, sobram alguns centésimos de milésimo.)';
        else if (Math.abs(left - bySize) < 0.005) why = `Aqui as duas setas estão quase uma em cima da outra, então subtrair os tamanhos acaba dando certo: 1,117 − ${num(ring, 3)}. Experimente um tom mais perto do apito.`;
        else why = `Só pelos tamanhos, a conta daria 1,117 − ${num(ring, 3)} = ${num(Number(A.toFixed(3)) - Number(ring.toFixed(3)), 3)}. A sobra de verdade é ${num(left, 3)}, porque as duas setas apontam para lados diferentes.`;
      }
      $('why').textContent = why;
      $('stage').setAttribute('aria-label', `Em ${hz(f)} Hz, a seta do estalo mede 1,117 e a do som que fica, ${num(ring, 3)}${state.open ? `, e o que sobra da subtração é ${num(left, 3)}` : ''}.`);
      stage.redraw();
    }
    $('f').addEventListener('input', () => { state.f = Number($('f').value); render(); });
    K.ask($('ask'), {
      question: 'Em 1.800 Hz, a seta do som que fica mede 0,625, e a do estalo, 1,117. Quanto mede o que sobra?',
      options: [['size', 'Cerca de 0,49'], ['more', 'Cerca de 0,83'], ['sum', 'Cerca de 1,75']], right: 'more',
      hints: {
        size: 'Essa é a conta 1,117 − 0,625, que valeria se as duas setas apontassem para o mesmo lado. Olhe para elas.',
        sum: 'Para isso, a seta do som que fica teria que apontar exatamente para trás, e aí o menos viraria soma. Não é o caso.',
      },
      explain: 'A seta do som que fica está inclinada, por isso tirá-la custa ao estalo bem menos que o comprimento todo dela. Agora arraste o tom.',
      onSolved: () => { state.open = true; render(); }, focusAfter: () => $('f'),
    });
    render();
  })();

  document.querySelectorAll('.table').forEach(t => { t.tabIndex = 0; t.setAttribute('role', 'region'); t.setAttribute('aria-label', 'Tabela, rola para os lados em telas estreitas'); });
  const act1 = mountLab(document.getElementById('lab'), 'explore');
  document.getElementById('start-act2').addEventListener('click', () => {
    act1.stop();
    const mount = document.getElementById('act2-mount'), host = document.createElement('div');
    host.className = 'lab'; host.id = 'lab2';
    mount.replaceChildren(host);
    mountLab(host, 'fix');
    host.querySelector('.k-ask button').focus();
  });
})();
