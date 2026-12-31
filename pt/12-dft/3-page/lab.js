(() => {
  const K = window.Kit, FS = 8000, TAU = 2 * Math.PI, BAR = 0.25;
  const { fmt, hz, MINUS } = K;
  const ROWS = [697, 770, 852, 941], COLS = [1209, 1336, 1477, 1633];
  const KEYS = [['1', '2', '3', 'A'], ['4', '5', '6', 'B'], ['7', '8', '9', 'C'], ['*', '0', '#', 'D']];
  const pct = v => (v > 0 && v < 0.005 ? '<1%' : `${Math.round(v * 100)}%`);
  const num = v => (Number.isInteger(v) ? v.toLocaleString('pt-BR') : K.local(v.toFixed(1)));
  const ms = N => `${num(N / 8)} ms`;
  const apart = N => `${Number.isInteger(FS / N) ? hz(FS / N) : K.local((FS / N).toFixed(1))} Hz`;
  const pyRound = v => { const r = Math.round(v); return r - v === 0.5 && r % 2 ? r - 1 : r; };
  const nearBin = (f, N) => pyRound(f * N / FS);
  const joinList = a => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} e ${a[a.length - 1]}`);
  const where = d => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (KEYS[i][j] === d) return [i, j]; return null; };

  function dft(x, k) {
    const N = x.length; let re = 0, im = 0;
    for (let n = 0; n < N; n++) { const a = -TAU * k * n / N; re += x[n] * Math.cos(a); im += x[n] * Math.sin(a); }
    return [re, im];
  }
  function walkOf(x, k) {
    const N = x.length, pts = [[0, 0]];
    let re = 0, im = 0;
    for (let n = 0; n < N; n++) { const a = -TAU * k * n / N; re += x[n] * Math.cos(a); im += x[n] * Math.sin(a); pts.push([re, im]); }
    return pts;
  }
  function head(ctx, x1, y1, x2, y2, color, size = 7) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    ctx.fillStyle = color; ctx.beginPath();
    ctx.moveTo(x2, y2); ctx.lineTo(x2 - size * Math.cos(a - 0.42), y2 - size * Math.sin(a - 0.42)); ctx.lineTo(x2 - size * Math.cos(a + 0.42), y2 - size * Math.sin(a + 0.42));
    ctx.closePath(); ctx.fill();
  }
  function tri(ctx, x, y, color, s = 5) { ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s, y + s * 0.8); ctx.lineTo(x - s, y + s * 0.8); ctx.closePath(); ctx.fill(); }

  const phaseText = p => (p === 0 ? 'à direita' : p === 90 ? 'embaixo, um quarto de volta atrasado' : p === 180 ? 'à esquerda, meia volta atrasado'
    : p === 270 ? 'em cima, três quartos de volta atrasado' : p < 90 ? `${p}° abaixo da direita` : p < 180 ? `${180 - p}° abaixo da esquerda`
    : p < 270 ? `${p - 180}° acima da esquerda` : `${360 - p}° acima da direita`);
  const turnsText = k => `${k} volta${k === 1 ? '' : 's'}`;

  const CASES = [
    { limitMs: 40, lo: 60, hi: 100, text: 'Um cliente está digitando o número da conta, de quatro dígitos, e cada bloco começa junto com o toque. Primeiro ache um tamanho de bloco N que dê a cada um dos oito tons do teclado um bin só dele, com espaço entre eles. Depois leia cada toque escolhendo o bin de fileira e o bin de coluna que passam da nota de corte de 25%.' },
    { limitMs: 25, lo: 34, hi: 70, text: 'Aqui está uma segunda central, e nela os toques são mais curtos: um toque pode durar só 25 ms, então o seu bloco precisa caber nesse tempo. Ainda dá para cada tom ter o seu espaço? Os tamanhos que funcionam não vêm todos em sequência, e alguns são menores do que você imagina, então, quando aparecer um aviso, experimente tanto diminuir quanto aumentar N em algumas amostras.' },
    { limitMs: 40, lo: 60, hi: 100, text: 'Você está de volta à sua própria linha, com outro cliente, outro número de conta e outro volume. Ajuste N e leia o número.' },
  ];

  function status(N, c) {
    const rb = ROWS.map(f => nearBin(f, N)), cb = COLS.map(f => nearBin(f, N));
    const groups = [[ROWS, rb], [COLS, cb]];
    if (N > c.limitMs * 8) return { kind: 'long', rb, cb, text: `Um bloco de ${N} amostras dura ${ms(N)}, mais que o toque mais curto que esta linha precisa pegar (${c.limitMs} ms). Um toque rápido acabaria antes de o bloco encher, então encurte o bloco.` };
    const shared = [];
    groups.forEach(([tones, bins]) => {
      const byBin = {};
      bins.forEach((b, i) => (byBin[b] = byBin[b] || []).push(tones[i]));
      Object.entries(byBin).forEach(([b, fs]) => { if (fs.length > 1) shared.push(`os tons de ${joinList(fs.map(hz))} Hz dividem ${fs.length > 2 ? 'todos ' : ''}o bin ${b}`); });
    });
    if (shared.length) return { kind: 'collide', rb, cb, text: `Curto demais: ${joinList(shared)}, então o detector não consegue separar essas teclas. Experimente um bloco mais comprido.` };
    const tight = [];
    groups.forEach(([tones, bins]) => bins.forEach((b, i) => { if (i < 3 && bins[i + 1] - b === 1) tight.push(`os tons de ${hz(tones[i])} e ${hz(tones[i + 1])} Hz estão nos bins vizinhos ${b} e ${b + 1}`); }));
    if (tight.length) {
      const some = `${joinList(tight.slice(0, 2))}${tight.length > 2 ? ', entre outros,' : ''}`;
      return { kind: 'tight', rb, cb, tight, get text() { return `Está mais perto. Agora cada tom tem o seu bin, mas ${some} sem nenhum bin vazio no meio${canFail(N) ? ', então o respingo de um tom pode empurrar o bin do vizinho para cima da nota de corte' : '. A margem é pouca, então deixe um espaço entre eles'}.`; } };
    }
    return { kind: 'good', rb, cb, text: `Cada tom do teclado tem o seu bin, com um bin vazio de cada lado, e um bloco dura ${ms(N)}, o que cabe no toque mais curto (${c.limitMs} ms).` };
  }

  const failing = {};
  function canFail(N) {
    if (N in failing) return failing[N];
    const phases = Array.from({ length: 36 }, (_, q) => TAU * q / 36), bins = [...ROWS, ...COLS].map(f => nearBin(f, N));
    const halves = (f, k) => [1, -1].map(sign => {
      let re = 0, im = 0;
      for (let n = 0; n < N; n++) { const a = (sign * f / FS - k / N) * TAU * n; re += Math.cos(a); im += Math.sin(a); }
      return [re, im];
    });
    const turned = f => bins.map(k => {
      const [[a, b], [c, d]] = halves(f, k);
      return phases.map(p => { const x = Math.cos(p), y = Math.sin(p); return [a * x - b * y + c * x + d * y, b * x + a * y + d * x - c * y]; });
    });
    const rows = ROWS.map(turned), cols = COLS.map(turned);
    failing[N] = rows.some((row, i) => cols.some((col, j) => bins.some((k, q) => {
      const own = q === i || q === 4 + j;
      return row[q].some(u => col[q].some(v => {
        const share = Math.hypot(u[0] + v[0], u[1] + v[1]) / N;
        return own ? 0.55 * share <= BAR : share > BAR;
      }));
    })));
    return failing[N];
  }

  function pressBlock(p, N) {
    const wr = TAU * ROWS[p.i] / FS, wc = TAU * COLS[p.j] / FS;
    return Float64Array.from({ length: N }, (_, n) => (n < p.len ? p.a * (Math.cos(wr * n + p.pr) + Math.cos(wc * n + p.pc)) : 0));
  }
  function shares(x, bins) { const N = x.length; return bins.map(k => Math.hypot(...dft(x, k)) / (N / 2)); }
  function clean(p, N) {
    const x = pressBlock(p, N), rs = shares(x, ROWS.map(f => nearBin(f, N))), cs = shares(x, COLS.map(f => nearBin(f, N)));
    return rs.filter(v => v > BAR).length === 1 && rs[p.i] > BAR && cs.filter(v => v > BAR).length === 1 && cs[p.j] > BAR;
  }
  function makeCase(ix) {
    const c = CASES[ix], good = [];
    for (let N = 8; N <= 400; N++) if (status(N, c).kind === 'good') good.push(N);
    for (let tries = 0; tries < 300; tries++) {
      const digits = Array.from({ length: 4 }, () => '0123456789'[Math.floor(Math.random() * 10)]);
      if (new Set(digits).size === 1) continue;
      const presses = digits.map(d => {
        const [i, j] = where(d);
        return { d, i, j, a: 0.55 + Math.random() * 0.45, pr: Math.random() * TAU, pc: Math.random() * TAU, len: Math.round(FS * (c.lo + Math.random() * (c.hi - c.lo)) / 1000) };
      });
      if (good.every(N => presses.every(p => clean(p, N)))) return { ...c, ix, presses, digits, good };
    }
    return null;
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('dft-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore';
    const code = K.code($('code'), explore
      ? ['tone, N, k = {f}, {N}, {k}', 'late = math.radians({p})', 'x = [math.cos(2 * math.pi * tone * n', '     / 8000 - late) for n in range(N)]']
      : ['N = {N}', 'k = round(770 * N / 8000)  # bin {b}']);
    const st = explore
      ? { f: 2000, phase: 180, N: 8, k: 2, revealed: false, barsOn: false, stage: 0, pinned: null }
      : { caseIx: 0, N: 40, block: 0, row: null, col: null, decoded: [null, null, null, null], unlocked: false, solved: false, announced: false, fb: '', c: null };
    if (!explore) st.c = makeCase(0);

    const signal = () => Float64Array.from({ length: st.N }, (_, n) => Math.cos(TAU * st.f * n / FS - st.phase * Math.PI / 180));
    const isPress = () => st.block % 2 === 0;
    const press = () => st.c.presses[st.block / 2];
    const block = () => (isPress() ? pressBlock(press(), st.N) : new Float64Array(st.N));
    const st0 = () => status(st.N, st.c);

    const walkStage = K.stage($('walk'), s => (explore ? drawWalk(s) : drawTrace(s)), { height: w => (explore ? (w < 560 ? 300 : 290) : 150) });
    const barStage = K.stage($('bars'), s => (explore ? drawBars1(s) : drawBars2(s)), { height: w => (explore ? (w < 560 ? 230 : 220) : (w < 560 ? 270 : 250)) });

    function drawWalk(s) {
      const { pen, c, w, h, ctx } = s;
      if (!st.revealed) { pen.text('Responda à pergunta acima para ver a caminhada.', w / 2, h / 2, { color: c.soft, size: 14, font: 'body' }); return; }
      const x = signal(), pts = walkOf(x, st.k), pin = st.pinned ? st.pinned.pts : null;
      const all = pin ? pts.concat(pin) : pts;
      const minX = Math.min(...all.map(p => p[0])), maxX = Math.max(...all.map(p => p[0])), minY = Math.min(...all.map(p => p[1])), maxY = Math.max(...all.map(p => p[1]));
      const inset = 64, padL = 24, padR = inset + 16, padT = 30, padB = 30;
      const scale = Math.min(70, (w - padL - padR) / Math.max(maxX - minX, 1e-6), (h - padT - padB) / Math.max(maxY - minY, 1e-6));
      const cx = padL + (w - padL - padR) / 2 - (minX + maxX) / 2 * scale, cy = padT + (h - padT - padB) / 2 + (minY + maxY) / 2 * scale;
      const P = ([a, b]) => [cx + a * scale, cy - b * scale];
      if (pin) { pen.line(pin.map(P), c.input, 1.6, [5, 4]); const [ex, ey] = P(pin[pin.length - 1]); pen.ring(ex, ey, 4, c.input, 1.5); }
      const heads = st.N <= 32;
      for (let n = 0; n < x.length; n++) {
        if (Math.abs(x[n]) < 1e-9) continue;
        const [x1, y1] = P(pts[n]), [x2, y2] = P(pts[n + 1]);
        pen.line([[x1, y1], [x2, y2]], c.ink, heads ? 1.8 : 1.2);
        if (heads && Math.hypot(x2 - x1, y2 - y1) > 9) head(ctx, x1, y1, x2, y2, c.ink, 8);
      }
      const [sx, sy] = P(pts[0]), [ex, ey] = P(pts[pts.length - 1]), m = Math.hypot(...pts[pts.length - 1]);
      pen.ring(sx, sy, 5, c.ink, 1.5);
      if (m * scale > 3) { pen.line([[sx, sy], [ex, ey]], c.accent, 3.4, [10, 5]); head(ctx, sx, sy, ex, ey, c.accent, 11); }
      pen.text(`semelhança ${fmt(m)}`, 12, 20, { align: 'left', color: c.accentInk, size: 14, weight: 500 });
      pen.text(`${st.N} amostras, desenho ajustado à tela`, 12, h - 10, { align: 'left', color: c.soft, size: 10 });
      const wx = w - inset / 2 - 8, wy = 46, R = 22, a = -st.phase * Math.PI / 180;
      pen.ring(wx, wy, R, c.soft, 1.2);
      pen.line([[wx - R - 6, wy], [wx + R + 6, wy]], c.rule, 1);
      pen.dot(wx + R * Math.cos(a), wy - R * Math.sin(a), 5, c.input);
      pen.text('início do tom', wx, wy + R + 18, { color: c.soft, size: 10 });
    }

    function drawBars1(s) {
      const { pen, c, w, h } = s;
      if (!st.barsOn) return;
      const x = signal(), half = Math.floor(st.N / 2), ms_ = Array.from({ length: half + 1 }, (_, k) => Math.hypot(...dft(x, k)));
      const A = { x: 46, y: 24, w: w - 62, h: h - 74 }, top = Math.max(st.N / 2, ...ms_) * 1.12;
      const X = k => A.x + (k + 0.5) * A.w / (half + 1), Y = v => A.y + A.h - v / top * A.h;
      const bw = Math.max(1.5, Math.min(26, A.w / (half + 1) * 0.66));
      pen.line([[A.x, Y(0)], [A.x + A.w, Y(0)]], c.soft, 1);
      pen.text('semelhança', A.x - 40, A.y - 8, { align: 'left', color: c.soft, size: 11 });
      pen.text(fmt(st.N / 2, 0), A.x - 6, Y(st.N / 2) + 4, { align: 'right', color: c.soft, size: 10 });
      pen.line([[A.x - 3, Y(st.N / 2)], [A.x, Y(st.N / 2)]], c.soft, 1);
      ms_.forEach((v, k) => {
        pen.rect(X(k) - bw / 2, Y(v), bw, Y(0) - Y(v), c.ink);
        if (half <= 16 && v >= 0.005) pen.text(fmt(v), X(k), Y(v) - 6, { color: c.ink, size: 10 });
      });
      const sel = X(st.k);
      pen.line([[sel - bw / 2 - 3, Y(ms_[st.k]) - 3], [sel + bw / 2 + 3, Y(ms_[st.k]) - 3], [sel + bw / 2 + 3, Y(0)], [sel - bw / 2 - 3, Y(0)], [sel - bw / 2 - 3, Y(ms_[st.k]) - 3]], c.input, 2);
      const every = Math.max(1, Math.ceil((half + 1) / Math.max(4, Math.floor(A.w / 64))));
      for (let k = 0; k <= half; k += every) {
        pen.text(String(k), X(k), Y(0) + 16, { color: c.soft, size: 10 });
        pen.text(`${hz(k * FS / st.N)}`, X(k), Y(0) + 30, { color: c.soft, size: 9 });
      }
      pen.text('voltas', A.x - 6, Y(0) + 16, { align: 'right', color: c.soft, size: 10 });
      pen.text('Hz', A.x - 6, Y(0) + 30, { align: 'right', color: c.soft, size: 9 });
    }

    function drawTrace(s) {
      const { pen, c, w, h } = s, x = block(), A = { x: 30, y: 22, w: w - 44, h: h - 48 };
      const X = n => A.x + n / Math.max(1, x.length - 1) * A.w, Y = v => A.y + A.h / 2 - v / 2.2 * A.h / 2;
      pen.line([[A.x, Y(0)], [A.x + A.w, Y(0)]], c.soft, 1);
      pen.line(Array.from(x, (v, n) => [X(n), Y(v)]), c.ink, 1.2);
      const label = isPress() ? `toque ${st.block / 2 + 1}: primeiras ${st.N} amostras, ${ms(st.N)}` : `pausa após o toque ${(st.block + 1) / 2}: silêncio, ${st.N} amostras`;
      pen.text(label, A.x, 14, { align: 'left', color: c.soft, size: 11 });
      pen.text('n = 0', A.x, A.y + A.h + 18, { align: 'left', color: c.soft, size: 10 });
      pen.text(String(st.N - 1), A.x + A.w, A.y + A.h + 18, { align: 'right', color: c.soft, size: 10 });
    }

    function drawBars2(s) {
      const { pen, c, w, h, ctx } = s, x = block(), N = st.N, f0 = 550, f1 = 2050;
      const A = { x: 40, y: 26, w: w - 52, h: h - 112 };
      const X = f => A.x + (f - f0) / (f1 - f0) * A.w, Y = v => A.y + A.h - Math.min(v, 1.1) / 1.1 * A.h;
      const ks = []; for (let k = Math.ceil(f0 * N / FS); k * FS / N <= f1; k++) ks.push(k);
      const ss = st0(), keyBins = new Set([...ss.rb, ...ss.cb]);
      const bw = Math.max(1.5, Math.min(14, A.w / Math.max(ks.length, 1) * 0.6));
      pen.line([[A.x, Y(0)], [A.x + A.w, Y(0)]], c.soft, 1);
      [[0, '0%'], [BAR, '25%'], [0.5, '50%'], [1, '100%']].forEach(([v, t]) => pen.text(t, A.x - 6, Y(v) + 4, { align: 'right', color: c.soft, size: 10 }));
      const vals = {};
      ks.forEach(k => {
        const v = Math.hypot(...dft(x, k)) / (N / 2); vals[k] = v;
        const key = keyBins.has(k), chosen = (st.row !== null && ss.rb[st.row] === k) || (st.col !== null && ss.cb[st.col] === k);
        pen.rect(X(k * FS / N) - bw / 2, Y(v), bw, Y(0) - Y(v), key ? c.ink : c.soft, key ? 1 : 0.35);
        if (chosen) pen.line([[X(k * FS / N) - bw / 2 - 3, Y(v) - 3], [X(k * FS / N) + bw / 2 + 3, Y(v) - 3], [X(k * FS / N) + bw / 2 + 3, Y(0)], [X(k * FS / N) - bw / 2 - 3, Y(0)], [X(k * FS / N) - bw / 2 - 3, Y(v) - 3]], c.input, 2);
      });
      pen.line([[A.x, Y(BAR)], [A.x + A.w, Y(BAR)]], c.soft, 1.2, [6, 4]);
      let lastX = -99;
      [...keyBins].sort((a, b) => a - b).forEach(k => {
        const v = vals[k]; if (v === undefined) return;
        const px = X(k * FS / N);
        if (v > BAR || px - lastX > 30) { pen.text(pct(v), px, Y(v) - 8, { color: c.ink, size: 10 }); lastX = px; }
      });
      [[ROWS, ss.rb], [COLS, ss.cb]].forEach(([tones, bins]) => tones.forEach((f, i) => {
        tri(ctx, X(f), Y(0) + 12, c.soft, 4.5);
        pen.text(String(bins[i]), X(f), Y(0) + (i % 2 ? 40 : 28), { color: c.ink, size: 11 });
      }));
      pen.text('bin', A.x - 6, Y(0) + 28, { align: 'right', color: c.soft, size: 10 });
      [600, 1000, 1400, 1800].forEach(f => pen.text(`${hz(f)}`, X(f), Y(0) + 58, { color: c.soft, size: 10 }));
      pen.text('Hz', A.x + A.w, Y(0) + 58, { align: 'right', color: c.soft, size: 10 });
      pen.text('semelhança, em fração de N ÷ 2', A.x, 14, { align: 'left', color: c.soft, size: 11 });
      pen.text(`a cada ${apart(N)} · embaixo, o bin de cada tom`, A.x, Y(0) + 76, { align: 'left', color: c.soft, size: 10 });
    }

    function keyHtml() {
      const item = (cls, t) => `<span><i class="${cls}"></i>${t}</span>`;
      if (explore) return [item('l12-k-walk', 'a seta de cada amostra, uma na ponta da outra'), item('l12-k-match', 'a semelhança: do começo ao fim'), item('l12-k-start', 'onde o tom começa'),
        st.pinned ? item('l12-k-pin', 'caminhada fixada') : '', st.barsOn ? item('l12-k-pick', 'a sua roda de teste') : ''].join('');
      return [item('l12-k-bar', 'bin do teclado'), item('l12-k-faint', 'outro bin, não conferido'), item('l12-k-tone', 'um tom do teclado'), item('l12-k-line', 'a nota de corte de 25%'), item('l12-k-pick', 'a sua escolha')].join('');
    }

    function exploreWhy(m, re, im) {
      const x0 = () => signal().every(v => Math.abs(v) < 1e-9);
      const N = st.N, turns = st.f * N / FS, whole = Math.abs(turns - Math.round(turns)) < 1e-9, mT = Math.round(turns);
      const dir = st.phase === 0 ? 'para a direita' : `para onde o ponto do tom começou, ${phaseText(st.phase)}`;
      if (whole && mT === st.k && x0()) return `Todas as amostras são 0: ${st.f === 0 ? 'o ponto não gira nunca, e fica' : 'o ponto pula entre a parte'} ${st.f === 0 ? (st.phase === 90 ? 'na parte de baixo' : 'na parte de cima') : (st.phase === 90 ? 'de baixo e a de cima' : 'de cima e a de baixo')} da roda, onde a sombra esquerda-direita é zero. Não há nada para acumular, então a semelhança é 0,00.`;
      if (whole && mT === st.k && (mT === 0 || mT === N / 2)) return `${st.f === 0 ? 'Um tom de 0 Hz não gira nunca' : `Um tom de ${hz(st.f)} Hz troca de lado a cada amostra`}: ele é o próprio espelho, então as duas setas se acumulam, e a semelhança chega a N = ${N} quando o tom começa à direita ou à esquerda. Aqui ela é ${fmt(m)}.`;
      if (whole && mT === st.k) return `O tom dá exatamente ${turnsText(mT)} em ${N} amostras, como a roda de teste. Então as ${N} setinhas da seta direta apontam para o mesmo lado e se acumulam até N ÷ 2 = ${fmt(N / 2, N % 2 ? 1 : 0)}, enquanto a seta espelhada não vai a lugar nenhum. A seta da semelhança aponta ${dir}.`;
      if (whole) return `O tom dá ${turnsText(mT)} no bloco, e a roda de teste, ${turnsText(st.k)}: a diferença é um número inteiro de voltas, então a caminhada se fecha e a semelhança é 0,00.`;
      return `O tom dá ${fmt(turns)} voltas em ${N} amostras, que não é um número inteiro, então nenhuma roda de teste combina exatamente com ele. ${m < 0.005 ? 'Com este começo, a caminhada por acaso ainda volta para casa.' : `Esta caminhada termina a ${fmt(m)} de onde começou.`}`;
    }

    function pinCompare(m) {
      const p = st.pinned, d = `${hz(p.f)} Hz, N = ${p.N}, ${turnsText(p.k)}`;
      if (p.f === st.f && p.N === st.N && p.k === st.k && p.phase === st.phase) return `Fixada: ${d}, semelhança ${fmt(p.m)}. Mexa num controle para comparar.`;
      let tail = '';
      const t = st.f * st.N / FS, fits = Math.abs(t - Math.round(t)) < 1e-9, hit = fits && Math.round(t) === st.k && st.k > 0 && st.k < st.N / 2;
      if (p.f === st.f && p.N === st.N && p.k === st.k) tail = fits && st.k > 0 && st.k < st.N / 2 ? 'Mesmo tom, outro começo: a caminhada gira, e o comprimento continua igual.' : 'Mesmo tom, outro começo.';
      else if (p.f === st.f && st.N > p.N && hit) tail = 'Um bloco mais comprido dá mais setas para a seta direta acumular, então a roda que combina recebe mais.';
      else if (p.f === st.f && p.N === st.N && p.k !== st.k) tail = 'Mesmo bloco, outra roda de teste. Só a roda que dá o mesmo número de voltas que o tom acumula tudo.';
      return `Fixada: ${d}, semelhança ${fmt(p.m)}. Agora: ${hz(st.f)} Hz, N = ${st.N}, ${turnsText(st.k)}, semelhança ${fmt(m)}. ${tail}`;
    }

    function renderExplore() {
      const x = signal(), [re, im] = dft(x, st.k), m = Math.hypot(re, im), on = st.revealed;
      code({ f: st.f, N: st.N, k: st.k, p: st.phase });
      ['tone', 'phase', 'n', 'n-down', 'n-up', 'k', 'pin', 'play'].forEach(k => { $(k).disabled = !on; });
      $('tone').value = st.f; $('tone-out').textContent = `${hz(st.f)} Hz`;
      $('phase').value = st.phase; $('phase-out').textContent = phaseText(st.phase);
      $('n').value = st.N; $('n-out').textContent = `N = ${st.N}`;
      $('k').max = Math.floor(st.N / 2); $('k').value = st.k;
      $('k-out').textContent = `${turnsText(st.k)} no bloco, ${hz(st.k * FS / st.N)} Hz`;
      $('bars').hidden = !st.barsOn; $('bars-note').hidden = !st.barsOn;
      $('bars-note').textContent = `Este gráfico mostra o comprimento das setas da DFT: uma semelhança para cada bin, de 0 até N ÷ 2.${st.stage >= 3 ? ' Um tom entre dois bins se espalha pelos vizinhos, e a próxima seção vai usar isso.' : ''}`;
      $('key').innerHTML = keyHtml();
      if (on) {
        $('result').textContent = `esquerda-direita ${fmt(re)} · cima-baixo ${fmt(im)} · semelhança `;
        const sp = document.createElement('span'); sp.className = 'changed'; sp.textContent = fmt(m); $('result').append(sp);
        $('why').textContent = exploreWhy(m, re, im);
      } else { $('result').textContent = `${hz(st.f)} Hz, começo ${phaseText(st.phase)} · N = ${st.N}`; $('why').textContent = 'Responda à pergunta acima para ver a caminhada.'; }
      $('compare').hidden = !st.pinned;
      if (st.pinned) $('compare').textContent = pinCompare(m);
      $('walk').setAttribute('aria-label', on ? `A caminhada das setas de ${st.N} amostras contra a roda de teste de ${turnsText(st.k)}. Ela termina a ${fmt(m)} do começo: esquerda-direita ${fmt(re)}, cima-baixo ${fmt(im)}.` : 'A caminhada aparece depois da pergunta acima.');
      if (st.barsOn) {
        const half = Math.floor(st.N / 2), list = Array.from({ length: half + 1 }, (_, k) => Math.hypot(...dft(x, k)));
        const top = list.map((v, k) => [k, v]).filter(([, v]) => v > 0.005).slice(0, 8).map(([k, v]) => `${turnsText(k)}: ${fmt(v)}`);
        $('bars').setAttribute('aria-label', `Semelhança de cada roda de teste que dá de 0 a ${half} voltas inteiras no bloco. ${top.length ? `Diferentes de zero: ${top.join('; ')}${list.filter(v => v > 0.005).length > 8 ? '; e outras' : ''}.` : 'Todas zero.'}`);
      }
      walkStage.resize(); barStage.resize();
      if (audio.playing) audio.refresh();
      $('now').textContent = nowText();
      if (st.stage >= 2 && !st.saw16 && st.N === 16 && st.f === 2000 && st.k === 4) { st.saw16 = true; buildAsks(); }
    }

    function setPicks() {
      const ss = st0(), on = st.unlocked && isPress();
      const fill = (el, tones, bins, sel, kind) => {
        el.replaceChildren(...tones.map((f, i) => {
          const b = document.createElement('button'); b.type = 'button';
          b.textContent = `bin ${bins[i]} · ${hz(f)} Hz`; b.setAttribute('aria-pressed', String(sel === i)); b.disabled = !on;
          b.addEventListener('click', () => { st[kind] = i; st.fb = ''; readPress(); render(); host.querySelector(`[data-k="${kind}s"] button:nth-child(${i + 1})`).focus(); });
          return b;
        }));
      };
      fill($('rows'), ROWS, ss.rb, st.row, 'row'); fill($('cols'), COLS, ss.cb, st.col, 'col');
    }

    function readPress() {
      if (st.row === null || st.col === null) { st.fb = st.row === null && st.col === null ? '' : `Agora escolha o bin de ${st.row === null ? 'fileira' : 'coluna'}.`; return; }
      const ss = st0(), p = press(), x = block(), i = st.row, j = st.col;
      const rs = shares(x, ss.rb), cs = shares(x, ss.cb);
      if (ss.kind === 'long') { st.fb = ss.text; return; }
      const mates = (bins, tones, ix) => tones.filter((f, q) => q !== ix && bins[q] === bins[ix]);
      const rm = mates(ss.rb, ROWS, i), cm = mates(ss.cb, COLS, j);
      if (rm.length || cm.length) {
        const [tones, bins, ix, others] = rm.length ? [ROWS, ss.rb, i, rm] : [COLS, ss.cb, j, cm];
        st.fb = `O bin ${bins[ix]} é o mais próximo dos tons de ${joinList([tones[ix], ...others].sort((a, b) => a - b).map(hz))} Hz, então este toque pode ser ${[tones[ix], ...others].sort((a, b) => a - b).map(f => `a ${rm.length ? 'fileira' : 'coluna'} de ${hz(f)} Hz`).join(' ou ')}: o detector não tem como saber. Aumente o bloco até cada tom ter um bin só dele.`;
        return;
      }
      if (rs[i] < BAR || cs[j] < BAR) {
        const [bin, f, v, what] = rs[i] < BAR ? [ss.rb[i], ROWS[i], rs[i], 'fileira'] : [ss.cb[j], COLS[j], cs[j], 'coluna'];
        st.fb = `Bin ${bin} (${hz(f)} Hz): ${pct(v)}. Isso não passa da nota de corte de 25%. Escolha o bin de ${what} que passa.`;
        return;
      }
      const rowsOver = ROWS.map((f, q) => q).filter(q => rs[q] > BAR), colsOver = COLS.map((f, q) => q).filter(q => cs[q] > BAR);
      if (rowsOver.length > 1 || colsOver.length > 1) {
        const [tones, bins, over, vals, what] = rowsOver.length > 1 ? [ROWS, ss.rb, rowsOver, rs, 'fileira'] : [COLS, ss.cb, colsOver, cs, 'coluna'];
        st.fb = `${over.length === 2 ? 'Dois' : over.length} bins de ${what} passam da nota de corte: ${joinList(over.map(q => `bin ${bins[q]} (${hz(tones[q])} Hz) com ${pct(vals[q])}`))}. Uma tecla só conta quando exatamente uma ${what} passa, então o detector descarta este toque. Deixe um bin vazio de cada lado de cada tom.`;
        return;
      }
      const key = KEYS[i][j];
      if (ss.kind === 'tight') { st.fb = `Este toque daria ${key}, mas ${ss.tight[0]}. ${canFail(st.N) ? 'Sem um bin vazio entre eles, outro toque pode empurrar duas fileiras ou duas colunas para cima da nota de corte.' : 'Isso deixa pouca margem.'} Ache um tamanho com um bin vazio no meio e leia de novo.`; return; }
      if (key !== p.d) { st.fb = `Isso dá ${key}, mas o gráfico diz outra coisa para este toque: veja qual bin de ${i !== p.i ? 'fileira' : 'coluna'} é o mais alto.`; return; }
      st.decoded[st.block / 2] = key;
      st.fb = `O toque ${st.block / 2 + 1} é a tecla ${key}: fileira de ${hz(ROWS[i])} Hz (bin ${ss.rb[i]}, ${pct(rs[i])}) e coluna de ${hz(COLS[j])} Hz (bin ${ss.cb[j]}, ${pct(cs[j])}).`;
      if (st.decoded.every(Boolean)) {
        st.solved = true;
        const story = st.c.ix === 1 ? 'A central dos toques curtos também está funcionando.' : 'A ligação vai direto para o financeiro, já com a conta encontrada.';
        st.fb += ` Consertado: a linha lê ${st.decoded.join(' ')} com N = ${st.N}. ${story}`;
      }
    }

    function renderFix() {
      const ss = st0(), N = st.N;
      code({ N, b: nearBin(770, N) });
      $('task-text').textContent = st.c.text;
      ['n', 'n-down', 'n-up', 'play'].forEach(k => { $(k).disabled = !st.unlocked; });
      $('n').value = N; $('n-out').textContent = `N = ${N} · bins a cada ${apart(N)} · um bloco dura ${ms(N)}`;
      $('n-status').textContent = st.unlocked ? ss.text : 'Responda à pergunta acima para liberar N.';
      $('n-status').classList.toggle('k-bad', ss.kind !== 'good');
      $('key').innerHTML = keyHtml();
      const tl = $('timeline');
      tl.replaceChildren(...Array.from({ length: 7 }, (_, b) => {
        const btn = document.createElement('button'); btn.type = 'button';
        btn.textContent = b % 2 === 0 ? `Toque ${b / 2 + 1}` : 'pausa';
        if (b % 2 === 0 && st.decoded[b / 2]) btn.classList.add('l12-done');
        btn.setAttribute('aria-pressed', String(b === st.block));
        btn.setAttribute('aria-label', b % 2 === 0 ? `Toque ${b / 2 + 1}${st.decoded[b / 2] ? `, lido como ${st.decoded[b / 2]}` : ''}` : `Pausa após o toque ${(b + 1) / 2}`);
        btn.addEventListener('click', () => { st.block = b; st.row = null; st.col = null; st.fb = isPress() ? '' : 'Silêncio: nenhum bin passa da nota de corte, então não há tecla. Esta é a pausa entre dois toques.'; render(); tl.children[b].focus(); });
        return btn;
      }));
      setPicks();
      $('digits').textContent = st.decoded.map(d => d || '_').join(' ');
      $('pick-feedback').textContent = st.unlocked ? (st.fb || (isPress() ? 'Escolha um bin de fileira e um bin de coluna.' : 'Silêncio: nenhum bin passa da nota de corte, então não há tecla.')) : '';
      $('result').textContent = `N = ${N} · ${isPress() ? `toque ${st.block / 2 + 1}` : 'pausa'} · bins do teclado acima da nota de corte: `;
      const x = block(), rs = shares(x, ss.rb), cs = shares(x, ss.cb);
      const over = [...new Set([...ss.rb.filter((b, q) => rs[q] > BAR), ...ss.cb.filter((b, q) => cs[q] > BAR)])];
      const sp = document.createElement('span'); sp.className = over.length ? 'changed' : ''; sp.textContent = st.unlocked ? (over.length ? over.length : 'nenhum') : '?';
      $('result').append(sp);
      $('why').textContent = ''; $('why').hidden = true;
      $('another').hidden = !st.solved;
      $('walk').setAttribute('aria-label', isPress() ? `As primeiras ${N} amostras do toque ${st.block / 2 + 1}: dois tons que ora andam juntos, ora se desencontram.` : `A pausa após o toque ${(st.block + 1) / 2}: silêncio.`);
      $('bars').setAttribute('aria-label', `Bins do teclado com N = ${N}: ${ROWS.map((f, q) => `fileira ${hz(f)} Hz, bin ${ss.rb[q]}, ${pct(rs[q])}`).join('; ')}; ${COLS.map((f, q) => `coluna ${hz(f)} Hz, bin ${ss.cb[q]}, ${pct(cs[q])}`).join('; ')}. A nota de corte é 25%.`);
      if (st.solved && !st.announced) { st.announced = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' })); }
      walkStage.resize(); barStage.resize();
      if (audio.playing) audio.refresh();
      $('now').textContent = nowText();
    }

    const render = () => (explore ? renderExplore() : renderFix());

    function nowText() {
      if (!audio.playing) return explore ? 'Sem som. Aperte Tocar para ouvir o tom.' : 'Sem som. Aperte Tocar para ouvir os quatro toques.';
      return explore ? `Tocando ${hz(st.f)} Hz${st.f === 0 ? ', que é silêncio: um empurrão constante que não gira nunca' : ''}.` : 'Tocando os quatro toques, com as pausas entre eles, a 8.000 amostras por segundo, sem parar.';
    }
    function render8k() {
      if (explore) return Float32Array.from({ length: FS }, (_, n) => 0.8 * Math.cos(TAU * st.f * n / FS - st.phase * Math.PI / 180));
      const gap = Math.round(FS * 0.12), out = [];
      st.c.presses.forEach(p => { const x = pressBlock(p, p.len); x.forEach(v => out.push(v / 2.1)); for (let n = 0; n < gap; n++) out.push(0); });
      for (let n = 0; n < FS * 0.4; n++) out.push(0);
      return Float32Array.from(out);
    }
    const audio = K.player({ rate: FS, gain: 0.3, onChange: on => { $('play').textContent = on ? 'Parar' : 'Tocar'; $('now').textContent = nowText(); } });

    function buildAsks() {
      if (explore) {
        if (!$('ask').childElementCount) K.ask($('ask'), {
          question: 'Aqui está o tom de 2.000 Hz começando meia volta atrasado: −1, 0, 1, 0, e assim por diante. Faça a caminhada das 8 amostras dele contra a roda de teste de 2.000 Hz. Onde você vai parar?',
          options: [['right', '4 passos à direita'], ['left', '4 passos à esquerda'], ['up', '4 passos acima'], ['home', 'no ponto de partida']], right: 'left',
          hints: { right: 'Na amostra 0, a roda aponta para a direita e a amostra é −1. Para que lado é o passo?', up: 'Os passos para cima e para baixo vêm das amostras 1, 3, 5 e 7. Quanto valem essas amostras?', home: 'Veja as quatro primeiras amostras, uma de cada vez. Algum passo desfaz outro?' },
          explain: `Todos os passos vão para a esquerda, então a soma esquerda-direita é ${MINUS}4 e a soma cima-baixo é 0. A semelhança é 4, porque uma distância nunca é negativa.`,
          reveal: 'Pular: mostra aí',
          onSolved: () => { st.revealed = true; st.stage = 1; buildAsks(); render(); }, focusAfter: () => $('tone'),
        });
        if (st.stage >= 1 && !$('ask2').childElementCount) K.ask($('ask2'), {
          question: 'Fique com este tom, mas escute pelo dobro do tempo: N = 16. Qual é a semelhança com a roda de 2.000 Hz agora?',
          options: [['0', '0'], ['4', 'continua 4'], ['8', '8'], ['16', '16']], right: '8',
          hints: { 0: 'O tom ainda dá um número inteiro de voltas, e a roda também. Eles giram em velocidades diferentes?', 4: 'Agora a caminhada tem o dobro de amostras. Os passos novos vão para o mesmo lado?', 16: 'Conte os passos: só uma amostra em cada duas é diferente de zero.' },
          explain: 'São o dobro de amostras, todas andando para o mesmo lado, então a caminhada tem comprimento 8, que é N ÷ 2. Confira: arraste o tamanho do bloco até N = 16, com o tom em 2.000 Hz, e a roda de teste passa sozinha para 4 voltas. O gráfico de baixo mostra todos os bins de uma vez.',
          reveal: 'Pular: mostra aí',
          onSolved: () => { Object.assign(st, { barsOn: true, stage: 2 }); render(); }, focusAfter: () => $('n'),
        });
        if (st.stage >= 2 && st.saw16 && !$('ask3').childElementCount) K.ask($('ask3'), {
          question: 'Mais uma. Fique em N = 16 e leve o tom de 2.000 para 2.250 Hz, no meio de dois bins. Antes de mexer, diga: o que vai acontecer com as semelhanças no gráfico?',
          options: [['moves', 'A barra grande muda de lugar, e as outras continuam 0'], ['same', 'A barra grande fica onde está, e as outras continuam 0'], ['spread', 'A barra grande encolhe, e as outras crescem'], ['vanish', 'A barra grande some, e as outras continuam 0']], right: 'spread',
          hints: { moves: 'Com N = 16, os bins ficam a cada 500 Hz. Existe um em 2.250?', same: 'Um tom de 2.250 Hz dá quatro voltas e meia em 16 amostras. A caminhada dele contra a roda de 2.000 Hz ainda vai para um lado só?', vanish: 'O tom continua lá, do mesmo tamanho. Todas as caminhadas podem se fechar quando nenhuma roda dá o número de voltas dele?' },
          explain: 'Nenhuma roda dá quatro voltas e meia em 16 amostras, então nenhuma caminhada se acumula por inteiro e nenhuma se fecha. Agora ponha o tom em 2.250 Hz e leia o gráfico. Essa foi a última pergunta.',
          reveal: 'Pular: mostra aí',
          onSolved: () => { st.stage = 3; render(); }, focusAfter: () => $('n'),
        });
        return;
      }
      $('ask2').replaceChildren();
      if (st.c.ix !== 0) { st.unlocked = true; return; }
      if (st.unlocked) return;
      K.ask($('ask2'), {
        question: 'Antes de mexer em N: um bloco mais comprido separa melhor os tons próximos. Então por que não pegar logo o maior que o controle deixa, N = 400?',
        options: [['press', 'Um bloco duraria mais que o toque mais curto'], ['limit', 'Os bins passariam de 4.000 Hz'], ['collide', 'Os tons voltariam a dividir bins'], ['nothing', 'Nada impede: quanto mais comprido, melhor']], right: 'press',
        hints: { limit: 'Um bloco mais comprido aperta os bins entre 0 Hz e o limite de Nyquist. Ele cria algum acima disso?', collide: 'Um bloco mais comprido deixa os bins mais juntos. Dois tons podem acabar mais perto do mesmo bin?', nothing: 'Quanto duram 400 amostras, a 8.000 por segundo? Compare com o tempo que uma tecla fica apertada.' },
        explain: '400 amostras duram 400 ÷ 8.000 = 50 ms, e um toque rápido pode acabar em mais ou menos 40 ms. Então o bloco precisa ser comprido o bastante para separar os tons e curto o bastante para caber num toque. Ache um tamanho que faça as duas coisas.',
        onSolved: () => { st.unlocked = true; render(); }, focusAfter: () => $('n'),
      });
    }

    if (!explore) {
      ['tone-control', 'phase-control', 'k-control', 'pin', 'jump', 'ask3'].forEach(k => { $(k).hidden = true; });
      ['task', 'picks', 'timeline'].forEach(k => { $(k).hidden = false; });
      $('picks').before($('timeline'));
      $('title').textContent = 'Conserte o defeito: leia o número da conta';
      $('n').max = 400; $('bars-note').hidden = true;
      $('reset').textContent = 'Recomeçar';
    }
    buildAsks();

    const wheel = { hz: 0, at: '' };
    const setN = v => {
      const N = Math.max(Number($('n').min), Math.min(Number($('n').max), Math.round(v)));
      if (explore) {
        if (wheel.at !== `${st.k}/${st.N}`) wheel.hz = st.k * FS / st.N;
        st.N = N; st.k = Math.min(Math.floor(N / 2), Math.round(wheel.hz * N / FS));
        wheel.at = `${st.k}/${N}`;
      }
      else { st.N = N; st.row = null; st.col = null; st.fb = isPress() ? '' : st.fb; }
      render();
    };
    $('n').addEventListener('input', () => setN(Number($('n').value)));
    $('n-down').addEventListener('click', () => setN(st.N - 1));
    $('n-up').addEventListener('click', () => setN(st.N + 1));
    $('tone').addEventListener('input', () => { st.f = Number($('tone').value); render(); });
    $('phase').addEventListener('input', () => { st.phase = Number($('phase').value); render(); });
    $('k').addEventListener('input', () => { st.k = Number($('k').value); render(); });
    $('pin').addEventListener('click', () => { const x = signal(), pts = walkOf(x, st.k); st.pinned = { f: st.f, phase: st.phase, N: st.N, k: st.k, pts, m: Math.hypot(...pts[pts.length - 1]) }; render(); });
    $('play').addEventListener('click', () => (audio.playing ? audio.stop() : audio.play(render8k)));
    $('another').addEventListener('click', () => {
      audio.stop();
      const ix = (st.c.ix + 1) % CASES.length;
      Object.assign(st, { c: makeCase(ix), N: 40, block: 0, row: null, col: null, decoded: [null, null, null, null], solved: false, fb: '' });
      buildAsks(); render(); $('n').focus();
    });
    $('reset').addEventListener('click', () => {
      audio.stop();
      if (explore) Object.assign(st, st.stage >= 3 ? { f: 2000, phase: 180, N: 8, k: 2, pinned: null } : { pinned: null });
      else Object.assign(st, { N: 40, block: 0, row: null, col: null, decoded: [null, null, null, null], solved: false, fb: '' });
      render(); $('reset').focus();
    });
    render();
    return { stop: () => audio.stop() };
  }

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
