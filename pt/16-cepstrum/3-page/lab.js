(() => {
  const K = window.Kit, FS = 8000, MINUS = K.MINUS, hz = K.hz, fmt = K.fmt;
  const $ = id => document.getElementById(id);
  const sec = n => `${K.local((n / FS).toFixed(3))} s`;
  const ms = n => `${Number((n * 1000 / FS).toFixed(3)).toLocaleString('pt-BR')} ms`;
  const samples = n => `${hz(n)} amostra${n === 1 ? '' : 's'}`;
  const reducedNow = () => K.reduced.matches;
  const perText = D => { const p = FS / D; return Number.isInteger(p) ? hz(p) : p >= 10 ? Number(p.toFixed(1)).toLocaleString('pt-BR') : K.local(p.toFixed(2)); };

  function makeFFT(N) {
    const bits = Math.log2(N), rev = new Uint32Array(N), cs = new Float64Array(N / 2), sn = new Float64Array(N / 2);
    for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b); rev[i] = r; }
    for (let i = 0; i < N / 2; i++) { cs[i] = Math.cos(2 * Math.PI * i / N); sn[i] = -Math.sin(2 * Math.PI * i / N); }
    return (re, im) => {
      for (let i = 0; i < N; i++) {
        const r = rev[i];
        if (r > i) { let t = re[i]; re[i] = re[r]; re[r] = t; t = im[i]; im[i] = im[r]; im[r] = t; }
      }
      for (let len = 2; len <= N; len <<= 1) {
        const half = len >> 1, stride = N / len;
        for (let i = 0; i < N; i += len) {
          for (let k = 0; k < half; k++) {
            const wr = cs[k * stride], wi = sn[k * stride], p = i + k, q = p + half;
            const tr = re[q] * wr - im[q] * wi, ti = re[q] * wi + im[q] * wr;
            re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti;
          }
        }
      }
    };
  }

  function cepstrumOfLogs(fft, logs) {
    const N = logs.length, im = new Float64Array(N);
    fft(logs, im);
    for (let i = 0; i < N; i++) logs[i] /= N;
    return logs;
  }

  function arrowRight(pen, x, y, color) { pen.line([[x - 6, y - 4], [x, y], [x - 6, y + 4]], color, 1.5); }
  function envelope(s, P, xs, valueAt, color, { dash = [], width = 1.6, smoothPx = 8, period = Infinity, rangeAt = null } = {}) {
    const { pen } = s, cols = Math.max(2, Math.round(P.w));
    const span = (xs[1] - xs[0]) / cols;
    if (period / span >= smoothPx) {
      const pts = [];
      for (let c = 0; c <= cols * 4; c++) { const x = xs[0] + (c / 4) * span; pts.push([P.x + c / 4, P.Y(valueAt(x))]); }
      pen.line(pts, color, width, dash);
      return;
    }
    const hi = [], lo = [];
    for (let c = 0; c <= cols; c++) {
      let mn = Infinity, mx = -Infinity;
      if (rangeAt) [mn, mx] = rangeAt(xs[0] + (c - 0.5) * span, xs[0] + (c + 0.5) * span);
      else for (let j = 0; j <= 12; j++) { const v = valueAt(xs[0] + (c + j / 12 - 0.5) * span); mn = Math.min(mn, v); mx = Math.max(mx, v); }
      hi.push([P.x + c, P.Y(mx)]); lo.push([P.x + c, P.Y(mn)]);
    }
    if (dash.length) { pen.line(hi, color, width, dash); pen.line(lo, color, width, dash); return; }
    const { ctx } = s;
    ctx.save(); ctx.fillStyle = color; ctx.globalAlpha = 0.85; ctx.beginPath();
    hi.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    lo.reverse().forEach(([x, y]) => ctx.lineTo(x, y + 0.5));
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function frame(x, y, w, h, xs, ys) {
    return { x, y, w, h, xs, ys, X: v => x + (v - xs[0]) / (xs[1] - xs[0]) * w, Y: v => y + h - (Math.max(ys[0], Math.min(ys[1], v)) - ys[0]) / (ys[1] - ys[0]) * h };
  }
  function xAxis(s, P, ticks, title, yAt = P.y + P.h) {
    const { pen, c } = s;
    pen.line([[P.x, yAt], [P.x + P.w, yAt]], c.soft, 1);
    ticks.forEach(([v, label], i) => pen.text(label, Math.min(P.x + P.w - 4, Math.max(P.x + 4, P.X(v))), P.y + P.h + 15, { color: c.soft, size: 10, align: i === ticks.length - 1 && P.X(v) > P.x + P.w - 20 ? 'right' : i === 0 && P.X(v) < P.x + 20 ? 'left' : 'center' }));
    if (title) pen.text(title, P.x + P.w, P.y + P.h + 30, { color: c.soft, size: 10, align: 'right' });
  }
  function yTicks(s, P, ticks) { ticks.forEach(([v, label]) => s.pen.text(label, P.x - 6, P.Y(v) + 4, { color: s.c.soft, size: 10, align: 'right' })); }
  function title(s, text, x, y) { s.pen.text(text, x, y, { align: 'left', color: s.c.ink, size: 13, font: 'body', weight: 600 }); }

  const N1 = 65536, fft1 = makeFFT(N1), COS1 = Float64Array.from({ length: N1 }, (_, i) => Math.cos(2 * Math.PI * i / N1));
  const gainAt = (f, D, a) => Math.sqrt(Math.max(1e-12, 1 + 2 * a * Math.cos(2 * Math.PI * f * D / FS) + a * a));
  const gainRange = (D, a, log = false) => (f0, f1) => {
    const t0 = 2 * Math.PI * f0 * D / FS, t1 = 2 * Math.PI * f1 * D / FS, c0 = Math.cos(t0), c1 = Math.cos(t1);
    const TAU = 2 * Math.PI, hasTop = TAU * Math.ceil(t0 / TAU) <= t1, hasDip = Math.PI + TAU * Math.ceil((t0 - Math.PI) / TAU) <= t1;
    const cmax = hasTop ? 1 : Math.max(c0, c1), cmin = hasDip ? -1 : Math.min(c0, c1);
    const g = cv => Math.sqrt(Math.max(1e-12, 1 + 2 * a * cv + a * a));
    return log ? [Math.log(g(cmin)), Math.log(g(cmax))] : [g(cmin), g(cmax)];
  };
  const cepCache = new Map();
  function echoCepstrum(D, a) {
    const key = `${D}|${a}`;
    if (cepCache.has(key)) return cepCache.get(key);
    const logs = new Float64Array(N1);
    for (let k = 0; k < N1; k++) logs[k] = 0.5 * Math.log(Math.max(1e-12, 1 + 2 * a * COS1[(k * D) % N1] + a * a));
    const c = cepstrumOfLogs(fft1, logs);
    if (cepCache.size > 12) cepCache.clear();
    cepCache.set(key, c);
    return c;
  }
  const qRangeFor = D => [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 8000].find(r => r >= 3.3 * D) || 8000;

  const SWEEP_LEN = 4 * FS;
  const SWEEP = (() => { const x = new Float32Array(SWEEP_LEN); let ph = 0; for (let n = 0; n < SWEEP_LEN; n++) { x[n] = Math.cos(ph); ph += 2 * Math.PI * (4000 * n / SWEEP_LEN) / FS; } return x; })();

  const TARGET = 80;
  const a1 = { stage: 0, D: 4, a: 0.5, zoom: false, echo: true, pinned: null, sweepF: null };
  const zoomOK = () => a1.D >= 16;
  const narrowed = () => a1.D > TARGET;
  const xRange = () => (a1.zoom && zoomOK() ? [1000, Math.min(4000, 1000 + 4 * FS / a1.D)] : narrowed() ? [0, 20 * FS / a1.D] : [0, 4000]);

  const stage1 = K.stage($('a1-stage'), s => {
    const { c, w, pen } = s, phone = w < 560;
    const left = phone ? 40 : 52, pw = w - left - 14, ph = phone ? 108 : 112, gap = phone ? 176 : 172;
    const xs = xRange(), period = FS / a1.D;
    const G = frame(left, 30, pw, ph, xs, [0, 1.95]);
    const Lg = frame(left, 30 + gap, pw, ph, xs, [-2.45, 0.75]);
    const tick = f => (Number.isInteger(f) ? hz(f) : Number(f.toFixed(1)).toLocaleString('pt-BR'));
    const ticks = (a1.zoom && zoomOK() || narrowed() ? [xs[0], (xs[0] + xs[1]) / 2, xs[1]] : phone ? [0, 2000, 4000] : [0, 1000, 2000, 3000, 4000]).map(f => [f, tick(f)]);
    title(s, a1.zoom && zoomOK() || !narrowed() ? 'ganho, tom a tom' : `ganho, primeiras 20 ondulações: 0 a ${tick(xs[1])} Hz`, 0, 16);
    yTicks(s, G, [[0.5, '0,5'], [1, '1'], [1.5, '1,5']]);
    pen.line([[G.x, G.Y(1)], [G.x + G.w, G.Y(1)]], c.rule, 1);
    xAxis(s, G, ticks, 'tom (Hz)', G.Y(0));
    envelope(s, G, xs, f => gainAt(f, a1.D, a1.a), c.ink, { period, rangeAt: gainRange(a1.D, a1.a) });
    if (a1.pinned) envelope(s, G, xs, f => gainAt(f, a1.pinned.D, a1.pinned.a), c.input, { dash: [6, 4], width: 1.6, period: FS / a1.pinned.D, rangeAt: gainRange(a1.pinned.D, a1.pinned.a) });
    if (a1.stage >= 1) {
    title(s, 'log do ganho', 0, Lg.y - 14);
    yTicks(s, Lg, [[0, '0'], [-1, `${MINUS}1`], [-2, `${MINUS}2`]]);
    xAxis(s, Lg, ticks, 'tom (Hz)', Lg.Y(0));
    envelope(s, Lg, xs, f => Math.log(gainAt(f, a1.D, a1.a)), c.ink, { period, rangeAt: gainRange(a1.D, a1.a, true) });
    if (a1.pinned) envelope(s, Lg, xs, f => Math.log(gainAt(f, a1.pinned.D, a1.pinned.a)), c.input, { dash: [6, 4], width: 1.6, period: FS / a1.pinned.D, rangeAt: gainRange(a1.pinned.D, a1.pinned.a, true) });
    }
    if (a1.sweepF !== null && a1.sweepF >= xs[0] && a1.sweepF <= xs[1]) {
      const x = G.X(a1.sweepF);
      pen.line([[x, G.y], [x, G.y + G.h]], c.soft, 1.5, [2, 3]);
      if (a1.stage >= 1) pen.line([[x, Lg.y], [x, Lg.y + Lg.h]], c.soft, 1.5, [2, 3]);
      pen.dot(x, G.Y(gainAt(a1.sweepF, a1.D, a1.echo ? a1.a : 0)), 4, c.ink);
    }
    const Cy = 30 + 2 * gap;
    if (a1.stage < 1) return;
    title(s, phone ? 'cepstro do log acima' : 'cepstro: de quanto em quanto o log do ganho se repete', 0, Cy - 14);
    const Q = qRangeFor(a1.D), C = frame(left, Cy, pw, ph, [0, Q], [-0.25, 0.5]);
    yTicks(s, C, [[0.4, '0,4'], [0.2, '0,2'], [0, '0'], [-0.2, `${MINUS}0,2`]]);
    const div = phone ? 2 : Q === 8000 ? 4 : 5;
    xAxis(s, C, Array.from({ length: div + 1 }, (_, i) => [(Q * i) / div, hz((Q * i) / div)]), 'posição (amostras)', C.Y(0));
    const stemsOf = (cc, color, dash, peakD) => {
      for (let q = 1; q <= Q; q++) {
        const v = cc[q];
        if (Math.abs(v) < 0.004) continue;
        const x = C.X(q), isPeak = q === peakD;
        pen.line([[x, C.Y(0)], [x, C.Y(v)]], isPeak && !dash.length ? c.accent : color, isPeak ? 2.5 : 1.8, dash);
        if (dash.length) pen.ring(x, C.Y(v), 3.5, color, 1.5); else pen.dot(x, C.Y(v), isPeak ? 4.5 : 3, isPeak ? c.accent : color);
      }
    };
    const cc = echoCepstrum(a1.D, a1.a);
    stemsOf(cc, c.ink, [], a1.D);
    if (a1.pinned) stemsOf(echoCepstrum(a1.pinned.D, a1.pinned.a), c.input, [4, 3], -1);
    if (a1.a > 0) {
      const label = `pico em ${hz(a1.D)}`, x = C.X(a1.D), right = x + 8 + label.length * 6.6 < C.x + C.w;
      pen.text(label, right ? x + 8 : x - 8, C.Y(cc[a1.D]) + 4, { align: right ? 'left' : 'right', color: c.accentInk, size: 11 });
    }
  }, { height: w => (a1.stage < 1 ? 190 : w < 560 ? 546 : 540) });

  const sweepLoop = K.loop($('lab'), () => {
    if (!audio1.playing) return;
    const t = ((audio1.ctx.currentTime - audio1.startedAt) % audio1.duration + audio1.duration) % audio1.duration;
    a1.sweepF = 4000 * t / audio1.duration;
    stage1.redraw();
  });

  function a1Why() {
    const { D, a } = a1;
    if (a === 0) return 'Força 0: sem eco. O ganho é 1 em todos os tons, o log dele é 0 e o cepstro fica vazio.';
    const parts = [];
    if (D === 1) parts.push('Atraso 1: uma ondulação ocupa 8.000 Hz, então entre 0 e 4.000 Hz aparece só metade dela, com o ganho alto nos tons graves e baixo nos agudos.');
    else if (D === 2) parts.push('Atraso 2: um pico em 0 Hz, um vale em 2.000 Hz e o pico seguinte bem no limite de Nyquist, 4.000 Hz.');
    else if (D <= 40) parts.push(`Um pico a cada ${perText(D)} Hz: ${D % 2 ? `${K.local((D / 2).toFixed(1))}` : D / 2} ondulações entre 0 e 4.000 Hz.`);
    else parts.push(`Um pico a cada ${perText(D)} Hz: ${hz(Math.floor(D / 2))} ondulações abaixo do limite de Nyquist, 4.000 Hz${narrowed() ? ', tantas que os gráficos mostram só as primeiras 20' : ''}.`);
    if (a1.stage >= 2) {
      const up = Math.log(1 + a), down = Math.log(1 - a);
      parts.push(`No log, os picos chegam a ${fmt(up)} e os vales descem até ${fmt(down)}${a >= 0.7 ? ', ou seja, os vales descem muito mais do que os picos sobem' : ''}.`);
    }
    parts.push(`O pico alto do cepstro está na posição ${hz(D)}, que é o atraso.`);
    if (D === 2400) parts.push('Aqui o controle chega ao fim.');
    if (a1.stage === 1) parts.push('O controle de força abre depois da pergunta que está acima dos gráficos.');
    return parts.join(' ');
  }
  function a1Compare() {
    const p = a1.pinned, name = q => `atraso de ${samples(q.D)}, força ${K.local(q.a.toFixed(2))}`;
    if (p.D === a1.D && p.a === a1.a) return `Fixado: ${name(p)}. Mexa num controle para comparar.`;
    let tail;
    if (p.a === a1.a) {
      const r = a1.D / p.D;
      const ratio = Number.isInteger(r) ? `${r} vezes` : Number.isInteger(1 / r) ? `${1 / r} vezes` : `${K.local((r >= 1 ? r : 1 / r).toFixed(2))} vezes`;
      tail = r > 1 ? `O atraso foi multiplicado por ${ratio.replace(' vezes', '')}: os picos ficaram ${ratio} mais juntos, e o pico do cepstro foi ${ratio} mais longe.` : `O atraso foi dividido por ${ratio.replace(' vezes', '')}: os picos ficaram ${ratio} mais afastados, e o pico do cepstro chegou ${ratio} mais perto de 0.`;
    } else if (p.D === a1.D) {
      tail = `O atraso é o mesmo, então os picos da ondulação não mudam de lugar e o pico do cepstro continua em ${hz(a1.D)}. ${a1.a > p.a ? 'Com mais força, os vales descem muito mais do que os picos sobem, e os piquinhos crescem.' : 'Com menos força, a ondulação fica mais rasa, e os piquinhos são os primeiros a encolher.'}`;
    } else tail = 'Os dois mudaram: o atraso decide onde ficam os picos do ganho e o pico do cepstro, e a força decide o tamanho deles.';
    return `Fixado: ${name(p)}. Agora: ${name(a1)}. ${tail}`;
  }
  let a1Queued = 0;
  function a1Render() {
    a1Queued = 0;
    $('a1-delay').value = a1.D; $('a1-delay-out').textContent = samples(a1.D);
    $('a1-strength').value = a1.a; $('a1-strength-out').textContent = K.local(a1.a.toFixed(2));
    const free = a1.stage >= 2;
    ['a1-play', 'a1-echo', 'a1-pin', 'a1-strength'].forEach(id => { $(id).disabled = !free; });
    $('a1-minus').disabled = a1.D <= 1; $('a1-plus').disabled = a1.D >= 2400;
    $('a1-half').disabled = a1.D <= 1; $('a1-double').disabled = a1.D * 2 > 2400;
    $('a1-zoom').disabled = !free || !zoomOK();
    $('a1-zoom').title = zoomOK() ? '' : 'Precisa de um atraso de pelo menos 16 amostras';
    $('a1-zoom').setAttribute('aria-pressed', String(a1.zoom && zoomOK()));
    $('a1-echo').setAttribute('aria-pressed', String(a1.echo));
    $('a1-key-pin').hidden = !a1.pinned; $('a1-key-peak').hidden = a1.stage < 1; $('a1-key-sweep').hidden = !audio1.playing || reducedNow();
    const res = $('a1-result');
    res.textContent = `atraso de ${samples(a1.D)} (${ms(a1.D)}) · força ${K.local(a1.a.toFixed(2))}`;
    if (a1.stage >= 1) res.append(` · picos do ganho a cada ${perText(a1.D)} Hz`);
    if (a1.stage >= 1 && a1.a > 0) { const sp = document.createElement('span'); sp.className = 'changed'; sp.textContent = ` · pico do cepstro em ${hz(a1.D)}`; res.append(sp); }
    $('a1-why').textContent = a1.stage >= 1 ? a1Why() : a1.D === 4 ? 'Este é o eco miudinho, com duas ondulações entre 0 e 4.000 Hz. Mude o atraso.' : a1.D < TARGET ? 'Ainda não: os picos continuam a mais de 100 Hz um do outro.' : 'Ainda não: agora os picos estão a menos de 100 Hz um do outro.';
    $('a1-compare').hidden = !a1.pinned;
    if (a1.pinned) $('a1-compare').textContent = a1Compare();
    $('a1-stage').setAttribute('aria-label', a1.stage < 1 ? `O ganho do eco em função do tom, atraso de ${samples(a1.D)}.` : `Atraso de ${samples(a1.D)}, força ${K.local(a1.a.toFixed(2))}: o ganho vai de ${fmt(Math.abs(1 - a1.a))} a ${fmt(1 + a1.a)}, com um pico a cada ${perText(a1.D)} Hz${a1.a > 0 ? `; o pico mais alto do cepstro está na posição ${hz(a1.D)}` : ''}.`);
    stage1.redraw();
    if (audio1.playing) audio1.refresh();
    $('a1-now').textContent = now1();
  }
  const a1Schedule = () => { if (!a1Queued) a1Queued = requestAnimationFrame(a1Render); };

  function render1() {
    const { D, a } = a1, out = new Float32Array(SWEEP_LEN), on = a1.echo ? a : 0, scale = 0.9 / (1 + on);
    for (let n = 0; n < SWEEP_LEN; n++) out[n] = scale * (SWEEP[n] + on * SWEEP[(n - D + SWEEP_LEN) % SWEEP_LEN]);
    return out;
  }
  function now1() {
    if (!audio1.playing) return 'Sem tocar.';
    if (!a1.echo) return 'Tocando a varredura, de 0 a 4.000 Hz em 4 segundos, sem eco: o volume não muda.';
    const apart = Math.round(a1.D / 8);
    const heard = a1.D <= 4 ? 'o volume cresce e diminui devagar' : a1.D <= 160 ? 'o volume fica oscilando' : a1.D <= 640 ? 'o volume oscila tão depressa que vira um zumbido' : `dois assobios sobem juntos, e o do eco fica cerca de ${hz(apart)} Hz abaixo do outro`;
    return `Tocando a varredura com eco, atraso de ${samples(a1.D)}: ${heard}.`;
  }
  const audio1 = K.player({ rate: FS, gain: 0.3, onChange: on => {
    $('a1-play').textContent = on ? 'Parar' : 'Tocar a varredura';
    if (on) sweepLoop.start(); else { sweepLoop.stop(); a1.sweepF = null; stage1.redraw(); }
    $('a1-key-sweep').hidden = !on || reducedNow();
    $('a1-now').textContent = now1();
  } });

  const show1 = K.hold($('lab'));
  const askBox = () => { const d = document.createElement('div'); $('a1-ask').append(d); return d; };
  function askStrength() {
    K.ask(askBox(), {
      question: 'Apareceram dois gráficos novos. Imagine que você aumenta a força de 0,5 para 0,9. O que acontece no log do ganho?',
      options: [['same', 'Os picos sobem o mesmo tanto que os vales descem'], ['dips', 'Os vales descem muito mais do que os picos sobem'], ['peaks', 'Os picos sobem muito mais do que os vales descem']],
      right: 'dips',
      hints: {
        same: 'No ganho é assim mesmo: os picos vão de 1,5 para 1,9 e os vales de 0,5 para 0,1. Agora tire o log de 0,1.',
        peaks: 'Os picos vão de 1,5 para 1,9 e os vales de 0,5 para 0,1. Qual dessas mudanças é maior no log?',
      },
      explain: 'Os picos do ganho vão de 1,5 para 1,9, e os vales de 0,5 para 0,1. No log, os picos só chegam a 0,64, mas os vales descem até −2,30. Olhe também o cepstro: os piquinhos depois do pico alto cresceram. Agora todos os controles são seus.',
      onSolved: () => { a1.stage = 2; a1.a = 0.9; show1('free'); a1Render(); },
      focusAfter: () => $('a1-strength'),
    });
  }
  const task = document.createElement('div');
  task.innerHTML = '<p class="k-q">Os picos do seu eco miudinho estão a 2.000 Hz um do outro. Mude o atraso até ficarem a 100 Hz.</p><div class="row"><button type="button" class="quiet">Mostre o atraso</button></div><p class="k-feedback" tabindex="-1" aria-live="polite"></p>';
  $('a1-ask').append(task);
  function solveTask(shown) {
    a1.stage = 1;
    task.querySelector('.row').hidden = true;
    task.querySelector('.k-feedback').textContent = `${shown ? 'O atraso é de' : 'Você achou:'} ${TARGET} amostras, porque 8.000 ÷ 100 = ${TARGET}.`;
    show1('strength');
    askStrength();
    stage1.resize();
  }
  task.querySelector('button').addEventListener('click', () => { a1.D = TARGET; solveTask(true); a1Render(); task.querySelector('.k-feedback').focus(); });

  const setDelay = D => { a1.D = Math.max(1, Math.min(2400, D)); if (!zoomOK()) a1.zoom = false; if (a1.stage === 0 && a1.D === TARGET) solveTask(false); a1Schedule(); };
  $('a1-minus').addEventListener('click', () => setDelay(a1.D - 1));
  $('a1-plus').addEventListener('click', () => setDelay(a1.D + 1));
  $('a1-delay').addEventListener('input', () => setDelay(Number($('a1-delay').value)));
  $('a1-strength').addEventListener('input', () => { a1.a = Number($('a1-strength').value); a1Schedule(); });
  $('a1-half').addEventListener('click', () => setDelay(Math.max(1, Math.round(a1.D / 2))));
  $('a1-double').addEventListener('click', () => setDelay(a1.D * 2));
  $('a1-zoom').addEventListener('click', () => { a1.zoom = !a1.zoom; a1Render(); });
  $('a1-echo').addEventListener('click', () => { a1.echo = !a1.echo; a1Render(); });
  $('a1-pin').addEventListener('click', () => { a1.pinned = { D: a1.D, a: a1.a }; a1Render(); });
  $('a1-play').addEventListener('click', () => (audio1.playing ? audio1.stop() : audio1.play(render1)));
  $('a1-reset').addEventListener('click', () => {
    audio1.stop();
    Object.assign(a1, { D: a1.stage >= 1 ? TARGET : 4, a: a1.stage >= 2 ? 0.9 : 0.5, zoom: false, echo: true, pinned: null });
    a1Render(); $('a1-reset').focus();
  });
  K.reduced.addEventListener('change', a1Render);
  a1Render();

  const N2 = 8192, fft2 = makeFFT(N2);
  const HANN = Float64Array.from({ length: N2 }, (_, n) => 0.5 - 0.5 * Math.cos(2 * Math.PI * n / N2));
  const RAW = K.wav(window.LESSON_CALL);
  const PEAK = RAW.reduce((m, v) => Math.max(m, Math.abs(v)), 1e-6);
  const VOICE = Float64Array.from(RAW, v => v / PEAK);
  const STARTS = [];
  for (let s = 0; s + N2 <= VOICE.length; s += N2) STARTS.push(s);
  function cepstrumOf(x) {
    const total = new Float64Array(N2);
    for (const start of STARTS) {
      const re = new Float64Array(N2), im = new Float64Array(N2);
      for (let n = 0; n < N2; n++) re[n] = x[start + n] * HANN[n];
      fft2(re, im);
      let top = 0;
      for (let k = 0; k < N2; k++) { re[k] = Math.hypot(re[k], im[k]); top = Math.max(top, re[k]); }
      for (let k = 0; k < N2; k++) total[k] += Math.log(Math.max(re[k], top * 1e-6)) / STARTS.length;
    }
    return cepstrumOfLogs(fft2, total);
  }
  const echoed = (x, D, a) => { const y = new Float64Array(x.length); for (let n = 0; n < x.length; n++) y[n] = x[n] + (n >= D ? a * x[n - D] : 0); return y; };
  function cancel(x, D, s, mode) {
    const y = new Float64Array(x.length);
    if (mode === 'feedback') for (let n = 0; n < x.length; n++) y[n] = x[n] - (n >= D ? s * y[n - D] : 0);
    else for (let n = 0; n < x.length; n++) y[n] = x[n] - (n >= D ? s * x[n - D] : 0);
    return y;
  }
  const tallestFrom = (c, lo = 101) => { let b = lo; for (let q = lo; q < N2 / 2; q++) if (c[q] > c[b]) b = q; return b; };
  const C0 = cepstrumOf(VOICE);

  const DONE = 0.01, r2 = v => Math.round(v * 100) / 100;
  function fair(D, a, heard) {
    const c = cepstrumOf(heard), guess = r2(2 * c[D]), left = s => Math.abs(cepstrumOf(cancel(heard, D, s, 'feedback'))[D]);
    return tallestFrom(c) === D && guess <= a - 0.04 && left(guess) >= DONE && [a - 0.01, a, a + 0.01].every(s => left(r2(s)) < DONE);
  }
  function newCase(avoid) {
    for (let i = 0; i < 400; i++) {
      const D = 400 + Math.floor(Math.random() * 2001), a = r2(0.3 + Math.random() * 0.4);
      if (Math.abs(D - 2000) < 60 || Math.abs(C0[D]) >= 0.005 || (avoid && Math.abs(D - avoid) < 150)) continue;
      const heard = echoed(VOICE, D, a);
      if (fair(D, a, heard)) return { D, a, heard };
    }
    return { D: 1200, a: 0.5, heard: echoed(VOICE, 1200, 0.5) };
  }
  const START2 = { D: 2000, s: 0, mode: 'feedback' };
  const a2 = { ...START2, out: 'clean', unlocked: false, solved: false, firstDone: false, hidden: null, cache: null, round: 0 };
  function loadCase() {
    a2.hidden = newCase(a2.hidden && a2.hidden.D);
    a2.cache = null;
  }
  loadCase();
  function current() {
    const key = `${a2.D}|${a2.s}|${a2.mode}|${a2.hidden.D}|${a2.hidden.a}`;
    if (a2.cache && a2.cache.key === key) return a2.cache;
    const out = a2.s === 0 ? a2.hidden.heard : cancel(a2.hidden.heard, a2.D, a2.s, a2.mode);
    a2.cache = { key, out, c: cepstrumOf(out) };
    return a2.cache;
  }

  const stage2 = K.stage($('a2-stage'), s => {
    const { c, w, pen } = s, phone = w < 560, left = phone ? 40 : 52, pw = w - left - 14;
    const P = frame(left, 28, pw, phone ? 150 : 160, [0, N2 / 2], [-0.2, 0.4]);
    const cur = current(), cc = cur.c;
    title(s, 'cepstro do que o cancelador deixa passar', 0, 14);
    pen.rect(P.x, P.y, P.X(100) - P.x, P.h, c.paper2);
    yTicks(s, P, [[0.4, '0,4'], [0.2, '0,2'], [0, '0'], [-0.2, `${MINUS}0,2`]]);
    xAxis(s, P, (phone ? [0, 2000, 4000] : [0, 1000, 2000, 3000, 4000]).map(v => [v, hz(v)]), 'quefrência (amostras; 8.000 é 1 s)', P.Y(0));
    const cols = Math.round(P.w), hi = [], lo = [];
    for (let i = 0; i < cols; i++) {
      const q0 = Math.max(1, Math.floor(i / cols * (N2 / 2))), q1 = Math.max(q0 + 1, Math.floor((i + 1) / cols * (N2 / 2)));
      let mn = Infinity, mx = -Infinity;
      for (let q = q0; q < q1; q++) { mn = Math.min(mn, cc[q]); mx = Math.max(mx, cc[q]); }
      hi.push([P.x + i, P.Y(mx)]); lo.push([P.x + i, P.Y(mn)]);
    }
    const { ctx } = s;
    ctx.save(); ctx.fillStyle = c.ink; ctx.beginPath();
    hi.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    lo.reverse().forEach(([x, y]) => ctx.lineTo(x, y + 0.8));
    ctx.closePath(); ctx.fill(); ctx.restore();
    if (!a2.unlocked) return;
    const lx = P.X(a2.D);
    const near = Math.max(0, ...[-2, -1, 0, 1, 2].map(i => cc[a2.D + i] || 0));
    pen.line([[lx, P.y], [lx, P.Y(near) - 8]], c.input, 2);
    pen.line([[lx, P.Y(0) + 8], [lx, P.y + P.h]], c.input, 2);
    const span = 40, Z = frame(left, P.y + P.h + (phone ? 74 : 70), pw, phone ? 110 : 100, [a2.D - span - 0.5, a2.D + span + 0.5], [-0.2, 0.4]);
    title(s, phone ? 'de perto, em volta do seu atraso' : 'de perto, em volta do seu atraso, uma haste por amostra', 0, Z.y - 14);
    yTicks(s, Z, [[0.2, '0,2'], [0, '0']]);
    pen.line([[Z.x, Z.Y(0)], [Z.x + Z.w, Z.Y(0)]], c.soft, 1);
    for (let q = a2.D - span; q <= a2.D + span; q++) {
      if (q < 1 || q >= N2 / 2) continue;
      const x = Z.X(q), mine = q === a2.D;
      pen.line([[x, Z.Y(0)], [x, Z.Y(cc[q])]], mine ? c.input : c.ink, mine ? 2.5 : 1.4);
      pen.dot(x, Z.Y(cc[q]), mine ? 4 : 2.2, mine ? c.input : c.ink);
    }
    [a2.D - span, a2.D, a2.D + span].forEach((q, i) => { if (q >= 0) pen.text(hz(q), Z.X(q), Z.y + Z.h + 15, { color: i === 1 ? c.input : c.soft, size: 10, align: i === 0 ? 'left' : i === 2 ? 'right' : 'center' }); });
  }, { height: w => (a2.unlocked ? (w < 560 ? 420 : 400) : (w < 560 ? 230 : 236)) });

  function a2Eval() {
    const cur = current(), H = a2.hidden, cD = cur.c[H.D];
    const delayOK = a2.D === H.D, small = Math.abs(cD) < DONE;
    return { cur, H, cD, delayOK, small, solved: a2.unlocked && delayOK && a2.mode === 'feedback' && a2.s > 0 && small };
  }
  function a2Message(e) {
    const { H, cD, delayOK, cur } = e, mine = cur.c[a2.D];
    if (e.solved) {
      const head = `Consertado. O eco tinha ${samples(H.D)} de atraso, ou ${sec(H.D)}, e o seu cancelador subtrai, com força ${K.local(a2.s.toFixed(2))}, uma cópia da própria saída atrasada desse mesmo tanto. Em ${hz(H.D)}, o cepstro agora está abaixo de 0,010, tão plano quanto o da voz sozinha.`;
      return a2.round === 0 ? `${head} As palavras de quem está lá longe chegam uma vez só, e os chamados sobre a rede parceira param.` : head;
    }
    if (a2.s === 0) {
      if (delayOK) return 'O marcador do atraso está em cima do pico. O cancelador continua desligado, então dê força a ele, começando com mais ou menos o dobro do valor do pico.';
      return 'Com força 0, o cancelador está desligado, e esta é a ligação como chegou. Ache o pico mais alto depois da quefrência 100 e leve o marcador do atraso até ele. A faixa de baixo mostra de perto as quefrências em volta do seu atraso, uma haste por amostra.';
    }
    if (!delayOK) {
      const d = a2.D - H.D;
      const own = ` Além disso, o seu cancelador está criando um eco novo em ${hz(a2.D)}${mine < -DONE ? `, que é o vale embaixo do seu marcador (${fmt(mine)})` : ''}.`;
      if (Math.abs(d) <= 5) return `Quase: você errou por poucas amostras. O eco continua lá, e o seu marcador está um pouco ${d < 0 ? 'antes' : 'depois'} dele. Use a vista de perto e os botões −1 e +1.${own}`;
      return d < 0 ? `O atraso está curto demais: o pico do eco está depois do seu marcador, então o cancelador subtrai na hora errada.${own}` : `O atraso está longo demais: o pico do eco está antes do seu marcador, então o cancelador subtrai na hora errada.${own}`;
    }
    if (a2.mode === 'feedforward' && Math.abs(cD) < DONE) {
      const where = 2 * H.D < N2 / 2 ? ` (${fmt(cur.c[2 * H.D])} em ${hz(2 * H.D)})` : ' (depois da ponta direita do gráfico, então só dá para perceber ouvindo)';
      return `O eco em ${hz(H.D)} sumiu, mas apareceu um segundo eco em 2D${where}, porque você está subtraindo o sinal ouvido, com eco e tudo. Em vez disso, subtraia uma cópia atrasada do limpo.`;
    }
    if (cD >= DONE) return `O eco continua em D: o cepstro marca ${fmt(cD, 3)} no seu atraso, e precisa ficar abaixo de 0,010. Aumente a força.`;
    return `O pico em D virou um vale, ${fmt(cD, 3)}, porque você está subtraindo mais eco do que a ligação tem. Diminua a força.`;
  }
  let a2Queued = 0;
  function a2Render() {
    a2Queued = 0;
    const e = a2Eval();
    $('a2-task').textContent = a2.round === 0
      ? 'Esta é uma ligação da rede parceira. Ela tem um eco, mas você não sabe o atraso nem a força dele. O gráfico vem da média do espectro em log da ligação inteira, bloco por bloco. O cancelador vem ajustado nas 2.000 amostras da lição 2 e desligado. Leia o atraso no cepstro, ajuste o cancelador e aumente a força até o pico sumir.'
      : 'Outra ligação, por outro caminho, com um atraso e uma força novos e escondidos. O serviço é o mesmo.';
    $('a2-delay').value = a2.D; $('a2-delay-out').textContent = `${samples(a2.D)}, ${sec(a2.D)}`;
    $('a2-strength').value = a2.s; $('a2-strength-out').textContent = K.local(a2.s.toFixed(2));
    ['a2-delay', 'a2-minus', 'a2-plus', 'a2-strength', 'a2-play'].forEach(id => { $(id).disabled = !a2.unlocked; });
    document.querySelectorAll('[data-mode]').forEach(b => { b.disabled = !a2.unlocked; b.setAttribute('aria-pressed', String(b.dataset.mode === a2.mode)); });
    document.querySelectorAll('[data-out]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.out === a2.out)));
    const res = $('a2-result');
    if (a2.unlocked) {
      res.textContent = `atraso de ${samples(a2.D)} · força ${K.local(a2.s.toFixed(2))} · subtraindo o ${a2.mode === 'feedback' ? 'limpo' : 'ouvido'} · cepstro no seu atraso `;
      const sp = document.createElement('span'); sp.className = e.solved ? '' : 'changed'; sp.textContent = fmt(e.cur.c[a2.D], 3); res.append(sp);
      $('a2-why').textContent = a2Message(e);
    } else {
      res.textContent = `atraso de ${samples(a2.D)} · força ${K.local(a2.s.toFixed(2))}`;
      $('a2-why').textContent = 'Responda à pergunta acima para liberar o cancelador.';
    }
    a2.solved = e.solved;
    $('a2-another').hidden = !a2.solved;
    if (a2.solved && !a2.firstDone) { a2.firstDone = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' })); }
    $('a2-stage').setAttribute('aria-label', a2.unlocked ? `Cepstro da saída do cancelador, da quefrência 0 à 4.096, em amostras, com o marcador do atraso em ${hz(a2.D)}, onde ele marca ${fmt(e.cur.c[a2.D])}.` : 'Cepstro da ligação como chegou, da quefrência 0 à 4.096, em amostras.');
    stage2.redraw();
    if (audio2.playing) audio2.refresh();
    $('a2-now').textContent = now2();
  }
  const a2Schedule = () => { if (!a2Queued) a2Queued = requestAnimationFrame(a2Render); };
  function render2() {
    const x = a2.out === 'heard' ? a2.hidden.heard : current().out;
    let p = 0;
    for (let n = 0; n < x.length; n++) p = Math.max(p, Math.abs(x[n]));
    const g = 0.9 / Math.max(p, 1e-6), y = new Float32Array(x.length + FS / 2);
    for (let n = 0; n < x.length; n++) y[n] = x[n] * g;
    return y;
  }
  function now2() {
    if (!audio2.playing) return 'Sem tocar.';
    if (a2.out === 'heard') return 'Tocando a ligação como chegou: cada palavra, seguida do eco dela.';
    if (a2.s === 0) return 'Tocando a saída do cancelador. Ele está desligado, então o que toca é a ligação como chegou.';
    return `Tocando a saída do cancelador: atraso de ${samples(a2.D)}, força ${K.local(a2.s.toFixed(2))}, subtraindo o ${a2.mode === 'feedback' ? 'limpo' : 'ouvido'}.`;
  }
  const audio2 = K.player({ rate: FS, gain: 0.3, onChange: on => { $('a2-play').textContent = on ? 'Parar' : 'Tocar'; $('a2-now').textContent = now2(); } });

  function a2Ask() {
    $('a2-ask').replaceChildren();
    if (a2.round > 0) { a2.unlocked = true; return; }
    const q = document.createElement('div');
    $('a2-ask').append(q);
    K.ask(q, {
      question: 'Antes de mexer no cancelador: digamos que você acerte o atraso, mas exagere na força, 0,9 para um eco de 0,5. O que o cepstro vai mostrar no atraso?',
      options: [['smaller', 'Um pico menor'], ['nothing', 'Nada, porque o eco sumiu'], ['dip', 'Um vale abaixo de zero'], ['twice', 'Só um pico no dobro do atraso']],
      right: 'dip',
      hints: {
        smaller: 'Um pico menor quer dizer que sobrou um pouco de eco. É isso que acontece quando você subtrai mais do que existe?',
        nothing: 'Só não sobra nada quando você subtrai exatamente o tanto de eco que existe.',
        twice: 'Uma força errada deixa mesmo uma sobra pequena mais adiante. Mas olhe primeiro o próprio atraso, onde você tirou mais do que havia.',
      },
      explain: 'Se você subtrai mais eco do que a ligação tem, sobra um eco ao contrário, e o pico vira um vale. Um vale no seu atraso quer dizer que você passou do ponto. Agora ajuste o cancelador.',
      onSolved: () => { a2.unlocked = true; stage2.resize(); a2Render(); },
      focusAfter: () => $('a2-delay'),
    });
  }

  $('a2-delay').addEventListener('input', () => { a2.D = Number($('a2-delay').value); a2Schedule(); });
  $('a2-minus').addEventListener('click', () => { a2.D = Math.max(1, a2.D - 1); a2Render(); });
  $('a2-plus').addEventListener('click', () => { a2.D = Math.min(3000, a2.D + 1); a2Render(); });
  $('a2-strength').addEventListener('input', () => { a2.s = Number($('a2-strength').value); a2Schedule(); });
  document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { a2.mode = b.dataset.mode; a2Render(); }));
  document.querySelectorAll('[data-out]').forEach(b => b.addEventListener('click', () => { a2.out = b.dataset.out; a2Render(); }));
  $('a2-play').addEventListener('click', () => (audio2.playing ? audio2.stop() : audio2.play(render2)));
  $('a2-another').addEventListener('click', () => {
    audio2.stop();
    a2.round += 1;
    loadCase();
    Object.assign(a2, START2, { solved: false });
    a2Ask(); a2Render(); $('a2-delay').focus();
  });
  $('a2-reset').addEventListener('click', () => {
    audio2.stop();
    Object.assign(a2, START2, { out: 'clean', solved: false });
    a2Render(); $('a2-reset').focus();
  });
  $('start-act2').addEventListener('click', () => {
    audio1.stop();
    $('start-act2').hidden = true; $('lab2').hidden = false;
    stage2.resize(); a2Render();
    ($('lab2').querySelector('.k-ask button') || $('a2-delay')).focus();
  });
  a2Ask(); a2Render();
})();
