export default k => {
  const { line, path, rect, circle, text, plot, axes, curve, stems, step, fmt, hz, cosd, sind, range } = k;
  const M = '−';
  const g = (o, ...children) => { const { anim, ...rest } = o ?? {}; return k.g(rest, ...children); };
  const r2 = v => Math.round(v * 100) / 100;
  const pt = (cx, cy, R, a) => [cx + R * cosd(a), cy - R * sind(a)];

  const hann = (n, D) => 0.5 + 0.5 * Math.cos(Math.PI * n / (D + 1));
  const gainOf = (N, win, f) => {
    const D = (N - 1) / 2, w = 2 * Math.PI * f / 8000;
    let s = 0;
    for (let n = 1; n <= D; n += 2) s += 2 * (2 / (Math.PI * n)) * (win ? hann(n, D) : 1) * Math.sin(w * n);
    return s;
  };
  const ghostOf = G => Math.abs(1 - G) / (1 + G);
  const pct = (v, d = 2) => `${(v * 100).toFixed(d)}%`;

  const CSS = `
.k-fig .h-top { stroke: var(--ink); stroke-width: 2.4; stroke-linecap: round; }
.k-fig .h-mirror { stroke: var(--ink); stroke-width: 2.6; stroke-dasharray: 0.5 5; stroke-linecap: round; }
.k-fig .h-ref { stroke: var(--ink-soft); stroke-width: 1.5; stroke-dasharray: 6 4; }
.k-fig .h-res { stroke: var(--accent); stroke-width: 2.8; stroke-linecap: round; }
.k-fig .h-given { stroke: var(--input); stroke-width: 2.4; stroke-linecap: round; }
.k-fig .h-head { fill: var(--ink); }
.k-fig .h-head-open { fill: var(--paper); stroke: var(--ink); stroke-width: 1.6; stroke-linejoin: round; }
.k-fig .h-head-soft { fill: var(--ink-soft); }
.k-fig .h-head-accent { fill: var(--accent); }
.k-fig .h-head-input { fill: var(--input); }
.k-fig .h-circle { fill: none; stroke: var(--ink-soft); stroke-width: 1; }
.k-fig .h-bar-ref { fill: none; stroke: var(--ink-soft); stroke-width: 1.5; stroke-dasharray: 5 3; }
.k-fig .h-band { fill: var(--paper-2); stroke: var(--ink); stroke-width: 1.2; }
.k-fig .h-dotted { stroke: var(--ink); stroke-width: 2.2; stroke-dasharray: 0.5 4.5; stroke-linecap: round; fill: none; }
.k-fig .h-chip { fill: none; stroke: var(--ink-soft); stroke-width: 1.5; }
.k-fig .h-shadow { fill: var(--ink); }
.k-fig .h-shadow-soft { fill: var(--paper); stroke: var(--ink); stroke-width: 1.5; }
.k-fig .h-arc { stroke: var(--ink-soft); stroke-width: 1.2; fill: none; }
.k-fig .h-arc-input { stroke: var(--input); stroke-width: 1.6; fill: none; }
.k-fig .h-wedge { fill: var(--paper-2); }
.k-fig .h-collide { stroke: var(--accent); stroke-width: 2; }
.k-fig .h-lobe-left { fill: var(--accent-soft); stroke: var(--accent); stroke-width: 1.2; }
.k-fig .h-soft-stem { stroke: var(--ink-soft); stroke-width: 1.2; stroke-dasharray: 3 3; }
.k-fig .h-soft-dot { fill: var(--paper); stroke: var(--ink-soft); stroke-width: 1.3; }
.k-fig .h-hollow-dot { fill: var(--paper); stroke: var(--ink); stroke-width: 1.6; }
.k-fig .h-tick-label { font-family: var(--font-mono); font-size: 10px; fill: var(--ink-soft); }
`;

  const head = (x1, y1, x2, y2, len, half) => {
    const d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    const bx = x2 - ux * len, by = y2 - uy * len;
    return { bx, by, pts: `${r2(x2)},${r2(y2)} ${r2(bx - uy * half)},${r2(by + ux * half)} ${r2(bx + uy * half)},${r2(by - ux * half)}` };
  };
  const LINE = { top: 'h-top', mirror: 'h-mirror', ref: 'h-ref', res: 'h-res', given: 'h-given' };
  const HEAD = { top: 'h-head', mirror: 'h-head-open', ref: 'h-head-soft', res: 'h-head-accent', given: 'h-head-input' };
  const vec = (x1, y1, x2, y2, kind = 'top', o = {}) => {
    const big = kind === 'top' || kind === 'mirror' || kind === 'res';
    const h = head(x1, y1, x2, y2, big ? 11 : 9, big ? 5.5 : 4.5);
    return g(o, line(x1, y1, h.bx, h.by, { cls: LINE[kind] }), `<polygon class="${HEAD[kind]}" points="${h.pts}"/>`);
  };
  const polar = (cx, cy, len, a, kind, o) => { const [x, y] = pt(cx, cy, len, a); return vec(cx, cy, x, y, kind, o); };
  const arcD = (cx, cy, r, a0, a1) => {
    const [x0, y0] = pt(cx, cy, r, a0), [x1, y1] = pt(cx, cy, r, a1);
    return `M${r2(x0)} ${r2(y0)}A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 0 : 1} ${r2(x1)} ${r2(y1)}`;
  };
  const turnArc = (cx, cy, r, a0, a1, cls = 'h-arc', headCls = 'h-head-soft') => {
    const [x1, y1] = pt(cx, cy, r, a1), dir = a1 > a0 ? 1 : -1;
    const tx = -sind(a1) * dir, ty = -cosd(a1) * dir;
    const h = head(x1 - tx * 8, y1 - ty * 8, x1, y1, 7, 3.5);
    return g({}, path(arcD(cx, cy, r, a0, a1 - dir * 4), { cls }), `<polygon class="${headCls}" points="${h.pts}"/>`);
  };
  const wedge = (cx, cy, r, a0, a1) => {
    const [x0, y0] = pt(cx, cy, r, a0);
    return path(`M${cx} ${cy}L${r2(x0)} ${r2(y0)}${arcD(cx, cy, r, a0, a1).replace(/^M[^A]+/, '')}Z`, { cls: 'h-wedge' });
  };
  const ring = (cx, cy, r, axis = true) => g({}, axis ? line(cx - r - 14, cy, cx + r + 14, cy, { cls: 'k-axis' }) : '', circle(cx, cy, r, { cls: 'h-circle' }));
  const clipped = (P, fn, lim, step = 4, cls = 'k-curve') => {
    const pieces = []; let seg = [];
    for (let f = P.xs[0]; f <= P.xs[1] + 1e-9; f += step) {
      const v = fn(f);
      if (v > lim) { if (seg.length) { seg.push([f, lim]); pieces.push(seg); seg = []; } continue; }
      if (!seg.length && f > P.xs[0]) seg.push([f - step, lim]);
      seg.push([f, v]);
    }
    if (seg.length) pieces.push(seg);
    return path(pieces.map(sg => sg.map(([f, v], i) => `${i ? 'L' : 'M'}${r2(P.X(f))} ${r2(P.Y(v))}`).join('')).join(''), { cls });
  };
  const turnAt = (cx, cy, r0, o = {}) => ({ anim: { k: 'turn', r0: `${r0}deg`, steps: 24, ...o }, style: `transform-origin:${r2(cx)}px ${r2(cy)}px` });
  const sq = (x, y, s = 9, cls = 'h-shadow') => rect(x - s / 2, y - s / 2, s, s, { cls });

  const keyLine = (x, y, kind, label, o = {}) => {
    const w = o.w ?? 28;
    const mark = kind === 'hatch' ? rect(x, y - 10, 18, 13, { fill: `url(#${o.slug}-hatch)`, cls: 'k-bar-hatch' })
      : kind === 'bar' ? rect(x, y - 10, 18, 13, { cls: 'k-bar' })
      : kind === 'bar-ref' ? rect(x, y - 10, 18, 13, { cls: 'h-bar-ref' })
      : kind === 'band' ? rect(x, y - 10, 18, 13, { cls: 'h-band' })
      : kind === 'fill' ? rect(x, y - 10, 18, 13, { cls: 'k-fill' })
      : kind === 'stem' ? g({}, line(x + 9, y + 3, x + 9, y - 11, { cls: 'k-stem' }), circle(x + 9, y - 11, 3.5, { cls: 'k-stem-dot' }))
      : kind === 'stem-soft' ? g({}, line(x + 9, y + 3, x + 9, y - 11, { cls: 'h-soft-stem' }), circle(x + 9, y - 11, 3.5, { cls: 'h-soft-dot' }))
      : kind === 'square' ? sq(x + 9, y - 4)
      : kind === 'square-open' ? sq(x + 9, y - 4, 9, 'h-shadow-soft')
      : kind === 'curve' ? line(x, y - 4, x + w, y - 4, { cls: 'k-curve' })
      : kind === 'dotted' ? line(x, y - 4, x + w, y - 4, { cls: 'h-dotted' })
      : kind === 'dashed' ? line(x, y - 4, x + w, y - 4, { cls: 'h-ref' })
      : vec(x, y - 4, x + w, y - 4, kind);
    const dx = ['hatch', 'bar', 'bar-ref', 'band', 'fill', 'stem', 'stem-soft', 'square', 'square-open'].includes(kind) ? 26 : w + 8;
    return g({}, mark, text(x + dx, y, label, { anchor: 'start', cls: 'k-label' }));
  };

  const hatchBar = (P, f, v, slug, w = 18, o = {}) => rect(P.X(f) - w / 2, P.Y(v), w, P.Y(0) - P.Y(v), { fill: `url(#${slug}-hatch)`, cls: 'k-bar-hatch', ...o });
  const solidBar = (P, f, v, w = 18, o = {}) => rect(P.X(f) - w / 2, P.Y(v), w, P.Y(0) - P.Y(v), { cls: 'k-bar', ...o });
  const refBar = (P, f, v, w = 18, o = {}) => rect(P.X(f) - w / 2, P.Y(v), w, P.Y(0) - P.Y(v), { cls: 'h-bar-ref', ...o });
  const hzTicks = (list) => list.map(f => [f, hz(f)]);

  const split = (L) => {
    const ph = L.phone, x0 = ph ? 24 : 210, x1 = ph ? 336 : 690;
    const S = plot({ x: x0, y: 0, w: x1 - x0, h: 10, xs: [0, 4000], ys: [0, 1] });
    const rowY = ph ? [66, 120, 174] : [66, 106, 146], rh = ph ? 22 : 24;
    const rowLabel = (i, s) => ph ? text(x0, rowY[i] - 8, s, { anchor: 'start', cls: 'k-label' }) : text(x0 - 12, rowY[i] + rh / 2 + 4, s, { anchor: 'end', cls: 'k-label' });
    const band = (lo, hi, i, cls, extra = {}) => rect(S.X(lo), rowY[i], S.X(hi) - S.X(lo), rh, { cls, ...extra });
    const axisY = rowY[2] + rh + 14;
    const collide = S.X(1700);
    return [
      text(ph ? x0 : 24, ph ? 26 : 30, ph ? 'uma voz inteira, 300 a 3.400 Hz' : 'uma voz inteira, 300 a 3.400 Hz, vezes o mesmo tom de 300 Hz', { anchor: 'start', cls: 'k-name' }),
      rowLabel(0, 'voz, 300 a 3.400 Hz'), band(300, 3400, 0, 'h-bar-ref'),
      rowLabel(1, 'cópia boa, 600 a 3.700'), rowLabel(2, 'fantasma, 0 a 3.100'),
      step(1, 'a faixa da voz se divide: a cópia boa sobe 300 Hz e vai de 600 a 3.700, e o fantasma desce e vai de 0 a 3.100',
        g({ anim: { k: 'move', dx: S.X(300) - S.X(600), dy: rowY[0] - rowY[1], d: 3.2, len: 1.4 } }, band(600, 3700, 1, 'h-band')),
        g({ anim: { k: 'move', dx: S.X(300) - S.X(0), dy: rowY[0] - rowY[2], d: 3.2, len: 1.4 } }, band(0, 3100, 2, 'k-bar-hatch', { fill: `url(#${L.slug}-hatch)` }))),
      line(x0, axisY, x1, axisY, { cls: 'k-axis' }),
      [0, 1000, 2000, 3000, 4000].map(f => text(S.X(f), axisY + 16, hz(f), { cls: 'k-tick' })),
      text(x1, axisY + 32, 'Hz', { anchor: 'end', cls: 'k-tick' }),
      step(2, 'as duas se sobrepõem de 600 a 3.100 Hz; em 1.700 Hz o fantasma de 2.000 fica em cima da cópia boa de 1.400, e nenhum filtro separa os dois',
        g({ anim: { k: 'in', d: 5, len: 1 } },
          line(collide, rowY[1] - 6, collide, rowY[2] + rh + 6, { cls: 'h-collide' }),
          ph ? g({}, text(x0, axisY + 54, '1.700 Hz: a cópia boa de 1.400', { anchor: 'start', cls: 'k-label' }), text(x0, axisY + 72, 'e o fantasma de 2.000 caem juntos', { anchor: 'start', cls: 'k-label' }))
            : text(collide, axisY + 52, '1.700 Hz: a cópia boa de 1.400 e o fantasma de 2.000 caem juntos', { cls: 'k-label' }),
          text(ph ? 180 : 450, ph ? axisY + 104 : axisY + 86, 'nenhum filtro separa isso', { cls: 'k-note' }))),
    ];
  };

  const negTone = (L) => {
    const ph = L.phone, cx = ph ? 180 : 190, cy = ph ? 166 : 180, r = ph ? 96 : 120;
    const frame = (n, last) => {
      const h = r / 2, a = 45 * n, [tx, ty] = pt(cx, cy, h, a), [mx, my] = pt(cx, cy, h, -a), sx = cx + h * cosd(a);
      const num = n === 0 ? text(cx + h + 18, cy - 8, '0', { anchor: 'start', cls: 'k-tick' })
        : g({}, text(...pt(cx, cy, h + 14, a).map((v, i) => v + (i ? 4 : 0)), `n = ${n}`, { anchor: 'start', cls: 'k-tick' }), text(...pt(cx, cy, h + 14, -a).map((v, i) => v + (i ? 4 : 0)), `n = ${n}`, { anchor: 'start', cls: 'k-tick' }));
      const body = g({}, n ? line(tx, ty, sx, cy, { cls: 'k-guide' }) : '', n ? line(mx, my, sx, cy, { cls: 'k-guide' }) : '',
        polar(cx, cy, h, a, 'top'), polar(cx, cy, h, -a, 'mirror'), sq(sx, cy), num);
      return g({ anim: { k: 'in', d: n * 1.3, len: 0.5 } }, last ? body : g({ cls: 'k-faint', anim: { k: 'fade', o0: 1, d: (n + 1) * 1.3, len: 0.5 } }, body));
    };
    const Q = ph ? plot({ x: 46, y: 452, w: 290, h: 110, xs: [-0.5, 7.5], ys: [-1.1, 1.1] }) : plot({ x: 460, y: 100, w: 240, h: 150, xs: [-0.5, 7.5], ys: [-1.1, 1.1] });
    const cosPts = range(0, 7).map(n => [n, cosd(45 * n)]);
    return [
      ring(cx, cy, r),
      turnArc(cx, cy, 24, 6, 38), turnArc(cx, cy, 24, -6, -38),
      text(cx, cy - r - 34, '+1.000 Hz: +45° por amostra', { cls: 'k-label' }),
      text(cx, cy + r + 46, `${M}1.000 Hz: ${M}45° por amostra`, { cls: 'k-label' }),
      step(1, 'amostra 1: a seta direta girou 45 graus no sentido anti-horário, a espelhada 45 graus no horário; as sombras caem no mesmo lugar', frame(1, true)),
      step(2, 'as duas sombras de metade do tamanho, somadas amostra por amostra, dão o cosseno de 1.000 Hz inteiro: 1,000; 0,707; 0,000 e assim por diante',
        g({ anim: { k: 'in', d: 4.2, len: 1 } },
          text(Q.x0 - 30, Q.y0 - 24, ph ? 'sombras somadas: o tom de 1.000 Hz' : 'as duas sombras somadas, n = 0 a 7', { anchor: 'start', cls: 'k-name' }),
          axes(Q, { xTicks: range(0, 7).map(n => [n, n ? String(n) : 'n = 0']), yTicks: [[1, '1'], [-1, `${M}1`]] }),
          stems(Q, cosPts, { dot: 4 }))),
      ph ? g({}, keyLine(24, 356, 'top', 'seta direta, anti-horário', { w: 26 }), keyLine(24, 378, 'mirror', 'seta espelhada, horário', { w: 26 }), keyLine(24, 400, 'square', 'duas sombras, um lugar só'))
        : g({}, keyLine(460, 306, 'top', 'seta direta: anti-horário', { w: 26 }), keyLine(460, 330, 'mirror', 'seta espelhada: horário', { w: 26 }), keyLine(460, 354, 'square', 'duas sombras, um lugar só')),
    ];
  };

  const chipBoundary = (L) => {
    const ph = L.phone, A = k.arrow;
    if (ph) {
      const bx = 60, bw = 240;
      return [
        text(180, 30, 'da linha: um número por amostra', { cls: 'k-label' }),
        A(L.slug, [[180, 40], [180, 92]]),
        rect(24, 70, 312, 330, { cls: 'h-chip', rx: 8 }),
        text(40, 92, 'dentro do chip', { anchor: 'start', cls: 'k-name' }),
        k.box(bx, 108, bw, 60, { name: 'criar uma seta', sub: 'como: depois do laboratório' }),
        A(L.slug, [[180, 168], [180, 202]]),
        text(196, 190, 'dois números', { anchor: 'start', cls: 'k-tick' }),
        k.box(bx, 206, bw, 60, { name: '× uma seta', sub: '+300 Hz, sem espelho' }),
        A(L.slug, [[180, 266], [180, 300]]),
        text(196, 288, 'dois números', { anchor: 'start', cls: 'k-tick' }),
        k.box(bx, 304, bw, 60, { name: 'ficar com a sombra', sub: 'só a parte horizontal', cls: 'k-box-accent' }),
        A(L.slug, [[180, 364], [180, 440]], { tone: 'accent' }),
        text(180, 460, 'para a linha: um número por amostra', { cls: 'k-label' }),
        text(180, 500, 'só o que sai precisa ser sombra', { cls: 'k-note' }),
      ];
    }
    const y = 128;
    return [
      text(20, y - 6, 'da linha', { anchor: 'start', cls: 'k-name' }), text(20, y + 14, 'um número', { anchor: 'start', cls: 'k-tick' }), text(20, y + 30, 'por amostra', { anchor: 'start', cls: 'k-tick' }),
      A(L.slug, [[124, y], [170, y]]),
      rect(146, 50, 432, 156, { cls: 'h-chip', rx: 8 }),
      text(162, 74, 'dentro do chip', { anchor: 'start', cls: 'k-name' }),
      k.box(174, y - 30, 120, 60, { name: 'criar seta', sub: 'dois números' }),
      A(L.slug, [[294, y], [322, y]]),
      k.box(326, y - 30, 104, 60, { name: '× seta', sub: '+300 Hz' }),
      A(L.slug, [[430, y], [458, y]]),
      k.box(462, y - 30, 100, 60, { name: 'sombra', sub: 'horizontal', cls: 'k-box-accent' }),
      text(174, y + 58, 'como criar a seta: depois do laboratório', { anchor: 'start', cls: 'k-tick' }),
      A(L.slug, [[562, y], [612, y]], { tone: 'accent' }),
      text(620, y - 6, 'para a linha', { anchor: 'start', cls: 'k-name' }), text(620, y + 14, 'um número', { anchor: 'start', cls: 'k-tick' }), text(620, y + 30, 'por amostra', { anchor: 'start', cls: 'k-tick' }),
      text(360, 244, 'só o que vai para a linha precisa ser uma sombra', { cls: 'k-note' }),
    ];
  };

  const ghostArrows = (L) => {
    const ph = L.phone, r = ph ? 80 : 90;
    const [ax, ay] = ph ? [180, 130] : [130, 170], [bx, by] = ph ? [180, 440] : [440, 170];
    const tag = (x, y, s, anchor = 'start', cls = 'k-label') => text(x, y, s, { anchor, cls });
    return [
      text(ax, ph ? 26 : 34, 'antes: o tom da ligação', { cls: 'k-name' }),
      ring(ax, ay, r), polar(ax, ay, r, 45, 'top'), polar(ax, ay, r, -45, 'mirror'),
      turnArc(ax, ay, 26, 0, 40), turnArc(ax, ay, 26, 0, -40),
      tag(ax, ay + r + 30, 'direta: +45°, +1.000 Hz', 'middle'), tag(ax, ay + r + 48, `espelhada: ${M}45°, ${M}1.000 Hz`, 'middle'),
      step(1, 'o multiplicador: uma seta que gira +13,5 graus por amostra, +300 Hz, aplicada às duas setas',
        g({ anim: { k: 'in', d: 0.4, len: 1 } },
          ph ? g({}, k.arrow(L.slug, [[180, 270], [180, 316]], { tone: 'input' }), text(196, 290, '× uma seta:', { anchor: 'start', cls: 'k-num-input' }), text(196, 308, '+13,5° por amostra', { anchor: 'start', cls: 'k-num-input' }))
            : g({}, k.arrow(L.slug, [[245, 170], [335, 170]], { tone: 'input' }), text(290, 150, '× uma seta', { cls: 'k-num-input' }), text(290, 196, '+13,5°', { cls: 'k-num-input' }), text(290, 212, 'por amostra', { cls: 'k-tick' })))),
      text(bx, ph ? 346 : 34, ph ? 'depois: as duas giram mais 13,5°' : 'depois: as duas setas giram mais 13,5°', { cls: 'k-name' }),
      ring(bx, by, r),
      polar(bx, by, r, 45, 'ref'), polar(bx, by, r, -45, 'ref'),
      step(2, 'cada seta gira mais 13,5 graus no sentido anti-horário: a direta acelera e a espelhada freia',
        g(turnAt(bx, by, 13.5, { d: 1.6, len: 1.6 }), polar(bx, by, r, 58.5, 'top'), polar(bx, by, r, -31.5, 'mirror'))),
      turnArc(bx, by, r + 14, 46, 57.5, 'h-arc-input', 'h-head-input'), turnArc(bx, by, r + 14, -44, -32.5, 'h-arc-input', 'h-head-input'),
      step(3, 'a seta direta agora gira +58,5 graus, +1.300 Hz, a cópia boa; a espelhada gira −31,5 graus, −700 Hz, e a sombra dela soa em 700 Hz: o fantasma',
        g({ anim: { k: 'in', d: 3.4, len: 1 } },
          ph ? g({}, tag(bx, by + r + 30, 'direta: +58,5°, +1.300 Hz, boa', 'middle'), tag(bx, by + r + 48, `espelhada: ${M}31,5°, ${M}700 Hz`, 'middle'), tag(bx, by + r + 66, 'a sombra é de 700 Hz: o fantasma', 'middle'))
            : g({}, tag(548, 104, 'direta: +58,5°'), tag(548, 122, '+1.300 Hz, cópia boa'), tag(548, 224, `espelhada: ${M}31,5°`), tag(548, 242, `${M}700 Hz; a sombra`), tag(548, 260, 'em 700 Hz: fantasma')))),
      ph ? g({}, keyLine(24, 618, 'top', 'seta direta', { w: 24 }), keyLine(170, 618, 'mirror', 'seta espelhada', { w: 24 }), keyLine(24, 642, 'ref', 'antes do giro', { w: 24 }))
        : g({}, keyLine(60, 330, 'top', 'seta direta', { w: 24 }), keyLine(210, 330, 'mirror', 'seta espelhada', { w: 24 }), keyLine(380, 330, 'ref', 'onde estava antes do giro', { w: 24 })),
    ];
  };

  const analytic = (L) => {
    const ph = L.phone, cx = ph ? 180 : 170, cy = ph ? 150 : 160, r = ph ? 100 : 110;
    const [tx, ty] = pt(cx, cy, r, 45), [bx2, by2] = pt(cx, cy, r, -45);
    const ns = range(0, 7);
    const X = ph ? plot({ x: 46, y: 392, w: 290, h: 70, xs: [-0.5, 7.5], ys: [-1.1, 1.1] }) : plot({ x: 420, y: 84, w: 270, h: 74, xs: [-0.5, 7.5], ys: [-1.1, 1.1] });
    const S = ph ? plot({ x: 46, y: 516, w: 290, h: 70, xs: [-0.5, 7.5], ys: [-1.1, 1.1] }) : plot({ x: 420, y: 222, w: 270, h: 74, xs: [-0.5, 7.5], ys: [-1.1, 1.1] });
    const col = P => rect(P.X(1) - 12, P.y0 - 6, 24, P.h + 12, { cls: 'k-row-tint', rx: 4 });
    const under = cy + r + 32;
    return [
      ring(cx, cy, r), line(cx, cy - r - 12, cx, cy + r + 12, { cls: 'k-axis' }),
      polar(cx, cy, r, -45, 'ref'), circle(bx2, by2, 4, { cls: 'h-soft-dot' }),
      line(bx2, by2, bx2, cy, { cls: 'k-guide' }),
      polar(cx, cy, r, 45, 'top'), circle(tx, ty, 5, { cls: 'k-dot' }),
      line(tx, ty, tx, cy, { cls: 'k-guide' }), line(tx, ty, cx, ty, { cls: 'k-guide' }),
      sq(tx, cy), sq(cx, ty, 9, 'h-shadow-soft'),
      text(tx + 8, ty - (ph ? 6 : 12), ph ? 'n = 1' : 'o ponto, n = 1', { anchor: 'start', cls: 'k-label' }),
      text(cx - 10, ty + 4, '0,707', { anchor: 'end', cls: 'k-num' }),
      text(tx - 8, cy - 8, '0,707', { anchor: 'end', cls: 'k-num' }),
      text(cx, under, 'tracejado: o ponto um quarto atrás;', { cls: 'k-label' }),
      text(cx, under + 18, 'a parte horizontal também é 0,707', { cls: 'k-label' }),
      ph ? g({}, keyLine(24, under + 48, 'square', 'parte horizontal'), keyLine(190, under + 48, 'square-open', 'parte vertical'))
        : g({}, keyLine(40, under + 48, 'square', 'parte horizontal'), keyLine(200, under + 48, 'square-open', 'parte vertical')),
      col(X), col(S),
      text(X.x0 - 30, X.y0 - 18, 'x[n] = cos: horizontal, guardado', { anchor: 'start', cls: 'k-name' }),
      axes(X, { xTicks: [], yTicks: [] }), stems(X, ns.map(n => [n, cosd(45 * n)]), { dot: 4 }),
      text(S.x0 - 30, S.y0 - 18, 'sen: vertical, necessário', { anchor: 'start', cls: 'k-name' }),
      axes(S, { xTicks: ns.map(n => [n, n ? String(n) : 'n = 0']), yTicks: [] }), stems(S, ns.map(n => [n, sind(45 * n)]), { dot: 4.5, hollow: true }),
      text(ph ? 180 : 555, ph ? 654 : 350, 'cos + j sen = o próprio ponto', { cls: 'k-math' }),
    ];
  };

  const hilbert = (L) => {
    const ph = L.phone, r = ph ? 84 : 96, a = r / 2;
    const C = ph ? [[180, 156], [180, 440], [180, 724]] : [[120, 176], [360, 176], [600, 176]];
    const titles = [['(a) um cosseno:', 'duas meias setas'], ['(b) após o transfor-', 'mador de Hilbert'], ['(c) × j, depois some', 'a original']];
    const head2 = (i) => { const [x, y] = C[i]; return g({}, text(x, y - r - 40, titles[i][0], { cls: 'k-name' }), text(x, y - r - 22, titles[i][1], { cls: 'k-name' })); };
    const [A, B, Cc] = C;
    const [tTx, tTy] = pt(Cc[0], Cc[1], a, 45), [mTx, mTy] = pt(Cc[0], Cc[1], a, -45);
    return [
      head2(0), ring(A[0], A[1], r), polar(A[0], A[1], a, 45, 'top'), polar(A[0], A[1], a, -45, 'mirror'),
      text(A[0], A[1] + r + 28, 'as sombras somam o cosseno', { cls: 'k-label' }),
      head2(1), ring(B[0], B[1], r),
      step(1, 'o transformador de Hilbert gira a seta direta um quarto de volta no sentido horário, vezes menos j, e a espelhada um quarto de volta no anti-horário, vezes mais j',
        g(turnAt(B[0], B[1], -90, { d: 0.6, len: 1.6 }), polar(B[0], B[1], a, -45, 'top')),
        g(turnAt(B[0], B[1], 90, { d: 0.6, len: 1.6 }), polar(B[0], B[1], a, 45, 'mirror'))),
      turnArc(B[0], B[1], a + 16, 42, -38), turnArc(B[0], B[1], a + 16, -42, 38),
      text(B[0], B[1] + r + 28, 'direta × (−j), espelhada × (+j)', { cls: 'k-label' }),
      text(B[0], B[1] + r + 46, 'continuam espelhadas', { cls: 'k-label' }),
      head2(2), ring(Cc[0], Cc[1], r),
      polar(Cc[0], Cc[1], a, 45, 'ref'), polar(Cc[0], Cc[1], a, -45, 'ref'),
      step(2, 'vezes j gira as duas um quarto de volta no sentido anti-horário; encaixadas na ponta das originais, a direta chega duas vezes mais longe e a espelhada volta ao centro',
        g(turnAt(tTx, tTy, 90, { d: 2.8, len: 1.6 }), vec(tTx, tTy, ...pt(Cc[0], Cc[1], 2 * a, 45), 'top')),
        g(turnAt(mTx - 5, mTy + 5, 90, { d: 2.8, len: 1.6 }), vec(mTx - 5, mTy + 5, Cc[0] - 5, Cc[1] + 5, 'mirror'))),
      step(3, 'somando com a original: a seta direta dobra, 1 + 1 = 2, e a espelhada se cancela, 1 - 1 = 0',
        g({ anim: { k: 'in', d: 4.6, len: 1 } },
          circle(Cc[0], Cc[1], 5, { cls: 'k-dot' }),
          text(Cc[0], Cc[1] + r + 28, 'direta: 1 + 1 = 2, dobrou', { cls: 'k-num' }),
          text(Cc[0], Cc[1] + r + 46, 'espelhada: 1 − 1 = 0, sumiu', { cls: 'k-num-accent' }))),
      ph ? g({}, keyLine(24, 904, 'top', 'direta', { w: 22 }), keyLine(112, 904, 'mirror', 'espelhada', { w: 22 }), keyLine(230, 904, 'ref', 'a original', { w: 22 }))
        : g({}, keyLine(150, 356, 'top', 'seta direta', { w: 24 }), keyLine(290, 356, 'mirror', 'seta espelhada', { w: 24 }), keyLine(450, 356, 'ref', 'as setas originais', { w: 24 })),
    ];
  };

  const delayVsQuarter = (L) => {
    const ph = L.phone, r = ph ? 34 : 46;
    const xs = ph ? [64, 180, 296] : [250, 410, 570], ys = ph ? [110, 300] : [100, 250];
    const tones = [500, 1000, 2000];
    const wheel = (x, y, back, row, label) => g({},
      ring(x, y, r, false), wedge(x, y, r * 0.55, -back, 0), polar(x, y, r, 0, 'ref'),
      g(turnAt(x, y, -back, { d: row * 2.6 + 0.4, len: 1.6 }), polar(x, y, r, -back, 'top')),
      text(x, y + r + (ph ? 26 : 30), label, { cls: 'k-num' }));
    return [
      ph ? text(16, 40, 'atraso de 2 amostras', { anchor: 'start', cls: 'k-name' }) : text(24, ys[0] + 5, 'atraso de 2 amostras', { anchor: 'start', cls: 'k-name' }),
      ph ? text(16, 230, 'transformador de Hilbert', { anchor: 'start', cls: 'k-name' }) : text(24, ys[1] + 5, 'transf. de Hilbert', { anchor: 'start', cls: 'k-name' }),
      tones.map((f, i) => text(xs[i], ph ? 62 : 36, `${hz(f)} Hz`, { cls: 'k-label' })),
      step(1, 'um atraso de 2 amostras deixa 500 Hz 45 graus atrás, 1.000 Hz 90 graus e 2.000 Hz 180 graus',
        g({}, tones.map((f, i) => wheel(xs[i], ys[0], 2 * 360 * f / 8000, 0, `${2 * 360 * f / 8000}° atrás`)))),
      step(2, 'o transformador de Hilbert deixa todo tom 90 graus atrás',
        g({}, tones.map((f, i) => wheel(xs[i], ys[1], 90, 1, '90° atrás')))),
      text(ph ? 180 : 410, ph ? 414 : 368, ph ? 'um atraso gira cada tom na proporção' : 'um atraso gira cada tom na proporção da frequência;', { cls: 'k-note' }),
      text(ph ? 180 : 410, ph ? 436 : 392, ph ? 'da frequência; o transformador de Hilbert' : 'o transformador de Hilbert gira todo tom um quarto de volta', { cls: 'k-note' }),
      ph ? text(180, 458, 'gira todo tom um quarto de volta', { cls: 'k-note' }) : '',
      ph ? g({}, keyLine(24, 494, 'ref', 'o tom que entra', { w: 22 }), keyLine(24, 516, 'top', 'o tom que sai', { w: 22 }))
        : g({}, keyLine(250, 428, 'ref', 'o tom que entra', { w: 24 }), keyLine(450, 428, 'top', 'o tom que sai', { w: 24 })),
    ];
  };

  const mul = (x, y, s = '×') => g({}, circle(x, y, 15, { cls: 'k-mask-box' }), circle(x, y, 15, { cls: 'k-box' }), text(x, y + 5, s, { cls: 'k-name' }));
  const hat = (x, y) => path(`M${x - 4} ${y}L${x} ${y - 4}L${x + 4} ${y}`, { cls: 'h-arc', fill: 'none' });
  const shifter = (L) => {
    const ph = L.phone, A = (pts, o) => k.arrow(L.slug, pts, o);
    if (ph) {
      const lx = 92, rx = 268;
      return [
        text(180, 22, 'x[n], a ligação', { cls: 'k-name' }),
        line(180, 30, 180, 56, { cls: 'k-arrow' }), line(lx, 56, rx, 56, { cls: 'k-arrow' }),
        A([[lx, 56], [lx, 82]]), A([[rx, 56], [rx, 82]]),
        k.box(16, 86, 152, 56, { name: 'atraso', sub: 'D = 15 amostras' }),
        k.box(192, 86, 152, 56, { sub: '31 coeficientes' }), text(rx, 110, 'transf. de Hilbert', { cls: 'k-name', style: 'font-size:13px' }),
        A([[lx, 142], [lx, 181]]), A([[rx, 142], [rx, 181]]),
        text(rx - 8, 166, 'x[n]', { anchor: 'end', cls: 'k-label' }), hat(rx - 29, 154),
        mul(lx, 196), mul(rx, 196),
        A([[20, 196], [73, 196]]), text(16, 220, 'cos 300 Hz', { anchor: 'start', cls: 'k-label' }),
        A([[340, 196], [287, 196]]), text(354, 220, 'sen 300 Hz', { anchor: 'end', cls: 'k-label' }),
        path(`M${lx} 211L${lx} 270L159 270`, { cls: 'k-arrow', 'marker-end': `url(#${L.slug}-arrow)` }),
        path(`M${rx} 211L${rx} 270L201 270`, { cls: 'k-arrow', 'marker-end': `url(#${L.slug}-arrow)` }),
        mul(180, 270, '−'), text(140, 260, '+', { cls: 'k-name' }), text(220, 260, '−', { cls: 'k-name' }),
        A([[180, 285], [180, 326]]),
        text(180, 346, 'y[n], a ligação deslocada', { cls: 'k-name' }),
        text(180, 384, 'y = x · cos − x̂ · sen', { cls: 'k-math' }),
      ];
    }
    const yT = 72, yB = 196, yM = 134;
    return [
      text(20, yM - 8, 'x[n]', { anchor: 'start', cls: 'k-name' }), text(20, yM + 12, 'a ligação', { anchor: 'start', cls: 'k-tick' }),
      line(80, yM, 104, yM, { cls: 'k-arrow' }), line(104, yT, 104, yB, { cls: 'k-arrow' }),
      A([[104, yT], [136, yT]]), A([[104, yB], [136, yB]]),
      k.box(140, yT - 28, 180, 56, { name: 'atraso', sub: 'D = 15 amostras' }),
      k.box(140, yB - 28, 180, 56, { name: 'transf. de Hilbert', sub: '31 coeficientes' }),
      A([[320, yT], [397, yT]]), A([[320, yB], [397, yB]]),
      text(348, yB - 10, 'x[n]', { cls: 'k-label' }), hat(338, yB - 22),
      mul(412, yT), mul(412, yB),
      A([[412, 24], [412, yT - 19]]), text(424, 30, 'cos 300 Hz', { anchor: 'start', cls: 'k-label' }),
      A([[412, 246], [412, yB + 19]]), text(424, 250, 'sen 300 Hz', { anchor: 'start', cls: 'k-label' }),
      path(`M427 ${yT}L540 ${yT}L540 ${yM - 19}`, { cls: 'k-arrow', 'marker-end': `url(#${L.slug}-arrow)` }),
      path(`M427 ${yB}L540 ${yB}L540 ${yM + 19}`, { cls: 'k-arrow', 'marker-end': `url(#${L.slug}-arrow)` }),
      mul(540, yM, '−'), text(556, yM - 26, '+', { cls: 'k-name' }), text(556, yM + 38, '−', { cls: 'k-name' }),
      A([[555, yM], [600, yM]]),
      text(606, yM - 8, 'y[n]', { anchor: 'start', cls: 'k-name' }), text(606, yM + 12, 'deslocada', { anchor: 'start', cls: 'k-tick' }),
      text(230, 282, 'y = x · cos 300 Hz − x̂ · sen 300 Hz', { cls: 'k-math' }),
    ];
  };

  const sideband = (L) => {
    const ph = L.phone, x0 = ph ? 24 : 60, x1 = ph ? 336 : 690;
    const P = plot({ x: x0, y: ph ? 110 : 96, w: x1 - x0, h: ph ? 120 : 130, xs: [0, 2000], ys: [0, 1.15] });
    const top = P.Y(1) - 46;
    return [
      axes(P, { xTicks: hzTicks([0, 300, 700, 1000, 1300, 2000]) }),
      text(x1, P.y1 + 36, 'Hz', { anchor: 'end', cls: 'k-tick' }),
      line(P.X(300), P.Y(0), P.X(300), P.Y(0.25), { cls: 'h-given' }), circle(P.X(300), P.Y(0.25), 4, { cls: 'k-stem-input-dot' }),
      text(P.X(300), P.Y(0.25) - 10, ph ? 'desloc.' : 'o deslocamento', { cls: 'k-num-input' }),
      refBar(P, 1000, 1), text(P.X(1000), P.Y(1) - 8, 'tom da ligação', { cls: 'k-label' }),
      hatchBar(P, 700, 0.5, L.slug), solidBar(P, 1300, 0.5),
      k.arrow(L.slug, [[P.X(1000) + 12, top], [P.X(1300), top]]), k.arrow(L.slug, [[P.X(1000) - 12, top], [P.X(700), top]]),
      text(P.X(1150) + 2, top - 8, '+300', { cls: 'k-tick' }), text(P.X(850) - 2, top - 8, `${M}300`, { cls: 'k-tick' }),
      k.check(P.X(1300) + (ph ? 20 : 26), P.Y(0.5) - 6), text(P.X(1300) + (ph ? 32 : 40), P.Y(0.5) - 2, ph ? 'fica' : 'banda superior: fica', { anchor: 'start', cls: 'k-label' }),
      k.cross(P.X(700) - (ph ? 20 : 26), P.Y(0.5) - 6), text(P.X(700) - (ph ? 32 : 40), P.Y(0.5) - 2, ph ? 'removida' : 'banda inferior: removida', { anchor: 'end', cls: 'k-label' }),
      ph ? g({}, text(24, 24, 'banda lateral superior, 1.300 Hz: fica', { anchor: 'start', cls: 'k-label' }), text(24, 44, 'banda lateral inferior, 700 Hz: sai', { anchor: 'start', cls: 'k-label' })) : '',
      text(ph ? 180 : 375, ph ? 300 : 292, 'banda lateral única: uma cópia, sem fantasma', { cls: 'k-note' }),
      ph ? g({}, keyLine(24, 332, 'bar-ref', 'o tom da ligação'), keyLine(190, 332, 'bar', 'a que fica'), keyLine(24, 356, 'hatch', 'banda removida', { slug: L.slug }))
        : g({}, keyLine(120, 328, 'bar-ref', 'o tom da ligação'), keyLine(300, 328, 'bar', 'banda que fica'), keyLine(480, 328, 'hatch', 'banda removida', { slug: L.slug })),
    ];
  };

  const hilbertResponse = (L) => {
    const ph = L.phone, x0 = ph ? 40 : 90, x1 = ph ? 340 : 690;
    const P = plot({ x: x0, y: ph ? 60 : 56, w: x1 - x0, h: ph ? 180 : 190, xs: [-4000, 4000], ys: [-1.3, 1.3] });
    const ideal = f => (f > 0 ? -1 : 1);
    const arrows = range(-3500, 3500, 500).filter(f => f !== 0).map(f => vec(P.X(f), P.Y(0), P.X(f), P.Y(ideal(f) * 0.96), 'ref'));
    return [
      axes(P, { xTicks: hzTicks(ph ? [-4000, 0, 4000] : [-4000, -2000, 0, 2000, 4000]).map(([f, s]) => [f, f < 0 ? M + hz(-f) : s]), yTicks: [[0, '0']] }),
      text(x1, P.y1 + 36, ph ? 'tom, Hz' : 'tom (Hz): os tons negativos à esquerda', { anchor: 'end', cls: 'k-tick' }),
      arrows,
      path(`M${P.X(-4000)} ${P.Y(1)}L${P.X(0)} ${P.Y(1)}L${P.X(0)} ${P.Y(-1)}L${P.X(4000)} ${P.Y(-1)}`, { cls: 'h-ref', fill: 'none' }),
      curve(P, f => -gainOf(31, true, f), { cls: 'k-curve', n: 400 }),
      text(P.X(-2000), P.Y(1) - 12, ph ? 'um quarto para a frente' : 'um quarto de volta para a frente', { cls: 'k-label' }),
      text(P.X(2000), P.Y(-1) + 22, ph ? 'um quarto para trás' : 'um quarto de volta para trás', { cls: 'k-label' }),
      text(P.X(0) + 10, P.Y(0.62), 'o salto em 0 Hz', { anchor: 'start', cls: 'k-label' }),
      ph ? g({}, keyLine(20, 318, 'dashed', 'o que o ideal pede', { w: 26 }), keyLine(20, 340, 'curve', 'filtro real de 31 coeficientes', { w: 26 }))
        : g({}, keyLine(110, 312, 'dashed', 'o que o transformador de Hilbert ideal pede', { w: 26 }), keyLine(110, 336, 'curve', 'filtro real de 31 coeficientes: o salto vira rampa', { w: 26 })),
    ];
  };

  const hSketch = (L) => {
    const ph = L.phone;
    const panel = (x, y, n, w, h) => {
      const P = plot({ x, y, w, h, xs: [0, Math.PI], ys: [-1.15, 1.15] });
      const lobes = range(0, n - 1).map(i => {
        const a = i * Math.PI / n, b = (i + 1) * Math.PI / n, up = i % 2 === 0, left = n % 2 === 1 && i === n - 1;
        const pts = range(0, 30).map(j => { const t = a + (b - a) * j / 30; return `L${r2(P.X(t))} ${r2(P.Y(Math.sin(t * n)))}`; }).join('');
        const shape = up ? path(`M${r2(P.X(a))} ${r2(P.Y(0))}${pts}L${r2(P.X(b))} ${r2(P.Y(0))}Z`, { cls: left ? 'h-lobe-left' : 'k-fill', fill: undefined }) : '';
        return g({}, shape, text(P.X((a + b) / 2), P.Y(up ? 0.4 : -0.4) + 5, up ? '+' : M, { cls: left ? 'k-num-accent' : 'k-num' }),
          left ? text(P.X((a + b) / 2), P.Y(-0.45) + 5, 'sobra', { cls: 'k-num-accent' }) : '');
      });
      return g({}, lobes,
        axes(P, { xTicks: [[0, '0'], [Math.PI / 2, 'π/2'], [Math.PI, 'π']], yTicks: [[1, '1'], [-1, `${M}1`]] }),
        curve(P, t => Math.sin(n * t), { n: 120 }),
        text(P.x0, P.y0 - 14, `n = ${n}: sen(${n}ω), ${n} meias-ondas`, { anchor: 'start', cls: 'k-name' }));
    };
    if (ph) return [
      panel(44, 50, 2, 290, 130), text(44, 236, 'cima e baixo se cancelam: h[2] = 0', { anchor: 'start', cls: 'k-num' }),
      panel(44, 300, 3, 290, 130), text(44, 486, 'sobra uma para cima, área 2 ÷ 3', { anchor: 'start', cls: 'k-num-accent' }),
      text(44, 506, 'h[3] = (2 ÷ 3) ÷ π = 0,212', { anchor: 'start', cls: 'k-num' }),
      text(44, 540, 'ω de 0 a π: 0 a 4.000 Hz', { anchor: 'start', cls: 'k-tick' }),
    ];
    return [
      panel(60, 56, 2, 270, 150), text(60, 264, 'cima e baixo se cancelam: h[2] = 0', { anchor: 'start', cls: 'k-num' }),
      panel(420, 56, 3, 270, 150), text(420, 264, 'sobra uma para cima, área 2 ÷ 3', { anchor: 'start', cls: 'k-num-accent' }),
      text(420, 284, 'h[3] = (2 ÷ 3) ÷ π = 0,212', { anchor: 'start', cls: 'k-num' }),
      text(375, 318, 'média para ω de 0 a π, ou seja, 0 a 4.000 Hz', { cls: 'k-tick' }),
    ];
  };

  const taps = (L) => {
    const ph = L.phone, x0 = ph ? 56 : 70, x1 = ph ? 344 : 690;
    const P = plot({ x: x0, y: ph ? 100 : 70, w: x1 - x0, h: ph ? 190 : 200, xs: [-15.6, 15.6], ys: [-0.78, 0.78] });
    const W = plot({ x: x0, y: ph ? 384 : 340, w: x1 - x0, h: ph ? 56 : 56, xs: [-15.6, 15.6], ys: [0, 1] });
    const odd = range(-15, 15).filter(n => n % 2 !== 0), even = range(-14, 14, 2);
    const ideal = odd.map(n => [n, 2 / (Math.PI * n)]), kept = odd.map(n => [n, 2 / (Math.PI * n) * hann(n, 15)]);
    const lab = (n, s, below) => text(P.X(n) + (n > 0 ? 8 : -8), P.Y(2 / (Math.PI * n)) + (below ? 16 : -2), s, { anchor: n > 0 ? 'start' : 'end', cls: 'k-num' });
    return [
      rect(P.X(-15.6), P.y0, P.X(-0.5) - P.X(-15.6), P.h, { cls: 'k-fill' }),
      text(P.X(-8), P.y0 + 16, ph ? 'n < 0: o futuro' : 'n < 0: alcança o futuro', { cls: 'k-label' }),
      axes(P, { xTicks: [[-15, `${M}15`], [-5, `${M}5`], [0, 'n = 0'], [5, '5'], [15, '15']], yTicks: [[0.637, '0,637'], [-0.637, `${M}0,637`]] }),
      stems(P, ideal, { cls: 'h-soft-stem', dot: 0 }),
      g({}, ideal.map(([n, v]) => circle(P.X(n), P.Y(v), 3.5, { cls: 'h-soft-dot' }))),
      stems(P, kept, { dot: ph ? 2.6 : 3.2 }),
      g({}, even.map(n => circle(P.X(n), P.Y(0), 2, { cls: 'k-stop' }))),
      lab(1, '0,637', false), lab(3, '0,212', false), ph ? '' : lab(5, '0,127', false),
      k.arrow(L.slug, [[P.X(-15), P.y1 + 40], [P.X(0) - 4, P.y1 + 40]], { tone: 'input' }),
      text(P.X(0) + 8, P.y1 + 44, ph ? 'atraso de 15 amostras' : 'atraso de 15 amostras: n = −15 vai para 0', { anchor: 'start', cls: 'k-num-input' }),
      text(W.x0, W.y0 - 10, 'janela de Hann: ½ + ½ cos(πn / 16)', { anchor: 'start', cls: 'k-label' }),
      line(W.x0, W.y1, W.x1, W.y1, { cls: 'k-axis' }),
      curve(W, n => hann(n, 15), { from: -16, to: 16, n: 160 }),
      text(W.x0 - 8, W.Y(1) + 4, '1', { anchor: 'end', cls: 'k-tick' }), text(W.x0 - 8, W.Y(0) + 4, '0', { anchor: 'end', cls: 'k-tick' }),
      ph ? g({}, keyLine(20, 30, 'stem-soft', '2 ÷ (πn), o ideal'), keyLine(20, 54, 'stem', 'vezes a janela: os que ficam'))
        : g({}, keyLine(80, 30, 'stem-soft', '2 ÷ (πn), o coeficiente ideal'), keyLine(380, 30, 'stem', 'vezes a janela de Hann: os 31 que ficam')),
    ];
  };

  const delayCatch = (L) => {
    const ph = L.phone, u = ph ? 66 : 64;
    const draw = (ox, oy, a2, kind, label, sub, cls) => {
      const [x1, y1] = [ox + u, oy], [x2, y2] = [x1 + u * cosd(a2), y1 - u * sind(a2)];
      return g({}, vec(ox, oy, x1, y1, 'ref'), vec(x1, y1, x2, y2, 'ref'), vec(ox, oy, x2, y2, kind),
        text(ox, oy + 28, label, { anchor: 'start', cls: cls }), sub ? text(ox, oy + 46, sub, { anchor: 'start', cls: 'k-label' }) : '');
    };
    const P = ph ? plot({ x: 50, y: 268, w: 252, h: 170, xs: [0, 4000], ys: [0, 3] }) : plot({ x: 400, y: 70, w: 250, h: 220, xs: [0, 4000], ys: [0, 3] });
    const marks = [[500, 0.199, '20%'], [1000, 0.414, '41%'], [2000, 1, '100%'], [3000, 2.414, '241%']];
    const top = ph ? [24, 110] : [40, 110], mir = ph ? [196, 110] : [40, 236];
    return [
      text(ph ? 20 : 24, 28, ph ? '1.000 Hz, Hilbert 675° atrasado' : '1.000 Hz com o caminho de Hilbert 675° atrasado', { anchor: 'start', cls: 'k-name' }),
      step(1, 'a seta direta: 1 mais a seta atrasada de Hilbert, comprimento 1,85',
        g({ anim: { k: 'in', d: 0, len: 1 } }, draw(top[0], top[1], 45, 'top', ph ? 'direta: 1,85' : 'direta: comprimento 1,85', '', 'k-num'))),
      step(2, 'a seta espelhada: 1 menos a seta atrasada não se cancela mais, comprimento 0,77, um fantasma de 41%',
        g({ anim: { k: 'in', d: 1.3, len: 1 } }, draw(mir[0], mir[1], 135, 'res', ph ? 'espelhada: 0,77' : 'espelhada: 0,77, e não 0', ph ? '' : 'fantasma 0,77 ÷ 1,85, cerca de 41%', 'k-num-accent'),
          ph ? text(180, 186, 'fantasma: 0,77 ÷ 1,85, cerca de 41%', { cls: 'k-label' }) : '')),
      text(P.x0 - 30, P.y0 - 22, ph ? 'fantasma sem caixa de atraso' : 'o fantasma sem caixa de atraso, 0 a 4.000 Hz', { anchor: 'start', cls: 'k-name' }),
      axes(P, { xTicks: hzTicks(ph ? [0, 2000, 4000] : [0, 1000, 2000, 3000, 4000]), yTicks: [[0, '0%'], [1, '100%'], [2, '200%'], [3, '300%']] }),
      line(P.x0, P.Y(0.05), P.x1, P.Y(0.05), { cls: 'h-ref' }),
      text(P.x1 + 6, P.Y(0.05) - 4, '5%', { anchor: 'start', cls: 'k-tick' }), text(P.x1 + 6, P.Y(0.05) + 10, 'meta', { anchor: 'start', cls: 'k-tick' }),
      text(P.x1, P.y1 + 36, 'Hz', { anchor: 'end', cls: 'k-tick' }),
      step(3, 'o fantasma em cada tom sem o atraso de 15 amostras: ele vai de 0 até estourar o topo, várias vezes',
        g({ anim: { k: 'in', d: 2.6, len: 1.2 } }, clipped(P, f => Math.abs(Math.tan(15 * Math.PI * f / 8000)), 3.05, 2))),
      step(4, 'marcados: 20% em 500 Hz, 41% em 1.000 Hz, 100% em 2.000 Hz, 241% em 3.000 Hz',
        g({}, marks.map(([f, v, s], i) => g({ anim: { k: 'in', d: 4 + i * 0.6, len: 0.5 } },
          circle(P.X(f), P.Y(v), 4.5, { cls: 'k-dot' }), k.masked(P.X(f) + (f === 1000 ? 8 : -10), P.Y(v) + (f === 500 ? 4 : -8), s, { anchor: f === 1000 ? 'start' : 'end', cls: 'k-num' }))))),
      text(P.x0, P.y1 + (ph ? 58 : 52), 'onde a curva passa do topo,', { anchor: 'start', cls: 'k-tick' }),
      text(P.x0, P.y1 + (ph ? 74 : 68), 'a cópia boa quase sumiu', { anchor: 'start', cls: 'k-tick' }),
      ph ? keyLine(20, 538, 'ref', 'a original e depois a atrasada', { w: 22 }) : keyLine(24, 320, 'ref', 'a original e depois a atrasada', { w: 22 }),
    ];
  };

  const edges = (L) => {
    const ph = L.phone, x0 = ph ? 50 : 80, x1 = ph ? 340 : 690;
    const P = plot({ x: x0, y: ph ? 70 : 60, w: x1 - x0, h: ph ? 150 : 160, xs: [0, 4000], ys: [0, 1.25] });
    const Q = plot({ x: x0, y: 300, w: x1 - x0, h: ph ? 150 : 140, xs: [0, 4000], ys: [0, 0.2] });
    const vb = (Pl) => rect(Pl.X(300), Pl.y0, Pl.X(3400) - Pl.X(300), Pl.h, { cls: 'k-fill' });
    const gh = (N, win) => f => ghostOf(gainOf(N, win, f));
    return [
      vb(P), vb(Q),
      text(P.X(1850), P.Y(0.12), 'faixa da voz, 300 a 3.400 Hz', { cls: 'k-label' }),
      text(x0 - (ph ? 44 : 70), P.y0 - 18, 'ganho de Hilbert, G', { anchor: 'start', cls: 'k-name' }),
      axes(P, { xTicks: [], yTicks: [[1, '1'], [0.5, '0,5'], [0, '0']] }),
      curve(P, f => gainOf(31, false, f), { cls: 'h-dotted', n: 400 }),
      curve(P, f => gainOf(31, true, f), { n: 400 }),
      circle(P.X(100), P.Y(0.3866), 4, { cls: 'k-stem-dot' }), text(P.X(100) + 8, P.Y(0.3866) + 4, '0,3866 em 100 Hz', { anchor: 'start', cls: 'k-num' }),
      circle(P.X(300), P.Y(0.9004), 4, { cls: 'k-stem-dot' }), text(P.X(300) + 10, P.Y(0.9004) + 20, '0,9004 em 300 Hz', { anchor: 'start', cls: 'k-num' }),
      text(x0 - (ph ? 44 : 70), Q.y0 - 18, ph ? 'fantasma |1 − G| ÷ (1 + G)' : 'o fantasma que sobra: |1 − G| ÷ (1 + G)', { anchor: 'start', cls: 'k-name' }),
      axes(Q, { xTicks: hzTicks(ph ? [0, 2000, 4000] : [0, 1000, 2000, 3000, 4000]), yTicks: [[0.2, '20%'], [0.1, '10%'], [0.05, '5%'], [0, '0%']] }),
      text(x1, Q.y1 + 36, 'Hz', { anchor: 'end', cls: 'k-tick' }),
      line(Q.x0, Q.Y(0.05), Q.x1, Q.Y(0.05), { cls: 'h-ref' }),
      clipped(Q, gh(31, false), 0.2, 5, 'h-dotted'),
      clipped(Q, gh(31, true), 0.2, 5),
      circle(Q.X(300), Q.Y(0.0524), 4, { cls: 'k-dot' }), k.masked(Q.X(300) + 12, Q.Y(0.0524) + 26, '5,24%: Hann', { anchor: 'start', cls: 'k-num-accent' }),
      circle(Q.X(300), Q.Y(0.0679), 4, { cls: 'h-hollow-dot' }), k.masked(Q.X(300) + 12, Q.Y(0.0679) - 14, '6,79%: sem janela', { anchor: 'start', cls: 'k-num' }),
      text(Q.X(ph ? 520 : 480), Q.Y(0.2) + 14, ph ? '100 Hz: 44,2%, acima do topo' : 'em 100 Hz o fantasma é de 44,2%, acima do topo', { anchor: 'start', cls: 'k-tick' }),
      ph ? g({}, keyLine(20, 512, 'curve', '31 coeficientes, janela de Hann', { w: 26 }), keyLine(20, 534, 'dotted', '31 coeficientes, sem janela', { w: 26 }), keyLine(20, 556, 'dashed', 'a meta de 5%', { w: 26 }), keyLine(20, 580, 'fill', 'a faixa da voz'))
        : g({}, keyLine(80, 494, 'curve', '31 coeficientes, janela de Hann', { w: 26 }), keyLine(380, 494, 'dotted', '31 coeficientes, sem janela', { w: 26 }), keyLine(80, 518, 'dashed', 'a meta de 5%', { w: 26 }), keyLine(380, 518, 'fill', 'a faixa da voz')),
    ];
  };

  const fig = (name, size, title, desc, caption, body, notes) => ({ name, w: 720, h: size[0], phone: { w: 360, h: size[1] }, title, desc, caption, steps: notes?.length ?? 0, ...(notes && { notes }), css: CSS, eyebrow: 'Lição 15 · a transformada de Hilbert', body: (kk, L) => body(L) });

  return [
    fig('split', [276, 332], 'Entra uma voz, saem duas',
      'Uma voz de 300 a 3.400 Hz vezes um tom de 300 Hz vira uma cópia boa de 600 a 3.700 Hz e um fantasma de 0 a 3.100 Hz; os dois se sobrepõem de 600 a 3.100 Hz, e em 1.700 Hz a cópia boa de 1.400 e o fantasma de 2.000 caem juntos.',
      'A cópia boa e o fantasma se sobrepõem em quase tudo, então nenhum filtro consegue separar um do outro.', split),
    fig('negative-tone', [400, 630], 'Duas setas, uma sombra',
      'Um tom de 1.000 Hz desenhado como duas setas de metade do tamanho: a seta direta gira no sentido anti-horário 45 graus por amostra, e a espelhada gira no sentido horário 45 graus por amostra. Na amostra 1 as duas têm a mesma sombra no eixo horizontal, e as sombras somadas dão o cosseno de 1.000 Hz.',
      'A seta direta é +1.000 Hz, a espelhada é o tom negativo, −1.000 Hz. Aqui elas começam no mesmo lugar, então amostra por amostra fazem a mesma sombra.', negTone),
    fig('chip-boundary', [270, 520], 'Setas por dentro, sombras por fora',
      'O chip pega um número por amostra da linha, guarda cada amostra como uma seta de dois números, parte horizontal e vertical, multiplica as setas por uma seta que gira a +300 Hz e manda de volta para a linha só a sombra, um número por amostra.',
      'Dentro do chip uma amostra pode ser uma seta, dois números. Só o que vai para a linha precisa ser sombra. Como criar a seta a partir de um número só fica para depois do laboratório.', chipBoundary),
    fig('ghost-arrows', [350, 660], 'A seta espelhada é o fantasma',
      'Antes: a seta direta gira +45 graus por amostra e a espelhada −45 graus. Vezes uma seta que gira +13,5 graus por amostra, as duas giram mais 13,5 graus no sentido anti-horário: a direta acelera para +58,5 graus, +1.300 Hz, e a espelhada freia para −31,5 graus, −700 Hz, com uma sombra que soa em 700 Hz, o fantasma.',
      'Uma seta que gira a +300 Hz soma 13,5° por amostra às duas setas. A direta acelera até 1.300 Hz; a espelhada freia até −700 Hz, e a sombra dela é o fantasma de 700 Hz.', ghostArrows, ["O multiplicador: uma seta que gira +13,5° por amostra.", "Ela gira as duas setas mais para o sentido anti-horário.", "A direta acelerou e a espelhada freou: a sombra dela é o fantasma."]),
    fig('analytic', [380, 670], 'O sinal analítico é o próprio ponto',
      'Uma seta de tamanho inteiro na amostra 1, 45 graus: a parte horizontal é o cosseno x, 0,707, e a vertical é o seno, 0,707. O mesmo ponto um quarto de volta atrás, em −45 graus, também tem parte horizontal 0,707. Ao lado, o cosseno x[n] e o seno para n de 0 a 7.',
      'O sinal analítico de um tom é o ponto: a parte horizontal é o cosseno que você guarda, a vertical é o seno que falta. Esse seno é a parte horizontal do ponto um quarto de volta atrás.', analytic),
    fig('hilbert', [380, 930], 'Dois quartos de volta cancelam a espelhada',
      'Três passos para as duas meias setas de um cosseno: o transformador de Hilbert gira a direta um quarto de volta no sentido horário e a espelhada um quarto no anti-horário, e elas continuam espelhadas; vezes j gira as duas um quarto de volta no anti-horário; encaixada na ponta das originais, a direta chega duas vezes mais longe, dobrada, e a espelhada volta ao centro, cancelada.',
      'Amostra 1 de um tom de 1.000 Hz, com as meias setas 45° acima e abaixo do eixo. Siga a espelhada: o filtro gira um quarto de volta para a frente, o j gira mais um, e ela termina bem ao contrário de onde começou. Somada à original, ela se cancela; a direta dobra.', hilbert, ["O filtro gira a direta para trás e a espelhada para a frente.", "Vezes j gira as duas um quarto para a frente, junto das originais.", "Somando tudo, a direta dobra e a espelhada some."]),
    fig('delay-vs-quarter-turn', [450, 530], 'Atraso não é quarto de volta',
      'Um atraso de 2 amostras deixa 500 Hz 45 graus atrás, 1.000 Hz 90 graus e 2.000 Hz 180 graus; o transformador de Hilbert deixa os três 90 graus atrás.',
      'Em cima, um atraso gira cada tom na proporção da frequência. Embaixo, o transformador de Hilbert gira todos os tons no mesmo quarto de volta.', delayVsQuarter),
    fig('shifter', [300, 400], 'O deslocador de banda lateral única',
      'A ligação x[n] se divide em dois caminhos. O caminho do cosseno atrasa o sinal D = 15 amostras e multiplica por cos 300 Hz; o caminho de Hilbert passa pelo transformador de Hilbert de 31 coeficientes e multiplica x̂[n] por sen 300 Hz. O segundo é subtraído do primeiro, e o resultado é y[n].',
      'Duas multiplicações e uma subtração por amostra, além das 16 multiplicações de um transformador de Hilbert de 31 coeficientes. A caixa de atraso mantém o caminho do cosseno no compasso.', shifter),
    fig('sideband', [350, 380], 'A banda lateral única fica com uma cópia',
      'Em volta do tom de 1.000 Hz da ligação, a multiplicação simples pelo deslocamento de 300 Hz cria duas bandas laterais de metade do tamanho: a superior em 1.300 Hz e a inferior em 700 Hz. A banda lateral única fica com a superior e remove a inferior.',
      'A multiplicação simples cria as duas bandas laterais. A banda lateral única fica com a superior, 1.300 Hz, e remove a inferior, o fantasma.', sideband),
    fig('hilbert-response', [360, 360], 'A resposta do transformador de Hilbert',
      'A resposta ideal é um quarto de volta para a frente em todo tom negativo e um quarto para trás em todo tom positivo, com um salto em 0 Hz. O filtro real de 31 coeficientes acompanha o ideal no meio da faixa e suaviza o salto entre 0 e 300 Hz, mais ou menos, e faz o mesmo perto de 4.000 Hz.',
      'Todo tom positivo é girado um quarto de volta para trás (desenhado para baixo), todo tom negativo para a frente (desenhado para cima). O filtro real de 31 coeficientes não consegue saltar em 0 Hz; ele faz uma rampa.', hilbertResponse),
    fig('h-sketch', [340, 560], 'De onde vem o 2 ÷ (πn)',
      'Para n = 2, sen(2ω) com ω de 0 a π faz uma meia-onda para cima e uma para baixo; elas se cancelam, então h[2] = 0. Para n = 3 são três meias-ondas; uma de cima e uma de baixo se cancelam e sobra uma para cima, área 2 ÷ 3, então h[3] = (2 ÷ 3) ÷ π = 0,212.',
      'Cada coeficiente é a média de sen(ωn) de 0 a π. n par: as meias-ondas se cancelam. n ímpar: sobra uma meia-onda para cima.', hSketch),
    fig('taps', [420, 480], 'Os coeficientes do transformador de Hilbert',
      'Os coeficientes 2 ÷ (πn) para n ímpar de −15 a 15, com zeros em n par: 0,637; 0,212; 0,127 e assim por diante, negativos para n negativo. Vezes a janela de Hann, eles diminuem em direção às pontas. Os n negativos alcançam o futuro, então a lista inteira é atrasada em 15 amostras.',
      'Os coeficientes ideais encolhem como 1 ÷ n e voltam no tempo. Fique com n de −15 a 15, suavize as pontas com a janela de Hann e atrase a lista em 15 amostras.', taps),
    fig('delay-catch', [380, 560], 'A caixa de atraso esquecida',
      'Em 1.000 Hz, com o caminho de Hilbert 675 graus atrasado, a seta direta é 1 mais a seta atrasada, comprimento 1,85, e a espelhada é 1 menos ela, comprimento 0,77 em vez de 0: um fantasma de 41%. Tom a tom, o fantasma sem caixa de atraso é de 20% em 500 Hz, 41% em 1.000 Hz, 100% em 2.000 Hz e 241% em 3.000 Hz, muito acima da meta de 5%.',
      'Sem a caixa de atraso, a seta espelhada não se cancela mais. O fantasma depende do tom, e nunca fica pequeno por muito tempo.', delayCatch),
    fig('edges', [540, 600], 'Onde um transformador curto falha',
      'Ganho do transformador de Hilbert de 31 coeficientes em cada tom: com a janela de Hann é 0,3866 em 100 Hz, 0,9004 em 300 Hz e perto de 1 no meio; sem janela, o ganho ondula. Embaixo, o fantasma |1 − G| ÷ (1 + G): com Hann, 5,24% em 300 Hz, um pouco acima da meta de 5%; sem janela, 6,79% ali.',
      'Em cima, o ganho do transformador de Hilbert de 31 coeficientes. Embaixo, o fantasma que sobra. Os dois falham perto de 0 Hz, e em 300 Hz nenhum bate a meta de 5%.', edges),
  ];
};
