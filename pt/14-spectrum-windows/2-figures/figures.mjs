export default k => {
  const { g, line, path, rect, circle, text, masked, plot, axes, step, fmt, hz, range, cross } = k;
  const FS = 8000, TAU = 2 * Math.PI, M = '−';
  const r2 = v => Math.round(v * 100) / 100;
  const com = s => String(s).replace('.', ',');
  const pct = (v, d = 0) => `${com((v * 100).toFixed(d))}%`;
  const hzf = f => (Number.isInteger(f) ? hz(f) : f.toLocaleString('pt-BR', { maximumFractionDigits: 2 }));
  const hannW = (n, N) => 0.5 - 0.5 * Math.cos(TAU * n / N);

  function spectrum(tones, N, win = 'none') {
    const w = range(0, N - 1).map(n => (win === 'hann' ? hannW(n, N) : 1));
    const s = w.reduce((a, b) => a + b, 0) / 2;
    const x = w.map((wn, n) => wn * tones.reduce((acc, [f, a = 1, ph = 0]) => acc + a * Math.cos(TAU * f * n / FS + ph), 0));
    return fb => {
      let re = 0, im = 0;
      for (let n = 0; n < N; n++) { const t = TAU * fb * n / FS; re += x[n] * Math.cos(t); im -= x[n] * Math.sin(t); }
      return Math.hypot(re, im) / s;
    };
  }
  const plainLong = d => (Math.abs(d) < 1e-9 ? 1 : Math.abs(Math.sin(Math.PI * d) / (256 * Math.sin(Math.PI * d / 256))));
  const sinc = d => (Math.abs(d) < 1e-9 ? 1 : Math.sin(Math.PI * d) / (Math.PI * d));
  const hannAt = d => Math.abs(sinc(d) + 0.5 * sinc(d - 1) + 0.5 * sinc(d + 1));

  const poly = (pts, o = {}) => path(pts.map(([x, y], i) => `${i ? 'L' : 'M'}${r2(x)} ${r2(y)}`).join(''), o);
  const fnPts = (P, fn, a, b, n = 300, clipTop = Infinity) => range(0, n).map(i => { const t = a + (b - a) * i / n; return [P.X(t), P.Y(Math.min(fn(t), clipTop))]; });
  const area = (P, fn, a, b, cls = 'l-shade', clipTop = Infinity) => {
    const pts = fnPts(P, fn, a, b, 120, clipTop);
    return path(`M${r2(P.X(a))} ${r2(P.Y(0))}` + pts.map(([x, y]) => `L${r2(x)} ${r2(y)}`).join('') + `L${r2(P.X(b))} ${r2(P.Y(0))}Z`, { cls, fill: undefined });
  };
  const dot = (x, y, r = 4.5, cls = 'l-dot') => circle(x, y, r, { cls });
  const sq = (x, y, s = 8, cls = 'l-sq') => rect(x - s / 2, y - s / 2, s, s, { cls });
  const tri = (x, y, s = 7, cls = 'l-tri') => path(`M${r2(x)} ${r2(y - s)}L${r2(x + s)} ${r2(y + s * 0.8)}L${r2(x - s)} ${r2(y + s * 0.8)}Z`, { cls });
  const lab = (x, y, s, cls = 'k-label', anchor = 'middle', o = {}) => text(x, y, s, { cls, anchor, ...o });
  const rich = (x, y, parts, cls = 'k-math', anchor = 'middle') => {
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const inner = parts.map(p => (typeof p === 'string' ? esc(p) : `<tspan baseline-shift="super" font-size="70%">${esc(p.sup)}</tspan>`)).join('');
    return `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${inner}</text>`;
  };
  const heads = slug => `<defs><marker id="${slug}-hi" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon class="l-head-ink" points="0 0, 8 3, 0 6"/></marker>`
    + `<marker id="${slug}-hs" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon class="l-head-soft" points="0 0, 8 3, 0 6"/></marker>`
    + `<marker id="${slug}-ha" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon class="l-head-accent" points="0 0, 8 3, 0 6"/></marker></defs>`;
  const vec = (slug, x1, y1, x2, y2, kind = 'ink', o = {}) => line(x1, y1, x2, y2, { cls: `spoke ${kind === 'ink' ? 'l-vec' : kind === 'soft' ? 'l-vec-mirror' : kind === 'col' ? 'l-vec-col' : 'l-vec-total'}`, 'marker-end': `url(#${slug}-h${kind === 'ink' ? 'i' : kind === 'total' ? 'a' : 's'})`, ...o });
  const key = (x, y, kind, label, slug) => {
    const mark = kind === 'plain' ? [line(x, y - 4, x + 26, y - 4, { cls: 'l-plain' }), dot(x + 13, y - 4, 4)]
      : kind === 'hann' ? [line(x, y - 4, x + 26, y - 4, { cls: 'l-hann' }), sq(x + 13, y - 4, 8)]
      : kind === 'mirror' ? [line(x, y - 4, x + 26, y - 4, { cls: 'l-mirror' }), circle(x + 13, y - 4, 3.5, { cls: 'l-ring' })]
      : kind === 'bar' ? [line(x, y - 4, x + 26, y - 4, { cls: 'l-bar' })]
      : kind === 'hatch' ? [rect(x + 5, y - 11, 16, 14, { fill: `url(#${slug}-hatch)`, cls: 'k-bar-hatch' })]
      : kind === 'solidbar' ? [rect(x + 5, y - 11, 16, 14, { cls: 'k-bar' })]
      : kind === 'ref' ? [line(x, y - 4, x + 26, y - 4, { cls: 'l-ref' })]
      : kind === 'padded' ? [circle(x + 13, y - 4, 2.6, { cls: 'l-pad' })]
      : kind === 'coarse' ? [dot(x + 13, y - 4, 4.5)]
      : kind === 'total' ? [line(x, y - 4, x + 26, y - 4, { cls: 'l-total' })]
      : kind === 'out' ? [circle(x + 13, y - 4, 3.5, { cls: 'l-dot-accent' })]
      : kind === 'arrow' ? [line(x, y - 4, x + 26, y - 4, { cls: 'l-vec', 'marker-end': `url(#${slug}-hi)` })]
      : kind === 'arrow-mirror' ? [line(x, y - 4, x + 26, y - 4, { cls: 'l-vec-mirror', 'marker-end': `url(#${slug}-hs)` })]
      : kind === 'arrow-col' ? [line(x, y - 4, x + 26, y - 4, { cls: 'l-vec-col', 'marker-end': `url(#${slug}-hs)` })]
      : kind === 'sample' ? [circle(x + 13, y - 4, 5, { cls: 'l-dot-accent' })]
      : kind === 'hamming' ? [line(x, y - 4, x + 26, y - 4, { cls: 'l-ref' }), tri(x + 13, y - 4, 4.5)]
      : kind === 'faint' ? [line(x, y - 4, x + 26, y - 4, { cls: 'k-curve-faint' })]
      : kind === 'solid' ? [line(x, y - 4, x + 26, y - 4, { cls: 'k-line' })]
      : kind === 'fail' ? [cross(x + 13, y - 4, {})]
      : [];
    return g({}, mark, lab(x + 34, y, label, 'k-label', 'start'));
  };
  const keys = (slug, x, y, items, { dx = 230, dy = 22, cols = items.length } = {}) =>
    g({}, items.map(([kind, label], i) => key(x + (i % cols) * dx, y + Math.floor(i / cols) * dy, kind, label, slug)));

  const css = `
.k-fig .l-plain { stroke: var(--ink); stroke-width: 2; fill: none; }
.k-fig .l-hann { stroke: var(--ink); stroke-width: 1.8; stroke-dasharray: 7 4; fill: none; }
.k-fig .l-mirror { stroke: var(--ink-soft); stroke-width: 2; stroke-dasharray: 0.5 4; stroke-linecap: round; fill: none; }
.k-fig .l-ref { stroke: var(--ink-soft); stroke-width: 1.2; fill: none; opacity: 0.55; }
.k-fig .l-bar { stroke: var(--input); stroke-width: 2.2; fill: none; }
.k-fig .l-total { stroke: var(--accent); stroke-width: 2.5; fill: none; }
.k-fig .l-shade { fill: var(--paper-2); }
.k-fig .l-tint { fill: var(--input-soft); }
.k-fig .l-dot { fill: var(--ink); }
.k-fig .l-dot-accent { fill: var(--accent); }
.k-fig .l-sq { fill: var(--paper); stroke: var(--ink); stroke-width: 1.5; }
.k-fig .l-ring { fill: var(--paper); stroke: var(--ink-soft); stroke-width: 1.5; }
.k-fig .l-ring-accent { fill: none; stroke: var(--accent); stroke-width: 2; }
.k-fig .l-pad { fill: var(--paper); stroke: var(--ink); stroke-width: 1.2; }
.k-fig .l-tri { fill: var(--ink-soft); }
.k-fig .l-vec { stroke: var(--ink); stroke-width: 2; }
.k-fig .l-vec-mirror { stroke: var(--ink-soft); stroke-width: 2; stroke-dasharray: 0.5 4; stroke-linecap: round; }
.k-fig .l-vec-col { stroke: var(--ink-soft); stroke-width: 2; }
.k-fig .l-vec-total { stroke: var(--accent); stroke-width: 2.5; }
.k-fig .l-head-ink { fill: var(--ink); }
.k-fig .l-head-soft { fill: var(--ink-soft); }
.k-fig .l-head-accent { fill: var(--accent); }
.k-fig .l-circle { stroke: var(--rule); stroke-width: 1.5; fill: none; }
.k-fig .l-in-bar { fill: var(--paper); stroke: var(--ink); stroke-width: 1.2; }
.k-fig .l-out-bar { fill: var(--accent); }
.k-fig .l-band-faint { fill: var(--paper-2); stroke: var(--ink); stroke-width: 1.2; }
.k-fig .l-grey { opacity: 0.35; }`;

  const fig = (name, size, title, desc, caption, body, notes) => ({
    name, w: 720, h: size[0], phone: { w: 360, h: size[1] }, title, desc, caption, steps: notes?.length ?? 0, ...(notes && { notes }), css, eyebrow: 'Lição 14 · análise de espectro com janelas',
    body: (kk, L) => [heads(L.slug), body(L)].flat(Infinity),
  });

  const ROWS = [697, 770, 852, 941], COLS = [1209, 1336, 1477, 1633];
  const keyBins = N => [...ROWS, ...COLS].map(f => Math.round(f * N / FS));

  const screen = L => {
    const P = L.phone ? plot({ x: 46, y: 70, w: 296, h: 200, xs: [0, 4000], ys: [0, 0.15] }) : plot({ x: 70, y: 60, w: 610, h: 220, xs: [0, 4000], ys: [0, 0.15] });
    const ph = [1.9, 0.6];
    const S = spectrum([[770, 0.1, ph[0]], [1336, 0.1, ph[1]]], 256);
    const pts = range(0, 128).map(b => [P.X(b * 31.25), P.Y(S(b * 31.25))]);
    const kb = keyBins(256), rowV = S(25 * 31.25), colV = S(43 * 31.25);
    return [
      axes(P, { yTicks: [[0, '0%'], [0.05, '5%'], [0.1, '10%'], [0.15, '15%']], xTicks: L.phone ? [[0, '0 Hz'], [2000, '2.000'], [4000, '4.000']] : [[0, '0 Hz'], [1000, '1.000'], [2000, '2.000'], [3000, '3.000'], [4000, '4.000 Hz']], yTitle: 'semelhança' }),
      L.phone ? '' : lab(P.x1, P.y1 + 36, 'frequência de cada bin: os 129 bins de um bloco de 256 amostras', 'k-tick', 'end'),
      poly(pts, { cls: 'l-plain' }),
      line(P.x0, P.Y(0.12), P.x1, P.Y(0.12), { cls: 'l-bar' }),
      lab(P.x1, P.Y(0.12) - 8, 'nota de corte 12%', 'k-num-input', 'end'),
      kb.map(b => dot(P.X(b * 31.25), P.Y(S(b * 31.25)), 3.5)),
      lab(P.X(25 * 31.25) - 4, P.Y(rowV) - 12, L.phone ? pct(rowV) : `770 Hz: ${pct(rowV)}`, 'k-num', 'end'),
      lab(P.X(43 * 31.25) + 4, P.Y(colV) - 12, L.phone ? pct(colV) : `1.336 Hz: ${pct(colV)}`, 'k-num', 'start'),
      L.phone ? [lab(P.x1, 24, 'um 5 fraco: o olho vê os picos,', 'k-note', 'end'), lab(P.x1, 46, 'mas a nota de corte não', 'k-note', 'end')]
        : lab(P.x1, 30, 'um 5 fraco na linha rural: o olho vê os picos, a nota de corte não', 'k-note', 'end'),
      L.phone ? lab(P.x1, P.y1 + 40, 'tom do bin, Hz (pontos: os 8 do teclado)', 'k-tick', 'end') : lab(P.x0, P.y1 + 56, 'pontos: os oito bins do teclado', 'k-tick', 'start'),
    ];
  };

  const leakage = L => {
    const ys = [0, 1];
    const [A, B] = L.phone
      ? [plot({ x: 56, y: 64, w: 280, h: 150, xs: [-0.5, 4.5], ys }), plot({ x: 56, y: 330, w: 280, h: 150, xs: [-0.5, 4.5], ys })]
      : [plot({ x: 70, y: 70, w: 270, h: 190, xs: [-0.5, 4.5], ys }), plot({ x: 420, y: 70, w: 270, h: 190, xs: [-0.5, 4.5], ys })];
    const on = [0, 1, 0, 0, 0], off = [0.25, 0.5995, 0.6995, 0.298, 0.25], bw = L.phone ? 26 : 30;
    const ticks = [[0, '0'], [1, '1.000'], [2, '2.000'], [3, '3.000'], [4, '4.000']];
    const ax = P => axes(P, { yTicks: [[0, '0%'], [0.5, '50%'], [1, '100%']], xTicks: ticks });
    const bar = (P, i, v, cls, o = {}) => rect(P.X(i) - bw / 2, P.Y(v), bw, P.Y(0) - P.Y(v), { cls, ...o });
    const toneMark = (P, f, anim) => g({ anim }, line(P.X(f / 1000), P.y0 - 14, P.X(f / 1000), P.y1, { cls: 'l-ref' }), tri(P.X(f / 1000), P.y0 - 20, 6),
      lab(P.X(f / 1000) + 10, P.y0 - 14, `tom ${hz(f)} Hz`, 'k-label', 'start'));
    const origin = P => `transform-origin:0px ${P.Y(0)}px`;
    return [
      ax(A), ax(B),
      lab(A.x0 - 40, A.y0 - 40, 'em cima de um bin', 'k-name', 'start'), lab(B.x0 - 40, B.y0 - 40, 'entre dois bins', 'k-name', 'start'),
      lab(A.x1, A.y1 + 36, 'bin, Hz', 'k-tick', 'end'), lab(B.x1, B.y1 + 36, 'bin, Hz', 'k-tick', 'end'),
      step(1, 'um tom de 1.000 Hz cai em cima de um bin: uma barra em 100% e o resto em 0%',
        g({}, toneMark(A, 1000), on.map((v, i) => (v ? bar(A, i, v, 'k-bar') : '')), on.map((v, i) => (v ? lab(A.X(i) + bw / 2 + 6, A.Y(v) + 12, pct(v), 'k-num', 'start') : lab(A.X(i), A.Y(v) - 8, pct(v), 'k-num'))))),
      step(2, 'o tom desliza de 1.000 para 1.500 Hz',
        toneMark(B, 1500, { k: 'move', dx: -(B.X(1.5) - B.X(1)), d: 0, len: 1.2 }),
        g({ cls: 'k-ghost', 'aria-hidden': 'true', anim: { k: 'flash', d: 0, len: 1.8 } }, bar(B, 1, 1, 'k-bar'))),
      step(3, 'a barra única se desmancha em 25, 60, 70, 30 e 25 por cento',
        g({ anim: { k: 'scale', sy: 0, d: 1.2, len: 1 }, style: origin(B) },
          off.map((v, i) => (i === 1 || i === 2 ? bar(B, i, v, 'k-bar') : bar(B, i, v, 'k-bar-hatch', { fill: `url(#${L.slug}-hatch)` })))),
        g({ anim: { k: 'in', d: 2.2 } }, off.map((v, i) => lab(B.X(i), B.Y(v) - 8, pct(v), 'k-num')))),
      step(4, 'as barras listradas são vazamento: o tom aparece além dos dois bins mais próximos',
        g({ anim: { k: 'in', d: 2.8 } }, L.phone ? keys(L.slug, 20, 536, [['solidbar', 'os dois bins mais próximos'], ['hatch', 'vazamento: os outros bins']], { cols: 1 })
          : keys(L.slug, 70, 330, [['solidbar', 'os dois bins mais próximos'], ['hatch', 'vazamento: todos os outros bins']], { dx: 230 }))),
    ];
  };

  const midTurn = L => {
    const rows = [[1000, 'voltou ao começo'], [1500, 'a meia volta do começo']];
    return rows.map(([f, endText], r) => {
      const stepDeg = 360 * f / FS, end = 8 * stepDeg;
      const y0 = L.phone ? 50 + r * 300 : 50 + r * 200;
      const P = L.phone ? plot({ x: 40, y: y0 + 20, w: 300, h: 100, xs: [-0.5, 8.5], ys: [-1.2, 1.2] }) : plot({ x: 70, y: y0 + 20, w: 380, h: 120, xs: [-0.5, 8.5], ys: [-1.2, 1.2] });
      const cx = L.phone ? 180 : 590, cy = L.phone ? y0 + 205 : y0 + 80, R = L.phone ? 48 : 62;
      const at = d => [cx + R * Math.cos(d * Math.PI / 180), cy - R * Math.sin(d * Math.PI / 180)];
      const val = n => Math.cos(TAU * f * n / FS);
      const wave = range(0, 160).map(i => [P.X(i / 20), P.Y(val(i / 20))]);
      const [ex, ey] = at(end), [lx, ly] = [cx + (R + 18) * Math.cos(end * Math.PI / 180), cy - (R + 18) * Math.sin(end * Math.PI / 180)];
      const turn = { k: 'turn', r0: `${end}deg`, steps: 9, d: 1.2 + r * 3, len: 2.4 };
      const first = r * 3 + 1;
      return g({},
        lab(P.x0 - 30, y0, `${hz(f)} Hz: ${f === 1000 ? 'uma volta' : 'uma volta e meia'} em 8 amostras`, 'k-name', 'start'),
        axes(P, { yTicks: [[1, '1'], [-1, `${M}1`]], xTicks: [[0, 'n = 0'], [4, '4'], [8, '8']] }),
        step(first, `${hz(f)} Hz: as 8 amostras do bloco, e a amostra 8, onde o próximo bloco começaria`,
          g({}, poly(wave, { cls: 'k-curve-faint' }),
            range(0, 7).map(n => g({}, line(P.X(n), P.Y(0), P.X(n), P.Y(val(n)), { cls: 'k-stem' }), dot(P.X(n), P.Y(val(n)), 4))),
            line(P.X(8), P.Y(0), P.X(8), P.Y(val(8)), { cls: 'l-ref' }), circle(P.X(8), P.Y(val(8)), 4.5, { cls: 'l-ring' }))),
        circle(cx, cy, R, { cls: 'k-wheel', fill: 'none' }), line(cx - R - 10, cy, cx + R + 10, cy, { cls: 'k-axis' }),
        range(0, 7).map(n => circle(...at(n * stepDeg), 2.8, { cls: 'k-stop' })),
        step(first + 1, `o ponto gira ${fmt(stepDeg, 1)} graus por amostra, 8 vezes`,
          g({ anim: turn, style: `transform-origin:${cx}px ${cy}px` }, line(cx, cy, ex, ey, { cls: 'l-ref' }), circle(ex, ey, 6, { cls: 'k-dot' }))),
        step(first + 2, `depois de 8 amostras: ${endText}`,
          g({ anim: { k: 'in', d: 3.8 + r * 3 } }, circle(...at(0), 9, { cls: 'l-ring-accent' }),
            lab(cx, cy + R + 30, `n = 8: ${endText}`, 'k-note-accent'),
            f === 1500 ? lab(lx, ly + 4, '8', 'k-tick') : '')),
        lab(cx + R + 16, cy + 4, '0', 'k-tick', 'start'));
    });
  };

  const twoArrows = L => {
    const cx = L.phone ? 180 : 210, cy = L.phone ? 190 : 180, R = L.phone ? 130 : 140, h = R / 2;
    const snaps = [0, 1, 2].map(n => { const a = 67.5 * n * Math.PI / 180; return { n, a, s: Math.cos(a) }; });
    const tip = (a, sgn = 1) => [cx + h * Math.cos(a), cy - sgn * h * Math.sin(a)];
    const one = ({ n, a, s }, solid) => {
      const [x1, y1] = tip(a), [x2, y2] = tip(a, -1), sx = cx + R * s;
      return g({},
        vec(L.slug, cx, cy, x1, y1, 'ink'), vec(L.slug, cx, cy, x2, y2, 'soft'),
        solid ? vec(L.slug, x1, y1, sx, cy, 'soft') : '',
        circle(sx, cy, solid ? 6 : 5, { cls: solid ? 'l-dot-accent' : 'l-dot' }),
        lab(sx + (n === 0 ? -2 : 0), cy + 22, fmt(s), solid ? 'k-num-accent' : 'k-num'),
        lab(x1 + (n === 0 ? 4 : n === 1 ? 8 : -8), y1 - 8, `n = ${n}`, 'k-tick', n === 2 ? 'end' : 'start'));
    };
    const keyX = L.phone ? 24 : 420, keyY = L.phone ? 380 : 90;
    return [
      circle(cx, cy, R, { cls: 'l-circle' }), circle(cx, cy, h, { cls: 'l-circle' }),
      line(cx - R - 14, cy, cx + R + 14, cy, { cls: 'k-axis' }),
      lab(cx - R, cy + 40, `${M}1`, 'k-tick'), lab(cx + R, cy + 40, '1', 'k-tick'),
      step(1, 'amostra 0: as duas setas de meio tamanho apontam para a direita, e a amostra é 1,00',
        g({ anim: { k: 'in', d: 0, len: 0.6 } }, g({ cls: 'k-faint', anim: { k: 'fade', o0: 1, d: 1.6, len: 0.6 } }, one(snaps[0], false)))),
      step(2, 'amostra 1: as setas giram 67,5 graus, uma para cima e outra para baixo; a amostra é 0,38',
        g({ anim: { k: 'in', d: 1.6, len: 0.6 } }, g({ cls: 'k-faint', anim: { k: 'fade', o0: 1, d: 3.2, len: 0.6 } }, one(snaps[1], false)))),
      step(3, 'amostra 2: 135 graus para cada lado; a seta espelhada, emendada na ponta, cai na amostra, −0,71',
        g({ anim: { k: 'in', d: 3.2, len: 0.6 } }, one(snaps[2], true))),
      keys(L.slug, keyX, keyY, [['arrow', 'seta direta, meio tamanho'], ['arrow-mirror', 'seta espelhada, no horário'], ['sample', 'a amostra: posição horizontal'], ['faint', 'apagadas: amostras 0 e 1']], { cols: 1, dy: 24 }),
      lab(keyX, keyY + 116, '1.500 Hz, amostras 0, 1, 2:', 'k-num', 'start'), lab(keyX, keyY + 136, '1,00; 0,38; −0,71', 'k-num', 'start'),
      L.phone ? '' : lab(keyX, keyY + 172, 'as partes verticais se cancelam;', 'k-note', 'start'),
      L.phone ? '' : lab(keyX, keyY + 194, 'as horizontais se somam', 'k-note', 'start'),
    ];
  };

  const walk = (x0, y0, a, stepDeg, count, start = 0, lengths = null) => {
    const pts = [[x0, y0]];
    let x = x0, y = y0;
    for (let n = 0; n < count; n++) {
      const d = (start + n * stepDeg) * Math.PI / 180, l = lengths ? lengths[n] : 1;
      x += a * l * Math.cos(d); y -= a * l * Math.sin(d); pts.push([x, y]);
    }
    return pts;
  };

  const leftover = L => {
    const a = L.phone ? 24 : 30;
    const [ox, oy] = L.phone ? [100, 250] : [110, 270];
    const [px, py] = L.phone ? [180, 470] : [530, 200];
    const left = walk(ox, oy, a, 22.5, 8), right = walk(px - a / 2, py + a * 1.2, a, 45, 8);
    const [ex, ey] = left[8];
    const arrows = (pts, ids) => ids.map(i => vec(L.slug, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 'ink', { anim: { k: 'in', d: 0.3 + i * 0.5, len: 0.4 } }));
    const total = Math.hypot(ex - ox, ey - oy) / (8 * a);
    return [
      lab(L.phone ? 20 : 40, 30, 'tom de 1.500 Hz, bin de 1.000 Hz', 'k-name', 'start'),
      lab(L.phone ? 20 : 40, 50, 'seta que sobra: 22,5° por amostra', 'k-tick', 'start'),
      lab(L.phone ? 20 : 420, L.phone ? 330 : 30, 'tom de 2.000 Hz, bin de 1.000 Hz', 'k-name', 'start'),
      lab(L.phone ? 20 : 420, L.phone ? 350 : 50, 'seta que sobra: 45° por amostra', 'k-tick', 'start'),
      line(ox, oy, ox + 8 * a, oy, { cls: 'l-ref' }), lab(ox + 8 * a, oy + 20, 'semelhança completa, 100%', 'k-tick', 'end'),
      ...[0, 1, 2, 3].map(s => step(s + 1, `setas ${2 * s + 1} e ${2 * s + 2} de cada corrente, uma na ponta da outra`,
        g({}, arrows(left, [2 * s, 2 * s + 1])), g({}, arrows(right, [2 * s, 2 * s + 1])))),
      step(5, `a corrente da esquerda para em ${pct(total)} de uma semelhança completa; a da direita fecha, 0%`,
        g({ anim: { k: 'in', d: 4.3 } }, line(ox, oy, ex, ey, { cls: 'l-total' }), circle(ox, oy, 4, { cls: 'l-dot-accent' }),
          masked(ox + (ex - ox) / 2 - 12, oy + (ey - oy) / 2 + 4, pct(total), { anchor: 'end', cls: 'k-num-accent', size: 13 }),
          lab(ex + 10, ey - 6, L.phone ? 'fim: 157,5°' : 'fim: 157,5° da primeira seta', 'k-tick', 'start')),
        g({ anim: { k: 'in', d: 4.3 } }, circle(right[0][0], right[0][1], 7, { cls: 'l-ring-accent' }),
          lab(right[0][0] + 14, right[0][1] + 22, 'termina onde começou: 0%', 'k-num-accent', 'start'))),
      lab(L.phone ? 180 : 360, L.phone ? 600 : 330, 'volta inteira fecha, pedaço de volta vaza', 'k-note'),
    ];
  };

  const twoChains = L => {
    const sc = L.phone ? 260 : 340;
    const chainPic = (ox, oy, Lv, Sv, ang, name, totalText, opts = {}) => {
      const lx = ox + Lv * sc, sx = lx + Sv * sc * Math.cos(ang * Math.PI / 180), sy = oy - Sv * sc * Math.sin(ang * Math.PI / 180);
      return { lx, sx, sy,
        base: g({}, lab(ox, oy - (opts.titleUp || 40), name, 'k-name', 'start'), vec(L.slug, ox, oy, lx, oy, 'ink'), lab(ox + Lv * sc * (opts.lAt || 0.5), oy + 20, `corrente ${opts.lText || pct(Lv)}`, 'k-num')),
        short: vec(L.slug, lx, oy, sx, sy, 'soft'),
        total: g({}, line(ox, oy, sx, sy, { cls: 'l-total' }), opts.left ? lab(sx - 10, sy - 8, totalText, 'k-num-accent', 'end') : lab(sx + 8, sy - 8, totalText, 'k-num-accent', 'start')) };
    };
    const [mx, my] = L.phone ? [24, 200] : [40, 230];
    const main = chainPic(mx, my, 0.641, 0.15, 112.5, 'bin de 1.000 Hz', '60% nesta partida', { titleUp: L.phone ? 140 : 170, left: true, lAt: L.phone ? 0.17 : 0.32 });
    const r = 0.15 * sc;
    const ins = L.phone
      ? [chainPic(24, 400, 0.641, 0.127, 67.5, 'bin de 2.000 Hz', '70%', { titleUp: 64 }), chainPic(24, 530, 0.225, 0.127, 67.5, 'bin de 3.000 Hz', '30%', { titleUp: 64, lText: '22,5%' })]
      : [chainPic(440, 140, 0.641, 0.127, 67.5, 'bin de 2.000 Hz', '70%', { titleUp: 60 }), chainPic(440, 290, 0.225, 0.127, 67.5, 'bin de 3.000 Hz', '30%', { titleUp: 60, lText: '22,5%' })];
    return [
      main.base,
      circle(main.lx, my, r, { cls: 'l-circle' }),
      circle(main.lx + r, my, 4, { cls: 'l-ring' }), lab(main.lx + r + 8, my - 8, 'a favor: 79%', 'k-tick', 'start'),
      circle(main.lx - r, my, 4, { cls: 'l-ring' }), lab(main.lx - r, my + 20, 'contra: 49%', 'k-tick'),
      lab(main.lx + 12, my - r - 8, 'espelhada 15%', 'k-num', 'start'),
      step(1, 'a corrente espelhada, curta, gira na ponta da outra conforme a partida muda, até esta partida, a 112,5 graus',
        g({ anim: { k: 'turn', r0: '112.5deg', steps: 16, d: 0.3, len: 2.4 }, style: `transform-origin:${main.lx}px ${my}px` }, main.short)),
      step(2, 'emendadas, as duas correntes chegam a 60% nesta partida', g({ anim: { k: 'in', d: 2.8 } }, main.total)),
      step(3, 'o bin de 2.000 Hz: 64% e 13%, separadas por 67,5 graus, dão 70%', g({ anim: { k: 'in', d: 3.6 } }, ins[0].base, ins[0].short, ins[0].total)),
      step(4, 'o bin de 3.000 Hz: 22,5% e 13%, separadas por 67,5 graus, dão 30%', g({ anim: { k: 'in', d: 4.4 } }, ins[1].base, ins[1].short, ins[1].total)),
      keys(L.slug, L.phone ? 24 : 40, L.phone ? 590 : 336, [['arrow', 'corrente'], ['arrow-mirror', 'corrente espelhada'], ['total', 'juntas: a semelhança']], { dx: L.phone ? 0 : 200, cols: L.phone ? 1 : 3, dy: 22 }),
    ];
  };

  const mainLobe = L => {
    const P = L.phone ? plot({ x: 56, y: 50, w: 286, h: 190, xs: [-3, 3], ys: [0, 1] }) : plot({ x: 110, y: 50, w: 560, h: 200, xs: [-3, 3], ys: [0, 1] });
    const xt = L.phone ? [-2, -1, 0, 1, 2] : [-3, -2, -1, 0, 1, 2, 3];
    const hzT = d => (d === 0 ? '0' : `${d < 0 ? M : ''}${hzf(Math.abs(d) * 31.25)}`);
    const zl = (d, anchor) => g({}, line(P.X(d), P.Y(0) - 7, P.X(d), P.Y(0.3), { cls: 'l-ref' }), lab(P.X(d) + (anchor === 'start' ? 4 : -4), P.Y(0.3) - 6, L.phone ? 'zero' : 'zero: uma volta inteira', 'k-num-accent', anchor));
    return [
      area(P, plainLong, -1, 1),
      axes(P, { yTicks: [[0, '0%'], [0.5, '50%'], [1, '100%']], xTicks: xt.map(d => [d, d === 0 ? '0' : `${d < 0 ? M : ''}${Math.abs(d)}`]) }),
      xt.map(d => lab(P.X(d), P.y1 + 36, hzT(d), 'k-tick')),
      lab(P.x0 - (L.phone ? 20 : 30), P.y1 + 18, 'bins', 'k-tick', 'end'), lab(P.x0 - (L.phone ? 20 : 30), P.y1 + 36, 'Hz', 'k-tick', 'end'),
      lab(P.x1, P.y1 + 58, L.phone ? 'a partir do tom; Hz com N = 256' : 'distância do tom, em bins e em Hz para um bloco de 256 amostras', 'k-tick', 'end'),
      poly(fnPts(P, plainLong, -3, 3), { cls: 'l-plain' }),
      lab(P.X(0), P.Y(L.phone ? 0.22 : 0.3), L.phone ? 'lóbulo' : 'lóbulo principal', L.phone ? 'k-num' : 'k-name'),
      [-1, 1].map(d => circle(P.X(d), P.Y(0), 5, { cls: 'l-ring-accent' })),
      zl(-1, 'end'), zl(1, 'start'),
    ];
  };

  const sideLobes = L => {
    const P = L.phone ? plot({ x: 46, y: 60, w: 300, h: 220, xs: [-11, 11], ys: [0, 0.3] }) : plot({ x: 70, y: 60, w: 610, h: 220, xs: [-11, 11], ys: [0, 0.3] });
    const S = spectrum([[770]], 256), at = d => S(770 + d * 31.25), top = 0.3;
    const b27 = 27 - 770 / 31.25, b22 = 22 - 770 / 31.25;
    const xt = L.phone ? [-10, -5, 0, 5, 10] : [-10, -8, -6, -4, -2, 0, 2, 4, 6, 8, 10];
    return [
      area(P, at, -11, -1, 'l-shade'), area(P, at, 1, 11, 'l-shade'),
      axes(P, { yTicks: [[0, '0%'], [0.1, '10%'], [0.2, '20%'], [0.3, '30%']], xTicks: xt.map(d => [d, d === 0 ? '0' : `${d < 0 ? M : ''}${Math.abs(d)}`]) }),
      lab(P.x1, P.y1 + 36, 'bins a partir do tom de 770 Hz (256 amostras)', 'k-tick', 'end'),
      poly(fnPts(P, d => 1 / (Math.PI * Math.abs(d)), 1.06, 11, 120), { cls: 'l-ref' }), poly(fnPts(P, d => 1 / (Math.PI * Math.abs(d)), -11, -1.06, 120), { cls: 'l-ref' }),
      poly(fnPts(P, at, -11, 11, 900, top), { cls: 'l-plain' }),
      lab(P.X(0), P.y0 - 8, 'lóbulo principal, até 100%', 'k-tick'),
      lab(P.X(1.43) + 8, P.Y(0.24), L.phone ? '22%' : 'primeiro lóbulo lateral: 22%', 'k-num', 'start'),
      lab(P.X(-6.5), P.Y(0.1), L.phone ? '1 ÷ (π × bins)' : '1 ÷ (π × distância)', 'k-tick'),
      dot(P.X(10.5), P.Y(at(10.5)), 3.5), lab(P.X(10.5), P.Y(at(10.5)) - 26, L.phone ? '3%' : '10,5 bins: 3%', 'k-num', 'end'),
      dot(P.X(b27), P.Y(at(b27)), 5, 'l-dot-accent'), lab(P.X(b27) + 10, P.Y(at(b27)) + 4, L.phone ? 'bin 27: 13%' : 'bin 27, a fileira do 7: 13%', 'k-num-accent', 'start'),
      dot(P.X(b22), P.Y(at(b22)), 5), line(P.X(b22), P.Y(at(b22)) - 7, P.X(b22), P.Y(0.165), { cls: 'l-ref' }),
      lab(P.X(b22) + 4, P.Y(0.165) - 6, L.phone ? 'bin 22: 10%' : 'bin 22, a fileira do 1: 10%', 'k-num', 'end'),
      keys(L.slug, P.x0, L.phone ? P.y1 + 66 : P.y1 + 62, [['plain', 'semelhança de um tom de 770 Hz'], ['ref', 'teto dos lóbulos: 1 ÷ (π × distância)']], { dx: 260, cols: L.phone ? 1 : 2 }),
    ];
  };

  const keypadLeak = L => {
    const P = L.phone ? plot({ x: 46, y: 50, w: 300, h: 200, xs: [600, 1000], ys: [0, 1] }) : plot({ x: 80, y: 50, w: 590, h: 220, xs: [600, 1000], ys: [0, 1] });
    const Sp = spectrum([[770]], 256);
    const bins = [22, 25, 27, 30].map(b => b * 31.25), names = ['22', '25', '27', '30'];
    const rowY = P.y1 + 20;
    return [
      axes(P, { yTicks: [[0, '0%'], [0.5, '50%'], [1, '100%']], xTicks: [], yTitle: 'semelhança' }),
      lab(P.x0, P.y1 + 18, '600 Hz', 'k-tick', 'start'), lab(P.x1, P.y1 + 18, '1.000 Hz', 'k-tick', 'end'),
      poly(fnPts(P, Sp, 600, 1000, 400), { cls: 'l-plain' }),
      line(P.x0, P.Y(0.12), P.x1, P.Y(0.12), { cls: 'l-bar' }), lab(P.x0 + 6, P.Y(0.12) - 8, 'nota de corte 12%', 'k-num-input', 'start'),
      bins.map((f, i) => g({},
        line(P.X(f), P.y1, P.X(f), P.y1 + 5, { cls: 'k-axis' }),
        dot(P.X(f), P.Y(Sp(f)), 4.5, i === 2 ? 'l-dot-accent' : 'l-dot'),
        lab(P.X(f), rowY + 16, hzf(f), 'k-tick', 'middle', L.phone ? { style: 'font-size:9.5px' } : {}),
        lab(P.X(f), rowY + 36, pct(Sp(f)), i === 2 ? 'k-num-accent' : 'k-num'))),
      lab(P.x0 - 8, rowY + 16, 'bin', 'k-tick', 'end'), lab(P.x0 - 8, rowY + 36, 'marca', 'k-tick', 'end'),
      L.phone ? lab(P.X(843.75) + 6, P.Y(0.3), '2º lóbulo lateral', 'k-tick', 'start')
        : lab(P.X(843.75) + 8, P.Y(0.27), 'bin 27: no 2º lóbulo lateral', 'k-tick', 'start'),
      line(P.X(843.75), P.Y(0.24), P.X(843.75), P.Y(0.16), { cls: 'l-ref' }),
      keys(L.slug, L.phone ? 46 : 80, P.y1 + 84, [['plain', 'tom forte de 770 Hz, 256 amostras'], ['bar', 'a nota de corte']], { dx: 300, cols: L.phone ? 1 : 2 }),
    ];
  };

  const phaseWobble = L => {
    const sc = L.phone ? 17 : 30;
    const [ox, oy] = L.phone ? [24, 170] : [40, 190];
    const cf = (f, b, sgn) => { let re = 0, im = 0; for (let n = 0; n < 256; n++) { const t = sgn * TAU * f * n / FS - TAU * b * n / 256; re += Math.cos(t); im += Math.sin(t); } return [re / 256, im / 256]; };
    const A = cf(770, 27, 1), B = cf(770, 27, -1), C = cf(1209, 27, 1), D = cf(1209, 27, -1);
    const mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c], cj = ([a, b]) => [a, -b], add = (...z) => z.reduce(([a, b], [c, d]) => [a + c, b + d], [0, 0]);
    const unitA = [A[0] / Math.hypot(...A), A[1] / Math.hypot(...A)];
    const parts = (er, ec) => { const r = mul(cj(er), cj(unitA)); return [mul(mul(A, er), r), mul(mul(B, cj(er)), r), mul(mul(C, ec), r), mul(mul(D, cj(ec)), r)]; };
    const E = range(0, 15).map(i => [Math.cos(TAU * i / 16), Math.sin(TAU * i / 16)]);
    const pairs = [];
    E.forEach(er => E.forEach(ec => pairs.push(parts(er, ec))));
    const ends = pairs.map(z => add(...z)), len = z => Math.hypot(...z);
    const P = ([x, y]) => [ox + x * 100 * sc, oy - y * 100 * sc];
    const out = ends.filter(z => len(z) > 0.12), lo = Math.min(...ends.map(len)), hi = Math.max(...ends.map(len));
    const ex = pairs[ends.indexOf(ends.reduce((b, z) => (len(z) > len(b) ? z : b)))];
    const pA = P(ex[0]), pB = P(add(ex[0], ex[1])), pC = P(add(ex[0], ex[1], ex[2])), pD = P(add(...ex));
    const arcR = 12 * sc, arc = range(-16, 16).map(i => [ox + arcR * Math.cos(i * Math.PI / 180), oy - arcR * Math.sin(i * Math.PI / 180)]);
    const mx = L.phone ? 70 : 580, mTop = L.phone ? 440 : 80, mH = L.phone ? 170 : 200, mY = v => mTop + mH - v / 0.16 * mH;
    return [
      lab(L.phone ? 24 : 40, 30, L.phone ? 'um 4 forte no bin do 7' : 'um 4 forte no bin do 7 (bin 27), 256 pares de partidas', 'k-name', 'start'),
      L.phone ? lab(24, 50, 'bin 27, 256 pares de partidas', 'k-tick', 'start') : '',
      poly(arc, { cls: 'l-bar' }), lab(arc[0][0] + 4, arc[0][1] + 16, 'nota de corte 12%', 'k-num-input', 'start'),
      step(1, 'a corrente do tom de 770 Hz no bin 27: 12,2%', g({ anim: { k: 'in', d: 0 } }, vec(L.slug, ox, oy, ...pA, 'ink'), lab(ox + 6, oy + 22, '770 Hz: 12,2%', 'k-num', 'start'))),
      step(2, 'a corrente espelhada dele, 0,6%, e o tom de coluna de 1.209 Hz, 2,3%, emendados',
        g({ anim: { k: 'in', d: 1 } }, vec(L.slug, ...pA, ...pB, 'soft'), vec(L.slug, ...pB, ...pC, 'col'), vec(L.slug, ...pC, ...pD, 'soft'))),
      step(3, 'cada par de partidas põe o fim num lugar: 256 finais, cheios quando passam da nota de corte',
        g({ anim: { k: 'in', d: 2, len: 1.6 } }, ends.map(z => { const [x, y] = P(z); return len(z) > 0.12 ? circle(x, y, 2.6, { cls: 'l-dot-accent' }) : circle(x, y, 2.4, { cls: 'l-pad' }); }))),
      step(4, `a semelhança vai de 8,9% a 14,6%; ${out.length} de 256 pares de partidas passam da nota de corte de 12%`,
        g({ anim: { k: 'in', d: 3.6 } },
          line(mx, mTop, mx, mTop + mH, { cls: 'k-axis' }),
          [0, 0.04, 0.08, 0.12, 0.16].map(v => lab(mx - 8, mY(v) + 4, pct(v), 'k-tick', 'end')),
          rect(mx + 10, mY(hi), 26, mY(lo) - mY(hi), { cls: 'l-band-faint' }),
          line(mx, mY(0.12), mx + 48, mY(0.12), { cls: 'l-bar' }),
          lab(mx + 44, mY(hi) + 4, `até ${pct(hi, 1)}`, 'k-num', 'start'), lab(mx + 44, mY(lo) + 4, `desde ${pct(lo, 1)}`, 'k-num', 'start'),
          lab(mx + 52, mY(0.12) + 4, '12%', 'k-num-input', 'start'),
          lab(mx - 34, mTop + mH + 26, `${out.length} de 256`, 'k-num-accent', 'start'), lab(mx - 34, mTop + mH + 44, 'descartados aqui', 'k-num-accent', 'start'),
          lab(mx - 34, mTop - 16, 'no bin do 7', 'k-tick', 'start'))),
      keys(L.slug, L.phone ? 24 : 40, L.phone ? 300 : 350, [['arrow', 'de 770 Hz'], ['arrow-mirror', 'espelhadas'], ['arrow-col', 'de 1.209 Hz, 2,3%'], ['out', 'fim acima da nota'], ['padded', 'fim abaixo da nota']], { dx: 170, cols: L.phone ? 1 : 3, dy: 22 }),
    ];
  };

  const barSeesaw = L => {
    const top = 50, H = L.phone ? 300 : 250, Y = v => top + H - v / 0.16 * H;
    const ax = L.phone ? 50 : 90, cA = L.phone ? 70 : 130, cB = L.phone ? 200 : 330, cw = L.phone ? 80 : 110;
    const right = L.phone ? 300 : 470;
    const lowA = 0.089, hiA = 0.146, lowB = 0.077, hiB = 0.102;
    return [
      line(ax, top, ax, top + H, { cls: 'k-axis' }),
      [0, 0.04, 0.08, 0.12, 0.16].map(v => lab(ax - 8, Y(v) + 4, pct(v), 'k-tick', 'end')),
      lab(ax - 30, top - 20, 'semelhança', 'k-tick', 'start'),
      step(1, 'o vazamento de um 4 forte na fileira do 7 vai de 8,9% a 14,6%; os bins próprios das teclas rurais, de 7,7% a 10,2%',
        g({}, rect(cA, Y(hiA), cw, Y(lowA) - Y(hiA), { fill: `url(#${L.slug}-hatch)`, cls: 'k-bar-hatch' }),
          lab(cA + cw / 2, Y(0) + 20, L.phone ? 'vazamento do 4' : 'vazamento do 4 forte', 'k-label'),
          lab(cA + cw / 2, Y(0) + 38, '8,9% a 14,6%', 'k-num')),
        g({}, rect(cB, Y(hiB), cw, Y(lowB) - Y(hiB), { cls: 'l-band-faint' }),
          lab(cB + cw / 2, Y(0) + 20, L.phone ? 'rurais' : 'bins das teclas rurais', 'k-label'),
          lab(cB + cw / 2, Y(0) + 38, '7,7% a 10,2%', 'k-num'))),
      step(2, 'com a nota de corte em 12%, toda tecla rural fica abaixo dela: nunca é ouvida',
        g({ anim: { k: 'in', d: 1 } }, line(ax, Y(0.12), right, Y(0.12), { cls: 'l-bar' }), masked(cB + cw / 2, Y(0.09) + 4, 'nunca ouvida', { cls: 'k-num-accent' }))),
      step(3, 'com a nota de corte em 6%, todo vazamento forte passa dela: descartada',
        g({ anim: { k: 'in', d: 2.6 } }, line(ax, Y(0.06), right, Y(0.06), { cls: 'l-bar' }), masked(cA + cw / 2, Y(0.118) + 4, 'descartada', { cls: 'k-num-accent' }))),
      step(4, 'para ouvir as teclas rurais a nota de corte precisa ficar abaixo de 7,7%; para barrar o vazamento, acima de 14,6%: nenhuma serve',
        g({ anim: { k: 'in', d: 4.2 } },
          path(`M${cA + cw / 2} ${Y(hiA) - 6}L${cA + cw / 2} ${Y(hiA) - 36}`, { cls: 'k-arrow', 'marker-end': `url(#${L.slug}-arrow)` }),
          lab(cA + cw / 2 + 8, Y(hiA) - 24, L.phone ? 'acima' : 'ficar acima', 'k-label', 'start'),
          path(`M${cB + cw / 2} ${Y(lowB) + 6}L${cB + cw / 2} ${Y(lowB) + 36}`, { cls: 'k-arrow', 'marker-end': `url(#${L.slug}-arrow)` }),
          lab(cB + cw / 2 + 8, Y(lowB) + 30, L.phone ? 'abaixo' : 'ficar abaixo', 'k-label', 'start'),
          lab(L.phone ? cB + cw / 2 : cB + cw / 2, Y(0.145), L.phone ? 'nenhuma serve' : 'nenhuma nota de corte serve', 'k-note-accent'))),
      L.phone ? g({}, lab(24, top + H + 70, 'com 12%: rural nunca ouvida', 'k-num-input', 'start'), lab(24, top + H + 92, 'com 6%: forte descartada', 'k-num-input', 'start'))
        : g({}, line(530, Y(0.12), 600, Y(0.12), { cls: 'l-bar' }), lab(530, Y(0.12) + 18, '12%: rural nunca ouvida', 'k-tick', 'start'),
          line(530, Y(0.06), 600, Y(0.06), { cls: 'l-bar' }), lab(530, Y(0.06) + 18, '6%: forte descartada', 'k-tick', 'start')),
    ];
  };

  const chainGap = L => {
    const a = L.phone ? 34 : 44, D = 22.5 * Math.PI / 180, rho = a / (2 * Math.sin(D / 2));
    const [sx, sy] = L.phone ? [150, 330] : [190, 330];
    const ca = (90 - 11.25) * Math.PI / 180, cx = sx + rho * Math.cos(ca), cy = sy - rho * Math.sin(ca);
    const pts = walk(sx, sy, a, 22.5, 8);
    const [ex, ey] = pts[8];
    const kx = L.phone ? 24 : 400;
    return [
      circle(cx, cy, rho, { cls: 'l-circle' }),
      line(cx, cy, cx - rho, cy, { cls: 'l-ref' }), circle(cx, cy, 3, { cls: 'l-dot' }), lab(cx - rho / 2, cy - 8, 'raio 1', 'k-tick'),
      range(0, 7).map(i => vec(L.slug, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 'ink')),
      line(sx, sy, ex, ey, { cls: 'l-total' }),
      circle(sx, sy, 4, { cls: 'l-dot-accent' }), circle(ex, ey, 4, { cls: 'l-dot-accent' }),
      lab(sx, sy + 22, 'começo', 'k-tick'), lab(ex, ey - 12, 'fim', 'k-tick'),
      L.phone ? '' : rich(kx, 110, ['vão: |1 − e', { sup: 'jNΔ' }, '|'], 'k-math', 'start'),
      L.phone ? '' : rich(kx, 160, ['um passo: |1 − e', { sup: 'jΔ' }, '|'], 'k-math', 'start'),
      L.phone ? '' : lab(kx, 200, 'no círculo que a corrente percorre,', 'k-label', 'start'),
      L.phone ? '' : lab(kx, 220, 'desenhado com raio 1', 'k-label', 'start'),
      L.phone ? '' : lab(kx, 260, 'vão ÷ passo = comprimento em passos', 'k-label', 'start'),
      L.phone ? [rich(24, 400, ['vão: |1 − e', { sup: 'jNΔ' }, '|'], 'k-math', 'start'), rich(24, 440, ['um passo: |1 − e', { sup: 'jΔ' }, '|'], 'k-math', 'start'),
        lab(24, 474, 'no círculo da corrente, raio 1', 'k-label', 'start')] : '',
      lab(L.phone ? 180 : 200, L.phone ? 30 : 40, '8 setas, de 22,5° em 22,5°', 'k-name'),
      lab((sx + ex) / 2 + 12, (sy + ey) / 2 + 24, 'vão', 'k-num-accent', 'start'),
    ];
  };

  const chord = L => {
    const [cx, cy, R] = L.phone ? [170, 180, 110] : [220, 180, 120];
    const x = 110 * Math.PI / 180;
    const p1 = [cx + R, cy], p2 = [cx + R * Math.cos(x), cy - R * Math.sin(x)];
    const mid = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
    const arcPts = (r, a0, a1) => range(0, 30).map(i => { const t = a0 + (a1 - a0) * i / 30; return [cx + r * Math.cos(t), cy - r * Math.sin(t)]; });
    return [
      line(cx - R - 14, cy, cx + R + 14, cy, { cls: 'k-axis' }),
      circle(cx, cy, R, { cls: 'k-wheel', fill: 'none' }),
      line(cx, cy, ...p1, { cls: 'l-ref' }), line(cx, cy, ...p2, { cls: 'l-ref' }), line(cx, cy, ...mid, { cls: 'k-line' }),
      poly(arcPts(34, 0, x / 2), { cls: 'k-line' }), lab(cx + 46 * Math.cos(x / 4), cy - 46 * Math.sin(x / 4) + 4, 'x/2', 'k-num', 'start'),
      poly(arcPts(22, x / 2, x), { cls: 'l-ref' }),
      line(...p1, ...p2, { cls: 'l-total' }),
      circle(...p1, 4.5, { cls: 'l-dot' }), circle(...p2, 4.5, { cls: 'l-dot' }),
      lab(p1[0] + 10, p1[1] + 18, '1', 'k-math', 'start'),
      rich(p2[0] - 10, p2[1] - 10, ['e', { sup: 'jx' }], 'k-math', 'end'),
      lab(cx + (R + 12) * Math.cos(x / 2), cy - (R + 12) * Math.sin(x / 2), L.phone ? '2 sen(x/2)' : 'corda: 2 sen(x/2)', 'k-num-accent', 'start'),
      L.phone ? rich(180, 350, ['|1 − e', { sup: 'jx' }, '| = 2 |sen(x/2)|'], 'k-math') : rich(420, 150, ['|1 − e', { sup: 'jx' }, '| = 2 |sen(x/2)|'], 'k-math', 'start'),
      L.phone ? lab(180, 380, 'a corda de 1 até o ponto no ângulo x', 'k-label') : lab(420, 190, 'a corda de 1 até o ponto no ângulo x', 'k-label', 'start'),
      L.phone ? '' : lab(420, 214, 'são duas meias cordas, cada uma sen(x/2)', 'k-label', 'start'),
    ];
  };

  const hannTaper = L => {
    const N = 256, f = 770;
    const Wp = L.phone ? plot({ x: 40, y: 70, w: 300, h: 80, xs: [0, N], ys: [0, 1] }) : plot({ x: 60, y: 70, w: 180, h: 110, xs: [0, N], ys: [0, 1] });
    const P = L.phone ? plot({ x: 40, y: 230, w: 300, h: 100, xs: [0, N], ys: [-1.1, 1.1] }) : plot({ x: 300, y: 70, w: 380, h: 110, xs: [0, N], ys: [-1.1, 1.1] });
    const x = n => Math.cos(TAU * f * n / FS), w = n => hannW(n, N), hm = n => 0.54 - 0.46 * Math.cos(TAU * n / N);
    const blk = range(0, N - 1).map(n => [P.X(n), P.Y(x(n))]);
    const win = range(0, N - 1).map(n => [P.X(n), P.Y(x(n) * w(n))]);
    const d = 27 - f * N / FS, stepDeg = -360 * d / N;
    const wsum = range(0, N - 1).reduce((s0, n) => s0 + w(n), 0);
    const plain1 = walk(0, 0, 1, stepDeg, N, 90), hann1 = walk(0, 0, 1, stepDeg, N, 90, range(0, N - 1).map(n => w(n) * N / wsum));
    const box = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; };
    const bp = box(plain1), bh = box(hann1);
    const span = Math.max(bp[1] - bp[0], bp[3] - bp[2], bh[1] - bh[0], bh[3] - bh[2]);
    const side = L.phone ? 150 : 170, sc = side / span;
    const place = (pts, bb, cx, cy) => pts.map(([px, py]) => [cx + (px - (bb[0] + bb[1]) / 2) * sc, cy + (py - (bb[2] + bb[3]) / 2) * sc]);
    const [c1, c2] = L.phone ? [[180, 560], [180, 800]] : [[200, 400], [520, 400]];
    const pw = place(plain1, bp, ...c1), hw = place(hann1, bh, ...c2);
    const gap = pts => Math.hypot(pts[N][0] - pts[0][0], pts[N][1] - pts[0][1]) / (sc * N);
    const gp = gap(pw), gh = gap(hw);
    const ends = pts => g({}, line(...pts[0], ...pts[N], { cls: 'l-total' }), circle(...pts[0], 8, { cls: 'l-ring-accent' }), circle(...pts[N], 8, { cls: 'l-ring-accent' }));
    const below = (c, t) => lab(c[0], c[1] + side / 2 + 30, t, 'k-num-accent');
    return [
      lab(Wp.x0, 34, 'as janelas', 'k-name', 'start'),
      axes(Wp, { yTicks: [[0, '0'], [1, '1']], xTicks: [[0, 'n = 0'], [256, '256']] }),
      lab(P.x0, L.phone ? 200 : 34, '770 Hz, 256 amostras', 'k-name', 'start'),
      axes(P, { yTicks: [[1, '1'], [-1, `${M}1`]], xTicks: [[0, 'n = 0'], [128, '128'], [256, '256']] }),
      step(1, 'a janela de Hann sobe de 0 e volta para 0; a de Hamming para em 0,08',
        g({ anim: { k: 'in', d: 0 } }, poly(range(0, N).map(n => [Wp.X(n), Wp.Y(w(n))]), { cls: 'l-hann' }),
          poly(range(0, N).map(n => [Wp.X(n), Wp.Y(hm(n))]), { cls: 'l-ref' }), tri(Wp.X(0) + 2, Wp.Y(0.08) - 6, 4), tri(Wp.X(N) - 2, Wp.Y(0.08) - 6, 4))),
      step(2, 'o bloco sem janela e depois vezes a janela de Hann: as pontas encolhem até sumir',
        g({ anim: { k: 'in', d: 1 } }, poly(blk, { cls: 'k-curve-faint' })), g({ anim: { k: 'in', d: 2 } }, poly(win, { cls: 'k-line' }))),
      keys(L.slug, L.phone ? 24 : 60, L.phone ? 374 : 226, [['hann', 'Hann: 0 nas pontas'], ['faint', 'bloco sem janela'], ['hamming', 'Hamming: 0,08 nas pontas'], ['solid', 'bloco com janela']], { dx: 300, cols: L.phone ? 1 : 2, dy: 22 }),
      lab(c1[0], c1[1] - side / 2 - 18, 'sem janela, no bin 27', 'k-name'), lab(c2[0], c2[1] - side / 2 - 18, 'com Hann, no bin 27', 'k-name'),
      step(3, `a corrente sem janela dá 2,36 voltas num círculo e para a ${pct(gp, 1)} do começo`,
        g({ anim: { k: 'in', d: 3, len: 1.2 } }, poly(pw, { cls: 'k-line' }), ends(pw), below(c1, `vão ${pct(gp, 1)}: pontas inteiras`))),
      step(4, `a corrente com Hann: setas curtas nas duas pontas, então termina a ${pct(gh, 1)} do começo`,
        g({ anim: { k: 'in', d: 4.4, len: 1.2 } }, poly(hw, { cls: 'l-hann' }), ends(hw), below(c2, `vão ${pct(gh, 1)}: pontas curtas`))),
      lab(L.phone ? 180 : 360, L.H - (L.phone ? 40 : 38), L.phone ? '100% tem o mesmo tamanho nas duas' : 'mesma escala: as setas do meio de Hann são mais longas, e assim os 100% têm o mesmo tamanho', 'k-tick'),
      lab(L.phone ? 180 : 360, L.H - 12, '1º lóbulo lateral: 22% sem janela, 2,7% Hann', 'k-note'),
    ];
  };

  const effLength = L => {
    const N = 128;
    const A = L.phone ? plot({ x: 40, y: 60, w: 300, h: 140, xs: [0, N], ys: [0, 1] }) : plot({ x: 60, y: 60, w: 290, h: 180, xs: [0, N], ys: [0, 1] });
    const B = L.phone ? plot({ x: 40, y: 330, w: 300, h: 140, xs: [-3, 3], ys: [0, 1] }) : plot({ x: 420, y: 60, w: 270, h: 180, xs: [-3, 3], ys: [0, 1] });
    const w = n => hannW(n, N);
    const brace = (P, d, yv, s) => g({}, line(P.X(0), P.Y(yv), P.X(d), P.Y(yv), { cls: 'k-line', 'marker-end': `url(#${L.slug}-hi)` }), lab(P.X(d) + (d > 0 ? 6 : -6), P.Y(yv) + 4, s, 'k-num', d > 0 ? 'start' : 'end'));
    return [
      lab(A.x0, 30, 'janela de Hann, 128 amostras', 'k-name', 'start'),
      rect(A.X(32), A.y0, A.X(96) - A.X(32), A.h, { cls: 'l-shade' }),
      axes(A, { yTicks: [[0, '0'], [0.5, '0,5'], [1, '1']], xTicks: [[0, 'n = 0'], [32, '32'], [96, '96'], [128, '128']] }),
      line(A.x0, A.Y(0.5), A.x1, A.Y(0.5), { cls: 'l-ref' }),
      poly(range(0, N).map(n => [A.X(n), A.Y(w(n))]), { cls: 'l-hann' }),
      masked(A.X(64), A.Y(0.3), 'acima de um meio', { cls: 'k-num' }),
      lab(A.X(64), A.y1 + 40, 'metade do bloco leva a maior parte do peso', 'k-note'),
      lab(B.x0, L.phone ? 300 : 30, 'lóbulos principais', 'k-name', 'start'),
      axes(B, { yTicks: [[0, '0%'], [1, '100%']], xTicks: [[-2, `${M}2`], [-1, `${M}1`], [0, '0'], [1, '1'], [2, '2']] }),
      lab(B.x1, B.y1 + 36, 'bins a partir do tom', 'k-tick', 'end'),
      poly(fnPts(B, d => Math.abs(sinc(d)), -3, 3), { cls: 'l-plain' }),
      poly(fnPts(B, hannAt, -3, 3), { cls: 'l-hann' }),
      [-1, 1].map(d => dot(B.X(d), B.Y(0), 4.5)), [-2, 2].map(d => sq(B.X(d), B.Y(0), 8)),
      keys(L.slug, L.phone ? 40 : 420, B.y1 + 64, [['plain', 'sem janela: 1º zero a 1 bin'], ['hann', 'Hann: 1º zero a 2 bins']], { cols: 1, dy: 22 }),
    ];
  };

  const threeCurves = L => {
    const T = L.phone ? plot({ x: 46, y: 70, w: 296, h: 170, xs: [-4, 4], ys: [-0.15, 0.55] }) : plot({ x: 70, y: 60, w: 600, h: 170, xs: [-4, 4], ys: [-0.15, 0.55] });
    const B = L.phone ? plot({ x: 46, y: 380, w: 296, h: 150, xs: [-4, 4], ys: [0, 1] }) : plot({ x: 70, y: 310, w: 600, h: 130, xs: [-4, 4], ys: [0, 1] });
    const xt = range(-4, 4).map(d => [d, d === 0 ? '0' : `${d < 0 ? M : ''}${Math.abs(d)}`]);
    const c = d => 0.5 * sinc(d), l = d => 0.25 * sinc(d + 1), r = d => 0.25 * sinc(d - 1);
    return [
      lab(T.x0 - 30, L.phone ? 24 : 30, L.phone ? 'três correntes, como setas' : 'três correntes sem janela, medidas ao longo da do próprio tom', 'k-name', 'start'),
      L.phone ? lab(T.x0 - 30, 44, '(ao longo da corrente do tom)', 'k-tick', 'start') : '',
      axes(T, { yTicks: [[0, '0'], [0.25, '¼'], [0.5, '½']], xTicks: xt }),
      poly(fnPts(T, l, -4, 4), { cls: 'l-ref' }), poly(fnPts(T, r, -4, 4), { cls: 'l-ref' }),
      tri(T.X(-1), T.Y(0.25) - 10, 5), tri(T.X(1), T.Y(0.25) - 10, 5),
      poly(fnPts(T, c, -4, 4), { cls: 'l-plain' }),
      lab(T.X(0.45), T.Y(0.5) + 4, '½ no tom', 'k-num', 'start'),
      lab(T.X(-1) - 10, T.Y(0.25) - 6, L.phone ? '−¼, à esq.' : '−¼ da corrente à esquerda', 'k-tick', 'end'),
      lab(T.X(1) + 12, T.Y(0.25) - 6, L.phone ? '−¼, à dir.' : '−¼ da corrente à direita', 'k-tick', 'start'),
      lab(T.x1, T.y1 + 36, L.phone ? 'a um bin, ela aponta para trás: −¼ soma' : 'bins a partir do tom; a um bin, a corrente aponta para trás, e −¼ dela soma', 'k-tick', 'end'),
      lab(B.x0 - 30, B.y0 - 24, 'a soma, reescalada: a curva de Hann', 'k-name', 'start'),
      axes(B, { yTicks: [[0, '0%'], [1, '100%']], xTicks: xt }),
      poly(fnPts(B, hannAt, -4, 4), { cls: 'l-hann' }),
      [-4, -3, -2, 2, 3, 4].map(d => circle(B.X(d), B.Y(0), 4.5, { cls: 'l-ring-accent' })),
      L.phone ? [lab(B.x1, B.Y(0.36), 'zeros de', 'k-num-accent', 'end'), lab(B.x1, B.Y(0.36) + 16, '2 em diante', 'k-num-accent', 'end')] : lab(B.X(2) + 10, B.Y(0) - 12, '1º zero: a 2 bins', 'k-num-accent', 'start'),
      lab(B.X(1) + 8, B.Y(0.5), '50%', 'k-num', 'start'), lab(B.x1, B.y1 + 36, 'bins a partir do tom', 'k-tick', 'end'),
    ];
  };

  const windowTrade = L => {
    const A = L.phone ? plot({ x: 46, y: 60, w: 296, h: 190, xs: [500, 900], ys: [0, 1.2] }) : plot({ x: 70, y: 50, w: 330, h: 230, xs: [500, 900], ys: [0, 1.2] });
    const B = L.phone ? plot({ x: 46, y: 370, w: 296, h: 170, xs: [550, 850], ys: [0, 1.2] }) : plot({ x: 470, y: 50, w: 210, h: 230, xs: [550, 850], ys: [0, 1.2] });
    const Sp = spectrum([[697]], 128), Sh = spectrum([[697]], 128, 'hann'), S2 = spectrum([[697]], 256, 'hann');
    const marker = (P, s) => g({}, line(P.X(770), P.Y(1.02), P.X(770), P.y1, { cls: 'l-ref' }), lab(P.X(770) + 6, P.Y(0.85), s, 'k-tick', 'start'));
    const edge = (P, half) => g({}, line(P.X(697), P.Y(1.1), P.X(697 + half), P.Y(1.1), { cls: 'k-line', 'marker-end': `url(#${L.slug}-hi)` }), line(P.X(697), P.Y(1.04), P.X(697), P.Y(1.16), { cls: 'k-line' }),
      lab(P.X(697) - 6, P.Y(1.1) + 4, `lóbulo ${hzf(half)} Hz`, 'k-num', 'end'));
    return [
      lab(A.x0 - 40, 30, '128 amostras, em volta de 697 Hz', 'k-name', 'start'),
      axes(A, { yTicks: [[0, '0%'], [0.5, '50%'], [1, '100%']], xTicks: [[500, '500 Hz'], [697, '697'], [900, '900']] }),
      poly(fnPts(A, Sp, 500, 900, 300), { cls: 'l-plain' }), poly(fnPts(A, Sh, 500, 900, 300), { cls: 'l-hann' }),
      marker(A, '770 Hz'),
      edge(A, 125),
      dot(A.X(750), A.Y(Sh(750)), 5.5, 'l-dot-accent'), lab(A.X(750) + (L.phone ? 10 : 26), A.Y(Sh(750)) + 18, 'bin 750 Hz: 61%', 'k-num-accent', 'start'),
      lab(B.x0 - 40, L.phone ? 330 : 30, 'Hann, 256 amostras', 'k-name', 'start'),
      axes(B, { yTicks: [[0, '0%'], [1, '100%']], xTicks: [[550, '550 Hz'], [697, '697'], [850, '850']] }),
      poly(fnPts(B, S2, 550, 850, 300), { cls: 'l-hann' }),
      marker(B, '770 Hz'),
      edge(B, 62.5),
      lab(B.X(770) + 6, B.Y(0.6), 'fora', 'k-num', 'start'),
      keys(L.slug, L.phone ? 24 : 70, L.phone ? B.y1 + 50 : A.y1 + 60, [['plain', 'sem janela'], ['hann', 'Hann'], ['ref', 'fileira vizinha']], { dx: L.phone ? 140 : 160, cols: L.phone ? 2 : 3 }),
    ];
  };

  const landing = N => {
    let best = null;
    for (const set of [ROWS, COLS]) for (const t of set) for (const o of set) {
      if (t === o) continue;
      const kb = Math.round(o * N / FS), d = Math.abs(t * N / FS - kb);
      if (!best || d < best.d) best = { d, tone: t, owner: o, binHz: kb * FS / N };
    }
    return best;
  };
  const decodesAll = N => {
    const w = range(0, N - 1).map(n => hannW(n, N)), sw = w.reduce((x, y) => x + y, 0);
    const tones = [...ROWS, ...COLS], bins = keyBins(N);
    const C = tones.map(f => bins.map(b => {
      let ar = 0, ai = 0, cr = 0, ci = 0;
      for (let n = 0; n < N; n++) {
        const t1 = (TAU * f / FS - TAU * b / N) * n, t2 = (-TAU * f / FS - TAU * b / N) * n;
        ar += w[n] * Math.cos(t1); ai += w[n] * Math.sin(t1); cr += w[n] * Math.cos(t2); ci += w[n] * Math.sin(t2);
      }
      return [ar / sw, ai / sw, cr / sw, ci / sw];
    }));
    const starts = range(0, 15).map(i => TAU * i / 16);
    let leak = 0, own = 9;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) for (const pr of starts) for (const pc of starts) {
      const m = bins.map((_, bi) => {
        let re = 0, im = 0;
        [[r, pr], [4 + c, pc]].forEach(([ti, ph]) => {
          const [ar, ai, cr, ci] = C[ti][bi], cs = Math.cos(ph), sn = Math.sin(ph);
          re += ar * cs - ai * sn + cr * cs + ci * sn; im += ar * sn + ai * cs - cr * sn + ci * cs;
        });
        return Math.hypot(re, im);
      });
      m.forEach((v, i) => { if (i === r || i === 4 + c) own = Math.min(own, v); else leak = Math.max(leak, v); });
    }
    return leak < 0.1 * own;
  };

  const lobeLength = L => {
    const P = L.phone ? plot({ x: 50, y: 70, w: 290, h: 230, xs: [170, 342], ys: [1.2, 2.9] }) : plot({ x: 80, y: 60, w: 590, h: 230, xs: [170, 342], ys: [1.2, 2.9] });
    const Ns = range(22, 42).map(i => i * 8);
    const pts = Ns.map(N => ({ N, ...landing(N), ok: decodesAll(N) }));
    const at = N => pts.find(q => q.N === N);
    const p224 = at(224), p256 = at(256);
    return [
      axes(P, { yTicks: [[1.5, '1,5'], [2, '2'], [2.5, '2,5']], xTicks: (L.phone ? [176, 224, 256, 320] : [176, 200, 224, 256, 288, 320]).map(n => [n, String(n)]) }),
      lab(P.x1, P.y1 + 36, L.phone ? 'comprimento N, em amostras' : 'comprimento N do bloco, em amostras (passos de 8, como no laboratório)', 'k-tick', 'end'),
      lab(P.x0 - 30, P.y0 - 34, L.phone ? 'tom vizinho mais próximo,' : 'tom vizinho mais próximo, em bins a partir do bin que você lê', 'k-tick', 'start'),
      L.phone ? lab(P.x0 - 30, P.y0 - 18, 'em bins a partir do bin lido', 'k-tick', 'start') : '',
      line(P.x0, P.Y(2), P.x1, P.Y(2), { cls: 'l-ref' }),
      lab(P.x0 + 4, P.Y(2) - 6, L.phone ? 'borda do lóbulo' : 'borda do lóbulo: 2 bins', 'k-tick', 'start'),
      line(P.X(320), P.y0, P.X(320), P.y1, { cls: 'k-axis' }), lab(P.X(320) + 6, P.y0 + 12, L.phone ? '40 ms' : '40 ms', 'k-tick', 'start'),
      pts.map(q => (q.ok ? dot(P.X(q.N), P.Y(q.d), L.phone ? 4 : 5) : cross(P.X(q.N), P.Y(q.d), {}))),
      L.phone ? lab(P.X(224) + 10, P.Y(p224.d) + 4, '224', 'k-num-accent', 'start')
        : [lab(P.X(224) + 12, P.Y(p224.d) + 4, `224: ${hz(p224.tone)} Hz cai a ${com(p224.d.toFixed(2))} bin`, 'k-num-accent', 'start'), lab(P.X(224) + 12, P.Y(p224.d) + 20, `do bin da fileira de ${hz(p224.owner)} Hz`, 'k-num-accent', 'start')],
      lab(P.X(256), P.Y(p256.d) - 12, `256: ${com(p256.d.toFixed(2))}`, 'k-num'),
      keys(L.slug, L.phone ? 24 : 80, P.y1 + (L.phone ? 66 : 62), [['coarse', 'reconhece os 32 toques'], ['fail', 'algum toque falha']], { dx: 260, cols: L.phone ? 1 : 2 }),
    ];
  };

  const zeroPad = L => {
    const P = L.phone ? plot({ x: 46, y: 50, w: 286, h: 200, xs: [600, 1000], ys: [0, 1.05] }) : plot({ x: 80, y: 50, w: 590, h: 220, xs: [600, 1000], ys: [0, 1.05] });
    const S = spectrum([[770]], 256);
    const coarse = range(20, 31).map(b => b * 31.25), fine = range(154, 256).filter(b => b % 8).map(b => b * 8000 / 2048);
    return [
      axes(P, { yTicks: [[0, '0%'], [0.5, '50%'], [1, '100%']], xTicks: (L.phone ? [600, 800, 1000] : [600, 700, 800, 900, 1000]).map(f => [f, f === 600 ? '600 Hz' : hz(f)]), yTitle: 'semelhança' }),
      poly(fnPts(P, S, 600, 1000, 500), { cls: 'l-plain' }),
      step(1, 'os 256 bins, a 31,25 Hz um do outro, em cima da curva', g({ anim: { k: 'in', d: 0 } }, coarse.map(f => dot(P.X(f), P.Y(S(f)), 4.5)))),
      step(2, 'com zeros até 2.048: bins a 3,9 Hz um do outro caem na mesma curva', g({ anim: { k: 'in', d: 1, len: 1.6 } }, fine.map(f => circle(P.X(f), P.Y(S(f)), 2.4, { cls: 'l-pad' })))),
      step(3, 'um bin em 769,5 Hz agora marca 100%; em 843,75 Hz o vazamento é o mesmo',
        g({ anim: { k: 'in', d: 3 } }, lab(P.X(769.53) + (L.phone ? 30 : 0), P.Y(1) - 10, '769,5 Hz: 100%', 'k-num'),
          circle(P.X(843.75), P.Y(S(843.75)), 8, { cls: 'l-ring-accent' }), L.phone ? [lab(P.X(843.75) + 10, P.Y(S(843.75)) - 46, '843,75 Hz: ainda', 'k-num-accent', 'start'), lab(P.X(843.75) + 10, P.Y(S(843.75)) - 30, '11,6% a 12,8%,', 'k-num-accent', 'start'), lab(P.X(843.75) + 10, P.Y(S(843.75)) - 14, 'pela partida', 'k-num-accent', 'start')]
            : [lab(P.X(843.75) + 12, P.Y(S(843.75)) - 30, '843,75 Hz: ainda 11,6% a 12,8%', 'k-num-accent', 'start'), lab(P.X(843.75) + 12, P.Y(S(843.75)) - 14, 'conforme a partida', 'k-num-accent', 'start')])),
      lab(P.x1, P.y0 + (L.phone ? 70 : 30), 'mesma curva,', 'k-note', 'end'), lab(P.x1, P.y0 + (L.phone ? 92 : 52), 'mais pontos', 'k-note', 'end'),
      keys(L.slug, L.phone ? 24 : 80, P.y1 + 50, [['coarse', '256 bins'], ['padded', '2.048 bins, com zeros']], { dx: 200, cols: L.phone ? 1 : 2 }),
    ];
  };

  const myth = L => {
    const S = spectrum([[697]], 128, 'hann'), v770 = S(770);
    const panel = (P, title, fs) => g({},
      lab(P.x0 - 40, P.y0 - 24, title, 'k-name', 'start'),
      axes(P, { yTicks: [[0, '0%'], [0.5, '50%'], [1, '100%']], xTicks: [[550, '550 Hz'], [697, '697'], [850, '850']] }),
      poly(fnPts(P, S, 550, 850, 300), { cls: 'l-hann' }),
      fs.map(f => sq(P.X(f), P.Y(S(f)), fs.length > 20 ? 4 : 8)),
      line(P.X(770), P.y0, P.X(770), P.y1, { cls: 'l-ref' }),
      circle(P.X(770), P.Y(v770), 6, { cls: 'l-ring-accent' }), lab(P.X(770) + 10, P.Y(v770) - 6, `770 Hz: ${pct(v770)}`, 'k-num-accent', 'start'));
    const A = L.phone ? plot({ x: 46, y: 70, w: 296, h: 160, xs: [550, 850], ys: [0, 1] }) : plot({ x: 70, y: 70, w: 270, h: 200, xs: [550, 850], ys: [0, 1] });
    const B = L.phone ? plot({ x: 46, y: 340, w: 296, h: 160, xs: [550, 850], ys: [0, 1] }) : plot({ x: 420, y: 70, w: 270, h: 200, xs: [550, 850], ys: [0, 1] });
    return [
      panel(A, '128 amostras, Hann', range(9, 13).map(b => b * 62.5)),
      panel(B, 'até 2.048: bins a cada 3,9 Hz', range(141, 217).map(b => b * 8000 / 2048)),
      lab(L.phone ? 180 : 360, L.H - 16, L.phone ? 'mesma curva, morro da mesma largura' : 'mesma curva nas duas: o morro tem a mesma largura', 'k-note'),
    ];
  };

  const fourWalks = L => {
    const a = L.phone ? 62 : 90, x = [1, Math.SQRT1_2, 0, -Math.SQRT1_2];
    const rows = [['bin 0, 0 Hz', [0, 0, 0, 0], '50%'], ['bin 1, 2.000 Hz', [0, 270, 180, 90], '87%'], ['bin 2, 4.000 Hz', [0, 180, 0, 180], '50%']];
    const at = L.phone ? [[110, 60], [110, 170], [110, 340]] : [[60, 120], [285, 90], [480, 120]];
    return rows.map(([name, turns, total], i) => {
      const [ox, oy] = at[i];
      let px = ox, py = oy;
      const parts = x.map((v, n) => {
        if (!v) return '';
        const d = turns[n] * Math.PI / 180, nx = px + a * v * Math.cos(d), ny = py - a * v * Math.sin(d);
        const lift = i === 1 ? 0 : n === 3 ? 14 : n === 1 && i === 2 ? 7 : 0;
        const arrow = vec(L.slug, px, py + lift, nx, ny + lift, 'ink');
        px = nx; py = ny;
        return arrow;
      });
      const ey = py + (i === 1 ? 0 : 14);
      return g({},
        lab(ox - (L.phone ? 90 : 20), oy - 30, name, 'k-name', 'start'),
        parts,
        circle(ox, oy, 4, { cls: 'l-dot-accent' }), circle(px, ey, 4, { cls: 'l-dot-accent' }),
        i === 1 ? line(ox, oy, px, py, { cls: 'l-total' }) : '',
        lab(ox - (L.phone ? 90 : 20), oy + (i === 1 ? a * 1.41 + 30 : 46), `termina a ${total} do começo`, 'k-num-accent', 'start'));
    });
  };

  const blocksPic = (L, step64) => {
    const x0 = L.phone ? 20 : 60, w = L.phone ? 320 : 600, X = n => x0 + w * n / 768;
    const pressA = 160, pressB = pressA + 320;
    const block = (s, y, inside) => g({}, rect(X(s) + 1, y, X(s + 256) - X(s) - 2, 20, { cls: inside ? 'l-tint' : 'l-in-bar' }), rect(X(s) + 1, y, X(s + 256) - X(s) - 2, 20, { cls: 'l-in-bar', style: 'fill:none' }), lab((X(s) + X(s + 256)) / 2, y + 15, inside ? 'inteiro dentro' : s < 480 && s + 256 > 160 ? 'um pedaço' : 'nada', 'k-tick'));
    const starts = step64 ? [0, 64, 128, 192, 256, 320, 384] : [0, 256, 512];
    return [
      lab(x0, 24, step64 ? 'um bloco novo a cada 64 amostras' : 'um bloco novo a cada 256 amostras', 'k-name', 'start'),
      rect(X(pressA), 40, X(pressB) - X(pressA), 22, { cls: 'l-shade' }), line(X(pressA), 62, X(pressB), 62, { cls: 'k-line' }),
      lab((X(pressA) + X(pressB)) / 2, 56, 'um toque, 320 amostras', 'k-label'),
      line(X(pressA), 62, X(pressA), 74 + starts.length * 26, { cls: 'l-ref' }), line(X(pressB), 62, X(pressB), 74 + starts.length * 26, { cls: 'l-ref' }),
      starts.map((s, i) => block(s, 74 + i * 26, s >= pressA && s + 256 <= pressB)),
    ];
  };

  return [
    fig('blocks-apart', [170, 170], 'Blocos um depois do outro',
      'Um toque de 320 amostras que começa 160 amostras depois do início de um bloco, com blocos de 256 amostras começando a cada 256: nenhum bloco fica inteiro dentro do toque.',
      'Aqui o toque se divide entre dois blocos, e nenhum dos dois pega tudo.', L => blocksPic(L, false)),
    fig('blocks-overlap', [280, 280], 'Blocos que se sobrepõem',
      'O mesmo toque com um bloco novo a cada 64 amostras: um bloco, que começa na amostra 192, fica inteiro dentro dele.',
      'Com um bloco novo a cada 64 amostras, sempre um deles fica inteiro dentro do toque, não importa onde o toque comece.', L => blocksPic(L, true)),
    fig('four-walks', [280, 420], 'Três caminhadas com quatro amostras',
      'As amostras de 1.000 Hz (1; 0,71; 0 e −0,71), percorridas contra três rodas de teste: as caminhadas terminam a 50%, 87% e 50% de uma semelhança completa do começo.',
      'As mesmas quatro amostras, três rodas. Uma semelhança completa são 2 passos. Setas que voltam por cima do próprio caminho aparecem um pouco mais abaixo.', fourWalks),
    fig('spectrum-screen', [340, 330], 'A tela de espectro dos engenheiros',
      'Todos os bins de um bloco de 256 amostras de uma tecla 5 fraca, de 0 a 4.000 Hz: dois picos pequenos perto de 770 e 1.336 Hz, com cerca de 8% e 9%, os dois abaixo da nota de corte de 12%.',
      'Um 5 fraco na linha rural. A tela desenha todos os bins, então o seu olho acha os dois picos. O detector só lê os oito bins do teclado, e os dois ficam abaixo da nota de corte de 12%.', screen),
    fig('leakage', [380, 600], 'Um tom, cinco bins',
      'Semelhanças de um bloco de 8 amostras nos cinco bins: um tom de 1.000 Hz dá 100% num bin e 0% nos outros; um tom de 1.500 Hz dá 25, 60, 70, 30 e 25%.',
      'Em cima de um bin, o tom enche um bin só. No meio entre dois bins, ele se espalha por todos. As barras listradas são vazamento: semelhanças além dos dois bins mais próximos do tom.', leakage, [
      'Um tom de 1.000 Hz cai em cima de um bin: uma barra em 100% e nada em nenhum outro lugar.',
      'Agora o tom anda meio caminho até o próximo bin, para 1.500 Hz.',
      'A única barra alta dá lugar a cinco mais baixas.',
      'As barras listradas são vazamento: bins além dos dois mais próximos do tom.']),
    fig('mid-turn', [430, 640], 'Volta inteira, meia volta',
      'As 8 amostras de 1.000 Hz e de 1.500 Hz, com o ponto de cada tom numa roda: o de 1.000 Hz termina no começo depois de uma volta; o de 1.500 Hz para do outro lado depois de uma volta e meia.',
      'O ponto de 1.000 Hz termina o bloco onde começou. O de 1.500 Hz fica a meia volta dali: a amostra seguinte (o círculo vazio) vale −1,00, e o bloco começou em 1,00.', midTurn, [
      '1.000 Hz: as oito amostras do bloco, e onde cairia a nona.',
      'O ponto dele gira 45° por amostra.',
      'Depois de oito amostras, ele está de novo onde começou.',
      '1.500 Hz: as oito amostras dele.',
      'O ponto dele gira 67,5° por amostra, uma volta e meia no total.',
      'Ele para do outro lado: a nona amostra vale −1,00, e não o 1,00 do começo.']),
    fig('two-arrows', [360, 560], 'Duas setas fazem um tom',
      'Um tom de 1.500 Hz como duas setas de meio tamanho, uma girando no sentido anti-horário e a espelhada no horário; as partes horizontais somadas dão as amostras 1,00; 0,38 e −0,71.',
      'Cada seta tem meio tamanho. A seta espelhada é sempre o reflexo da seta direta no eixo horizontal, então as partes verticais se cancelam e as horizontais somadas dão a amostra.', twoArrows, [
      'Amostra 0: as duas meias setas apontam para a direita, e juntas dão 1.',
      'Amostra 1: uma virou para cima e a espelhada para baixo, pelos mesmos 67,5°.',
      'Amostra 2: emendadas uma na ponta da outra, as duas terminam no eixo horizontal, em −0,71.']),
    fig('leftover', [350, 630], 'A seta que sobra',
      'As 8 setas que sobram, uma na ponta da outra: para 1.500 Hz contra o bin de 1.000 Hz elas se abrem por meia volta e param em 64% de uma semelhança completa; para 2.000 Hz contra o mesmo bin elas fecham o contorno.',
      'À esquerda, a seta que sobra gira 22,5° por amostra, meia volta no total, e a corrente chega a 64% de uma semelhança completa. À direita, gira 45° por amostra, uma volta inteira, e a corrente fecha.', leftover, [
      'As duas primeiras setas de cada corrente.',
      'Mais duas. A corrente da esquerda faz uma curva suave, e a da direita vira duas vezes mais rápido.',
      'Já são seis setas, e a corrente da direita está voltando para casa.',
      'As oito setas de cada corrente.',
      'A corrente da esquerda para em 64% de uma semelhança completa. A da direita fecha, 0%.']),
    fig('two-chains', [360, 640], 'Duas correntes por bin',
      'No bin de 1.000 Hz, a corrente, de 64%, e a corrente espelhada, de 15%, se emendam; conforme a partida, o total vai de 49% a 79%, e nesta partida dá 60%. O bin de 2.000 Hz dá 70% e o de 3.000 Hz, 30%.',
      'A corrente espelhada pode apontar para qualquer ponto do círculo pequeno, conforme onde o tom começa. Na nossa partida, ela aponta a 112,5° e puxa a semelhança para baixo, até 60%.', twoChains, [
      'A corrente espelhada, curta, fica pendurada na ponta da outra, e a partida decide para onde ela aponta.',
      'Nesta partida, as duas emendadas chegam a 60%.',
      'No bin de 2.000 Hz, a corrente espelhada ajuda um pouco: 70%.',
      'No bin de 3.000 Hz, a corrente é de só 22,5%, e as duas juntas dão 30%.']),
    fig('main-lobe', [330, 320], 'O lóbulo principal',
      'A semelhança de um bloco sem janela conforme a distância até o tom, de −3 a +3 bins: um morro que chega a 0 a um bin de cada lado, 31,25 Hz num bloco de 256 amostras.',
      'O morro que você conheceu na lição 10, com o nome mais usado. O lóbulo principal cai a zero a um bin de cada lado, onde a seta que sobra dá uma volta inteira.', mainLobe),
    fig('side-lobes', [370, 400], 'Os lóbulos laterais',
      'A semelhança de um tom de 770 Hz de −11 a +11 bins: lóbulos laterais sombreados, o primeiro com 22%, encolhendo como 1 ÷ (π × distância em bins) até 3% a 10,5 bins, com o bin 27 em 13% e o bin 22 em 10%.',
      'Além do lóbulo principal, a curva sobe em lóbulos laterais que encolhem devagar. O bin do 7 e o bin do 1 ficam em lóbulos laterais do tom de 770 Hz.', sideLobes),
    fig('keypad-leak', [380, 400], 'Um 770 Hz forte nos bins das fileiras',
      'A curva de semelhança de um tom forte de 770 Hz, de 600 a 1.000 Hz: os bins das fileiras marcam 10%, 81%, 13% e 6%, e os 13% passam da nota de corte de 12%.',
      'O bin do 7 (843,75 Hz) fica no segundo lóbulo lateral da curva de 770 Hz e pega 13%, acima da nota de corte de 12%.', keypadLeak),
    fig('phase-wobble', [400, 700], 'Por que só às vezes',
      'O bin do 7 como correntes emendadas para um 4 forte: a corrente de 770 Hz, de 12,2%, mais a espelhada dela e as correntes do tom de coluna de 1.209 Hz; em 256 pares de partidas o total vai de 8,9% a 14,6%, e 144 passam da nota de corte de 12%.',
      'A corrente de 770 Hz não muda. As correntes menores mudam com as partidas, então o fim cai em algum ponto de uma pequena nuvem. Os pontos cheios caem acima da nota de corte: esta fileira descarta esses toques, e a fileira do 1, outros 60.', phaseWobble, [
      'A corrente que vai de 770 Hz para o bin 27.',
      'Três correntes pequenas entram na ponta dela.',
      'Cada um dos 256 pares de partidas termina num lugar. Os pontos cheios passaram da nota de corte.',
      'A semelhança vai de 8,9% a 14,6%, e este bin sozinho descarta 144 dos 256 toques.']),
    fig('bar-seesaw', [360, 500], 'Nenhuma nota de corte serve',
      'Numa escala só, de 0 a 16%: o vazamento de um 4 forte vai de 8,9% a 14,6% e os bins próprios das teclas rurais, de 7,7% a 10,2%; uma nota de corte em 12% perde as teclas rurais, e uma em 6% descarta as fortes.',
      'As duas faixas se cruzam. Para ouvir as teclas rurais, a nota de corte precisa ficar abaixo de 7,7%; para barrar o vazamento, acima de 14,6%.', barSeesaw, [
      'As duas faixas: o vazamento de um 4 forte e os bins próprios das teclas rurais.',
      'Uma nota de corte em 12% fica acima de toda tecla rural, que nunca é ouvida.',
      'Uma nota de corte em 6% fica abaixo de todo vazamento forte, e o toque é descartado.',
      'As teclas rurais precisam da nota de corte abaixo de 7,7%, mas o 4 forte precisa dela em 14,6% ou mais, então nenhuma serve.']),
    fig('chain-gap', [340, 500], 'O vão é o numerador da fração',
      'A corrente de 8 setas de 1.500 Hz no bin de 1.000 Hz percorre um círculo; tomando o raio desse círculo como 1, o vão do começo ao fim é |1 − e^{jNΔ}| e um passo é |1 − e^{jΔ}|.',
      'As setas de uma corrente giram todas pelo mesmo ângulo, então percorrem um círculo só. Medindo com o raio desse círculo valendo 1, o vão é o numerador da fração e um passo é o denominador.', chainGap),
    fig('chord', [320, 400], 'A corda',
      'O círculo unitário com os pontos 1 e e^{jx}: a corda entre eles mede 2 sen(x/2), duas meias cordas separadas pelo segmento que sai do centro no ângulo x/2.',
      'O segmento do centro até o meio da corda divide o ângulo x ao meio e a corda em duas metades, cada uma medindo sen(x/2).', chord),
    fig('hann-taper', [580, 960], 'Suavize as pontas',
      'Um bloco de 256 amostras de 770 Hz e o mesmo bloco vezes a janela de Hann, depois as correntes no bin 27: a corrente sem janela para a 12,2% de uma semelhança completa do começo, e a corrente com Hann, a 2,7%.',
      'A janela encolhe as setas perto das duas pontas do bloco. As setas inteiras nas pontas da corrente sem janela deixam um vão largo, e as curtas da corrente com Hann deixam o contorno quase fechado.', hannTaper, [
      'A janela de Hann sobe de 0 até 1 e desce de novo.',
      'Multiplicada pelo bloco, ela encolhe as duas pontas até sumirem.',
      'A corrente sem janela para a 12,2% de uma semelhança completa do começo.',
      'A corrente com Hann entra e sai de mansinho, e termina a só 2,7%.']),
    fig('effective-length', [360, 580], 'Metade do bloco faz o serviço',
      'A janela de Hann em 128 amostras só passa de um meio da amostra 32 até a 96; o lóbulo principal dela alcança 2 bins, contra 1 do bloco sem janela.',
      'Um bloco com janela de Hann age mais ou menos como um bloco com a metade do comprimento, e o lóbulo principal dele é duas vezes mais largo.', effLength),
    fig('hann-three-curves', [490, 600], 'Três correntes sem janela fazem a curva de Hann',
      'Metade da corrente sem janela no tom e um quarto das correntes um bin para cada lado, somadas como setas: a soma, reescalada, é a curva de Hann, zero em todo bin inteiro a partir de 2 bins.',
      'Somadas como setas e depois reescaladas para um tom no próprio bin marcar 100%. Cada curva sem janela é zero em todo bin inteiro menos no centro dela, então a soma é zero em todo bin inteiro, menos em −1, 0 e +1.', threeCurves),
    fig('window-trade', [370, 620], 'A troca que a janela faz',
      'Em volta de 697 Hz com 128 amostras, o lóbulo principal de Hann alcança 125 Hz e o bin de 750 Hz marca 61%; com 256 amostras ele alcança 62,5 Hz, e 770 Hz fica de fora.',
      'Com 128 amostras, o lóbulo principal de Hann engole o tom da fileira vizinha. Com 256, ele para antes de chegar lá.', windowTrade),
    fig('lobe-vs-length', [380, 420], 'Onde os bins caem',
      'Para cada comprimento de bloco de Hann de 176 a 336 amostras, em passos de 8, a menor distância entre um tom do teclado e o bin lido para a fileira ou coluna vizinha, em bins, marcada conforme os 32 toques dos clientes de volume alto e rural sejam reconhecidos ou não.',
      'Cada marca é um comprimento de bloco. A posição vertical dela mostra a distância entre um tom vizinho e o bin que você lê. Com teclas fortes dez vezes maiores que as fracas, menos de cerca de 1,75 bin é perto demais. Uma linha com volume mais alto faz vazamentos maiores e precisa de mais espaço. Todo bloco com menos de 176 também falha.', lobeLength),
    fig('zero-padding', [380, 400], 'Completar com zeros',
      'A curva do bloco de 256 amostras sem janela em 770 Hz, com os bins a 31,25 Hz um do outro e, depois de completar até 2.048 amostras, bins a 3,9 Hz na mesma curva: 769,5 Hz marca 100%, e 843,75 Hz continua em 11,6% a 12,8%, conforme a partida.',
      'Os bins novos caem exatamente na mesma curva. Agora tem um bin em cima do tom, mas o vazamento em 843,75 Hz não mudou.', zeroPad, [
      'Os bins do próprio bloco de 256 amostras, a 31,25 Hz um do outro.',
      'Com os zeros aparecem muito mais pontos, todos na mesma curva.',
      'Um ponto cai perto do tom e marca 100%. Em 843,75 Hz, o vazamento é o que era.']),
    fig('padding-myth', [340, 560], 'Completar com zeros não estreita o morro',
      'O morro de Hann de 128 amostras em 697 Hz, uma vez com os bins próprios e outra com bins muito mais juntos, por causa dos zeros: a mesma curva, marcando 38% em 770 Hz nos dois casos.',
      'Mais pontos, mesmo morro. O tom de 770 Hz continua dentro dele, com 38%.', myth),
  ];
};
