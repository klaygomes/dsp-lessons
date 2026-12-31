const CSS = `
.k-fig .w-pass { fill: var(--input-soft); }
.k-fig .w-mirror { fill: var(--paper-2); }
.k-fig .w-stripe-bg { fill: var(--paper); }
.k-fig .w-stripe { stroke: var(--ink-soft); stroke-width: 1.2; opacity: 0.55; }
.k-fig .w-tb { fill: var(--paper-2); }
.k-fig .w-strip { fill: var(--input-soft); stroke: var(--input); stroke-width: 0.8; }
.k-fig .w-ref { stroke: var(--ink-soft); stroke-width: 1.5; stroke-dasharray: 6 5; fill: none; }
.k-fig .w-main { stroke: var(--ink); stroke-width: 2.4; fill: none; }
.k-fig .w-thin { stroke: var(--ink); stroke-width: 1.3; fill: none; }
.k-fig .w-dot { stroke: var(--ink-soft); stroke-width: 2.4; stroke-dasharray: 0.5 4.5; stroke-linecap: round; fill: none; }
.k-fig .w-dashdot { stroke: var(--ink-soft); stroke-width: 1.8; stroke-dasharray: 9 3 2 3; fill: none; }
.k-fig .w-win { stroke: var(--input); stroke-width: 2.2; fill: none; }
.k-fig .w-m-ink { fill: var(--ink); }
.k-fig .w-m-soft { fill: var(--ink-soft); }
.k-fig .w-m-hollow { fill: var(--paper); stroke: var(--ink); stroke-width: 1.5; }
.k-fig .w-m-soft-hollow { fill: var(--paper); stroke: var(--ink-soft); stroke-width: 1.5; }
.k-fig .w-m-accent { fill: var(--accent); }
.k-fig .w-ghost { stroke: var(--ink-soft); stroke-width: 1.5; opacity: 0.4; fill: none; }
.k-fig .w-ghost-band { fill: var(--accent); }
.k-fig .w-ghost-path { stroke: var(--ink); stroke-width: 1.3; stroke-dasharray: 2 5; stroke-linecap: round; fill: none; }
.k-fig .w-sum { stroke: var(--accent); stroke-width: 3.5; }
.k-fig .w-hump { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: 1.4; }
.k-fig .w-left-out { fill: var(--accent-soft); stroke: var(--accent); stroke-width: 1.4; }
.k-fig .w-lo-bg { fill: var(--accent-soft); }
.k-fig .w-lo-line { stroke: var(--ink); stroke-width: 1.4; }
.k-fig .w-ring-dot { fill: var(--paper); stroke: var(--ink); stroke-width: 2.2; }
.k-fig .w-cell { fill: var(--paper); stroke: var(--ink); stroke-width: 1.2; }
.k-fig .w-cell-on { fill: var(--accent-soft); stroke: var(--accent); stroke-width: 1.6; }
.k-fig .w-bar-accent { fill: var(--accent); }
.k-fig .w-bar { fill: var(--ink); }
.k-fig .w-bar-soft { fill: var(--ink-soft); }
.k-fig .w-out { stroke: var(--accent); stroke-width: 2.4; fill: none; }
.k-fig .w-arc { stroke: var(--ink-soft); stroke-width: 1.3; fill: none; }
`.replace(/\n/g, ' ').trim();

export default k => {
  const { g, line, path, rect, circle, text, plot, axes, stems, arrow, check, step, fmt, hz, range, masked } = k;
  const FS = 16000, M = '−', PI = Math.PI;
  const r2 = v => Math.round(v * 100) / 100;
  const hI = m => (m === 0 ? 0.5 : Math.sin(PI * m / 2) / (PI * m));
  const weight = { rect: () => 1, hamming: (m, N) => 0.54 + 0.46 * Math.cos(2 * PI * m / (N - 1)), hann: (m, N) => 0.5 + 0.5 * Math.cos(2 * PI * m / (N - 1)) };
  const resp = (kind, N) => {
    const half = (N - 1) / 2, c = range(0, half).map(m => hI(m) * weight[kind](m, N));
    return f => { const t = 2 * PI * f / FS; let s = c[0]; for (let m = 1; m <= half; m++) s += 2 * c[m] * Math.cos(t * m); return s; };
  };
  const winResp = (kind, N) => {
    const half = (N - 1) / 2, w = range(0, half).map(m => weight[kind](m, N)), w0 = w[0] + 2 * w.slice(1).reduce((a, b) => a + b, 0);
    return f => { const t = 2 * PI * f / FS; let s = w[0]; for (let m = 1; m <= half; m++) s += 2 * w[m] * Math.cos(t * m); return s / w0; };
  };
  const ideal = f => (f < 4000 ? 1 : f > 4000 ? 0 : 0.5);
  const poly = (P, fn, from, to, n, o = {}) => {
    const d = range(0, n).map(i => { const x = from + (to - from) * i / n; return `${i ? 'L' : 'M'}${r2(P.X(x))} ${r2(P.Y(Math.max(P.ys[0], Math.min(P.ys[1], fn(x)))))}`; }).join('');
    return path(d, { cls: 'w-main', ...o });
  };
  const stepPath = (P, o = {}) => path(`M${P.X(P.xs[0])} ${P.Y(1)}H${P.X(4000)}V${P.Y(0)}H${P.X(P.xs[1])}`, { cls: 'w-ref', ...o });
  const vec = (x1, y1, x2, y2, cls = 'k-vec') => {
    const a = Math.atan2(y2 - y1, x2 - x1), L = 11, W = 5, bx = x2 - L * Math.cos(a), by = y2 - L * Math.sin(a);
    const p = [[x2, y2], [bx + W * Math.sin(a), by - W * Math.cos(a)], [bx - W * Math.sin(a), by + W * Math.cos(a)]].map(([x, y]) => `${r2(x)},${r2(y)}`).join(' ');
    return g({}, line(x1, y1, bx, by, { cls }), `<polygon class="k-head" points="${p}"/>`);
  };
  const marker = (shape, x, y, cls = 'w-m-ink', s = 5) => {
    if (shape === 'circle') return circle(x, y, s, { cls });
    if (shape === 'square') return rect(x - s, y - s, 2 * s, 2 * s, { cls });
    if (shape === 'triangle') return path(`M${r2(x)} ${r2(y - s * 1.2)}L${r2(x + s * 1.1)} ${r2(y + s * 0.8)}L${r2(x - s * 1.1)} ${r2(y + s * 0.8)}Z`, { cls });
    return path(`M${r2(x)} ${r2(y - s * 1.3)}L${r2(x + s)} ${r2(y)}L${r2(x)} ${r2(y + s * 1.3)}L${r2(x - s)} ${r2(y)}Z`, { cls });
  };
  const key = (x, y, items, o = {}) => {
    const { dx = 230, dy = 22, cols = items.length } = o;
    return g({}, items.map(([cls, shape, mcls, label], i) => {
      const lx = x + (i % cols) * dx, ly = y + Math.floor(i / cols) * dy;
      return g({}, line(lx, ly - 4, lx + 30, ly - 4, { cls }), shape ? marker(shape, lx + 15, ly - 4, mcls, 4.5) : '', text(lx + 38, ly, label, { anchor: 'start', cls: 'k-label' }));
    }));
  };
  const stripeDefs = slug => `<defs><pattern id="${slug}-stripe" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="7" height="7" class="w-stripe-bg"/><line x1="0" y1="0" x2="0" y2="7" class="w-stripe"/></pattern></defs>`;
  const hzTicks = (list, last = 'Hz') => list.map((f, i) => [f, i === list.length - 1 && last ? `${hz(f)} ${last}` : hz(f)]);
  const yTicks = list => list.map(v => [v, fmt(v, v % 1 ? (Math.abs(v * 10 % 1) > 1e-9 ? 2 : 1) : 0)]);

  const wheel16k = (L) => {
    const ph = L.phone, cx = ph ? 180 : 210, cy = ph ? 168 : 172, R = ph ? 104 : 118;
    const at = (d, r = R) => [cx + r * Math.cos(d * PI / 180), cy - r * Math.sin(d * PI / 180)];
    const wedge = (a0, a1, cls, fill) => { const [x0, y0] = at(a0), [x1, y1] = at(a1); return path(`M${cx} ${cy}L${r2(x0)} ${r2(y0)}A${R} ${R} 0 0 0 ${r2(x1)} ${r2(y1)}Z`, { cls, fill }); };
    const tones = [[0, '0 Hz'], [45, '2.000'], [90, '4.000 Hz'], [135, '6.000'], [180, '8.000 Hz']];
    const stops = [[0, 'n = 0, 4'], [90, '1'], [180, '2'], [270, '3']], rs = R * 0.7;
    const [dx, dy] = at(0, R * 0.7);
    const textX = ph ? 24 : 400;
    const lines = ph
      ? [['k-name', '360° × tom ÷ 16.000 por amostra'], ['k-label', '4.000 Hz: 90° por amostra'], ['k-label', '8.000 Hz, o limite da banda larga: 180°']]
      : [['k-name', '360° × tom ÷ 16.000 por amostra'], ['k-label', '4.000 Hz gira 90°: um quarto de volta'], ['k-label', '8.000 Hz, limite da banda larga: 180°'], ['k-label', 'metade de baixo: setas espelhadas']];
    return [
      stripeDefs(L.slug),
      step(1, 'a roda a 16.000 amostras por segundo: um quarto passa, um quarto é removido, metade é espelho',
        wedge(0, 90, 'w-pass'), wedge(90, 180, '', `url(#${L.slug}-stripe)`),
        path(`M${cx - R} ${cy}A${R} ${R} 0 0 0 ${cx + R} ${cy}Z`, { cls: 'w-mirror' }),
        line(cx - R, cy, cx + R, cy, { cls: 'k-axis' }), circle(cx, cy, R, { cls: 'k-wheel', fill: 'none' }), circle(cx, cy, R * 0.7, { cls: 'w-ghost-path' }),
        masked(...at(45, R * 0.55), 'passa', { cls: 'k-name', size: 15 }),
        masked(...at(135, R * 0.55), 'remove', { cls: 'k-name', size: 15 }),
        text(cx, cy + R * (ph ? 0.32 : 0.45), 'setas espelhadas', { cls: 'k-label' }),
        tones.map(([d, s]) => { const [x, y] = at(d), [lx, ly] = at(d, R + 16); return g({}, circle(x, y, 4.5, { cls: 'k-stem-dot' }), text(d === 0 ? lx - 4 : d === 180 ? lx + 4 : lx, ly + (d === 90 ? -2 : 4), s, { anchor: d === 0 ? 'start' : d === 180 ? 'end' : d === 45 ? 'start' : d === 135 ? 'end' : 'middle', cls: 'k-num' })); }),
        stops.map(([d, s]) => { const [x, y] = at(d, rs), [lx, ly] = at(d, rs - 14); return g({}, circle(x, y, 3, { cls: 'k-stop' }), text(lx, d === 0 || d === 180 ? ly - 10 : d === 90 ? ly + 10 : ly - 2, s, { cls: 'k-tick', anchor: d === 0 ? 'end' : d === 180 ? 'start' : 'middle' })); }),
        lines.map(([cls, s], i) => text(textX, (ph ? 330 : 120) + i * 26, s, { anchor: 'start', cls }))),
      step(2, 'o ponto de 4.000 Hz anda um quarto de volta, 90°, por amostra, durante quatro amostras',
        g({ anim: { k: 'turn', r0: '360deg', steps: 5, d: 0.4, len: 4 }, style: `transform-origin:${cx}px ${cy}px` },
          line(cx, cy, dx, dy, { cls: 'k-spoke-line' }), circle(dx, dy, 7, { cls: 'k-dot' })),
        text(textX, ph ? 330 + 3 * 26 : 120 + 4 * 26, ph ? 'anel pontilhado: 4.000 Hz, n = 0 a 4' : 'anel: 4.000 Hz, amostras n = 0 a 4', { anchor: 'start', cls: 'k-label' })),
    ];
  };

  const cutoff = (L) => {
    const ph = L.phone, P = plot({ x: ph ? 48 : 70, y: 50, w: ph ? 268 : 600, h: 170, xs: [0, 8000], ys: [0, 1.12] });
    return [
      axes(P, { zero: false, yTicks: [[0, '0'], [0.5, '0,5'], [1, '1']], xTicks: hzTicks(ph ? [0, 4000, 8000] : [0, 2000, 4000, 6000, 8000]), yTitle: 'ganho, a partir de 0', xTitle: 'tom de entrada, a partir de 0 Hz' }),
      line(P.x0, P.Y(0.5), P.X(4000), P.Y(0.5), { cls: 'k-guide' }),
      path(`M${P.x0} ${P.Y(1)}H${P.X(4000)}V${P.Y(0)}H${P.x1}`, { cls: 'w-main' }),
      circle(P.X(4000), P.Y(0.5), 6, { cls: 'k-dot' }),
      text(P.X(4000) + (ph ? -10 : 12), P.Y(0.5) + (ph ? -8 : 5), ph ? 'freq. de corte: 4.000 Hz' : 'frequência de corte: 4.000 Hz, ganho 0,5', { anchor: ph ? 'end' : 'start', cls: 'k-num-accent' }),
      text(P.X(2000), P.Y(1) - 10, 'guarda: ganho 1', { cls: 'k-label' }),
      text(P.X(6000), P.Y(0) - 10, 'remove: ganho 0', { cls: 'k-label' }),
    ];
  };

  const fir = (L) => {
    const ph = L.phone, co = [0.1, 0.3, 0.5, 0.3, 0.1];
    const A = ph ? plot({ x: 40, y: 50, w: 290, h: 64, xs: [-0.5, 8.5], ys: [0, 1.1] }) : plot({ x: 30, y: 80, w: 190, h: 90, xs: [-0.5, 8.5], ys: [0, 1.1] });
    const B = ph ? plot({ x: 40, y: 330, w: 290, h: 64, xs: [-0.5, 8.5], ys: [0, 0.6] }) : plot({ x: 506, y: 80, w: 190, h: 90, xs: [-0.5, 8.5], ys: [0, 0.6] });
    const bx = ph ? 70 : 262, by = ph ? 186 : 92, cw = ph ? 44 : 36, bw = cw * 5 + 20;
    const cells = co.map((v, i) => [bx + 10 + i * cw, by + 34]);
    const nTicks = [[0, 'n = 0'], [4, '4'], [8, '8']];
    return [
      text(A.x0, A.y0 - 22, 'entra: um estalo, 1 e zeros', { anchor: 'start', cls: 'k-name' }),
      axes(A, { xTicks: nTicks }), stems(A, range(0, 8).map(n => [n, n ? 0 : 1]), { dot: 4 }),
      text(A.X(0) + 10, A.Y(1) + 4, '1', { anchor: 'start', cls: 'k-num' }),
      rect(bx, by, bw, 92, { cls: 'k-box', rx: 6 }),
      text(bx + bw / 2, by + 22, 'filtro FIR', { cls: 'k-name' }),
      cells.map(([x, y], i) => g({}, rect(x, y, cw - 4, 26, { cls: 'w-cell', rx: 3 }), text(x + (cw - 4) / 2, y + 17, fmt(co[i], 1), { cls: 'k-num' }), text(x + (cw - 4) / 2, y + 44, `h[${i}]`, { cls: 'k-tick' }))),
      ph ? g({}, arrow(L.slug, [[180, 146], [180, by - 6]]), arrow(L.slug, [[180, by + 98], [180, 290]]))
        : g({}, arrow(L.slug, [[A.x1 + 8, by + 46], [bx - 6, by + 46]]), arrow(L.slug, [[bx + bw + 6, by + 46], [B.x0 - 14, by + 46]])),
      text(B.x0, B.y0 - 22, 'sai: a lista de coeficientes', { anchor: 'start', cls: 'k-name' }),
      axes(B, { xTicks: nTicks }),
      step(1, 'o estalo encontra um coeficiente de cada vez, um por amostra',
        co.map((_, i) => g({}, rect(cells[i][0], cells[i][1], cw - 4, 26, { cls: 'w-cell-on', rx: 3 }), text(cells[i][0] + (cw - 4) / 2, cells[i][1] + 17, fmt(co[i], 1), { cls: 'k-num' })))),
      step(2, 'saem 0,1, 0,3, 0,5, 0,3, 0,1, um número por amostra',
        co.map((v, i) => g({ anim: { k: 'in', d: 0.6 + i * 0.8, len: 0.5 } }, stems(B, [[i, v]], { dot: 4, labels: () => (ph ? '' : fmt(v, 1)) })))),
      step(3, 'e depois acaba: zeros para sempre',
        g({ anim: { k: 'in', d: 4.6, len: 0.6 } }, stems(B, range(5, 8).map(n => [n, 0]), { dot: 4 }),
          text(B.X(6.5), B.y1 + 44, 'e depois acaba', { cls: 'k-note-accent' }))),
    ];
  };

  const idealFig = (L) => {
    const ph = L.phone;
    const P = ph ? plot({ x: 36, y: 64, w: 300, h: 170, xs: [-16, 16], ys: [-0.16, 0.56] }) : plot({ x: 60, y: 64, w: 400, h: 180, xs: [-16, 16], ys: [-0.16, 0.56] });
    const S = ph ? plot({ x: 60, y: 356, w: 250, h: 80, xs: [0, 8000], ys: [0, 1.1] }) : plot({ x: 540, y: 104, w: 150, h: 110, xs: [0, 8000], ys: [0, 1.1] });
    const lab = { 0: '0,5000', 1: '0,3183', [-3]: `${M}0,1061` };
    return [
      text(P.x0, 30, 'os coeficientes do passa-baixas ideal, h[n]', { anchor: 'start', cls: 'k-name' }),
      axes(P, { yTicks: [[0.5, '0,5'], [0, '0']], xTicks: [[-15, `${M}15`], [-5, `${M}5`], [0, 'n = 0'], [5, '5'], [15, '15']] }),
      stems(P, range(-15, 15).map(n => [n, hI(n)]), { dot: 3.5 }),
      Object.entries(lab).map(([n, s]) => text(P.X(Number(n)) + (Number(n) === -3 ? -8 : 0), hI(Number(n)) >= 0 ? P.Y(hI(Number(n))) - 10 : P.Y(hI(Number(n))) + 4, s, { cls: 'k-num', anchor: Number(n) === 1 ? 'start' : Number(n) === -3 ? 'end' : 'middle' })),
      arrow(L.slug, [[P.X(-12), P.y0 + (ph ? 102 : 62)], [P.x0, P.y0 + (ph ? 102 : 62)]]), arrow(L.slug, [[P.X(12), P.y0 + (ph ? 102 : 62)], [P.x1, P.y0 + (ph ? 102 : 62)]]),
      text(P.x0, P.y0 + (ph ? 90 : 50), 'não acaba', { anchor: 'start', cls: 'k-tick' }), text(P.x1, P.y0 + (ph ? 90 : 50), 'não acaba', { anchor: 'end', cls: 'k-tick' }),
      ph ? arrow(L.slug, [[180, 290], [180, 318]]) : arrow(L.slug, [[P.x1 + 14, 160], [S.x0 - 10, 160]]),
      text(S.x0, S.y0 - 14, 'o ganho: o degrau', { anchor: 'start', cls: 'k-name' }),
      axes(S, { zero: false, yTicks: [[0, '0'], [1, '1']], xTicks: [[0, '0'], [4000, '4.000'], [8000, '8.000 Hz']] }),
      path(`M${S.x0} ${S.Y(1)}H${S.X(4000)}V${S.Y(0)}H${S.x1}`, { cls: 'w-main' }),
    ];
  };

  const truncation = (L) => {
    const ph = L.phone;
    const P = ph ? plot({ x: 30, y: 60, w: 310, h: 140, xs: [-24, 24], ys: [-0.15, 0.55] }) : plot({ x: 40, y: 70, w: 330, h: 180, xs: [-24, 24], ys: [-0.15, 0.55] });
    const S = ph ? plot({ x: 60, y: 310, w: 270, h: 160, xs: [-1, 32], ys: [0.4, 1.2] }) : plot({ x: 450, y: 70, w: 240, h: 180, xs: [-1, 32], ys: [0.4, 1.2] });
    const kept = [1, 3, 7, 11, 15, 19, 23, 27, 31];
    let tot = 0;
    const totals = kept.map(K => { const m = (K - 1) / 2; tot += m === 0 ? 0.5 : 2 * hI(m); return tot; });
    const label = { 0: '0,5000', 1: '1,1366', 2: '0,9244', 8: '0,9802' };
    const stair = i => g({},
      line(S.X(kept[i]), S.Y(totals[i]), S.X(i < 8 ? kept[i + 1] : 32), S.Y(totals[i]), { cls: 'w-main' }),
      i ? line(S.X(kept[i]), S.Y(totals[i - 1]), S.X(kept[i]), S.Y(totals[i]), { cls: 'w-thin' }) : '',
      circle(S.X(kept[i]), S.Y(totals[i]), 3.5, { cls: 'w-m-ink' }),
      label[i] ? text(i === 0 ? S.X(3) + 8 : S.X(kept[i]) + (i === 8 ? -4 : 6), S.Y(totals[i]) + (i === 0 ? 4 : totals[i] > 1 ? -8 : 16), label[i], { anchor: i === 8 ? 'end' : 'start', cls: 'k-num' }) : '');
    const pairStems = m => stems(P, m === 0 ? [[0, 0.5]] : [[-m, hI(m)], [m, hI(m)]], { dot: 3 });
    const at = i => ({ k: 'in', d: 0.3 + i * 0.75, len: 0.5 });
    return [
      text(P.x0, 30, ph ? 'guardados: n de −15 a 15' : 'guardados: n de −15 a 15; fora: apagados', { anchor: 'start', cls: 'k-name' }),
      axes(P, { yTicks: [[0.5, '0,5'], [0, '0']], xTicks: [[-23, `${M}23`], [-15, `${M}15`], [0, 'n = 0'], [15, '15'], [23, '23']] }),
      g({ cls: 'k-faint' }, stems(P, range(16, 23).flatMap(m => [[-m, hI(m)], [m, hI(m)]]), { cls: 'k-stem-soft', dot: 3 })),
      line(P.X(-15.5), P.y0, P.X(-15.5), P.y1, { cls: 'k-grid' }), line(P.X(15.5), P.y0, P.X(15.5), P.y1, { cls: 'k-grid' }),
      text(ph ? 20 : S.x0, ph ? S.y0 - 30 : 30, 'total acumulado = ganho em 0 Hz', { anchor: 'start', cls: 'k-name' }),
      axes(S, { zero: false, yTicks: [[0.4, '0,4'], [1, '1']], xTicks: [[1, '1'], [15, '15'], [31, '31']], xTitle: 'coeficientes guardados' }),
      line(S.x0, S.Y(1), S.x1, S.Y(1), { cls: 'w-ref' }), text(S.x1, S.Y(0.62), 'tracejado: o ideal,', { anchor: 'end', cls: 'k-tick' }), text(S.x1, S.Y(0.62) + 16, 'exatamente 1', { anchor: 'end', cls: 'k-tick' }),
      step(1, 'o coeficiente do meio sozinho: 0,5000; depois o primeiro par: 1,1366',
        g({ anim: at(0) }, pairStems(0), stair(0)), g({ anim: at(1) }, pairStems(1), stair(1))),
      range(2, 8).map(i => step(i, `o par ±${2 * i - 1} leva o total a ${fmt(totals[i], 4)}`, g({ anim: at(i) }, pairStems(2 * i - 1), stair(i)))),
    ];
  };

  const pairCosine = (L) => {
    const ph = L.phone, ox = ph ? 70 : 90, oy = ph ? 160 : 170, R = ph ? 110 : 120, th = 45;
    const tip = d => [ox + R * Math.cos(d * PI / 180), oy - R * Math.sin(d * PI / 180)];
    const [ax, ay] = tip(th), [bx, by] = tip(-th), sumX = ox + 2 * R * Math.cos(th * PI / 180);
    const arc = (d0, d1, r) => { const a = [ox + r * Math.cos(d0 * PI / 180), oy - r * Math.sin(d0 * PI / 180)], b = [ox + r * Math.cos(d1 * PI / 180), oy - r * Math.sin(d1 * PI / 180)]; return path(`M${r2(a[0])} ${r2(a[1])}A${r} ${r} 0 0 ${d1 > d0 ? 0 : 1} ${r2(b[0])} ${r2(b[1])}`, { cls: 'w-arc', 'marker-end': `url(#${L.slug}-arrow)` }); };
    const ix = ph ? 180 : 560, iy = ph ? 450 : 170, iR = ph ? 52 : 70;
    return [
      line(ox - 20, oy, ox + 2 * R + 26, oy, { cls: 'k-axis' }),
      step(1, 'as duas setas giram em sentidos opostos, 45° cada',
        g({ anim: { k: 'turn', r0: `${th}deg`, steps: 16, d: 0.3, len: 2.4 }, style: `transform-origin:${ox}px ${oy}px` }, vec(ox, oy, ax, ay)),
        g({ anim: { k: 'turn', r0: `${-th}deg`, steps: 16, d: 0.3, len: 2.4 }, style: `transform-origin:${ox}px ${oy}px` }, vec(ox, oy, bx, by))),
      arc(4, th - 4, R * 0.42), arc(-4, -th + 4, R * 0.42),
      text(ox + R * 0.5, oy - R * 0.1 - 6, '45°', { anchor: 'start', cls: 'k-num' }),
      text(ax + 6, ay - 8, ph ? 'h[−m]: m à frente' : 'h[−m]: girada m passos à frente', { anchor: 'start', cls: 'k-label' }),
      text(bx + 6, by + 18, ph ? 'h[m]: m atrás' : 'h[m]: voltada m passos atrás', { anchor: 'start', cls: 'k-label' }),
      line(ax, ay, ax, oy, { cls: 'k-guide' }), line(bx, by, bx, oy, { cls: 'k-guide' }),
      text(ax + 8, oy - 24, ph ? 'cima e baixo somem' : 'as partes de cima e de baixo se cancelam', { anchor: 'start', cls: 'k-tick' }),
      step(2, 'a soma fica deitada, com comprimento 2 h[m] cos(m × passo)',
        g({ anim: { k: 'scale', sx: 1 / Math.cos(th * PI / 180), d: 0.3, len: 2.4 }, style: `transform-origin:${ox}px ${oy}px` }, line(ox, oy + 1, sumX, oy + 1, { cls: 'w-sum' })),
        g({}, circle(sumX, oy, 5, { cls: 'k-dot' }), text(ph ? 20 : 30, oy + R * 0.5 + (ph ? 64 : 70), ph ? 'soma: 2 h[m] cos(m × passo)' : 'a soma, deitada: 2 h[m] cos(m × passo)', { anchor: 'start', cls: 'k-num-accent' }))),
      step(3, 'em 90 graus, 4.000 Hz, um par ímpar soma zero',
        g({},
        ph ? line(20, 340, 340, 340, { cls: 'k-grid' }) : line(410, 40, 410, 300, { cls: 'k-grid' }),
        line(ix - iR - 10, iy, ix + iR + 10, iy, { cls: 'k-axis' }),
        vec(ix, iy, ix, iy - iR), vec(ix, iy, ix, iy + iR),
        circle(ix, iy, 5, { cls: 'k-dot' }),
        text(ix + 10, iy - 8, 'soma: 0', { anchor: 'start', cls: 'k-num-accent' }),
        text(ix, ph ? 372 : 66, 'em 90°: 4.000 Hz, m ímpar', { cls: 'k-name' }),
        text(ix, iy + iR + 28, ph ? 'para cima e para baixo' : 'setas para cima e para baixo', { cls: 'k-label' }))),
    ];
  };

  const pairBars = (L) => {
    const ph = L.phone, turn = 2 * PI * 4500 / FS;
    const parts = [0.5, ...range(1, 15, 2).map(m => 2 * hI(m) * Math.cos(m * turn))];
    const total = parts.reduce((a, b) => a + b, 0);
    if (ph) {
      const zx = 150, sc = 300, top = 70, rh = 24, names = ['h[0]', ...range(1, 15, 2).map(m => `m = ${m}`), 'soma'];
      const I = plot({ x: 40, y: 420, w: 280, h: 60, xs: [0, 2], ys: [-1.1, 1.1] });
      return [
        text(20, 30, '4.500 Hz: a parte de cada par', { anchor: 'start', cls: 'k-name' }),
        line(zx, top - 14, zx, top + 10 * rh, { cls: 'k-axis' }), text(zx, top - 20, '0', { cls: 'k-tick' }),
        [...parts, total].map((v, i) => {
          const y = top + i * rh + (i === 10 ? 6 : 0), x1 = zx + v * sc;
          return g({}, text(20, y + 14, names[i], { anchor: 'start', cls: 'k-tick' }),
            rect(Math.min(zx, x1), y + 3, Math.abs(x1 - zx), 14, { cls: i === 10 ? 'w-bar-accent' : i === 0 ? 'w-bar' : 'w-bar-soft' }),
            text(340, y + 14, fmt(v, 3), { anchor: 'end', cls: i === 10 ? 'k-num-accent' : 'k-num' }));
        }),
        line(20, top + 10 * rh + 2, 340, top + 10 * rh + 2, { cls: 'k-grid' }),
        text(20, top + 11 * rh + 30, 'todo par puxa para baixo', { anchor: 'start', cls: 'k-note' }),
        text(I.x0, I.y0 - 16, 'ganho −0,09: 9%, de ponta-cabeça', { anchor: 'start', cls: 'k-name' }),
        axes(I, { xTicks: [] }),
        k.curve(I, x => Math.sin(PI * 2 * x), { cls: 'w-ref' }),
        k.curve(I, x => -0.3 * Math.sin(PI * 2 * x), { cls: 'w-out' }),
        key(I.x0, I.y1 + 30, [['w-ref', null, null, 'entrada'], ['w-out', null, null, 'saída × −0,09']], { cols: 2, dx: 140 }),
        text(I.x0, I.y1 + 52, 'fora de escala', { anchor: 'start', cls: 'k-tick' }),
      ];
    }
    const P = ph ? plot({ x: 40, y: 60, w: 310, h: 250, xs: [-0.6, 9.6], ys: [-0.17, 0.56] }) : plot({ x: 70, y: 60, w: 470, h: 220, xs: [-0.6, 9.6], ys: [-0.17, 0.56] });
    const bw = ph ? 18 : 26;
    const names = ['h[0]', ...range(1, 15, 2).map(m => (m === 1 ? 'm = 1' : String(m))), 'soma'];
    const bar = (i, v, cls) => {
      const x = P.X(i), y0 = P.Y(0), y1 = P.Y(v);
      return g({}, rect(x - bw / 2, Math.min(y0, y1), bw, Math.abs(y1 - y0), { cls }),
        text(x, v >= 0 ? y1 - 8 : y1 + 16 + (ph && i % 2 === 0 && i > 0 && i < 9 ? 14 : 0), fmt(v, 3), { cls: i === 9 ? 'k-num-accent' : 'k-num', style: ph ? 'font-size:9px' : 'font-size:10.5px', anchor: 'middle' }));
    };
    const ix = ph ? 40 : 580, iy = ph ? 410 : 140, iw = ph ? 280 : 120;
    const I = plot({ x: ix, y: iy, w: iw, h: 60, xs: [0, 2], ys: [-1.1, 1.1] });
    return [
      text(P.x0, 30, ph ? '4.500 Hz: a parte de cada par' : '4.500 Hz, passo de 101,25°: a parte de cada par', { anchor: 'start', cls: 'k-name' }),
      axes(P, { yTicks: [[0.5, '0,5'], [0, '0']], xTicks: [] }),
      parts.map((v, i) => bar(i, v, i === 0 ? 'w-bar' : 'w-bar-soft')),
      line(P.X(8.5), P.y0 + 30, P.X(8.5), P.Y(0) - 6, { cls: 'k-grid' }),
      bar(9, total, 'w-bar-accent'),
      names.map((s, i) => text(P.X(i), P.y1 + 18, s, { cls: 'k-tick', style: ph ? 'font-size:9.5px' : undefined })),
      text(P.X(4.5), P.Y(0.36), ph ? 'todo par puxa para baixo' : 'todo par puxa para baixo', { cls: 'k-note' }),
      text(I.x0, I.y0 - 26, ph ? 'ganho −0,09: 9%, de ponta-cabeça' : '−0,09 é 9%,', { anchor: 'start', cls: 'k-name' }),
      ph ? '' : text(I.x0, I.y0 - 8, 'invertido', { anchor: 'start', cls: 'k-name' }),
      axes(I, { xTicks: [] }),
      k.curve(I, x => Math.sin(PI * 2 * x), { cls: 'w-ref' }),
      k.curve(I, x => -0.3 * Math.sin(PI * 2 * x), { cls: 'w-out' }),
      key(I.x0, I.y1 + 30, [['w-ref', null, null, 'entrada'], ['w-out', null, null, 'saída × −0,09']], { cols: ph ? 2 : 1, dx: 140, dy: 20 }),
      text(I.x0, I.y1 + (ph ? 52 : 72), 'fora de escala', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const sweepGhost = (L) => {
    const ph = L.phone, H31 = resp('rect', 31), x0 = ph ? 56 : 90, w = ph ? 290 : 590;
    const T = plot({ x: x0, y: 50, w, h: ph ? 110 : 120, xs: [0, 10], ys: [4000, 8000] });
    const B = plot({ x: x0, y: ph ? 236 : 240, w, h: ph ? 200 : 140, xs: [0, 10], ys: [0, 4000] });
    const fin = t => 4000 + 400 * t;
    const half = t => Math.max(0, Math.min(16, 90 * Math.abs(H31(fin(t)))) - 0.6);
    const n = 600, ts = range(0, n).map(i => 10 * i / n);
    const up = ts.map(t => [B.X(t), B.Y(8000 - fin(t)) - half(t)]), dn = ts.map(t => [B.X(t), B.Y(8000 - fin(t)) + half(t)]).reverse();
    const d = [...up, ...dn].map(([x, y], i) => `${i ? 'L' : 'M'}${r2(x)} ${r2(y)}`).join('') + 'Z';
        const tTicks = ph ? [[0, '0'], [5, '5'], [10, '10 s']] : [[0, '0'], [2.5, '2,5'], [5, '5'], [7.5, '7,5'], [10, '10 s']];
    return [
      text(T.x0, 30, ph ? 'a varredura (Hz), 16.000 amostras/s' : 'a varredura no lado de banda larga, 16.000 amostras por segundo', { anchor: 'start', cls: 'k-name' }),
      axes(T, { zero: false, yTicks: [[4000, '4.000'], [8000, ph ? '8.000' : '8.000 Hz']], xTicks: tTicks }),
      path(`M${T.X(0)} ${T.Y(4000)}L${T.X(10)} ${T.Y(8000)}`, { cls: 'w-main' }),
      text(B.x0, B.y0 - 20, ph ? 'o fantasma (Hz), 8.000 amostras/s' : 'o fantasma do seu lado, 8.000 amostras por segundo: mais grosso, mais alto', { anchor: 'start', cls: 'k-name' }),
      rect(B.x0, B.Y(3400), B.w, B.Y(0) - B.Y(3400), { cls: 'w-mirror' }),
      text(B.x0 + 6, B.y1 - 8, 'faixa da voz', { anchor: 'start', cls: 'k-label' }),
      axes(B, { zero: false, yTicks: [[0, ph ? '0' : '0 Hz'], [3400, '3.400'], [4000, '4.000']], xTicks: tTicks }),
      line(B.X(0), B.Y(4000), B.X(10), B.Y(0), { cls: 'w-ghost-path' }),
      path(d, { cls: 'w-ghost-band' }),
      [0, 1.25, 2.5, 7.5].map(t => circle(B.X(t), B.Y(8000 - fin(t)), 5, { cls: 'w-ring-dot' })),
      ['volume nos pontos:', '50% no começo,', 'some em 0,75 s;', '9% em 3.500 Hz,', '5% em 3.000 Hz,', '2% em 1.000 Hz'].map((s, i) => text(B.x1 - 4, B.y0 + 16 + i * 16, s, { anchor: 'end', cls: i ? 'k-num-accent' : 'k-tick', style: ph ? 'font-size:10.5px' : undefined })),
      text(B.x0, B.y1 + 44, ph ? 'silêncios: ganho 0, a cada 500 Hz, quase' : 'silêncios: o ganho cruza 0 (entradas 4.306, 4.778, 5.267 Hz, e assim por diante)', { anchor: 'start', cls: 'k-tick' }),
      ph ? text(B.x0, B.y1 + 62, 'pontilhado: o caminho do fantasma', { anchor: 'start', cls: 'k-tick' }) : text(B.x0, B.y1 + 62, 'pontilhado: onde o fantasma estaria se fosse alto o tempo todo', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const gibbs = (L) => {
    const ph = L.phone, P = ph ? plot({ x: 44, y: 50, w: 274, h: 220, xs: [2600, 5000], ys: [-0.15, 1.2] }) : plot({ x: 60, y: 50, w: 420, h: 220, xs: [2600, 5000], ys: [-0.15, 1.2] });
    const series = [[15, 3000, 'w-thin', 'square', 'w-m-ink'], [63, 3750, 'w-dashdot', 'circle', 'w-m-soft'], [255, 3937.5, 'w-main', 'triangle', 'w-m-ink']];
    const items = series.map(([N, f, cls, shape, mc]) => [cls, shape, mc, `${N} coeficientes, pico em ${hz(f)} Hz`]);
    return [
      text(P.x0, 30, 'truncamentos simples perto de 4.000 Hz', { anchor: 'start', cls: 'k-name' }),
      axes(P, { yTicks: [[0, '0'], [0.5, '0,5'], [1, '1']], xTicks: hzTicks(ph ? [3000, 4000, 5000] : [3000, 3500, 4000, 4500, 5000]) }),
      text(P.x0 - 8, P.y0 - 10, 'ganho', { anchor: 'end', cls: 'k-tick' }),
      stepPath(P),
      line(P.x0, P.Y(1.09), P.x1, P.Y(1.09), { cls: 'k-guide' }),
      text(P.x0 + 4, P.Y(1.09) - 8, '1,09', { anchor: 'start', cls: 'k-num' }),
      series.map(([N, f, cls, shape, mc], i) => step(i + 1, `${N} coeficientes: a lombada chega a 1,09 em ${hz(f)} Hz`,
        g({ anim: { k: 'in', d: 0.3 + i * 1.1, len: 0.8 } }, poly(P, resp('rect', N), P.xs[0], P.xs[1], N > 100 ? 1200 : 400, { cls }), marker(shape, P.X(f), P.Y(1.09), mc)))),
      ph ? key(20, 330, [...items, ['w-ref', null, null, 'tracejado: o degrau ideal']], { cols: 1, dy: 22 })
        : key(500, 90, [...items.map(([a, b, c, s]) => [a, b, c, s.replace(' coeficientes, pico em', ':')]), ['w-ref', null, null, 'o degrau ideal']], { cols: 1, dy: 28 }),
      ph ? '' : text(500, 70, 'coeficientes e tom do pico', { anchor: 'start', cls: 'k-tick' }),
      text(ph ? 20 : 500, ph ? 314 : 220, 'todo pico encosta em 1,09', { anchor: 'start', cls: 'k-note' }),
    ];
  };

  const decibels = (L) => {
    const ph = L.phone, x0 = ph ? 40 : 80, x1 = ph ? 320 : 640, y = ph ? 150 : 140;
    const X = db => x0 + (0 - db) / 60 * (x1 - x0);
    const rungs = [[0, '100%'], [-20, '10%'], [-40, '1%'], [-60, '0,1%']];
    return [
      text(x0, 34, ph ? 'ganho em porcentagem e em dB' : 'cada fator de dez vale 20 dB', { anchor: 'start', cls: 'k-name' }),
      line(x0, y, x1, y, { cls: 'k-axis' }),
      rungs.map(([d, p]) => g({}, line(X(d), y - 8, X(d), y + 8, { cls: 'k-axis' }), text(X(d), y - 18, p, { cls: 'k-num' }), text(X(d), y + 26, `${d ? M + Math.abs(d) : 0} dB`, { cls: 'k-num' }))),
      text(x0 - 10, y - 18, ph ? '' : '', { anchor: 'end', cls: 'k-tick' }),
      circle(X(-20.9), y, 6, { cls: 'k-dot' }),
      line(X(-20.9), y + 36, X(-20.9), y + 70, { cls: 'k-grid' }),
      text(X(-20.9) - 4, y + 86, ph ? 'vazamento: 9%, −21 dB' : 'o vazamento do truncamento simples: 9%, uns −21 dB', { anchor: 'start', cls: 'k-num-accent' }),
      marker('square', X(-40), y, 'w-m-hollow', 5.5),
      line(X(-40), y - 34, X(-40), y - 62, { cls: 'k-grid' }),
      text(X(-40), y - 70, ph ? 'meta: 1%, −40 dB' : 'a meta: 1%, −40 dB', { anchor: ph ? 'end' : 'middle', cls: 'k-num' }),
      text(x0, ph ? y + 120 : y + 116, 'dB = 20 × log10 do ganho', { anchor: 'start', cls: 'k-note' }),
    ];
  };

  const wiggles = (L) => {
    const ph = L.phone, x0 = ph ? 44 : 210, w = ph ? 274 : 480, hh = ph ? 58 : 62, gap = ph ? 96 : 86;
    const tf = f => PI * f / 8000;
    const rows = [[1, 2 * hI(1)], [3, 2 * hI(3)], [5, 2 * hI(5)]];
    const out = [text(20, 28, ph ? 'três ondinhas, 0 a 8.000 Hz' : 'três ondinhas ímpares ao longo dos tons, e a soma delas', { anchor: 'start', cls: 'k-name' })];
    rows.forEach(([m, a], i) => {
      const P = plot({ x: x0, y: 50 + i * gap, w, h: hh, xs: [0, 8000], ys: [-0.7, 0.7] });
      out.push(axes(P, { xTicks: [] }), k.curve(P, f => a * Math.cos(m * tf(f)), { cls: 'w-main', n: 300 }),
        ph ? text(20, P.y0 - 4, `2 h[${m}] cos(${m === 1 ? '' : m + ' × '}passo): ${fmt(a, 3)}, ${m} meia${m > 1 ? 's' : ''} oscil.`, { anchor: 'start', cls: 'k-tick' })
          : g({}, text(20, P.Y(0) - 4, `2 h[${m}] cos(${m === 1 ? '' : m + ' × '}passo)`, { anchor: 'start', cls: 'k-label' }), text(20, P.Y(0) + 14, `${fmt(a, 3)}, ${m} meia${m > 1 ? 's' : ''} oscil.`, { anchor: 'start', cls: 'k-tick' })));
    });
    const S = plot({ x: x0, y: 50 + 3 * gap + (ph ? 30 : 20), w, h: ph ? 110 : 110, xs: [0, 8000], ys: [-0.2, 1.25] });
    const sum = f => 0.5 + rows.reduce((s, [m, a]) => s + a * Math.cos(m * tf(f)), 0);
    out.push(line(16, S.y0 - 22, L.W - 16, S.y0 - 22, { cls: 'k-grid' }),
      axes(S, { yTicks: [[0, '0'], [1, '1']], xTicks: hzTicks(ph ? [0, 4000, 8000] : [0, 2000, 4000, 6000, 8000]) }),
      stepPath(S), k.curve(S, sum, { cls: 'w-main', n: 300 }),
      text(20, ph ? S.y0 - 12 : S.Y(0.75), ph ? 'h[0] + as três; tracejado: o degrau' : 'h[0] + as três', { anchor: 'start', cls: ph ? 'k-tick' : 'k-label' }),
      ph ? '' : text(20, S.Y(0.75) + 16, 'tracejado: o degrau', { anchor: 'start', cls: 'k-tick' }));
    return out;
  };

  const average = (L) => {
    const ph = L.phone, tf = f => PI * f / 8000;
    const panel = (x, y, fn, title, avgLabel, avgVal, d) => {
      const P = plot({ x, y, w: ph ? 280 : 280, h: 150, xs: [0, 8000], ys: [-1.1, 1.1] });
      const n = 400, pts = []; let s = 0;
      for (let i = 0; i <= n; i++) { const f = 8000 * i / n; s += fn(f); pts.push([f, s / (i + 1)]); }
      const dpath = pts.map(([f, v], i) => `${i ? 'L' : 'M'}${r2(P.X(f))} ${r2(P.Y(v))}`).join('');
      return g({},
        text(P.x0, y - 18, title, { anchor: 'start', cls: 'k-name' }),
        axes(P, { yTicks: [[1, '1'], [0, '0'], [-1, `${M}1`]], xTicks: hzTicks([0, 4000, 8000]) }),
        k.curve(P, fn, { cls: 'w-thin', n: 400 }),
        line(P.x0, P.Y(avgVal), P.x1, P.Y(avgVal), { cls: 'k-guide' }),
        step(d + 1, `a média acumulada de ${title} estabiliza em ${avgLabel}`,
          path(dpath, { cls: 'w-main', style: 'stroke:var(--accent);stroke-width:3', pathLength: 1, anim: { k: 'draw', d: 0.3 + d * 2.6, len: 2.2 } }),
          text(P.x0, P.y1 + 40, `curva grossa: média acumulada → ${avgLabel}`, { anchor: 'start', cls: 'k-num-accent' })));
    };
    return [
      panel(ph ? 50 : 50, 54, f => Math.cos(tf(f)) * Math.cos(3 * tf(f)), 'cos(passo) × cos(3 × passo)', '0', 0, 0),
      panel(ph ? 50 : 410, ph ? 300 : 54, f => Math.cos(3 * tf(f)) ** 2, 'cos(3 × passo) × ele mesmo', '0,5', 0.5, 1),
      text(ph ? 20 : 50, L.H - 12, ph ? 'fina: produto; tracejado: a média' : 'fina: o produto em cada tom; tracejado: onde a média estabiliza', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const gibbsBuild = (L) => {
    const ph = L.phone, P = ph ? plot({ x: 44, y: 50, w: 274, h: 220, xs: [0, 6000], ys: [-0.2, 1.22] }) : plot({ x: 60, y: 50, w: 440, h: 230, xs: [0, 6000], ys: [-0.2, 1.22] });
    const series = [[3, 0, 1.1366, 'w-dashdot', 'diamond', 'w-m-soft'], [7, 2000, 1.1002, 'w-dot', 'circle', 'w-m-soft-hollow'], [15, 3000, 1.0921, 'w-thin', 'square', 'w-m-ink'], [31, 3500, 1.0901, 'w-main', 'triangle', 'w-m-ink']];
    return [
      text(P.x0, 30, 'somando pares, de 3 a 31 coeficientes', { anchor: 'start', cls: 'k-name' }),
      axes(P, { yTicks: [[0, '0'], [0.5, '0,5'], [1, '1']], xTicks: hzTicks(ph ? [0, 3000, 6000] : [0, 2000, 4000, 6000]) }),
      text(P.x0 - 8, P.y0 - 10, 'ganho', { anchor: 'end', cls: 'k-tick' }),
      stepPath(P),
      line(P.x0, P.Y(1.09), P.x1, P.Y(1.09), { cls: 'k-guide' }),
      series.map(([N, f, pk, cls, shape, mc], i) => step(i + 1, `${N} coeficientes: pico de ${fmt(pk, 3)} em ${hz(f)} Hz`,
        g({ anim: { k: 'in', d: 0.3 + i * 1.1, len: 0.8 } }, poly(P, resp('rect', N), 0, 6000, 400, { cls }), marker(shape, P.X(f) + (f === 0 ? 6 : 0), P.Y(pk), mc)))),
      ph ? key(20, 334, series.map(([N, f, pk, cls, shape, mc]) => [cls, shape, mc, `${N}: pico de ${fmt(pk, 3)} em ${hz(f)} Hz`]), { cols: 1, dy: 22 })
        : key(524, 90, series.map(([N, f, pk, cls, shape, mc]) => [cls, shape, mc, `${N}: ${fmt(pk, 3)}, ${hz(f)} Hz`]), { cols: 1, dy: 28 }),
      ph ? '' : text(524, 70, 'comprimento: pico, tom', { anchor: 'start', cls: 'k-tick' }),
      text(ph ? 20 : 524, ph ? 318 : 222, ph ? 'a lombada afina, mas fica em 1,09' : 'cada vez mais estreita,', { anchor: 'start', cls: 'k-note' }),
      ph ? '' : text(524, 244, 'nunca abaixo de 1,09', { anchor: 'start', cls: 'k-note' }),
    ];
  };

  const windowFig = (L) => {
    const ph = L.phone, x0 = ph ? 30 : 190, w = ph ? 310 : 500, rh = ph ? 100 : 86, gap = ph ? 160 : 112;
    const xs = [-23, 23];
    const rows = [
      ['lista ideal, h[n]', 'k-stem', n => hI(n), [-0.15, 0.55], range(-22, 22)],
      ['× retângulo, w[n]', 'k-stem-input', n => (Math.abs(n) <= 15 ? 1 : 0), [0, 1.1], range(-22, 22)],
      ['= h[n] × w[n]', 'k-stem', n => (Math.abs(n) <= 15 ? hI(n) : 0), [-0.15, 0.55], range(-22, 22)],
    ];
    return rows.map(([label, cls, fn, ys, ns], i) => {
      const y = (ph ? 46 : 40) + i * gap, P = plot({ x: x0, y, w, h: rh, xs, ys });
      return g({},
        text(20, ph ? y - 12 : P.Y(ys[1] / 2) + 4, label, { anchor: 'start', cls: 'k-name' }),
        axes(P, { xTicks: i === 2 || (ph && i === 1) ? [[-22, `${M}22`], [-15, `${M}15`], [0, 'n = 0'], [15, '15'], [22, '22']] : [], yTicks: [] }),
        stems(P, ns.map(n => [n, fn(n)]), { cls, dot: ph ? 2.6 : 3 }),
        i === 0 ? g({}, arrow(L.slug, [[P.X(-19), P.y0 + 18], [P.x0, P.y0 + 18]]), arrow(L.slug, [[P.X(19), P.y0 + 18], [P.x1, P.y0 + 18]]), text(P.x1, P.y0 + 6, 'continua', { anchor: 'end', cls: 'k-tick' }), text(P.x0, P.y0 + 6, 'continua', { anchor: 'start', cls: 'k-tick' })) : '',
        i === 1 ? text(P.X(19), P.Y(0) - 12, '0', { cls: 'k-num-input' }) : '',
        i === 1 ? text(ph ? P.x1 : P.X(0), ph ? y - 12 : P.Y(1) - 10, '1 de −15 a 15', { anchor: ph ? 'end' : 'middle', cls: 'k-num-input' }) : '',
'');
    });
  };

  const rectResponse = (L) => {
    const ph = L.phone;
    const panel = (x, y, kind, N, title, notes) => {
      const P = plot({ x, y, w: ph ? 290 : 280, h: 170, xs: [-2000, 2000], ys: [-0.3, 1.08] });
      return g({},
        text(P.x0, y - 20, title, { anchor: 'start', cls: 'k-name' }),
        axes(P, { yTicks: [[1, '1'], [0, '0']], xTicks: [[-2000, `${M}2.000`], [0, '0'], [2000, '2.000']] }),
        poly(P, winResp(kind, N), -2000, 2000, 500),
        notes(P));
    };
    const fr = winResp('rect', 31);
    return [
      panel(ph ? 50 : 60, 50, 'rect', 31, 'retângulo, 31 pesos', P => g({},
        text(P.X(0) + 10, P.Y(1) + 4, 'morro central', { anchor: 'start', cls: 'k-label' }),
        circle(P.X(738), P.Y(fr(738)), 4.5, { cls: 'k-dot' }), circle(P.X(-738), P.Y(fr(-738)), 4.5, { cls: 'k-dot' }),
        text(P.X(738) + 8, P.Y(fr(738)) + 20, `${M}22%`, { anchor: 'start', cls: 'k-num-accent' }),
        text(P.X(1250), P.Y(0.24), 'lóbulos', { cls: 'k-label' }))),
      panel(ph ? 50 : 420, ph ? 316 : 50, 'hamming', 31, 'Hamming, 31 pesos, mesma escala', P => g({},
        text(P.X(700), P.Y(1) + 4, 'mais largo', { anchor: 'start', cls: 'k-label' }),
        text(P.X(1300), P.Y(0.36), 'lóbulos:', { cls: 'k-label' }), text(P.X(1300), P.Y(0.36) + 16, 'menos de 1%', { cls: 'k-label' }))),
      text(ph ? 20 : 60, L.H - 14, ph ? 'horizontal: distância do centro' : 'horizontal: distância do centro do morro, em Hz; vertical: resposta, 1 no centro', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const smear = (L) => {
    const ph = L.phone, xs = [1600, 6000];
    const panel = (y, kind, N, center, title, leftLabel, d) => {
      const P = plot({ x: ph ? 44 : 60, y, w: ph ? 274 : 470, h: ph ? 150 : 140, xs, ys: [-0.42, 1.2] });
      const Wr = winResp(kind, N), H = resp(kind, N), hs = 0.75, span = 2600, back = 3000;
      const humpPts = range(0, 560).map(i => { const u = -back + (back + span) * i / 560; return [center + u, hs * Wr(u)]; });
      const humpD = `M${r2(P.X(center - back))} ${r2(P.Y(0))}` + humpPts.map(([f, v]) => `L${r2(P.X(f))} ${r2(P.Y(v))}`).join('') + `L${r2(P.X(center + span))} ${r2(P.Y(0))}Z`;
      const out = humpPts.filter(([f]) => f >= 4000 && f <= xs[1]);
      const outD = `M${r2(P.X(4000))} ${r2(P.Y(0))}` + out.map(([f, v]) => `L${r2(P.X(f))} ${r2(P.Y(v))}`).join('') + `L${r2(P.X(Math.min(center + span, xs[1])))} ${r2(P.Y(0))}Z`;
      const start = center - 1400, dx = P.X(start) - P.X(center), lin = 'animation-timing-function:linear';
      const seg = (a, b) => range(0, 200).map(i => { const f = a + (b - a) * i / 200; return `${i ? 'L' : 'M'}${r2(P.X(f))} ${r2(P.Y(H(f)))}`; }).join('');
      const clip = `${L.slug}-clip-${d}`;
      return g({},
        text(P.x0, y - 16, title, { anchor: 'start', cls: 'k-name' }),
        axes(P, { yTicks: [[0, '0'], [1, '1']], xTicks: hzTicks(ph ? [2000, 4000, 6000] : [2000, 3000, 4000, 5000, 6000]) }),
        stepPath(P),
        step(d + 1, `${title}: a resposta desliza até o degrau e desenha a curva`,
          g({ 'clip-path': `url(#${clip})` }, `<clipPath id="${clip}"><rect x="${P.x0}" y="${P.y0 - 10}" width="${P.w}" height="${P.h + 20}"/></clipPath>`, g({ anim: { k: 'move', dx, d: 0.3 + d * 3.2, len: 2.4 }, style: lin }, path(humpD, { cls: 'w-hump' }))),
          g({}, path(seg(xs[0], start), { cls: 'w-main' }), path(seg(start, center), { cls: 'w-main', pathLength: 1, style: lin, anim: { k: 'draw', d: 0.3 + d * 3.2, len: 2.4 } }), g({ anim: { k: 'in', d: 2.7 + d * 3.2, len: 0.5 } }, path(seg(center, xs[1]), { cls: 'w-main' }), path(outD, { cls: 'w-left-out', style: `fill:url(#${L.slug}-leftout)` }), circle(P.X(center), P.Y(H(center)), 5, { cls: 'k-dot' }),
            text(P.X(center) - 8, P.Y(H(center)) - 10, fmt(H(center), 2), { anchor: 'end', cls: 'k-num-accent' }),
            text(P.X(4000) + 8, P.Y(-0.33), leftLabel, { anchor: 'start', cls: 'k-num-accent' })))));
    };
    return [
      `<defs><pattern id="${L.slug}-leftout" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" class="w-lo-bg"/><line x1="0" y1="0" x2="0" y2="6" class="w-lo-line"/></pattern></defs>`,
      panel(56, 'rect', 31, 3484, 'retângulo, 31 pesos', ph ? 'fica fora: −9%' : 'fica de fora: −9% da área', 0),
      panel(ph ? 290 : 262, 'hamming', 31, 2968, 'Hamming, 31 pesos', 'fica fora: menos de 1%', 1),
      ph ? g({}, key(20, 512, [['w-ref', null, null, 'tracejado: o degrau ideal'], ['w-main', null, null, 'a curva que o deslize desenha']], { cols: 1, dy: 22 }), text(20, 566, 'cinza: o morro, no degrau', { anchor: 'start', cls: 'k-label' }))
        : g({}, text(556, 100, 'cinza: o morro', { anchor: 'start', cls: 'k-label' }), text(556, 118, 'da janela, parado', { anchor: 'start', cls: 'k-label' }), text(556, 136, 'no degrau', { anchor: 'start', cls: 'k-label' }),
          key(556, 176, [['w-main', null, null, 'a curva'], ['w-ref', null, null, 'degrau ideal']], { cols: 1, dy: 22 }),
          text(556, 236, 'listrado:', { anchor: 'start', cls: 'k-label' }), text(556, 254, 'a parte depois', { anchor: 'start', cls: 'k-label' }), text(556, 272, 'do degrau não conta', { anchor: 'start', cls: 'k-label' })),
    ];
  };

  const spec = (L) => {
    const ph = L.phone, x0 = ph ? 24 : 60, w = ph ? 310 : 600, X = f => x0 + f / 8000 * w;
    const ty = ph ? 70 : 74, by = ph ? 270 : 240, sh = ph ? 44 : 44;
    const strip = (a, b, y, cls, fill, label, sub) => g({}, rect(X(a), y, X(b) - X(a), sh, { cls, fill }), rect(X(a), y, X(b) - X(a), sh, { fill: 'none', cls: 'k-frame' }),
      label ? masked((X(a) + X(b)) / 2, y + (sub ? 20 : 27), label, { cls: 'k-name', size: ph ? 12 : 14 }) : '', sub ? masked((X(a) + X(b)) / 2, y + 37, sub, { cls: 'k-tick', size: ph ? 9 : 11 }) : '');
    const ticks = (y, list) => list.map(f => g({}, line(X(f), y + sh, X(f), y + sh + 6, { cls: 'k-axis' }), text(X(f) + (ph && f === 3400 && !list.includes(4600) ? -2 : ph && f === 4000 ? 2 : 0), y + sh + 20, hz(f), { cls: 'k-tick', anchor: ph && f === 3400 && !list.includes(4600) ? 'end' : ph && f === 4000 ? 'start' : 'middle', style: ph ? 'font-size:9.5px' : undefined })));
    return [
      stripeDefs(L.slug),
      step(1, 'o serviço nos tons de entrada: passar, rampa, remover',
        text(x0, ty - 16, ph ? 'tom de entrada, 16.000 amostras/s' : 'tom de entrada, no lado de banda larga (Hz)', { anchor: 'start', cls: 'k-name' }),
        strip(0, 3400, ty, 'w-pass', undefined, 'passa', ph ? '' : 'erro até 1%'), strip(3400, 4600, ty, '', 'var(--paper)', 'rampa'), strip(4600, 8000, ty, '', `url(#${L.slug}-stripe)`, 'remove', ph ? '' : 'abaixo de 1%'),
        ticks(ty, ph ? [0, 3400, 4600, 8000] : [0, 3400, 4000, 4600, 8000]),
        text(x0, by + sh + 46, ph ? 'onde vai parar, 8.000 amostras/s' : 'onde vai parar do seu lado, depois de reduzir a taxa (Hz)', { anchor: 'start', cls: 'k-name' }),
        strip(0, 3400, by, 'w-mirror', undefined, 'faixa da voz'), strip(3400, 4000, by, '', 'var(--paper)', ph ? '' : 'margem'),
        ph ? text(X(4000) + 6, by + 27, 'margem', { anchor: 'start', cls: 'k-label' }) : '',
        ticks(by, [0, 3400, 4000])),
      step(2, 'a faixa removida se dobra sobre a da voz; a rampa cai na margem',
        g({ cls: 'k-ghost', 'aria-hidden': 'true', anim: { k: 'flash', d: 0.4, len: 2.2 } }, g({ anim: { k: 'move', dx: X(4600) - X(0), dy: ty - by, d: 0.4, len: 2 } }, rect(X(0), by, X(3400) - X(0), sh, { fill: `url(#${L.slug}-stripe)` }))),
        g({ anim: { k: 'in', d: 2.4, len: 0.6 } },
          arrow(L.slug, [[X(6300), ty + sh + 28], [X(6300), (ty + sh + by) / 2 - 6], [X(1700), (ty + sh + by) / 2 - 6], [X(1700), by - 4]], { tone: 'accent' }),
          arrow(L.slug, [[X(4300), ty + sh + 28], [X(4300), (ty + sh + by) / 2 + 22], [X(3700), (ty + sh + by) / 2 + 22], [X(3700), by - 4]]),
          ph ? text(X(1700) + 8, (ty + sh + by) / 2 + 10, '8.000 − tom', { anchor: 'start', cls: 'k-num-accent' }) : text(X(6300) + 8, ty + sh + 46, 'dobra: 8.000 − tom', { anchor: 'start', cls: 'k-num-accent' }))),
    ];
  };

  const taper = (L) => {
    const ph = L.phone, P = ph ? plot({ x: 40, y: 60, w: 300, h: 210, xs: [-16, 16], ys: [-0.15, 1.08] }) : plot({ x: 60, y: 60, w: 420, h: 210, xs: [-16, 16], ys: [-0.15, 1.08] });
    const wv = n => weight.hamming(n, 31);
    return [
      text(P.x0, 30, ph ? 'pesos de Hamming na lista ideal' : 'pesos de Hamming sobre os 31 coeficientes ideais', { anchor: 'start', cls: 'k-name' }),
      axes(P, { yTicks: [[1, '1'], [0.5, '0,5'], [0, '0']], xTicks: [[-15, `${M}15`], [-7, `${M}7`], [0, 'n = 0'], [7, '7'], [15, '15']] }),
      k.curve(P, wv, { from: -15, to: 15, cls: 'w-win' }),
      stems(P, range(-15, 15).map(n => [n, hI(n)]), { cls: 'k-stem-soft', dot: 3 }),
      stems(P, range(-15, 15).map(n => [n, hI(n) * wv(n)]), { cls: 'k-stem', dot: 3 }),
      text(P.X(0) + 8, P.Y(1) - 6, '1,000', { anchor: 'start', cls: 'k-num-input' }),
      text(P.X(15), P.Y(0.08) - 14, '0,08', { anchor: 'middle', cls: 'k-num-input' }), text(P.X(-15), P.Y(0.08) - 14, '0,08', { anchor: 'middle', cls: 'k-num-input' }),
      ph ? key(20, 330, [['w-win', null, null, 'peso de Hamming w[n]'], ['k-stem-soft', 'circle', 'w-m-soft-hollow', 'coeficiente ideal, tracejado'], ['w-main', 'circle', 'w-m-ink', 'novo: ideal × peso']], { cols: 1, dy: 22 })
        : key(500, 110, [['w-win', null, null, 'peso de Hamming w[n]'], ['k-stem-soft', 'circle', 'w-m-soft-hollow', 'ideal, tracejado'], ['w-main', 'circle', 'w-m-ink', 'novo: ideal × peso']], { cols: 1, dy: 30 }),
      ph ? '' : text(500, 220, 'o meio quase não muda;', { anchor: 'start', cls: 'k-note' }),
      ph ? '' : text(500, 242, 'as pontas são achatadas', { anchor: 'start', cls: 'k-note' }),
    ];
  };

  const transitionBand = (L) => {
    const ph = L.phone, P = ph ? plot({ x: 44, y: 84, w: 274, h: 220, xs: [2500, 5500], ys: [-0.1, 1.14] }) : plot({ x: 60, y: 84, w: 620, h: 210, xs: [2000, 6000], ys: [-0.1, 1.14] });
    const H = resp('hamming', 31);
    return [
      rect(P.X(3191), P.y0, P.X(4809) - P.X(3191), P.h, { cls: 'w-tb' }),
      rect(P.x0, P.Y(1.01), P.w, P.Y(0.99) - P.Y(1.01), { cls: 'w-strip' }),
      rect(P.x0, P.Y(0.01), P.w, P.Y(-0.01) - P.Y(0.01), { cls: 'w-strip' }),
      axes(P, { zero: false, yTicks: [[0, '0'], [0.5, '0,5'], [1, '1']], xTicks: hzTicks(ph ? [2500, 4000, 5500] : [2000, 3000, 4000, 5000, 6000]) }),
      text(P.x0 - 8, P.y0 - 10, 'ganho', { anchor: 'end', cls: 'k-tick' }),
      poly(P, H, P.xs[0], P.xs[1], 400),
      text((P.X(3191) + P.X(4809)) / 2, P.y0 - 30, 'faixa de transição, cerca de 1.600 Hz', { cls: 'k-name' }),
      line(P.X(3191), P.y0 - 20, P.X(3191), P.y0, { cls: 'k-axis' }), line(P.X(4809), P.y0 - 20, P.X(4809), P.y0, { cls: 'k-axis' }),
      text(P.X(3191) - 6, P.y0 - 6, '3.191', { anchor: 'end', cls: 'k-num' }), text(P.X(4809) + 6, P.y0 - 6, '4.809 Hz', { anchor: 'start', cls: 'k-num' }),
      text(P.x0 + 6, P.Y(1.01) + 22, ph ? 'tira de 1%' : 'tira: 1 ± 1%', { anchor: 'start', cls: 'k-label' }),
      text(P.x1 - 6, P.Y(0.01) - 10, ph ? 'tira de 1%' : 'tira: 0 ± 1%', { anchor: 'end', cls: 'k-label' }),
      text(ph ? 20 : P.x0, 24, ph ? 'Hamming, 31 coeficientes' : 'o filtro de Hamming, 31 coeficientes', { anchor: 'start', cls: 'k-label' }),
    ];
  };

  const trade = (L) => {
    const ph = L.phone, dB = v => Math.max(-80, 20 * Math.log10(Math.max(Math.abs(v), 1e-5)));
    const mini = (x, y, kind, title) => {
      const P = plot({ x, y, w: ph ? 300 : 280, h: 70, xs: [-16, 16], ys: [0, 1.1] });
      return g({}, text(P.x0, y - 12, title, { anchor: 'start', cls: 'k-label' }), axes(P, { xTicks: [[-15, `${M}15`], [0, 'n = 0'], [15, '15']] }), stems(P, range(-15, 15).map(n => [n, weight[kind](n, 31)]), { cls: 'k-stem-input', dot: 2.4 }));
    };
    const top = ph ? 0 : 0;
    const P = ph ? plot({ x: 54, y: 330, w: 264, h: 220, xs: [0, 8000], ys: [-80, 5] }) : plot({ x: 70, y: 200, w: 460, h: 220, xs: [0, 8000], ys: [-80, 5] });
    const Hr = resp('rect', 31), Hh = resp('hamming', 31);
    const lbl = (y, s, cls) => text(ph ? P.x0 + 6 : P.x1 + 10, y + 4, s, { anchor: 'start', cls });
    return [
      text(20, 28 + top, 'pesos, 31 de cada', { anchor: 'start', cls: 'k-name' }),
      mini(ph ? 40 : 60, ph ? 66 : 66, 'rect', 'retângulo'), mini(ph ? 40 : 400, ph ? 180 : 66, 'hamming', 'Hamming'),
      text(20, P.y0 - 24, 'as respostas delas, em dB', { anchor: 'start', cls: 'k-name' }),
      axes(P, { zero: false, yTicks: [[0, '0'], [-20, `${M}20`], [-40, `${M}40`], [-60, `${M}60`], [-80, `${M}80`]], xTicks: hzTicks(ph ? [0, 4000, 8000] : [0, 2000, 4000, 6000, 8000]) }),
      text(P.x0 - 8, P.y0 - 8, 'dB', { anchor: 'end', cls: 'k-tick' }),
      poly(P, f => dB(Hh(f)), 0, 8000, 800, { cls: 'w-main' }),
      poly(P, f => dB(Hr(f)), 0, 8000, 800, { cls: 'w-dot' }),
      line(P.X(4000), P.Y(-21), P.x1, P.Y(-21), { cls: 'k-guide' }), line(P.X(5000), P.Y(-51), P.x1, P.Y(-51), { cls: 'k-guide' }),
      lbl(P.Y(-21), '−21 dB, retângulo', 'k-num'),
      lbl(P.Y(-51), ph ? '−51 dB, Hamming' : '−51 dB, Hamming,', 'k-num'),
      ph ? '' : text(P.x1 + 10, P.Y(-51) + 20, 'de 5.000 Hz para cima', { anchor: 'start', cls: 'k-num' }),
      ph ? key(20, 610, [['w-dot', null, null, 'retângulo'], ['w-main', null, null, 'Hamming']], { dx: 150 })
        : key(560, 300, [['w-dot', null, null, 'retângulo'], ['w-main', null, null, 'Hamming']], { cols: 1, dy: 24 }),
    ];
  };

  const done = (L) => {
    const ph = L.phone, P = ph ? plot({ x: 44, y: 60, w: 274, h: 200, xs: [0, 8000], ys: [-0.1, 1.15] }) : plot({ x: 60, y: 60, w: 440, h: 210, xs: [0, 8000], ys: [-0.1, 1.15] });
    const H = resp('hamming', 45);
    const mx = ph ? 30 : 540, my = ph ? 330 : 110;
    return [
      stripeDefs(L.slug),
      rect(P.X(0), P.y0, P.X(3400) - P.X(0), P.h, { cls: 'w-pass' }),
      rect(P.X(4600), P.y0, P.x1 - P.X(4600), P.h, { fill: `url(#${L.slug}-stripe)` }),
      masked(P.X(1700), P.Y(0.45), 'passa', { cls: 'k-name', size: 14 }), text(P.X(4000), P.y0 - 6, 'rampa', { cls: 'k-label' }), masked(P.X(6300), P.Y(0.45), 'remove', { cls: 'k-name', size: 14 }),
      axes(P, { zero: false, yTicks: [[0, '0'], [1, '1']], xTicks: hzTicks([0, 3400, 4600, 8000]) }),
      text(P.x0 - 8, P.y0 - 10, 'ganho', { anchor: 'end', cls: 'k-tick' }),
      poly(P, H, 0, 8000, 400),
      text(P.x0, 32, ph ? 'Hamming 45 contra o serviço' : 'o Hamming de 45 coeficientes contra o serviço', { anchor: 'start', cls: 'k-name' }),
      text(mx, my, 'o medidor', { anchor: 'start', cls: 'k-name' }),
      [['faixa da voz', '0,24%'], ['fantasma', '0,24%']].map(([a, v], i) => g({}, check(mx + 8, my + 30 + i * 30), text(mx + 24, my + 34 + i * 30, `${a}: ${v}`, { anchor: 'start', cls: 'k-num' }))),
      text(mx, my + 100, 'os dois até 1%', { anchor: 'start', cls: 'k-note' }),
    ];
  };

  const fig = (name, size, title, desc, caption, body, notes) => ({ name, w: 720, h: size[0], phone: { w: 360, h: size[1] }, title, desc, caption, ...(notes && { notes }), steps: notes ? notes.length : 0, css: CSS, eyebrow: 'Lição 10 · filtros FIR com janelas', body: (kk, L) => body(L) });

  return [
    fig('wheel16k', [340, 450], 'A roda a 16.000 amostras por segundo',
      'Um círculo unitário com os tons marcados em 0 grau (0 Hz), 45 (2.000 Hz), 90 (4.000 Hz), 135 (6.000 Hz) e 180 (8.000 Hz); o quarto de cima à direita está sombreado como passa, o de cima à esquerda listrado como remove, e a metade de baixo apagada, para as setas espelhadas; o ponto de 4.000 Hz anda um quarto de volta por amostra.',
      'No lado de banda larga, um tom gira 360° × tom ÷ 16.000 por amostra, então 4.000 Hz é um quarto de volta. O filtro deve deixar passar o quarto de cima à direita e remover o de cima à esquerda.', wheel16k, ["Guarde o quarto de cima à direita e remova o de cima à esquerda. A metade de baixo só tem os espelhos.", "O anel de dentro segue um tom de 4.000 Hz: um quarto de volta por amostra, e em quatro ele dá a volta inteira."]),
    fig('cutoff', [300, 300], 'O filtro que a gente quer: um degrau',
      'Ganho contra tom de entrada de 0 a 8.000 Hz: 1 até 4.000 Hz, um degrau, e depois 0; a frequência de corte, 4.000 Hz, está marcada no meio do degrau, com ganho 0,5.',
      'A resposta desejada: guardar inteiro tudo abaixo de 4.000 Hz e remover tudo acima. A frequência de corte fica no meio do degrau.', cutoff),
    fig('fir', [300, 460], 'Um filtro FIR responde a um estalo com os próprios coeficientes',
      'Um estalo, 1 seguido de zeros, entra num filtro com cinco coeficientes e sem realimentação; saem 0,1, 0,3, 0,5, 0,3, 0,1, um por amostra, e depois zeros para sempre.',
      'Sem realimentação, um estalo faz sair a lista de coeficientes, um número por amostra, e depois acaba. Esses cinco números são só um exemplo.', fir, ["Entra um estalo, e cada coeficiente tem a sua vez de multiplicar.", "Eles saem, um por amostra.", "Depois do último não sobra nada para mandar."]),
    fig('ideal', [300, 470], 'Os coeficientes do passa-baixas ideal não acabam nunca',
      'Hastes h[n] para n de −15 a 15: 0,5000 no meio, zero nos outros n pares, e os ímpares alternando de sinal e encolhendo como 1 ÷ n (0,3183, −0,1061, ...), com setas nas duas pontas indicando que a lista não acaba; ao lado, o degrau que ela produz.',
      'A lista ideal se estende do meio para os dois lados e não acaba. Ela produz o degrau perfeito.', idealFig),
    fig('truncation', [300, 530], 'A lista truncada: o ganho em 0 Hz passa do ponto e depois estabiliza',
      'À esquerda, os coeficientes ideais de −23 a 23, cheios de −15 a 15 e apagados além disso; à direita, o total acumulado dos coeficientes guardados, que é o ganho em 0 Hz, como uma escada 0,5000, 1,1366, 0,9244, 1,0517, 0,9608, 1,0315, 0,9737, 1,0226, 0,9802 em volta de uma linha tracejada em 1.',
      'Cada par de coeficientes empurra o total para um lado. O total passa do ponto, em 1,1366, mergulha, balança em volta de 1 e termina em 0,9802 com 31 coeficientes.', truncation, ["O coeficiente do meio sozinho dá 0,5000, e o primeiro par leva o total a 1,1366.", "O par seguinte derruba o total para 0,9244.", "Sobe de novo, para 1,0517.", "Desce para 0,9608.", "Sobe para 1,0315.", "Desce para 0,9737.", "Sobe para 1,0226.", "Com 31 coeficientes, ele está em 0,9802."]),
    fig('pair-cosine', [320, 560], 'Um par de coeficientes iguais dá uma soma na horizontal',
      'Duas setas do mesmo tamanho giram em sentidos opostos a partir de 0 grau, uma para a frente e outra para trás, 45 graus cada; as partes para cima e para baixo se cancelam, e a soma fica deitada na horizontal, com comprimento 2 h[m] cos(m × passo). Num quadro ao lado, em 90 graus, as setas apontam para cima e para baixo e somam 0.',
      'O coeficiente h[m] vê a seta voltada m passos para trás, e h[−m], a seta girada para a frente. A soma fica deitada: 2 h[m] cos(m × passo). Em 90°, como em 4.000 Hz com m ímpar, ela é zero.', pairCosine, ["Um tom de 2.000 Hz gira 45° por amostra. No par h[1] e h[−1], uma seta gira para a frente e a outra para trás.", "Juntas, elas ficam deitadas.", "Em 4.000 Hz o passo é 90°: as setas apontam uma para cima e a outra para baixo, e somam zero."]),
    fig('pair-bars', [340, 560], 'Um ganho negativo, montado peça por peça',
      'Barras com a contribuição de cada par em 4.500 Hz: 0,500 do meio, depois −0,124, −0,118, −0,106, −0,089, −0,069, −0,048, −0,027, −0,008, e uma última barra coral com a soma, −0,090; um quadro mostra um tom e a cópia pequena e invertida dele, explicando que −0,09 é 9%, invertido.',
      'Em 4.500 Hz, todos os pares puxam o ganho para baixo, e juntos eles chegam a −0,090: 9% do tom atravessa o filtro, de cabeça para baixo.', pairBars),
    fig('sweep-ghost', [460, 540], 'A varredura e o fantasma dela, no tempo',
      'Em cima, ao longo de 10 segundos, a varredura sobe de 4.000 a 8.000 Hz. Embaixo, no mesmo eixo de tempo, o fantasma do seu lado desce de 4.000 a 0 Hz, desenhado mais grosso onde é mais alto: 50% no começo, some em 0,75 s, depois ondas de 9% em 3.500 Hz, 5% em 3.000 Hz e 2% em 1.000 Hz, com falhas onde o ganho cruza o zero; a faixa da voz, de 0 a 3.400 Hz, está sombreada.',
      'A varredura que sobe aparece como um fantasma que desce, crescendo e sumindo a cada 500 Hz mais ou menos, bem no meio da faixa da voz.', sweepGhost),
    fig('gibbs', [320, 430], 'Com mais coeficientes, a lombada afina, mas o pico fica',
      'Respostas do truncamento simples perto da frequência de corte de 4.000 Hz para 15, 63 e 255 coeficientes, cada uma com um tipo de traço e um marcador; todos os picos encostam na guia em 1,09, em 3.000, 3.750 e 3.938 Hz.',
      'Mais coeficientes espremem a ondulação para perto do degrau, mas toda lombada continua chegando a 1,09.', gibbs, ["15 coeficientes: a lombada mais alta chega a 1,09.", "63 coeficientes: ela fica mais perto do degrau, com o mesmo pico.", "255 coeficientes: mais perto ainda, e continua em 1,09."]),
    fig('decibels', [270, 300], 'Porcentagem e decibéis',
      'Uma escala de 100% (0 dB), passando por 10% (−20 dB) e 1% (−40 dB), até 0,1% (−60 dB); o vazamento de 9% do truncamento simples está marcado em cerca de −21 dB, e a meta de 1% em −40 dB.',
      'Cada fator de dez são 20 dB. O vazamento de Gibbs, 9%, fica em cerca de −21 dB, e a meta, 1%, em −40 dB.', decibels),
    fig('wiggles', [480, 560], 'A curva é uma soma de ondinhas',
      'Três ondinhas empilhadas de 0 a 8.000 Hz: 2 h[1] cos(passo), de tamanho 0,637, com uma meia oscilação; 2 h[3] cos(3 × passo), de tamanho −0,212, com três; 2 h[5] cos(5 × passo), de tamanho 0,127, com cinco; embaixo, h[0] mais as três, já se aproximando do degrau tracejado.',
      'Cada par de coeficientes define o tamanho de uma ondinha. Três ondinhas e o coeficiente do meio já se aproximam do degrau.', wiggles),
    fig('average', [310, 580], 'Ondinhas diferentes dão média zero',
      'À esquerda, cos(passo) × cos(3 × passo) de 0 a 8.000 Hz, com a média acumulada estabilizando em 0. À direita, cos(3 × passo) vezes ele mesmo, com a média acumulada estabilizando em 0,5.',
      'Duas ondinhas diferentes multiplicadas têm média zero sobre todos os tons, e uma ondinha vezes ela mesma tem média 0,5.', average, ["Duas ondinhas diferentes, multiplicadas: a média acumulada termina em zero.", "Uma ondinha vezes ela mesma: a média acumulada termina em 0,5."]),
    fig('gibbs-build', [320, 440], 'Somar pares constrói o degrau, mas a sobra continua',
      'A resposta do truncamento simples com 3, 7, 15 e 31 coeficientes, cada uma com um tipo de traço e um marcador no pico: 1,137 em 0 Hz, 1,100 em 2.000 Hz, 1,092 em 3.000 Hz e 1,090 em 3.500 Hz; o degrau tracejado e uma guia em 1,09.',
      'Cada par deixa a descida mais íngreme e leva a lombada para mais perto do degrau, mas ela nunca fica abaixo de 1,09, mais ou menos.', gibbsBuild, ["3 coeficientes: uma rampa suave, com uma lombada de 1,137.", "7 coeficientes: mais íngreme.", "15 coeficientes: mais íngreme ainda.", "31 coeficientes: a lombada está estreita, e continua perto de 1,09."]),
    fig('window', [370, 520], 'Truncar é multiplicar por um retângulo',
      'Três fileiras de hastes: a lista ideal de −22 a 22, que não acaba, vezes o retângulo, 1 de −15 a 15 e 0 fora disso, é igual aos 31 coeficientes guardados.',
      'Guardar 31 coeficientes é o mesmo que multiplicar a lista ideal por um retângulo de uns.', windowFig),
    fig('rect-response', [290, 560], 'Uma janela tem uma resposta só dela',
      'À esquerda, a resposta do retângulo de 31, um morro central alto com lóbulos laterais, o primeiro deles negativo, que desce 22% do que o morro sobe. À direita, com o mesmo comprimento e na mesma escala, a resposta da janela de Hamming de 31: um morro mais ou menos duas vezes mais largo, com lóbulos laterais abaixo de 1%, pequenos demais para enxergar.',
      'As pontas afiadas do retângulo dão lóbulos laterais à resposta dele, e o primeiro tem 22% do tamanho do morro. Com o mesmo comprimento, as pontas suaves do Hamming deixam um morro mais ou menos duas vezes mais largo e quase nenhum lóbulo lateral.', rectResponse),
    fig('smear', [460, 580], 'A resposta deslizando pelo degrau',
      'Dois painéis. Em cima, a resposta do retângulo desliza pelo degrau ideal, e a curva que ela desenha passa do ponto, até 1,09; com o morro central encostado no degrau, a parte que passou dele, deixada de fora, está sombreada: −9% da área. Embaixo, a resposta do Hamming desliza e desenha uma rampa suave, deixando de fora menos de 1%.',
      'O ganho do filtro truncado em cada tom é a fração da área da resposta da janela que ainda está do lado que passa. Os lóbulos do retângulo que ficam de fora valem −9%, então sobram 109%.', smear, ["A resposta do retângulo desenha uma curva com uma lombada de 9%.", "A resposta do Hamming desenha uma rampa suave, sem lombada visível."]),
    fig('spec', [340, 400], 'O serviço de verdade, e onde cada faixa vai parar',
      'Tons de entrada de 0 a 8.000 Hz: passam de 0 a 3.400 Hz, rampa de 3.400 a 4.600 Hz e remoção de 4.600 a 8.000 Hz. Depois de reduzir a taxa, a faixa removida se dobra sobre a faixa da voz, de 0 a 3.400 Hz, e a rampa cai na margem, de 3.400 a 4.000 Hz.',
      'Tudo o que está acima de 4.600 Hz vai parar na faixa da voz e precisa sair. A rampa pode ficar entre 3.400 e 4.600 Hz, porque ela cai na margem vazia.', spec, ["Na entrada: passar, rampa, remover.", "Depois de reduzir a taxa, a faixa removida cai em cima das vozes, e a rampa cai na margem."]),
    fig('taper', [300, 420], 'A janela suave de Hamming sobre a lista ideal',
      'Os pesos de Hamming, 1 no meio e 0,08 nas pontas, desenhados como um sino sobre os 31 coeficientes ideais de −15 a 15; os novos coeficientes, ideal vezes peso, formam um segundo conjunto que quase não muda no meio e encolhe nas pontas.',
      'O Hamming quase não mexe nos coeficientes grandes do meio e achata os pequenos de fora.', taper),
    fig('transition-band', [334, 434], 'A faixa de transição do filtro de Hamming',
      'A resposta do Hamming de 31, de 2.000 a 6.000 Hz, com tiras finas de 1% em torno de 1 e de 0; a faixa de transição, de 3.191 a 4.809 Hz, com cerca de 1.600 Hz de largura, está sombreada.',
      'O filtro de Hamming de 31 se afasta mais de 1% do valor inteiro pela primeira vez em 3.191 Hz e fica abaixo de 1% a partir de 4.809 Hz. A faixa de transição é o trecho entre os dois.', transitionBand),
    fig('trade', [450, 640], 'A troca entre janelas: o formato decide a ondulação',
      'Em cima, os pesos do retângulo e do Hamming, 31 de cada. Embaixo, as respostas em dB de 0 a 8.000 Hz; a ondulação do retângulo chega a −21 dB, e a do Hamming fica abaixo de −51 dB de 5.000 Hz para cima.',
      'Mesmo comprimento, formatos diferentes: ao lado do degrau, a ondulação do retângulo chega a −21 dB, e as seguintes são mais baixas. A do Hamming fica abaixo de −51 dB de 5.000 Hz para cima.', trade),
    fig('done', [300, 450], 'Como fica o serviço pronto',
      'A resposta do Hamming de 45 sobre o serviço: dentro da região de passar de 0 a 3.400 Hz, dentro da região de remover acima de 4.600 Hz, com a rampa cruzando o intervalo; o medidor marca 0,24% na faixa da voz e 0,24% no fantasma, os dois aprovados.',
      'Hamming com 45 coeficientes: faixa da voz dentro de 0,24%, fantasma de no máximo 0,24%, e a rampa só na margem.', done),
  ];
};
