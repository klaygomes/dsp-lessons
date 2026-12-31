(() => {
  const K = window.Kit, FS = 16000, RATE = 8000, PI = Math.PI;
  const { fmt, hz, MINUS } = K;
  const hI = m => (m === 0 ? 0.5 : Math.sin(PI * m / 2) / (PI * m));
  const WEIGHT = {
    rect: () => 1,
    hamming: (m, N) => 0.54 + 0.46 * Math.cos(2 * PI * m / (N - 1)),
  };
  const NAME = { rect: 'truncamento simples', hamming: 'Hamming' };
  const Name = k => NAME[k][0].toUpperCase() + NAME[k].slice(1);
  const f3 = v => fmt(v, 3);
  const pct = v => `${K.local((v * 100).toFixed(2))}%`;
  const pct1 = v => `${K.local((v * 100).toFixed(1))}%`;
  const odd = v => Math.round((v - 1) / 2) * 2 + 1;

  const coeffs = (kind, N) => Float64Array.from({ length: (N - 1) / 2 + 1 }, (_, m) => hI(m) * WEIGHT[kind](m, N));
  const gainAt = (c, f) => { const t = 2 * PI * f / FS; let s = c[0]; for (let m = 1; m < c.length; m++) s += 2 * c[m] * Math.cos(t * m); return s; };

  const cache = new Map();
  function analyse(kind, N, P) {
    const key = `${kind}:${N}:${P}`;
    if (cache.has(key)) return cache.get(key);
    const c = coeffs(kind, N), S = FS / 2 - P;
    const curve = Float64Array.from({ length: 1001 }, (_, i) => gainAt(c, i * 8));
    let vb = 0, fb = 0, gh = 0, fg = 0;
    for (let f = 0; f <= P; f++) { const e = Math.abs(gainAt(c, f) - 1); if (e > vb) { vb = e; fb = f; } }
    for (let f = S; f <= FS / 2; f++) { const e = Math.abs(gainAt(c, f)); if (e > gh) { gh = e; fg = f; } }
    let peak = -1, peakF = 0;
    for (let f = 0; f <= 4000; f += 2) { const v = gainAt(c, f); if (v > peak) { peak = v; peakF = f; } }
    for (let f = Math.max(0, peakF - 2); f <= Math.min(4000, peakF + 2); f += 0.25) { const v = gainAt(c, f); if (v > peak) { peak = v; peakF = f; } }
    let dip = 2, dipF = 4000;
    for (let f = 4000; f <= FS / 2; f += 2) { const v = gainAt(c, f); if (v < dip) { dip = v; dipF = f; } }
    for (let f = Math.max(4000, dipF - 2); f <= Math.min(FS / 2, dipF + 2); f += 0.25) { const v = gainAt(c, f); if (v < dip) { dip = v; dipF = f; } }
    let edgeLo = null, edgeHi = null;
    for (let f = 0; f <= 4000; f++) if (Math.abs(gainAt(c, f) - 1) > 0.01) { edgeLo = f - 1; break; }
    for (let f = 4000; f <= FS / 2; f++) if (Math.abs(gainAt(c, f)) < 0.01) { edgeHi = f; break; }
    peakF = Math.round(peakF); dipF = Math.round(dipF);
    const a = { c, N, kind, P, curve, vb, fb, gh, fg, peak, peakF, dip, dipF, edgeLo, edgeHi, at: f => gainAt(c, f) };
    if (cache.size > 400) cache.clear();
    cache.set(key, a);
    return a;
  }

  function envelope(a) {
    if (a.env) return a.env;
    const g = Float64Array.from({ length: 1001 }, (_, i) => Math.abs(a.at(4000 + 4 * i)));
    a.env = Float64Array.from(g, (_, i) => { let m = 0; for (let j = Math.max(0, i - 4); j <= Math.min(1000, i + 4); j++) m = Math.max(m, g[j]); return m; });
    return a.env;
  }

  let sweep = null;
  const sweepAt16k = () => sweep || (sweep = Float32Array.from({ length: 10 * FS }, (_, n) => { const t = n / FS; return 0.9 * Math.sin(2 * PI * (4000 * t + 200 * t * t)); }));
  function render8k(a, on) {
    const x = sweepAt16k(), out = new Float32Array(x.length / 2);
    if (!on) { for (let j = 0; j < out.length; j++) out[j] = x[2 * j]; return out; }
    const M = a.c.length - 1, h = Float64Array.from({ length: 2 * M + 1 }, (_, k) => a.c[Math.abs(k - M)]);
    for (let j = 0; j < out.length; j++) {
      const n = 2 * j; let s = 0;
      for (let k = 0, top = Math.min(h.length - 1, n); k <= top; k++) s += h[k] * x[n - k];
      out[j] = s;
    }
    return out;
  }

  const CASES = [
    { P: 3700, tol: 0.1, budget: 31, start: ['hamming', 15], band: 'Faixa mantida', text: 'O primeiro da fila é o interfone da doca de carga. Ele só carrega avisos gritados, então perdoa bastante.\n\nMantenha de 0 a 3.700 Hz com erro de no máximo 10%. Todo tom acima de 4.300 Hz iria parar ali dentro, então ele tem que ficar abaixo de 10% (−20 dB).\n\nO chip dele é minúsculo, 31 coeficientes no máximo. Alguém já carregou um filtro de Hamming de 15.' },
    { P: 3400, tol: 0.01, budget: 47, start: ['rect', 31], band: 'Faixa da voz', text: 'Agora é a sua linha.\n\nDeixe passar a faixa da voz, de 0 a 3.400 Hz, com erro de no máximo 1%, e remova todo tom acima de 4.600 Hz até sobrar menos de 1%, com no máximo 47 coeficientes.\n\nPor enquanto, a varredura passa pelo truncamento simples de 31 da lição 5.' },
    { P: 3500, tol: 0.01, budget: 63, start: ['rect', 31], band: 'Faixa mantida', again: 'a segunda ponte de banda larga', text: 'Entra na fila uma segunda ponte de banda larga. Os telefones dela carregam tons até 3.500 Hz, então o serviço é este: deixar passar de 0 a 3.500 Hz com erro de no máximo 1% e remover até sobrar menos de 1% todo tom acima de 4.500 Hz, que iria parar abaixo de 3.500 Hz. O chip dela aguenta 63 coeficientes.' },
    { P: 3600, tol: 0.1, budget: 33, start: ['hamming', 13], band: 'Faixa mantida', again: 'a central dos walkie-talkies', text: 'Entra na fila a central de walkie-talkies do galpão. Os rádios dela carregam até 3.600 Hz, e ela perdoa erros e vazamentos de até 10%: a faixa pode errar em 10%, e todo tom acima de 4.400 Hz tem que ficar abaixo de 10%. O chip dela aguenta 33 coeficientes.' },
    { P: 3000, tol: 0.01, budget: 27, start: ['rect', 21], band: 'Faixa mantida', again: 'o velho enlace de rádio', text: 'Entra na fila um velho enlace de rádio. Os aparelhos dele só carregam até 3.000 Hz, então tudo acima de 5.000 Hz tem que sumir, até sobrar menos de 1%, e a faixa tem que ficar com erro de no máximo 1%. O chip dele é minúsculo: 27 coeficientes no máximo.' },
    { P: 3200, tol: 0.01, budget: 39, start: ['rect', 31], band: 'Faixa mantida', again: 'a central do hotel', text: 'Entra na fila a central de um hotel. A faixa dela vai até 3.200 Hz e tem que ficar com erro de no máximo 1%, então tudo acima de 4.800 Hz precisa sumir, até sobrar menos de 1%. O chip dela aguenta 39 coeficientes.' },
  ];

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('fir-lab').content.cloneNode(true));
    const uid = `${host.id}-`;
    const $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore';
    const st = { kind: explore ? 'rect' : CASES[0].start[0], N: explore ? 31 : CASES[0].start[1], unlocked: false, pinned: null, db: !explore, on: true, caseIx: 0, solved: false, t: null };
    const job = () => (explore ? { P: 3400, tol: 0.01, budget: 255, band: 'Faixa da voz' } : CASES[st.caseIx]);
    const lim = () => `${Math.round(job().tol * 100)}%`;
    const now = () => analyse(st.kind, st.N, job().P);
    const code = K.code($('code'), explore
      ? ['M = {M}  # o comprimento é 2 * M + 1', 'h = [ideal(n) for n in range(-M, M + 1)]']
      : ['M = {M}  # o comprimento é 2 * M + 1', 'h = [ideal(n){win}', '     for n in range(-M, M + 1)]']);

    const slider = $('len');
    slider.min = 7; slider.max = explore ? 255 : 99; slider.step = explore ? 4 : 2;

    const stage = K.stage($('stage'), s => draw(s), { height: w => (w < 560 ? 500 : 470) });

    function draw(s) {
      const { pen, c, w, h } = s, a = now(), J = job(), phone = w < 560;
      const R = { x: phone ? 48 : 60, y: 26, w: w - (phone ? 60 : 76), h: phone ? 210 : 200 };
      const G = { x: R.x, y: R.y + R.h + (phone ? 70 : 64), w: R.w, h: h - (R.y + R.h + (phone ? 70 : 64)) - 30 };
      const X = f => R.x + f / 8000 * R.w;
      const lo = st.db ? -80 : -0.2, hi = st.db ? 5 : 1.2;
      const toY = v => R.y + R.h - (v - lo) / (hi - lo) * R.h;
      const Y = v => toY(Math.max(lo, Math.min(hi, st.db ? 20 * Math.log10(Math.max(Math.abs(v), 1e-5)) : v)));
      if (!explore) {
        pen.rect(X(0), R.y, X(J.P) - X(0), R.h, c.inputSoft);
        const S = 8000 - J.P;
        pen.rect(X(S), R.y, X(8000) - X(S), R.h, c.paper2);
        for (let x = X(S) - R.h; x < X(8000); x += 9) {
          const x0 = Math.max(x, X(S)), x1 = Math.min(x + R.h, X(8000));
          if (x1 > x0) pen.line([[x0, R.y + R.h - (x0 - x)], [x1, R.y + R.h - (x1 - x)]], c.rule, 1);
        }
        pen.text('passa', (X(0) + X(J.P)) / 2, R.y + R.h - 8, { color: c.input, size: 12, font: 'body', weight: 600 });
        pen.text('remove', (X(S) + X(8000)) / 2, R.y + 14, { color: c.soft, size: 12, font: 'body', weight: 600 });
      }
      const ticks = st.db ? [[0, '0'], [-20, `${MINUS}20`], [-40, `${MINUS}40`], [-60, `${MINUS}60`], [-80, `${MINUS}80 dB`]] : [[0, '0'], [0.5, '0,5'], [1, '1']];
      ticks.forEach(([v, t]) => { pen.line([[R.x, toY(v)], [R.x + R.w, toY(v)]], c.rule, 1); pen.text(t, R.x - 6, toY(v) + 4, { align: 'right', color: c.soft, size: phone ? 11 : 12 }); });
      pen.text(st.db ? 'ganho em dB' : 'ganho', R.x - 6, R.y - 10, { align: 'left', color: c.soft, size: phone ? 11 : 12 });
      (phone ? [0, 4000, 8000] : [0, 2000, 4000, 6000, 8000]).forEach(f => pen.text(f === 8000 ? '8.000 Hz' : hz(f), Math.min(X(f), R.x + R.w - 18), R.y + R.h + 16, { color: c.soft, size: phone ? 11 : 12 }));
      pen.text(phone ? 'tom de entrada, 16.000 amostras/s' : 'tom de entrada, 16.000 amostras por segundo', R.x, R.y + R.h + 32, { align: 'left', color: c.soft, size: phone ? 11 : 12 });
      if (st.db) {
        const L = 20 * Math.log10(J.tol);
        pen.line([[X(8000 - J.P), toY(L)], [X(8000), toY(L)]], c.soft, 1.5, [4, 4]);
      } else {
        pen.line([[X(0), Y(1)], [X(4000), Y(1)], [X(4000), Y(0)], [X(8000), Y(0)]], c.soft, 1.5, [6, 5]);
      }
      if (st.pinned) {
        const p = analyse(st.pinned.kind, st.pinned.N, J.P);
        pen.line(Array.from(p.curve, (v, i) => [X(i * 8), Y(v)]), c.input, 2, [1.5, 4]);
      }
      const locked = explore ? !st.unlocked : false;
      if (!st.on) {
        s.ctx.globalAlpha = 0.3; pen.line(Array.from(a.curve, (v, i) => [X(i * 8), Y(v)]), c.soft, 2); s.ctx.globalAlpha = 1;
        const offLab = phone ? 'filtro desligado: tudo com força total' : 'filtro desligado: todo tom chega inteiro à redução de taxa', ow = offLab.length * (phone ? 5.9 : 6.4) + 16;
        pen.rect(R.x + R.w / 2 - ow / 2, R.y + R.h * 0.4 - 17, ow, 24, c.paper);
        pen.text(offLab, R.x + R.w / 2, R.y + R.h * 0.4, { color: c.ink, size: phone ? 11 : 12, font: 'body', weight: 600 });
      } else pen.line(Array.from(a.curve, (v, i) => [X(i * 8), Y(v)]), c.ink, 2);
      if (explore && !locked && st.on) {
        pen.dot(X(a.peakF), Y(a.peak), 4, c.accent);
        const lab = `${f3(a.peak)} em ${hz(a.peakF)} Hz`, right = X(a.peakF) > R.x + R.w * 0.55;
        pen.text(lab, X(a.peakF) + (right ? -8 : 8), Y(a.peak) - 8, { align: right ? 'right' : 'left', color: c.accentInk, size: 12 });
      }
      if (!explore && st.unlocked && st.on) {
        if (a.vb > J.tol) pen.dot(X(a.fb), Y(a.at(a.fb)), 4, c.accent);
        if (a.gh > J.tol) pen.dot(X(a.fg), Y(a.at(a.fg)), 4, c.accent);
      }

      const GX = t => G.x + t / 10 * G.w, GY = f => G.y + G.h - f / 4000 * G.h;
      pen.text(phone ? 'o fantasma do seu lado (grosso: alto)' : 'o fantasma do seu lado, 8.000 amostras por segundo: mais grosso, mais alto', G.x, G.y - 10, { align: 'left', color: c.ink, size: phone ? 11 : 12 });
      pen.rect(G.x, GY(J.P), G.w, GY(0) - GY(J.P), c.paper2);
      pen.line([[G.x, G.y + G.h], [G.x + G.w, G.y + G.h]], c.soft, 1);
      pen.text('4.000', G.x - 6, GY(4000) + 4, { align: 'right', color: c.soft, size: phone ? 11 : 12 });
      pen.text(hz(J.P), G.x - 6, GY(J.P) + 10, { align: 'right', color: c.soft, size: phone ? 11 : 12 });
      pen.text('0 Hz', G.x - 6, GY(0) + 4, { align: 'right', color: c.soft, size: phone ? 11 : 12 });
      pen.text(J.band.toLowerCase(), G.x + 6, GY(0) - 6, { align: 'left', color: c.soft, size: phone ? 11 : 12 });
      [0, 5, 10].forEach(t => pen.text(t === 10 ? '10 s' : String(t), Math.min(GX(t), G.x + G.w - 10), G.y + G.h + 14, { color: c.soft, size: phone ? 11 : 12 }));
      if (locked) return;
      s.ctx.save(); s.ctx.beginPath(); s.ctx.rect(G.x, G.y, G.w, G.h); s.ctx.clip();
      const tol = J.tol;
      const env = st.on ? envelope(a) : null;
      const half = t => { const g = env ? env[Math.round(t * 100)] : 1; return [g, g < 0.01 ? 0 : Math.max(1.2, Math.min(12, 70 * g))]; };
      for (let i = 0; i < 500; i++) {
        const t0 = i / 50, t1 = (i + 1) / 50, [g0, w0] = half(t0), [g1, w1] = half(t1), g = Math.max(g0, g1);
        if (Math.max(w0, w1) === 0) continue;
        const y0 = GY(4000 - 400 * t0), y1 = GY(4000 - 400 * t1), over = g > tol && (explore || 4000 - 400 * t0 < J.P);
        s.ctx.beginPath(); s.ctx.moveTo(GX(t0), y0 - w0); s.ctx.lineTo(GX(t1), y1 - w1); s.ctx.lineTo(GX(t1), y1 + w1); s.ctx.lineTo(GX(t0), y0 + w0); s.ctx.closePath();
        if (over) { s.ctx.fillStyle = c.accent; s.ctx.fill(); }
        else { s.ctx.beginPath(); s.ctx.moveTo(GX(t0), y0 - w0); s.ctx.lineTo(GX(t1), y1 - w1); s.ctx.moveTo(GX(t0), y0 + w0); s.ctx.lineTo(GX(t1), y1 + w1); s.ctx.strokeStyle = c.ink; s.ctx.lineWidth = 1.2; s.ctx.stroke(); }
      }
      if (explore && st.on) {
        const td = (a.dipF - 4000) / 400, wd = half(td)[1];
        pen.ring(GX(td), GY(8000 - a.dipF), Math.min(wd + 3, 7), c.ink, 1.5);
        pen.text(phone ? `mergulho ${pct1(-a.dip)}, em ${hz(8000 - a.dipF)} Hz` : `o mergulho depois da frequência de corte: ${pct1(-a.dip)} da varredura, ouvido em ${hz(8000 - a.dipF)} Hz`, G.x + G.w - 4, G.y + 12, { align: 'right', color: c.ink, size: phone ? 11 : 12 });
      }
      s.ctx.restore();
      if (st.t !== null) pen.line([[GX(st.t), G.y], [GX(st.t), G.y + G.h]], c.input, 2);
    }

    const audio = K.player({ rate: RATE, gain: 0.3, onChange: on => { $('play').textContent = on ? 'Parar' : 'Tocar a varredura'; nowText(); if (on) ticker.start(); else { ticker.stop(); st.t = null; stage.redraw(); } } });
    const ticker = K.loop(host, () => { if (!audio.playing) return; st.t = ((audio.ctx.currentTime - audio.startedAt) % audio.duration + audio.duration) % audio.duration; stage.redraw(); });
    let refreshTimer = 0;
    const refreshSoon = () => { if (!audio.playing) return; clearTimeout(refreshTimer); refreshTimer = setTimeout(() => audio.refresh(), 150); };
    function nowText() {
      const J = job(), loops = 'A varredura de 10 segundos se repete até você apertar Parar.';
      $('now').textContent = !audio.playing ? 'Nada tocando. Toque a varredura para ouvir o que chega do seu lado. Ela se repete até você apertar Parar.'
        : st.on ? `Tocando a varredura de 4.000 a 8.000 Hz pelo ${NAME[st.kind]}, ${st.N} coeficientes, e depois pela redução de taxa: ${!explore && clean(now()) ? (J.tol > 0.01 ? `todo vazamento fica dentro dos ${lim()} desta linha, então o fantasma que sobra é um que ela perdoa.` : `todo vazamento fica abaixo de 1%, então nenhum fantasma mais alto que isso chega à ${J.band.toLowerCase()}.`) : 'o que você está ouvindo é o fantasma.'} ${loops}`
          : `Tocando a varredura com o filtro desligado, só com a redução de taxa: todo tom se dobra direto para dentro da sua linha, com força total. ${loops}`;
    }

    const offText = 'Com o filtro desligado, a varredura passa só pela redução de taxa: todo tom se dobra para dentro da sua linha com força total, e a tira de baixo mostra a varredura inteira caindo de 4.000 até 0 Hz. A curva apagada é o filtro que você pode religar.';
    function exploreWhy(a) {
      if (!st.on) return offText;
      const pk = `${f3(a.peak)} em ${hz(a.peakF)} Hz`, leak = `Depois da frequência de corte, a curva mergulha até ${f3(a.dip)} em ${hz(a.dipF)} Hz: um ganho abaixo de zero quer dizer que ${pct1(-a.dip)} desse tom ainda atravessa, de cabeça para baixo.`;
      if (st.N === 7) return `Este é o mínimo do controle: o meio e dois pares diferentes de zero. O degrau virou uma rampa comprida e suave, e a lombada fica longe da frequência de corte: ${pk}. ${leak}`;
      if (st.N < 31) return `Mais curto que o filtro da lição 5: a descida é menos íngreme, e a lombada fica mais longe da frequência de corte, ${pk}. ${leak}`;
      if (st.N === 31) return `Este é o filtro da lição 5, o do fantasma. A lombada é de ${pk}: a parte mais aguda de uma voz de banda larga fica 9% mais alta, que é o que se ouve nas ligações de verdade. ${leak}`;
      const strip = `Na tira de baixo, o fantasma do mergulho ainda tem ${pct1(-a.dip)} da varredura. Ele só chega mais cedo e dura menos, ouvido em ${hz(8000 - a.dipF)} Hz, acima dos 3.400 Hz onde as vozes terminam. Mas dentro da faixa da voz, de 0 a 3.400 Hz, as ondulações ainda chegam a ${pct(a.gh)}${a.gh < 0.015 ? ' (finas demais para aparecer na tira)' : ''}: o truncamento simples só fica abaixo de 1% ali com 271 coeficientes, mais de cinco vezes os 47 que o seu chip aguenta.`;
      if (st.N === 255) return `Este é o máximo do controle, mais de oito vezes o filtro da lição 5. A lombada está em ${hz(a.peakF)} Hz, só ${hz(4000 - a.peakF)} Hz abaixo da frequência de corte, e continua valendo ${f3(a.peak)}. ${leak} Esse mergulho é o pio curtinho no canto de cima, à esquerda, da tira de baixo. ${strip}`;
      return `Mais comprido que o filtro da lição 5: a lombada foi para ${hz(a.peakF)} Hz, ${hz(4000 - a.peakF)} Hz abaixo da frequência de corte, e ficou mais estreita. O pico dela continua em ${f3(a.peak)}. ${leak}${st.N >= 127 ? ` ${strip}` : ''}`;
    }
    function pinCompare(a) {
      const p = analyse(st.pinned.kind, st.pinned.N, 3400);
      if (p.N === a.N) return `Curva de ${p.N} coeficientes fixada. Mexa no controle para comparar.`;
      const same = Math.abs(p.peak - a.peak) < 0.005;
      return `Fixada, ${p.N}: lombada de ${f3(p.peak)} em ${hz(p.peakF)} Hz. Agora, ${a.N}: lombada de ${f3(a.peak)} em ${hz(a.peakF)} Hz. ${same ? `O pico é o mesmo. O filtro ${a.N > p.N ? 'mais comprido' : 'mais curto'} só leva a lombada para ${a.N > p.N ? 'mais perto' : 'mais longe'} da frequência de corte.` : `Os picos diferem em ${f3(Math.abs(p.peak - a.peak))}, nem perto dos 9% que você precisaria eliminar.`}`;
    }
    const clean = a => a.vb <= job().tol && a.gh <= job().tol;
    function fixMessage(a) {
      const J = job(), S = 8000 - J.P, slope = `${hz(S - J.P)} Hz`, pass = clean(a);
      const where = `a faixa erra ${pct(a.vb)} em ${hz(a.fb)} Hz, e o fantasma vaza ${pct(a.gh)} em ${hz(a.fg)} Hz, ouvido em ${hz(8000 - a.fg)} Hz`;
      st.solved = false;
      if (!st.on) return `${offText} Ligue o filtro para avaliar esta linha.`;
      const same = st.kind === 'rect' && st.N % 4 === 1 ? ` (Um truncamento simples de ${st.N} é o mesmo filtro que o de ${st.N - 2}: o par mais de fora, n = ±${(st.N - 1) / 2}, é par, e os coeficientes pares são zero.)` : '';
      if (st.N > J.budget) {
        return pass ? `${Name(st.kind)} de ${st.N} faria o serviço (faixa ${pct(a.vb)}, fantasma ${pct(a.gh)}), mas este chip só aguenta ${J.budget} coeficientes.`
          : `${st.N} coeficientes passam dos ${J.budget} deste chip, e o filtro ainda não passa no teste: ${where}. Esta linha aceita ${lim()}.`;
      }
      if (!pass && st.kind === 'rect' && J.tol < 0.09) {
        const top = `${pct1(a.peak - 1)}`;
        const fault = a.peakF < J.P && 1 - a.at(J.P) > Math.max(J.tol, a.peak - 1)
          ? `a rampa está larga demais. Em ${hz(J.P)} Hz, no limite da faixa, o ganho já caiu para ${f3(a.at(J.P))}. A ondulação mais alta, de ${top}, também passa do limite`
          : a.peakF <= J.P
            ? `a ondulação está alta demais. A maior, de ${top}, fica em ${hz(a.peakF)} Hz, dentro da faixa${1 - a.at(J.P) > J.tol ? `. A rampa também está larga demais: em ${hz(J.P)} Hz, no limite da faixa, o ganho caiu para ${f3(a.at(J.P))}` : ''}`
            : a.at(J.P) > 1 + J.tol && Math.abs(a.fb - J.P) < 15
              ? `a ondulação está alta demais. O pico da maior, de ${top}, fica depois do limite da faixa, em ${hz(a.peakF)} Hz, mas a subida dela já está ${pct(a.vb)} alta nesse limite`
            : `a ondulação está alta demais. A maior, de ${top}, está depois do limite da faixa, em ${hz(a.peakF)} Hz, mas as menores ainda chegam a ${pct(a.vb)} lá dentro`;
        return `Truncamento simples de ${st.N}: ${fault}. Com isso, ${where}. Esta linha aceita ${lim()}.${same}`;
      }
      if (!pass) return `${Name(st.kind)} de ${st.N}: a rampa é mais larga que os ${slope} que esta linha reserva para ela, de ${hz(J.P)} a ${hz(S)} Hz. Com isso, ${where}. Esta linha aceita ${lim()}.${same}`;
      st.solved = true;
      const tail = `${Name(st.kind)} de ${st.N}: faixa dentro de ${pct(a.vb)}, fantasma de no máximo ${pct(a.gh)}, ${st.N} de ${J.budget} coeficientes.${same}`;
      if (st.caseIx === 1) {
        return `Consertado. ${tail} A engenheira roda a varredura de novo. O primeiro instante ainda vaza, até cair abaixo de 1% em ${hz(a.edgeHi)} Hz, mas tudo isso vai parar na margem vazia. Depois disso, nada acima de 1% chega à faixa da voz, e uma voz de banda larga em 3.500 Hz agora sai com ${f3(a.at(3500))} em vez de 1,090.`;
      }
      if (st.caseIx === 0) return `O interfone está consertado. ${tail} Ele perdoa ${lim()}, então uma ondulação de cerca de 9% pode passar, e aí o que conta é a descida mais íngreme. A próxima é a sua linha, que só perdoa 1%.`;
      return `Consertado. ${tail} O que ainda chega à faixa desta linha fica dentro dos ${lim()} que ela aceita.`;
    }

    function setMeter(el, v, label) {
      el.classList.toggle('k-off', !st.on);
      const tol = job().tol, max = tol * (tol > 0.01 ? 2 : 10);
      el.querySelector('[data-label]').textContent = label;
      el.querySelector('.bar').style.setProperty('--limit', `${tol / max * 100}%`);
      el.querySelector('.scale span:last-child').textContent = `${Math.round(max * 100)}%`;
      const ok = v <= tol;
      if (!st.on) { K.meter(el, max, { max, text: 'filtro desligado: tudo com força total' }); el.classList.remove('k-ok'); return; }
      K.meter(el, v, { max, text: ok ? `${pct(v)} ✓ dentro de ${lim()}` : `${pct(v)}, acima de ${lim()}${v > max ? ', além da barra' : ''}` });
      el.classList.toggle('k-ok', ok);
    }

    function render() {
      const a = now(), J = job();
      code({ M: (st.N - 1) / 2, win: st.kind === 'hamming' ? ' * hamming(n)' : '' });
      slider.value = st.N; $('len-out').textContent = explore ? `${st.N} coeficientes` : `${st.N} coeficientes${st.N > J.budget ? `, acima do orçamento de ${J.budget}` : ` de ${J.budget} permitidos`}`;
      const locked = !st.unlocked;
      slider.disabled = locked; $('play').disabled = locked; $('on').disabled = locked; $('reset').disabled = locked; $('pin').disabled = locked; $('db').disabled = locked;
      host.querySelectorAll('[data-window]').forEach(b => { b.disabled = locked; b.setAttribute('aria-pressed', String(b.dataset.window === st.kind)); });
      $('db').setAttribute('aria-pressed', String(st.db)); $('db').textContent = st.db ? 'Escala: dB' : 'Escala: ganho'; $('key-db').hidden = explore || !st.db; $('key-step').hidden = st.db || !explore;
      $('key-db-text').textContent = `em dB: a marca de ${MINUS}${Math.round(-20 * Math.log10(J.tol))} dB, ${lim()}, de ${hz(8000 - J.P)} Hz para cima`;
      $('key-ghost').textContent = explore ? 'o fantasma, mais grosso onde é mais alto' : `fantasma na ${J.band.toLowerCase()}, acima de ${lim()}`;
      $('key-ok').hidden = explore; $('key-ok-text').textContent = `fantasma que esta linha aceita: dentro de ${lim()}, ou ouvido acima de ${hz(J.P)} Hz`;
      $('key-dip').hidden = !explore || locked || !st.on; $('key-ghost-item').hidden = explore && locked;
      $('key-worst').hidden = explore || !st.on || clean(a); $('on').setAttribute('aria-pressed', String(st.on));
      $('on').textContent = st.on ? 'Filtro ligado' : 'Filtro desligado';
      if (explore) {
        $('result').textContent = !st.on && !locked ? `Filtro desligado · só a redução de taxa · tudo com força total` : locked ? `${st.N} coeficientes, o filtro da lição 5 · lombada de ${f3(a.peak)} em ${hz(a.peakF)} Hz`
          : `${st.N} coeficientes · lombada de ${f3(a.peak)} em ${hz(a.peakF)} Hz, ${pct1(a.peak - 1)} a mais · mergulho de ${f3(a.dip)} em ${hz(a.dipF)} Hz`;
        $('why').textContent = locked ? 'Responda à pergunta acima para liberar o controle.' : exploreWhy(a);
        $('compare').hidden = !st.pinned;
        if (st.pinned) $('compare').textContent = pinCompare(a);
        $('key-pin').hidden = !st.pinned;
        $('stage').setAttribute('aria-label', `Ganho do truncamento simples com ${st.N} coeficientes em cada tom de entrada: a lombada chega a ${f3(a.peak)} em ${hz(a.peakF)} Hz. Embaixo, o fantasma da varredura do seu lado.`);
      } else {
        $('task-text').textContent = st.again ? `Mais uma vez, ${J.again}. ${J.text.replace(/^[^.]*\. /, '')}` : J.text;
        $('result').textContent = st.on ? `${Name(st.kind)}, ${st.N} coeficientes` : `Filtro desligado · ${Name(st.kind)}, ${st.N} coeficientes, fora do caminho`;
        $('why').textContent = locked ? 'Responda à pergunta acima para liberar a janela e o comprimento.' : fixMessage(a);
        setMeter($('m-band'), locked ? 0 : a.vb, `${J.band}, 0 a ${hz(J.P)} Hz: maior erro (limite de ${lim()})`);
        setMeter($('m-ghost'), locked ? 0 : a.gh, `Fantasma: maior vazamento acima de ${hz(8000 - J.P)} Hz (limite de ${lim()})`);
        if (locked) { $('m-band').querySelector('output').textContent = '?'; $('m-ghost').querySelector('output').textContent = '?'; $('m-band').classList.remove('k-ok'); $('m-ghost').classList.remove('k-ok'); }
        $('another').hidden = !st.solved;
        $('another').textContent = st.caseIx === 0 ? 'Agora a sua linha' : 'Tentar outra linha';
        if (st.solved && st.caseIx === 1) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
        $('stage').setAttribute('aria-label', `Ganho do ${NAME[st.kind]} com ${st.N} coeficientes comparado com o serviço: passar até ${hz(J.P)} Hz, remover acima de ${hz(8000 - J.P)} Hz. Embaixo, o fantasma da varredura do seu lado.`);
      }
      stage.redraw();
      nowText();
      refreshSoon();
    }

    function buildAsk() {
      if (explore) {
        K.ask($('ask'), {
          question: 'O filtro da lição 5 tem 31 coeficientes e uma lombada de 1,090. Suba para 255 coeficientes, oito vezes mais. O que acontece com a lombada acima de 1?',
          options: [['much', 'Encolhe até quase sumir'], ['little', 'Encolhe um pouco'], ['same', 'Continua mais ou menos do mesmo tamanho']], right: 'same',
          hints: {
            much: 'A escadinha de 0 Hz foi chegando em 1 conforme os pares entravam. Só que cada par novo é uma ondinha mais rápida. Uma ondinha mais rápida achata a beirada do degrau ou só se aperta mais perto dela?',
            little: 'Pense em onde cada ondinha nova, mais rápida, faz o trabalho dela: perto de 0 Hz ou bem no degrau?',
          },
          explain: 'Ela continua mais ou menos do mesmo tamanho. Agora mexa no controle: arraste até 255 e olhe o canto de cima, à esquerda, da tira de baixo. O trecho mais alto do fantasma fica mais curto, mas não mais fraco.',
          reveal: 'Pular: mostra aí', solved: st.unlocked ? 'right' : null,
          onSolved: () => { st.unlocked = true; render(); }, focusAfter: () => slider,
        });
        return;
      }
      $('ask').replaceChildren();
      if (st.caseIx !== 0) { st.unlocked = true; return; }
      const q = document.createElement('div');
      $('ask').append(q);
      K.ask(q, {
        question: 'O interfone perdoa 10%, mas a rampa dele tem que caber entre 3.700 e 4.300 Hz, só 600 Hz de largura, e o chip aguenta 31 coeficientes. Que janela faz esse serviço?',
        options: [['rect', 'Só o truncamento simples'], ['hamming', 'Só o Hamming'], ['both', 'As duas'], ['neither', 'Nenhuma']], right: 'rect',
        hints: {
          hamming: 'As pontas suaves do Hamming compram uma ondulação minúscula, muito abaixo de 10%. Quanto isso custa na rampa? Pense nas duas respostas que você viu: qual tinha o morro mais largo?',
          both: 'As duas mantêm a ondulação abaixo de 10%. O que mais este serviço pede, e as duas entregam isso com 31 coeficientes?',
          neither: 'A ondulação do truncamento simples fica perto de 9% com qualquer comprimento, abaixo dos 10% desta linha. O que mais poderia atrapalhar?',
        },
        explain: 'Só o truncamento simples. A ondulação dele, de cerca de 9%, fica abaixo dos 10% do interfone, e com o mesmo comprimento a descida dele é mais íngreme que a do Hamming. Agora ache um comprimento que resolva: troque a janela e o comprimento e fique de olho nas duas barras.',
        onSolved: () => { st.unlocked = true; render(); }, focusAfter: () => host.querySelector('[data-window="rect"]'),
      });
    }

    if (explore) {
      ['task', 'windows', 'meters', 'another', 'db', 'key-db'].forEach(k => { $(k).hidden = true; });
    } else {
      ['pin', 'key-step', 'key-pin', 'compare'].forEach(k => { $(k).hidden = true; });
      $('task').hidden = false; $('windows').hidden = false; $('meters').hidden = false;
    }
    buildAsk();

    slider.addEventListener('input', () => { st.N = Math.max(7, Math.min(Number(slider.max), odd(Number(slider.value)))); render(); });
    host.querySelectorAll('[data-window]').forEach(b => b.addEventListener('click', () => { st.kind = b.dataset.window; render(); }));
    $('db').addEventListener('click', () => { st.db = !st.db; render(); });
    $('on').addEventListener('click', () => { st.on = !st.on; render(); if (audio.playing) audio.refresh(); });
    $('play').addEventListener('click', () => (audio.playing ? audio.stop() : audio.play(() => render8k(now(), st.on))));
    $('pin').addEventListener('click', () => { st.pinned = { kind: st.kind, N: st.N }; render(); });
    $('another').addEventListener('click', () => {
      audio.stop();
      if (st.caseIx + 1 === CASES.length) st.again = true;
      st.caseIx = st.caseIx + 1 < CASES.length ? st.caseIx + 1 : 2;
      Object.assign(st, { kind: job().start[0], N: job().start[1], solved: false });
      buildAsk(); render(); host.querySelector('[data-window="rect"]').focus();
    });
    $('reset').addEventListener('click', () => {
      audio.stop();
      Object.assign(st, explore ? { N: 31, pinned: null, db: false, on: true } : { kind: job().start[0], N: job().start[1], db: true, on: true, solved: false });
      render(); $('reset').focus();
    });
    render();
    return { stop: () => audio.stop() };
  }

  K.ask(document.getElementById('predict-zero'), {
    question: 'Comece no coeficiente do meio, 0,5, e some um par diferente de zero por vez: h[1] e h[−1], depois h[3] e h[−3], e assim por diante. Como o total acumulado chega perto de 1?',
    options: [['steady', 'Sobe até 1 sem passar dele'], ['swing', 'Passa de 1 e fica balançando em volta'], ['short', 'Fica bem abaixo de 1 por muito tempo']], right: 'swing',
    hints: {
      steady: 'Só o primeiro par já soma 2 × 0,3183. Some isso a 0,5: onde o total vai parar?',
      short: 'Só o primeiro par já soma 2 × 0,3183. Some isso a 0,5: ficou abaixo de 1?',
    },
    explain: 'Ele passa de 1 logo no primeiro par, e como os pares alternam de sinal, o total fica balançando em volta de 1. Veja par por par.',
    onSolved: () => document.dispatchEvent(new CustomEvent('k:solved', { detail: 'predict-zero' })),
  });

  const act1 = mount(document.getElementById('lab'), 'explore');
  document.getElementById('start-act2').addEventListener('click', () => {
    act1.stop();
    const box = document.getElementById('act2-mount'), host = document.createElement('div');
    host.className = 'lab'; host.id = 'lab2';
    box.replaceChildren(host);
    mount(host, 'fix');
    host.querySelector('.k-ask button').focus();
  });
})();
