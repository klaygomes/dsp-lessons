export default k => {
  const { g, line, path, rect, circle, text, masked, plot, axes, curve, stems, step, fmt, cosd, sind, range } = k;
  const FS = 8000, M = '−';
  const gainAt = (r, f) => {
    const w = 2 * Math.PI * f / FS, r2 = r * r;
    return ((1 + r2) / 2) * Math.abs(2 * Math.cos(w)) / Math.hypot(1 + r2 * Math.cos(2 * w), r2 * Math.sin(2 * w));
  };
  const peakAt = f => { const w = 2 * Math.PI * f / FS; return 0.2123 / Math.hypot(1 + 0.81 * Math.cos(2 * w), 0.81 * Math.sin(2 * w)); };
  const decayN = r => Math.log(0.01) / Math.log(r);
  const edge = (r, level, side) => {
    let lo = side < 0 ? 0 : 2000, hi = side < 0 ? 2000 : 4000;
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, gm = gainAt(r, m); if ((side < 0) === (gm > level)) lo = m; else hi = m; }
    return (lo + hi) / 2;
  };
  const bandwidth = r => edge(r, Math.SQRT1_2, 1) - edge(r, Math.SQRT1_2, -1);
  const respond = (x, r) => { const b = (1 + r * r) / 2, y = []; x.forEach((v, n) => y.push(b * (v + (n >= 2 ? x[n - 2] : 0)) - (n >= 2 ? r * r * y[n - 2] : 0))); return y; };
  const click = len => range(0, len - 1).map(n => (n ? 0 : 1));
  const hz = f => Math.round(f).toLocaleString('pt-BR');
  const r2 = v => Math.round(v * 100) / 100;
  const poly = (pts, o = {}) => path(pts.map(([x, y], i) => `${i ? 'L' : 'M'}${r2(x)} ${r2(y)}`).join(''), o);

  const SERIES = {
    0.9: { cls: 'r7-s90', shape: 'circle', name: 'raio 0,90' },
    0.95: { cls: 'r7-s95', shape: 'square', name: 'raio 0,95' },
    0.98: { cls: 'r7-s98', shape: 'triangle', name: 'raio 0,98' },
  };
  const mark = (shape, x, y, o = {}) => {
    const { cls = 'r7-m', size = 4.5 } = o;
    if (shape === 'square') return rect(x - size + 0.5, y - size + 0.5, 2 * size - 1, 2 * size - 1, { cls });
    if (shape === 'triangle') return path(`M${r2(x)} ${r2(y - size - 1)}L${r2(x + size + 0.5)} ${r2(y + size - 0.5)}L${r2(x - size - 0.5)} ${r2(y + size - 0.5)}Z`, { cls });
    return circle(x, y, size, { cls });
  };
  const keyRow = (x, y, items, o = {}) => {
    const { dx = 220, dy = 22, cols = items.length, slug } = o;
    return g({}, items.map(([kind, label, extra = {}], i) => {
      const lx = x + (i % cols) * dx, ly = y + Math.floor(i / cols) * dy;
      let sw;
      if (kind === 'hatch') sw = rect(lx + 2, ly - 9, 18, 14, { fill: `url(#${slug}-hatch)`, cls: 'k-bar-hatch' });
      else if (kind === 'outline') sw = rect(lx + 2, ly - 9, 18, 14, { cls: 'r7-outline' });
      else if (kind === 'dot') sw = circle(lx + 11, ly - 2, 5, { cls: 'k-stem-dot' });
      else if (kind === 'bar') sw = rect(lx + 2, ly - 9, 18, 14, { cls: extra.cls || 'k-bar' });
      else if (kind === 'stem') sw = g({}, line(lx + 11, ly + 5, lx + 11, ly - 8, { cls: extra.cls || 'k-stem' }), mark(extra.shape || 'circle', lx + 11, ly - 8, { cls: extra.mcls || 'k-stem-dot', size: 4 }));
      else if (kind === 'cross') sw = g({}, poleX(lx + 11, ly - 2, 5));
      else sw = g({}, line(lx, ly - 2, lx + 26, ly - 2, { cls: kind }), extra.shape ? mark(extra.shape, lx + 13, ly - 2, { size: 4 }) : '');
      return g({}, sw, text(lx + 34, ly + 2, label, { anchor: 'start', cls: 'k-label' }));
    }));
  };
  const poleX = (x, y, s = 6, cls = 'r7-pole') => g({}, line(x - s, y - s, x + s, y + s, { cls }), line(x - s, y + s, x + s, y - s, { cls }));
  const zeroO = (x, y, s = 5.5) => circle(x, y, s, { cls: 'r7-zero' });
  const bracketH = (x1, x2, y, o = {}) => {
    const { cls = 'r7-bracket', tick = 6 } = o;
    return g({}, line(x1, y, x2, y, { cls }), line(x1, y - tick, x1, y + tick, { cls }), line(x2, y - tick, x2, y + tick, { cls }));
  };
  const bracketV = (x, y1, y2, o = {}) => {
    const { cls = 'r7-bracket', tick = 5 } = o;
    return g({}, line(x, y1, x, y2, { cls }), line(x - tick, y1, x + tick, y1, { cls }), line(x - tick, y2, x + tick, y2, { cls }));
  };
  const zeroDots = (P, ns, rr = 2.2) => g({}, ns.map(n => circle(P.X(n), P.Y(0), rr, { cls: 'k-stem-dot' })));
  const ringStems = (P, ys, from, o = {}) => stems(P, ys.map((v, n) => [n, v]).filter(([n, v]) => n >= from && Math.abs(v) > 1e-9), { dot: o.dot ?? 3.5, ...o });

  const css = `
.k-fig .r7-s90 { stroke: var(--ink); stroke-width: 2; fill: none; }
.k-fig .r7-s95 { stroke: var(--ink); stroke-width: 2; stroke-dasharray: 9 3 2 3; fill: none; }
.k-fig .r7-s98 { stroke: var(--ink); stroke-width: 2.2; stroke-dasharray: 0.5 4; stroke-linecap: round; fill: none; }
.k-fig .r7-m { fill: var(--ink); stroke: var(--paper); stroke-width: 1; }
.k-fig .r7-m-accent { fill: var(--accent); stroke: var(--paper); stroke-width: 1; }
.k-fig .r7-m-hollow { fill: var(--paper); stroke: var(--ink); stroke-width: 1.6; }
.k-fig .r7-pole { stroke: var(--ink); stroke-width: 2.2; stroke-linecap: round; }
.k-fig .r7-zero { fill: var(--paper); stroke: var(--ink); stroke-width: 2; }
.k-fig .r7-rim { stroke: var(--ink-soft); stroke-width: 1.2; fill: none; }
.k-fig .r7-bracket { stroke: var(--ink); stroke-width: 1.4; fill: none; }
.k-fig .r7-bracket-accent { stroke: var(--accent); stroke-width: 1.8; fill: none; }
.k-fig .r7-result { stroke: var(--accent); stroke-width: 2.5; fill: none; }
.k-fig .r7-result-dot { fill: var(--accent); }
.k-fig .r7-shade { fill: var(--paper-2); }
.k-fig .r7-click { stroke: var(--ink); stroke-width: 4.5; }
.k-fig .r7-spiral { stroke: var(--ink); stroke-width: 1.6; fill: none; }
.k-fig .r7-drop { stroke: var(--ink-soft); stroke-width: 1.2; stroke-dasharray: 2 3; }
.k-fig .r7-env { stroke: var(--ink-soft); stroke-width: 1.5; stroke-dasharray: 6 5; fill: none; }
.k-fig .r7-level { stroke: var(--ink-soft); stroke-width: 1; stroke-dasharray: 3 4; }
.k-fig .r7-hatch-line { stroke: var(--accent); stroke-width: 1.5; }
.k-fig .r7-span { fill: var(--ink-soft); opacity: 0.35; }
.k-fig .r7-answer { fill: var(--input-soft); stroke: var(--input); stroke-width: 1.2; }
.k-fig .r7-turn { stroke: var(--ink-soft); stroke-width: 1.6; fill: none; }
.k-fig .r7-head-soft { fill: var(--ink-soft); }
.k-fig .r7-outline { fill: var(--paper); stroke: var(--ink); stroke-width: 1.8; }
.k-fig .r7-plate { fill: var(--paper-2); }
.k-fig .r7-softline { stroke: var(--ink-soft); stroke-width: 1.8; fill: none; }
.k-fig .r7-op { font-family: var(--font-body); font-weight: 500; font-size: 26px; fill: var(--ink); }
`;

  const meter = L => {
    const ph = L.phone;
    const [A, B] = ph
      ? [plot({ x: 48, y: 70, w: 282, h: 120, xs: [0, 4000], ys: [0, 1.15] }), plot({ x: 48, y: 290, w: 282, h: 120, xs: [0, 4000], ys: [0, 1.15] })]
      : [plot({ x: 60, y: 70, w: 270, h: 150, xs: [0, 4000], ys: [0, 1.15] }), plot({ x: 420, y: 70, w: 270, h: 150, xs: [0, 4000], ys: [0, 1.15] })];
    const after = f => {
      const w = 2 * Math.PI * f / FS, re = 1 + 0.81 * Math.cos(2 * w), im = -0.81 * Math.sin(2 * w), d = re * re + im * im;
      const nr = 0.905 * (1 + Math.cos(2 * w)), ni = -0.905 * Math.sin(2 * w);
      return Math.hypot((nr * re + ni * im) / d - 0.905, (ni * re - nr * im) / d);
    };
    const ticks = [[0, '0'], [2000, '2.000'], [4000, '4.000 Hz']];
    const pts = range(0, 240).map(i => [B.X(4000 * i / 240), B.Y(after(4000 * i / 240))]);
    return [
      [A, B].map(P => g({}, axes(P, { xTicks: ticks, yTicks: [[1, '100%'], [0, '0']], zero: false }), text(P.x0 - 40, P.y0 - 12, 'tamanho, comparado com o estalo', { anchor: 'start', cls: 'k-tick' }))),
      text(A.x0 - 40, A.y0 - 34, 'o estalo que entra', { anchor: 'start', cls: 'k-name' }),
      text(B.x0 - 40, B.y0 - 34, 'o que sai logo depois dele', { anchor: 'start', cls: 'k-name' }),
      line(A.x0, A.Y(1), A.x1, A.Y(1), { cls: 'k-curve-soft' }),
      path(`M${r2(B.x0)} ${r2(B.Y(0))}` + pts.map(([x, y]) => `L${r2(x)} ${r2(y)}`).join('') + `L${r2(B.x1)} ${r2(B.Y(0))}Z`, { fill: `url(#${L.slug}-hatch)`, cls: 'r7-hatch-line' }),
      text(B.X(2250), B.Y(0.8), 'um pico fino', { anchor: 'start', cls: 'k-note-accent' }),
      ph ? keyRow(30, 470, [['k-curve-soft', 'o estalo: todos os tons iguais'], ['hatch', 'o que soa depois do estalo']], { cols: 1, slug: L.slug })
        : keyRow(80, 282, [['k-curve-soft', 'o estalo: todos os tons iguais'], ['hatch', 'o que soa depois do estalo']], { dx: 300, slug: L.slug }),
    ];
  };

  const splitZero = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 30, y: 60, w: 316, h: 230, xs: [-3.7, 7.5], ys: [-0.3, 1.25] }) : plot({ x: 60, y: 60, w: 630, h: 220, xs: [-2.2, 8.5], ys: [-0.3, 1.25] });
    const x0 = P.X(0), bw = ph ? 20 : 26, last = ph ? 7 : 8;
    const ring = [0, 0, 0.172, 0, -0.139, 0, 0.113, 0, -0.091];
    const ax = x0 + bw / 2 + 12;
    return [
      axes(P, { xTicks: range(0, last).map(n => [n, n ? String(n) : ph ? '0' : 'n = 0']), yTicks: [[0, '0']] }),
      ph ? text(P.x0 + 8, P.y1 + 18, 'n', { anchor: 'start', cls: 'k-tick' }) : '',
      text(P.x0, 30, 'y[n]: a resposta do notch a um estalo', { anchor: 'start', cls: 'k-name' }),
      rect(x0 - bw / 2, P.Y(1.1173), bw, P.Y(0) - P.Y(1.1173), { cls: 'r7-outline' }),
      rect(x0 - bw / 2, P.Y(1.1173), bw, P.Y(0.905) - P.Y(1.1173), { fill: `url(#${L.slug}-hatch)`, cls: 'k-bar-hatch' }),
      k.arrow(L.slug, [[ax, P.Y(1.1173)], [ax, P.Y(0.905) - 2]], { tone: 'accent' }),
      circle(x0, P.Y(0.905), 5, { cls: 'k-stem-dot' }),
      text(x0 - bw / 2 - 10, P.Y(1.1173) + 4, 'estalo: 1,117', { anchor: 'end', cls: 'k-num' }),
      text(x0 - bw / 2 - 10, P.Y(0.905) + 16, 'saída: 0,905', { anchor: 'end', cls: 'k-num' }),
      text(ax + 8, (P.Y(1.1173) + P.Y(0.905)) / 2 + 4, ph ? '−0,212: começo' : 'o som que fica começa: −0,212', { anchor: 'start', cls: 'k-num-accent' }),
      zeroDots(P, range(1, last).filter(n => n % 2)),
      stems(P, ring.map((v, n) => [n, v]).filter(([n]) => n >= 2 && n % 2 === 0 && n <= last), { cls: 'k-stem-accent', dot: 4.5, labels: v => fmt(v, 3), labelCls: ph ? 'k-tick' : 'k-num' }),
      bracketH(P.X(2) - 6, P.X(last) + 6, P.Y(0.42), { tick: 5 }),
      text((P.X(2) + P.X(last)) / 2, P.Y(0.42) - 12, ph ? 'só o som que fica' : 'de n = 2 em diante: só o som que fica', { cls: 'k-label' }),
      ph ? keyRow(24, 350, [['outline', 'o estalo atravessando'], ['hatch', 'o som que começa, da realimentação'], ['stem', 'só o som que fica', { cls: 'k-stem-accent', mcls: 'k-stem-accent-dot' }], ['dot', 'uma amostra da saída']], { cols: 1, slug: L.slug })
        : keyRow(60, 336, [['outline', 'o estalo atravessando'], ['hatch', 'o som que começa, da realimentação'], ['stem', 'só o som que fica', { cls: 'k-stem-accent', mcls: 'k-stem-accent-dot' }], ['dot', 'uma amostra da saída']], { cols: 2, dx: 330, slug: L.slug }),
    ];
  };

  const clickRing = L => {
    const ph = L.phone, last = ph ? 24 : 40;
    const P = ph ? plot({ x: 40, y: 70, w: 305, h: 200, xs: [-1, last + 0.6], ys: [-0.2, 0.3] }) : plot({ x: 60, y: 70, w: 630, h: 210, xs: [-1, last + 0.6], ys: [-0.2, 0.3] });
    const y = respond(click(last + 1), 0.9);
    const pace = (n, d0) => d0 + n * 0.11;
    const top = P.y0 - 6;
    const stemAt = n => g({ anim: { k: 'in', d: pace(n, 0.6), len: 0.25 } }, n % 2 ? zeroDots(P, [n]) : stems(P, [[n, y[n]]], { dot: 3.5 }));
    const half = ph ? 12 : 16;
    return [
      axes(P, { xTicks: range(0, last, ph ? 6 : 10).map(n => [n, n ? String(n) : 'n = 0']), yTicks: [[0.2, '0,2'], [0, '0'], [-0.2, `${M}0,2`]] }),
      step(4, 'o contorno tracejado: o som que fica conserva 0,9 do tamanho por amostra, ou 0,81 de uma amostra diferente de zero até a próxima',
        g({ anim: { k: 'in', d: pace(last, 0.9), len: 0.8 } },
          curve(P, n => 0.172 * 0.9 ** (n - 2), { from: 2, to: last, cls: 'r7-env' }), curve(P, n => -0.172 * 0.9 ** (n - 2), { from: 4, to: last, cls: 'r7-env' }),
          masked(P.X(ph ? 13 : 22), P.Y(0.15), ph ? '× 0,81 a cada 2 amostras' : '× 0,9 por amostra: × 0,81 a cada 2 amostras', { cls: 'k-label', size: 12 }))),
      step(1, 'a amostra 0, o estalo mais o começo do som que fica, vale 0,905 e passa do alto da escala',
        g({}, line(P.X(0), P.Y(0), P.X(0), top, { cls: 'r7-click' }), rect(P.X(0) - 5, top - 5, 10, 10, { cls: 'r7-m-hollow' }),
          text(P.X(0) + 12, top - 8, ph ? '0,905: estalo + começo' : 'n = 0: 0,905, estalo + começo do som que fica (fora da escala)', { anchor: 'start', cls: 'k-num' }))),
      step(2, 'as primeiras amostras aparecem uma de cada vez: 0, 0,172, 0, −0,139, 0, 0,113',
        g({}, range(1, half).map(stemAt)),
        g({ anim: { k: 'in', d: pace(6, 0.6), len: 0.4 } }, text(P.X(2) + 8, P.Y(0.172) - 8, '0,172', { anchor: 'start', cls: 'k-num' }), text(P.X(4) + 9, P.Y(-0.139) + 16, `${M}0,139`, { anchor: 'start', cls: 'k-num' }),
          bracketH(P.X(2), P.X(5), P.y0 + 14, { tick: 4 }), text(P.X(5) + 8, P.y0 + 18, ph ? '2.000 Hz' : 'sobe, nada, desce, nada: 2.000 Hz', { anchor: 'start', cls: 'k-label' }))),
      step(3, 'o som continua, encolhendo a cada amostra', g({}, range(half + 1, last).map(stemAt))),
      ph ? keyRow(30, 340, [['r7-env', 'tracejado: o tamanho do som']], { slug: L.slug })
        : keyRow(80, 336, [['r7-env', 'tracejado: o tamanho do som, 0,172 × 0,9 por amostra, desde n = 2']], { slug: L.slug }),
    ];
  };

  const spiral = L => {
    const ph = L.phone;
    const cx = ph ? 180 : 190, cy = ph ? 175 : 200, R = ph ? 130 : 150;
    const S = ph ? plot({ x: 44, y: 476, w: 300, h: 160, xs: [-0.6, 16.6], ys: [-1.1, 1.1] }) : plot({ x: 410, y: 90, w: 285, h: 220, xs: [-0.6, 16.6], ys: [-1.1, 1.1] });
    const at = (rad, n) => [cx + R * rad ** n * cosd(90 * n), cy - R * rad ** n * sind(90 * n)];
    const trail = (rad, to, cls) => poly(range(0, to * 12).map(i => at(rad, i / 12)), { cls });
    const shadow = n => 0.9 ** n * cosd(90 * n);
    const dotAt = (n, d) => {
      const [x, y] = at(0.9, n), odd = n % 2 === 1;
      return g({ anim: { k: 'in', d, len: 0.3 } },
        odd ? line(x, y, cx, cy, { cls: 'r7-drop' }) : '',
        circle(x, y, n === 0 ? 5.5 : 3.8, { cls: 'r7-m' }),
        Math.abs(shadow(n)) > 1e-9 ? stems(S, [[n, shadow(n)]], { dot: 3.5 }) : zeroDots(S, [n]));
    };
    const pace = n => 0.4 + n * 0.32;
    const pole = at(0.9, 1);
    return [
      line(cx - R - 14, cy, cx + R + 14, cy, { cls: 'k-axis' }), line(cx, cy - R - 14, cx, cy + R + 14, { cls: 'k-grid' }),
      circle(cx, cy, R, { cls: 'r7-rim', fill: 'none' }),
      text(cx + R + 6, cy + 18, '1', { anchor: 'start', cls: 'k-tick' }),
      axes(S, { xTicks: [[0, 'n = 0'], [4, '4'], [8, '8'], [12, '12'], [16, '16']], yTicks: [[1, '1'], [-1, `${M}1`]] }),
      text(S.x0, S.y0 - 14, ph ? 'a sombra, amostra por amostra' : 'a sombra do ponto, amostra por amostra', { anchor: 'start', cls: 'k-name' }),
      step(1, 'o ponto começa na borda, com raio 1, e a sombra dele é 1',
        dotAt(0, 0.2), text(cx + R + 8, cy - 22, 'n = 0', { anchor: 'start', cls: 'k-tick' })),
      step(2, 'a cada amostra ele gira 90 graus e encolhe para 0,90: sombras 0, −0,81, 0, 0,656',
        g({}, range(1, 4).map(n => dotAt(n, pace(n)))),
        g({ anim: { k: 'in', d: pace(1), len: 0.5 } }, text(cx, cy + R + 34, 'por amostra: gira 90° e encolhe para 0,90', { cls: 'k-note' }))),
      step(3, 'ele continua descendo em espiral, e a sombra oscila cada vez menos',
        g({}, range(5, 16).map(n => dotAt(n, pace(n))))),
      step(4, 'o caminho do ponto, uma espiral rumo ao centro', g({ anim: { k: 'in', d: pace(16) + 0.2, len: 1.2 } }, trail(0.9, 16, 'r7-spiral'))),
      step(5, 'um polo com raio 0,98 faz uma espiral que encolhe muito mais devagar',
        g({ anim: { k: 'in', d: pace(16) + 1.8, len: 0.8 } }, trail(0.98, 8, 'r7-s98'))),
      poleX(pole[0], pole[1], 7),
      text(pole[0], cy - R - 24, 'polo: raio 0,90, em 90°', { cls: 'k-label' }),
      ph ? keyRow(40, 388, [['r7-spiral', 'raio 0,90'], ['r7-s98', 'raio 0,98: encolhe devagar']], { cols: 1, slug: L.slug })
        : keyRow(30, 410, [['r7-spiral', 'raio 0,90'], ['r7-s98', 'raio 0,98: encolhe devagar']], { dx: 140, slug: L.slug }),
    ];
  };

  const decayTime = L => {
    const ph = L.phone;
    const A = ph ? plot({ x: 54, y: 70, w: 290, h: 130, xs: [0, 8], ys: [0, 1] }) : plot({ x: 70, y: 70, w: 610, h: 140, xs: [0, 8], ys: [0, 1] });
    const Z = ph ? plot({ x: 54, y: 280, w: 290, h: 100, xs: [0, 8], ys: [0, 0.05] }) : plot({ x: 70, y: 268, w: 610, h: 100, xs: [0, 8], ys: [0, 0.05] });
    const env = t => 0.9 ** (8 * t), tc = decayN(0.9) / 8;
    const msTicks = range(0, 8, 2).map(t => [t, t === 8 ? '8 ms' : String(t)]);
    return [
      text(A.x0 - (ph ? 44 : 60), 30, ph ? 'tamanho, comparado com o começo (r = 0,90)' : 'o tamanho do som, comparado com o do começo (raio 0,90)', { anchor: 'start', cls: ph ? 'k-label' : 'k-name' }),
      axes(A, { yTicks: [[1, '100%'], [0.5, '50%'], [0, '0']], xTicks: [], zero: false }),
      rect(A.x0, A.Y(0.05), A.w, A.Y(0) - A.Y(0.05), { cls: 'r7-plate' }),
      line(A.x0, A.Y(0), Z.x0, Z.y0, { cls: 'k-grid' }), line(A.x1, A.Y(0), Z.x1, Z.y0, { cls: 'k-grid' }),
      rect(Z.x0, Z.y0, Z.w, Z.h, { cls: 'r7-plate' }),
      curve(A, env, { cls: 'r7-s90' }),
      mark('circle', A.X(10 / 8), A.Y(0.9 ** 10)), mark('circle', A.X(20 / 8), A.Y(0.9 ** 20)),
      text(A.X(10 / 8) + 12, A.Y(0.9 ** 10) - 12, '10 amostras: 0,35', { anchor: 'start', cls: 'k-num' }),
      text(A.X(20 / 8) + 12, A.Y(0.9 ** 20) - 14, '20 amostras: 0,12', { anchor: 'start', cls: 'k-num' }),
      text(A.x1, ph ? A.Y(0) + 16 : A.Y(0.05) - 6, ph ? 'sombreado: 0 a 5%, ampliado' : 'faixa sombreada, 0 a 5%: ampliada embaixo', { anchor: 'end', cls: 'k-tick' }),
      axes(Z, { yTicks: [[0.05, '5%'], [0.01, '1%']], xTicks: msTicks, zero: false }),
      text(Z.x0 - 8, Z.y1 + 4, '0', { anchor: 'end', cls: 'k-tick' }),
      range(0, 64, 16).map(n => text(Z.X(n / 8), Z.y1 + 34, n ? String(n) : 'n = 0', { cls: 'k-tick' })),
      text(Z.x1, Z.y1 + 52, ph ? 'em cima: ms; embaixo: amostras' : 'fileira de cima: ms depois do estalo; de baixo: amostras', { anchor: 'end', cls: 'k-tick' }),
      curve(Z, env, { from: 3.56, cls: 'r7-s90' }),
      line(Z.x0, Z.Y(0.01), Z.x1, Z.Y(0.01), { cls: 'r7-level' }),
      line(Z.X(tc), Z.Y(0.01), Z.X(tc), Z.y1, { cls: 'r7-bracket-accent' }),
      mark('circle', Z.X(tc), Z.Y(0.01), { cls: 'r7-m-accent', size: 5 }),
      text(ph ? Z.X(0.15) : Z.X(tc) + 10, Z.Y(0.03), ph ? '1% em 43,7 amostras' : '1% em 43,7 amostras = 5,5 ms', { anchor: 'start', cls: 'k-num-accent' }),
      ph ? text(Z.X(0.15), Z.Y(0.03) + 16, '= 5,5 ms', { anchor: 'start', cls: 'k-num-accent' }) : '',
    ];
  };

  const poleGaps = L => {
    const ph = L.phone;
    const zx = ph ? 130 : 140, zy = ph ? 80 : 90, S = 1200;
    const P = ph ? plot({ x: 44, y: 390, w: 296, h: 170, xs: [0, 32], ys: [0, 1] }) : plot({ x: 360, y: 80, w: 330, h: 200, xs: [0, 32], ys: [0, 1] });
    const rim = poly(range(-30, 30).map(i => { const dx = i * 4; return [zx + dx, zy + S - Math.sqrt(S * S - dx * dx)]; }), { cls: 'r7-rim' });
    const radii = [0.9, 0.95, 0.98];
    const off = [34, 66, 98];
    return [
      text(ph ? 20 : 30, 40, 'o alto do círculo unitário, ampliado', { anchor: 'start', cls: 'k-name' }),
      rim, line(zx, zy - 14, zx, zy + 150, { cls: 'k-grid' }),
      zeroO(zx, zy), text(zx - 12, zy - 10, 'zero na borda', { anchor: 'end', cls: 'k-label' }),
      radii.map((r, i) => g({},
        poleX(zx, zy + (1 - r) * S, 5.5),
        text(zx - 12, zy + (1 - r) * S + 4, `polo ${fmt(r)}`, { anchor: 'end', cls: 'k-num' }),
        line(zx + 8, zy + (1 - r) * S, zx + off[i] - 4, zy + (1 - r) * S, { cls: 'k-grid' }),
        bracketV(zx + off[i], zy, zy + (1 - r) * S, { cls: SERIES[r].cls, tick: 4 }),
        mark(SERIES[r].shape, zx + off[i], zy + (1 - r) * S + 14, { size: 4 }),
        text(zx + off[i], zy + (1 - r) * S + 34, fmt(1 - r), { cls: 'k-num' }))),
      text(zx + 50, zy + 182, 'distância até o círculo: 1 − raio', { cls: 'k-label' }),
      axes(P, { yTicks: [[1, '100%'], [0, '0']], xTicks: [[0, '0'], [10, '10'], [20, '20 ms']], zero: false }),
      text(P.x0, P.y0 - 14, ph ? 'tamanho, comparado com o começo' : 'o tamanho do som, comparado com o do começo', { anchor: 'start', cls: ph ? 'k-label' : 'k-name' }),
      radii.map(r => g({},
        curve(P, t => r ** (8 * t), { cls: SERIES[r].cls, n: 320 }),
        line(P.X(decayN(r) / 8), P.y1, P.X(decayN(r) / 8), P.y1 + 26, { cls: 'k-grid' }),
        mark(SERIES[r].shape, P.X(decayN(r) / 8), P.y1, { size: 4.5 }),
        text(P.X(decayN(r) / 8) + (r === 0.9 ? -4 : r === 0.98 && ph ? 6 : 4), P.y1 + 40, `${fmt(decayN(r) / 8, 1)} ms`, { anchor: r === 0.9 || (r === 0.98 && ph) ? 'end' : 'start', cls: 'k-num' }))),
      text(P.x1, P.y1 + 60, ph ? 'marcas: onde cada um chega a 1%' : 'marcas no eixo: onde cada um chega a 1%', { anchor: 'end', cls: 'k-tick' }),
      ph ? keyRow(30, 300, radii.map(r => [SERIES[r].cls, `polo com ${SERIES[r].name}`, { shape: SERIES[r].shape }]), { cols: 1, slug: L.slug })
        : keyRow(330, 400, radii.map(r => [SERIES[r].cls, SERIES[r].name.replace('raio ', ''), { shape: SERIES[r].shape }]), { dx: 110, slug: L.slug }),
      ph ? '' : text(330, 380, 'raio do polo:', { anchor: 'start', cls: 'k-label' }),
      ph ? text(180, 690, 'metade da distância, mais ou menos o dobro', { cls: 'k-note' }) : text(170, 316, 'mais perto, som mais longo:', { cls: 'k-note' }),
      ph ? '' : text(170, 340, 'metade da distância, mais ou menos o dobro', { cls: 'k-note' }),
    ];
  };

  const whineOn = L => {
    const ph = L.phone, first = ph ? -2 : -3, last = ph ? 12 : 20;
    const X0 = ph ? 70 : 120, W = ph ? 280 : 570;
    const row = (y, h, ys) => plot({ x: X0, y, w: W, h, xs: [first - 0.5, last + 0.5], ys });
    const A = row(54, 64, [-1.15, 1.15]), B = row(156, 64, [-1.15, 1.15]), C = row(320, 120, [-1, 1]);
    const ns = range(first, last);
    const x = n => (n < 0 ? 0 : cosd(90 * n));
    const y = respond(range(0, last).map(n => x(n)), 0.9);
    const pts = (P, f) => ns.map(n => [n, f(n)]);
    const drawRow = (P, f, opts = {}) => g({}, zeroDots(P, ns.filter(n => Math.abs(f(n)) < 1e-9)), stems(P, pts(P, f).filter(([n, v]) => Math.abs(v) > 1e-9 && !(opts.skip || []).includes(n)), { dot: 3.5 }));
    const lab = (P, s) => text(X0 - 10, P.Y(0) + 4, s, { anchor: 'end', cls: 'k-label' });
    const nTicks = range(0, last, 4).map(n => [n, n ? String(n) : 'n = 0']);
    return [
      step(3, 'de n = 2 em diante, cada amostra e a de duas antes se anulam: o par de zeros remove o apito',
        g({ anim: { k: 'in', d: 2.4, len: 0.6 } }, rect(A.X(1.5), A.y0 - 6, A.X(last + 0.5) - A.X(1.5), B.y1 - A.y0 + 12, { cls: 'r7-plate' }),
          text(ph ? A.X(1.6) : A.X(1.7), B.y1 + 50, ph ? 'sombra: x[n] + x[n − 2] = 0' : 'sombreado: o par de zeros anula, x[n] + x[n − 2] = 0', { anchor: 'start', cls: 'k-label' }))),
      [0, 2].map(n => line(A.X(n), A.y0 - 6, A.X(n), C.y1, { cls: 'k-grid' })),
      axes(A, { xTicks: nTicks }),
      lab(A, ph ? 'x[n]' : 'x[n], apito'),
      step(1, 'o apito liga em n = 0: 1, 0, −1, 0, depois de um silêncio',
        drawRow(A, x, { skip: [0] }), g({}, stems(A, [[0, 1]], { cls: 'k-stem-accent', dot: 4.5 }))),
      step(2, 'a mesma fileira duas amostras atrasada, x[n − 2], não tem nada embaixo de n = 0',
        g({ anim: { k: 'in', d: 1.2, len: 0.6 } }, axes(B, { xTicks: nTicks }), lab(B, 'x[n − 2]'), drawRow(B, n => x(n - 2))),
        g({ anim: { k: 'in', d: 1.8, len: 0.6 } }, k.arrow(L.slug, [[A.X(0), A.Y(0) + 6], [A.X(0), B.Y(0) - 10]], { tone: 'accent' }),
          circle(B.X(0), B.Y(0), 6, { cls: 'k-ring-missing' }),
          text(A.X(0) - 10, B.Y(0) - 12, ph ? 'sem par' : 'sem par', { anchor: 'end', cls: 'k-note-accent' }))),
      step(5, 'o mesmo som que o do estalo: o tamanho conserva 0,9 por amostra',
        g({ anim: { k: 'in', d: 3.4 + last * 0.12, len: 0.8 } },
          curve(C, n => 0.905 * 0.9 ** n, { from: 0, to: last, cls: 'r7-env' }), curve(C, n => -0.905 * 0.9 ** n, { from: 2, to: last, cls: 'r7-env' }),
          text(C.x1, C.y0 - 16, ph ? 'tracejado: × 0,81 a cada 2 amostras' : 'o apito vaza e some. Tracejado: × 0,9 por amostra, × 0,81 a cada 2', { anchor: 'end', cls: 'k-label' }))),
      step(4, 'a saída: 0,905, −0,733, 0,594, −0,481, encolhendo para 0,81 a cada duas amostras',
        g({}, axes(C, { xTicks: nTicks }), lab(C, ph ? 'y[n]' : 'y[n], saída'), range(0, last).map(n => g({ anim: { k: 'in', d: 3.2 + n * 0.12, len: 0.25 } }, Math.abs(y[n]) < 1e-9 ? zeroDots(C, [n]) : stems(C, [[n, y[n]]], { dot: 3.5 })))),
        g({ anim: { k: 'in', d: 3.4, len: 0.5 } }, text(C.X(0) + 8, C.Y(0.905) - 2, '0,905', { anchor: 'start', cls: 'k-num' }), text(C.X(2) + 8, C.Y(-0.733) + 12, `${M}0,733`, { anchor: 'start', cls: 'k-num' }))),
    ];
  };

  const bandwidthFig = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 50, y: 126, w: 290, h: 190, xs: [1500, 2500], ys: [0, 1.05] }) : plot({ x: 70, y: 120, w: 610, h: 190, xs: [1500, 2500], ys: [0, 1.05] });
    const e9 = [edge(0.9, Math.SQRT1_2, -1), edge(0.9, Math.SQRT1_2, 1)], e98 = [edge(0.98, Math.SQRT1_2, -1), edge(0.98, Math.SQRT1_2, 1)];
    const by9 = P.y0 - 26, by98 = P.y0 - 62, l = Math.SQRT1_2;
    return [
      axes(P, { yTicks: [[1, '100%'], [l, '71%'], [0, '0%']], xTicks: ph ? [[1500, '1.500'], [2000, '2.000 Hz'], [2500, '2.500']] : [[1500, '1.500'], [1750, '1.750'], [2000, '2.000'], [2250, '2.250'], [2500, '2.500 Hz']], zero: false }),
      text(P.x0, 26, ph ? 'o que o notch deixa passar' : 'quanto o notch deixa passar, perto do apito', { anchor: 'start', cls: 'k-name' }),
      line(P.x0, P.Y(l), P.x1, P.Y(l), { cls: 'r7-level' }),
      curve(P, f => gainAt(0.9, f), { cls: 'r7-s90', n: 600 }),
      curve(P, f => gainAt(0.98, f), { cls: 'r7-s98', n: 600 }),
      e9.map(f => g({}, line(P.X(f), P.Y(l) - 8, P.X(f), by9 + 6, { cls: 'r7-drop' }), mark('circle', P.X(f), P.Y(l)))),
      e98.map(f => g({}, line(P.X(f), P.Y(l) - 8, P.X(f), by98 + 6, { cls: 'r7-drop' }), mark('triangle', P.X(f), P.Y(l)))),
      bracketH(P.X(e9[0]), P.X(e9[1]), by9, { cls: 'r7-s90' }),
      bracketH(P.X(e98[0]), P.X(e98[1]), by98, { cls: 'r7-s98' }),
      text(P.X(e9[1]) + 12, by9 + 4, ph ? '266 Hz' : '266 Hz: de 1.867 a 2.133 Hz', { anchor: 'start', cls: 'k-num' }),
      text(P.X(e98[1]) + 12, by98 + 4, ph ? '51 Hz' : '51 Hz: de 1.974,3 a 2.025,7 Hz', { anchor: 'start', cls: 'k-num' }),
      ph ? keyRow(30, 380, [['r7-s90', 'polo com raio 0,90', { shape: 'circle' }], ['r7-s98', 'polo com raio 0,98', { shape: 'triangle' }], ['r7-level', 'a marca dos 71%']], { cols: 1, slug: L.slug })
        : keyRow(90, 362, [['r7-s90', 'polo com raio 0,90', { shape: 'circle' }], ['r7-s98', 'polo com raio 0,98', { shape: 'triangle' }], ['r7-level', 'a marca dos 71%']], { dx: 200, slug: L.slug }),
    ];
  };

  const tradeOff = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 56, y: 56, w: 284, h: 230, xs: [0, 30], ys: [0, 600] }) : plot({ x: 90, y: 50, w: 590, h: 240, xs: [0, 30], ys: [0, 600] });
    const rs = range(0, 200).map(i => 0.8 + 0.18 * i / 200);
    const pt = r => [P.X(decayN(r) / 8), P.Y(bandwidth(r))];
    const dots = [0.8, 0.85, 0.9];
    const place = { 0.8: [10, -2, 'start'], 0.85: [10, -2, 'start'], 0.9: [10, -8, 'start'] };
    return [
      axes(P, { yTicks: [[600, '600'], [400, '400'], [200, '200'], [0, '0']], xTicks: [[0, '0'], [10, '10'], [20, '20'], [30, '30 ms']], zero: false, grid: true }),
      text(P.x0 - (ph ? 46 : 60), P.y0 - 20, 'largura de banda, Hz, desde 0', { anchor: 'start', cls: 'k-tick' }),
      text(P.x1, P.y1 + 40, 'tempo de decaimento, ms, desde 0', { anchor: 'end', cls: 'k-tick' }),
      poly(rs.map(pt), { cls: 'r7-s90' }),
      dots.map(r => { const [x, y] = pt(r), [dx, dy, a] = place[r]; return g({}, mark('circle', x, y, { size: 5 }), text(x + dx, y + dy, fmt(r), { anchor: a, cls: 'k-num' })); }),
      text(P.X(ph ? 8 : 9), P.Y(500), ph ? 'largura (Hz) × decaimento (s)' : 'de 0,80 para cima: largura (Hz) × decaimento (s) ≈ 1,46', { anchor: 'start', cls: ph ? 'k-label' : 'k-note' }),
      ph ? text(P.X(8), P.Y(500) + 18, '≈ 1,46, de raio 0,80 para cima', { anchor: 'start', cls: 'k-label' }) : '',
      text(P.X(ph ? 8 : 12), P.Y(ph ? 340 : 440), ph ? '0,90: 266 × 0,00546 = 1,45' : 'em 0,90: 266 Hz × 0,00546 s = 1,45', { anchor: 'start', cls: 'k-num' }),
      text(P.X(ph ? 11 : 12), P.Y(ph ? 235 : 370), ph ? 'números: raio do polo' : 'o número de cada ponto é o raio do polo', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const halfTurn = L => {
    const ph = L.phone, cx = ph ? 180 : 300, cy = ph ? 160 : 170, R = ph ? 120 : 130;
    const at = n => [cx + R * 0.9 ** n * cosd(90 * n), cy - R * 0.9 ** n * sind(90 * n)];
    const [ax, ay] = at(2), [bx, by] = at(4);
    const arcPts = range(0, 24).map(i => { const t = 2.12 + 1.76 * i / 24; return [cx + R * 0.9 ** t * cosd(90 * t), cy - R * 0.9 ** t * sind(90 * t)]; });
    const [hx, hy] = arcPts[arcPts.length - 1], [px, py] = arcPts[arcPts.length - 3], ang = Math.atan2(hy - py, hx - px);
    const head = path(`M${r2(hx)} ${r2(hy)}L${r2(hx - 9 * Math.cos(ang) + 4.5 * Math.sin(ang))} ${r2(hy - 9 * Math.sin(ang) - 4.5 * Math.cos(ang))}L${r2(hx - 9 * Math.cos(ang) - 4.5 * Math.sin(ang))} ${r2(hy - 9 * Math.sin(ang) + 4.5 * Math.cos(ang))}Z`, { cls: 'r7-head-soft' });
    const arc = g({}, poly(arcPts.slice(0, -1), { cls: 'r7-turn' }), head);
    const ly = cy + R + (ph ? 28 : 30);
    return [
      line(cx - R - 14, cy, cx + R + 14, cy, { cls: 'k-axis' }), line(cx, cy - R - 10, cx, cy + R + 10, { cls: 'k-grid' }),
      circle(cx, cy, R, { cls: 'r7-rim', fill: 'none' }),
      step(1, 'duas amostras atrás, em n − 2, o ponto estava com raio 0,81, à esquerda: sombra −0,81',
        circle(ax, ay, 6, { cls: 'r7-m-hollow' }), masked(ax + 10, ay - 16, 'n − 2: 0,81', { anchor: 'start', cls: 'k-num', size: 12 })),
      step(2, 'meia volta depois e encolhido para 0,81, em n, o ponto está à direita, em 0,656',
        g({ anim: { k: 'in', d: 0.8, len: 1.0 } }, arc, text(cx + 14, cy + R * 0.4, 'meia volta', { anchor: 'start', cls: 'k-label' })),
        g({ anim: { k: 'in', d: 2, len: 0.5 } }, circle(bx, by, 6, { cls: 'r7-m' }), masked(bx - 10, by - 16, 'n: 0,656', { anchor: 'end', cls: 'k-num', size: 12 }),
          text(cx, cy - R - 22, 'meia volta e 0,9 × 0,9 = 0,81 do tamanho', { cls: 'k-note' }))),
      step(3, 'então a sombra nova é a antiga vezes −0,81',
        g({ anim: { k: 'in', d: 2.8, len: 0.6 } },
          line(ax, cy + 8, ax, ly - 8, { cls: 'r7-drop' }), line(bx, cy + 8, bx, ly - 8, { cls: 'r7-drop' }),
          k.arrow(L.slug, [[ax + 6, ly], [bx - 6, ly]], { tone: 'accent' }),
          masked((ax + bx) / 2, ly + 4, '× −0,81', { cls: 'k-num-accent', size: 13 }),
          text(ax, ly + 26, `sombra ${M}0,81`, { cls: 'k-num' }), text(bx, ly + 26, 'sombra 0,656', { cls: 'k-num' }))),
    ];
  };

  const clickMinusRing = L => {
    const ph = L.phone;
    const tN = 12, ys = [-0.3, 1.25];
    const cl = n => (n ? 0 : 1.1173), h = n => cl(n) - spPlot(n);
    const spPlot = n => 0.2123 * (n % 2 ? 0 : (-0.81) ** (n / 2));
    const layout = ph
      ? i => ({ t: plot({ x: 56, y: 88 + i * 175, w: 270, h: 100, xs: [-0.6, tN + 0.6], ys }), f: plot({ x: 56, y: 660 + i * 175, w: 270, h: 100, xs: [0, 4000], ys: [0, 1.25] }) })
      : i => ({ t: plot({ x: 70 + i * 225, y: 80, w: 175, h: 110, xs: [-0.6, tN + 0.6], ys }), f: plot({ x: 70 + i * 225, y: 280, w: 175, h: 110, xs: [0, 4000], ys: [0, 1.25] }) });
    const L0 = layout(0), L1 = layout(1), L2 = layout(2);
    const tStems = (P, fn, o = {}) => g({}, zeroDots(P, range(0, tN).filter(n => Math.abs(fn(n)) < 1e-9), 1.8), stems(P, range(0, tN).map(n => [n, fn(n)]).filter(([, v]) => Math.abs(v) > 1e-9), { dot: 3, ...o }));
    const fx = [[0, '0'], [2000, '2.000'], [4000, '4.000']];
    const hatchPeak = P => {
      const pts = range(0, 200).map(i => [P.X(4000 * i / 200), P.Y(peakAt(4000 * i / 200))]);
      return path(`M${r2(P.x0)} ${r2(P.Y(0))}` + pts.map(([x, y]) => `L${r2(x)} ${r2(y)}`).join('') + `L${r2(P.x1)} ${r2(P.Y(0))}Z`, { fill: `url(#${L.slug}-hatch)`, cls: 'r7-hatch-line' });
    };
    const head = (Lx, s) => text(ph ? 20 : Lx.t.x0, Lx.t.y0 - (ph ? 18 : 30), s, { anchor: 'start', cls: 'k-name' });
    const fHead = (Lx, s) => (ph ? text(20, Lx.f.y0 - 18, s, { anchor: 'start', cls: 'k-name' }) : '');
    const tAxes = (Lx, i) => axes(Lx.t, { xTicks: [[0, 'n = 0'], [12, '12']], yTicks: i === 0 || ph ? [[1, '1']] : [] });
    const fAxes = Lx => axes(Lx.f, { xTicks: fx, yTicks: [[1.1173, '1,117'], [0, '0']], zero: false });
    const op = (Lx, s) => text(ph ? 20 : Lx.t.x0 - 25, ph ? Lx.t.y0 - 44 : Lx.t.Y(0.4) + 8, s, { anchor: ph ? 'start' : 'middle', cls: 'r7-op' });
    return [
      ph ? g({}, text(20, 26, 'no tempo: subtraia amostra por amostra', { anchor: 'start', cls: 'k-label' }),
          text(20, 586, 'em tons, de 0 a 4.000 Hz', { anchor: 'start', cls: 'k-label' }),
          text(20, 606, 'o que se subtrai são as setas, não as alturas', { anchor: 'start', cls: 'k-note-accent' }))
        : g({}, text(20, L0.t.y0 - 52, 'no tempo: amostras de n = 0 a 12, subtraídas uma a uma', { anchor: 'start', cls: 'k-label' }),
          text(20, L0.f.y0 - 52, 'em tons, de 0 a 4.000 Hz: o que se subtrai são as setas, não as alturas das curvas', { anchor: 'start', cls: 'k-label' })),
      step(1, 'o estalo de 1,117: uma amostra no tempo, uma reta nos tons',
        g({}, head(L0, ph ? 'o estalo, × 1,117' : 'o estalo, × 1,117'), tAxes(L0, 0), tStems(L0.t, cl)),
        g({}, fHead(L0, 'o estalo'), fAxes(L0), line(L0.f.x0, L0.f.Y(1.1173), L0.f.x1, L0.f.Y(1.1173), { cls: 'k-curve' }))),
      step(2, 'a espiral vezes 0,212: no tempo, uma sombra que some; nos tons, um pico estreito',
        g({ anim: { k: 'in', d: 1, len: 0.6 } }, head(L1, 'a espiral, × 0,212'), tAxes(L1, 1), tStems(L1.t, spPlot, { cls: 'k-stem-accent' })),
        g({ anim: { k: 'in', d: 1.4, len: 0.6 } }, fHead(L1, 'o som que fica'), fAxes(L1), hatchPeak(L1.f))),
      step(3, 'o notch: no tempo, o estalo menos a espiral; nos tons, o que sobra',
        g({ anim: { k: 'in', d: 2.4, len: 0.6 } }, op(L1, '−'), op(L2, '='), head(L2, 'o notch'), tAxes(L2, 2), tStems(L2.t, h)),
        g({ anim: { k: 'in', d: 2.8, len: 0.6 } }, fHead(L2, 'o notch'), fAxes(L2),
          line(L2.f.x0, L2.f.Y(1.1173), L2.f.x1, L2.f.Y(1.1173), { cls: 'r7-softline' }),
          curve(L2.f, f => gainAt(0.9, f), { cls: 'k-curve', n: 400 }))),
      step(4, 'em 2.000 Hz as duas setas são iguais, então não sobra nada',
        g({ anim: { k: 'in', d: 4, len: 0.6 } }, circle(L2.f.X(2000), L2.f.Y(0), 4.5, { cls: 'r7-m-hollow' }),
          text(L2.f.X(2000) + 10, L2.f.Y(0.62), '1,117', { anchor: 'start', cls: 'k-num' }), text(L2.f.X(2000) + 10, L2.f.Y(0.62) + 15, '− 1,117', { anchor: 'start', cls: 'k-num' }),
          text(L2.f.X(2000) + 10, L2.f.Y(0.62) + 30, '= 0', { anchor: 'start', cls: 'k-num' }))),
      ph ? keyRow(30, 1140, [['hatch', 'o som que fica, da realimentação'], ['r7-softline', 'a reta do estalo'], ['k-curve', 'o notch']], { cols: 1, slug: L.slug })
        : keyRow(70, 450, [['hatch', 'o som que fica, da realimentação'], ['r7-softline', 'a reta do estalo'], ['stem', 'a espiral, no tempo', { cls: 'k-stem-accent', mcls: 'k-stem-accent-dot' }], ['k-curve', 'o notch']], { dx: 330, cols: 2, slug: L.slug }),
    ];
  };

  const triangle = L => {
    const ph = L.phone, S = 900;
    const zoom = (zx, zy, a, gap, label, equal) => {
      const tx0 = zx - a * S;
      const rimY = xx => zy + S - Math.sqrt(S * S - (xx - zx) ** 2);
      const rimPts = range(0, 40).map(i => { const xx = tx0 - 26 + (zx + 40 - tx0 + 26) * i / 40; return [xx, rimY(xx)]; });
      const aPts = range(0, 20).map(i => { const xx = tx0 + (zx - tx0) * i / 20; return [xx, rimY(xx)]; });
      const tx = tx0, ty = rimY(tx0), py = zy + gap * S;
      const mx = (tx + zx) / 2, my = (ty + py) / 2;
      return g({},
        poly(rimPts, { cls: 'r7-rim' }),
        poly(aPts, { cls: 'r7-s90' }), line(zx, zy, zx, py, { cls: 'r7-s90' }), line(tx, ty, zx, py, { cls: 'k-line' }),
        path(`M${zx - 10} ${zy + 0.5}L${zx - 10} ${zy + 10.5}L${zx} ${zy + 10.5}`, { cls: 'r7-bracket' }),
        zeroO(zx, zy, 5), poleX(zx, py, 5.5), circle(tx, ty, 5, { cls: 'r7-m' }),
        text(zx + 10, zy - 8, 'zero', { anchor: 'start', cls: 'k-label' }),
        text(zx + 10, py + 5, 'polo', { anchor: 'start', cls: 'k-label' }),
        text(tx - 4, ty + 22, 'tom', { anchor: 'end', cls: 'k-label' }),
        text(zx + 10, (zy + py) / 2 + 4, '1 − r', { anchor: 'start', cls: 'k-num' }),
        text((tx + zx) / 2, Math.min(ty, zy) - 12, equal ? 'arco a = 1 − r' : 'arco a', { cls: 'k-num' }),
        masked(mx - 12, my + 14, 'até o polo', { anchor: 'end', cls: 'k-tick', size: 11 }),
        equal ? g({}, text(zx - 30, py + 34, 'zero: a, polo: √2 × a', { cls: 'k-num' }), text(zx - 30, py + 54, 'a ÷ (√2 × a) = 71%', { cls: 'k-num' }))
          : text(zx - 40, py + 40, label, { cls: 'k-note' }));
    };
    const inset = (cx, cy, R) => {
      const zs = [[cx, cy - R], [cx, cy + R]], poles = [[cx, cy - 0.9 * R], [cx, cy + 0.9 * R]], t = [cx + R * cosd(115), cy - R * sind(115)];
      return g({},
        line(cx - R - 10, cy, cx + R + 10, cy, { cls: 'k-axis' }), circle(cx, cy, R, { cls: 'r7-rim', fill: 'none' }),
        line(t[0], t[1], zs[1][0], zs[1][1], { cls: 'r7-drop' }),
        zs.map(([xx, yy]) => zeroO(xx, yy, 4.5)), poles.map(([xx, yy]) => poleX(xx, yy, 4.5)),
        circle(t[0], t[1], 4.5, { cls: 'r7-m' }), circle(cx + R, cy, 4.5, { cls: 'r7-m-hollow' }),
        text(cx + R - 8, cy - 10, '0 Hz', { anchor: 'end', cls: 'k-tick' }),
        text(cx, cy + R + 28, ph ? 'par longe: 2 ÷ 1,9 = 1,053' : 'longe: 2 ÷ 1,9 = 1,053', { cls: 'k-tick' }),
        text(cx, cy + R + 44, '0 Hz: 2 ÷ 1,81 = 1,105', { cls: 'k-tick' }),
        text(cx, cy + R + 60, '1,053 ÷ 1,105 ≈ 0,95,', { cls: 'k-tick' }),
        text(cx, cy + R + 76, 'que a gente toma por 1', { cls: 'k-tick' }));
    };
    if (ph) return [
      text(20, 30, 'perto do alto do círculo, ampliado', { anchor: 'start', cls: 'k-name' }),
      zoom(230, 80, 0.16, 0.1, 'um arco a pequeno qualquer', false),
      zoom(230, 270, 0.1, 0.1, '', true),
      text(180, 456, 'arco a ≈ ângulo a, em radianos', { cls: 'k-tick' }),
      line(20, 480, 340, 480, { cls: 'k-grid' }),
      text(20, 510, 'o círculo inteiro', { anchor: 'start', cls: 'k-name' }),
      inset(180, 590, 56),
    ];
    return [
      text(20, 30, 'perto do alto do círculo, ampliado', { anchor: 'start', cls: 'k-name' }),
      zoom(220, 90, 0.16, 0.1, 'um arco a pequeno qualquer', false),
      zoom(460, 90, 0.1, 0.1, '', true),
      text(280, 316, 'o arco a na borda ≈ o ângulo a, em radianos', { cls: 'k-tick' }),
      line(528, 40, 528, 320, { cls: 'k-grid' }),
      text(628, 30, 'o círculo inteiro', { cls: 'k-name' }),
      inset(628, 130, 62),
    ];
  };

  const drift = L => {
    const ph = L.phone;
    const R = ph ? 56 : 66, wy = ph ? 120 : 130, w1 = ph ? 95 : 140, w2 = ph ? 265 : 340;
    const snaps = [0, 20, 40, 60, 80];
    const ang = (f, n) => (360 * f * n / FS) % 360;
    const W1 = ph ? plot({ x: 40, y: 340, w: 280, h: 70, xs: [0, 1], ys: [-1.1, 1.1] }) : plot({ x: 70, y: 300, w: 280, h: 100, xs: [0, 1], ys: [-1.1, 1.1] });
    const W2 = ph ? plot({ x: 40, y: 460, w: 280, h: 70, xs: [9.5, 10.5], ys: [-1.1, 1.1] }) : plot({ x: 410, y: 300, w: 280, h: 100, xs: [9.5, 10.5], ys: [-1.1, 1.1] });
    const wheelBase = (cx, label) => g({}, line(cx - R - 10, wy, cx + R + 10, wy, { cls: 'k-axis' }), circle(cx, wy, R, { cls: 'r7-rim', fill: 'none' }), text(cx, wy - R - 34, label, { cls: 'k-name' }));
    const dotOn = (cx, a, cls = 'r7-m', shape = 'circle') => {
      const x = cx + R * cosd(a), y = wy - R * sind(a);
      return g({}, line(cx, wy, x, y, { cls: 'k-spoke-line' }), mark(shape, x, y, { cls, size: 5.5 }));
    };
    const counterX = ph ? 180 : 560, counterY = ph ? 238 : 120;
    const at2 = (n, cls) => {
      const a = ang(2050, n), x = w2 + (R + 16) * cosd(a), y = wy - (R + 16) * sind(a);
      return g({}, dotOn(w2, a, cls, 'triangle'), text(x, y + 4, String(n), { cls: 'k-num' }));
    };
    return [
      wheelBase(w1, '2.000 Hz'), wheelBase(w2, '2.050 Hz'),
      dotOn(w1, 0),
      text(w1, wy + R + 26, ph ? 'volta a cada 4' : 'volta a cada 4 amostras', { cls: 'k-tick' }),
      text(w2, wy + R + 40, ph ? 'números: a amostra' : 'números: em que amostra estava', { cls: 'k-tick' }),
      text(counterX, counterY, ph ? 'olhando a cada 20 amostras' : 'a cada 20 amostras', { cls: 'k-name' }),
      snaps.map((n, i) => step(i + 1, `amostra ${n}`, g({ anim: { k: 'in', d: i, len: 0.4 } }, at2(n, 'r7-m')))),
      step(6, 'as sombras: juntas no primeiro milissegundo, opostas perto de 10 ms',
        g({ anim: { k: 'in', d: 4.9, len: 0.8 } }, [[W1, 0, 'desde 0 ms: juntas'], [W2, 9.5, 'em 10 ms: opostas']].map(([P, t0, lab]) => g({},
          axes(P, { xTicks: [[t0, `${fmt(t0, t0 % 1 ? 1 : 0)}`], [t0 + 1, `${fmt(t0 + 1, (t0 + 1) % 1 ? 1 : 0)} ms`]], yTicks: [[1, '1'], [-1, `${M}1`]] }),
          curve(P, t => cosd(360 * 2000 * t / 1000), { cls: 'r7-s90', n: 200 }),
          curve(P, t => cosd(360 * 2050 * t / 1000), { cls: 'r7-s98', n: 200 }),
          text(P.x0, P.y0 - 12, lab, { anchor: 'start', cls: 'k-num' }))))),
      ph ? keyRow(40, 580, [['r7-s90', '2.000 Hz'], ['r7-s98', '2.050 Hz']], { dx: 150, slug: L.slug })
        : keyRow(140, 452, [['r7-s90', 'sombra de 2.000 Hz'], ['r7-s98', 'sombra de 2.050 Hz']], { dx: 240, slug: L.slug }),
    ];
  };

  const ninety = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 50, y: 116, w: 290, h: 190, xs: [1500, 2500], ys: [0, 1.05] }) : plot({ x: 70, y: 116, w: 610, h: 190, xs: [1500, 2500], ys: [0, 1.05] });
    const e = [edge(0.9, Math.SQRT1_2, -1), edge(0.9, Math.SQRT1_2, 1)], f90 = edge(0.9, 0.9, -1), f90r = edge(0.9, 0.9, 1), l = Math.SQRT1_2;
    const by = P.y0 - 24, b90 = P.y0 - 58;
    return [
      axes(P, { yTicks: [[0.9, '90%'], [l, '71%'], [0, '0%']], xTicks: ph ? [[1500, '1.500'], [2000, '2.000 Hz'], [2500, '2.500']] : [[1500, '1.500'], [1750, '1.750'], [2000, '2.000'], [2250, '2.250'], [2500, '2.500 Hz']], zero: false }),
      text(P.x0, 26, 'o notch com os polos em raio 0,90', { anchor: 'start', cls: 'k-name' }),
      line(P.x0, P.Y(l), P.x1, P.Y(l), { cls: 'r7-level' }), line(P.x0, P.Y(0.9), P.x1, P.Y(0.9), { cls: 'r7-level' }),
      curve(P, f => gainAt(0.9, f), { cls: 'r7-s90', n: 600 }),
      e.map(f => g({}, line(P.X(f), P.Y(l) - 8, P.X(f), by + 6, { cls: 'r7-drop' }), mark('circle', P.X(f), P.Y(l)))),
      bracketH(P.X(e[0]), P.X(e[1]), by),
      text(P.X(e[1]) + 12, by + 4, ph ? '266 Hz' : 'largura de banda: 266 Hz', { anchor: 'start', cls: 'k-num' }),
      line(P.X(f90), P.Y(0.9) - 8, P.X(f90), b90 + 6, { cls: 'r7-drop' }), line(P.X(2000), P.Y(0), P.X(2000), b90 + 6, { cls: 'r7-drop' }),
      mark('square', P.X(f90), P.Y(0.9), { size: 5 }), mark('square', P.X(f90r), P.Y(0.9), { cls: 'r7-m-hollow', size: 5 }),
      bracketH(P.X(f90), P.X(2000), b90),
      text(P.X(f90) - 10, b90 + 4, ph ? '1.728 Hz' : '90% em 1.728 Hz', { anchor: 'end', cls: 'k-num' }),
      text(P.X(2000) + 12, b90 + 4, ph ? 'a 272 Hz' : 'a 272 Hz do apito: mais ou menos uma largura', { anchor: 'start', cls: 'k-num' }),
      ph ? text(180, 362, '272 Hz: mais ou menos uma largura de banda', { cls: 'k-note' }) : '',
    ];
  };

  const radiusStrip = L => {
    const ph = L.phone;
    const x0 = ph ? 30 : 230, x1 = ph ? 340 : 690;
    const X = r => x0 + (r - 0.8) / 0.2 * (x1 - x0);
    const rows = ph ? [[96, 'som abaixo de 1% em até 4 ms', 0.8, 0.866], [176, '1.800 Hz com 90% ou mais', 0.926, 0.99], [256, '1.500 Hz com 90% ou mais', 0.816, 0.99]]
      : [[80, 'som abaixo de 1% em até 4 ms', 0.8, 0.866], [130, '1.800 Hz com 90% ou mais', 0.926, 0.99], [180, '1.500 Hz com 90% ou mais', 0.816, 0.99]];
    const axisY = ph ? 300 : 222;
    const bar = 16;
    return [
      text(20, 30, 'que raios de polo atendem cada pedido', { anchor: 'start', cls: 'k-name' }),
      rect(X(0.816), rows[0][0] - bar / 2 - 10, X(0.866) - X(0.816), rows[2][0] - rows[0][0] + bar + 20, { cls: 'r7-plate', rx: 3 }),
      rows.map(([y, label, a, b], i) => g({},
        rect(X(a), y - bar / 2, X(b) - X(a), bar, { cls: 'k-bar-soft' }),
        i === 0 ? path(`M${r2(X(0.8) - 2)} ${y - 7}L${r2(X(0.8) - 10)} ${y}L${r2(X(0.8) - 2)} ${y + 7}Z`, { cls: 'r7-head-soft' }) : '',
        ph ? masked(x0 + 4, y - bar / 2 - 8, label, { anchor: 'start', cls: 'k-label', size: 12 }) : text(x0 - 16, y + 4, label, { anchor: 'end', cls: 'k-label' }))),
      line(x0, axisY, x1, axisY, { cls: 'k-axis' }),
      [0.8, 0.85, 0.9, 0.95, 1].map(r => g({}, line(X(r), axisY, X(r), axisY + 5, { cls: 'k-axis' }), text(X(r), axisY + 20, fmt(r), { cls: 'k-tick' }))),
      text(x1, axisY + 40, ph ? 'raio do polo; as barras param antes de 1' : 'raio do polo, desde 0,80; as barras param antes de 1, onde nenhum polo é estável', { anchor: 'end', cls: 'k-tick' }),
      text(ph ? 180 : X(0.841), axisY + 66, 'os dois valem: de 0,816 até quase 0,866', { cls: 'k-note' }),
      bracketH(X(0.866), X(0.926), ph ? rows[1][0] : (rows[0][0] + rows[1][0]) / 2, { tick: 4 }),
      ph ? masked(X(0.896), rows[1][0] + 26, 'vão: nenhum atende', { cls: 'k-num', size: 12 })
        : text(X(0.874), rows[0][0] + 4, 'vão: nenhum atende os dois primeiros', { anchor: 'start', cls: 'k-num' }),
    ];
  };

  const fig = (name, size, title, desc, caption, body, notes) => ({ ...(notes && { notes }), name, w: 720, h: size[0], phone: { w: 360, h: size[1] }, title, desc, caption, steps: notes ? notes.length : 0, css: css.replace(/\n/g, ' ').trim(), eyebrow: 'Lição 7 · por quanto tempo um filtro fica soando', body: (kk, L) => body(L) });

  return [
    fig('meter', [310, 510], 'O medidor depois do estalo',
      'Dois painéis do medidor de frequências, de 0 a 4.000 Hz. O estalo que entra é uma reta em 100%. O que sai logo depois dele é um pico fino e hachurado, de 90% em 2.000 Hz, que cai para menos de 10% nas duas pontas.',
      'O estalo tem todos os tons em quantidades iguais. O que fica soando depois dele é quase um tom só, justamente o que o notch remove.', meter),
    fig('split-zero', [380, 440], 'A amostra 0 é o estalo mais o som que fica',
      'Em n = 0, a saída 0,905 é o estalo atravessando o filtro, 1,117, menos um pedaço hachurado de 0,212 pendurado no alto dele, o começo do som que fica. De n = 2 em diante, as amostras 0,172, −0,139 e 0,113 são só o som que fica.',
      'A primeira amostra da saída é a soma de duas coisas: o estalo atravessando o filtro e o comecinho do som que fica. Depois dela, só resta esse som.', splitZero),
    fig('click-ring', [360, 370], 'Um estalo, e o notch fica soando',
      'A resposta do notch a um estalo, de n = 0 a 40: a amostra 0 vale 0,905, depois as amostras pares alternam entre mais e menos, 0,172, −0,139, 0,113, com zeros no meio, dentro de um contorno tracejado que conserva 0,9 por amostra.',
      'Depois do estalo a saída não para de vez: sobe, nada, desce, nada, em 2.000 Hz, e a cada amostra o tamanho fica 0,9 do que era.', clickRing, ['A amostra 0 vale 0,905 e passa do alto da escala.', 'Depois sobe, nada, desce, nada: são 2.000 Hz.', 'Ele continua, um pouco menor a cada oscilação.', 'Tracejado: o tamanho conserva 0,9 por amostra.']),
    fig('spiral', [440, 680], 'No tempo, um par de polos é uma espiral',
      'Um ponto começa no círculo unitário com raio 1 e, a cada amostra, gira 90 graus e encolhe para 0,9; a sombra horizontal dele é 1, 0, −0,81, 0, 0,656. Uma espiral pontilhada com raio 0,98 encolhe muito mais devagar.',
      'O giro por amostra é a altura do som que fica, e o quanto ele encolhe por amostra é o decaimento. Depois de uma amostra, o ponto está exatamente em cima do polo.', spiral, ['O ponto começa na borda. A sombra dele é 1.', 'A cada amostra, um quarto de volta e encolhe para 0,9. Sombras: 0, −0,81, 0, 0,656.', 'E assim por diante, oscilando cada vez menos.', 'Ligue os pontos, e aparece a espiral.', 'Um polo em 0,98 (pontilhado) se fecharia muito mais devagar.']),
    fig('decay-time', [440, 460], 'Tempo de decaimento: até chegar a 1%',
      'O tamanho do som com raio 0,9 cai de 100% como 0,9 elevado a n: 0,35 depois de 10 amostras e 0,12 depois de 20; na ampliação, ele cruza 1% em 43,7 amostras, 5,5 ms.',
      'O tempo de decaimento é o tempo que o som leva para cair a 1% do tamanho que tinha no começo. Com raio 0,9 são 43,7 amostras, ou 5,5 ms.', decayTime),
    fig('pole-gaps', [430, 710], 'Metade da distância, o dobro do tempo',
      'Polos em 0,90, 0,95 e 0,98 ficam 0,10, 0,05 e 0,02 abaixo do zero na borda; os sons deles caem a 1% em 5,5, 11,2 e 28,5 ms.',
      'Cada vez que o polo corta pela metade a distância até o círculo, o som dele dura mais ou menos o dobro.', poleGaps),
    fig('whine-on', [480, 480], 'O apito ligando também deixa um som',
      'O apito 1, 0, −1, 0 começa em n = 0; de n = 2 em diante cada amostra anula a de duas antes, mas a amostra de n = 0 não tem par, então a saída 0,905, −0,733, 0,594, −0,481 vaza e vai sumindo, 0,9 por amostra.',
      'De n = 2 em diante o par de zeros anula o apito exatamente. A primeira amostra não tinha com quem se anular, e a realimentação leva essa amostra adiante como um som que vai sumindo.', whineOn, ['O apito liga em n = 0.', 'Faça uma cópia duas amostras atrasada. Embaixo de n = 0 não tem nada.', 'De n = 2 em diante, as duas fileiras se anulam exatamente.', 'Mesmo assim saem 0,905, −0,733, 0,594, e assim por diante.', 'Tracejado: o mesmo enfraquecimento do som do estalo.']),
    fig('bandwidth', [390, 460], 'Largura de banda: a largura do notch em 71%',
      'O ganho do notch de 1.500 a 2.500 Hz com raio 0,90 (traço cheio) e 0,98 (pontilhada); ele cruza 71% em 1.867 e 2.133 Hz, a 266 Hz um do outro, e em 1.974,3 e 2.025,7 Hz, a 51 Hz um do outro.',
      'A largura de banda é a distância entre os dois tons que o notch deixa passar com 71%. Com os polos mais perto do círculo, o notch fica mais estreito.', bandwidthFig),
    fig('trade-off', [340, 340], 'Todo notch está na mesma curva',
      'Largura de banda em Hz contra tempo de decaimento em ms neste notch: uma curva só, descendo, com os raios de polo 0,80, 0,85 e 0,90 marcados, que vai de curto e largo até longo e estreito; a largura de banda vezes o tempo de decaimento fica entre 1,42 e 1,47 de raio 0,80 para cima.',
      'Escolha um raio de polo, e você escolhe um ponto desta curva. Um som curto pede um notch largo, e um notch estreito traz um som comprido.', tradeOff),
    fig('half-turn', [360, 360], 'Duas amostras atrás: meia volta antes, um pouco mais longe',
      'Na espiral de raio 0,9, o ponto de duas amostras atrás está em 0,81, à esquerda, com sombra −0,81; na amostra n ele está meia volta depois, em 0,656, à direita, então a sombra nova é a antiga vezes −0,81.',
      'Duas amostras são meia volta, o que põe um sinal de menos na sombra, e encolher duas vezes por 0,9 dá 0,81. Juntando, × −0,81, exatamente a regra da realimentação.', halfTurn, ['Duas amostras atrás, o ponto estava à esquerda: sombra −0,81.', 'Agora ele está meia volta adiante, e duas encolhidas mais perto do centro.', 'Então a sombra nova é a antiga × −0,81.']),
    fig('click-minus-ring', [500, 1200], 'O notch é um estalo menos um som que fica',
      'No tempo, um estalo de 1,117 menos a espiral vezes 0,212 dá a resposta do notch, 0,905, 0, 0,172. Nos tons, uma reta em 1,117 menos um pico estreito e hachurado que chega a 1,117 em 2.000 Hz deixa o notch, que desce a 0 em 2.000 Hz.',
      'No tempo, o estalo menos o som que fica, amostra por amostra. Nos tons, esse som só é grande perto de 2.000 Hz; ali ele tira tudo, seta menos seta.', clickMinusRing, ['O estalo: uma amostra no tempo, o mesmo tamanho em todos os tons.', 'O som que fica: uma sombra no tempo, um pico estreito nos tons.', 'O estalo menos o som que fica é o notch.', 'Em 2.000 Hz as duas setas são idênticas, então não sobra nada.']),
    fig('triangle', [340, 740], 'Perto do topo, um triângulo retângulo',
      'Ampliação do alto do círculo unitário: o zero na borda, o polo 1 − r abaixo dele e um tom a um pequeno arco a de distância formam um triângulo retângulo; quando a é igual a 1 − r, os catetos são iguais e a razão é 71%. No detalhe, o zero e o polo de baixo, a cerca de 2 e 1,9 de distância, junto com a comparação com 0 Hz, dão cerca de 0,95.',
      'Perto do apito só duas distâncias importam: até o zero de cima, que é mais ou menos a, e até o polo de cima, o lado comprido do triângulo.', triangle),
    fig('drift', [480, 610], 'Separar tons vizinhos leva tempo',
      'Duas rodas, de 2.000 Hz e 2.050 Hz, começam juntas; olhando a cada 20 amostras, o ponto de 2.050 Hz ganha 45 graus por vez e está 180 graus na frente na amostra 80, em 10 ms. As sombras, em duas janelas de 1 ms cada, estão juntas no começo e opostas perto de 10 ms.',
      'Dois tons separados por 50 Hz parecem iguais no começo. Só depois de 10 ms eles estão meia volta um do outro.', drift, ['Os dois pontos começam à direita.', 'Na amostra 20, o ponto de 2.050 Hz está 45° na frente.', 'Na 40, um quarto de volta na frente.', 'Na 60, 135° na frente.', 'Na amostra 80, depois de 10 ms, eles estão opostos.', 'As sombras: juntas no começo, opostas em 10 ms.']),
    fig('ninety', [350, 390], 'Onde o notch volta a 90%',
      'O notch com raio 0,90, de 1.500 a 2.500 Hz, com marcas em 71% e 90%: a largura de banda é de 266 Hz, e o ganho volta a 90% em 1.728 Hz, a 272 Hz do apito, mais ou menos uma largura de banda.',
      'Neste notch, um tom volta a 90% a mais ou menos uma largura de banda de distância do apito.', ninety),
    fig('radius-strip', [310, 400], 'A janela de raios',
      'Uma faixa de raios de polo de 0,80 a 1,00: som abaixo de 4 ms de 0,80 a 0,866, 1.800 Hz com 90% de 0,926 para cima, 1.500 Hz com 90% de 0,816 para cima; os dois primeiros não se encontram, e o primeiro e o terceiro se sobrepõem de 0,816 até quase 0,866.',
      'O primeiro pedido e o segundo nunca se encontram. O primeiro e o terceiro se sobrepõem numa janela curta.', radiusStrip),
  ];
};
