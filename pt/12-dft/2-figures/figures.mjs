export default k => {
  const { g, line, path, rect, circle, text, plot, axes, curve, stems, step, fmt, hz, cosd, sind, range } = k;
  const M = '−';
  const r2 = v => Math.round(v * 100) / 100;
  const CSS = `
.k-fig .l12-head-ink { fill: var(--ink); }
.k-fig .l12-head-accent { fill: var(--accent); }
.k-fig .l12-head-soft { fill: var(--ink-soft); }
.k-fig .l12-head-open { fill: var(--paper); stroke: var(--ink-soft); stroke-width: 1.4; }
.k-fig .l12-vec { stroke: var(--ink); stroke-width: 2; fill: none; }
.k-fig .l12-vec-thin { stroke: var(--ink); stroke-width: 1.5; fill: none; }
.k-fig .l12-vec-accent { stroke: var(--accent); stroke-width: 2.5; fill: none; }
.k-fig .l12-vec-soft { stroke: var(--ink-soft); stroke-width: 1.5; fill: none; }
.k-fig .l12-mirror { stroke: var(--ink-soft); stroke-width: 2.2; stroke-dasharray: 0.1 4.5; stroke-linecap: round; fill: none; }
.k-fig .l12-ref { stroke: var(--ink-soft); stroke-width: 1.2; stroke-dasharray: 6 4; fill: none; }
.k-fig .l12-bad { stroke: var(--ink); stroke-width: 2.2; fill: none; stroke-linecap: round; }
.k-fig .l12-tint { fill: var(--paper-2); }
.k-fig .l12-faint-bar { fill: var(--ink-soft); opacity: 0.32; }
.k-fig .l12-square { fill: var(--paper); stroke: var(--ink-soft); stroke-width: 1.5; }
.k-fig .l12-ring { fill: var(--paper); stroke: var(--ink); stroke-width: 1.5; }
.k-fig .l12-ring-soft { fill: var(--paper); stroke: var(--ink-soft); stroke-width: 1.3; }
.k-fig .l12-dot { fill: var(--ink); }
.k-fig .l12-dot-accent { fill: var(--accent); }
.k-fig .l12-dot-soft { fill: var(--ink-soft); }
.k-fig .l12-rim { stroke: var(--ink-soft); stroke-width: 1.2; fill: none; }
.k-fig .l12-trace { stroke: var(--ink); stroke-width: 1.2; fill: none; }
.k-fig .l12-hatch-bar { stroke: var(--ink); stroke-width: 1.2; }
.k-fig .l12-hatch-bg { fill: var(--paper-2); }
.k-fig .l12-hatch { stroke: var(--ink); stroke-width: 1.4; }
.k-fig .l12-small { font-family: var(--font-mono); font-size: 10px; fill: var(--ink-soft); }
`;

  const heads = slug => '<defs>'
    + [['i', 'l12-head-ink'], ['a', 'l12-head-accent'], ['s', 'l12-head-soft']].map(([id, cls]) =>
      `<marker id="${slug}-h${id}" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto"><polygon class="${cls}" points="0 0, 10 4, 0 8"/></marker>`).join('')
    + `<marker id="${slug}-ho" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="10" refX="9" refY="5" orient="auto"><polygon class="l12-head-open" points="1 1, 10 5, 1 9"/></marker>`
    + `<pattern id="${slug}-ink-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" class="l12-hatch-bg"/><line x1="0" y1="0" x2="0" y2="6" class="l12-hatch"/></pattern>`
    + '</defs>';
  const HEAD = { ink: 'i', thin: 'i', accent: 'a', soft: 's', mirror: 'o' };
  const CLS = { ink: 'l12-vec', thin: 'l12-vec-thin', accent: 'l12-vec-accent', soft: 'l12-vec-soft', mirror: 'l12-mirror' };
  const vec = (slug, x1, y1, x2, y2, kind = 'ink', o = {}) =>
    line(x1, y1, x2, y2, { cls: `spoke ${CLS[kind]}`, 'marker-end': `url(#${slug}-h${HEAD[kind]})`, ...o });
  const arc = (slug, cx, cy, R, a0, a1, kind = 'soft', o = {}) => {
    const p = a => [cx + R * cosd(a), cy - R * sind(a)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    const large = Math.abs(a1 - a0) > 180 ? 1 : 0, sweep = a1 < a0 ? 1 : 0;
    return path(`M${r2(x0)} ${r2(y0)}A${R} ${R} 0 ${large} ${sweep} ${r2(x1)} ${r2(y1)}`, { cls: CLS[kind], 'marker-end': `url(#${slug}-h${HEAD[kind]})`, ...o });
  };
  const square = (x, y, s = 5, o = {}) => rect(x - s, y - s, 2 * s, 2 * s, { cls: 'l12-square', ...o });
  const diamond = (x, y, s = 6, cls = 'l12-dot') => path(`M${r2(x)} ${r2(y - s)}L${r2(x + s)} ${r2(y)}L${r2(x)} ${r2(y + s)}L${r2(x - s)} ${r2(y)}Z`, { cls });
  const tri = (x, y, s = 6, cls = 'l12-dot') => path(`M${r2(x)} ${r2(y - s)}L${r2(x + s)} ${r2(y + s * 0.8)}L${r2(x - s)} ${r2(y + s * 0.8)}Z`, { cls });
  const sq = (x, y, s = 5, cls = 'l12-dot') => rect(x - s, y - s, 2 * s, 2 * s, { cls });
  const shapes = [(x, y) => circle(x, y, 5.5, { cls: 'l12-dot' }), (x, y) => sq(x, y, 5), (x, y) => diamond(x, y, 6.5), (x, y) => tri(x, y, 6.5)];
  const bad = (x, y) => path(`M${x - 5} ${y - 5}L${x + 5} ${y + 5}M${x + 5} ${y - 5}L${x - 5} ${y + 5}`, { cls: 'l12-bad' });
  const ok = (x, y) => k.check(x, y);
  const legendRow = (x, y, mark, label) => g({}, mark, text(x + 30, y + 4, label, { anchor: 'start', cls: 'k-label' }));
  const rim = (cx, cy, R, ax = 12) => g({}, line(cx - R - ax, cy, cx + R + ax, cy, { cls: 'k-axis' }), line(cx, cy - R - ax, cx, cy + R + ax, { cls: 'k-grid' }), circle(cx, cy, R, { cls: 'l12-rim' }));
  const ROWS = [697, 770, 852, 941], COLS = [1209, 1336, 1477, 1633];

  const keypad = L => {
    const c = L.phone ? { x0: 100, y0: 78, cw: 58, ch: 40, gap: 4, lab: 70 } : { x0: 250, y0: 78, cw: 84, ch: 46, gap: 6, lab: 100 };
    const keys = [['1', '2', '3', 'A'], ['4', '5', '6', 'B'], ['7', '8', '9', 'C'], ['*', '0', '#', 'D']];
    const X = j => c.x0 + j * (c.cw + c.gap), Y = i => c.y0 + i * (c.ch + c.gap);
    const right = X(3) + c.cw, bottom = Y(3) + c.ch;
    return [
      rect(c.x0 - c.lab, Y(1) - 2, right - c.x0 + c.lab + 4, c.ch + 4, { cls: 'l12-tint', rx: 6 }),
      rect(X(1) - 2, c.y0 - 28, c.cw + 4, bottom - c.y0 + 30, { cls: 'l12-tint', rx: 6 }),
      text((c.x0 + right) / 2, c.y0 - 44, L.phone ? 'tons de coluna, Hz' : 'tons das colunas (agudos)', { cls: 'k-label' }),
      text(c.x0 - 12, c.y0 - 44, L.phone ? 'fileiras' : 'tons das fileiras (graves)', { anchor: 'end', cls: 'k-label' }),
      COLS.map((f, j) => text(X(j) + c.cw / 2, c.y0 - 12, L.phone ? hz(f) : `${hz(f)} Hz`, { cls: j === 1 ? 'k-num-accent' : 'k-num' })),
      ROWS.map((f, i) => text(c.x0 - 12, Y(i) + c.ch / 2 + 4, `${hz(f)} Hz`, { anchor: 'end', cls: i === 1 ? 'k-num-accent' : L.phone ? 'k-tick' : 'k-num' })),
      keys.map((row, i) => row.map((s, j) => g({},
        rect(X(j), Y(i), c.cw, c.ch, { cls: i === 1 && j === 1 ? 'k-box-accent' : 'k-box', rx: 6 }),
        text(X(j) + c.cw / 2, Y(i) + c.ch / 2 + 5, s, { cls: i === 1 && j === 1 ? 'k-name-accent' : 'k-name' })))),
      text(L.phone ? 180 : (c.x0 + right) / 2 - 40, bottom + 36, L.phone ? 'tecla 5 = 770 Hz + 1.336 Hz' : 'a tecla 5 toca 770 Hz e 1.336 Hz juntos', { cls: 'k-note-accent' }),
    ];
  };

  const testTone = L => {
    const rec = [1, 0, -1, 0, 1, 0, -1, 0];
    const cols = [
      { f: 2000, t: rec, title: 'tem 2.000 Hz aí dentro?' },
      { f: 1000, t: range(0, 7).map(n => cosd(45 * n)), title: 'tem 1.000 Hz aí dentro?' },
    ];
    const geo = L.phone
      ? [{ x: 50, y: 30, w: 286, h: 46, gap: 70 }, { x: 50, y: 334, w: 286, h: 46, gap: 70 }]
      : [{ x: 56, y: 30, w: 272, h: 54, gap: 90 }, { x: 412, y: 30, w: 272, h: 54, gap: 90 }];
    const out = [];
    cols.forEach((col, ci) => {
      const G = geo[ci], prods = rec.map((v, n) => v * col.t[n]);
      const P = i => plot({ x: G.x, y: G.y + 34 + i * G.gap, w: G.w, h: G.h, xs: [-0.5, 7.5], ys: [-1.3, 1.3] });
      const [A, B, C] = [P(0), P(1), P(2)];
      const label = (Q, s) => text(Q.x0, Q.y0 - 6, s, { anchor: 'start', cls: 'k-label' });
      const base = [
        text(G.x, G.y + 4, col.title, { anchor: 'start', cls: 'k-name' }),
        [A, B, C].map(Q => axes(Q, { xTicks: [] })),
        label(A, 'gravação'), label(B, `tom de teste de ${hz(col.f)} Hz`), label(C, 'produto, amostra por amostra'),
        stems(A, rec.map((v, n) => [n, v]), { dot: 4 }),
        stems(B, col.t.map((v, n) => [n, v]), { cls: 'k-stem-soft', dot: 4 }),
        range(0, 7).map(n => text(C.X(n), C.y1 + 16, n ? String(n) : 'n = 0', { cls: 'k-tick' })),
      ];
      out.push(step(ci ? 4 : 1, `a gravação e o tom de teste de ${hz(col.f)} Hz`, base));
      let run = 0;
      const sums = prods.map(v => (run += v));
      const sumY = C.y1 + 40;
      out.push(step(ci ? 5 : 2, `os produtos: ${prods.map(v => fmt(v, 0)).join(', ')}`,
        prods.map((v, n) => stems(C, [[n, v]], Math.abs(v) < 1e-9 ? { dot: 2.5 } : { dot: 4.5, hollow: v < 0 }))));
      out.push(step(ci ? 6 : 3, `a soma é ${fmt(sums[7], 0)}`,
        text(C.x1, sumY, `soma ${fmt(sums[7], 0)}`, { anchor: 'end', cls: ci ? 'k-name' : 'k-name-accent' })));
    });
    const legendY = L.phone ? 666 : 380, lx = L.phone ? 50 : 56, dy = 26;
    const stemMark = (x, y, cls, hollow) => g({}, line(x + 10, y + 6, x + 10, y - 8, { cls }), circle(x + 10, y - 8, 4.5, { cls: cls === 'k-stem' ? `k-stem-dot${hollow ? ' k-hollow' : ''}` : 'k-stem-soft-dot' }));
    const hx = lx + (L.phone ? 0 : 290), hy = legendY + (L.phone ? dy : 0), sy = legendY + (L.phone ? 2 * dy : dy);
    out.push(g({},
      legendRow(lx, legendY, stemMark(lx, legendY, 'k-stem'), 'cheio: produto positivo'),
      legendRow(hx, hy, stemMark(hx, hy, 'k-stem', true), 'círculo vazio: produto negativo'),
      legendRow(lx, sy, stemMark(lx, sy, 'k-stem-soft'), L.phone ? 'tracejado: tom de teste' : 'tracejado: o tom de teste, a sua cópia para comparar')));
    return out;
  };

  const hiddenTone = L => {
    const rec = [0, 1, 0, -1, 0, 1, 0, -1], test = [1, 0, -1, 0, 1, 0, -1, 0];
    const G = L.phone ? { x: 50, y: 34, w: 286, h: 46, gap: 68 } : { x: 56, y: 34, w: 300, h: 54, gap: 86 };
    const P = i => plot({ x: G.x, y: G.y + 16 + i * G.gap, w: G.w, h: G.h, xs: [-0.5, 7.5], ys: [-1.3, 1.3] });
    const [A, B, C] = [P(0), P(1), P(2)];
    const label = (Q, s) => text(Q.x0, Q.y0 - 6, s, { anchor: 'start', cls: 'k-label' });
    const wheels = L.phone ? { y: 386, xs: [96, 264], R: 46 } : { y: 150, xs: [500, 638], R: 52 };
    const wheelAt = (cx, n, recDeg, testDeg, prod) => {
      const { R } = wheels, cy = wheels.y, p = a => [cx + R * cosd(a), cy - R * sind(a)];
      const [rx, ry] = p(recDeg), [tx, ty] = p(testDeg);
      return g({},
        text(cx, cy - R - 22, `n = ${n}`, { cls: 'k-name' }),
        rim(cx, cy, R, 8),
        line(cx, cy, tx, ty, { cls: 'l12-ref' }), square(tx, ty, 5.5),
        line(cx, cy, rx, ry, { cls: 'l12-vec-thin' }), circle(rx, ry, 6, { cls: 'l12-dot' }),
        text(cx, cy + R + 32, prod, { cls: 'k-num' }),
        text(cx, cy + R + 50, 'gravação × teste', { cls: 'k-tick' }));
    };
    const legendY = L.phone ? 520 : 296, lx = L.phone ? 50 : 452;
    return [
      [A, B, C].map(Q => axes(Q, { xTicks: [] })),
      label(A, L.phone ? 'gravação: um quarto de volta atrás' : 'gravação: o mesmo tom de 2.000 Hz, um quarto de volta atrasado'),
      label(B, 'tom de teste de 2.000 Hz'), label(C, 'produto: tudo zero'),
      stems(A, rec.map((v, n) => [n, v]), { dot: 4 }),
      stems(B, test.map((v, n) => [n, v]), { cls: 'k-stem-soft', dot: 4 }),
      stems(C, rec.map((v, n) => [n, 0]), { dot: 3.2 }),
      range(0, 7).map(n => text(C.X(n), C.y1 + 16, n ? String(n) : 'n = 0', { cls: 'k-tick' })),
      text(G.x + G.w / 2, C.y1 + 50, 'todo produto tem um zero', { cls: 'k-note-accent' }),
      wheelAt(wheels.xs[0], 0, -90, 0, '0 × 1 = 0'),
      wheelAt(wheels.xs[1], 1, 0, 90, '1 × 0 = 0'),
      legendRow(lx, legendY, g({}, line(lx, legendY, lx + 18, legendY, { cls: 'l12-vec-thin' }), circle(lx + 18, legendY, 5, { cls: 'l12-dot' })), 'ponto da gravação'),
      legendRow(lx, legendY + 22, g({}, line(lx, legendY + 22, lx + 18, legendY + 22, { cls: 'l12-ref' }), square(lx + 18, legendY + 22, 4.5)), 'ponto do tom de teste'),
    ];
  };

  const shadows = L => {
    const W = L.phone ? { cx: 180, cy: 128, R: 74 } : { cx: 160, cy: 176, R: 92 };
    const P = L.phone ? plot({ x: 72, y: 300, w: 220, h: 220, xs: [-1, 5], ys: [-5, 1] }) : plot({ x: 430, y: 52, w: 240, h: 240, xs: [-1, 5], ys: [-5, 1] });
    const o = [P.X(0), P.Y(0)], u = P.w / 6;
    const at = (a, r = 4) => [P.X(r * cosd(a)), P.Y(r * sind(a))];
    const dotAt = a => [W.cx + W.R * cosd(a), W.cy - W.R * sind(a)];
    const [gx, gy] = at(-45), [fx, fy] = at(-90), [ex, ey] = at(0);
    const radius = path(`M${r2(at(8)[0])} ${r2(at(8)[1])}A${4 * u} ${4 * u} 0 0 1 ${r2(at(-90)[0])} ${r2(at(-90)[1])}`, { cls: 'l12-ref' });
    return [
      heads(L.slug),
      g({},
        text(W.cx, W.cy - W.R - 30, 'onde o ponto começa', { cls: 'k-name' }),
        rim(W.cx, W.cy, W.R),
        circle(...dotAt(0), 5, { cls: 'l12-ring-soft' }), circle(...dotAt(-45), 5, { cls: 'l12-ring-soft' }),
        arc(L.slug, W.cx, W.cy, W.R + 16, 4, -84, 'soft'),
        text(...[W.cx + (W.R + 30) * cosd(-40), W.cy + (W.R + 30) * sind(40) + 4], 'começa depois', { anchor: 'start', cls: 'k-tick' }),
        line(P.X(-1), o[1], P.X(5), o[1], { cls: 'k-axis' }), line(o[0], P.Y(1), o[0], P.Y(-4.3), { cls: 'k-axis' }),
        text(P.X(5), o[1] - 28, 'esquerda-direita', { anchor: 'end', cls: 'k-tick' }),
        text(o[0], P.Y(1) - 8, 'soma cima-baixo', { cls: 'k-tick' }),
        radius,
        g({ cls: 'k-faint' }, vec(L.slug, ...o, ex, ey, 'ink'), vec(L.slug, ...o, gx, gy, 'ink')),
        line(o[0], o[1], gx, o[1], { cls: 'l12-ref' }), line(gx, o[1], gx, gy, { cls: 'l12-ref' }),
        text(ex - 4, ey - 10, '(4; 0)', { anchor: 'end', cls: 'k-tick' }),
        text(gx + 10, gy + 4, `(2,83; ${M}2,83)`, { anchor: 'start', cls: 'k-tick' })),
      g({},
        line(W.cx, W.cy, ...dotAt(-90), { cls: 'l12-vec-thin' }), circle(...dotAt(-90), 7, { cls: 'l12-dot-accent' }),
        vec(L.slug, ...o, fx, fy, 'accent')),
      g({},
        g({},
          text(fx, fy + 28, `(0; ${M}4)`, { cls: 'k-num-accent' }),
          text(L.phone ? 180 : (P.x0 + P.x1) / 2, P.y1 + 40, 'sempre comprimento 4', { cls: 'k-note-accent' }),
          text(L.phone ? 180 : (P.x0 + P.x1) / 2, P.y1 + 60, 'tracejado: o círculo de raio 4', { cls: 'k-tick' }))),
    ];
  };

  const sampleArrow = L => {
    const R = L.phone ? 56 : 62;
    const at = i => (L.phone ? { cx: 180, cy: 118 + i * 214 } : { cx: 120 + i * 240, cy: 150 });
    const panel = (i, lines, kids) => {
      const { cx, cy } = at(i);
      return g({}, text(cx, cy - R - 40, lines[0], { cls: 'k-name' }), text(cx, cy - R - 20, lines[1], { cls: 'k-label' }), rim(cx, cy, R, 10), kids(cx, cy));
    };
    const len = 0.7 * R;
    return [
      heads(L.slug),
      panel(0, ['1 · a roda na amostra 1', '90° para trás: para baixo'], (cx, cy) => g({},
        vec(L.slug, cx, cy, cx, cy + R, 'soft'),
        arc(L.slug, cx, cy, R + 14, -4, -84, 'ink'),
        text(cx + (R + 22) * cosd(-45), cy + (R + 22) * sind(45) + 12, L.phone ? 'para trás =' : 'para trás = horário', { anchor: 'start', cls: 'k-note-accent' }),
        L.phone ? text(cx + (R + 22) * cosd(-45), cy + (R + 22) * sind(45) + 30, 'horário', { anchor: 'start', cls: 'k-note-accent' }) : '')),
      panel(1, ['2 · a amostra é 0,7', 'uma seta de 0,7 na direção dela'], (cx, cy) => g({},
        line(cx, cy, cx, cy + R, { cls: 'l12-ref' }),
        vec(L.slug, cx, cy, cx, cy + len, 'ink'),
        text(cx + 10, cy + len / 2 + 4, '0,7', { anchor: 'start', cls: 'k-num' }))),
      panel(2, [`3 · a amostra é ${M}0,7`, 'virada: aponta para cima'], (cx, cy) => g({},
        line(cx, cy, cx, cy + R, { cls: 'l12-ref' }),
        vec(L.slug, cx, cy, cx, cy - len, 'ink'),
        text(cx + 10, cy - len / 2 + 4, '0,7', { anchor: 'start', cls: 'k-num' }))),
      text(L.phone ? 180 : 480, L.phone ? 660 : 262, 'tracejado: para onde a roda aponta', { cls: 'k-tick' }),
    ];
  };

  const walk = (slug, x0, y0, steps, scale, kind) => {
    let x = x0, y = y0;
    return steps.map(([dx, dy]) => {
      const x1 = x + dx * scale, y1 = y - dy * scale;
      const el = vec(slug, x, y, x1, y1, kind);
      [x, y] = [x1, y1];
      return el;
    });
  };

  const unspin = L => {
    const s = L.phone ? 66 : 68, half = 0.5;
    const fwd = range(0, 7).map(() => [half, 0]);
    const oct = range(0, 7).map(n => [half * cosd(45 * n), half * sind(45 * n)]);
    const A = L.phone ? { x: 30, y: 92, tx: 30, ty: 34 } : { x: 34, y: 104, tx: 34, ty: 40 };
    const B = L.phone ? { ty: 230, x: 30, y: 262 } : { ty: 212, x: 34, y: 242 };
    const C = L.phone ? { tx: 30, ty: 434, cx: 180, cy: 540 } : { tx: 410, ty: 40, cx: 560, cy: 150 };
    const octStart = [C.cx - s * half / 2, C.cy + s * half / 2 / Math.tan(Math.PI / 8)];
    const zig = range(0, 7).map(n => {
      const y = B.y + n * 9, right = n % 2 === 0, x0 = right ? B.x : B.x + s * half;
      return g({}, vec(L.slug, x0, y, right ? x0 + s * half : B.x, y, 'thin'));
    });
    const fan = (x, y) => g({},
      circle(x, y, 3, { cls: 'l12-dot-soft' }),
      [90, 210, 330].map(a => path(`M${x} ${y}L${r2(x + 16 * cosd(a - 14))} ${r2(y - 16 * sind(a - 14))}L${r2(x + 16 * cosd(a + 14))} ${r2(y - 16 * sind(a + 14))}Z`, { cls: 'l12-dot-soft' })),
      [60, 90, 120].map(a => line(x + 22 * cosd(a), y - 22 * sind(a), x + 30 * cosd(a), y - 30 * sind(a), { cls: 'l12-vec-soft' })));
    const endX = A.x + 8 * half * s;
    return [
      heads(L.slug),
      text(A.tx, A.ty, L.phone ? 'roda na velocidade do tom' : 'roda de teste na velocidade do tom, 2.000 Hz', { anchor: 'start', cls: 'k-name' }),
      text(A.tx, A.ty + 20, 'seta direta: oito setas de 0,5 se somam', { anchor: 'start', cls: 'k-label' }),
      g({}, walk(L.slug, A.x, A.y, fwd, s, 'ink')),
      g({},
        g({}, vec(L.slug, A.x, A.y + 22, endX, A.y + 22, 'accent'),
          text((A.x + endX) / 2, A.y + 44, 'semelhança 4 (N ÷ 2)', { cls: 'k-num-accent' }),
          L.phone ? g({}, fan(312, 166), text(312, 196, 'ventilador', { cls: 'l12-small' }), text(312, 210, 'sob estrobo', { cls: 'l12-small' }))
            : g({}, fan(endX + 40, A.y + 4), text(endX + 40, A.y + 40, 'ventilador na luz estroboscópica', { cls: 'l12-small' })))),
      text(B.x, B.ty, L.phone ? 'espelhada: 180° por amostra' : 'seta espelhada: gira 180° por amostra contra a roda', { anchor: 'start', cls: 'k-label' }),
      g({}, zig,
        g({}, text(B.x + s * half + 16, B.y + 36, 'volta ao começo: 0', { anchor: 'start', cls: 'k-tick' }))),
      text(C.tx, C.ty, 'roda de teste de 1.000 Hz', { anchor: 'start', cls: 'k-name' }),
      text(C.tx, C.ty + 20, 'seta direta: 45° por amostra', { anchor: 'start', cls: 'k-label' }),
      g({}, walk(L.slug, octStart[0], octStart[1], oct, s, 'ink'),
        g({}, circle(octStart[0], octStart[1], 5, { cls: 'l12-ring' }),
          text(C.cx, octStart[1] + 26, 'volta ao começo: semelhança 0', { cls: 'k-num' }))),
      L.phone ? g({}, text(180, 668, 'cada seta: uma meia seta do tom,', { cls: 'k-tick' }), text(180, 686, 'girada para trás pela roda de teste', { cls: 'k-tick' }))
        : text(360, 340, 'cada seta: uma meia seta do tom, girada para trás pela roda de teste', { cls: 'k-tick' }),
      text(L.phone ? 180 : 360, L.phone ? 710 : 366, 'semelhança = do começo ao fim', { cls: 'k-note-accent' }),
    ];
  };

  const mirrorArrows = L => {
    const R = L.phone ? 46 : 74, cy = L.phone ? 96 : 130, xs = L.phone ? [62, 180, 298] : [130, 360, 590];
    const ang = [0, 45, 90];
    const panel = i => {
      const cx = xs[i], th = ang[i], h = R / 2;
      const tip = [cx + h * cosd(th), cy - h * sind(th)], end = [tip[0] + h * cosd(-th), tip[1] - h * sind(-th)];
      const off = th === 90 ? 6 : 0;
      const inner = g({},
        vec(L.slug, tip[0] + off, tip[1], end[0] + off, end[1], 'mirror'), circle(...end, 5, { cls: 'l12-dot-accent' }));
      const outer = g({},
        vec(L.slug, cx, cy, ...tip, 'ink'), inner);
      return { outer, cx, th };
    };
    const P = L.phone ? plot({ x: 40, y: 214, w: 290, h: 110, xs: [-0.4, 7.6], ys: [-1.2, 1.2] }) : plot({ x: 70, y: 262, w: 600, h: 120, xs: [-0.4, 7.6], ys: [-1.2, 1.2] });
    const panels = [0, 1, 2].map(i => panel(i));
    return [
      heads(L.slug),
      text(L.phone ? 180 : 360, L.phone ? 12 : 16, L.phone ? 'tom de 1.000 Hz: 45° por amostra' : 'um tom de 1.000 Hz: cada meia seta gira 45° por amostra', { cls: 'k-label' }),
      step(1, 'três instantes de um tom de 1.000 Hz, n = 0, 1 e 2', xs.map((cx, i) => g({},
        rim(cx, cy, R, 8),
        text(cx, cy - R - 18, `n = ${i}`, { cls: 'k-name' }))), panels[0].outer),
      step(2, 'em n = 1, a seta da frente gira 45 graus no sentido anti-horário e a espelhada, 45 graus no horário; a soma desliza para a esquerda até 0,71', panels[1].outer),
      step(3, 'em n = 2, elas chegam a 90 graus, cada uma para um lado; a soma desliza até 0', panels[2].outer),
      step(4, 'as somas, amostra por amostra, desenham o cosseno',
        g({},
          xs.map((cx, i) => text(cx, cy + R + 24, fmt(cosd(ang[i])), { cls: 'k-num-accent' })),
          axes(P, { yTicks: [[1, '1'], [-1, `${M}1`]], xTicks: range(0, 7).map(n => [n, n ? String(n) : 'n = 0']) }),
          curve(P, t => cosd(45 * t), { cls: 'k-curve-soft' }),
          stems(P, range(0, 7).map(n => [n, cosd(45 * n)]), { dot: 3.5 }),
          [0, 1, 2].map(n => circle(P.X(n), P.Y(cosd(45 * n)), 6, { cls: 'l12-dot-accent' })))),
      g({}, L.phone
        ? [legendRow(30, 380, vec(L.slug, 30, 380, 54, 380, 'ink'), 'cheia: a seta direta'), legendRow(30, 404, vec(L.slug, 30, 404, 54, 404, 'mirror'), 'pontilhada: a espelhada'), legendRow(30, 428, circle(42, 428, 5, { cls: 'l12-dot-accent' }), 'onde elas param: a amostra')]
        : [legendRow(70, 428, vec(L.slug, 70, 428, 94, 428, 'ink'), 'cheia: seta direta'), legendRow(280, 428, vec(L.slug, 280, 428, 304, 428, 'mirror'), 'pontilhada: espelhada'), legendRow(490, 428, circle(502, 428, 5, { cls: 'l12-dot-accent' }), 'onde elas param')]),
    ];
  };

  const polygon = L => {
    const s = L.phone ? 96 : 104, half = 0.5;
    const oct = range(0, 7).map(n => [half * cosd(45 * n), half * sind(45 * n)]);
    const C = L.phone ? { cx: 180, cy: 156 } : { cx: 200, cy: 168 };
    const start = [C.cx - s * half / 2, C.cy + s * half / 2 / Math.tan(Math.PI / 8)];
    const x25 = range(0, 7).map(n => cosd(112.5 * n));
    const arrows = x25.map((v, n) => [v * cosd(-90 * n), v * sind(-90 * n)]);
    let px = 0, py = 0; const pts = [[0, 0]];
    arrows.forEach(([dx, dy]) => { px += dx; py += dy; pts.push([px, py]); });
    const minX = Math.min(...pts.map(p => p[0])), maxX = Math.max(...pts.map(p => p[0])), minY = Math.min(...pts.map(p => p[1])), maxY = Math.max(...pts.map(p => p[1]));
    const s2 = L.phone ? 46 : 54;
    const B = L.phone ? { x: 180 - (minX + maxX) / 2 * s2, y: 470 + (minY + maxY) / 2 * s2, tx: 180, ty: 330 } : { x: 540 - (minX + maxX) / 2 * s2, y: 170 + (minY + maxY) / 2 * s2, tx: 540, ty: 34 };
    const end = pts[8], match = Math.hypot(end[0], end[1]);
    return [
      heads(L.slug),
      text(C.cx, L.phone ? 24 : 34, L.phone ? 'tom de 2.000 Hz, roda de 1.000 Hz' : '2.000 Hz contra a roda de 1.000 Hz', { cls: 'k-name' }),
      text(C.cx, L.phone ? 44 : 54, 'seta direta: oito setas, de 45° em 45°', { cls: 'k-label' }),
      walk(L.slug, start[0], start[1], oct, s, 'ink'),
      circle(start[0], start[1], 7, { cls: 'l12-ring' }),
      text(start[0] - 14, start[1] + 22, 'início = fim', { anchor: 'end', cls: 'k-num' }),
      text(C.cx, start[1] + (L.phone ? 50 : 52), 'uma volta de diferença: volta ao começo', { cls: 'k-note-accent' }),
      text(B.tx, B.ty, L.phone ? 'tom de 2.500 Hz, roda de 2.000 Hz' : '2.500 Hz contra a roda de 2.000 Hz', { cls: 'k-name' }),
      text(B.tx, B.ty + 20, 'as oito amostras, ponta com ponta', { cls: 'k-label' }),
      walk(L.slug, B.x, B.y, arrows.filter(([dx, dy]) => Math.hypot(dx, dy) > 1e-6), s2, 'thin'),
      vec(L.slug, B.x, B.y, B.x + end[0] * s2, B.y - end[1] * s2, 'accent'),
      circle(B.x, B.y, 4, { cls: 'l12-dot' }),
      text(B.tx, B.ty + (L.phone ? 236 : 270), `voltas não inteiras: semelhança ${fmt(match)}`, { cls: 'k-num-accent' }),
    ];
  };

  const binWheels = L => {
    const R = L.phone ? 44 : 46;
    const pos = L.phone ? [[62, 96], [180, 96], [298, 96], [121, 262], [239, 262]] : range(0, 4).map(i => [80 + i * 140, 112]);
    return [
      step(1, 'cinco rodas de teste para N = 8, que dão de 0 a 4 voltas para trás, no sentido horário, no bloco', pos.map(([cx, cy], kk) => {
        const groups = {};
        range(0, 7).forEach(n => { const a = ((-45 * kk * n) % 360 + 360) % 360; (groups[a] = groups[a] || []).push(n); });
        const labels = Object.entries(groups).map(([a, ns]) => {
          const s = ns.length === 8 ? '0 a 7' : ns.join(' · ');
          const flat = Math.abs(sind(+a)) < 0.3, r = R - (flat ? 8 : 12), x = cx + r * cosd(+a), y = cy - r * sind(+a) + (flat ? (cosd(+a) > 0 ? -6 : 14) : 4);
          const anchor = Math.abs(cosd(+a)) < 0.3 ? 'middle' : cosd(+a) > 0 ? 'end' : 'start';
          return g({}, circle(cx + R * cosd(+a), cy - R * sind(+a), 3, { cls: 'k-stop' }), text(x, y, s, { anchor, cls: ns.length > 1 ? 'l12-small' : 'k-tick' }));
        });
        return g({},
          text(cx, cy - R - 26, `${kk} volta${kk === 1 ? '' : 's'}`, { cls: 'k-name' }),
          text(cx, cy + R + 22, `${hz(kk * 1000)} Hz`, { cls: 'k-num' }),
          circle(cx, cy, R, { cls: 'l12-rim' }), labels);
      })),
      step(2, 'na amostra 8, todas as rodas voltam ao começo', pos.map(([cx, cy]) =>
        g({},
          circle(cx + R, cy, 6, { cls: 'l12-dot-accent' })))),
      text(L.phone ? 180 : 360, L.phone ? 358 : 202, L.phone ? 'números: a amostra em cada parada' : 'números: a amostra que cai em cada parada. O ponto: amostra 8, de volta ao começo', { cls: 'k-tick' }),
      L.phone ? text(180, 378, 'o ponto: amostra 8, de volta ao começo', { cls: 'k-tick' }) : '',
    ];
  };

  const dftBars = L => {
    const P = L.phone ? plot({ x: 40, y: 70, w: 300, h: 160, xs: [-0.6, 7.6], ys: [0, 5] }) : plot({ x: 50, y: 70, w: 400, h: 180, xs: [-0.6, 7.6], ys: [0, 5] });
    const vals = [0, 0, 4, 0, 0, 0, 4, 0], bw = L.phone ? 22 : 28;
    const W = L.phone ? { cx: 180, cy: 440, R: 60 } : { cx: 590, cy: 160, R: 62 };
    const top = [W.cx, W.cy - W.R];
    return [
      heads(L.slug),
      axes(P, { yTicks: [[0, '0'], [2, '2'], [4, '4']], xTicks: [], zero: false }),
      text(P.x0, P.y0 - 14, 'semelhança', { anchor: 'start', cls: 'k-tick' }),
      line(P.X(4), P.y0 - (L.phone ? 24 : 6), P.X(4), P.y1 - 22, { cls: 'l12-ref' }),
      text(P.X(4), P.y0 - (L.phone ? 30 : 12), 'limite de Nyquist', { cls: 'k-tick' }),
      vals.map((v, kk) => g({},
        v ? rect(P.X(kk) - bw / 2, P.Y(v), bw, P.Y(0) - P.Y(v), kk > 4 ? { fill: `url(#${L.slug}-ink-hatch)`, cls: 'l12-hatch-bar' } : { cls: 'k-bar' }) : line(P.X(kk) - bw / 2, P.y1, P.X(kk) + bw / 2, P.y1, { cls: 'l12-vec' }),
        text(P.X(kk), (v ? P.Y(v) : P.y1) - 8, String(v), { cls: v ? 'k-num' : 'k-tick' }),
        text(P.X(kk), P.y1 + 18, String(kk), { cls: 'k-num' }),
        L.phone ? '' : text(P.X(kk), P.y1 + 34, kk ? `${kk}.000` : '0', { cls: 'l12-small' }))),
      text(P.x0 - 8, P.y1 + 18, 'bin', { anchor: 'end', cls: 'k-tick' }),
      L.phone ? text(P.x0, P.y1 + 40, 'bin k: k × 1.000 Hz', { anchor: 'start', cls: 'k-tick' }) : text(P.x0 - 8, P.y1 + 34, 'Hz', { anchor: 'end', cls: 'l12-small' }),
      path(`M${P.X(5) - bw / 2} ${P.Y(4.7) + 6}V${P.Y(4.7)}H${P.X(7) + bw / 2}V${P.Y(4.7) + 6}`, { cls: 'l12-vec-thin' }),
      text(P.X(6) + (L.phone ? -10 : 0), P.Y(4.7) - 8, L.phone ? 'espelho de 3 a 1' : 'espelho dos bins 3 a 1', { cls: 'k-label' }),
      text(W.cx, W.cy - W.R - 40, 'roda de teste do bin 6', { cls: 'k-name' }),
      rim(W.cx, W.cy, W.R, 10),
      arc(L.slug, W.cx, W.cy, W.R + 14, -4, -266, 'ink'),
      arc(L.slug, W.cx, W.cy, W.R - 16, 6, 86, 'thin'),
      circle(...top, 6, { cls: 'l12-dot-accent' }),
      text(W.cx + (W.R + 22) * cosd(-45), W.cy + (W.R + 22) * sind(45) + 14, '270° atrás', { anchor: 'start', cls: 'k-num' }),
      text(W.cx - 6, W.cy - 24, 'à frente', { anchor: 'end', cls: 'l12-small' }), text(W.cx - 6, W.cy - 12, '90°', { anchor: 'end', cls: 'l12-small' }),
      text(W.cx, W.cy + W.R + 46, 'mesmo lugar: o bin 6 avança', { cls: 'k-label' }),
      text(W.cx, W.cy + W.R + 64, 'e congela a seta espelhada', { cls: 'k-label' }),
    ];
  };

  const binsFig = L => {
    const Ns = [[8, 'a cada 1.000 Hz'], [40, 'a cada 200 Hz'], [100, 'a cada 80 Hz']];
    const verdict = ['os quatro tons no bin 1', '770 e 852 Hz juntos no bin 4', 'um bin cada, sem vazio no meio'];
    const x0 = L.phone ? 30 : 170, x1 = L.phone ? 336 : 690, f0 = 580, f1 = 1060;
    const X = f => x0 + (f - f0) / (f1 - f0) * (x1 - x0);
    const yAt = i => (L.phone ? 140 + i * 112 : 106 + i * 96);
    const near = (f, N) => Math.round(f * N / 8000);
    return [
      L.phone ? '' : text(x0 - 150, 50, 'tamanho do bloco', { anchor: 'start', cls: 'k-tick' }),
      ROWS.map((f, i) => g({}, shapes[i](X(f), L.phone ? 50 : 46), text(X(f), L.phone ? 30 : 30, String(f), { cls: 'k-num' }))),
      text(x1, L.phone ? 22 : 30, 'Hz', { anchor: 'end', cls: 'k-tick' }),
      Ns.map(([N, apart], i) => {
        const y = yAt(i), ticks = range(Math.ceil(f0 * N / 8000), Math.floor(f1 * N / 8000));
        const used = ROWS.map(f => near(f, N));
        return g({},
          line(x0, y, x1, y, { cls: 'k-axis' }),
          ticks.map(kk => line(X(kk * 8000 / N), y - 6, X(kk * 8000 / N), y + 6, { cls: 'l12-vec-thin' })),
          [...new Set(used)].map(kk => text(X(kk * 8000 / N), y + 22, String(kk), { cls: 'k-num' })),
          ROWS.map((f, j) => g({}, line(X(f), y - 30, X(near(f, N) * 8000 / N), y - 8, { cls: 'l12-vec-soft' }), shapes[j](X(f), y - 32))),
          L.phone
            ? g({}, text(x0, y - 50, `N = ${N} · ${apart}`, { anchor: 'start', cls: 'k-label' }))
            : g({}, text(x0 - 150, y - 4, `N = ${N}`, { anchor: 'start', cls: 'k-name' }), text(x0 - 150, y + 14, apart, { anchor: 'start', cls: 'k-tick' })),
          bad(x1 - 8, y + 34),
          text(x1 - 24, y + 38, verdict[i], { anchor: 'end', cls: 'k-label' }));
      }),
      text(L.phone ? 30 : x0, yAt(2) + 66, 'riscos: bins, numerados onde cai um tom', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const spill = L => {
    const P = L.phone ? plot({ x: 52, y: 92, w: 286, h: 190, xs: [0, 3], ys: [0, 1.05] }) : plot({ x: 90, y: 74, w: 560, h: 210, xs: [0, 3], ys: [0, 1.05] });
    const sinc = d => (d < 1e-9 ? 1 : Math.abs(Math.sin(Math.PI * d) / (Math.PI * d)));
    const pts = [[0, '100%'], [0.5, '≈ 64%'], [1.5, '≈ 21%'], [2.5, '≈ 13%']];
    return [
      rect(P.X(0), P.y0, P.X(0.5) - P.X(0), P.h, { cls: 'l12-tint' }),
      rect(P.X(1.5), P.y0, P.X(3) - P.X(1.5), P.h, { cls: 'l12-tint' }),
      text(P.X(0), P.y0 - (L.phone ? 50 : 30), L.phone ? 'o próprio bin: até meio bin' : 'o próprio bin: no máximo a meio bin', { anchor: 'start', cls: 'k-label' }),
      text(P.X(3), P.y0 - (L.phone ? 32 : 12), L.phone ? 'rival: 1,5 bin ou mais' : 'rival depois de um bin vazio: a 1,5 bin ou mais', { anchor: 'end', cls: 'k-label' }),
      axes(P, { yTicks: [[0, '0%'], [0.5, '50%'], [1, '100%']], xTicks: [0, 0.5, 1, 1.5, 2, 2.5, 3].map(v => [v, String(v).replace('.', ',')]), zero: false }),
      text(P.x1, P.y1 + 36, 'distância até o tom, em bins', { anchor: 'end', cls: 'k-tick' }),
      text(P.x0 - 8, P.y0 - (L.phone ? 70 : 50), 'fração que o bin recebe', { anchor: 'start', cls: 'k-tick' }),
      curve(P, sinc, { n: 300 }),
      [1, 2, 3].map(d => circle(P.X(d), P.Y(0), 4, { cls: 'l12-ring-soft' })),
      pts.map(([d, s]) => g({}, circle(P.X(d), P.Y(sinc(d)), 5.5, { cls: d ? 'l12-dot' : 'l12-dot-accent' }),
        text(P.X(d) + (L.phone && d === 2.5 ? -8 : d === 0 ? 10 : 8), P.Y(sinc(d)) - 10, s, { anchor: L.phone && d === 2.5 ? 'end' : 'start', cls: d === 0.5 ? 'k-num-accent' : 'k-num' }))),
      text(P.x0, P.y1 + (L.phone ? 54 : 36), 'círculos vazios: 0% em bins inteiros', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const key5Bars = L => {
    const N = 205, x = range(0, N - 1).map(n => cosd(360 * 770 * n / 8000) + cosd(360 * 1336 * n / 8000));
    const mag = kk => { let re = 0, im = 0; x.forEach((v, n) => { re += v * cosd(360 * kk * n / N); im -= v * sind(360 * kk * n / N); }); return Math.hypot(re, im) / (N / 2); };
    const T = L.phone ? plot({ x: 40, y: 44, w: 300, h: 80, xs: [0, N - 1], ys: [-2.2, 2.2] }) : plot({ x: 60, y: 46, w: 480, h: 90, xs: [0, N - 1], ys: [-2.2, 2.2] });
    const P = L.phone ? plot({ x: 40, y: 220, w: 300, h: 200, xs: [14.4, 45.6], ys: [0, 1.05] }) : plot({ x: 60, y: 210, w: 480, h: 220, xs: [14.4, 45.6], ys: [0, 1.05] });
    const keyBins = [18, 20, 22, 24, 31, 34, 38, 42], bw = L.phone ? 6 : 10;
    const tones = [...ROWS, ...COLS];
    const shown = { 19: '32%', 20: '90%', 34: '92%' };
    const sideX = P.x1 + (L.phone ? 0 : 18);
    return [
      text(T.x0, T.y0 - 14, L.phone ? 'o bipe da tecla 5: 205 amostras' : 'o bipe da tecla 5: 205 amostras, 25,6 ms', { anchor: 'start', cls: 'k-label' }),
      axes(T, { xTicks: [[0, 'n = 0'], [204, '204']] }),
      path(x.map((v, n) => `${n ? 'L' : 'M'}${r2(T.X(n))} ${r2(T.Y(v))}`).join(''), { cls: 'l12-trace' }),
      text(P.x0, P.y0 - 26, L.phone ? 'semelhança, em fração de 102,5' : 'semelhança dos bins 15 a 45, em fração de N ÷ 2 = 102,5', { anchor: 'start', cls: 'k-label' }),
      axes(P, { yTicks: [[0, '0%'], [0.5, '50%'], [1, '100%']], xTicks: [15, 20, 25, 30, 35, 40, 45].map(v => [v, String(v)]), zero: false }),
      text(P.x1, P.y1 + 50, 'bin', { anchor: 'end', cls: 'k-tick' }),
      range(15, 45).map(kk => {
        const v = mag(kk), win = kk === 20 || kk === 34, key = keyBins.includes(kk);
        return g({}, rect(P.X(kk) - bw / 2, P.Y(v), bw, P.Y(0) - P.Y(v), { cls: win ? 'k-bar-accent' : key ? 'k-bar' : 'l12-faint-bar' }),
          shown[kk] ? text(P.X(kk) + (kk === 19 ? -2 : 0), P.Y(v) - 8, shown[kk], { anchor: kk === 19 ? 'end' : 'middle', cls: win ? 'k-num-accent' : 'k-num' }) : '');
      }),
      line(P.X(21) + 2, P.Y(0.2) - 2, P.X(23.4), P.Y(0.42), { cls: 'l12-vec-soft' }),
      text(P.X(23.4) + 3, P.Y(0.42) - 2, '20%', { anchor: 'start', cls: 'k-num' }),
      tones.map(f => tri(P.X(f * N / 8000), P.y1 + 30, 4.5, 'l12-dot-soft')),
      line(P.x0, P.Y(0.25), P.x1 + (L.phone ? 0 : 8), P.Y(0.25), { cls: 'l12-ref' }),
      text(P.x1, L.phone ? P.Y(0.42) : P.Y(0.25) - 6, 'nota de corte 25%', { anchor: 'end', cls: 'k-num' }),
      L.phone ? '' : g({},
        path(`M${sideX} ${P.Y(0.162)}h6V${P.Y(0.859)}h-6`, { cls: 'l12-vec-thin' }),
        text(sideX + 12, P.Y(0.859) + 4, 'bin da tecla: 86%+', { anchor: 'start', cls: 'k-tick' }),
        text(sideX + 12, P.Y(0.162) + 12, 'maior rival: 16%', { anchor: 'start', cls: 'k-tick' }),
        text(sideX + 12, P.Y(0.5) - 4, 'a nota fica', { anchor: 'start', cls: 'k-label' }),
        text(sideX + 12, P.Y(0.5) + 12, 'nesta faixa', { anchor: 'start', cls: 'k-label' })),
      L.phone ? g({},
        text(40, P.y1 + 76, 'toda tecla e fase: bins dela, 86% ou mais;', { anchor: 'start', cls: 'k-tick' }),
        text(40, P.y1 + 94, 'os outros do teclado, até cerca de 16%', { anchor: 'start', cls: 'k-tick' })) : '',
      g({}, (L.phone
        ? [[40, P.y1 + 124], [40, P.y1 + 146], [40, P.y1 + 168]]
        : [[60, 500], [270, 500], [500, 500]]).map(([lx, ly], i) => [
        legendRow(lx, ly, rect(lx + 4, ly - 7, 12, 14, { cls: 'k-bar' }), 'bin do teclado'),
        legendRow(lx, ly, rect(lx + 4, ly - 7, 12, 14, { cls: 'l12-faint-bar' }), 'claro: não conferido'),
        legendRow(lx, ly, tri(lx + 10, ly, 5, 'l12-dot-soft'), 'um tom do teclado'),
      ][i])),
      text(L.phone ? 40 : 60, L.phone ? P.y1 + 196 : 528, L.phone ? 'só os bins 20 e 34 passam da nota' : 'dos oito bins do teclado, só o 20 e o 34 passam da nota de corte', { anchor: 'start', cls: 'k-note-accent' }),
    ];
  };

  const circleBins = L => {
    const A = L.phone ? { cx: 180, cy: 150, R: 96 } : { cx: 180, cy: 180, R: 112 };
    const B = L.phone ? { cx: 160, cy: 470, R: 92 } : { cx: 490, cy: 180, R: 104 };
    const P = (C, a, r = C.R) => [C.cx + r * cosd(a), C.cy - r * sind(a)];
    const keyBins = [18, 20, 22, 24, 31, 34, 38, 42];
    return [
      text(A.cx, A.cy - A.R - 34, 'N = 8: um bin a cada 45°', { cls: 'k-name' }),
      rim(A.cx, A.cy, A.R, 14),
      range(0, 7).map(kk => {
        const [x, y] = P(A, 45 * kk), [lx, ly] = P(A, 45 * kk, A.R + 18);
        return g({}, circle(x, y, 6, { cls: kk > 4 ? 'l12-ring' : 'l12-dot' }), text(lx, ly + 4, String(kk), { cls: 'k-num' }));
      }),
      text(A.cx + A.R - 8, A.cy - 10, '0 Hz', { anchor: 'end', cls: 'k-tick' }),
      text(A.cx - A.R + 8, A.cy - 10, '4.000 Hz', { anchor: 'start', cls: 'k-tick' }),
      text(A.cx, A.cy + 32, 'vazios: espelhos', { cls: 'k-tick' }),
      text(A.cx, A.cy + 48, 'dos bins 3 a 1', { cls: 'k-tick' }),
      text(B.cx, B.cy - B.R - 34, 'N = 205: os oito bins do teclado', { cls: 'k-name' }),
      rim(B.cx, B.cy, B.R, 14),
      range(0, 204).map(kk => circle(...P(B, 360 * kk / 205), 1.3, { cls: 'l12-dot-soft' })),
      keyBins.map(kk => circle(...P(B, 360 * kk / 205), 4.5, { cls: 'l12-dot-accent' })),
      line(...P(B, 360 * 21 / 205, B.R + 6), ...P(B, 360 * 21 / 205, B.R + 22), { cls: 'l12-vec-soft' }),
      line(...P(B, 360 * 36 / 205, B.R + 6), ...P(B, 360 * 36 / 205, B.R + 22), { cls: 'l12-vec-soft' }),
      text(P(B, 360 * 21 / 205, B.R + 26)[0], P(B, 360 * 21 / 205, B.R + 26)[1] + 4, 'fileiras 18–24', { anchor: 'start', cls: 'k-num-accent' }),
      text(P(B, 360 * 36 / 205, B.R + 26)[0], P(B, 360 * 36 / 205, B.R + 26)[1] - 2, 'colunas 31–42', { anchor: 'start', cls: 'k-num-accent' }),
      text(B.cx + B.R - 8, B.cy + 18, '0 Hz', { anchor: 'end', cls: 'k-tick' }),
      text(L.phone ? 180 : 355, L.phone ? 612 : 352, L.phone ? 'o bin k fica em 360° × k ÷ N' : 'o bin k fica em 360° × k ÷ N, começando em 0 Hz, à direita', { cls: 'k-note-accent' }),
    ];
  };

  return [
    { name: 'keypad', w: 720, h: 336, phone: { w: 360, h: 304 }, css: CSS,
      title: 'Uma tecla é um tom de fileira mais um tom de coluna',
      desc: 'Um teclado de 4 por 4. Os quatro tons das fileiras, 697, 770, 852 e 941 Hz, descem pela esquerda; os quatro tons das colunas, 1.209, 1.336, 1.477 e 1.633 Hz, ficam no alto. A tecla 5 está onde a fileira de 770 Hz encontra a coluna de 1.336 Hz.',
      caption: 'Cada fileira tem um tom grave, e cada coluna, um tom agudo. A tecla 5 toca ao mesmo tempo o tom da sua fileira, 770 Hz, e o da sua coluna, 1.336 Hz.',
      body: (k, L) => keypad(L) },
    { name: 'test-tone', w: 720, h: 420, phone: { w: 360, h: 740 }, steps: 6, notes: ["A gravação, e um tom de teste de 2.000 Hz para comparar.", "Multiplique os dois, amostra por amostra.", "Nenhum produto fica abaixo de zero, então a soma chega a 4.", "Agora a mesma gravação contra um tom de teste de 1.000 Hz.", "Só os produtos das amostras 0 e 4 não são zero.", "Um cancela o outro, então a soma é 0."], css: CSS,
      title: 'Multiplique por um tom de teste e some',
      desc: 'À esquerda: a gravação 1, 0, menos 1, 0, repetida, vezes o tom de teste de 2.000 Hz, dá os produtos 1, 0, 1, 0, repetidos, com soma 4. À direita: a mesma gravação vezes o tom de teste de 1.000 Hz dá 1 na amostra 0, menos 1 na amostra 4 e zero nas outras, com soma 0.',
      caption: 'Em cima: a gravação. No meio: o tom de teste. Embaixo: o produto dos dois em cada amostra. Contra 2.000 Hz, todo produto é positivo ou zero, e a soma é 4. Contra 1.000 Hz, o +1 da amostra 0 encontra o −1 da amostra 4, e a soma é 0.',
      body: (k, L) => testTone(L) },
    { name: 'hidden-tone', w: 720, h: 360, phone: { w: 360, h: 560 }, css: CSS,
      title: 'O tom que se escondeu',
      desc: 'A gravação 0, 1, 0, menos 1, repetida, um tom de 2.000 Hz um quarto de volta atrasado, contra o tom de teste de 2.000 Hz, 1, 0, menos 1, 0. Todo produto é zero. Duas rodas mostram por quê: na amostra 0, o ponto da gravação está embaixo, com sombra 0, e o ponto do teste está à direita; na amostra 1, o ponto da gravação está à direita e o do teste está em cima, com sombra 0.',
      caption: 'O mesmo tom de 2.000 Hz, um quarto de volta atrasado, contra o tom de teste de 2.000 Hz. Em toda amostra, um dos dois pontos está no alto ou embaixo da roda, onde a sombra esquerda-direita é zero, então todo produto é zero.',
      body: (k, L) => hiddenTone(L) },
    { name: 'shadows', w: 720, h: 380, phone: { w: 360, h: 600 }, css: CSS,
      title: 'Três começos, um comprimento só',
      desc: 'À esquerda: uma roda com três pontos de partida, à direita, 45 graus abaixo dela e embaixo. À direita: para cada um, a caminhada do começo ao fim como uma seta só, terminando em (4; 0), (2,83; menos 2,83) e (0; menos 4), todas num círculo tracejado de raio 4.',
      caption: 'Cada caminhada, desenhada como uma seta só do começo ao fim, aponta para onde o ponto do tom começou, e as três medem 4.',
      body: (k, L) => shadows(L) },
    { name: 'sample-arrow', w: 720, h: 280, phone: { w: 360, h: 680 }, css: CSS,
      title: 'A seta de uma amostra',
      desc: 'Três passos. Um: a roda de teste de 2.000 Hz na amostra 1, girada 90 graus para trás, no sentido horário, aponta para baixo. Dois: uma amostra de 0,7 dá uma seta de comprimento 0,7 para baixo. Três: uma amostra de menos 0,7 vira a seta para cima.',
      caption: 'A roda de teste dá a direção, a amostra dá o comprimento, e uma amostra negativa vira a seta para o lado oposto.',
      body: (k, L) => sampleArrow(L) },
    { name: 'unspin', w: 720, h: 380, phone: { w: 360, h: 720 }, css: CSS,
      title: 'Acumula ou dá a volta',
      desc: 'À esquerda: contra a roda de teste na velocidade do tom, as oito setas de 0,5 da seta direta apontam para a direita e se acumulam numa caminhada de comprimento 4, a semelhança; a seta espelhada vai e volta e termina onde começou. À direita: contra uma roda de teste de 1.000 Hz, os passos da seta direta giram 45 graus por amostra e voltam ao começo, semelhança 0.',
      caption: 'Primeiro: na velocidade do tom, os passos da seta direta se alinham numa caminhada de N ÷ 2 = 4, enquanto a seta espelhada vai e volta e termina no começo. Depois: em outra velocidade, as setas fazem a volta até o começo. A semelhança é a distância entre o começo e o fim da caminhada.',
      body: (k, L) => unspin(L) },
    { name: 'mirror-arrows', w: 720, h: 450, phone: { w: 360, h: 444 }, steps: 4, notes: ["Na amostra 0, as duas meias setas apontam para a direita e param no 1.", "Uma amostra depois, cada uma girou 45°, para lados opostos.", "Na amostra 2, uma aponta para cima e a outra para baixo, e elas param no 0.", "Amostra após amostra, os pontos de parada desenham o cosseno."], css: CSS,
      title: 'Um tom real são duas meias setas',
      desc: 'Três instantes de um tom de 1.000 Hz, n = 0, 1 e 2, mais lento que o tom de 2.000 Hz do texto, para os giros ficarem fáceis de acompanhar. A meia seta direta gira 45 graus por amostra no sentido anti-horário, e a meia seta espelhada, colocada na ponta dela, gira 45 graus no horário. Juntas, elas sempre param no eixo horizontal, em 1,00; 0,71 e 0,00, que são as amostras do cosseno desenhado embaixo.',
      caption: 'Um tom de 1.000 Hz, 45° por amostra. Cada instante mostra a seta direta (cheia) e a espelhada (pontilhada), uma na ponta da outra. Elas sempre param no eixo horizontal, e esse ponto é a amostra: 1,00; 0,71; 0,00, desenhando o cosseno embaixo.',
      body: (k, L) => mirrorArrows(L) },
    { name: 'polygon', w: 720, h: 360, phone: { w: 360, h: 640 }, css: CSS,
      title: 'Voltas inteiras se cancelam exatamente',
      desc: 'À esquerda: a seta direta do tom de 2.000 Hz contra a roda de teste de 1.000 Hz: oito setas, de 45 em 45 graus, fecham um octógono regular e terminam onde começaram. À direita: um tom de 2.500 Hz contra a roda de teste de 2.000 Hz: as oito setas das amostras não se fecham, e a seta do começo ao fim tem comprimento 2,80.',
      caption: 'Primeiro: a diferença é de uma volta inteira, então as oito setas fecham um octógono e a caminhada termina no começo. Depois: entre 2.500 Hz e a roda de 2.000 Hz, a diferença não é um número inteiro de voltas, e a caminhada para a 2,80 de onde começou.',
      body: (k, L) => polygon(L) },
    { name: 'bin-wheels', w: 720, h: 220, phone: { w: 360, h: 392 }, steps: 2, notes: ["Cinco rodas, com os números das amostras nos lugares onde cada uma para.", "Na amostra 8, todos os pontos voltam para onde começaram."], css: CSS,
      title: 'Rodas de teste que dão voltas inteiras',
      desc: 'Cinco rodas de teste para um bloco de 8 amostras, girando para trás, no sentido horário, e dando 0, 1, 2, 3 e 4 voltas: 0, 1.000, 2.000, 3.000 e 4.000 Hz. Cada roda marca onde o ponto para nas amostras de 0 a 7. Os pontos andam juntos, e na amostra 8 todas as rodas voltam ao começo.',
      caption: 'Para N = 8, as rodas que dão de 0 a 4 voltas inteiras no bloco, todas girando para trás, no sentido horário, como qualquer roda de teste. Os números dizem quais amostras caem em cada parada. Na amostra 8, todos os pontos voltam para onde começaram.',
      body: (k, L) => binWheels(L) },
    { name: 'dft-bars', w: 720, h: 330, phone: { w: 360, h: 600 }, css: CSS,
      title: 'A DFT da gravação de 2.000 Hz',
      desc: 'Gráfico de barras com as oito semelhanças da gravação 1, 0, menos 1, 0, repetida: 4 nos bins 2 e 6, zero nos outros. Os bins de 5 a 7 passam do limite de Nyquist e são o espelho dos bins de 3 a 1; o bin 6 está hachurado. Ao lado, a roda de teste do bin 6: girar 270 graus para trás cai no mesmo lugar que girar 90 graus para a frente.',
      caption: 'As oito semelhanças. O bin 2 guarda o tom; o bin 6 (hachurado) guarda o espelho dele, porque girar 270° para trás por amostra cai no mesmo lugar que girar 90° para a frente.',
      body: (k, L) => dftBars(L) },
    { name: 'bins', w: 720, h: 374, phone: { w: 360, h: 438 }, css: CSS,
      title: 'Blocos mais compridos aproximam os bins',
      desc: 'Três eixos, para blocos de 8, 40 e 100 amostras. Os riscos marcam os bins; os quatro tons de fileira, 697, 770, 852 e 941 Hz, cada um com um marcador diferente, se ligam ao bin mais próximo. Com 8, os quatro dividem o bin 1; com 40, os de 770 e 852 Hz dividem o bin 4; com 100, cada um tem o seu bin, sem bin vazio entre eles.',
      caption: 'Cada eixo é um tamanho de bloco: os bins são os riscos, e os quatro tons de fileira se ligam ao bin mais próximo. Com 100 amostras, cada tom de fileira tem um bin só dele, mas sem bin vazio entre eles.',
      body: (k, L) => binsFig(L) },
    { name: 'spill', w: 720, h: 340, phone: { w: 360, h: 340 }, css: CSS,
      title: 'Quanto um bin recebe',
      desc: 'Curva da fração que um bin recebe conforme a distância até o tom, de 0 a 3 bins: 100% em 0, cerca de 64% a meio bin, cerca de 21% a 1,5 bin, cerca de 13% a 2,5 bins e 0% nas distâncias de bins inteiros. Zonas sombreadas: o próprio bin, a no máximo meio bin, e um rival depois de um bin vazio, a pelo menos 1,5 bin.',
      caption: 'O bin do próprio tom está a no máximo meio bin, então recebe cerca de 64% ou mais. Um rival depois de um bin vazio está a pelo menos 1,5 bin e recebe cerca de 21% desse tom.',
      body: (k, L) => spill(L) },
    { name: 'key5-bars', w: 720, h: 540, phone: { w: 360, h: 640 }, css: CSS,
      title: 'Como ler a tecla 5',
      desc: 'Em cima: as 205 amostras do bipe da tecla 5. Embaixo: as semelhanças dos bins 15 a 45, em fração de 102,5. O bin 20 chega a 90% e o bin 34 chega a 92%; os bins 19 e 21 recebem 32% e 20% de respingo. Um traço interrompido marca a nota de corte de 25%. Dos oito bins do teclado, só o 20 e o 34 passam dela. Os bins que o detector não confere aparecem mais claros.',
      caption: 'A tecla 5 em amostras e em bins. Dos oito bins do teclado (cheios), só o 20 e o 34 passam da nota de corte de 25%. As barras claras, como o respingo nos bins 19 e 35, são bins que o detector nunca confere, então rival quer dizer outro bin do teclado.',
      body: (k, L) => key5Bars(L) },
    { name: 'circle-bins', w: 720, h: 370, phone: { w: 360, h: 630 }, css: CSS,
      title: 'Os bins ficam no círculo unitário',
      desc: 'À esquerda: o círculo unitário com oito pontos igualmente espaçados para N = 8, o bin 0 em 0 Hz à direita, o bin 4 em 4.000 Hz à esquerda e os bins de 5 a 7 como círculos vazios na metade de baixo, como espelhos. À direita: o mesmo círculo com 205 pontos para N = 205, com os oito bins do teclado, de 18 a 24 e de 31 a 42, em destaque.',
      caption: 'A DFT lê a transformada z em N pontos igualmente espaçados no círculo unitário, com o bin k em 360° × k ÷ N.',
      body: (k, L) => circleBins(L) },
  ];
};
