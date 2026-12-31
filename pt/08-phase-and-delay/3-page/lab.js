(() => {
  const K = window.Kit, FS = 8000;
  const { fmt, hz, MINUS } = K;
  const TAU = 2 * Math.PI, W = f => TAU * f / FS;
  const pct1 = v => `${K.local((v * 100).toFixed(1))}%`;
  const am = v => `${fmt(v)} ${Math.round(Math.abs(v) * 100) < 200 ? 'amostra' : 'amostras'}`;
  const tol = v => `${fmt(v, 1)} ${v < 2 ? 'amostra' : 'amostras'}`;
  const near = (a, b) => Math.abs(a - b) < 1e-9;

  const NB = 0.86125, NA = 0.7225;
  const notchH = w => {
    const c2 = Math.cos(2 * w), s2 = Math.sin(2 * w);
    const nr = NB * (1 + c2), ni = -NB * s2, dr = 1 + NA * c2, di = -NA * s2, d = dr * dr + di * di;
    return [(nr * dr + ni * di) / d, (ni * dr - nr * di) / d];
  };
  const notchGain = f => Math.hypot(...notchH(W(f)));
  const notchPhase = f => {
    let p = 0, prev = Math.atan2(notchH(0)[1], notchH(0)[0]);
    const n = Math.max(1, Math.ceil(f / 5));
    for (let i = 1; i <= n; i++) { const h = notchH(W(f * i / n)), q = Math.atan2(h[1], h[0]); let d = q - prev; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; p += d; prev = q; }
    return -p * 180 / Math.PI;
  };
  const notchGd = f => { const e = 0.01, a = notchH(W(f + e)), b = notchH(W(f - e)); let d = Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]); while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return -d / (W(f + e) - W(f - e)); };
  const apGain = (r, fp, f) => { const w = W(f), c = 2 * r * Math.cos(W(fp)), z = k => [Math.cos(k * w), -Math.sin(k * w)], b = [r * r, -c, 1], a = [1, -c, r * r]; const ev = q => q.reduce((s, ck, k) => [s[0] + ck * z(k)[0], s[1] + ck * z(k)[1]], [0, 0]); return Math.hypot(...ev(b)) / Math.hypot(...ev(a)); };
  const apGd = (r, fp, f) => { const w = W(f), t = W(fp), one = x => (1 - r * r) / (1 - 2 * r * Math.cos(x) + r * r); return one(w - t) + one(w + t); };

  function runNotch(x) {
    const y = new Float64Array(x.length);
    for (let n = 0; n < x.length; n++) y[n] = NB * (x[n] + (n >= 2 ? x[n - 2] : 0)) - NA * (n >= 2 ? y[n - 2] : 0);
    return y;
  }
  function runAllpass(x, r, fp) {
    const a = r * r, b = 2 * r * Math.cos(W(fp)), y = new Float64Array(x.length);
    for (let n = 0; n < x.length; n++) y[n] = a * x[n] - b * (n >= 1 ? x[n - 1] : 0) + (n >= 2 ? x[n - 2] : 0) + b * (n >= 1 ? y[n - 1] : 0) - a * (n >= 2 ? y[n - 2] : 0);
    return y;
  }

  const BL = 240, BN = 340, BC = (BL - 1) / 2;
  const hann = n => (n >= 0 && n < BL ? 0.5 - 0.5 * Math.cos(TAU * (n + 0.5) / BL) : 0);
  const bursts = new Map();
  function burstAt(f, notchOn = true) {
    if (!notchOn) {
      const key = `off${f}`;
      if (bursts.has(key)) return bursts.get(key);
      const w = W(f), xc = new Float64Array(BN), xs = new Float64Array(BN);
      for (let n = 0; n < BN; n++) { xc[n] = hann(n) * Math.cos(w * (n - BC)); xs[n] = hann(n) * Math.sin(w * (n - BC)); }
      const out = { f, xc, yc: xc, ys: xs, env: xc.map((v, i) => Math.hypot(v, xs[i])), late: 0, gain: 1, phase: 0, turn: 360 * f / FS, wave: 0, peakAmp: 1, off: true };
      bursts.set(key, out);
      return out;
    }
    if (bursts.has(f)) return bursts.get(f);
    const w = W(f), xc = new Float64Array(BN), xs = new Float64Array(BN);
    for (let n = 0; n < BN; n++) { xc[n] = hann(n) * Math.cos(w * (n - BC)); xs[n] = hann(n) * Math.sin(w * (n - BC)); }
    const yc = runNotch(xc), ys = runNotch(xs), env = yc.map((v, i) => Math.hypot(v, ys[i]));
    let k = 0; env.forEach((v, i) => { if (v > env[k]) k = i; });
    const a = env[k - 1], b = env[k], c = env[k + 1], peak = k + 0.5 * (a - c) / (a - 2 * b + c);
    const phase = notchPhase(f), turn = 360 * f / FS;
    const out = { f, xc, yc, ys, env, late: peak - BC, gain: notchGain(f), phase, turn, wave: phase / turn, peakAmp: b };
    bursts.set(f, out);
    return out;
  }

  const css = s => getComputedStyle(document.documentElement).getPropertyValue(s).trim();
  function marker(ctx, shape, x, y, color, s = 3.5) {
    ctx.fillStyle = color; ctx.beginPath();
    if (shape === 'square') ctx.rect(x - s, y - s, 2 * s, 2 * s);
    else if (shape === 'diamond') { ctx.moveTo(x, y - s - 1); ctx.lineTo(x + s + 1, y); ctx.lineTo(x, y + s + 1); ctx.lineTo(x - s - 1, y); ctx.closePath(); }
    else ctx.arc(x, y, s, 0, TAU);
    ctx.fill();
  }
  function ring(ctx, x, y, r, stroke, fill, width = 1.5) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  function xMark(pen, x, y, color, s = 5, width = 2) { pen.line([[x - s, y - s], [x + s, y + s]], color, width); pen.line([[x - s, y + s], [x + s, y - s]], color, width); }

  function mountAct1() {
    const $ = id => document.getElementById(id);
    const state = { tone: 1650, step: 0, pinned: null, notch: true, anim: 1 };
    const stage = K.stage($('a1-stage'), s => drawAct1(s), { height: w => (w < 560 ? 440 : 350) });
    const loop = K.loop($('a1-stage'), dt => {
      state.anim = Math.min(1, state.anim + dt / 1.6);
      stage.redraw();
      if (state.anim >= 1) loop.stop();
    });

    function drawAct1(s) {
      const { pen, c, w, h, ctx } = s, B = burstAt(state.tone, state.notch), shown = state.step >= 1;
      const L = 40, Rr = w - 14, topY = 26, topH = h * 0.26, zoomY = topY + topH + 66, zoomH = h - zoomY - 60;
      const X = n => L + n / (BN - 1) * (Rr - L), Y = v => topY + topH - v / 1.05 * topH;
      pen.text('a rajada inteira, de 0 a 340 amostras', L, 14, { align: 'left', color: c.soft, size: 11 });
      pen.line([[L, topY + topH], [Rr, topY + topH]], c.soft, 1);
      const reveal = Math.floor(state.anim * BN);
      const envIn = Array.from({ length: BN }, (_, n) => [X(n), Y(hann(n))]);
      pen.line(envIn, c.soft, 1.5, [6, 5]);
      if (shown) {
        if (state.pinned) pen.line(Array.from({ length: BN }, (_, n) => [X(n), Y(burstAt(state.pinned.f, state.pinned.notch).env[n])]), c.input, 1.5, [4, 4]);
        pen.line(Array.from(B.env.slice(0, reveal), (v, n) => [X(n), Y(v)]), c.ink, 2);
        if (state.anim >= 1) pen.line([[X(BC + B.late), topY], [X(BC + B.late), topY + topH]], c.accent, 2);
      }
      const z0 = 106, z1 = 134, ZX = t => L + (t - z0) / (z1 - z0) * (Rr - L), ZY = v => zoomY + zoomH / 2 - v / 1.1 * (zoomH / 2);
      ctx.strokeStyle = c.rule; ctx.lineWidth = 1; ctx.strokeRect(X(z0), topY - 4, X(z1) - X(z0), topH + 8);
      pen.text('zoom', X(z1) + 4, topY + topH - 4, { align: 'left', color: c.soft, size: 10 });
      pen.line([[X(z0), topY + topH + 4], [L, zoomY - 6]], c.rule, 1);
      pen.line([[X(z1), topY + topH + 4], [Rr, zoomY - 6]], c.rule, 1);
      pen.line([[L, ZY(0)], [Rr, ZY(0)]], c.soft, 1);
      const wv = W(B.f);
      const contIn = t => hann(t) * Math.cos(wv * (t - BC));
      const inPts = [], outPts = [];
      for (let i = 0; i <= 560; i++) { const t = z0 + (z1 - z0) * i / 560; inPts.push([ZX(t), ZY(contIn(t))]); }
      pen.line(inPts, c.soft, 1.5, [6, 5]);
      for (let n = Math.ceil(z0); n <= z1; n++) ring(ctx, ZX(n), ZY(contIn(n)), 3, c.soft, c.paper);
      if (shown) {
        const lim = state.anim >= 1 ? z1 : z0 + (z1 - z0) * Math.max(0, (state.anim - 0.25) / 0.75);
        for (let i = 0; i <= 560; i++) {
          const t = z0 + (z1 - z0) * i / 560; if (t > lim) break;
          const n = Math.floor(t), fr = t - n, a = B.env[n] + (B.env[n + 1] - B.env[n]) * fr, ph = Math.atan2(B.ys[n], B.yc[n]) + wv * fr;
          outPts.push([ZX(t), ZY(a * Math.cos(ph))]);
        }
        pen.line(outPts, c.ink, 2);
        for (let n = Math.ceil(z0); n <= Math.min(z1, lim); n++) pen.dot(ZX(n), ZY(B.yc[n]), 3, c.ink);
        if (state.anim >= 1) {
          const crestIn = BC, crestOut = BC + B.wave, peakOut = BC + B.late;
          pen.line([[ZX(crestIn), zoomY - 2], [ZX(crestIn), zoomY + zoomH]], c.soft, 1, [2, 3]);
          pen.line([[ZX(crestOut), zoomY + 8], [ZX(crestOut), zoomY + zoomH]], c.soft, 1.5);
          pen.line([[ZX(peakOut), zoomY - 2], [ZX(peakOut), zoomY + zoomH]], c.accent, 2);
          const by = zoomY - 20, wy = zoomY + zoomH + 16;
          pen.line([[ZX(crestIn), by + 4], [ZX(crestIn), by], [ZX(peakOut), by], [ZX(peakOut), by + 4]], c.accent, 2);
          const lab = (str, x, y, color, weight) => { const right = x + 6 + str.length * 7.3 > Rr; pen.text(str, right ? Rr : x + 6, y, { align: right ? 'right' : 'left', color, size: 12, weight }); };
          lab(`rajada: atraso ${fmt(B.late)}`, ZX(peakOut), by - 6, c.accentInk, 500);
          pen.line([[ZX(crestIn), wy - 4], [ZX(crestIn), wy], [ZX(crestOut), wy], [ZX(crestOut), wy - 4]], c.soft, 2);
          lab(`ondinhas: atraso ${fmt(B.wave)}`, ZX(crestOut), wy + 15, c.soft, 400);
        }
      } else {
        pen.rect((L + Rr) / 2 - 150, zoomY - 40, 300, 22, c.paper); pen.text('Responda à pergunta para mandar a rajada.', (L + Rr) / 2, zoomY - 24, { color: c.soft, size: 12 });
      }
      pen.text(`n = ${z0}`, L, h - 4, { align: 'left', color: c.soft, size: 10 });
      pen.text(`n = ${z1}`, Rr, h - 4, { align: 'right', color: c.soft, size: 10 });
    }

    function whyText(B) {
      const f = B.f, d1000 = burstAt(1000).late, gap = B.late - d1000;
      if (B.off) return `Com o notch desligado, a rajada de ${hz(f)} Hz passa sem ninguém mexer nela: formato e ondinhas com 0,00 amostra de atraso. Ligue o notch de novo e veja o formato ficar para trás.`;
      if (f <= 1000) return `Você está no começo da faixa do fax, bem longe do notch. A fase sobe devagar aqui, então a rajada atrasa só ${am(B.late)}, pouco mais que as ondinhas dela (${fmt(B.wave)}).`;
      if (f < 1150) return `Perto do começo da faixa do fax: a rajada atrasa ${am(B.late)}, e as ondinhas dela, ${fmt(B.wave)}. Uma rajada de 1.000 Hz chega ${gap < 0.005 ? 'no mesmo instante' : `só ${am(gap)} antes`}.`;
      if (f < 1500) return `Ainda longe do notch: a rajada atrasa ${am(B.late)} e chega ${fmt(gap)} depois de uma rajada de 1.000 Hz. As ondinhas dela atrasam ${fmt(B.wave)}, ou seja, o formato já começou a ficar para trás delas.`;
      if (f < 1800) return `Agora você está chegando perto do notch, e o atraso da rajada dispara na frente do atraso das ondinhas: ${fmt(B.late)} contra ${fmt(B.wave)}. Uma rajada de 1.000 Hz chegaria ${am(gap)} antes dela${gap > 1.5 ? ', o que já passa da tolerância de 1,5 amostra do fax' : ', o que ainda cabe na tolerância de 1,5 amostra do fax'}.`;
      if (f === 1800) return `Este é o alto da faixa do fax, e o problema do cartório: a rajada atrasa ${am(B.late)} e chega ${fmt(gap)} depois de uma rajada de 1.000 Hz, cerca do dobro da tolerância de 1,5 amostra. As ondinhas de dentro atrasam só ${fmt(B.wave)}, e o ganho é de ${pct1(B.gain)}: volume de sobra.`;
      return `Acima da faixa do fax, logo abaixo do notch: o ganho cai para ${pct1(B.gain)} e a rajada atrasa ${am(B.late)}, mas as ondinhas dela ainda atrasam menos de uma amostra (${fmt(B.wave)}).`;
    }

    function render() {
      const B = burstAt(state.tone, state.notch), shown = state.step >= 1;
      $('a1-tone').value = state.tone; $('a1-tone-out').textContent = `${hz(state.tone)} Hz`;
      $('a1-tone').disabled = state.step < 2; $('a1-send').disabled = state.step < 2; $('a1-pin').disabled = state.step < 2;
      $('a1-notch').setAttribute('aria-pressed', String(state.notch)); $('a1-notch').textContent = state.notch ? 'Notch ligado' : 'Notch desligado';
      const res = $('a1-result');
      res.textContent = `${hz(B.f)} Hz${B.off ? ', notch desligado' : ''} · ganho ${pct1(B.gain)} · fase ${fmt(B.phase, 1)}° · fase ÷ giro ${am(B.wave)} · atraso da rajada `;
      const sp = document.createElement('span'); sp.className = 'changed'; sp.textContent = shown ? am(B.late) : '?'; res.append(sp);
      $('a1-why').textContent = shown ? whyText(B) : 'A tabela falou das ondinhas. Diga o que você espera da rajada, e ela sai.';
      $('a1-key-pin').hidden = !state.pinned;
      $('a1-compare').hidden = !state.pinned;
      if (state.pinned) {
        const P = burstAt(state.pinned.f, state.pinned.notch);
        $('a1-compare').textContent = P.f === B.f && Boolean(P.off) === Boolean(B.off) ? `Marcada: ${hz(P.f)} Hz. Mexa no controle para comparar.`
          : `Marcada, ${hz(P.f)} Hz${P.off ? ', notch desligado' : ''}: atraso da rajada ${fmt(P.late)}, das ondinhas ${fmt(P.wave)}. Agora, ${hz(B.f)} Hz${B.off ? ', notch desligado' : ''}: rajada ${fmt(B.late)}, ondinhas ${fmt(B.wave)}. O atraso da rajada mudou ${am(Math.abs(B.late - P.late))}, e o das ondinhas, ${fmt(Math.abs(B.wave - P.wave))}: a rajada segue a inclinação da fase, e não a fase.`;
      }
      $('a1-stage').setAttribute('aria-label', shown ? `Uma rajada de ${hz(B.f)} Hz antes e depois do notch: o formato chega com ${am(B.late)} de atraso, e uma crista das ondinhas dentro dela, com ${fmt(B.wave)}.` : `Uma rajada de ${hz(B.f)} Hz antes do notch.`);
      stage.redraw();
      if (audio.playing) audio.refresh();
      $('a1-now').textContent = nowText();
    }
    function send(animate = true) {
      state.anim = animate && !K.reduced.matches ? 0 : 1;
      render();
      if (state.anim < 1) loop.start();
    }

    function render8k() {
      const f = state.tone, period = BL + 160, reps = 10, out = new Float32Array(period * reps), w = W(f);
      for (let n = 0; n < out.length; n++) { const m = n % period; out[n] = hann(m) * Math.cos(w * m); }
      if (!state.notch) return out;
      const y = runNotch(out);
      return Float32Array.from(y);
    }
    function nowText() {
      if (!audio.playing) return 'Sem tocar. O botão Tocar repete rajadas no tom escolhido no controle.';
      return `Tocando rajadas de ${hz(state.tone)} Hz ${state.notch ? 'pelo notch' : 'com o notch desligado'}. Algumas amostras são bem menos que um milissegundo: o seu ouvido não percebe, mas o fax percebe.`;
    }
    const audio = K.player({ rate: FS, gain: 0.3, onChange: on => { $('a1-play').textContent = on ? 'Parar' : 'Tocar'; $('a1-now').textContent = nowText(); } });

    function asks() {
      K.ask($('a1-ask'), {
        question: 'Pela tabela, um tom constante de 1.650 Hz atrasa 0,40 amostra. Quanto vai atrasar uma rajada de 1.650 Hz?',
        options: [['wave', '0,40 amostra, como as ondinhas dela'], ['mid', 'Cerca de 1,6 amostra'], ['two', 'Cerca de 2,5 amostras'], ['top', 'Cerca de 3,2 amostras, como em 1.800 Hz']], right: 'mid',
        hints: {
          wave: 'Essa é a conta de fase ÷ giro, que fala das ondinhas. Em 1.800 Hz as ondinhas atrasam 0,56, mas as rajadas do cartório ali saem visivelmente atrasadas.',
          top: 'Isso é o que acontece lá em 1.800 Hz. Aqui você está 150 Hz mais longe do notch.',
          two: 'Um pouco pessimista demais. Isso é mais ou menos o que pegam as rajadas de 1.750 Hz, 100 Hz mais perto do notch.',
        },
        explain: 'A rajada chega 1,65 amostra atrasada, quatro vezes o 0,40 das ondinhas. O formato e as ondinhas andam em horários diferentes. Vamos a mais uma.',
        solved: state.step >= 1 ? 'right' : null,
        onSolved: () => { state.step = Math.max(state.step, 1); send(true); asks2(); document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' })); },
        focusAfter: () => $('a1-ask2').querySelector('button'),
      });
      if (state.step >= 1) asks2();
    }
    function asks2() {
      K.ask($('a1-ask2'), {
        question: 'Agora 1.900 Hz, mais perto do notch. As ondinhas atrasam 0,75 amostra. Quanto vai atrasar a rajada?',
        options: [['less', 'Menos que em 1.800 Hz, porque o notch engole a rajada'], ['same', 'Cerca de 3,24, como em 1.800 Hz'], ['more', 'Mais que em 1.800 Hz, cerca de 5']], right: 'more',
        hints: {
          less: 'A rajada fica mesmo pequena, com 43,9% do tamanho. Só que pequena não quer dizer adiantada. Veja a tendência: 1,65 em 1.650 Hz, 3,24 em 1.800.',
          same: 'De 1.650 para 1.800 Hz, o atraso foi de 1,65 para 3,24. Por que ele ia parar de subir em 1.800?',
        },
        explain: 'A rajada chega 4,99 amostras atrasada, e as ondinhas dela ainda não chegam a uma amostra de atraso. Quanto mais perto do notch, mais atrasada a rajada. Agora leve o controle a 1.000 Hz, o começo da faixa do fax.',
        solved: state.step >= 2 ? 'right' : null,
        onSolved: () => { state.step = 2; state.tone = 1900; send(true); },
        focusAfter: () => $('a1-tone'),
      });
    }

    $('a1-tone').addEventListener('input', () => { state.tone = Math.round(Number($('a1-tone').value) / 10) * 10; state.anim = 1; render(); });
    $('a1-send').addEventListener('click', () => send(true));
    $('a1-play').addEventListener('click', () => (audio.playing ? audio.stop() : audio.play(render8k)));
    $('a1-notch').addEventListener('click', () => { state.notch = !state.notch; send(true); });
    $('a1-pin').addEventListener('click', () => { state.pinned = { f: state.tone, notch: state.notch }; render(); });
    $('a1-reset').addEventListener('click', () => {
      audio.stop(); loop.stop();
      Object.assign(state, { tone: state.step >= 2 ? 1650 : state.tone, pinned: null, notch: true, anim: 1 });
      render(); $('a1-reset').focus();
    });
    asks();
    render();
    return { stop: () => audio.stop() };
  }

  const CASES = [
    { lo: 800, hi: 1800, win: 1.5, ask: true, text: 'O fax da gráfica usa tons de 800 a 1.800 Hz, com tolerância de 1,5 amostra. Ligue o passa-tudo e mexa no polo até a página de teste deles sair limpa.' },
    { lo: 1200, hi: 1850, win: 1.5, text: 'A notícia se espalhou. Um dentista tem um fax mais novo, de 1.200 a 1.850 Hz, bem pertinho do notch, com tolerância de 1,5 amostra. Faça esse fax imprimir.' },
    { lo: 800, hi: 1850, win: 2.0, text: 'O fax da biblioteca municipal é lento e paciente: vai de 800 a 1.850 Hz, com tolerância de 2,0 amostras. Faça esse fax imprimir.' },
  ];
  const START = { r: 0.4, a: 400 };

  function analyze(c, on, r, a) {
    let mn = Infinity, mx = -Infinity, fmn = c.lo, fmx = c.lo;
    for (let f = c.lo; f <= c.hi; f += 10) { const v = c.notch[(f - c.lo) / 10] + (on ? apGd(r, a, f) : 0); if (v < mn) { mn = v; fmn = f; } if (v > mx) { mx = v; fmx = f; } }
    return { spread: mx - mn, min: mn, max: mx, fmin: fmn, fmax: fmx };
  }
  function prepare(c) {
    if (c.notch) return c;
    c.notch = []; for (let f = c.lo; f <= c.hi; f += 10) c.notch.push(notchGd(f));
    c.minGain = Infinity; for (let f = c.lo; f <= c.hi; f += 10) c.minGain = Math.min(c.minGain, notchGain(f));
    c.solutions = [];
    for (let ri = 30; ri <= 95; ri++) for (let a = 0; a <= 2000; a += 10) if (analyze(c, true, ri / 100, a).spread <= c.win) c.solutions.push([ri / 100, a]);
    return c;
  }

  function faxPage(canvas, garble, c) {
    const rect = canvas.getBoundingClientRect(), wpx = Math.max(120, Math.round(rect.width)), hpx = Math.round(wpx * 0.42);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    if (canvas.style.height !== `${hpx}px`) canvas.style.height = `${hpx}px`;
    const cw0 = Math.round(wpx * dpr), ch0 = Math.round(hpx * dpr);
    if (canvas.width !== cw0 || canvas.height !== ch0) { canvas.width = cw0; canvas.height = ch0; }
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = c.paper2; ctx.fillRect(0, 0, wpx, hpx);
    const cols = 60, rows = 25, cw = wpx / cols, ch = hpx / rows;
    const src = document.createElement('canvas'); src.width = cols; src.height = rows;
    const sx = src.getContext('2d'); sx.fillStyle = '#fff'; sx.fillRect(0, 0, cols, rows); sx.fillStyle = '#000';
    sx.font = 'bold 10px sans-serif'; sx.textBaseline = 'top'; sx.fillText('TESTE', 2, 2);
    for (let x = 2; x < cols - 2; x += 4) sx.fillRect(x, 15, 2, 3);
    sx.fillRect(2, 20, cols - 4, 2);
    const data = sx.getImageData(0, 0, cols, rows).data;
    let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    ctx.fillStyle = c.ink;
    for (let y = 0; y < rows; y++) {
      const shift = Math.round((rand() - 0.3) * garble * 6);
      for (let x = 0; x < cols; x++) {
        const xs = Math.min(cols - 1, Math.max(0, x - shift)), on = data[(y * cols + xs) * 4] < 128;
        const flip = rand() < garble * 0.3;
        if (on !== flip) ctx.fillRect(x * cw, y * ch, cw + 0.4, ch + 0.4);
      }
    }
  }

  function mountAct2(host) {
    host.replaceChildren(document.getElementById('act2-lab').content.cloneNode(true));
    const $ = id => document.getElementById(id);
    const state = { ix: 0, on: false, r: START.r, a: START.a, unlocked: false, solved: false, drag: false };
    const caseNow = () => prepare(CASES[state.ix]);
    let layout = null;

    const stage = K.stage($('a2-stage'), s => drawAct2(s), { height: w => (w < 560 ? 620 : 330) });

    function drawAct2(s) {
      const { pen, c, w, h, ctx } = s, C = caseNow(), stacked = w < 560;
      const pz = stacked ? { x: 0, y: 0, w, h: 290 } : { x: 0, y: 0, w: 300, h };
      const gd = stacked ? { x: 44, y: 350, w: w - 58, h: h - 400 } : { x: 350, y: 34, w: w - 364, h: h - 80 };
      const cx = pz.x + pz.w / 2 - (stacked ? 20 : 30), cy = pz.y + pz.h / 2 + 6, U = Math.min(pz.w, pz.h) * 0.27;
      layout = { cx, cy, U };
      const P = (rad, deg) => [cx + rad * U * Math.cos(deg * Math.PI / 180), cy - rad * U * Math.sin(deg * Math.PI / 180)];
      pen.line([[cx - 1.3 * U, cy], [cx + 1.85 * U, cy]], c.soft, 1);
      pen.ring(cx, cy, U, c.ink, 1.5);
      pen.text('círculo unitário', cx, cy + U + 18, { color: c.soft, size: 10 });
      xMark(pen, ...P(0.85, 90), c.ink); xMark(pen, ...P(0.85, -90), c.ink);
      ring(ctx, ...P(1, 90), 4.5, c.ink, c.paper, 2); ring(ctx, ...P(1, -90), 4.5, c.ink, c.paper, 2);
      pen.text('notch', P(0.85, 90)[0] + 10, P(0.85, 90)[1] + 14, { align: 'left', color: c.soft, size: 10 });
      if (state.on) {
        const deg = state.a / FS * 360, zr = 1 / state.r, lim = 1.75;
        [deg, -deg].forEach((d, i) => {
          const [px, py] = P(state.r, d);
          pen.line([[cx, cy], P(Math.min(zr, lim), d)], c.input, 1, [3, 4]);
          xMark(pen, px, py, c.input, 6, 2.5);
          if (i === 0) pen.ring(px, py, 11, c.input, 1);
          if (zr <= lim) ring(ctx, ...P(zr, d), 5, c.input, c.paper, 2);
          else { const [zx, zy] = P(lim, d); pen.text(`zero em ${fmt(zr)} →`, zx, zy + (i ? 14 : -6), { align: 'center', color: c.input, size: 10 }); }
        });
        pen.text(`polo ${fmt(state.r)} em ${hz(state.a)} Hz`, cx, pz.y + pz.h - 8, { color: c.input, size: 11, weight: 500 });
      } else pen.text('passa-tudo desligado', cx, pz.y + pz.h - 8, { color: c.soft, size: 11 });
      if (!stacked) pen.line([[pz.x + pz.w + 12, 20], [pz.x + pz.w + 12, h - 20]], c.rule, 1);

      const f0 = 600, f1 = 2000, ymax = 10;
      const X = f => gd.x + (f - f0) / (f1 - f0) * gd.w, Y = v => gd.y + gd.h - Math.min(v, ymax + 0.4) / ymax * gd.h;
      const A = analyze(C, state.on, state.r, state.a);
      pen.rect(X(C.lo), gd.y, X(C.hi) - X(C.lo), gd.h, c.paper2);
      pen.rect(X(C.lo), Y(A.min + C.win), X(C.hi) - X(C.lo), Y(A.min) - Y(A.min + C.win), c.soft, 0.18);
      pen.line([[X(C.lo), Y(A.min + C.win)], [X(C.hi), Y(A.min + C.win)]], c.soft, 1.2);
      pen.line([[X(C.lo), Y(A.min)], [X(C.hi), Y(A.min)]], c.soft, 1.2);
      pen.line([[gd.x, gd.y + gd.h], [gd.x + gd.w, gd.y + gd.h]], c.soft, 1);
      [0, 2, 4, 6, 8, 10].forEach(v => pen.text(String(v), gd.x - 6, Y(v) + 4, { align: 'right', color: c.soft, size: 10 }));
      pen.text('atraso, amostras', gd.x - 30, gd.y - 14, { align: 'left', color: c.soft, size: 11 });
      [600, 1000, 1400, 1800].forEach(f => pen.text(hz(f), X(f), gd.y + gd.h + 16, { color: c.soft, size: 10 }));
      pen.text('tom, Hz', gd.x + gd.w, gd.y + gd.h + 32, { align: 'right', color: c.soft, size: 10 });
      pen.text(`faixa: ${hz(C.lo)} a ${hz(C.hi)} Hz`, X(C.lo) + 4, gd.y + 12, { align: 'left', color: c.soft, size: 10 });
      const curve = (fn, color, width, dash, shape) => {
        const pts = []; for (let f = f0; f <= 1990; f += 10) pts.push([X(f), Y(fn(f))]);
        pen.line(pts, color, width, dash);
        for (let f = 600; f <= 1800; f += 200) shape === 'circle' ? ring(ctx, X(f), Y(fn(f)), 3.5, color, c.paper) : marker(ctx, shape, X(f), Y(fn(f)), color);
      };
      curve(notchGd, c.soft, 1.5, [6, 5], 'circle');
      if (state.on) {
        curve(f => apGd(state.r, state.a, f), c.input, 2, [], 'square');
        curve(f => notchGd(f) + apGd(state.r, state.a, f), c.accent, 2.5, [], 'diamond');
      }
      const ok = A.spread <= C.win + 1e-9;
      const tag = `espalhamento ${fmt(A.spread)} · tolerância ${fmt(C.win, 1)}`;
      pen.text(tag, gd.x + gd.w, gd.y - (stacked ? 32 : 14), { align: 'right', color: ok ? c.input : c.accentInk, size: 12, weight: 500 });
      if (!ok) { const mx = X(A.fmax), my = Y(A.max); pen.ring(mx, my, 7, c.accent, 2); }
    }

    function nearest(C) {
      let best = null, bd = Infinity;
      for (const [r, a] of C.solutions) { const d = Math.hypot((r - state.r) / 0.05, (a - state.a) / 100); if (d < bd) { bd = d; best = [r, a]; } }
      return best;
    }
    function feedback() {
      const C = caseNow(), A = analyze(C, state.on, state.r, state.a);
      const nums = `O tom que chega por último é o de ${hz(A.fmax)} Hz, com ${am(A.max)} de atraso, e o que chega primeiro é o de ${hz(A.fmin)} Hz, com ${fmt(A.min)}. O espalhamento é de ${fmt(A.spread)}, além da tolerância de ${tol(C.win)}.`;
      state.solved = false;
      if (!state.unlocked) return 'Primeiro responda à pergunta acima, e depois você ajusta o passa-tudo.';
      if (!state.on) return `Por enquanto, só o notch. ${nums} Ligue o passa-tudo.`;
      if (A.spread <= C.win) {
        state.solved = true;
        const before = C.notch[0], after = C.notch[0] + apGd(state.r, state.a, C.lo);
        return `Consertado, e a página imprime. Todos os tons de ${hz(C.lo)} a ${hz(C.hi)} Hz chegam com um atraso entre ${fmt(A.min)} e ${am(A.max)}, um espalhamento de ${fmt(A.spread)}, dentro da tolerância de ${tol(C.win)}. O menor ganho na faixa continua em ${pct1(C.minGain)}, e a página de teste sai limpa. O preço é que ${hz(C.lo)} Hz agora atrasa ${am(after)} em vez de ${fmt(before)}.`;
      }
      const radii = C.solutions.map(([r]) => r), angles = C.solutions.map(([, x]) => x);
      const rmin = Math.min(...radii), rmax = Math.max(...radii), amin = Math.min(...angles), amax = Math.max(...angles);
      const radius = state.r > rmax ? `O raio está errado: com ${fmt(state.r)}, o polo está perto demais do círculo, e o morro fica alto e estreito demais. Diminua o raio.`
        : state.r < rmin ? `O raio está errado: com ${fmt(state.r)}, o polo está longe demais do círculo, e o morro fica baixo demais. Aumente o raio, chegando mais perto do círculo.` : '';
      const angle = state.a < amin ? `O ângulo está errado: em ${hz(state.a)} Hz, o morro fica baixo demais na faixa para este fax. Suba o ângulo.`
        : state.a > amax ? `O ângulo está errado: em ${hz(state.a)} Hz, o morro fica alto demais na faixa para este fax. Desça o ângulo.` : '';
      if (radius || angle) return `${[radius, angle].filter(Boolean).join(' ')} ${nums}`;
      const [tr, ta] = nearest(C);
      return `Cada controle está numa região que pode funcionar, mas os dois ainda não combinam. ${nums} Leve o polo na direção do raio ${fmt(tr)} e de ${hz(ta)} Hz.`;
    }

    function render() {
      const C = caseNow();
      $('a2-task').textContent = C.text;
      $('a2-on').disabled = !state.unlocked;
      $('a2-on').setAttribute('aria-pressed', String(state.on));
      $('a2-on').textContent = state.on ? 'Passa-tudo ligado' : 'Passa-tudo desligado';
      $('a2-r').disabled = !state.unlocked || !state.on; $('a2-a').disabled = !state.unlocked || !state.on;
      $('a2-r').value = state.r; $('a2-a').value = state.a;
      $('a2-r-out').textContent = fmt(state.r); $('a2-a-out').textContent = `${hz(state.a)} Hz`;
      const A = analyze(C, state.on, state.r, state.a);
      const msg = feedback();
      $('a2-result').textContent = `${hz(C.lo)} a ${hz(C.hi)} Hz · menor ganho ${pct1(C.minGain)} · atraso de grupo de ${fmt(A.min)} a ${am(A.max)} · espalhamento `;
      const sp = document.createElement('span'); sp.className = state.solved ? '' : 'changed'; sp.textContent = `${am(A.spread)} (tolerância ${fmt(C.win, 1)})`; $('a2-result').append(sp);
      $('a2-why').textContent = msg;
      if (state.on) { let lo = Infinity, hi = 0; for (let f = 0; f <= 4000; f += 20) { const g = apGain(state.r, state.a, f); lo = Math.min(lo, g); hi = Math.max(hi, g); } K.meter($('a2-meter'), lo, { max: 1, text: hi - lo < 5e-4 ? '100,0%, todos os tons' : `${pct1(lo)} a ${pct1(hi)}` }); }
      else K.meter($('a2-meter'), 0, { max: 1, text: 'passa-tudo desligado' });
      const a = state.r * state.r, b = 2 * state.r * Math.cos(W(state.a));
      const notchCode = ['# o notch', 'mid[n] =', '  0.861 × (input[n] + input[n-2])', '  - 0.7225 × mid[n-2]'];
      const apCode = state.on ? ['# o passa-tudo', 'output[n] =', `  ${a.toFixed(4)} × mid[n]`, `  - ${b.toFixed(3)} × mid[n-1] + mid[n-2]`, `  + ${b.toFixed(3)} × output[n-1]`, `  - ${a.toFixed(4)} × output[n-2]`] : ['# o passa-tudo: desligado', 'output[n] = mid[n]'];
      $('a2-program').textContent = [...notchCode, ...apCode].join('\n');
      const garble = A.spread <= C.win ? 0 : Math.min(1, (A.spread - C.win) / C.win);
      faxPage($('a2-page'), garble, K.colors());
      $('a2-page-cap').textContent = garble ? 'A página de teste no fax do outro lado: embaralhada, porque as rajadas atrasadas cobrem as vizinhas.' : 'A página de teste no fax do outro lado: limpa.';
      $('a2-page').setAttribute('aria-label', garble ? 'A página de teste, embaralhada.' : 'A página de teste, impressa e limpa.');
      $('a2-another').hidden = !state.solved;
      $('a2-stage').setAttribute('aria-label', `Passa-tudo ${state.on ? `com o polo no raio ${fmt(state.r)} e em ${hz(state.a)} Hz` : 'desligado'}. O atraso de grupo da linha, de ${hz(C.lo)} a ${hz(C.hi)} Hz, tem espalhamento de ${am(A.spread)}, para uma tolerância de ${tol(C.win)}.`);
      stage.redraw();
      if (audio.playing) audio.refresh();
      $('a2-now').textContent = nowText();
      if (state.solved && state.ix === 0) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
    }

    function render8k() {
      const C = caseNow(), tones = [C.lo, C.hi, (C.lo + C.hi) / 2, C.hi, C.lo, (C.lo * 3 + C.hi) / 4], len = BL, reps = 4;
      const x = new Float64Array(tones.length * len * reps);
      for (let n = 0; n < x.length; n++) { const k = Math.floor(n / len) % tones.length, m = n % len; x[n] = 0.8 * Math.min(1, m / 20, (len - m) / 20) * Math.cos(W(tones[k]) * m); }
      let y = runNotch(x);
      if (state.on) y = runAllpass(y, state.r, state.a);
      return Float32Array.from(y);
    }
    function nowText() {
      if (!audio.playing) return 'Sem tocar. O botão Tocar manda as rajadas do fax pela linha.';
      return `Tocando as rajadas do fax pelo notch${state.on ? ' e pelo passa-tudo' : ''}. O borrão dura menos que um milissegundo: a impressão mostra, mas o seu ouvido não percebe.`;
    }
    const audio = K.player({ rate: FS, gain: 0.3, onChange: on => { $('a2-play').textContent = on ? 'Parar' : 'Tocar'; $('a2-now').textContent = nowText(); } });

    function asks() {
      $('a2-ask').replaceChildren();
      if (!CASES[state.ix].ask) { state.unlocked = true; return; }
      K.ask($('a2-ask'), {
        question: 'Antes de mexer em qualquer coisa: você copia para esta linha o passa-tudo do cartório, com polo de 0,65 em 1.200 Hz. A página da gráfica sai limpa?',
        options: [['yes', 'Sim, o espalhamento cai para menos de 1,5'], ['no', 'Não, os tons de 800 Hz ficam adiantados demais'], ['worse', 'Não, o espalhamento passa dos 2,99 do notch sozinho']], right: 'no',
        hints: {
          yes: 'Esse passa-tudo foi ajustado para uma faixa que começa em 1.000 Hz. Quanto ele faz esperar um tom de 800 Hz, que está 400 Hz abaixo do polo?',
          worse: 'Não chega a tanto. O morro continua dentro da faixa, bem abaixo do alto atrasado, então ele compensa parte do espalhamento do notch.',
        },
        explain: 'Com esse polo, 800 Hz atrasa 3,75 amostras e 1.800 Hz atrasa 5,67: um espalhamento de 1,92, além da tolerância de 1,5 amostra. A faixa deste fax vai mais para baixo, então o morro precisa mudar de lugar. Descubra para onde, porque o passa-tudo é seu.',
        onSolved: () => { state.unlocked = true; render(); }, focusAfter: () => $('a2-on'),
      });
    }

    const canvas = $('a2-stage');
    const toPole = e => {
      const rect = canvas.getBoundingClientRect(), x = e.clientX - rect.left - layout.cx, y = layout.cy - (e.clientY - rect.top);
      const r = Math.min(0.95, Math.max(0.3, Math.hypot(x, y) / layout.U));
      const deg = Math.min(90, Math.max(0, Math.atan2(Math.abs(y), x) * 180 / Math.PI));
      return { r: Math.round(r * 100) / 100, a: Math.round(deg / 360 * FS / 10) * 10 };
    };
    canvas.addEventListener('pointerdown', e => {
      if (!state.on || !layout) return;
      const p = toPole(e), th = state.a / FS * TAU, px = layout.cx + state.r * layout.U * Math.cos(th), py = layout.cy - state.r * layout.U * Math.sin(th);
      const rect = canvas.getBoundingClientRect();
      const ex = e.clientX - rect.left, ey = e.clientY - rect.top;
      if (Math.hypot(ex - px, ey - py) > 28 && Math.hypot(ex - px, ey - (2 * layout.cy - py)) > 28) return;
      state.drag = true; canvas.setPointerCapture(e.pointerId); Object.assign(state, p); render();
    });
    canvas.addEventListener('pointermove', e => { if (state.drag) { Object.assign(state, toPole(e)); render(); } });
    ['pointerup', 'pointercancel'].forEach(t => canvas.addEventListener(t, () => { state.drag = false; }));

    $('a2-on').addEventListener('click', () => { state.on = !state.on; render(); });
    $('a2-r').addEventListener('input', () => { state.r = Math.round(Number($('a2-r').value) * 100) / 100; render(); });
    $('a2-a').addEventListener('input', () => { state.a = Math.round(Number($('a2-a').value) / 10) * 10; render(); });
    $('a2-play').addEventListener('click', () => (audio.playing ? audio.stop() : audio.play(render8k)));
    $('a2-another').addEventListener('click', () => {
      audio.stop(); state.ix = (state.ix % (CASES.length - 1)) + 1;
      Object.assign(state, { on: false, r: START.r, a: START.a, solved: false });
      asks(); render(); $('a2-on').focus();
    });
    $('a2-reset').addEventListener('click', () => { audio.stop(); Object.assign(state, { on: false, r: START.r, a: START.a, solved: false }); render(); $('a2-reset').focus(); });
    new ResizeObserver(() => requestAnimationFrame(() => faxPage($('a2-page'), (() => { const C = caseNow(), A = analyze(C, state.on, state.r, state.a); return A.spread <= C.win ? 0 : Math.min(1, (A.spread - C.win) / C.win); })(), K.colors()))).observe($('a2-page'));
    asks();
    render();
    return { stop: () => audio.stop() };
  }

  const act1 = mountAct1();
  document.getElementById('start-act2').addEventListener('click', () => {
    act1.stop();
    const mount = document.getElementById('act2-mount'), holder = document.createElement('div');
    mount.replaceChildren(holder);
    mountAct2(holder);
    const first = holder.querySelector('.k-ask button');
    (first || document.getElementById('a2-on')).focus();
  });
})();
