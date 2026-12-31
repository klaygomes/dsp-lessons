export default k => {
  const { g, line, path, rect, circle, text, masked, plot, axes, curve, stems, bars, arrow, box, step, legend, fmt, cosd, sind, range } = k;
  const M = '−';
  const t16 = f => m => cosd(360 * f * m / 16000);
  const pts = (fn, ns) => ns.map(n => [n, fn(n)]);
  const at = (cx, cy, R, d) => [cx + R * cosd(d), cy - R * sind(d)];
  const H = (N, f) => {
    const p = 360 * f / 16000;
    if (N === 3) return 0.5 * (1 + cosd(p));
    let s = 0.5;
    for (let j = 1; j <= (N - 1) / 2; j++) s += 2 * Math.sin(Math.PI * j / 2) / (Math.PI * j) * cosd(j * p);
    return s;
  };
  const share = N => f => Math.abs(H(N, f));

  const CSS = [
    '.k-fig .l5-hum { fill: var(--ink); }',
    '.k-fig .l5-ghost { fill: var(--paper); stroke: var(--accent); stroke-width: 2.2; }',
    '.k-fig .l5-spoke-hum { stroke: var(--ink); stroke-width: 1.5; }',
    '.k-fig .l5-spoke-ghost { stroke: var(--accent); stroke-width: 1.5; stroke-dasharray: 4 3; }',
    '.k-fig .l5-drop { stroke: var(--ink-soft); stroke-width: 1.2; stroke-dasharray: 2 3; }',
    '.k-fig .l5-trail-ghost { fill: var(--paper); stroke: var(--accent); stroke-width: 1.5; }',
    '.k-fig .l5-stem-ghost { stroke: var(--accent); stroke-width: 2; stroke-dasharray: 2 3; }',
    '.k-fig .l5-stem-ghost-dot { fill: var(--paper); stroke: var(--accent); stroke-width: 1.8; }',
    '.k-fig .l5-ideal { stroke: var(--rule); stroke-width: 7; fill: none; stroke-linejoin: round; }',
    '.k-fig .l5-c3 { stroke: var(--ink-soft); stroke-width: 1.8; stroke-dasharray: 1.5 3.5; stroke-linecap: round; fill: none; }',
    '.k-fig .l5-c7 { stroke: var(--ink-soft); stroke-width: 1.6; stroke-dasharray: 8 4; fill: none; }',
    '.k-fig .l5-c15 { stroke: var(--ink); stroke-width: 1.5; stroke-dasharray: 10 3 2 3; fill: none; }',
    '.k-fig .l5-c31 { stroke: var(--ink); stroke-width: 2.4; fill: none; }',
    '.k-fig .l5-zone { fill: var(--paper-2); }',
    '.k-fig .l5-box { fill: var(--input-soft); }',
    '.k-fig .l5-zero { fill: var(--paper); stroke: var(--ink); stroke-width: 1.5; }',
    '.k-fig .l5-mark-tri { fill: var(--ink-soft); }',
    '.k-fig .l5-mark-sq { fill: var(--paper); stroke: var(--accent); stroke-width: 1.8; }',
    '.k-fig .l5-mark-dia { fill: var(--accent); }',
    '.k-fig .l5-mark-tri-stem { stroke: var(--ink-soft); stroke-width: 1.5; stroke-dasharray: 4 3; }',
    '.k-fig .l5-mark-sq-stem { stroke: var(--accent); stroke-width: 1.8; stroke-dasharray: 1.5 3; stroke-linecap: round; }',
    '.k-fig .l5-dim { opacity: 0.4; }',
    '.k-fig .l5-rowmark { fill: none; stroke: var(--input); stroke-width: 1.5; }',
    '.k-fig .l5-colband { fill: var(--paper-2); opacity: 0.6; }',
    '.k-fig .l5-colband-even { fill: none; }',
    '.k-fig .l5-conn { stroke: var(--ink-soft); stroke-width: 1.2; stroke-dasharray: 1.5 3; }',
    '.k-fig .l5-gap { stroke: var(--ink-soft); stroke-width: 1.5; }',
    '.k-fig .l5-box-accent { fill: var(--accent-soft); stroke: var(--accent); stroke-width: 3; }',
    '.k-fig .l5-ring-ghost { fill: var(--paper); stroke: var(--accent); stroke-width: 1.8; }',
    '.k-fig .l5-mark-dia-stem { stroke: var(--accent); stroke-width: 1.2; }',
    '.k-fig .l5-before { opacity: 0.55; }',
    '.k-fig .l5-ideal-thin { stroke: var(--ink-soft); stroke-width: 1; fill: none; }',
  ].join(' ');

  const pow = (x, y, parts, o = {}) => {
    const { anchor = 'middle', cls = 'k-tick', style } = o;
    const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const inner = parts.map(p => (Array.isArray(p) ? `<tspan baseline-shift="super" font-size="75%">${esc(p[0])}</tspan>` : esc(p))).join('');
    return `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}"${style ? ` style="${style}"` : ''}>${inner}</text>`;
  };
  const rim = (cx, cy, R) => g({}, line(cx - R - 14, cy, cx + R + 14, cy, { cls: 'k-axis' }), line(cx, cy - R - 8, cx, cy + R + 8, { cls: 'k-grid' }), circle(cx, cy, R, { cls: 'k-wheel', fill: 'none' }));
  const humDot = (cx, cy, R, d, o = {}) => {
    const [x, y] = at(cx, cy, R, d);
    return g({}, line(cx, cy, x, y, { cls: 'l5-spoke-hum' }), o.drop === false ? '' : line(x, y, x, cy, { cls: 'l5-drop' }), circle(x, y, o.r || 5.5, { cls: 'l5-hum' }));
  };
  const ghostDot = (cx, cy, R, d, o = {}) => {
    const [x, y] = at(cx, cy, R, d);
    return g({}, line(cx, cy, x, y, { cls: 'l5-spoke-ghost' }), o.drop === false ? '' : line(x, y, x, cy, { cls: 'l5-drop' }), circle(x, y, o.r || 8, { cls: 'l5-ghost' }));
  };
  const trail = (cx, cy, R, d, i, ghost, o = {}) => {
    const [x, y] = at(cx, cy, R, d);
    const lr = ghost ? R - (o.inset || 17) : R + (o.outset || 15);
    const [lx0, ly0] = at(cx, cy, lr, ghost ? d + 11 : d);
    const near = Math.abs(sind(d)) < 0.12;
    const lx = near ? x + (ghost ? -cosd(d) * 10 : cosd(d) * 16) : lx0;
    const ly = near ? (ghost ? cy + 24 : cy - 11) : ly0;
    return g({}, ghost ? circle(x, y, 4, { cls: 'l5-trail-ghost' }) : circle(x, y, 3.2, { cls: 'l5-hum' }),
      o.label === false || i === '' ? '' : text(lx, ly + 4, String(i), { cls: ghost ? 'k-num-accent' : 'k-tick', style: ghost ? 'font-size:11px' : undefined }));
  };
  const stepping = (frames, d0, dt, draw) => frames.map((f, i) => i < frames.length - 1
    ? g({ cls: 'k-ghost', 'aria-hidden': 'true', anim: { k: 'flash', d: d0 + i * dt, len: dt } }, draw(f, i))
    : g({ anim: { k: 'in', d: d0 + i * dt, len: 0.3 } }, draw(f, i)));
  const legendMark = (kind, lx, ly) => kind === 'hum' ? circle(lx + 10, ly - 3, 5, { cls: 'l5-hum' })
    : kind === 'ghost' ? circle(lx + 10, ly - 3, 6, { cls: 'l5-ghost' })
    : kind === 'drop' ? line(lx + 10, ly - 11, lx + 10, ly + 5, { cls: 'l5-drop' })
    : kind === 'stem-ghost' ? g({}, line(lx + 10, ly + 6, lx + 10, ly - 8, { cls: 'l5-stem-ghost' }), circle(lx + 10, ly - 8, 4, { cls: 'l5-stem-ghost-dot' }))
    : kind === 'stem-soft' ? g({}, line(lx + 10, ly + 6, lx + 10, ly - 8, { cls: 'k-stem-soft' }), circle(lx + 10, ly - 8, 4, { cls: 'k-stem-soft-dot' }))
    : kind === 'zero' ? circle(lx + 10, ly - 3, 4, { cls: 'l5-zero' })
    : kind === 'soft-pt' ? circle(lx + 10, ly - 3, 3, { cls: 'k-stop' })
    : kind === 'zero-x' ? g({}, circle(lx + 10, ly - 3, 4.5, { cls: 'l5-zero' }), line(lx + 7.5, ly - 3, lx + 12.5, ly - 3, { cls: 'k-line', style: 'stroke-width:1.2' }))
    : kind === 'tri-stem' ? g({}, line(lx + 10, ly + 6, lx + 10, ly - 6, { cls: 'l5-mark-tri-stem' }), path(`M${lx + 10} ${ly - 11}L${lx + 14.5} ${ly - 2.5}L${lx + 5.5} ${ly - 2.5}Z`, { cls: 'l5-mark-tri' }))
    : kind === 'ring-stem' ? g({}, line(lx + 10, ly + 6, lx + 10, ly - 4, { cls: 'l5-mark-sq-stem' }), circle(lx + 10, ly - 8, 4.5, { cls: 'l5-ring-ghost' }))
    : kind === 'ring' ? circle(lx + 10, ly - 3, 4.5, { cls: 'l5-ring-ghost' })
    : kind === 'gap' ? g({}, line(lx + 4, ly - 11, lx + 4, ly + 5, { cls: 'l5-gap' }), line(lx + 18, ly - 11, lx + 18, ly + 5, { cls: 'l5-gap' }))
    : kind === 'sq-stem' ? g({}, line(lx + 10, ly + 6, lx + 10, ly - 6, { cls: 'l5-mark-sq-stem' }), rect(lx + 6, ly - 10, 8, 8, { cls: 'l5-mark-sq' }))
    : kind === 'dia-stem' ? g({}, line(lx + 10, ly + 6, lx + 10, ly - 6, { cls: 'l5-mark-dia-stem' }), path(`M${lx + 10} ${ly - 11}L${lx + 14.5} ${ly - 6}L${lx + 10} ${ly - 1}L${lx + 5.5} ${ly - 6}Z`, { cls: 'l5-mark-dia' }))
    : kind === 'stem' ? g({}, line(lx + 10, ly + 6, lx + 10, ly - 8, { cls: 'k-stem' }), circle(lx + 10, ly - 8, 4, { cls: 'k-stem-dot' }))
    : kind === 'soft-dot' ? circle(lx + 10, ly - 3, 4, { cls: 'k-stem-soft-dot' })
    : kind === 'tri' ? path(`M${lx + 10} ${ly - 9}L${lx + 15} ${ly}L${lx + 5} ${ly}Z`, { cls: 'l5-mark-tri' })
    : kind === 'sq' ? rect(lx + 5, ly - 8, 9, 9, { cls: 'l5-mark-sq' })
    : kind === 'dia' ? path(`M${lx + 10} ${ly - 10}L${lx + 15} ${ly - 4}L${lx + 10} ${ly + 2}L${lx + 5} ${ly - 4}Z`, { cls: 'l5-mark-dia' })
    : kind === 'box' ? rect(lx + 2, ly - 9, 16, 12, { cls: 'l5-box' })
    : kind === 'zone-fill' ? rect(lx + 2, ly - 9, 16, 12, { cls: 'l5-zone' })
    : kind === 'zone' ? g({}, line(lx + 4, ly - 11, lx + 4, ly + 5, { cls: 'k-guide' }), line(lx + 18, ly - 11, lx + 18, ly + 5, { cls: 'k-guide' }))
    : line(lx, ly - 3, lx + 24, ly - 3, { cls: `${kind} k-legend-line` });
  const legendDots = (x, y, items, o = {}) => {
    const { maxW = 640, dy = 22, cols = 0, dx = 0 } = o;
    let lx = x, ly = y;
    return g({}, items.map(([kind, label], i) => {
      const w = cols ? dx : 32 + label.length * 7.3 + 22;
      if (cols ? i && i % cols === 0 : lx > x && lx + w - 22 > x + maxW) { lx = x; ly += dy; }
      const out = g({}, legendMark(kind, lx, ly), text(lx + 32, ly + 1, label, { anchor: 'start', cls: 'k-label' }));
      lx += w;
      return out;
    }));
  };
  const mirrorLine = (P, label, o = {}) => g({}, line(P.X(4000), P.y0 - (o.over ?? 8), P.X(4000), P.y1, { cls: 'k-guide' }),
    label ? text(P.X(4000), P.y0 - (o.over ?? 8) - 8, label, { cls: 'k-tick' }) : '');

  const meter = L => {
    const ph = L.phone;
    const rows = [1000, 500].map((f, i) => (ph ? plot({ x: 44, y: 62 + i * 200, w: 296, h: 120, xs: [0, 8000], ys: [0, 1.2] }) : plot({ x: 80, y: 56 + i * 190, w: 600, h: 110, xs: [0, 8000], ys: [0, 1.2] })));
    const bw = ph ? 14 : 18;
    const ticks = ph ? [[0, '0'], [2000, '2.000'], [4000, '4.000'], [6000, '6.000'], [8000, '8.000']] : range(0, 8000, 1000).map(f => [f, f ? k.hz(f) : '0']);
    const stage = (P, f) => g({},
      text(P.x0, P.y0 - 32, `tom de ${k.hz(f)} Hz`, { anchor: 'start', cls: 'k-name' }),
      axes(P, { xTicks: ticks, yTicks: ph ? [[0.5, '½'], [1, '1']] : [[0.5, 'metade'], [1, 'inteiro']], zero: false, grid: true }),
      mirrorLine(P, '4.000 Hz', { over: 6 }));
    const panel = (P, f) => g({},
      rect(P.X(f) - bw / 2 - 3, P.Y(1), bw + 6, P.Y(0) - P.Y(1), { cls: 'k-guide' }),
      text(P.X(f) + bw / 2 + 8, P.Y(1) + 10, 'enviado', { anchor: 'start', cls: 'k-tick' }),
      rect(P.X(f) - bw / 2, P.Y(0.5), bw, P.Y(0) - P.Y(0.5), { cls: 'k-bar' }),
      rect(P.X(8000 - f) - bw / 2, P.Y(0.5), bw, P.Y(0) - P.Y(0.5), { cls: 'k-bar-hatch', fill: `url(#${L.slug}-hatch)` }),
      text(P.X(8000 - f), P.Y(0.5) - 8, `${k.hz(8000 - f)} Hz`, { cls: 'k-name-accent' }));
    return [
      stage(rows[0], 1000), stage(rows[1], 500),
      step(1, 'o tom de 1.000 Hz chega com metade do tamanho, e há um fantasma do mesmo tamanho em 7.000 Hz', panel(rows[0], 1000)),
      step(2, 'o tom desce para 500 Hz e o fantasma sobe para 7.500 Hz', panel(rows[1], 500)),
    ];
  };

  const upsample = L => {
    const ph = L.phone, N = ph ? 6 : 8, s = ph ? 26 : 38, x0 = ph ? 34 : 74;
    const A = plot({ x: x0, y: 66, w: s * (2 * N - 1), h: ph ? 90 : 100, xs: [0, 2 * N - 1], ys: [-1.25, 1.25] });
    const B = plot({ x: x0, y: ph ? 252 : 250, w: A.w, h: A.h, xs: A.xs, ys: A.ys });
    const hum = n => cosd(45 * n), ns = range(0, N - 1);
    return [
      text(x0 - 6, A.y0 - 24, ph ? 'sua linha: 8.000 amostras/s, n' : 'sua linha: 8.000 amostras/s, amostra n', { anchor: 'start', cls: 'k-name' }),
      step(1, `${N} amostras do tom de 1.000 Hz na sua linha`,
        line(A.x0 - 8, A.Y(0), A.x1 + 8, A.Y(0), { cls: 'k-axis' }), stems(A, ns.map(n => [2 * n, hum(n)]), { dot: 4 }),
        ns.map(n => text(A.X(2 * n), A.y1 + 16, String(n), { cls: 'k-tick' }))),
      text(x0 - 6, B.y0 - 24, ph ? 'banda larga: 16.000/s, m' : 'banda larga: 16.000 amostras/s, amostra m', { anchor: 'start', cls: 'k-name' }),
      line(B.x0 - 8, B.Y(0), B.x1 + 8, B.Y(0), { cls: 'k-axis' }),
      range(0, 2 * N - 1).map(m => g({}, circle(B.X(m), B.Y(0), 2, { cls: 'k-stop' }), text(B.X(m), B.y1 + 16, String(m), { cls: 'k-tick' }))),
      step(2, 'cada amostra n vai para a posição m = 2n na linha de banda larga',
        stems(B, ns.map(n => [2 * n, hum(n)]), { dot: 4 }),
        ns.map(n => line(A.X(2 * n), A.y1 + 24, A.X(2 * n), B.y0 - 44, { cls: 'l5-conn' }))),
      step(3, 'um zero entra em cada buraco',
        ns.map(n => circle(B.X(2 * n + 1), B.Y(0), 4, { cls: 'l5-zero' })),
        text(ph ? L.W / 2 : B.x0, L.H - 14, ph ? 'vazado: um 0 colocado' : 'círculos vazados: os zeros colocados', { anchor: ph ? 'middle' : 'start', cls: 'k-note' })),
    ];
  };

  const wheelTwo = L => {
    const ph = L.phone, R = ph ? 96 : 104;
    const C = ph ? [[180, 190], [180, 530]] : [[190, 200], [530, 200]];
    const spec = [
      { title: 'sua linha, 8.000 amostras/s', sub: '1.000 Hz: 45° · 7.000 Hz: 315°', hum: 45, ghost: 315, flip: 'meia volta, 180°, é 4.000 Hz' },
      { title: 'banda larga, 16.000 amostras/s', sub: '1.000 Hz: 22,5° · 7.000 Hz: 157,5°', hum: 22.5, ghost: 157.5, flip: 'meia volta, 180°, é 8.000 Hz' },
    ];
    const dots = (w, i, cls) => { const [cx, cy] = C[w], sp = spec[w]; return g({ cls }, ghostDot(cx, cy, R, sp.ghost * i), humDot(cx, cy, R, sp.hum * i)); };
    const marks = (w, list) => { const [cx, cy] = C[w], sp = spec[w]; return list.map(i => g({}, trail(cx, cy, R, sp.hum * i, i, false), trail(cx, cy, R, sp.ghost * i, i, true, { inset: 22 }))); };
    return [
      spec.map((sp, w) => {
        const [cx, cy] = C[w];
        return g({}, rim(cx, cy, R),
          text(cx, cy - R - (ph ? 58 : 64), sp.title, { cls: 'k-name' }),
          text(cx, cy - R - (ph ? 40 : 44), sp.sub, { cls: 'k-tick' }),
          text(cx, cy - R - (ph ? 24 : 28), sp.flip, { cls: 'k-tick' }));
      }),
      step(1, 'amostra 0: todos os pontos começam bem à direita', [0, 1].map(w => g({}, marks(w, [0]), dots(w, 0, 'k-ghost k-hold')))),
      step(2, 'amostra 1 nas duas linhas', marks(0, [1]), g({}, marks(1, [1]), g({ cls: 'k-ghost k-hold' }, dots(0, 1), dots(1, 1)))),
      step(3, 'amostras 2 a 4', marks(0, [2, 3, 4]), marks(1, [2, 3, 4])),
      step(4, 'de volta à amostra 1: na sua linha os dois pontos dão a mesma leitura, na banda larga não', dots(0, 1), dots(1, 1)),
      ph ? legendDots(40, L.H - 44, [['hum', '1.000 Hz, fora'], ['ghost', '7.000 Hz, dentro'], ['drop', 'leitura']], { cols: 2, dx: 160 })
        : legendDots(40, L.H - 18, [['hum', '1.000 Hz, números por fora'], ['ghost', '7.000 Hz, números por dentro'], ['drop', 'leitura']], { maxW: 680 }),
    ];
  };

  const stemsFig = L => {
    const ph = L.phone, last = 8;
    const A = plot({ x: ph ? 40 : 70, y: 56, w: ph ? 300 : 600, h: 150, xs: [-0.6, last + 0.6], ys: [-1.2, 1.2] });
    const B = plot({ x: A.x0, y: 308, w: A.w, h: A.h, xs: A.xs, ys: A.ys });
    const ms = range(0, last), tr = t16(1000), out = m => (m % 2 ? 0 : tr(m));
    const half1 = m => 0.5 * tr(m), half7 = m => 0.5 * t16(7000)(m);
    const xt = ms.map(m => [m, m ? String(m) : 'm = 0']);
    const tri = (x, y) => path(`M${x} ${y - 5}L${x + 4.5} ${y + 3.5}L${x - 4.5} ${y + 3.5}Z`, { cls: 'l5-mark-tri' });
    const zero = (P, m) => circle(P.X(m), P.Y(0), 4.5, { cls: 'l5-zero' });
    return [
      text(A.x0, A.y0 - 22, ph ? '1.000 Hz real e a saída com zeros' : 'o tom real de 1.000 Hz e a saída com os zeros', { anchor: 'start', cls: 'k-name' }),
      axes(A, { yTicks: [[1, '1'], [-1, `${M}1`]], xTicks: xt }),
      curve(A, tr, { cls: 'k-curve-soft' }),
      ms.filter(m => m % 2).map(m => {
        const x = A.X(m) + 8;
        return g({}, line(x, A.Y(0), x, A.Y(tr(m)), { cls: 'k-stem-accent', style: 'stroke-width:1.5' }), line(x - 3, A.Y(tr(m)), x + 3, A.Y(tr(m)), { cls: 'k-stem-accent', style: 'stroke-width:1.5' }),
          line(x - 3, A.Y(0), x + 3, A.Y(0), { cls: 'k-stem-accent', style: 'stroke-width:1.5' }));
      }),
      ms.filter(m => m % 2).map(m => circle(A.X(m), A.Y(tr(m)), 3, { cls: 'k-stop' })),
      stems(A, pts(out, ms.filter(m => !(m % 2))), { dot: 4.5 }),
      ms.filter(m => m % 2).map(m => zero(A, m)),
      text(A.x0, A.y1 + 44, ph ? 'colchetes: o erro de cada 0' : 'nos m pares, igual ao tom real; os colchetes mostram o erro de cada 0 ímpar', { anchor: 'start', cls: 'k-note-accent' }),
      text(B.x0, B.y0 - 22, ph ? 'metade de 1.000 + metade de 7.000' : 'metade de 1.000 Hz mais metade de 7.000 Hz, ambos a 16.000 amostras/s', { anchor: 'start', cls: 'k-name' }),
      ms.map(m => rect(B.X(m - 0.42), B.y0, B.X(0.84) - B.X(0), B.y1 - B.y0, { cls: m % 2 ? 'l5-colband' : 'l5-colband-even' })),
      axes(B, { yTicks: [[1, '1'], [0.5, '½'], [-1, `${M}1`]], xTicks: xt }),
      ms.map(m => g({},
        line(B.X(m) - 3, B.Y(0), B.X(m) - 3, B.Y(half1(m)), { cls: 'l5-mark-tri-stem' }),
        line(B.X(m) + 3, B.Y(0), B.X(m) + 3, B.Y(half7(m)), { cls: 'l5-mark-sq-stem' }))),
      stems(B, pts(out, ms.filter(m => !(m % 2))), { dot: 4.5 }),
      ms.filter(m => m % 2).map(m => zero(B, m)),
      ms.map(m => g({}, tri(B.X(m) - 3, B.Y(half1(m))), circle(B.X(m) + 3, B.Y(half7(m)), 4.5, { cls: 'l5-ring-ghost' }))),
      text(B.x0, B.y1 + 44, ph ? 'm par: iguais; m ímpar: opostas' : 'm par: as metades concordam e se somam; m ímpar: são opostas e dão 0', { anchor: 'start', cls: 'k-note' }),
      ph ? legendDots(40, B.y1 + 72, [['soft-pt', 'tom real (em cima)'], ['zero', 'um 0 colocado'], ['tri-stem', 'metade de 1.000 Hz'], ['ring-stem', 'metade de 7.000 Hz'], ['stem', 'a soma: a saída com zeros']], { cols: 1, dy: 22 })
        : legendDots(50, B.y1 + 76, [['soft-pt', 'tom real'], ['zero', 'um 0 colocado'], ['stem', 'a saída: a soma'], ['tri-stem', 'metade de 1.000 Hz'], ['ring-stem', 'metade de 7.000 Hz']], { cols: 3, dx: 200, dy: 24 }),
    ];
  };

  const twoDots = L => {
    const ph = L.phone, R = ph ? 104 : 118;
    const [cx, cy] = ph ? [180, 180] : [180, 220];
    const K = 5;
    const rows = range(0, K - 1).map(m => {
      const h = cosd(22.5 * m), gh = cosd(157.5 * m), same = m % 2 === 0;
      return { m, h, gh, same, sum: same ? fmt((h + gh) / 2) : '0' };
    });
    const tx = ph ? [30, 96, 172, 250, 322] : [360, 428, 510, 590, 664];
    const ty = ph ? 350 : 110, rh = ph ? 30 : 32;
    const head = g({},
      text(tx[0], ty, 'm', { cls: 'k-tick' }),
      text(tx[1], ty, '1.000 Hz', { cls: 'k-tick' }), text(tx[2], ty, '7.000 Hz', { cls: 'k-tick', style: 'fill:var(--accent-ink)' }),
      text(tx[3], ty, 'leituras', { cls: 'k-tick' }), text(tx[4], ty, '½ + ½', { cls: 'k-tick' }),
      line(tx[0] - 16, ty + 10, ph ? 350 : 706, ty + 10, { cls: 'k-grid' }));
    const row = r => {
      const y = ty + 10 + rh * (r.m + 1) - 8;
      return g({},
        text(tx[0], y, String(r.m), { cls: 'k-num' }), text(tx[1], y, fmt(r.h), { cls: 'k-num' }), text(tx[2], y, fmt(r.gh), { cls: 'k-num-accent' }),
        text(tx[3], y, r.same ? 'iguais' : 'opostas', { cls: r.same ? 'k-label' : 'k-note-accent', style: r.same ? undefined : 'font-size:15px' }),
        text(tx[4], y, r.sum, { cls: 'k-num', style: 'font-weight:600' }),
        trail(cx, cy, R, 22.5 * r.m, r.m, false), trail(cx, cy, R, 157.5 * r.m, r.m, true, { inset: 22 }));
    };
    const pair = m => g({}, ghostDot(cx, cy, R, 157.5 * m), humDot(cx, cy, R, 22.5 * m));
    return [
      rim(cx, cy, R), head,
      text(cx, cy - R - 34, 'uma roda, 16.000 amostras/s', { cls: 'k-name' }),
      text(cx, cy + R + (ph ? 30 : 36), '7.000 Hz: m meias voltas, −22,5° × m', { cls: 'k-note' }),
      rows.map(r => step(1 + r.m, `amostra ${r.m}: leituras ${fmt(r.h)} e ${fmt(r.gh)}, ${r.same ? 'iguais' : 'opostas'}`,
        g({ cls: 'k-ghost k-hold' }, pair(r.m)), row(r))),
      step(K + 1, 'de volta à amostra 1, em que as leituras são iguais e opostas',
        pair(1), rect(tx[0] - 16, ty + 10 + rh * 2 - 8 - 17, (ph ? 350 : 706) - tx[0] + 16, 24, { cls: 'l5-rowmark', rx: 4 })),
      ph ? legendDots(30, L.H - 18, [['hum', '1.000 Hz'], ['ghost', '7.000 Hz'], ['drop', 'leitura']], { maxW: 320 })
        : legendDots(340, ty + 10 + rh * 6 + 4, [['hum', '1.000 Hz, números por fora'], ['ghost', '7.000 Hz, números por dentro'], ['drop', 'leitura: a posição horizontal']], { cols: 1, dy: 22 }),
    ];
  };

  const mirror = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 30, y: 70, w: 310, h: 170, xs: [0, 8000], ys: [0, 0.62] }) : plot({ x: 60, y: 70, w: 620, h: 170, xs: [0, 8000], ys: [0, 0.62] });
    const shape = f => 0.5 - 0.3 * (f - 300) / 3100;
    const voice = `M${P.X(300)} ${P.Y(0)}` + range(300, 3400, 100).map(f => `L${P.X(f).toFixed(1)} ${P.Y(shape(f)).toFixed(1)}`).join('') + `L${P.X(3400)} ${P.Y(0)}Z`;
    const image = `M${P.X(4600)} ${P.Y(0)}` + range(300, 3400, 100).reverse().map(f => `L${P.X(8000 - f).toFixed(1)} ${P.Y(shape(f)).toFixed(1)}`).join('') + `L${P.X(7700)} ${P.Y(0)}Z`;
    const ticks = ph ? [[0, '0'], [4000, '4.000'], [8000, '8.000']] : range(0, 8000, 1000).map(f => [f, f ? k.hz(f) : '0']);
    const pair = (f, cls) => g({ cls }, circle(P.X(f), P.Y(0), 7, { cls: 'l5-hum' }), circle(P.X(8000 - f), P.Y(0), 8, { cls: 'l5-ghost' }),
      masked(P.X(f), P.Y(0) - 14, k.hz(f), { cls: 'k-num' }), masked(P.X(8000 - f), P.Y(0) - 14, k.hz(8000 - f), { cls: 'k-num-accent' }));
    const by = P.y1 + (ph ? 52 : 50);
    return [
      axes(P, { xTicks: ticks, zero: false, xTitle: 'Hz' }),
      mirrorLine(P, ph ? 'espelho, 4.000 Hz' : 'o espelho, 4.000 Hz', { over: 18 }),
      step(1, 'o tom de 1.000 Hz e a imagem em 7.000 Hz, cada um a 3.000 Hz do espelho',
        pair(1000, ''),
        line(P.X(1000), by, P.X(4000), by, { cls: 'k-axis' }), line(P.X(4000), by, P.X(7000), by, { cls: 'k-axis' }),
        [1000, 4000, 7000].map(f => line(P.X(f), by - 5, P.X(f), by + 5, { cls: 'k-axis' })),
        text(P.X(2500), by - 8, '3.000 Hz', { cls: 'k-tick' }), text(P.X(5500), by - 8, '3.000 Hz', { cls: 'k-tick' })),
      step(2, 'um tom mais agudo, 3.000 Hz, tem uma imagem mais grave, 5.000 Hz', pair(3000, '')),
      step(3, 'a faixa da voz, de 300 a 3.400 Hz, e a imagem de 4.600 a 7.700 Hz, o mesmo desenho ao contrário',
        path(voice, { cls: 'k-line', style: 'fill:var(--paper-2)' }),
        path(image, { cls: 'k-bar-hatch', fill: `url(#${L.slug}-hatch)`, style: 'stroke-dasharray:5 3' }),
        text(P.X(1850), P.Y(0.56), ph ? 'voz' : 'a voz, 300 a 3.400 Hz', { cls: 'k-name' }),
        ph ? text(P.X(1850), P.Y(0.56) + 16, '300 a 3.400', { cls: 'k-tick' }) : '', ph ? text(P.X(6150), P.Y(0.56) + 16, '4.600 a 7.700', { cls: 'k-tick' }) : '',
        text(P.X(6150), P.Y(0.56), ph ? 'imagem' : 'a imagem, 4.600 a 7.700 Hz', { cls: 'k-name-accent' }),
        pair(1000, ''), pair(3000, ''),
        text(L.W / 2, by + 28, 'imagem: 8.000 − tom', { cls: 'k-note-accent' })),
    ];
  };

  const fill = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 50, y: 50, w: 280, h: 210, xs: [-0.5, 2.5], ys: [-0.05, 1.25] }) : plot({ x: 80, y: 40, w: 360, h: 240, xs: [-0.5, 2.5], ys: [-0.05, 1.25] });
    const tr = t16(1000), avg = (1 + tr(2)) / 2;
    const nx = ph ? L.W / 2 : 480;
    return [
      axes(P, { yTicks: [[0, '0'], [0.5, '0,50'], [1, '1,00']], xTicks: [[0, 'm = 0'], [1, '1'], [2, '2']] }),
      curve(P, tr, { cls: 'k-curve-soft' }),
      line(P.X(0), P.Y(1), P.X(2), P.Y(tr(2)), { cls: 'k-guide' }),
      stems(P, [[0, 1], [2, tr(2)]], { dot: 5 }),
      circle(P.X(1), P.Y(0), 4, { cls: 'l5-zero' }),
      stems(P, [[1, avg]], { cls: 'k-stem-accent', dot: 5 }),
      circle(P.X(1), P.Y(tr(1)), 5, { cls: 'k-stem-soft-dot' }),
      line(P.X(1), P.Y(tr(1)) - 7, P.X(1), P.Y(1.12) + 4, { cls: 'k-guide' }),
      text(P.X(1), P.Y(1.12), '0,92, o valor real', { cls: 'k-num' }),
      
      text(P.X(2) - 10, P.Y(tr(2)) + 24, '0,71', { anchor: 'end', cls: 'k-num' }),
      text(P.X(1) + 10, P.Y(0) - 8, 'o antigo 0', { anchor: 'start', cls: 'k-tick' }),
      text(P.X(1) - 10, P.Y(0.66), 'média', { anchor: 'end', cls: 'k-num-accent' }),
      text(P.X(1) - 10, P.Y(0.66) + 16, '0,85', { anchor: 'end', cls: 'k-num-accent' }),
      ph ? g({}, text(nx, 302, 'tracejada: tom real · pontilhada: a reta', { cls: 'k-tick' }), text(nx, 322, '(1,00 + 0,71) ÷ 2 = 0,85', { cls: 'k-num' }), text(nx, 344, 'as amostras pares não mudam:', { cls: 'k-tick' }), text(nx, 362, 'só os buracos são preenchidos', { cls: 'k-tick' }))
        : g({},
          text(nx, 120, 'preencha o buraco com a média', { anchor: 'start', cls: 'k-note' }), text(nx, 144, 'dos dois vizinhos:', { anchor: 'start', cls: 'k-note' }),
          text(nx, 172, '(1,00 + 0,71) ÷ 2 = 0,85', { anchor: 'start', cls: 'k-num' }),
          text(nx, 196, 'pontilhada: a reta', { anchor: 'start', cls: 'k-tick' }),
          text(nx, 196 + 18, 'tracejada: o tom real', { anchor: 'start', cls: 'k-tick' }),
          text(nx, 244, 'amostras pares não mudam:', { anchor: 'start', cls: 'k-tick' }), text(nx, 262, 'só os buracos são preenchidos', { anchor: 'start', cls: 'k-tick' })),
    ];
  };

  const avgGain = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 48, y: 56, w: 292, h: 200, xs: [0, 8000], ys: [0, 1.1] }) : plot({ x: 80, y: 52, w: 600, h: 220, xs: [0, 8000], ys: [0, 1.1] });
    const keep = f => (1 + cosd(360 * f / 16000)) / 2;
    const ticks = ph ? [[0, '0'], [2000, '2.000'], [4000, '4.000'], [6000, '6.000'], [8000, '8.000']] : range(0, 8000, 1000).map(f => [f, f ? k.hz(f) : '0']);
    const marks = [[1000, '96%', -10, 22, 'end'], [3000, '69%', -10, 22, 'end'], [5000, '31%', 10, -10, 'start'], [7000, '4%', 2, -16, 'start']];
    return [
      axes(P, { yTicks: [[0, '0%'], [0.5, '50%'], [1, '100%']], xTicks: ticks, zero: false, xTitle: 'tom, Hz' }),
      text(P.x0 - 8, P.y0 - 14, 'parte do tom', { anchor: 'start', cls: 'k-tick', style: 'text-anchor:start' }),
      path(`M${P.X(0)} ${P.Y(1)}H${P.X(4000)}V${P.Y(0)}H${P.X(8000)}`, { cls: 'k-curve-soft' }),
      curve(P, keep),
      marks.map(([f, s, dx, dy, a]) => g({}, f > 4000 ? circle(P.X(f), P.Y(keep(f)), 5, { cls: 'l5-ring-ghost' }) : circle(P.X(f), P.Y(keep(f)), 4.5, { cls: 'k-stem-dot' }),
        text(P.X(f) + dx, P.Y(keep(f)) + dy, s, { anchor: a, cls: f > 4000 ? 'k-num-accent' : 'k-num' }))),
      text(P.X(4000) + 8, P.Y(1) + 4, ph ? 'ideal: 100%' : 'ideal: 100% abaixo de 4.000 Hz', { anchor: 'start', cls: 'k-tick' }),
      text(P.X(4000) + 8, P.Y(0) - 8, ph ? 'ideal: 0%' : 'ideal: 0% acima', { anchor: 'start', cls: 'k-tick' }),
      text(P.X(4400), P.Y(0.72), ph ? 'a média' : 'a média deixa ½(1 + cos φ)', { anchor: 'start', cls: 'k-note' }),
      legendDots(ph ? 30 : 80, P.y1 + 62, [['hum', 'um tom da voz'], ['ring', 'a imagem dele']], { maxW: 400 }),
    ];
  };

  const curvesAxes = (P, ph, lo = 3400, gapNote = '') => g({},
    line(P.X(lo), P.y0 - 6, P.X(lo), P.y1, { cls: 'l5-gap' }), line(P.X(8000 - lo), P.y0 - 6, P.X(8000 - lo), P.y1, { cls: 'l5-gap' }),
    text(P.X(4000), P.y0 - 14, ph ? `o vão${gapNote ? ', não conta' : ''}` : `o vão: a voz acaba, a imagem começa${gapNote}`, { cls: 'k-tick' }),
    axes(P, { grid: true, yTicks: [[0, '0%'], [0.5, '50%'], [1, '100%'], [1.1, '110%']], xTicks: ph ? [[0, '0'], [4000, '4.000'], [8000, '8.000']] : range(0, 8000, 1000).map(f => [f, f ? k.hz(f) : '0']), zero: false, xTitle: 'tom, Hz' }),
    text(P.x0 - 8, P.y0 - 14, ph ? 'parte' : 'parte do tom', { anchor: ph ? 'end' : 'start', cls: 'k-tick', style: ph ? undefined : 'text-anchor:start' }));
  const specBoxes = (P, lo = 300, hi = 3400) => g({},
    rect(P.X(lo), P.Y(1.1), P.X(hi) - P.X(lo), P.Y(0.9) - P.Y(1.1), { cls: 'l5-box' }),
    line(P.X(lo), P.Y(1.1), P.X(hi), P.Y(1.1), { cls: 'k-edge' }), line(P.X(lo), P.Y(0.9), P.X(hi), P.Y(0.9), { cls: 'k-edge' }),
    rect(P.X(8000 - hi), P.Y(0.08), P.X(8000 - lo) - P.X(8000 - hi), P.Y(0) - P.Y(0.08), { cls: 'l5-box' }),
    line(P.X(8000 - hi), P.Y(0.08), P.X(8000 - lo), P.Y(0.08), { cls: 'k-edge' }));
  const ideal = P => path(`M${P.X(0)} ${P.Y(1)}H${P.X(4000)}V${P.Y(0)}H${P.X(8000)}`, { cls: 'l5-ideal-thin' });
  const curvesPlot = ph => (ph ? plot({ x: 44, y: 50, w: 296, h: 220, xs: [0, 8000], ys: [0, 1.15] }) : plot({ x: 70, y: 50, w: 610, h: 250, xs: [0, 8000], ys: [0, 1.15] }));
  const pointer = (P, f, v, ly, label, cls = 'k-num') => g({},
    line(P.X(f) + 4, P.Y(ly) + 4, P.X(f) + 1, P.Y(v) - 5, { cls: 'k-guide' }),
    text(P.X(f) + 8, P.Y(ly), label, { anchor: 'start', cls }));

  const gainCurves = L => {
    const ph = L.phone, P = curvesPlot(ph);
    const c = (N, cls) => curve(P, share(N), { cls, n: 480 });
    const items = [['l5-c3', ph ? 'média (3)' : 'média dos vizinhos (3)'], ['l5-c7 l5-dim', '7 pesos'], ['l5-c15 l5-dim', '15 pesos'], ['l5-c31', '31 pesos'], ['l5-ideal-thin', 'o degrau ideal'], ['gap', ph ? 'o vão' : 'o vão, 3.400 a 4.600 Hz']];
    return [
      curvesAxes(P, ph), ideal(P),
      c(7, 'l5-c7 l5-dim'), c(15, 'l5-c15 l5-dim'), c(3, 'l5-c3'), c(31, 'l5-c31'),
      legendDots(ph ? 30 : 70, P.y1 + (ph ? 56 : 62), items, ph ? { cols: 2, dx: 170, dy: 22 } : { maxW: 620, dy: 24 }),
    ];
  };

  const downsample = L => {
    const ph = L.phone, s = ph ? 28 : 34, x0 = ph ? 34 : 60;
    const A = plot({ x: x0, y: 64, w: s * 10, h: 100, xs: [0, 10], ys: [-1.25, 1.25] });
    const B = plot({ x: x0, y: 236, w: s * 10, h: 100, xs: [0, 10], ys: [-1.25, 1.25] });
    const six = t16(6000), ms = range(0, 10), kept = range(0, 5);
    const [cx, cy, R] = ph ? [180, 500, 74] : [588, 180, 76];
    const p0 = at(cx, cy, R, 0), p270 = at(cx, cy, R, 270);
    const rf = R * 0.6, rb = R + 14;
    return [
      text(x0 - 6, A.y0 - 24, ph ? '“s” de 6.000 Hz, 16.000/s, m' : 'um “s” de 6.000 Hz a 16.000 amostras/s, amostra m', { anchor: 'start', cls: 'k-name' }),
      line(A.x0 - 8, A.Y(0), A.x1 + 8, A.Y(0), { cls: 'k-axis' }),
      ms.map(m => text(A.X(m), A.y1 + 16, String(m), { cls: 'k-tick' })),
      text(A.x0 - 14, A.y1 + 16, 'm', { anchor: 'end', cls: 'k-tick' }),
      text(x0 - 6, B.y0 - 24, ph ? 'ficam, sua linha: 8.000/s, n' : 'as que ficam, na sua linha: 8.000 amostras/s, amostra n', { anchor: 'start', cls: 'k-name' }),
      line(B.x0 - 8, B.Y(0), B.x1 + 8, B.Y(0), { cls: 'k-axis' }),
      kept.map(n => text(B.X(2 * n), B.y1 + 16, String(n), { cls: 'k-tick' })), text(B.x0 - 14, B.y1 + 16, 'n', { anchor: 'end', cls: 'k-tick' }),
      rim(cx, cy, R),
      text(cx, cy - R - (ph ? 26 : 30), ph ? 'de uma que fica à outra' : 'de uma amostra que fica à seguinte', { cls: 'k-name' }),
      kept.map(n => circle(B.X(2 * n), B.Y(0), 2, { cls: 'k-stop' })),
      step(1, 'onze amostras do tom de 6.000 Hz, 135 graus por amostra',
        stems(A, pts(six, ms.filter(m => !(m % 2))), { dot: 4 }),
        g({ cls: 'k-faint' }, stems(A, pts(six, ms.filter(m => m % 2)), { dot: 4 })), text(A.x1 + 8, A.y0 - 6, 'cinza: m ímpar', { anchor: 'end', cls: 'k-num' })),
      step(2, 'toda amostra ímpar é jogada fora; cada amostra m = 2n que fica vira a amostra n na sua linha: 1, 0, −1, 0, 1, 0',
        kept.map(n => line(A.X(2 * n), A.y1 + 24, A.X(2 * n), B.y0 - 44, { cls: 'l5-conn' })),
        stems(B, kept.map(n => [2 * n, six(2 * n)]), { dot: 4 }),),
      step(3, 'um tom de 2.000 Hz, 90 graus por amostra na sua linha, passa por todas as amostras que ficaram',
        g({}, curve(B, m => cosd(45 * m), { from: -0.3, to: 10.3, cls: 'k-curve-accent' }),
          text(B.x0 + 2, B.y1 + 36, ph ? 'pontilhada: 2.000 Hz' : 'pontilhada: um tom de 2.000 Hz na sua linha', { anchor: 'start', cls: 'k-num-accent' }))),
      step(4, 'na roda, 270 graus para a frente dá no mesmo lugar que 90 graus para trás',
        g({},
          path(`M${cx + rf} ${cy}A${rf} ${rf} 0 1 0 ${cx} ${cy + rf}`, { cls: 'k-arrow', 'marker-end': `url(#${L.slug}-arrow)` }),
          path(`M${cx + rb} ${cy}A${rb} ${rb} 0 0 1 ${cx + 2} ${cy + rb}`, { cls: 'k-arrow k-accent', 'marker-end': `url(#${L.slug}-arrow-accent)`, style: 'stroke-dasharray:5 3' }),
          line(cx, cy, p0[0], p0[1], { cls: 'l5-spoke-hum' }), line(cx, cy, p270[0], p270[1], { cls: 'l5-spoke-hum' }),
          circle(p0[0], p0[1], 4, { cls: 'k-stop' }), circle(p270[0], p270[1], 6, { cls: 'l5-hum' }),
          text(cx, cy + R + 40, 'cheia, por dentro: 270° à frente', { cls: 'k-num' }),
          text(cx, cy + R + 60, 'tracejada: 90° atrás = 2.000 Hz', { cls: 'k-num-accent' }),
          text(cx, cy + R + 86, ph ? '135° por amostra, duas vezes' : '135° por amostra, duas vezes', { cls: 'k-note' }))),
    ];
  };

  const flip = L => {
    const ph = L.phone, R = ph ? 50 : 62, K = 4;
    const W = [
      { name: 'meia volta por amostra', sub: ['(−1)', ['m'], ': 1, −1, 1, −1'], stepDeg: 180, val: m => (m % 2 ? -1 : 1), f: v => (v > 0 ? '1' : `${M}1`), stack: true },
      { name: 'o tom, 1.000 Hz', sub: ph ? '22,5° a 16.000/s' : '22,5° por amostra a 16.000/s', stepDeg: 22.5, val: m => cosd(22.5 * m), f: v => fmt(v) },
      { name: 'a imagem, 7.000 Hz', sub: '157,5° = 180° − 22,5°', stepDeg: 157.5, val: m => cosd(157.5 * m), f: v => fmt(v), ghost: true },
    ];
    const C = ph ? W.map((_, i) => [80, 110 + i * 170]) : W.map((_, i) => [140 + i * 232, 140]);
    const col = (i, m) => (ph ? 196 + 40 * m : C[i][0] - 66 + 44 * m);
    const vy = i => (ph ? C[i][1] + 30 : 296);
    const ops = ph ? [['×', 80, 195], ['=', 80, 365]] : [['×', 256, 140], ['=', 488, 140]];
    return [
      W.map((w, i) => {
          const [cx, cy] = C[i];
          return g({}, rim(cx, cy, R),
            text(ph ? 174 : cx, ph ? cy - 26 : cy - R - 40, w.name, { anchor: ph ? 'start' : 'middle', cls: w.ghost ? 'k-name-accent' : 'k-name' }),
            Array.isArray(w.sub) ? pow(ph ? 174 : cx, ph ? cy - 8 : cy - R - 22, w.sub, { anchor: ph ? 'start' : 'middle' }) : text(ph ? 174 : cx, ph ? cy - 8 : cy - R - 22, w.sub, { anchor: ph ? 'start' : 'middle', cls: 'k-tick' }),
            range(0, K - 1).map(m => text(col(i, m), ph ? C[i][1] + 12 : 272, ph ? `m=${m}` : String(m), { cls: 'k-tick', style: ph ? 'font-size:10px' : undefined })));
      }),
      ops.map(([s, x, y]) => text(x, y + 8, s, { cls: 'k-name', style: 'font-size:24px' })),
        ph ? ''
          : g({}, text(C[0][0] - 86, 272, 'm', { anchor: 'end', cls: 'k-tick' }), text(C[0][0] - 86, 296, 'leitura', { anchor: 'end', cls: 'k-tick' })),
      range(0, K - 1).map(m => step(1 + m, `amostra ${m}: ${W[0].f(W[0].val(m))} vezes ${W[1].f(W[1].val(m))} é igual a ${W[2].f(W[2].val(m))}`,
        g(m < K - 1 ? { cls: 'k-ghost k-hold' } : {}, W.map((w, i) => (w.ghost ? ghostDot : humDot)(C[i][0], C[i][1], R, w.stepDeg * m, { r: w.ghost ? 7 : 5 }))),
        g({}, W.map((w, i) => g({},
          text(col(i, m), vy(i), w.f(w.val(m)), { cls: w.ghost ? 'k-num-accent' : 'k-num' }),
          trail(C[i][0], C[i][1], R, w.stepDeg * m, w.stack ? (m === 0 ? '0, 2' : m === 1 ? '1, 3' : '') : m, w.ghost, { inset: 16, outset: w.stack ? (ph ? 14 : 22) : 13 })))))),
      ph ? text(L.W / 2, L.H - 34, 'leitura × leitura = a da imagem', { cls: 'k-tick' }) : pow(L.W / 2, L.H - 18, ['leitura × leitura = leitura da imagem: (−1)', ['m'], ' cos(22,5° m) = cos(157,5° m)'], { cls: 'k-note' }),
      ph ? pow(L.W / 2, L.H - 12, ['(−1)', ['m'], ' cos(22,5° m) = cos(157,5° m)']) : text(L.W / 2, L.H - 50, 'leitura: a posição do ponto da esquerda para a direita', { cls: 'k-tick' }),
    ];
  };

  const triple = L => {
    const ph = L.phone;
    const A = ph ? plot({ x: 40, y: 60, w: 300, h: 170, xs: [-0.5, 3.7], ys: [-0.5, 1.1] }) : plot({ x: 70, y: 56, w: 610, h: 170, xs: [-0.5, 6.7], ys: [-0.5, 1.1] });
    const t24 = f => m => cosd(360 * f * m / 24000);
    const out = m => (m % 3 ? 0 : cosd(45 * m / 3));
    const ms = range(0, ph ? 3 : 6);
    const tri = (x, y) => path(`M${x} ${y - 5}L${x + 4.5} ${y + 3.5}L${x - 4.5} ${y + 3.5}Z`, { cls: 'l5-mark-tri' });
    const sq = (x, y) => rect(x - 4, y - 4, 8, 8, { cls: 'l5-mark-sq' });
    const dia = (x, y) => path(`M${x} ${y - 5}L${x + 4.5} ${y}L${x} ${y + 5}L${x - 4.5} ${y}Z`, { cls: 'l5-mark-dia' });
    const ring = (x, y) => circle(x, y, 4.5, { cls: 'l5-ring-ghost' });
    const series = [[-0.27, 1000, 'l5-mark-tri-stem', tri], [0.2, 7000, 'l5-mark-sq-stem', ring], [0.38, 9000, 'l5-mark-dia-stem', dia]];
    const F = ph ? plot({ x: 40, y: 380, w: 290, h: 110, xs: [0, 12000], ys: [0, 0.45] }) : plot({ x: 70, y: 370, w: 300, h: 120, xs: [0, 12000], ys: [0, 0.45] });
    return [
      text(A.x0, A.y0 - 22, ph ? 'taxa × 3: 24.000 amostras/s' : 'taxa aumentada por 3, 24.000 amostras/s: três tons, um terço cada', { anchor: 'start', cls: 'k-name' }),
      axes(A, { yTicks: [[1, '1'], [1 / 3, '⅓'], [-1 / 3, `${M}⅓`]], xTicks: ms.map(m => [m, m ? String(m) : 'm = 0']) }),
      ms.map(m => series.map(([o, f, cls, mk]) => { const v = t24(f)(m) / 3; return g({}, line(A.X(m + o), A.Y(0), A.X(m + o), A.Y(v), { cls }), mk(A.X(m + o), A.Y(v))); })),
      stems(A, pts(out, ms), { dot: 4.5 }),
      legendDots(ph ? 40 : 70, A.y1 + 50, [['tri-stem', '⅓ de 1.000 Hz'], ['ring-stem', '⅓ de 7.000 Hz'], ['dia-stem', '⅓ de 9.000 Hz'], ['stem', ph ? 'saída = soma' : 'a saída, a soma deles']], ph ? { cols: 2, dx: 150, dy: 22 } : { maxW: 660 }),
      text(F.x0, F.y0 - 34, ph ? 'tons depois dos zeros' : 'os tons depois dos zeros', { anchor: 'start', cls: 'k-name' }),
      axes(F, { xTicks: ph ? [[0, '0'], [4000, '4.000'], [8000, '8.000'], [12000, '12.000']] : [[0, '0'], [4000, '4.000'], [8000, '8.000'], [12000, '12.000 Hz']], yTicks: [[1 / 3, '⅓']], zero: false }),
      line(F.X(4000), F.y0 - 6, F.X(4000), F.y1, { cls: 'k-guide' }),
      line(F.X(12000), F.y0 - 6, F.X(12000), F.y1, { cls: 'k-guide' }),
      text(F.X(12000), F.y0 - 12, 'limite', { anchor: 'middle', cls: 'k-tick' }),
      text(F.X(4000), F.y0 - 12, 'espelho', { cls: 'k-tick' }),
      bars(F, [{ x: 1000, v: 1 / 3, label: '' }, { x: 7000, v: 1 / 3, label: '', cls: 'k-bar-hatch', fill: `url(#${L.slug}-hatch)` }, { x: 9000, v: 1 / 3, label: '', cls: 'k-bar-hatch', fill: `url(#${L.slug}-hatch)` }], { width: ph ? 12 : 14 }),
      text(F.X(1000), F.Y(1 / 3) - 8, '1.000', { cls: 'k-num' }),
      text(F.X(7000) - 4, F.Y(1 / 3) - 8, '7.000', { anchor: 'end', cls: 'k-num-accent' }),
      text(F.X(9000) + 4, F.Y(1 / 3) - 8, '9.000', { anchor: 'start', cls: 'k-num-accent' }),
      text(F.X(8000), F.y1 + 40, ph ? 'imagens em 8.000 ± 1.000' : 'imagens em 8.000 − 1.000 e 8.000 + 1.000', { cls: 'k-note-accent', style: 'font-size:15px' }),
    ];
  };

  const byTwo = L => {
    const ph = L.phone, R = ph ? 74 : 96;
    const [cx, cy] = ph ? [236, 150] : [440, 160];
    const p157 = at(cx, cy, R, 157.5), p202 = at(cx, cy, R, 202.5);
    const dia = (x, y) => path(`M${x} ${y - 6}L${x + 5.5} ${y}L${x} ${y + 6}L${x - 5.5} ${y}Z`, { cls: 'l5-mark-dia' });
    return [
      rim(cx, cy, R),
      text(ph ? L.W / 2 : cx, cy - R - 24, ph ? 'uma roda, 16.000 amostras/s' : 'taxa aumentada por 2: uma roda, 16.000 amostras/s', { cls: 'k-name' }),
      path(`M${cx + R * 0.5} ${cy}A${R * 0.5} ${R * 0.5} 0 0 0 ${(cx + R * 0.5 * cosd(202.5)).toFixed(1)} ${(cy - R * 0.5 * sind(202.5)).toFixed(1)}`, { cls: 'k-arrow', 'marker-end': `url(#${L.slug}-arrow)` }),
      line(cx, cy, p202[0], p202[1], { cls: 'l5-spoke-ghost' }), line(cx, cy, p157[0], p157[1], { cls: 'l5-spoke-ghost' }),
      line(p157[0], cy, p202[0], p202[1], { cls: 'l5-drop' }), line(p157[0], p157[1], p157[0], cy, { cls: 'l5-drop' }),
      dia(p202[0], p202[1]), circle(p157[0], p157[1], 7, { cls: 'l5-ghost' }),
      text(p157[0] - 14, p157[1] - 6, '7.000 Hz: 157,5°', { anchor: 'end', cls: 'k-num-accent' }),
      text(p202[0] - 14, p202[1] + 16, '9.000 Hz: 202,5°', { anchor: 'end', cls: 'k-num-accent' }),
      text(cx + 6, cy - R * 0.5 - 8, '202,5°', { anchor: 'start', cls: 'k-tick' }),
      text(ph ? L.W / 2 : cx, cy + R + 32, ph ? 'mesma leitura, mesmas amostras:' : 'a mesma leitura, portanto as mesmas amostras:', { cls: 'k-note', style: 'font-size:15px' }),
      text(ph ? L.W / 2 : cx, cy + R + 54, 'uma imagem, e não duas', { cls: 'k-note', style: 'font-size:15px' }),
    ];
  };

  const target = L => {
    const ph = L.phone, P = curvesPlot(ph);
    const s31 = share(31);
    return [
      curvesAxes(P, ph, 3400, '; não conta'), specBoxes(P), ideal(P),
      curve(P, s31, { cls: 'l5-c31', n: 480 }),
      k.check(P.X(300) + 8, P.Y(1.1) - 14),
      text(P.X(300) + 22, P.Y(1.1) - 8, ph ? 'voz: 95% a 107%' : 'voz medida: 95% a 107%', { anchor: 'start', cls: 'k-num', style: ph ? 'font-size:11px' : undefined }),
      circle(P.X(4600), P.Y(s31(4600)), 4, { cls: 'k-stem-accent-dot' }),
      pointer(P, 4600, s31(4600), 0.3, ph ? 'imagens: 7,3%' : 'imagens medidas: pico de 7,3%', 'k-num-accent'),
      text(P.X(4600) + 8, P.Y(0.3) + 18, ph ? '4.600 Hz: teto 8%' : 'em 4.600 Hz, pouco abaixo do teto de 8%', { anchor: 'start', cls: 'k-tick' }),
      k.check(P.X(7700) - 8, P.Y(0.08) - 14),
      legendDots(ph ? 30 : 70, P.y1 + (ph ? 56 : 62), [['l5-c31', ph ? '31 pesos' : 'o filtro de 31 pesos'], ['l5-ideal-thin', 'o degrau ideal'], ['box', ph ? 'meta' : 'meta: 90% a 110%, abaixo de 8%'], ['gap', 'o vão']], ph ? { cols: 2, dx: 160 } : { maxW: 620 }),
    ];
  };

  const bridge = L => {
    const ph = L.phone;
    if (ph) {
      const bw = 150, bh = 52, gap = 30, cols = [[18, 'subida', ['sua linha', '8.000/s'], ['põe zeros', 'um 0 por buraco'], ['passa-baixas', 'ganho 2, 4.000 Hz'], ['banda larga', '16.000/s']], [192, 'descida', ['banda larga', '16.000/s'], ['passa-baixas', 'ganho 1, 4.000 Hz'], ['uma sim, outra não', 'sem as ímpares'], ['sua linha', '8.000/s']]];
      return cols.map(([x, name, ...bs]) => g({},
        text(x + bw / 2, 30, name, { cls: 'k-name' }),
        bs.slice(0, -1).map((_, i) => arrow(L.slug, [[x + bw / 2, 48 + i * (bh + gap) + bh + 2], [x + bw / 2, 48 + (i + 1) * (bh + gap) - 4]])),
        bs.map(([n, s], i) => box(x, 48 + i * (bh + gap), bw, bh, { name: n, sub: s, cls: n === 'passa-baixas' ? 'l5-box-accent' : 'k-box' })),
      )).concat([text(L.W / 2, L.H - 32, 'setas: o caminho das amostras', { cls: 'k-tick' }), text(L.W / 2, L.H - 12, 'mesma frequência; muda o lugar e o ganho', { cls: 'k-tick' })]);
    }
    const bw = 142, bh = 56, gap = 24, x0 = 70;
    const rows = [[44, 'subida', ['sua linha', '8.000 amostras/s'], ['põe zeros', 'um 0 por buraco'], ['passa-baixas', 'ganho 2, 4.000 Hz'], ['banda larga', '16.000 amostras/s']], [160, 'descida', ['banda larga', '16.000 amostras/s'], ['passa-baixas', 'ganho 1, 4.000 Hz'], ['uma sim, outra não', 'sem as ímpares'], ['sua linha', '8.000 amostras/s']]];
    return rows.map(([y, name, ...bs]) => g({},
      text(x0 - 4, y + bh / 2 + 5, name, { anchor: 'end', cls: 'k-name' }),
      bs.slice(0, -1).map((_, i) => arrow(L.slug, [[x0 + i * (bw + gap) + bw + 2, y + bh / 2], [x0 + (i + 1) * (bw + gap) - 4, y + bh / 2]])),
      bs.map(([n, s], i) => box(x0 + i * (bw + gap), y, bw, bh, { name: n, sub: s, cls: n === 'passa-baixas' ? 'l5-box-accent' : 'k-box' })),
    )).concat([text(L.W / 2, L.H - 14, 'setas: o caminho das amostras. A frequência de corte não muda; o lugar e o ganho mudam.', { cls: 'k-tick' })]);
  };

  const fig = (name, size, phoneH, title, desc, caption, body, notes = null) => ({
    name, w: 720, h: size, phone: { w: 360, h: phoneH }, title, desc, caption, ...(notes && { steps: notes.length, notes }), css: CSS,
    eyebrow: 'Lição 5 · mudança da taxa de amostragem', body: (kk, L) => body(L),
  });

  return [
    fig('meter', 400, 430, 'O medidor: um tom e um fantasma',
      'Num medidor de frequência de 0 a 8.000 Hz, um tom de 1.000 Hz aparece com metade do tamanho, junto com um fantasma do mesmo tamanho em 7.000 Hz; com o tom em 500 Hz, o fantasma fica em 7.500 Hz.',
      'O lado de banda larga no medidor de frequência, duas vezes. O fantasma, do tamanho do que sobrou do tom, fica acima de 4.000 Hz e anda para o outro lado.', meter,
      ['O tom está em 1.000 Hz. Ele chega com metade do tamanho, e há um fantasma do mesmo tamanho em 7.000 Hz.', 'O tom desce para 500 Hz, e o fantasma sobe para 7.500 Hz.']),
    fig('upsample', 412, 412, 'Aumentar a taxa: um zero em cada buraco',
      'Oito amostras do tom de 1.000 Hz, a 8.000 amostras por segundo, se afastam para ocupar uma posição sim, outra não, de uma linha de 16.000 amostras por segundo, e um zero cai em cada buraco.',
      'A ponte sem filtro. A amostra n vai para a posição m = 2n, e toda posição ímpar ganha um 0.', upsample,
      ['As suas amostras do tom, 8.000 por segundo.', 'Na linha de banda larga, cada uma ocupa a posição do mesmo instante, m = 2n.', 'Uma posição sim, outra não, está vazia, então ganha um 0.']),
    fig('wheel-two-speeds', 430, 800, 'Os mesmos tons, dois ritmos de roda',
      'Numa roda a 8.000 amostras por segundo, 1.000 Hz dá passos de 45 graus e 7.000 Hz dá passos de 315 graus, caindo nos pontos espelhados de 1.000 Hz; a 16.000 amostras por segundo, os passos são de 22,5 e 157,5 graus, e a meia volta passa de 4.000 Hz para 8.000 Hz.',
      'Os mesmos dois tons nas duas linhas. A 8.000 amostras/s, 7.000 Hz cai nos pontos espelhados de 1.000 Hz. A 16.000 amostras/s, ele tem pontos só dele.', wheelTwo,
      ['Amostra 0: todos os pontos bem à direita.', 'Amostra 1. Na sua linha, um ponto fica em cima do outro: mesma leitura. Na banda larga, eles ficam em lados opostos.', 'Amostras 2 a 4. Repare que a roda da sua linha continua formando pares.', 'Amostra 1 outra vez: leituras iguais na sua linha e opostas na banda larga.']),
    fig('stems', 590, 650, 'Os zeros são a soma de duas metades',
      'A saída com os zeros coincide com o tom real de 1.000 Hz nas amostras pares e vale zero nas ímpares; metade de 1.000 Hz mais metade de 7.000 Hz dá exatamente essa saída, com as metades concordando nas amostras pares e se cancelando nas ímpares.',
      'Em cima: a saída da ponte, com os zeros, contra o tom real de banda larga. Embaixo: metade de 1.000 Hz (triângulos) e metade de 7.000 Hz (anéis) em cada m; a soma, nas hastes cheias e nos zeros vazados, é exatamente aquela saída.', stemsFig),
    fig('two-dots', 400, 560, 'Leituras iguais, leituras opostas',
      'Numa roda a 16.000 amostras por segundo, o ponto de 1.000 Hz dá passos de 22,5 graus e o de 7.000 Hz, de 157,5 graus; nas amostras pares as leituras são iguais, nas ímpares são opostas, então metade mais metade dá 1,00; 0; 0,71; 0; 0,00.',
      'Os dois pontos numa roda só, a 16.000 amostras/s. Amostras pares: pontos espelhados em relação ao eixo horizontal, mesma leitura. Amostras ímpares: leitura oposta.', twoDots,
      ['m = 0: os dois bem à direita. Leituras iguais.', 'm = 1: meia volta e 22,5° para trás. As leituras são opostas.', 'm = 2: as duas meias voltas fazem uma volta inteira. Pontos espelhados, leituras iguais.', 'm = 3: sobra uma meia volta. Leituras opostas.', 'm = 4: as duas leituras valem 0.', 'De volta a m = 1, o caso mais claro: 0,92 e −0,92.']),
    fig('mirror', 360, 380, 'Todo tom tem uma imagem do outro lado de 4.000 Hz',
      'Numa faixa de tons de 0 a 8.000 Hz com um espelho em 4.000 Hz, 1.000 Hz faz par com 7.000 Hz e 3.000 Hz com 5.000 Hz, e a faixa da voz tem uma cópia invertida de 4.600 a 7.700 Hz.',
      'Um tom e a imagem dele ficam à mesma distância de 4.000 Hz, um de cada lado, então a voz inteira reaparece de cabeça para baixo de 4.600 a 7.700 Hz.', mirror,
      ['1.000 Hz está 3.000 abaixo do espelho. A imagem está 3.000 acima.', 'Suba o tom para 3.000 Hz, e a imagem desce para 5.000.', 'Agora faça isso com todos os tons de uma voz.']),
    fig('fill', 320, 380, 'Preencha o buraco com a média',
      'Entre as amostras 1,00 e 0,71, o buraco recebe a média das duas, 0,85, enquanto o tom real de 1.000 Hz vale 0,92 ali.',
      'A média dos vizinhos preenche o buraco com 0,85. O tom real passa por 0,92: chega perto, mas não acerta.', fill),
    fig('average-gain', 370, 370, 'A média dos vizinhos faz um degrau suave demais',
      'O que a média dos vizinhos deixa de cada tom depois dos zeros, metade de 1 + cos φ, cai suavemente de 100% em 0 Hz até 0% em 8.000 Hz, enquanto o ideal fica em 100% até 4.000 Hz e em 0% acima; 1.000 Hz fica com 96% e a imagem com 4%, 3.000 Hz fica com 69% e a imagem com 31%.',
      'O que a média dos vizinhos deixa de cada tom, em porcentagem do tamanho na sua linha, comparado com o ideal. Ela desce devagar onde o ideal faz um degrau, por isso 3.000 Hz fica com 69% e a imagem em 5.000 Hz ainda leva 31%.', avgGain),
    fig('gain-curves', 430, 440, 'Filtros mais longos fazem um degrau mais íngreme',
      'Parte de cada tom na saída, de 0 a 8.000 Hz, para a média dos vizinhos e para filtros de 7, 15 e 31 pesos, comparada com o degrau ideal; filtros mais longos descem mais de repente em 4.000 Hz, e os longos passam do ponto logo abaixo do degrau e ondulam logo acima.',
      'Cada curva é o tamanho na saída de um filtro, em porcentagem do tamanho do tom na sua linha. Os dois traços em pé marcam o vão entre o topo da voz, 3.400 Hz, e a imagem dele, 4.600 Hz. Quanto mais longo o filtro, mais íngreme o degrau, mas a ondulação diminui devagar.', gainCurves),
    fig('downsample', 380, 680, 'Com a taxa reduzida, 6.000 Hz vira 2.000 Hz',
      'Onze amostras de um tom de 6.000 Hz a 16.000 amostras por segundo perdem todas as ímpares; as que ficam, 1, 0, −1, 0, 1, 0, são um tom de 2.000 Hz na sua linha, porque 270 graus para a frente dá no mesmo lugar que 90 graus para trás.',
      'Fique com uma amostra sim, outra não, do chiado, e o ponto gira 270° entre duas que ficam, o mesmo lugar de 90° para trás: um tom de 2.000 Hz, em tamanho inteiro.', downsample,
      ['Um tom de 6.000 Hz a 16.000 amostras/s. As amostras ímpares vão ser jogadas fora.', 'O que sobra, a 8.000 por segundo: 1, 0, −1, 0, 1, 0.', 'Um tom de 2.000 Hz passa por todas as amostras que ficaram.', 'Na roda: 270° para a frente é o mesmo que 90° para trás.']),
    fig('flip', 370, 600, 'Uma meia volta por amostra cria a imagem',
      'Três rodas andam juntas: um ponto que dá meia volta, 180 graus, a cada amostra, o tom a 22,5 graus e a imagem a 157,5 graus; em toda amostra, o produto das duas primeiras leituras é a terceira: 1,00; −0,92; 0,71; −0,38.',
      'Multiplique a leitura da meia volta pela leitura do tom, amostra por amostra, e você tem a leitura de um ponto que gira 180° − 22,5° = 157,5°: a imagem.', flip,
      ['m = 0: 1 vezes 1.', 'm = 1: a primeira roda marca −1, então o resultado é a leitura do tom com o sinal trocado.', 'm = 2: a primeira roda marca 1 outra vez.', 'm = 3: −1 de novo. O terceiro ponto veio dando passos de 157,5° o tempo todo.']),
    fig('triple', 560, 570, 'Aumentar a taxa por 3 cria duas imagens',
      'Com a taxa aumentada por 3, o tom vira 1; 0; 0; 0,71; 0; 0; 0,00, que é um terço de 1.000 Hz mais um terço de 7.000 Hz mais um terço de 9.000 Hz: duas imagens, em 8.000 Hz menos e mais 1.000 Hz.',
      'Taxa aumentada por 3: o tom fica com um terço, e duas imagens levam um terço cada uma, à distância do tom para cada lado de 8.000 Hz.', triple),
    fig('by-two', 330, 330, 'Aumentar a taxa por 2 cria uma imagem só',
      'A 16.000 amostras por segundo, 9.000 Hz gira 202,5 graus por amostra, o mesmo lugar de 157,5 graus para trás, então a leitura dele coincide com a de 7.000 Hz em toda amostra, e as amostras são as mesmas.',
      'Por que aumentar a taxa por 2 cria uma imagem só: 9.000 Hz gira 202,5°, o que é 157,5° para trás. A leitura dele é a de 7.000 Hz, então as amostras são as mesmas.', byTwo),
    fig('target', 410, 400, 'A meta da sua ponte',
      'O filtro de 31 pesos deixa a faixa da voz entre 95% e 107%, dentro do quadro de 90% a 110%, e a ondulação nas imagens tem o pico de 7,3% em 4.600 Hz, pouco abaixo do teto de 8%.',
      'A especificação e o filtro que a atende. A curva de 31 pesos fica dentro do quadro da voz e abaixo do teto, com apenas 0,7% de margem em 4.600 Hz.', target),
    fig('bridge', 270, 410, 'Onde o filtro fica, em cada sentido',
      'Na subida: a sua linha a 8.000 amostras por segundo, os zeros, um passa-baixas com a frequência de corte em 4.000 Hz e ganho 2, a linha de banda larga. Na descida: a linha de banda larga, o mesmo passa-baixas com ganho 1, o descarte de uma amostra sim, outra não, e a sua linha.',
      'Subida: primeiro os zeros, depois o filtro, porque as imagens só existem depois que os zeros as criam. Descida: primeiro o filtro, depois o descarte, porque depois do descarte um alias e um tom de verdade ficam iguais.', bridge),
  ];
};
