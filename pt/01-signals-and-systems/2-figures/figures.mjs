export default k => {
  const { g, line, path, rect, circle, text, plot, axes, band, curve, stems, bars, arrow, check, cross, box, step, legend, fmt, cosd, range } = k;
  const clip = v => Math.max(-1, Math.min(1, v));
  const tone = (f, size = 1, phi = 0) => n => size * cosd(360 * f * n / 8000 + phi);
  const pts = (fn, ns) => ns.map(n => [n, fn(n)]);
  const ns = (a, b) => range(a, b);
  const M = '−';
  const pm = [[1, '1'], [-1, `${M}1`]];
  const clipStems = (P, fn, nlist, o = {}) => {
    const raw = pts(fn, nlist), over = raw.filter(([, v]) => Math.abs(v) > 1 + 1e-9);
    return g({}, over.length ? stems(P, over, { cls: 'k-stem-soft' }) : '',
      stems(P, raw.filter(([, v]) => Math.abs(v) <= 1 + 1e-9), { cls: 'k-stem', ...o }),
      over.length ? stems(P, over.map(([n, v]) => [n, clip(v)]), { cls: 'k-stem-accent', ...o }) : '');
  };

  const samples = (L) => {
    const v = t => 0.55 * Math.sin(2 * Math.PI * 620 * t / 8000 + 0.4) + 0.3 * Math.sin(2 * Math.PI * 1430 * t / 8000 + 1.1);
    const last = L.phone ? 6 : 10;
    const P = plot({ x: L.phone ? 40 : 60, y: 50, w: L.W - (L.phone ? 56 : 80), h: 180, xs: [-0.4, last + 0.4], ys: [-1, 1] });
    const dots = ns(0, last), stick = i => 2 + i * (L.phone ? 0.45 : 0.3);
    const lab = n => text(P.X(n), v(n) >= 0 ? P.Y(v(n)) - 12 : P.Y(v(n)) + 26, fmt(v(n)), { cls: 'k-num' });
    return [
      axes(P, { yTicks: [[1, '+1'], [-1, `${M}1`]], xTicks: [] }),
      step(1, 'a tensão lisa que sai do microfone',
        g({ cls: 'k-ghost k-hold', anim: { k: 'flash', d: 0, len: 6.6 } }, curve(P, v, { anim: { k: 'draw', d: 0, len: 2 } }))),
      step(2, 'uma medida a cada 1/8.000 de segundo',
        g({}, dots.map((n, i) => g({ anim: { k: 'in', d: stick(i), len: 0.6 } }, stems(P, [[n, v(n)]], { dot: 5 })))),
        g({ anim: { k: 'in', d: 2.3 } }, line(P.X(0), 258, P.X(1), 258, { cls: 'k-axis' }), line(P.X(0), 252, P.X(0), 264, { cls: 'k-axis' }), line(P.X(1), 252, P.X(1), 264, { cls: 'k-axis' }),
          text(P.X(1) + 10, 262, 'a cada 1/8.000 s', { anchor: 'start', cls: 'k-tick' }))),
      step(3, 'a curva some e sobram só os pontos, cada um uma amostra x[n] com o seu valor',
        g({ anim: { k: 'in', d: 6.6 } }, dots.map(lab), dots.map(n => text(P.X(n), 288, `x[${n}]`, { cls: 'k-tick' })))),
      step(4, 'os pontos ficam sobre a onda de onde vieram, que continua entre eles',
        g({ anim: { k: 'in', d: 7.8, len: 1.2 } }, curve(P, v, { cls: 'k-curve-soft' }),
          text(L.W / 2, 30, L.phone ? 'guardado: só os pontos' : 'guardado: só os pontos. Tracejado: a onda de onde vieram', { cls: 'k-note' }))),
    ];
  };

  const toneSteps = (L) => {
    const Lp = L.phone ? plot({ x: 44, y: 50, w: 296, h: 140, xs: [0, 360], ys: [-1.2, 1.2] }) : plot({ x: 60, y: 60, w: 280, h: 180, xs: [0, 360], ys: [-1.2, 1.2] });
    const R = L.phone ? plot({ x: 44, y: 290, w: 296, h: 150, xs: [-0.5, 8.5], ys: [-1.25, 1.25] }) : plot({ x: 410, y: 60, w: 290, h: 180, xs: [-0.5, 8.5], ys: [-1.2, 1.2] });
    const at = i => 1 + i * 0.7, rowN = R.y1 + 30, rowA = R.y1 + 48;
    return [
      step(1, 'a curva do cosseno em função do ângulo, de 0 a 360 graus',
        axes(Lp, { yTicks: pm, xTicks: [[0, '0°'], [90, '90°'], [180, '180°'], [270, '270°'], [360, '360°']] }),
        curve(Lp, d => cosd(d), { cls: 'k-curve-soft' }),
        text(Lp.x0, Lp.y0 - 22, 'cosseno do ângulo', { anchor: 'start', cls: 'k-name' }),
        text(R.x0, R.y0 - 22, 'o tom de 1.000 Hz, amostra por amostra', { anchor: 'start', cls: 'k-name' })),
      step(2, 'o ângulo avança 45 graus por amostra',
        range(0, 8).map(i => g({ cls: 'k-ghost', 'aria-hidden': 'true', anim: { k: 'flash', d: at(i), len: 0.7 } }, line(Lp.X(45 * i), Lp.y0, Lp.X(45 * i), Lp.y1, { cls: 'k-edge' }))),
        range(0, 8).map(i => g({ anim: { k: 'in', d: at(i), len: 0.4 } }, circle(Lp.X(45 * i), Lp.Y(cosd(45 * i)), 4.5, { cls: 'k-stem-dot' })))),
      step(3, `cada valor desce para a sua haste: 1,00, 0,71, 0,00, ${M}0,71, ${M}1,00, ${M}0,71, 0,00, 0,71, 1,00`,
        axes(R, { xTicks: [] }),
        range(0, 8).map(i => g({ anim: { k: 'in', d: at(i) + 0.25, len: 0.35 } }, g({ anim: { k: 'move', dy: -24, d: at(i) + 0.25, len: 0.5 } },
          stems(R, [[i, cosd(45 * i)]], { labels: v => fmt(v), labelCls: L.phone ? 'k-tick' : 'k-num' }))))),
      step(4, 'o ângulo embaixo de cada haste',
        range(0, 8).map(i => g({}, text(R.X(i), rowN, String(i), { cls: 'k-tick' }), text(R.X(i), rowA, `${45 * i}°`, { cls: 'k-tick', style: L.phone ? 'font-size:9px' : undefined }))),
        text(R.x0 - 8, rowN, 'n', { anchor: 'end', cls: 'k-tick' }), L.phone ? '' : text(R.x0 - 8, rowA, 'ângulo', { anchor: 'end', cls: 'k-tick' }),
        text(L.W / 2, L.H - 10, '360° × 1.000 ÷ 8.000 = 45° por amostra', { cls: 'k-note' })),
    ];
  };

  const system = (L) => {
    const xin = [0.3, 0.7, 0.5, -0.2, -0.6, -0.1], yout = [0.5, 0.6, 0.1, -0.4, -0.3, 0.2];
    if (L.phone) {
      const A = plot({ x: 100, y: 40, w: 180, h: 70, xs: [-0.5, 5.5], ys: [-1, 1] }), B = plot({ x: 100, y: 236, w: 180, h: 70, xs: [-0.5, 5.5], ys: [-1, 1] });
      return [
        arrow(L.slug, [[180, 114], [180, 136]]), arrow(L.slug, [[180, 196], [180, 226]]),
        axes(A, { xTicks: [] }), stems(A, xin.map((v, i) => [i, v]), { dot: 4 }), text(A.x0 - 8, A.Y(0) + 4, 'x[n]', { anchor: 'end', cls: 'k-name' }),
        box(130, 140, 100, 52, { name: 'T', sub: 'o sistema' }),
        axes(B, { xTicks: [] }), stems(B, yout.map((v, i) => [i, v]), { dot: 4 }), text(B.x0 - 8, B.Y(0) + 4, 'y[n]', { anchor: 'end', cls: 'k-name' }),
        text(180, 344, 'y[n] = T{x[n]}', { cls: 'k-math' }),
        text(180, 376, 'T pode ser:', { cls: 'k-label' }),
        ['× 4', 'média com a anterior', 'esperar 2.000 amostras'].map((s, i) => text(180, 398 + i * 20, s, { cls: 'k-num' })),
      ];
    }
    const A = plot({ x: 40, y: 60, w: 170, h: 80, xs: [-0.5, 5.5], ys: [-1, 1] }), B = plot({ x: 510, y: 60, w: 170, h: 80, xs: [-0.5, 5.5], ys: [-1, 1] });
    return [
      arrow(L.slug, [[214, 100], [288, 100]]), arrow(L.slug, [[432, 100], [506, 100]]),
      axes(A, { xTicks: [] }), stems(A, xin.map((v, i) => [i, v]), { dot: 4 }),
      axes(B, { xTicks: [] }), stems(B, yout.map((v, i) => [i, v]), { dot: 4 }),
      text(A.X(2.5), 44, 'x[n], o sinal que entra', { cls: 'k-name' }), text(B.X(2.5), 44, 'y[n], o sinal que sai', { cls: 'k-name' }),
      box(292, 64, 136, 72, { name: 'T', sub: 'o sistema' }),
      text(360, 184, 'y[n] = T{x[n]}', { cls: 'k-math' }),
      text(360, 222, 'T pode ser:  × 4   ·   média com a anterior   ·   esperar 2.000 amostras', { cls: 'k-num' }),
    ];
  };

  const clipFig = (L) => {
    const ys = [-2.25, 2.25], n8 = ns(0, 7);
    const [A, B] = L.phone
      ? [plot({ x: 44, y: 76, w: 296, h: 170, xs: [-0.5, 7.5], ys }), plot({ x: 44, y: 330, w: 296, h: 170, xs: [-0.5, 7.5], ys })]
      : [plot({ x: 70, y: 70, w: 260, h: 210, xs: [-0.5, 7.5], ys }), plot({ x: 420, y: 70, w: 260, h: 210, xs: [-0.5, 7.5], ys })];
    const grow = { k: 'scale', sy: 0.25, d: 1, len: 2 }, origin = P => `transform-origin:0px ${P.Y(0)}px`;
    const loud = pts(tone(1000, 2), n8);
    const title = (P, s, ok) => g({}, text(P.x0, P.y0 - 16, s, { anchor: 'start', cls: 'k-name' }),
      ok ? check(P.x1 - 8, P.y0 - 20) : cross(P.x1 - 8, P.y0 - 20));
    return [
      text(L.phone ? 20 : 70, 30, L.phone ? 'sombreado: o que o chip guarda' : 'sombreado: o que o chip de 16 bits guarda, de −1 a +1', { anchor: 'start', cls: 'k-note' }),
      g({}, [A, B].map(P => g({}, band(P, -1, 1), axes(P, { yTicks: [[2, '2'], [1, '1'], [-1, `${M}1`], [-2, `${M}2`]], xTicks: [[0, 'n = 0'], [7, '7']] })))),
      title(A, 'fala baixo: 0,2 × 4, pico 0,80', true),
      title(B, 'fala alto: 0,5 × 4, pico 2,00', false),
      step(1, 'quem fala baixo, 0,2, cresce 4 vezes e fica dentro do intervalo',
        g({ anim: grow, style: origin(A) }, stems(A, pts(tone(1000, 0.8), n8)))),
      step(2, 'quem fala alto, 0,5, cresce 4 vezes e passa do limite, até 2,00',
        g({ anim: grow, style: origin(B) }, stems(B, loud.filter(([, v]) => Math.abs(v) > 1), { cls: 'k-stem-soft' }),
          text(B.X(0) + 10, B.Y(2) + 4, '2,00', { anchor: 'start', cls: 'k-label' }), text(B.X(1) + 10, B.Y(1.414) - 6, '1,41', { anchor: 'start', cls: 'k-label' }))),
      step(3, 'o chip empurra de volta para o limite toda haste que passou, para 1,00 ou −1,00',
        g({ anim: { k: 'in', d: 3.2 } }, stems(B, loud.filter(([, v]) => Math.abs(v) < 1), { cls: 'k-stem' }),
          stems(B, loud.filter(([, v]) => Math.abs(v) > 1).map(([n, v]) => [n, clip(v)]), { cls: 'k-stem-accent' }),
          text(B.x0, B.y1 + 36, 'cortado no limite', { anchor: 'start', cls: 'k-note-accent' }))),
    ];
  };

  const neighbor = (L) => {
    const panel = (x0, y0, title, vals, ok) => {
      const P = plot({ x: x0 + 34, y: y0 + 40, w: 130, h: 150, xs: [-0.5, 2.5], ys: [0, 1.6] });
      const Y = P.Y, bx = x0 + 194, sx = x0 + 292, bw = 22, sum = vals[0] + vals[2], scaled = 1.414 * vals[1];
      return g({},
        text(x0 + 170, y0 + 10, title, { cls: 'k-name' }),
        rect(P.X(1) - 18, P.y0 - 4, 36, P.y1 - P.y0 + 4, { cls: 'k-band', rx: 3 }),
        axes(P, { xTicks: [[0, 'n = 0'], [1, '1'], [2, '2']] }),
        stems(P, vals.map((v, i) => [i, v]), { labels: v => fmt(v) }),
        line(bx - 24, Y(0), sx + 24, Y(0), { cls: 'k-axis' }),
        rect(bx - bw / 2, Y(sum), bw, Y(0) - Y(sum), { cls: 'k-bar-soft' }),
        text(bx, Y(sum) - 10, fmt(sum), { cls: 'k-num' }),
        rect(sx - bw / 2, Y(scaled), bw, Y(0) - Y(scaled), { cls: ok ? 'k-bar' : 'k-bar-accent' }),
        text(sx, Y(scaled) - 10, fmt(scaled, ok ? 2 : 3), { cls: ok ? 'k-num' : 'k-num-accent' }),
        line(bx - 16, Y(sum), sx + 16, Y(sum), { cls: 'k-guide' }),
        text(bx, P.y1 + 18, 'vizinhos', { cls: 'k-tick' }), text(sx, P.y1 + 18, '1,414 × x[1]', { cls: 'k-tick' }),
        text(bx, P.y1 + 34, `${fmt(vals[0])} + ${fmt(vals[2])}`, { cls: 'k-tick' }),
        ok ? check(x0 + 110, P.y1 + 66) : cross(x0 + 110, P.y1 + 66),
        text(x0 + 124, P.y1 + 70, ok ? '1,00 = 1,00: bate' : '1,00 contra 1,414: não bate', { anchor: 'start', cls: 'k-label' }));
    };
    const foot = text(L.W / 2, L.H - 10, L.phone ? '1,414 = 2 × cos 45°' : '1,414 é 2 × cos 45°, o número do tom de 1.000 Hz', { cls: 'k-tick' });
    if (L.phone) return [panel(4, 20, 'tom limpo, em n = 1', [1, 0.7071, 0], true), line(20, 300, 340, 300, { cls: 'k-grid' }), panel(4, 316, 'lista cortada, em n = 1', [1, 1, 0], false), foot];
    return [panel(10, 20, 'tom limpo, em n = 1', [1, 0.7071, 0], true), line(360, 30, 360, 290, { cls: 'k-grid' }), panel(370, 20, 'lista cortada, em n = 1', [1, 1, 0], false), foot];
  };

  const twoTones = (L) => {
    const P = plot({ x: L.phone ? 36 : 60, y: 40, w: L.W - (L.phone ? 50 : 80), h: L.phone ? 200 : 230, xs: [-0.4, 7.6], ys: [-1.45, 1.45] });
    const A = t => 1.207 * cosd(45 * t), B = t => 0.207 * cosd(135 * t);
    const clipped = [1, 1, 0, -1, -1, -1, 0, 1];
    const items = [['k-curve-soft', '1.000 Hz, tamanho 1,207'], ['k-curve-accent', L.phone ? '3.000 Hz, tam. 0,207: o zumbido' : '3.000 Hz, 0,207: zumbido'], ['k-curve', 'o primeiro menos o segundo']];
    return [
      axes(P, { yTicks: pm, xTicks: ns(0, 7).map(n => [n, n ? String(n) : 'n = 0']) }),
      step(1, `as oito amostras cortadas: 1, 1, 0, ${M}1, ${M}1, ${M}1, 0, 1`, stems(P, clipped.map((v, i) => [i, v]), { dot: 5 })),
      step(2, 'uma onda de 1.000 Hz de tamanho 1,207', g({ anim: { k: 'in', d: 1 } }, curve(P, A, { cls: 'k-curve-soft' }))),
      step(3, 'uma onda de 3.000 Hz de tamanho 0,207, o zumbido', g({ anim: { k: 'in', d: 2 } }, curve(P, B, { cls: 'k-curve-accent' }),
        text(P.X(16 / 3), P.Y(0.36), 'o zumbido', { cls: 'k-note-accent' }))),
      step(4, 'tirando a onda pequena da grande, o resultado cai exatamente em cada amostra cortada',
        [0, 0.25, 0.5, 0.75].map((s, i) => g({ cls: 'k-ghost', 'aria-hidden': 'true', anim: { k: 'flash', d: 3 + i * 0.6, len: 0.9 } }, curve(P, t => A(t) - s * B(t)))),
        g({ anim: { k: 'in', d: 5.4 } }, curve(P, t => A(t) - B(t)))),
      L.phone ? legend(L.slug, 40, 300, items, { cols: 1, dy: 22 }) : legend(L.slug, 24, 318, items, { dx: 236 }),
    ];
  };

  const superposition = (L) => {
    const col = (x0, y0, s, out1, note, out2, ok) => {
      const row = (y, label, inputs, op1, mid, op2, out, accent, sub) => g({},
        text(x0, y - 36, label, { anchor: 'start', cls: 'k-tick' }),
        inputs.map((t, i) => text(x0 + 24, y + 4 + (i - 0.5) * 18, t, { cls: 'k-num' })),
        arrow(L.slug, [[x0 + 50, y], [x0 + 74, y]]),
        box(x0 + 78, y - 20, 60, 40, { name: op1 }),
        arrow(L.slug, [[x0 + 140, y], [x0 + 162, y]]),
        mid.map((t, i) => text(x0 + 184, y + 4 + (i - (mid.length - 1) / 2) * 18, t, { cls: 'k-num' })),
        arrow(L.slug, [[x0 + 204, y], [x0 + 226, y]]),
        box(x0 + 230, y - 20, 60, 40, { name: op2 }),
        arrow(L.slug, [[x0 + 292, y], [x0 + 306, y]]),
        text(x0 + 310, y + 5, out, { anchor: 'start', cls: accent ? 'k-name-accent' : 'k-name' }),
        sub ? text(x0 + 260, y + 38, sub, { cls: 'k-tick' }) : '');
      return g({},
        text(x0 + 170, y0, `duas amostras de ${s}`, { cls: 'k-name' }),
        row(y0 + 70, 'primeiro soma, depois T', [s, s], 'soma', [fmt(2 * s, 1)], 'T', out1, !ok, note),
        row(y0 + 170, 'primeiro T, depois soma', [s, s], 'T', [fmt(4 * s, 1), fmt(4 * s, 1)], 'soma', out2, false),
        ok ? check(x0 + 60, y0 + 232) : cross(x0 + 60, y0 + 232),
        text(x0 + 74, y0 + 236, ok ? 'os dois dão 0,80: bate' : '1,00 contra 1,60: não bate', { anchor: 'start', cls: 'k-label' }));
    };
    const foot = text(L.W / 2, L.H - 10, 'T é o amplificador: × 4 e depois o corte', { cls: 'k-tick' });
    if (L.phone) return [col(10, 30, 0.1, '0,80', '', '0,80', true), line(20, 290, 340, 290, { cls: 'k-grid' }), col(10, 320, 0.2, '1,00', '1,6 é cortado em 1,00', '1,60', false), foot];
    return [col(8, 30, 0.1, '0,80', '', '0,80', true), line(356, 20, 356, 280, { cls: 'k-grid' }), col(364, 30, 0.2, '1,00', '1,6 é cortado em 1,00', '1,60', false), foot];
  };

  const timeInvariance = (L) => {
    const blip = [0.1, 0.2, 0.1];
    const rows = L.phone ? [[2, 'pulso centrado em n = 2', 'saída, centro em 2'], [5, 'o mesmo, 3 amostras depois', 'saída, 3 depois']] : [[2, 'um pulso centrado em n = 2', 'saída, centrada em n = 2'], [5, 'o mesmo pulso, 3 amostras depois', 'saída 3 amostras depois, mesma forma']];
    return rows.map(([at, inLabel, outLabel], r) => {
      const y = (L.phone ? 50 : 56) + r * (L.phone ? 170 : 150);
      const [A, B] = L.phone
        ? [plot({ x: 16, y, w: 146, h: 80, xs: [-0.5, 8.5], ys: [0, 0.25] }), plot({ x: 200, y, w: 146, h: 80, xs: [-0.5, 8.5], ys: [0, 1] })]
        : [plot({ x: 40, y, w: 250, h: 80, xs: [-0.5, 8.5], ys: [0, 0.25] }), plot({ x: 450, y, w: 250, h: 80, xs: [-0.5, 8.5], ys: [0, 1] })];
      const cy = y + 50, ticks = [[0, '0'], [2, '2'], [5, '5'], [8, '8']];
      const shift = P => r ? g({},
        line(P.X(2), P.y0 + 4, P.X(2), P.y1, { cls: 'k-guide' }),
        arrow(L.slug, [[P.X(2), P.y1 + 32], [P.X(5) - 2, P.y1 + 32]], { tone: 'input' }),
        text(P.X(5) + 8, P.y1 + 36, '+3', { anchor: 'start', cls: 'k-num-input' })) : '';
      return g({},
        L.phone ? g({}, arrow(L.slug, [[164, cy], [196, cy]]), text(180, cy - 10, '× 4', { cls: 'k-num' }))
          : g({}, arrow(L.slug, [[294, cy], [326, cy]]), arrow(L.slug, [[414, cy], [446, cy]]), box(330, cy - 28, 80, 56, { name: 'amplif.', sub: '× 4' })),
        axes(A, { xTicks: ticks }), axes(B, { xTicks: ticks }),
        stems(A, blip.map((v, i) => [at - 1 + i, v]), { labels: (v, n) => (!L.phone || n === at ? fmt(v) : '') }),
        stems(B, blip.map((v, i) => [at - 1 + i, 4 * v]), { labels: (v, n) => (!L.phone || n === at ? fmt(v) : '') }),
        text(A.x0, y - 12, inLabel, { anchor: 'start', cls: 'k-label', style: L.phone ? 'font-size:10px' : undefined }),
        text(B.x0, y - 12, outLabel, { anchor: 'start', cls: 'k-label', style: L.phone ? 'font-size:10px' : undefined }),
        shift(A), shift(B));
    });
  };

  const speakerphone = (L) => {
    const ys = [-1.8, 1.8], n8 = ns(0, 7), a = tone(1000, 0.8), b = tone(500, 0.8), sum = n => a(n) + b(n);
    const [A, B, S] = L.phone
      ? [plot({ x: 40, y: 40, w: 290, h: 100, xs: [-0.5, 7.5], ys }), plot({ x: 40, y: 200, w: 290, h: 100, xs: [-0.5, 7.5], ys }), plot({ x: 40, y: 400, w: 290, h: 120, xs: [-0.5, 7.5], ys })]
      : [plot({ x: 60, y: 44, w: 240, h: 110, xs: [-0.5, 7.5], ys }), plot({ x: 60, y: 214, w: 240, h: 110, xs: [-0.5, 7.5], ys }), plot({ x: 440, y: 129, w: 250, h: 110, xs: [-0.5, 7.5], ys })];
    const join = L.phone
      ? g({}, arrow(L.slug, [[185, 326], [185, S.y0 - 40]]), text(200, 348, '+', { anchor: 'start', cls: 'k-name', style: 'font-size:22px' }))
      : g({}, path(`M${A.x1 + 6} ${A.Y(0)}H360V${S.Y(0)}`, { cls: 'k-arrow' }), path(`M${B.x1 + 6} ${B.Y(0)}H360V${S.Y(0)}`, { cls: 'k-arrow' }),
        arrow(L.slug, [[360, S.Y(0)], [S.x0 - 6, S.Y(0)]]), text(372, S.Y(0) - 10, '+', { anchor: 'start', cls: 'k-name', style: 'font-size:22px' }));
    return [
      [A, B, S].map(P => g({}, band(P, -1, 1), axes(P, { yTicks: pm, xTicks: [[0, 'n = 0'], [7, '7']] }))),
      step(1, 'cada voz baixa, 0,2, amplificada 4 vezes, fica dentro do intervalo',
        stems(A, pts(a, n8)), stems(B, pts(b, n8)),
        text(A.x0, A.y0 - 12, 'voz de 1.000 Hz, 0,2 × 4', { anchor: 'start', cls: 'k-label' }), check(A.x1 - 6, A.y0 - 16),
        text(B.x0, B.y0 - 12, 'voz de 500 Hz, 0,2 × 4', { anchor: 'start', cls: 'k-label' }), check(B.x1 - 6, B.y0 - 16)),
      step(2, 'as duas são somadas', g({ anim: { k: 'in', d: 1, len: 0.8 } }, join)),
      step(3, 'a linearidade prevê 1,60 e 1,31 em n = 0 e 1',
        g({ anim: { k: 'in', d: 2 } }, stems(S, pts(sum, n8).filter(([, v]) => Math.abs(v) > 1), { cls: 'k-stem-soft' }),
          text(S.X(0) - 8, S.Y(1.6) + 4, '1,60', { anchor: 'end', cls: 'k-label' }), text(S.X(1) + 10, S.Y(1.305) - 4, '1,31', { anchor: 'start', cls: 'k-label' }))),
      step(4, 'o amplificador, aplicado à soma, achata em 1,00 em n = 0 e 1',
        g({ anim: { k: 'in', d: 3 } }, clipStems(S, sum, n8),
          text(S.x0, S.y0 - (L.phone ? 22 : 30), 'as duas vozes somadas, depois × 4', { anchor: 'start', cls: 'k-label' }), cross(S.x1 - 6, S.y0 - (L.phone ? 26 : 34)),
          text(S.X(3.4), S.Y(1.5), 'cortado em 1,00', { anchor: 'start', cls: 'k-note-accent' }))),
    ];
  };

  const smoother = (L) => {
    const P = plot({ x: L.phone ? 34 : 60, y: 56, w: L.W - (L.phone ? 46 : 100), h: L.phone ? 180 : 200, xs: [-0.7, 9.1], ys: [-1.15, 1.2] });
    const x = t => cosd(45 * t), y = t => 0.9239 * cosd(45 * t - 22.5);
    const items = [['stem-soft', 'o tom de 1.000 Hz que entra'], ['stem', 'média com a anterior'], ['ring', 'n = 0 pede input[−1]']];
    return [
      axes(P, { yTicks: pm, xTicks: ns(0, 8).map(n => [n, String(n)]) }),
      curve(P, x, { cls: 'k-curve-soft' }), stems(P, pts(x, ns(0, 8)), { cls: 'k-stem-soft', dot: 4 }),
      curve(P, y), stems(P, pts(y, ns(1, 8)), { dot: 5 }),
      circle(P.X(0), P.Y(0.854), 6, { cls: 'k-ring-missing' }),
      line(P.X(8), P.y0 - 16, P.X(8), P.Y(0), { cls: 'k-guide' }), line(P.X(8.5), P.y0 - 16, P.X(8.5), P.Y(0), { cls: 'k-guide' }),
      L.phone ? '' : text(P.X(8) - 6, P.Y(1) - 8, 'entra 1,00', { anchor: 'end', cls: 'k-num' }),
      circle(P.X(8.5), P.Y(0.924), 5, { cls: 'k-stem-accent-dot' }),
      L.phone ? text(L.W / 2, 280, 'picos: entra 1,00, sai 0,92', { cls: 'k-num' }) : text(P.X(8.5) + 8, P.Y(0.924) - 10, 'sai 0,92', { anchor: 'start', cls: 'k-num-accent' }),
      arrow(L.slug, [[P.X(8), P.y0 - 12], [P.X(8.5) - 2, P.y0 - 12]], { tone: 'accent' }),
      text(P.X(8) - 8, P.y0 - 8, 'meia amostra depois', { anchor: 'end', cls: 'k-note-accent' }),
      L.phone ? legend(L.slug, 30, 306, items, { cols: 1, dy: 22 }) : legend(L.slug, 30, 310, items, { dx: 250 }),
    ];
  };

  const fader = (L) => {
    const ramp = n => Math.min(n / 8, 1), x = tone(1000), n16 = ns(0, 15), t16 = [[0, '0'], [8, '8'], [15, '15']];
    const mini = (x0, y0, ys) => plot({ x: x0, y: y0, w: L.phone ? 290 : 180, h: L.phone ? 60 : 80, xs: [-0.5, 15.5], ys });
    const [R, T, O] = L.phone ? [mini(50, 40, [0, 1.15]), mini(50, 158, [-1.15, 1.15]), mini(50, 276, [-1.15, 1.15])]
      : [mini(50, 50, [0, 1.15]), mini(280, 50, [-1.15, 1.15]), mini(510, 50, [-1.15, 1.15])];
    const blipRow = (y, at, out, label, outLabel) => {
      const [A, B] = L.phone ? [plot({ x: 20, y, w: 140, h: 56, xs: [-0.5, 15.5], ys: [0, 1.45] }), plot({ x: 210, y, w: 140, h: 56, xs: [-0.5, 15.5], ys: [0, 1.45] })]
        : [plot({ x: 40, y, w: 240, h: 60, xs: [-0.5, 15.5], ys: [0, 1.45] }), plot({ x: 460, y, w: 240, h: 60, xs: [-0.5, 15.5], ys: [0, 1.45] })];
      const cy = y + 34;
      return g({},
        L.phone ? g({}, arrow(L.slug, [[164, cy], [204, cy]]), text(184, cy - 10, 'fade-in', { cls: 'k-tick' }))
          : g({}, arrow(L.slug, [[284, cy], [318, cy]]), arrow(L.slug, [[402, cy], [456, cy]]), box(322, cy - 22, 76, 44, { name: 'fade-in' })),
        axes(A, { xTicks: t16 }), axes(B, { xTicks: t16 }),
        stems(A, [[at, 1]], { labels: v => fmt(v) }), stems(B, [[at, out]], { labels: v => fmt(v), cls: out < 1 ? 'k-stem' : 'k-stem-accent' }),
        text(A.x0, y - 12, label, { anchor: 'start', cls: 'k-label' }), text(B.x0, y - 12, outLabel, { anchor: 'start', cls: 'k-label' }));
    };
    const top = L.phone ? 410 : 226, gap = L.phone ? 110 : 120;
    return [
      text(R.x0, R.y0 - 12, 'a rampa: n ÷ 8, até 1', { anchor: 'start', cls: 'k-label' }),
      text(T.x0, T.y0 - 12, 'vezes o tom de 1.000 Hz', { anchor: 'start', cls: 'k-label' }),
      text(O.x0, O.y0 - 12, 'dá a saída do fade-in', { anchor: 'start', cls: 'k-label' }),
      axes(R, { xTicks: t16, yTicks: [[1, '1']] }), stems(R, pts(ramp, n16), { dot: 3, cls: 'k-stem-input' }),
      axes(T, { xTicks: t16, yTicks: pm }), stems(T, pts(x, n16), { dot: 3 }),
      axes(O, { xTicks: t16, yTicks: pm }), stems(O, pts(n => ramp(n) * x(n), n16), { dot: 3 }),
      L.phone ? '' : g({}, text(255, 100, '×', { cls: 'k-name', style: 'font-size:24px' }), text(485, 100, '=', { cls: 'k-name', style: 'font-size:24px' })),
      line(20, top - 44, L.W - 20, top - 44, { cls: 'k-grid' }),
      blipRow(top, 2, 0.25, 'um pulso em n = 2', L.phone ? 'sai 0,25' : 'sai 0,25'),
      blipRow(top + gap, 10, 1, L.phone ? 'o mesmo em n = 10' : 'o mesmo pulso em n = 10', L.phone ? 'sai 1,00, maior' : 'sai 1,00, maior'),
      text(L.W / 2, L.H - 12, L.phone ? 'mais tarde, sai outra coisa' : 'mesma entrada, mais tarde, outra saída: não é invariante no tempo', { cls: 'k-note-accent' }),
    ];
  };

  const constant = (L) => {
    const ys = [-1.15, 1.25];
    const [A, B] = L.phone
      ? [plot({ x: 40, y: 44, w: 300, h: 200, xs: [-0.5, 8.5], ys }), plot({ x: 40, y: 310, w: 300, h: 200, xs: [-0.5, 8.5], ys })]
      : [plot({ x: 50, y: 50, w: 270, h: 240, xs: [-0.5, 8.5], ys }), plot({ x: 400, y: 50, w: 270, h: 240, xs: [-0.5, 8.5], ys })];
    const x = tone(1000), lifted = n => x(n) + 0.1, lab = (v, n) => (n <= 3 ? fmt(v) : '');
    const bracket = n => g({}, line(B.X(n) + 9, B.Y(0), B.X(n) + 9, B.Y(0.1), { cls: 'k-stem-accent' }),
      line(B.X(n) + 6, B.Y(0), B.X(n) + 12, B.Y(0), { cls: 'k-stem-accent' }), line(B.X(n) + 6, B.Y(0.1), B.X(n) + 12, B.Y(0.1), { cls: 'k-stem-accent' }));
    return [
      text(A.x0, A.y0 - 16, 'o tom de 1.000 Hz', { anchor: 'start', cls: 'k-name' }), text(B.x0, B.y0 - 16, 'somar 0,1 a cada amostra', { anchor: 'start', cls: 'k-name' }),
      axes(A, { yTicks: pm, xTicks: ns(0, 8).map(n => [n, String(n)]) }),
      axes(B, { yTicks: pm, xTicks: ns(0, 8).map(n => [n, String(n)]) }),
      stems(A, pts(x, ns(0, 8)), { labels: lab }),
      line(B.x0, B.Y(0.1), B.x1, B.Y(0.1), { cls: 'k-edge', style: 'stroke:var(--accent)' }),
      stems(B, pts(lifted, ns(0, 8)), { labels: lab }),
      bracket(6),
      text(B.X(6) + 6, B.Y(0) + 20, '+0,10', { anchor: 'start', cls: 'k-num-accent' }),
      text(B.X(4), B.y1 + 44, 'tracejado: o novo centro, 0,10 acima', { cls: 'k-note-accent' }),
      text(B.X(4), B.y1 + 66, 'é um tom de 0 Hz que ninguém falou', { cls: 'k-note-accent' }),
    ];
  };

  const proof = (L) => {
    const y = n => 0.9239 * cosd(45 * n - 22.5), x = tone(1000);
    const rowsX = [['x[n+1], adiantado em 1', n => x(n + 1)], ['x[n−1], atrasado em 1', n => x(n - 1)], ['−1,414 × x[n]', n => -1.414 * x(n)]];
    const rowsY = [['y[n+1]', n => y(n + 1)], ['y[n−1]', n => y(n - 1)], ['−1,414 × y[n]', n => -1.414 * y(n)]];
    const ph = L.phone;
    const lx = ph ? 30 : 60, rx = ph ? 220 : 470, pw = ph ? 116 : 190, tx = ph ? 156 : 330, tw = ph ? 50 : 60;
    const mini = (x0, y0) => plot({ x: x0, y: y0, w: pw, h: 48, xs: [-0.5, 7.5], ys: [-1.5, 1.5] });
    const tops = [64, 144, 224];
    const plus = (x0, t) => text(x0 - 14, t + 30, '+', { cls: 'k-name', style: 'font-size:18px' });
    return [
      text(lx + pw / 2, 26, ph ? 'cópias do tom' : 'três cópias do tom', { cls: 'k-name' }), text(rx + pw / 2, 26, ph ? 'o que T dá' : 'o que T devolve', { cls: 'k-name' }),
      tops.map((t, i) => {
        const Lp = mini(lx, t), R = mini(rx, t), cy = t + 24;
        return g({},
          arrow(L.slug, [[lx + pw + 4, cy], [tx - 4, cy]]), arrow(L.slug, [[tx + tw + 2, cy], [rx - 4, cy]]),
          axes(Lp, { xTicks: [] }), stems(Lp, pts(rowsX[i][1], ns(0, 7)), { dot: 3 }),
          axes(R, { xTicks: [] }), stems(R, pts(rowsY[i][1], ns(0, 7)), { dot: 3 }),
          text(Lp.x0, t - 4, rowsX[i][0], { anchor: 'start', cls: 'k-tick', style: ph ? 'font-size:9px' : undefined }),
          text(R.x0, t - 4, rowsY[i][0], { anchor: 'start', cls: 'k-tick', style: ph ? 'font-size:9px' : undefined }),
          i ? plus(lx, t) : '', i ? text(rx + pw + 12, t + 30, '+', { cls: 'k-name', style: 'font-size:18px' }) : '',
          box(tx, cy - 20, tw, 40, { name: 'T' }));
      }),
      line(lx, 286, lx + pw, 286, { cls: 'k-line' }), line(rx, 286, rx + pw, 286, { cls: 'k-line' }),
      (() => {
        const Lp = mini(lx, 300), R = mini(rx, 300), cy = 324;
        return g({},
          arrow(L.slug, [[lx + pw + 4, cy], [tx - 4, cy]], { tone: 'accent' }), arrow(L.slug, [[tx + tw + 2, cy], [rx - 4, cy]], { tone: 'accent' }),
          axes(Lp, { xTicks: [] }), stems(Lp, pts(() => 0, ns(0, 7)), { dot: 3 }),
          axes(R, { xTicks: [] }), stems(R, pts(() => 0, ns(0, 7)), { dot: 3 }),
          text(Lp.x0, 370, 'soma: 0 em todo n', { anchor: 'start', cls: 'k-tick' }), text(R.x0, 370, 'soma: 0 em todo n', { anchor: 'start', cls: 'k-tick' }),
          box(tx, cy - 20, tw, 40, { name: 'T', cls: 'k-box-accent' }));
      })(),
      ph ? g({},
        text(20, 404, 'cada linha: esperar (o fade-in falha)', { anchor: 'start', cls: 'k-tick' }),
        text(20, 422, 'soma: linearidade (o amplificador quebra)', { anchor: 'start', cls: 'k-tick' }),
        text(180, 456, 'então y[n+1] + y[n−1] = 1,414 y[n]', { cls: 'k-name' }),
        text(180, 478, 'a mesma regra dos vizinhos: o mesmo tom', { cls: 'k-note' }))
        : g({},
          text(330, 404, 'cada linha passa por T: invariância no tempo. O fade-in quebra este passo.', { cls: 'k-note' }),
          text(330, 428, 'a soma passa por T, silêncio dá silêncio: linearidade. O amplificador quebra este passo.', { cls: 'k-note' }),
          text(360, 466, 'então y[n+1] + y[n−1] = 1,414 y[n]: a mesma regra, logo o mesmo tom de 1.000 Hz', { cls: 'k-name' })),
    ];
  };

  const chain = (L) => {
    const P = plot({ x: L.phone ? 20 : 60, y: 70, w: L.W - (L.phone ? 32 : 80), h: 190, xs: [0.5, 8.5], ys: [-1.15, 1.15] });
    const y = n => 0.9239 * cosd(45 * n - 22.5);
    const lab = n => text(P.X(n), y(n) >= 0 ? P.Y(y(n)) - 12 : P.Y(y(n)) + 22, fmt(y(n), 3), { cls: n <= 2 ? 'k-num-input' : (L.phone ? 'k-tick' : 'k-num'), style: L.phone ? 'font-size:9.5px' : undefined, ...(L.phone && (n === 4 || n === 5) ? { x: P.X(n) + (n === 4 ? -6 : 6), anchor: n === 4 ? 'end' : 'start', y: P.Y(y(n)) + 4 } : {}) });
    const link = (n, cls) => g({ cls }, [n - 1, n - 2].map(p => line(P.X(p), P.Y(y(p)), P.X(n), P.Y(y(n)), { cls: 'k-arrow k-accent' })));
    const groups = [[3, 4], [5, 6], [7, 8]];
    const sum = g({},
      line(P.X(3), P.Y(y(3)) + 28, P.X(3), P.y1 + 4, { cls: 'k-guide' }), line(P.X(3), P.y1 + 24, P.X(3), P.y1 + 34, { cls: 'k-guide' }),
      text(L.phone ? L.W / 2 : P.X(3) - 6, P.y1 + 46, '1,414 × 0,354 − 0,854 ≈ −0,35', { anchor: L.phone ? 'middle' : 'start', cls: 'k-tick' }));
    return [
      axes(P, { xTicks: ns(1, 8).map(n => [n, n === 1 ? 'n = 1' : String(n)]) }),
      text(L.W / 2, 30, L.phone ? 'novo = 1,414 × o último − o anterior' : 'cada ponto novo = 1,414 × o último − o anterior', { cls: 'k-note' }),
      step(1, 'dois pontos de partida, 0,854 e 0,354',
        stems(P, [[1, y(1)], [2, y(2)]], { cls: 'k-stem-input', dot: 6 }), lab(1), lab(2),
        text(P.X(1.5), P.Y(1.08) - 12, 'os de partida', { cls: 'k-label' })),
      groups.map((grp, i) => step(i + 2, `feitos a partir dos dois anteriores: ${grp.map(n => fmt(y(n), 3)).join(', ')}`,
        grp.map((n, j) => {
          const d = 1 + (2 * i + j) * 0.8;
          return g({},
            g({ cls: n === 3 ? '' : 'k-ghost', 'aria-hidden': 'true', anim: { k: n === 3 ? 'in' : 'flash', d, len: n === 3 ? 0.6 : 0.9 } }, link(n)),
            g({ anim: { k: 'in', d: d + 0.3, len: 0.5 } }, stems(P, [[n, y(n)]], { dot: 5 }), lab(n)));
        }), i ? '' : sum)),
    ];
  };

  const buzzBars = (L) => {
    const chart = (y0, title, data) => {
      const P = plot({ x: L.phone ? 26 : 80, y: y0, w: L.phone ? 296 : 600, h: 90, xs: [0, 4000], ys: [0, 1.5] });
      return g({},
        text(P.x0, y0 - 26, title, { anchor: 'start', cls: L.phone ? 'k-label' : 'k-name' }),
        axes(P, { xTicks: L.phone ? [[0, '0'], [2000, '2.000 Hz'], [4000, '4.000']] : [[0, '0'], [1000, '1.000'], [2000, '2.000'], [3000, '3.000'], [4000, '4.000 Hz']], zero: false }),
        bars(P, data.map(([f, v, label, fresh]) => ({ x: f, v, label, cls: fresh ? 'k-bar-hatch' : 'k-bar', fill: fresh ? `url(#${L.slug}-hatch)` : undefined })), { width: L.phone ? 14 : 18, labelCls: L.phone ? 'k-tick' : 'k-num' }));
    };
    const s = L.phone ? 172 : 156;
    return [
      chart(56, L.phone ? 'antes do amplificador: 500 Hz com 0,5' : 'antes do amplificador: a voz de 500 Hz, tamanho 0,5, um tom só', [[500, 0.5, '0,50']]),
      chart(56 + s, L.phone ? '500 Hz com 0,5, × 4, cortado' : 'a voz de 500 Hz, tamanho 0,5, × 4 e cortada', [[500, 1.212, '1,212'], [1500, 0.266, '0,266', 1], [2500, 0.059, '0,059', 1], [3500, 0.005, '', 1]]),
      chart(56 + 2 * s, L.phone ? '1.000 + 1.500 Hz, × 4, cortado' : '1.000 Hz e 1.500 Hz, 0,25 cada, × 4 e cortados', [[500, 0.085, '0,085', 1], [1000, 0.748, L.phone ? '0,75' : '0,748'], [1500, 0.721, L.phone ? '0,72' : '0,721'], [2000, 0.125, '0,125', 1], [2500, 0.029, '', 1], [3500, 0.165, L.phone ? '0,17' : '0,165', 1], [4000, 0.130, L.phone ? '0,13' : '0,130', 1]]),
      L.phone ? legend(L.slug, 30, 556, [['bar', 'um tom que a pessoa falou'], ['hatch', 'criado pelo corte']], { cols: 1, dy: 22 })
        : legend(L.slug, 140, 512, [['bar', 'um tom que a pessoa falou'], ['hatch', 'um tom novo, criado pelo corte']], { dx: 260 }),
      text(L.W / 2, L.H - 8, 'barras menores que 0,05 ficam sem número', { cls: 'k-tick' }),
    ];
  };

  const tangled = (L) => {
    const pw = L.phone ? 130 : 240;
    const panel = (x0, label) => {
      const P = plot({ x: x0, y: 40, w: pw, h: 130, xs: [0, 4000], ys: [0, 0.32] });
      return g({},
        axes(P, { xTicks: [[0, '0'], [1500, '1.500 Hz'], [4000, L.phone ? '' : '4.000']], zero: false }),
        rect(P.X(1500) - 12, P.Y(0.266), 24, P.Y(0) - P.Y(0.266), { cls: 'k-bar' }),
        text(P.X(2000), 214, label, { cls: L.phone ? 'k-label' : 'k-name' }));
    };
    const mid = L.W / 2;
    return [
      panel(L.phone ? 20 : 60, 'a pessoa falou'),
      text(mid, 122, '=', { cls: 'k-name', style: 'font-size:40px;font-weight:500' }),
      panel(L.phone ? 210 : 420, 'criado pelo corte'),
      text(mid, 254, L.phone ? 'nas amostras não há listras' : 'nas amostras não há listras: nada distingue um do outro', { cls: 'k-note' }),
    ];
  };

  const fix = (L) => {
    const cols = [[L.phone ? 'alto 0,5' : 'fala alto, 0,5', tone(1000, 0.5)], [L.phone ? 'baixo 0,2' : 'fala baixo, 0,2', tone(1000, 0.2)], [L.phone ? 'dupla 0,4' : 'dupla do viva-voz, 0,4', n => tone(1000, 0.2)(n) + tone(500, 0.2)(n)]];
    const rows = [[4, '× 4'], [2, '× 2'], [1.6, '× 1,6']];
    const peaks = { 4: [['2,00', 'cortado'], ['0,80', ''], ['1,60', 'cortado']], 2: [['1,00', 'sem folga'], ['0,40', ''], ['0,80', '']], 1.6: [['0,80', ''], ['0,32', ''], ['0,64', '']] };
    const ph = L.phone, cw = ph ? 96 : 180, gx = ph ? 106 : 205, x0 = ph ? 34 : 110, rh = 160;
    const out = [];
    rows.forEach(([gain, name], r) => {
      const y0 = 58 + r * rh, good = gain === 1.6;
      if (good) out.push(rect(6, y0 - 14, L.W - 12, rh - 6, { cls: 'k-row-tint', rx: 6 }));
      out.push(ph ? text(L.W - 8, y0 - 2, name, { anchor: 'end', cls: 'k-name' }) : text(20, y0 + 64, name, { anchor: 'start', cls: 'k-name' }));
      cols.forEach(([, fn], c) => {
        const P = plot({ x: x0 + c * gx, y: y0, w: cw, h: 100, xs: [-0.5, 7.5], ys: [-2.1, 2.1] });
        const peak = Math.max(...ns(0, 7).map(n => gain * fn(n)));
        const bad = peak > 1 + 1e-9 || Math.abs(peak - 1) < 1e-9;
        const [value, why] = peaks[gain][c];
        out.push(g({ cls: good ? '' : 'k-muted' },
          band(P, -1, 1),
          good && c === 0 ? g({}, line(P.x0, P.Y(0.8), P.x1, P.Y(0.8), { cls: 'k-guide' }),
            line(P.x1 + 4, P.Y(1), P.x1 + 4, P.Y(0.8), { cls: 'k-stem-accent' }), line(P.x1 + 1, P.Y(1), P.x1 + 7, P.Y(1), { cls: 'k-stem-accent' }), line(P.x1 + 1, P.Y(0.8), P.x1 + 7, P.Y(0.8), { cls: 'k-stem-accent' }),
            text(P.x0, P.y0 - 4, 'folga: 0,8 a 1', { anchor: 'start', cls: 'k-num-accent', style: ph ? 'font-size:9px' : undefined })) : '',
          axes(P, { yTicks: c === 0 ? pm : [], xTicks: [] }),
          clipStems(P, n => gain * fn(n), ns(0, 7), { dot: ph ? 2.5 : 3.5 }),
          bad ? cross(P.x0 + 8, y0 + 122) : check(P.x0 + 8, y0 + 122),
          text(P.x0 + 22, y0 + 126, ph ? value : `pico ${value}${why ? `, ${why}` : ''}`, { anchor: 'start', cls: bad ? 'k-num-accent' : 'k-num' }),
          ph && why ? text(P.x0 + 22, y0 + 142, why, { anchor: 'start', cls: 'k-tick' }) : ''));
      });
    });
    return [cols.map(([name], c) => text(x0 + c * gx + cw / 2, 32, name, { cls: ph ? 'k-label' : 'k-name' })), out];
  };

  const fig = (name, size, title, desc, caption, body, notes = null) => ({ name, w: 720, h: size[0], phone: { w: 360, h: size[1] }, title, desc, caption, ...(notes && { steps: notes.length, notes }), eyebrow: 'Lição 1 · sinais e sistemas', body: (kk, L) => body(L) });

  return [
    fig('samples', [300, 300], 'Uma ligação é uma lista de amostras',
      'Uma tensão lisa é medida a cada 1/8.000 de segundo; a curva some e sobram só os pontos, cada um uma amostra x[n] com o seu valor, e a onda de onde eles vieram aparece tracejada entre eles.',
      'A linha mede a tensão 8.000 vezes por segundo e guarda só esses pontos. A curva tracejada é a onda de onde eles vieram, que continua entre um e outro.', samples, [
      'O microfone entrega uma tensão lisa.',
      'A cada 1/8.000 de segundo, a linha mede essa tensão.',
      'Ela anota os números. A curva se foi.',
      'Mas os pontos continuam em cima da onda de onde vieram.',
    ]),
    fig('tone-steps', [320, 520], 'Um tom, um passo de 45° de cada vez',
      `O ângulo avança 45 graus por amostra, e o cosseno de cada ângulo desce para uma haste: 1,00, 0,71, 0,00, ${M}0,71, ${M}1,00, ${M}0,71, 0,00, 0,71, 1,00.`,
      'Um tom de 1.000 Hz: o ângulo avança 360° × 1.000 ÷ 8.000 = 45° por amostra, e o cosseno de cada ângulo é uma amostra.', toneSteps, [
      'Este é o cosseno, uma volta inteira.',
      'Avance 45° a cada amostra.',
      'A altura da curva em cada parada é uma amostra.',
      'Depois de oito passos, você está de volta ao começo.',
    ]),
    fig('system', [244, 460], 'Um sistema: entra um sinal, sai um sinal',
      'Um sinal x[n] entra numa caixa T e sai um sinal y[n], y[n] = T{x[n]}; T pode ser vezes 4, média com a anterior ou esperar 2.000 amostras.',
      'Um sistema é qualquer regra que recebe um sinal e devolve outro.', system),
    fig('clip', [340, 560], 'O amplificador corta quem fala alto',
      `Os dois tons de 1.000 Hz crescem 4 vezes, com o intervalo de ${M}1 a +1 marcado; o de quem fala baixo fica dentro, com 0,80, o de quem fala alto chega a 2,00, e toda amostra que passa do limite é cortada nele.`,
      'Os dois amplificados 4 vezes. A faixa sombreada é tudo o que o chip consegue guardar; as hastes de quem fala alto passam do limite e são empurradas de volta.', clipFig, [
      'A voz de quem fala baixo cresce 4 vezes e ainda cabe.',
      'Quem fala alto também cresce 4 vezes, e estoura em cima e embaixo.',
      'No lugar, o chip anota o limite.',
    ]),
    fig('neighbor-rule', [316, 610], 'A regra dos vizinhos em n = 1',
      'No tom limpo, os dois vizinhos somam 1,00, igual a 1,414 vezes a amostra do meio; na lista cortada, eles somam 1,00 contra 1,414: não bate.',
      'Some os dois vizinhos e compare com 1,414 vezes a do meio. O tom limpo bate; a lista cortada, não.', neighbor),
    fig('two-tones', [330, 380], 'A lista cortada são dois tons',
      `Uma onda de 1.000 Hz de tamanho 1,207 menos uma onda de 3.000 Hz de tamanho 0,207 cai exatamente nas amostras cortadas 1, 1, 0, ${M}1, ${M}1, ${M}1, 0, 1; a onda de 3.000 Hz é o zumbido.`,
      'A onda grande de 1.000 Hz menos a onda pequena de 3.000 Hz: o resultado passa por todas as hastes achatadas. A onda pequena é o zumbido.', twoTones, [
      'Os oito números que o chip anotou.',
      'Uma onda de 1.000 Hz, um pouco maior que o topo achatado.',
      'Uma ondinha de 3.000 Hz.',
      'Tire a pequena da grande e você acerta todos os pontos.',
    ]),
    fig('superposition', [310, 590], 'Superposição, pelos dois caminhos',
      'Com duas amostras de 0,1, somar e depois amplificar, ou amplificar e depois somar, dá 0,80 nos dois casos; com duas amostras de 0,2, somar primeiro dá 1,00, e amplificar primeiro dá 1,60.',
      'Primeiro somar e depois o sistema, contra primeiro o sistema e depois somar. Um sistema linear dá a mesma resposta pelos dois caminhos.', superposition),
    fig('time-invariance', [350, 400], 'Invariância no tempo: entra depois, sai depois',
      'Um pulso que entra no amplificador sai quatro vezes maior; o mesmo pulso três amostras depois sai três amostras depois, com a mesma forma.',
      'O amplificador faz a mesma coisa em qualquer instante: desloque o pulso três amostras e a saída se desloca três amostras, e nada mais. A entrada (0,2 no topo) e a saída (0,8) estão desenhadas com a mesma altura, para dar para comparar as formas.', timeInvariance),
    fig('speakerphone', [360, 540], 'Duas vozes limpas, uma soma cortada',
      'Duas vozes baixas de 0,2, em 1.000 Hz e 500 Hz, ficam cada uma dentro do intervalo depois do amplificador, mas somadas chegam a 1,60 e são achatadas em 1,00 em n = 0 e 1.',
      'Cada voz amplificada cabe sozinha na faixa. Somadas, elas estouram e são achatadas. Testar uma pessoa de cada vez nunca mostra isso.', speakerphone, [
      'Cada voz sozinha cabe.',
      'Agora as duas falam ao mesmo tempo.',
      'Então, em n = 0 e 1, a soma devia dar 1,60 e 1,31.',
      'O chip corta no 1.',
    ]),
    fig('smoother', [330, 380], 'No suavizador, o tom continua tom',
      `A média de cada amostra com a anterior é a mesma onda de 1.000 Hz, menor (0,92 contra 1,00) e meia amostra depois; a saída em n = 0 precisa de input[${M}1].`,
      'Desenhe a onda lisa pelos pontos do suavizador: o mesmo tom, um pouco menor e meia amostra atrasado.', smoother),
    fig('fader', [470, 660], 'O fade-in não é invariante no tempo',
      'O fade-in multiplica o tom por uma rampa que vai de 0 a 1 em 8 amostras; um pulso em n = 2 sai com 0,25, e o mesmo pulso em n = 10 sai com 1,00.',
      'O fade-in multiplica cada amostra por uma rampa, então o momento em que a entrada chega muda o que sai.', fader),
    fig('constant', [370, 600], 'Somar 0,1 cria um tom de 0 Hz',
      'Somar 0,1 a cada amostra do tom de 1.000 Hz levanta a onda inteira 0,10 acima da linha do zero; essa subida é uma constante, um tom de 0 Hz que ninguém falou.',
      'Some 0,1 a cada amostra e a linha do centro sobe. Essa constante é um tom de 0 Hz que nunca esteve na ligação.', constant),
    fig('proof', [480, 490], 'Por que um sistema LTI mantém o tom',
      'Três cópias do tom, deslocadas e multiplicadas, somam silêncio; passando por T, cada uma vira a mesma cópia de y (invariância no tempo) e a soma silenciosa vira a mesma soma de y, que também é silêncio (linearidade), então y obedece à regra dos vizinhos do tom.',
      'À esquerda, três cópias do tom somam zero. T cumpre as duas promessas, então, à direita, as três saídas também somam zero.', proof),
    fig('chain', [320, 320], 'Dois números decidem a lista inteira',
      `Partindo de 0,854 e 0,354, cada ponto novo é 1,414 vezes o último menos o anterior, e saem ${M}0,354, ${M}0,854, ${M}0,854, ${M}0,354, 0,354, 0,854.`,
      'Como dominós caindo: cada ponto novo é feito a partir dos dois anteriores, então os dois de partida decidem o resto. As setas mostram como o primeiro foi calculado.', chain, [
      'Dois pontos para começar, e mais nada.',
      'A regra faz os próximos a partir dos dois anteriores.',
      'E os seguintes a partir desses.',
      'E assim por diante, para sempre.',
    ]),
    fig('buzz-bars', [540, 610], 'O corte cria tons novos',
      'A voz limpa de 500 Hz é uma barra só; cortada, ganha barras em 1.500, 2.500 e 3.500 Hz; dois tons cortados juntos ganham barras novas abaixo e acima deles, em 500, 2.000, 3.500 e 4.000 Hz.',
      'Tamanho de cada tom, de 0 a 4.000 Hz. As barras cheias estavam na ligação; as listradas foram criadas pelo corte.', buzzBars),
    fig('tangled', [270, 270], 'Tom criado e tom falado são iguais',
      'Um tom de 1.500 Hz que a pessoa falou e um tom de 1.500 Hz criado pelo corte são a mesma barra; nada nas amostras distingue um do outro.',
      'Depois que o zumbido entra nas amostras, ele é só mais um tom. No gráfico anterior, a gente listrou os tons novos para você. Nas amostras de verdade, essa marca não existe.', tangled),
    fig('fix', [520, 540], 'Ajustando o amplificador',
      'Em ×4, a voz de quem fala alto e a da dupla do viva-voz passam do limite; em ×2, a de quem fala alto fica exatamente nele, sem folga; em ×1,6, ela chega a 0,80, a da dupla a 0,64 e a de quem fala baixo a 0,32, e sobra folga de 0,8 a 1.',
      'Três ajustes do amplificador, três casos em cada um. Só ×1,6, a linha sombreada, mantém todo mundo dentro da faixa e ainda sobra espaço.', fix),
  ];
};
