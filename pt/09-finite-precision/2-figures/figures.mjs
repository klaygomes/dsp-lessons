export default k => {
  const { g, line, path, rect, circle, text, plot, axes, band, arrow, check, cross, box, step, attrs, fmt, hz, cosd, sind, range } = k;
  const M = '−';
  const FS = 8000;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const angle = f => 360 * f / FS;

  const rich = (x, y, s, o = {}) => {
    const { anchor = 'start', cls = 'k-num', size, ...rest } = o;
    const parts = String(s).split(/\^\{([^}]*)\}/);
    const body = parts.map((p, i) => (i % 2 ? `<tspan dy="-5" font-size="0.72em">${esc(p)}</tspan><tspan dy="5">​</tspan>` : esc(p))).join('');
    return `<text ${attrs({ x: r2(x), y: r2(y), 'text-anchor': anchor, cls, style: size ? `font-size:${size}px` : undefined, ...rest })}>${body}</text>`;
  };
  const richWidth = (s, size = 12) => String(s).split(/\^\{([^}]*)\}/).reduce((w, p, i) => w + p.length * size * (i % 2 ? 0.43 : 0.6), 0);

  const xMark = (x, y, o = {}) => {
    const { s = 5, cls = 'k-stem' } = o;
    return path(`M${r2(x - s)} ${r2(y - s)}L${r2(x + s)} ${r2(y + s)}M${r2(x + s)} ${r2(y - s)}L${r2(x - s)} ${r2(y + s)}`, { cls });
  };
  const chipPole = (x, y, accent = false, s = 5.5) => xMark(x, y, { s, cls: accent ? 'k-stem-accent' : 'k-stem' });
  const laptopPole = (x, y, s = 4) => g({}, circle(x, y, s + 4.5, { cls: 'k-guide' }), xMark(x, y, { s, cls: 'k-axis' }));
  const zeroMark = (x, y, r = 5) => g({}, circle(x, y, r, { cls: 'k-mask' }), circle(x, y, r, { cls: 'k-line' }));
  const keyRow = (x, y, items, o = {}) => {
    const { dx = 230, dy = 22, cols = items.length } = o;
    return g({}, items.map(([mark, label], i) => {
      const lx = x + (i % cols) * dx, ly = y + Math.floor(i / cols) * dy;
      return g({}, mark(lx + 10, ly - 4), text(lx + 26, ly, label, { anchor: 'start', cls: 'k-label' }));
    }));
  };
  const keyLaptop = (x, y) => laptopPole(x, y, 3.5);
  const keyChip = (x, y) => chipPole(x, y, false, 5);
  const keyZero = (x, y) => zeroMark(x, y, 5);

  const polymul = (a, b) => { const out = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { out[i + j] += x * y; })); return out; };
  const notch = (f, r) => { const c = cosd(angle(f)), a = [1, -2 * r * c, r * r], b = [1, -2 * c, 1], kk = (a[0] + a[1] + a[2]) / (b[0] + b[1] + b[2]); return [b.map(v => kk * v), a]; };
  const multiplied = (fs, r) => fs.reduce(([B, A], f) => { const [b, a] = notch(f, r); return [polymul(B, b), polymul(A, a)]; }, [[1], [1]]);
  const gain = (B, A, f) => {
    const w = 2 * Math.PI * f / FS;
    const ev = c => c.reduce(([re, im], v, n) => [re + v * Math.cos(w * n), im - v * Math.sin(w * n)], [0, 0]);
    const [br, bi] = ev(B), [ar, ai] = ev(A);
    return Math.hypot(br, bi) / Math.hypot(ar, ai);
  };
  const run = (B, A, x, clip = false) => {
    const y = [];
    x.forEach((_, n) => {
      let v = 0;
      B.forEach((b, i) => { if (n - i >= 0) v += b * x[n - i]; });
      A.forEach((a, i) => { if (i && n - i >= 0) v -= a * y[n - i]; });
      y.push(clip ? Math.max(-1, Math.min(1, v)) : v);
    });
    return y;
  };
  const WHINES = [1900, 2000, 2100];
  const [LB, LA] = multiplied(WHINES, 0.98);
  const CB = [30, 0, 90, 0, 90, 0, 30].map(v => v / 32), CA = [32, 0, 91, 0, 88, 0, 28].map(v => v / 32);
  const CHIP_POLES = [[1.05668, 1817.4], [0.83776, 2000], [1.05668, 2182.6]];

  const unit = (P, re, im) => [P.X(re), P.Y(im)];
  const polar = (P, r, f) => unit(P, r * cosd(angle(f)), r * sind(angle(f)));
  const arcPath = (P, r, f0, f1, n = 80) => range(0, n).map(i => { const [x, y] = polar(P, r, f0 + (f1 - f0) * i / n); return `${i ? 'L' : 'M'}${r2(x)} ${r2(y)}`; }).join('');
  const fullCircle = (cx, cy, R, o = {}) => circle(cx, cy, R, { cls: 'k-wheel', fill: 'none', ...o });
  const trace = (P, ys, o = {}) => path(ys.map((v, n) => `${n ? 'L' : 'M'}${r2(P.X(n))} ${r2(P.Y(v))}`).join(''), { pathLength: 1, ...o });

  const threeNotches = L => {
    const ph = L.phone, xs = [1500, 2500];
    const P = plot({ x: ph ? 46 : 80, y: 74, w: ph ? 290 : 590, h: 170, xs, ys: [0, 1.1] });
    const ticks = ph ? [[1500, '1.500'], [1900, '1.900'], [2100, '2.100'], [2500, '2.500']]
      : [[1500, '1.500'], [1700, '1.700'], [1900, '1.900'], [2000, '2.000'], [2100, '2.100'], [2300, '2.300'], [2500, '2.500']];
    const tri = f => path(`M${r2(P.X(f) - 6)} ${P.y0 - 18}L${r2(P.X(f) + 6)} ${P.y0 - 18}L${r2(P.X(f))} ${P.y0 - 8}Z`, { cls: 'k-bar-soft', fill: undefined });
    return [
      axes(P, { yTicks: [[0, '0%'], [0.5, '50%'], [1, '100%']], xTicks: ticks, zero: false, xTitle: 'tom (Hz)', yTitle: ph ? 'quanto passa' : 'quanto de cada tom passa' }),
      line(P.x0, P.Y(1), P.x1, P.Y(1), { cls: 'k-grid' }),
      k.curve(P, f => gain(LB, LA, f), { n: 600 }),
      WHINES.map(tri),
      text(P.X(2000), P.y0 - 28, ph ? 'as três alturas do apito' : 'o apito passeia entre três alturas', { cls: 'k-label' }),
      ph ? '' : text(P.X(1600), P.Y(1) + 22, 'a voz passa: 99,6% em 1.500 Hz', { cls: 'k-tick' }),
    ];
  };

  const hum = L => {
    const ph = L.phone, N = 241, x = [0.1, ...Array(N - 1).fill(0)];
    const yl = run(LB, LA, x), yc = run(CB, CA, x, true);
    const mk = (y0, ys) => plot({ x: ph ? 40 : 70, y: y0, w: ph ? 300 : 620, h: ph ? 96 : 104, xs: [0, N - 1], ys });
    const [A, B] = [mk(66, [-0.13, 0.13]), mk(250, [-1.3, 1.3])];
    const ticks = ph ? [[0, 'n = 0'], [120, '120'], [240, '240']] : [[0, 'n = 0'], [80, '80'], [160, '160'], [240, '240']];
    const strip = (P, title, lim) => g({},
      lim === 1 ? band(P, -1, 1, { edges: false }) : '',
      axes(P, { yTicks: [[lim, `+${String(lim).replace('.', ',')}`], [-lim, `${M}${String(lim).replace('.', ',')}`]], xTicks: ticks, xTitle: ph ? 'amostras (8 por ms)' : 'amostras depois do estalo (8 por ms)', zero: true }),
      text(P.x0, P.y0 - 14, title, { anchor: 'start', cls: 'k-name' }));
    const clipAt = yc.findIndex(v => Math.abs(v) >= 1);
    return [
      strip(A, ph ? 'no notebook, 10× maior' : 'no notebook: o estalo morre (desenhado 10× maior)', 0.1),
      strip(B, ph ? 'no chip' : 'no chip: o estalo cresce, e depois é cortado', 1),
      text(L.W - 8, B.y0 - 14, ph ? 'sombra: de −1 a +1' : 'sombra: o que o chip guarda, de −1 a +1', { anchor: 'end', cls: 'k-tick' }),
      step(1, 'no notebook o estalo passa, e o som que fica vai morrendo', trace(A, yl, { cls: 'k-line', style: 'stroke-width:1.4', anim: { k: 'draw', d: 0, len: 2 } }),
        text(A.X(5), A.Y(0.085), 'o estalo', { anchor: 'start', cls: 'k-tick' }),
        text(A.X(ph ? 34 : 30), A.Y(0.045), ph ? 'um som fraco vai sumindo' : 'depois um som fraquinho que vai sumindo', { anchor: 'start', cls: 'k-tick' })),
      step(1, 'no chip o mesmo estalo começa com cara de inofensivo', trace(B, yc.slice(0, 33), { cls: 'k-stem-accent', style: 'stroke-width:1.2' })),
      step(2, 'no chip o som cresce a cada amostra até bater nos dois limites', g({}, path(yc.slice(32, clipAt + 1).map((v, n) => `${n ? 'L' : 'M'}${r2(B.X(n + 32))} ${r2(B.Y(v))}`).join(''), { cls: 'k-stem-accent', style: 'stroke-width:1.2' }))),
      step(3, 'ele cresce 15,8 vezes a cada 50 amostras, e depois é cortado dos dois lados',
        path(yc.slice(clipAt).map((v, n) => `${n ? 'L' : 'M'}${r2(B.X(n + clipAt))} ${r2(B.Y(v))}`).join(''), { cls: 'k-stem-accent', style: 'stroke-width:1.2' }),
        g({ anim: { k: 'in', d: 5, len: 0.8 } },
          line(B.X(clipAt), B.y0 - 4, B.X(clipAt), B.Y(1) - 2, { cls: 'k-axis' }),
          text(B.X(clipAt) + 6, B.y0 + 2, ph ? '1º corte: n = 76' : '1º corte: n = 76, 9,5 ms', { anchor: 'start', cls: 'k-tick' }),
          text(ph ? L.W / 2 : B.x0, B.y1 + (ph ? 56 : 62), ph ? 'cresce ×15,8 a cada 50 amostras,' : 'cresce ×15,8 a cada 50 amostras, e é cortado dos dois lados', { anchor: ph ? 'middle' : 'start', cls: 'k-note-accent' }),
          ph ? text(L.W / 2, B.y1 + 78, 'e é cortado dos dois lados', { cls: 'k-note-accent' }) : '')),
    ];
  };

  const coefficients = L => {
    const ph = L.phone, rows = ph ? [80, 150, 220] : [84, 156, 228];
    const lx = ph ? 12 : 40, cx = ph ? 176 : 330, sx = ph ? 268 : 500, sy = rows[1], R = ph ? 22 : 26;
    const names = [['x[n]', 'a entrada agora'], ['x[n − 2]', 'a entrada 2 amostras atrás'], ['y[n − 2]', 'a saída 2 amostras atrás']];
    const vals = ['0,905', '0,905', `${M}0,81`];
    return [
      rows.map((y, i) => g({},
        text(lx, y - 2, names[i][0], { anchor: 'start', cls: 'k-name' }),
        text(lx, y + 15, ph ? names[i][1].replace(/^a /, '').replace(' amostras', '') : names[i][1], { anchor: 'start', cls: 'k-tick' }),
        arrow(L.slug, [[ph ? 116 : 236, y], [cx - R - 4, y]]),
        circle(cx, y, R, { cls: 'k-mask' }), circle(cx, y, R, { cls: 'k-curve-input' }),
        text(cx, y + 4, vals[i], { cls: 'k-num-input' }),
        text(cx - R - 12, y - 6, '×', { cls: 'k-label', anchor: 'end' }),
        arrow(L.slug, i === 1 ? [[cx + R + 2, y], [sx - 22, y]] : [[cx + R + 2, y], [sx, y], [sx, y < sy ? sy - 22 : sy + 22]]))),
      circle(sx, sy, 18, { cls: 'k-mask' }), circle(sx, sy, 18, { cls: 'k-line' }), text(sx, sy + 6, '+', { cls: 'k-name', style: 'font-size:20px' }),
      arrow(L.slug, [[sx + 20, sy], [ph ? 304 : 590, sy]]),
      text(ph ? 310 : 598, sy + 5, 'y[n]', { anchor: 'start', cls: 'k-name' }),
      text(ph ? 300 : 598, sy + (ph ? 40 : 22), 'a saída', { anchor: ph ? 'middle' : 'start', cls: 'k-tick' }),
      text(cx, rows[0] - R - 12, 'os coeficientes', { cls: 'k-num-input' }),
      text(L.W / 2, L.H - 14, 'mude um número, e o filtro muda', { cls: 'k-note' }),
    ];
  };

  const br = v => String(v).replace('.', ',');
  const chipSteps = L => {
    const ph = L.phone;
    const row = (y0, title, lo, hi, s, kk, val, gapText, d) => {
      const P = plot({ x: ph ? 28 : 40, y: y0, w: ph ? 304 : 420, h: 40, xs: [lo, hi], ys: [0, 1] });
      const base = P.Y(0), stored = kk * s, tx = P.X(val), sx = P.X(stored);
      const ticks = range(Math.ceil(lo / s - 1e-9), Math.floor(hi / s + 1e-9)).map(n => g({},
        line(P.X(n * s), base - 8, P.X(n * s), base + 8, { cls: 'k-axis' }),
        text(P.X(n * s), base + 24, String(n), { cls: n === kk ? 'k-num' : 'k-tick' })));
      return [
        g({},
          text(P.x0, base - 84, title, { anchor: 'start', cls: 'k-name' }),
          line(P.x0 - 6, base, P.x1 + 6, base, { cls: 'k-line' }), ticks,
          text(P.x1 + 2, base + 42, ph ? 'números inteiros' : 'números inteiros guardados', { anchor: 'end', cls: 'k-tick' }),
          step(d, `o ${br(val)} do notebook fica entre dois risquinhos`,
            g({}, line(tx, base - 34, tx, base, { cls: 'k-guide' }), circle(tx, base - 34, 4, { cls: 'k-stem-soft-dot' }),
              text(tx + (val > stored ? 8 : -8), base - 40, `notebook ${br(val)}`, { anchor: val > stored ? 'start' : 'end', cls: 'k-num' })))),
        step(d + 1, `ele pula para o ${kk}, que vale ${br(stored)}`,
          g({ anim: { k: 'move', dx: tx - sx, d: d + 0.3, len: 1 } }, circle(sx, base, 6, { cls: 'k-stem-dot' })),
          g({ anim: { k: 'in', d: d + 1.2, len: 0.6 } },
            line(Math.min(tx, sx), base - 14, Math.max(tx, sx), base - 14, { cls: 'k-stem-accent' }),
            text(sx + (val > stored ? -10 : 10), base - 58, ph ? `${kk} = ${br(stored)}` : `guardado ${kk} = ${br(stored)}`, { anchor: val > stored ? 'end' : 'start', cls: 'k-num' }),
            text(P.x0, base + 62, gapText, { anchor: 'start', cls: 'k-num-accent' }))),
      ];
    };
    const A = row(ph ? 96 : 100, 'passo 1/128, o 0,81 da lição 6', 0.775, 0.8395, 1 / 128, 104, 0.81, ph ? '+0,0025: menos de meio passo' : 'erro +0,0025: menos de meio passo (meio passo é 0,0039)', 1);
    const B = row(ph ? 280 : 284, 'passo 1/32, o 2,8576 da regra', 2.735, 2.9525, 1 / 32, 91, 2.8576, ph ? `${M}0,0138: menos de meio passo` : `erro ${M}0,0138: menos de meio passo (meio passo é 0,0156)`, 3);
    const R = plot({ x: ph ? 28 : 40, y: ph ? 462 : 466, w: ph ? 240 : 420, h: 96, xs: [0, 4.2], ys: [0, 3] });
    const reach = [[1 / 128, '1/128', 127 / 128], [1 / 64, '1/64', 127 / 64], [1 / 32, '1/32', 127 / 32]];
    const bh = 18, gap = 30;
    const panel = g({},
      text(R.x0, R.y0 - 26, 'até onde cada passo chega', { anchor: 'start', cls: 'k-name' }),
      text(R.x0, R.y0 - 8, '127 passos, o maior número inteiro', { anchor: 'start', cls: 'k-tick' }),
      reach.map(([, name, top], i) => {
        const y = R.y0 + 12 + i * gap;
        return g({}, rect(R.x0, y, R.X(top) - R.x0, bh, { cls: 'k-bar' }), text(R.X(top) + 6, y + bh / 2 + 4, `${name}: ${fmt(top, 2)}`, { anchor: 'start', cls: 'k-num' }));
      }),
      line(R.x0, R.y0 + 2, R.x0, R.y0 + 18 + 2 * gap + bh, { cls: 'k-axis' }),
      [[0.81, '0,81'], [2.8576, '2,8576']].map(([v, s]) => g({}, line(R.X(v), R.y0 + 4, R.X(v), R.y0 + 18 + 2 * gap + bh, { cls: 'k-guide' }),
        text(R.X(v), R.y0 + 36 + 2 * gap + bh, s, { cls: 'k-tick' }))));
    return [A, B, panel];
  };

  const poleDrift = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 20, y: 70, w: 320, h: 320 * 0.33 / 0.54, xs: [-0.27, 0.27], ys: [0.79, 1.12] })
      : plot({ x: 150, y: 60, w: 420, h: 420 * 0.33 / 0.54, xs: [-0.27, 0.27], ys: [0.79, 1.12] });
    const lap = WHINES.map(f => polar(P, 0.98, f)), chip = CHIP_POLES.map(([r, f]) => polar(P, r, f));
    const toneLab = WHINES.map((f, i) => { const [x, y] = polar(P, 0.935, f); return text(x, y + 4, f === 1900 ? `${hz(f)} Hz` : hz(f), { cls: 'k-tick', style: ph ? 'font-size:10px' : undefined }); });
    const insetX = ph ? 20 : 14, insetY = ph ? 300 : 300, iw = ph ? 130 : 130, ih = 120;
    const IP = plot({ x: insetX + iw / 2 - 0.05 * (P.w / 0.54), y: insetY + 14, w: 0.1 * (P.w / 0.54), h: 0.13 * (P.w / 0.54), xs: [-0.05, 0.05], ys: [0.875, 1.005] });
    const labs = ph ? [[chip[0], ['1,0567', '1.817 Hz'], 'start'], [chip[2], ['1,0567', '2.183 Hz'], 'end']] : [[chip[0], ['1,0567 em 1.817 Hz'], 'start'], [chip[2], ['1,0567 em 2.183 Hz'], 'end']];
    return [
      text(P.X(0), P.Y(1.075), 'fora do círculo: o som cresce', { cls: 'k-note' }),
      text(ph ? P.X(-0.25) : P.x0 - 10, ph ? P.Y(0.83) : P.Y(0.93), ph ? '' : 'dentro: morre', { anchor: 'end', cls: 'k-note' }),
      path(arcPath(P, 1, 1680, 2320), { cls: 'k-wheel' }),
      text(P.X(0.255), P.Y(0.955), 'círculo unitário', { anchor: 'end', cls: 'k-tick' }),
      step(1, 'os polos do notebook no raio 0,98, em 1.900, 2.000 e 2.100 Hz',
        g({}, lap.map(([x, y]) => laptopPole(x, y)), toneLab, ph ? text(P.X(-0.25), P.Y(0.885), 'notebook: 0,98', { anchor: 'start', cls: 'k-num' }) : text(lap[2][0] - 16, lap[2][1] + 22, 'raio 0,98', { anchor: 'end', cls: 'k-num' }))),
      step(2, 'no chip os pares de fora atravessam o círculo e o par do meio vai para dentro',
        chip.map(([x, y], i) => g({ anim: { k: 'move', dx: lap[i][0] - x, dy: lap[i][1] - y, d: 1, len: 2 } }, chipPole(x, y, i !== 1)))),
      step(3, 'onde eles vão parar: 1,0567 em 1.817 e 2.183 Hz, 0,8378 em 2.000 Hz',
        g({ anim: { k: 'in', d: 3, len: 0.8 } },
          chip.map(([x, y], i) => arrow(L.slug, [[lap[i][0] + (x - lap[i][0]) * (i === 1 ? 0.45 : 0.18), lap[i][1] + (y - lap[i][1]) * (i === 1 ? 0.45 : 0.18)], [lap[i][0] + (x - lap[i][0]) * 0.82, lap[i][1] + (y - lap[i][1]) * 0.82]])),
          labs.map(([[x, y], lines, anchor]) => lines.map((s, j) => text(x + (anchor === 'start' ? 12 : -12), y + 4 + j * 15 - (lines.length - 1) * 7, s, { anchor, cls: 'k-num-accent' }))),
          text(chip[1][0] + 12, chip[1][1] + 4, ph ? '0,8378' : '0,8378 em 2.000 Hz', { anchor: 'start', cls: 'k-num' }))),
      step(4, 'o notch da lição 6, no mesmo zoom, vai de 0,9 para 0,9014, quase nada',
        g({ anim: { k: 'in', d: 4, len: 0.8 } },
          rect(insetX, insetY, iw, ih, { cls: 'k-frame', fill: 'none' }),
          path(`M${r2(IP.X(-0.045))} ${r2(IP.Y(Math.sqrt(1 - 0.045 ** 2)))}Q${r2(IP.X(0))} ${r2(IP.Y(1.001))} ${r2(IP.X(0.045))} ${r2(IP.Y(Math.sqrt(1 - 0.045 ** 2)))}`, { cls: 'k-wheel' }),
          laptopPole(IP.X(0), IP.Y(0.9)), chipPole(IP.X(0), IP.Y(0.9014)),
          text(insetX + iw + 12, insetY + 30, 'o notch da lição 6', { anchor: 'start', cls: 'k-label' }),
          text(insetX + iw + 12, insetY + 48, 'no mesmo zoom:', { anchor: 'start', cls: 'k-tick' }),
          text(insetX + iw + 12, insetY + 70, 'de 0,9 para 0,9014,', { anchor: 'start', cls: 'k-num' }),
          text(insetX + iw + 12, insetY + 88, 'não dá nem para ver', { anchor: 'start', cls: 'k-tick' }))),
      ph ? keyRow(28, L.H - 34, [[keyLaptop, 'polo no notebook'], [keyChip, 'polo no chip']], { cols: 1, dy: 22 })
        : keyRow(400, L.H - 50, [[keyLaptop, 'polo no notebook'], [keyChip, 'polo no chip']], { cols: 1, dy: 24 }),
    ];
  };

  const pileUp = L => {
    const ph = L.phone;
    const cards = [['1.900 Hz', `1 ${M} 0,1538 z^{${M}1} + 0,9604 z^{${M}2}`, 1900], ['2.000 Hz', `1 + 0,9604 z^{${M}2}`, 2000], ['2.100 Hz', `1 + 0,1538 z^{${M}1} + 0,9604 z^{${M}2}`, 2100]];
    const nx = ph ? 12 : 24, cx0 = ph ? 12 : 96, cw = ph ? 214 : 232, ch = 32, cy0 = ph ? 74 : 58, cgap = ph ? 52 : 44;
    const Z = ph ? plot({ x: 244, y: 214, w: 104, h: 60, xs: [-0.12, 0.12], ys: [0.93, 1.07] }) : plot({ x: 380, y: 150, w: 180, h: 60, xs: [-0.12, 0.12], ys: [0.95, 1.01] });
    const card = (x, y, w, s, o = {}) => g(o, rect(x, y, w, ch, { cls: 'k-box', rx: 5 }), rich(x + w / 2, y + 21, s, { anchor: 'middle' }));
    const poles = cards.map(([, , f]) => polar(Z, 0.98, f));
    const row1 = g({},
      text(nx, cy0 - (ph ? 30 : 16), ph ? 'um notch cada' : 'os três lados da realimentação, um por notch', { anchor: 'start', cls: 'k-name' }),
      cards.map(([name, s], i) => g({}, card(cx0, cy0 + i * cgap, cw, s), text(ph ? cx0 : nx, ph ? cy0 + i * cgap - 5 : cy0 + i * cgap + 21, name, { anchor: 'start', cls: 'k-tick' }))));
    const zoom = g({},
      path(arcPath(Z, 1, ph ? 1872 : 1760, ph ? 2128 : 2240), { cls: 'k-wheel' }),
      poles.map(([x, y]) => laptopPole(x, y, 3)),
      cards.map((_, i) => line(cx0 + cw + 2, cy0 + i * cgap + ch / 2, poles[i][0], poles[i][1] - 9, { cls: 'k-axis' })),
      text(Z.X(0), Z.y1 + 6, ph ? 'os polos' : 'cada cartão: o seu par de polos', { cls: 'k-tick' }));
    const rowY = ph ? [316, 384] : [240, 306], rw = ph ? 336 : 470;
    const merged = [[ph ? '1.900 × 2.100 Hz:' : 'o lado de 1.900 Hz vezes o de 2.100 Hz', `1 + 1,8972 z^{${M}2} + 0,9224 z^{${M}4}`], [ph ? 'depois × o de 2.000 Hz:' : 'vezes o de 2.000 Hz: o lado da realimentação da regra', `1 + 2,8576 z^{${M}2} + 2,7444 z^{${M}4} + 0,8858 z^{${M}6}`]];
    const mrow = i => g({}, text(cx0, rowY[i] - 8, merged[i][0], { anchor: 'start', cls: 'k-tick' }), card(cx0, rowY[i], rw, merged[i][1]));
    const notes = ph
      ? g({}, text(L.W / 2, 446, 'não dá para saber qual', { cls: 'k-note' }), text(L.W / 2, 466, 'número é de qual polo', { cls: 'k-note' }))
      : g({}, text(cx0, 370, 'agora não dá para saber qual número é de qual polo', { anchor: 'start', cls: 'k-note' }));
    const by = ph ? 520 : 426;
    const B = plot({ x: ph ? 70 : 150, y: by, w: ph ? 220 : 380, h: 100, xs: [0, 3], ys: [0, 1] });
    const vals = [[0.9604, 'um'], [1.8972, 'dois'], [2.8576, 'três']];
    const bar = i => { const [v, name] = vals[i], y = B.y0 + i * 28; return g({}, rect(B.x0, y, B.X(v) - B.x0, 18, { cls: 'k-bar' }), text(B.x0 - 8, y + 13, name, { anchor: 'end', cls: 'k-tick' }), v > 1.5 ? text(B.X(v) - 6, y + 13, fmt(v, 4), { anchor: 'end', cls: 'k-num', style: 'fill:var(--paper)' }) : text(B.X(v) + 6, y + 13, fmt(v, 4), { anchor: 'start', cls: 'k-num' })); };
    const barFrame = g({},
      rich(nx, by - 16, `o número do z^{${M}2}, com os notches multiplicados:`, { cls: 'k-name', anchor: 'start', size: ph ? 13 : undefined }),
      line(B.x0, B.y0 - 4, B.x0, B.y0 + 78, { cls: 'k-axis' }),
      line(B.X(127 / 64), B.y0 - 4, B.X(127 / 64), B.y0 + 82, { cls: 'k-axis' }),
      text(B.X(127 / 64), B.y0 + 98, 'o passo 1/64 chega a 1,98', { cls: 'k-tick' }),
      text(nx, by + (ph ? 130 : 136), ph ? 'como (1 + x)³ = 1 + 3x + 3x² + x³:' : 'como (1 + x)³ = 1 + 3x + 3x² + x³: números perto de 1 se empilham', { anchor: 'start', cls: 'k-tick' }),
      ph ? text(nx, by + 146, 'números perto de 1 se empilham', { anchor: 'start', cls: 'k-tick' }) : '');
    return [
      step(1, 'três cartões arrumadinhos, cada um ligado ao seu par de polos', row1, zoom),
      step(2, 'multiplique o primeiro e o último: 1,8972 no número do z elevado a menos 2', g({ anim: { k: 'move', dy: -30, d: 1, len: 1 } }, g({ anim: { k: 'in', d: 1, len: 0.6 } }, mrow(0))), g({ anim: { k: 'in', d: 1.4, len: 0.6 } }, bar(1))),
      step(3, 'multiplique pelo do meio: 2,8576, além do que o passo 1/64 alcança', g({ anim: { k: 'move', dy: -30, d: 2.4, len: 1 } }, g({ anim: { k: 'in', d: 2.4, len: 0.6 } }, mrow(1))), g({ anim: { k: 'in', d: 2.8, len: 0.6 } }, bar(2))),
      step(4, 'não dá mais para saber qual número é de qual polo', g({ anim: { k: 'in', d: 3.8, len: 0.8 } }, notes)),
      barFrame, bar(0),
    ];
  };

  const push = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 30, y: 46, w: 300, h: 330, xs: [-0.5, 0.5], ys: [0.28, 1.38] }) : plot({ x: 190, y: 34, w: 340, h: 374, xs: [-0.5, 0.5], ys: [0.28, 1.38] });
    const up = [[0.143, 81], [0.061, 90], [0.122, 99]], down = [[0.286, -90], [0.121, -90], [0.244, -90]];
    const chainOf = (start, segs) => { let [re, im] = start; return segs.map(([len, a]) => { const s = [re, im]; re += len * cosd(a); im += len * sind(a); return [s, [re, im], len]; }); };
    const p19 = [0.98 * cosd(85.5), 0.98 * sind(85.5)], p20 = [0, 0.98], p21 = [-p19[0], p19[1]];
    const c19 = chainOf(p19, up), c21 = chainOf(p21, up.map(([l, a]) => [l, 180 - a])), c20 = chainOf(p20, down);
    const draw = (segs, labels, side) => segs.map(([a, b, len]) => g({},
      arrow(L.slug, [unit(P, ...a), unit(P, ...b)], { cls: 'k-vec' }),
      labels ? text(P.X((a[0] + b[0]) / 2) + side * 10, P.Y((a[1] + b[1]) / 2) + 4, fmt(len, 3), { anchor: side > 0 ? 'start' : 'end', cls: 'k-num' }) : ''));
    const end19 = c19[2][1], end20 = c20[2][1];
    return [
      path(arcPath(P, 1, 1340, 2660), { cls: 'k-wheel' }),
      text(P.X(0.47), P.Y(0.83), 'círculo', { anchor: 'end', cls: 'k-tick' }),
      [p19, p20, p21].map(p => laptopPole(...unit(P, ...p))),
      draw(c19, true, 1), draw(c21, false, -1), draw(c20, true, 1),
      text(P.X(end19[0]) + 8, P.Y(end19[1]) - 26, ph ? 'polo 1.900 Hz:' : 'o polo de 1.900 Hz:', { anchor: 'start', cls: 'k-tick' }),
      text(P.X(end19[0]) + 8, P.Y(end19[1]) - 10, ph ? '≈ 0,32 p/ fora' : 'estimativa: 0,32 para fora', { anchor: 'start', cls: 'k-num-accent' }),
      text(P.X(c21[2][1][0]) - 8, P.Y(c21[2][1][1]) - 26, ph ? '2.100 Hz:' : 'o polo de 2.100 Hz:', { anchor: 'end', cls: 'k-tick' }),
      text(P.X(c21[2][1][0]) - 8, P.Y(c21[2][1][1]) - 10, ph ? '≈ 0,32 p/ fora' : 'estimativa: 0,32 para fora', { anchor: 'end', cls: 'k-num-accent' }),
      text(P.X(end20[0]) + 12, P.Y(end20[1]) - 12, ph ? 'polo 2.000 Hz:' : 'o polo de 2.000 Hz:', { anchor: 'start', cls: 'k-tick' }),
      text(P.X(end20[0]) + 12, P.Y(end20[1]) + 4, ph ? '≈ 0,65 p/ dentro' : 'estimativa: 0,65 para dentro', { anchor: 'start', cls: 'k-num-accent' }),
      ph ? g({}, keyRow(28, L.H - 54, [[keyLaptop, 'polo no notebook']]), text(18, L.H - 22, 'setas: estimativa, não o que andou', { anchor: 'start', cls: 'k-label' }))
        : g({}, keyRow(14, L.H - 40, [[keyLaptop, 'polo no notebook']]), text(14, L.H - 14, 'setas: a estimativa para cada coeficiente arredondado, na ordem 2,8576; 2,7444; 0,8858', { anchor: 'start', cls: 'k-label' })),
    ];
  };

  const tangent = L => {
    const ph = L.phone, eps = 0.35;
    const panel = (x0, y0, title, a, c) => {
      const P = plot({ x: x0, y: y0, w: ph ? 300 : 290, h: ph ? 170 : 180, xs: [-1.2, 1.2], ys: [-1.2, 1.2] });
      const f = x => a * x + c * x * x, root = (-a + Math.sqrt(a * a - 4 * c * eps)) / (2 * c);
      const inside = fn => { const xs = range(0, 480).map(i => -1.2 + 2.4 * i / 480).filter(x => Math.abs(fn(x)) <= 1.2); return { from: xs[0], to: xs[xs.length - 1] }; };
      const t1 = Math.min(1.2, 1.2 / a);
      return g({},
        text(P.x0, y0 - 12, title, { anchor: 'start', cls: 'k-name' }),
        line(P.x0, P.Y(0), P.x1, P.Y(0), { cls: 'k-axis' }),
        text(P.x1, P.Y(0) + 50, 'z, perto do polo', { anchor: 'end', cls: 'k-tick' }),
        line(P.X(-t1), P.Y(-t1 * a), P.X(t1), P.Y(t1 * a), { cls: 'k-axis' }),
        k.curve(P, f, { cls: 'k-curve-soft', ...inside(f) }),
        k.curve(P, x => f(x) + eps, inside(x => f(x) + eps)),
        circle(P.X(0), P.Y(0), 3.5, { cls: 'k-stem-soft-dot' }),
        line(P.X(0) + 16, P.Y(0), P.X(0) + 16, P.Y(eps), { cls: 'k-line' }),
        text(P.X(0) + 22, P.Y(eps / 2) + 5, 'ε', { anchor: 'start', cls: 'k-math' }),
        arrow(L.slug, [[P.X(0), P.Y(0) + 10], [P.X(root) + 3, P.Y(0) + 10]], { tone: 'accent' }),
        circle(P.X(root), P.Y(0), 4, { cls: 'k-stem-dot' }),
        text(P.X(0) + 12, P.Y(0) + 30, `escorrega ${fmt(-root, 2)}`, { anchor: 'start', cls: 'k-num-accent' }),
        a > 1 ? text(P.X(t1) + 8, P.y0 + 10, 'tangente', { anchor: 'start', cls: 'k-tick' }) : text(P.X(-t1), P.Y(-t1 * a) + 20, 'tangente', { anchor: 'start', cls: 'k-tick' }));
    };
    return [
      ph ? panel(36, 62, 'íngreme: escorrega pouco', 2.2, 0.5) : panel(44, 62, 'íngreme: escorrega pouco', 2.2, 0.5),
      ph ? panel(36, 310, 'achatada: escorrega muito', 0.5, 0.1) : panel(396, 62, 'achatada: escorrega muito', 0.5, 0.1),
      ph ? g({}, legendLines(L, 24, 530, true)) : g({}, legendLines(L, 44, 316, false)),
    ];
  };
  const legendLines = (L, x, y, stacked) => {
    const items = [['k-curve-soft', 'P antes de arredondar'], ['k-curve', 'P mais o erro ε'], ['k-axis', 'a tangente no polo']];
    return g({}, items.map(([cls, s], i) => {
      const lx = stacked ? x : x + i * 220, ly = stacked ? y + i * 22 : y;
      return g({}, line(lx, ly - 4, lx + 26, ly - 4, { cls: `${cls} k-legend-line` }), text(lx + 34, ly, s, { anchor: 'start', cls: 'k-label' }));
    }), text(stacked ? x : x, y + (stacked ? 70 : 26), stacked ? 'o cruzamento escorrega ≈ ε ÷ inclinação' : 'o cruzamento escorrega cerca de ε ÷ a inclinação', { anchor: 'start', cls: 'k-label' }));
  };

  const crowd = L => {
    const ph = L.phone, R = 106;
    const panel = (cx, cy, title, fs, lines) => {
      const at = f => [cx + R * 0.98 * cosd(angle(f)), cy - R * 0.98 * sind(angle(f))];
      const top = at(2000), others = fs.filter(f => f !== 2000);
      return g({},
        text(cx, cy - R - 26, title, { cls: 'k-name' }),
        fullCircle(cx, cy, R), line(cx - R - 10, cy, cx + R + 10, cy, { cls: 'k-axis' }),
        others.map(f => { const [x, y] = at(f), d = Math.hypot(x - top[0], y - top[1]); return d > 30 ? arrow(L.slug, [[x + (top[0] - x) * 6 / d, y + (top[1] - y) * 6 / d], [top[0] + (x - top[0]) * 8 / d, top[1] + (y - top[1]) * 8 / d]], { cls: 'k-vec' }) : line(top[0], top[1], x, y, { cls: 'k-stem-accent' }); }),
        fs.map(f => laptopPole(...at(f), 3)),
        lines.map(([s, cls], i) => text(cx, cy + R + 32 + i * 20, s, { cls })));
    };
    const crowdFs = [1900, 2000, 2100, -1900, -2000, -2100], loneFs = [2000, -2000];
    const cx1 = ph ? 180 : 190, cx2 = ph ? 180 : 540, cy1 = ph ? 160 : 166, cy2 = ph ? 520 : 166;
    const l1 = [['cinco setas: 0,077; 0,077; 1,96; 1,96; 1,96', 'k-tick'], ['produto 0,045, multiplicador 1 ÷ 0,045 = 22', 'k-num-accent']];
    const l2 = [['uma seta: 1,96', 'k-tick'], ['multiplicador 1 ÷ 1,96 = 0,5', 'k-num']];
    return [
      panel(cx1, cy1, ph ? 'amontoados: o polo de 2.000 Hz' : 'três pares amontoados: o polo de 2.000 Hz', crowdFs, l1),
      panel(cx2, cy2, 'um par sozinho', loneFs, l2),
      text(cx1 + 46, cy1 - R - 4, ph ? 'duas curtas: 0,077' : 'duas curtas, 0,077', { anchor: 'start', cls: 'k-tick' }),
      line(cx1 + 44, cy1 - R - 8, cx1 + 8, cy1 - R * 0.98 + 2, { cls: 'k-axis' }),
      ph ? '' : text(L.W / 2, L.H - 12, 'um polo anda cerca de erro × 1 / o produto das setas dele', { cls: 'k-note' }),
      ph ? text(L.W / 2, L.H - 12, 'andou ≈ erro × 1 / produto das setas', { cls: 'k-note' }) : '',
    ];
  };

  const section = L => {
    const ph = L.phone;
    const prog = ph ? ['output[n] = 0.9802 × (input[n]', `    ${M} 0.1569 × input[n ${M} 1] + input[n ${M} 2])`, '    + 0.1538 × output[n − 1]', `    ${M} 0.9604 × output[n ${M} 2]`]
      : [`output[n] = 0.9802 × (input[n] ${M} 0.1569 × input[n ${M} 1] + input[n ${M} 2])`, `          + 0.1538 × output[n ${M} 1] ${M} 0.9604 × output[n ${M} 2]`];
    const rows = [['0,9802', ph ? 'o volume: 0 Hz em 100%' : 'o volume: 0 Hz passa com 100%'], [`${M}0,1569`, 'ângulo dos zeros: 85,5°, 1.900 Hz'], ['1 e 1', 'seguram os zeros no círculo'], ['+0,1538', 'ângulo dos polos: 85,5° de novo'], [`${M}0,9604`, 'raio dos polos ao quadrado: 0,98²']];
    const ry = ph ? 128 : 112, gap = ph ? 30 : 36, nx = ph ? 14 : 24, ax = ph ? 82 : 110, mx = ph ? 114 : 150;
    const cx = ph ? 180 : 590, cy = ph ? 410 : 232, R = ph ? 100 : 104;
    const zAt = s => [cx + R * cosd(s * 85.5), cy - R * sind(s * 85.5)], pAt = s => [cx + R * 0.98 * cosd(s * 85.5), cy - R * 0.98 * sind(s * 85.5)];
    const arc = `M${cx + 34} ${cy}A34 34 0 0 0 ${r2(cx + 34 * cosd(85.5))} ${r2(cy - 34 * sind(85.5))}`;
    return [
      prog.map((s, i) => text(nx, 30 + i * 20, s, { anchor: 'start', cls: 'k-num', style: ph ? 'font-size:11.5px' : 'font-size:13px', 'xml:space': 'preserve' })),
      rows.map(([n, s], i) => g({},
        text(nx, ry + i * gap, n, { anchor: 'start', cls: 'k-num', style: 'font-weight:600' }),
        arrow(L.slug, [[ax, ry + i * gap - 4], [mx - 6, ry + i * gap - 4]]),
        text(mx, ry + i * gap, s, { anchor: 'start', cls: 'k-label' }))),
      fullCircle(cx, cy, R), line(cx - R - 10, cy, cx + R + 10, cy, { cls: 'k-axis' }),
      path(arc, { cls: 'k-axis' }), line(cx, cy, ...zAt(1), { cls: 'k-guide' }),
      text(cx + 30, cy - 40, '85,5°', { anchor: 'start', cls: 'k-tick' }),
      [1, -1].map(s => g({}, zeroMark(...zAt(s), 6), chipPole(...pAt(s), false, 4))),
      text(zAt(1)[0] - (ph ? 14 : 30), zAt(1)[1] - (ph ? 24 : 20), 'zero no círculo,', { anchor: 'end', cls: 'k-tick' }),
      text(zAt(1)[0] - (ph ? 14 : 30), zAt(1)[1] - (ph ? 10 : 6), 'polo logo dentro', { anchor: 'end', cls: 'k-tick' }),
      text(cx + R - 8, cy - 8, '0 Hz', { anchor: 'end', cls: 'k-tick' }),
      ph ? keyRow(30, L.H - 14, [[keyZero, 'zero'], [(x, y) => chipPole(x, y, false, 4), 'polo']], { dx: 120 })
        : keyRow(470, L.H - 14, [[keyZero, 'zero'], [(x, y) => chipPole(x, y, false, 4), 'polo']], { dx: 110 }),
    ];
  };

  const cascade = L => {
    const ph = L.phone, chipR = Math.sqrt(61 / 64);
    const mini = (cx, cy, R, fs, zeros, cls) => g({},
      fullCircle(cx, cy, R, { style: 'stroke-width:1' }),
      zeros.flatMap(f => [1, -1].map(s => zeroMark(cx + R * cosd(s * angle(f)), cy - R * sind(s * angle(f)), 3))),
      fs.flatMap(([r, f]) => [1, -1].map(s => xMark(cx + R * r * cosd(s * angle(f)), cy - R * r * sind(s * angle(f)), { s: 3.2, cls }))));
    const secs = [[1898.0, 1900.4, '1.900 Hz'], [2000, 2000, '2.000 Hz'], [2102.0, 2099.6, '2.100 Hz']];
    const bw = ph ? 200 : 136, bh = ph ? 86 : 118;
    const boxes = ph ? secs.map((_, i) => [80, 300 + i * 112]) : secs.map((_, i) => [84 + i * 160, 230]);
    const secBox = ([x, y], [pf, zf, name]) => g({},
      box(x, y, bw, bh, {}),
      text(ph ? x + 12 : x + bw / 2, ph ? y + 26 : y + 20, `seção ${name}`, { anchor: ph ? 'start' : 'middle', cls: 'k-label' }),
      text(ph ? x + 12 : x + bw / 2, ph ? y + 46 : y + bh - 10, 'polos 0,9763', { anchor: ph ? 'start' : 'middle', cls: 'k-tick' }),
      mini(ph ? x + bw - 34 : x + bw / 2, ph ? y + bh / 2 : y + 60, ph ? 27 : 30, [[chipR, pf]], [zf], 'k-stem'));
    const wire = ph ? [[180, 262], [180, 300], [180, 386], [180, 412], [180, 498], [180, 524], [180, 610], [180, 640]]
      : [[20, 290], [84, 290], [220, 290], [244, 290], [380, 290], [404, 290], [540, 290], [566, 290]];
    const wires = [0, 2, 4, 6].map(i => arrow(L.slug, [wire[i], [wire[i + 1][0] - (ph ? 0 : 4), wire[i + 1][1] - (ph ? 4 : 0)]]));
    const yOut = run([119 / 128], [1], [0.1, ...Array(28).fill(0)]);
    const secsC = secs.map(([pf, zf]) => { const c = 2 * cosd(angle(zf)) / 2, cp = cosd(angle(pf)); return [[1, -Math.round(64 * 2 * cosd(angle(zf === 2000 ? 2000 : zf))) / 64, 1], [1, -Math.round(64 * 2 * chipR * cp) / 64, 61 / 64]]; });
    const ring = secsC.reduce((y, [b, a]) => run(b, a, y, true), yOut);
    const O = ph ? plot({ x: 60, y: 690, w: 240, h: 60, xs: [-0.5, 28.5], ys: [-0.2, 0.2] }) : plot({ x: 576, y: 250, w: 136, h: 80, xs: [-0.5, 28.5], ys: [-0.2, 0.2] });
    const shown = ring.map((v, n) => [n, n ? v * 20 : v]);
    const out = g({},
      line(O.x0, O.Y(0), O.x1, O.Y(0), { cls: 'k-axis' }),
      k.stems(O, shown, { dot: 1.8, cls: 'k-stem' }),
      text(O.x0, O.y0 - (ph ? 26 : 42), ph ? 'sai o estalo, e um som que morre' : 'sai o estalo,', { anchor: 'start', cls: 'k-tick' }),
      ph ? '' : text(O.x0, O.y0 - 26, 'e um som que morre', { anchor: 'start', cls: 'k-tick' }),
      text(O.x0, O.y1 + 18, ph ? 'som desenhado ×20; 1% aos 24 ms' : 'som desenhado ×20', { anchor: 'start', cls: 'k-tick' }));
    const top = ph ? [40, 40, 280, 120] : [180, 40, 300, 120];
    const mixed = g({},
      box(top[0], top[1], top[2], top[3], { cls: 'k-box' }),
      text(top[0] + 14, top[1] + 26, 'a regra expandida', { anchor: 'start', cls: 'k-name' }),
      text(top[0] + 14, top[1] + 46, 'seis polos amontoados,', { anchor: 'start', cls: 'k-tick' }),
      text(top[0] + 14, top[1] + 62, 'arredondados juntos', { anchor: 'start', cls: 'k-tick' }),
      text(top[0] + 14, top[1] + 86, 'no chip: dois pares', { anchor: 'start', cls: 'k-tick' }),
      text(top[0] + 14, top[1] + 102, 'fora, o zumbido', { anchor: 'start', cls: 'k-tick' }),
      mini(top[0] + top[2] - 56, top[1] + top[3] / 2, 40, CHIP_POLES, [2000], 'k-stem-accent'),
      cross(top[0] + top[2] - 8, top[1] + 10));
    return [
      step(1, 'a regra expandida: seis polos amontoados, dois pares fora no chip', mixed),
      step(2, 'a cascata: três seções em fila, cada uma com um par de polos em 0,9763 e um par de zeros no círculo',
        g({ anim: { k: 'in', d: 1, len: 0.8 } }, boxes.map((b, i) => secBox(b, secs[i])), wires,
          text(...(ph ? [180, 254] : [20, 278]), ph ? 'um estalo' : 'estalo', { anchor: ph ? 'middle' : 'start', cls: 'k-tick' }),
          ph ? text(L.W / 2, 290, '', {}) : '')),
      step(3, 'das três seções sai o estalo e um som fraquinho que morre', g({ anim: { k: 'in', d: 2, len: 0.8 } }, out)),
    ];
  };

  const bits = L => {
    const ph = L.phone;
    const P = plot({ x: ph ? 54 : 90, y: 46, w: ph ? 284 : 540, h: ph ? 240 : 220, xs: [7.5, 16.5], ys: [0.955, 1.07] });
    const pts = [[8, 1.0567], [9, 1], [10, 1], [11, 1], [12, 1], [13, 0.9805], [14, 0.985], [15, 0.9803], [16, 0.9805]];
    const d = pts.map(([b, r], i) => `${i ? 'L' : 'M'}${r2(P.X(b))} ${r2(P.Y(r))}`).join('');
    return [
      axes(P, { xTicks: range(8, 16).map(b => [b, String(b)]), yTicks: [[0.96, '0,96'], [0.98, '0,98'], [1, '1,00'], [1.02, '1,02'], [1.04, '1,04'], [1.06, '1,06']], zero: false,
        xTitle: 'bits por coeficiente', yTitle: ph ? 'maior raio de polo (desde 0,96)' : 'maior raio de polo da regra expandida (o eixo começa em 0,96)' }),
      line(P.x0, P.Y(1), P.x1, P.Y(1), { cls: 'k-line' }),
      text(P.x1, P.Y(1) - 8, ph ? 'círculo unitário' : 'círculo unitário: raio 1', { anchor: 'end', cls: 'k-label' }),
      line(P.x0, P.Y(0.98), P.x1, P.Y(0.98), { cls: 'k-guide' }),
      ph ? text(P.X(9.1), P.Y(0.98) - 6, 'notebook 0,98', { anchor: 'start', cls: 'k-tick' }) : text(P.X(12.6), P.Y(0.9763) + 18, 'tracejado: o projeto no notebook, 0,98', { anchor: 'start', cls: 'k-tick' }),
      line(P.X(8), P.Y(0.9763), P.x1, P.Y(0.9763), { cls: 'k-axis' }),
      rect(P.X(8) - 4.5, P.Y(0.9763) - 4.5, 9, 9, { cls: 'k-bar' }),
      text(P.X(8) + 10, P.Y(0.9763) + 18, ph ? 'cascata, 8 bits: 0,9763' : 'a cascata com 8 bits: 0,9763', { anchor: 'start', cls: 'k-num' }),
      path(d, { cls: 'k-line' }),
      pts.map(([b, r]) => (r === 1 ? g({}, zeroMark(P.X(b), P.Y(r), 6), xMark(P.X(b), P.Y(r), { s: 3.5, cls: 'k-stem' }))
        : b === 8 ? circle(P.X(b), P.Y(r), 5, { cls: 'k-stem-accent-dot' }) : circle(P.X(b), P.Y(r), 4, { cls: 'k-stem-dot' }))),
      text(P.X(8) + 10, P.Y(1.0567) + 4, ph ? '1,0567: o zumbido' : '8 bits: 1,0567, o zumbido', { anchor: 'start', cls: 'k-num-accent' }),
      text(P.X(9.1), P.Y(1) - (ph ? 52 : 30), ph ? '9 a 12: polo num zero,' : '9 a 12 bits: um polo bem no círculo, em cima de um zero:', { anchor: 'start', cls: 'k-tick' }),
      text(P.X(9.1), P.Y(1) - (ph ? 36 : 14), 'só morre com contas exatas', { anchor: 'start', cls: 'k-tick' }),
      text(P.X(ph ? 14.9 : 14.5), P.Y(0.985) - 12, ph ? '13+: perto de 0,98' : '13 bits ou mais: perto de 0,98', { cls: 'k-tick' }),
      ph ? keyRow(30, L.H - 14, [[(x, y) => g({}, zeroMark(x, y, 6), xMark(x, y, { s: 3.5 })), 'polo em cima de um zero']], { dx: 150 })
        : keyRow(90, L.H - 14, [[(x, y) => g({}, zeroMark(x, y, 6), xMark(x, y, { s: 3.5 })), 'polo em cima de um zero']], { dx: 200 }),
    ];
  };

  const fig = (name, size, title, desc, caption, body, notes) => ({ name, w: 720, h: size[0], phone: { w: 360, h: size[1] }, title, desc, caption, ...(notes && { notes }), steps: notes ? notes.length : 0, eyebrow: 'Lição 9 · precisão finita', body: (kk, L) => body(L) });

  return [
    fig('three-notches', [300, 300], 'Três notches, um para cada apito',
      'Ganho em função do tom, de 1.500 a 2.500 Hz: perto de 100% longe de três mergulhos estreitos até 0% em 1.900, 2.000 e 2.100 Hz, um para cada altura do apito.',
      'O projeto no notebook: um mergulho estreito em cada altura do apito. Os tons que ficam longe, como 1.500 Hz, passam quase sem um arranhão.', threeNotches),
    fig('hum', [400, 450], 'Um estalo, notebook contra chip',
      'Depois de um estalo de tamanho 0,1, a saída do notebook, desenhada dez vezes maior, fica soando baixinho e morre; a saída do chip cresce 15,8 vezes a cada 50 amostras, bate no limite pela primeira vez na amostra 76 (9,5 ms) e daí fica pulando entre +1 e −1.',
      'A mesma regra depois de um estalo. No notebook o som morre; no chip ele cresce ×15,8 a cada 50 amostras, e depois é cortado dos dois lados.', hum, ['O mesmo estalo entra nos dois. Por enquanto, o chip parece inofensivo.', 'No chip, o som cresce até bater em cima e embaixo.', 'Ele cresceu 15,8 vezes a cada 50 amostras, e agora não para mais de ser cortado.']),
    fig('coefficients', [300, 290], 'Um filtro são os coeficientes dele',
      'O notch da lição 6 como um fluxo: x[n] e x[n − 2] multiplicados por 0,905 cada um, y[n − 2] multiplicado por −0,81, e tudo somado em y[n]. Os três números que multiplicam são os coeficientes.',
      'O notch da lição 6, um fio por amostra. Os três números nos círculos são os coeficientes: mude um número, e o filtro muda.', coefficients),
    fig('chip-steps', [620, 640], 'O chip empurra cada coeficiente para um risquinho',
      'O 0,81, entre os risquinhos 103 e 104 do passo 1/128, pula para o 104, que é 0,8125, um erro de +0,0025; o 2,8576, entre os risquinhos do passo 1/32, pula para o 91, que é 2,84375, um erro de −0,0138. Os passos 1/128, 1/64 e 1/32 chegam a 0,99, 1,98 e 3,97.',
      'Cada coeficiente é guardado como o número inteiro de passos mais próximo. Um passo só serve a regra inteira, então o maior coeficiente decide o quanto todos os risquinhos são grossos.', chipSteps, ['O 0,81 da lição 6 cai entre dois risquinhos da régua de 1/128.', 'Ele pula para o risquinho 104, que é 0,8125.', 'O 2,8576 da regra cai entre dois risquinhos da régua mais grossa, a de 1/32.', 'Ele pula para o risquinho 91, que é 2,84375.']),
    fig('pole-drift', [450, 500], 'O arredondamento desloca os polos amontoados',
      'O alto do círculo unitário, de 1.700 a 2.300 Hz. Os polos do notebook, no raio 0,98 em 1.900, 2.000 e 2.100 Hz, vão no chip para 1,0567 em 1.817 e 2.183 Hz, fora do círculo, e para 0,8378 em 2.000 Hz, dentro. O notch da lição 6, no mesmo zoom, vai de 0,9 para 0,9014.',
      'Zoom no alto do círculo unitário. Os pares de polos de fora atravessam o círculo; o notch da lição 6, no mesmo zoom, quase não se mexe.', poleDrift, ['No notebook, os três polos ficam no raio 0,98.', 'No chip, o polo do meio vai para dentro e os dois de fora atravessam o círculo.', 'Os de fora vão parar em 1,0567, onde o som que fica cresce.', 'O notch solitário da lição 6 também andou, mas não dá para ver.']),
    fig('pile-up', [580, 680], 'Multiplicar empilha os números',
      'Três lados de realimentação arrumadinhos, cada um ligado ao seu par de polos, viram uma regra só: o número do z elevado a menos 2 cresce de 0,9604 para 1,8972 e depois 2,8576, além do 1,98 que o passo 1/64 alcança, e nenhum número pertence mais a um polo só.',
      'Multiplique os notches um de cada vez: os números crescem como o 1, 3, 3, 1 de (1 + x)³, e nenhum deles fica mais ligado a um polo só.', pileUp, ['Três lados de realimentação, cada um ligado ao seu par de polos.', 'Multiplique o primeiro pelo último: o número do z⁻² agora é 1,8972.', 'Multiplique pelo do meio: 2,8576, grande demais para um passo de 1/64.', 'Agora nenhum número pertence a um polo só.']),
    fig('push', [450, 470], 'Cada erro de arredondamento empurra cada polo',
      'O alto do círculo unitário com os polos do notebook em 0,98. O polo de 1.900 Hz leva empurrões de 0,143, 0,061 e 0,122, um na ponta do outro, para fora, total 0,32; o de 2.000 Hz leva 0,286, 0,121 e 0,244, para dentro, total 0,65; o de 2.100 Hz leva os mesmos empurrões do de 1.900 Hz, espelhados, total 0,32, para fora.',
      'A estimativa: cada erro de arredondamento empurra cada polo, e os empurrões se somam como setas. Para dentro no polo do meio, para fora nos vizinhos. Os deslocamentos de verdade são menores.', push),
    fig('tangent', [370, 640], 'Numa curva achatada, o cruzamento escorrega longe',
      'Duas curvas cruzando o zero, cada uma deslocada para cima pelo mesmo errinho ε: o cruzamento da íngreme escorrega 0,17, o da achatada escorrega 0,84. O escorregão é cerca de ε dividido pela inclinação da tangente.',
      'Suba uma curva em ε, e o cruzamento escorrega cerca de ε ÷ inclinação: 0,16 na íngreme, 0,70 na achatada. Como as curvas entortam, o escorregão de verdade é de 0,17 e 0,84.', tangent),
    fig('crowd', [400, 760], 'Polos amontoados têm um multiplicador grande',
      'Seis polos do notebook em 0,98. No polo de 2.000 Hz chegam duas setas curtas de 0,077, vindas dos vizinhos, e três de cerca de 1,96, vindas dos espelhos: produto 0,045, multiplicador 22. Um par sozinho tem uma seta de 1,96: multiplicador 0,5.',
      'Multiplique os comprimentos das setas que vêm dos outros polos. Duas curtas deixam o produto minúsculo e o multiplicador enorme.', crowd),
    fig('section', [400, 570], 'Numa seção, cada número quer dizer alguma coisa',
      'O programa da seção de 1.900 Hz, output[n] = 0.9802 × (input[n] − 0.1569 × input[n − 1] + input[n − 2]) + 0.1538 × output[n − 1] − 0.9604 × output[n − 2], com cada número ligado ao que ele ajusta: o volume, o ângulo dos zeros, os zeros no círculo, o ângulo dos polos, o raio dos polos ao quadrado.',
      'A seção de 1.900 Hz. Cada número é uma coisa que dá para ver: o volume, o ângulo dos zeros e o lugar deles no círculo, o ângulo e o raio dos polos.', section),
    fig('cascade', [380, 790], 'A cascata deixa cada par sozinho',
      'A regra expandida, com seis polos amontoados e riscada, acima de uma cascata de três seções em 1.900, 2.000 e 2.100 Hz, cada uma com um par de polos em 0,9763 e um par de zeros no círculo; um estalo passa pelas três e sai com um som fraquinho que morre.',
      'O mesmo filtro, montado como três seções de segunda ordem em fila. Cada par de polos é arredondado sozinho e vai parar em 0,9763.', cascade, ['A regra expandida: seis polos amontoados, e dois pares fora no chip.', 'Três regras pequenas em fila, cada uma com um par de polos dentro do círculo.', 'O estalo sai com um som fraquinho que morre.']),
    fig('bits', [340, 380], 'Mais bits: a regra expandida',
      'Maior raio de polo da regra expandida em função dos bits por coeficiente: 1,0567 com 8 bits, exatamente 1 de 9 a 12 bits com o polo em cima de um zero, cerca de 0,98 de 13 bits para cima (0,985 com 14). A cascata com 8 bits fica em 0,9763.',
      'A regra expandida precisa de 13 bits para ficar com margem dentro do círculo. A cascata já está em 0,9763 com 8.', bits),
  ];
};
