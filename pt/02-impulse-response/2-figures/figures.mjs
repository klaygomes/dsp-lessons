export default k => {
  const { g, line, path, rect, circle, text, masked, plot, axes, stems, bars, arrow, check, cross, box, step, legend, fmt, cosd, range } = k;
  const M = '−';
  const f1 = v => fmt(v, 1), f2 = v => fmt(v, 2), f3 = v => fmt(v, 3);
  const HI = [0.8, 0.4, -0.6, -0.2], ECHO = [0.32, 0.32, -0.16, -0.2, -0.04, 0];
  const tone = n => (n < 0 ? 0 : cosd(45 * n));
  const echoTone = n => 0.4 * tone(n - 2000) + 0.2 * tone(n - 2001);
  const lateTone = n => 0.4 * tone(n - 2001) + 0.2 * tone(n - 2002);
  const big = s => s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  const broken = ({ x, y, w, h, parts, gap = 30, ys, widths }) => {
    const count = parts.reduce((s, [a, b]) => s + b - a + 1, 0);
    let cur = x;
    const segs = parts.map(([a, b], i) => {
      const width = widths ? widths[i] : (b - a + 1) * (w - gap * (parts.length - 1)) / count;
      const s = { a, b, x0: cur, x1: cur + width, unit: width / (b - a + 1) };
      cur = s.x1 + gap;
      return s;
    });
    const seg = n => segs.find(s => n >= s.a - 0.5 && n <= s.b + 0.5) || (n < segs[0].a ? segs[0] : segs[segs.length - 1]);
    const X = n => { const s = seg(n); return s.x0 + (n - s.a + 0.5) * s.unit; };
    const Y = v => y + h - (v - ys[0]) / (ys[1] - ys[0]) * h;
    return { X, Y, x0: x, x1: segs[segs.length - 1].x1, y0: y, y1: y + h, w, h, ys, segs, gap, xs: [parts[0][0] - 0.5, parts[parts.length - 1][1] + 0.5] };
  };
  const rescale = (P, ys) => ({ ...P, ys, Y: v => P.y1 - (v - ys[0]) / (ys[1] - ys[0]) * P.h });
  const zigzag = (x, y) => g({}, line(x - 6, y + 6, x - 2, y - 6, { cls: 'k-axis' }), line(x + 2, y + 6, x + 6, y - 6, { cls: 'k-axis' }));
  const baxis = (P, ticks = [], o = {}) => g({},
    P.segs.map(s => line(s.x0 - 2, P.Y(0), s.x1 + 2, P.Y(0), { cls: 'k-axis' })),
    P.segs.slice(1).map(s => zigzag(s.x0 - P.gap / 2, P.Y(0))),
    ticks.map(([n, s]) => text(P.X(n), o.at ?? P.y1 + 16, s, { cls: 'k-tick', style: o.small ? 'font-size:10px' : undefined })));
  const zeros = (P, ns) => stems(P, ns.map(n => [n, 0]), { cls: 'k-stem-soft', dot: 2.5 });
  const lab = (fmtv, cls = 'k-num', small = false) => ({ labels: v => (Math.abs(v) < 1e-9 ? '' : fmtv(v)), labelCls: cls, ...(small ? {} : {}) });
  const vals = (P, pts, fmtv, cls = 'k-num', size) => g({}, pts.filter(([, v]) => Math.abs(v) > 1e-9).map(([n, v]) =>
    text(P.X(n), v >= 0 ? P.Y(v) - 9 : P.Y(v) + 18, fmtv(v), { cls, style: size ? `font-size:${size}px` : undefined })));

  const guess = (P, pts, r = 3.5) => g({}, pts.map(([n, v]) => (Math.abs(v) < 1e-9 ? zeros(P, [n])
    : g({}, line(P.X(n), P.Y(0), P.X(n), P.Y(v), { cls: 'l2-guess' }), circle(P.X(n), P.Y(v), r, { cls: 'l2-guess-dot' })))));
  const key = (x, y, items, o = {}) => g({}, items.map(([kind, label], i) => {
    const lx = x + (o.cols === 1 ? 0 : i * (o.dx || 240)), ly = y + (o.cols === 1 ? i * 22 : 0);
    if (kind === 'tone') return g({}, line(lx, ly - 4, lx + 16, ly - 4, { cls: 'k-curve-input', style: 'opacity:0.35' }), circle(lx + 8, ly - 4, 3.5, { cls: 'k-stem-input-dot' }), text(lx + 22, ly + 3, label, { anchor: 'start', cls: 'k-label' }));
    const cls = { ink: ['k-stem', 'k-stem-dot'], accent: ['k-stem-accent', 'k-stem-accent-dot'], input: ['k-stem-input', 'k-stem-input-dot'], guess: ['l2-guess', 'l2-guess-dot'] }[kind];
    return g({}, line(lx + 8, ly + 5, lx + 8, ly - 9, { cls: cls[0] }), circle(lx + 8, ly - 9, 3.5, { cls: cls[1] }), text(lx + 22, ly + 3, label, { anchor: 'start', cls: 'k-label' }));
  }));

  const theLine = L => {
    if (L.phone) {
      const lanes = [[104, 'voz de', 'quem liga', ''], [212, 'eco, 2.000', 'de atraso', 'accent'], [320, 'a outra voz', 'vem', '']];
      return [
        arrow(L.slug, [[104, 144], [104, 376]]),
        arrow(L.slug, [[212, 376], [212, 144]], { tone: 'accent' }),
        arrow(L.slug, [[320, 376], [320, 144]]),
        arrow(L.slug, [[104, 436], [104, 476]]),
        arrow(L.slug, [[320, 476], [320, 436]]),
        arrow(L.slug, [[104, 68], [104, 80]]),
        arrow(L.slug, [[320, 80], [320, 68]]),
        lanes.map(([x, a, b, tone]) => g({}, text(x - 10, 252, a, { anchor: 'end', cls: tone ? 'k-num-accent' : 'k-label', style: 'font-size:11px' }),
          text(x - 10, 268, b, { anchor: 'end', cls: tone ? 'k-num-accent' : 'k-label', style: 'font-size:11px' }))),
        text(212, 462, 'fio de cobre', { cls: 'k-tick' }),
        box(16, 16, 328, 52, { name: 'quem liga', sub: 'fala e ouve' }),
        box(16, 84, 328, 56, { name: 'o seu equipamento', sub: 'toda amostra entra e sai' }),
        box(16, 380, 328, 52, { name: 'a caixa', sub: 'numa esquina, deixa a voz vazar de volta', cls: 'k-box-accent' }),
        box(16, 480, 328, 52, { name: 'outro lado', sub: 'outra cidade' }),
      ];
    }
    return [
      text(342, 40, 'a sua linha digital, 8.000 amostras por segundo', { cls: 'k-note' }),
      arrow(L.slug, [[100, 100], [116, 100]]),
      arrow(L.slug, [[120, 180], [104, 180]]),
      arrow(L.slug, [[240, 100], [440, 100]]),
      arrow(L.slug, [[444, 140], [244, 140]], { tone: 'accent' }),
      arrow(L.slug, [[444, 180], [244, 180]]),
      arrow(L.slug, [[564, 100], [608, 100]]),
      arrow(L.slug, [[612, 180], [568, 180]]),
      text(342, 92, 'a voz de quem liga', { cls: 'k-label' }),
      text(342, 132, 'eco, 2.000 amostras depois', { cls: 'k-num-accent' }),
      text(342, 172, 'a voz do outro lado', { cls: 'k-label' }),
      text(588, 136, 'fio de', { cls: 'k-tick' }), text(588, 150, 'cobre', { cls: 'k-tick' }),
      box(16, 64, 84, 152, { name: 'quem liga', sub: 'fala aqui' }),
      box(120, 64, 120, 152, { name: 'equipamento', sub: 'toda amostra' }),
      box(444, 64, 120, 152, { name: 'a caixa', sub: 'vaza de volta', cls: 'k-box-accent' }),
      box(612, 64, 96, 152, { name: 'outro lado', sub: 'outra cidade' }),
    ];
  };

  const impulse = L => {
    const ph = L.phone, a = ph ? -2 : -3, b = ph ? 5 : 6;
    const rows = [['δ[n]', 0, 1, 'k-stem-input'], [`δ[n ${M} 3]`, 3, 1, 'k-stem-input'], ['0,8 δ[n]', 0, 0.8, 'k-stem-input']];
    return rows.map(([name, at, v, cls], r) => {
      const y0 = (ph ? 40 : 40) + r * (ph ? 110 : 104);
      const P = plot({ x: ph ? 96 : 150, y: y0, w: ph ? 248 : 540, h: 52, xs: [a - 0.5, b + 0.5], ys: [0, 1] });
      const ns = range(a, b);
      return g({},
        axes(P, { xTicks: ns.map(n => [n, n === 0 ? (ph ? '0' : 'n = 0') : n < 0 ? `${M}${-n}` : String(n)]), zero: false }),
        zeros(P, ns.filter(n => n !== at)),
        stems(P, [[at, v]], { cls, labels: () => (v === 1 ? '1' : f1(v)), labelCls: 'k-num-input', dot: 5 }),
        text(ph ? 84 : 130, P.Y(0.45) + 6, name, { anchor: 'end', cls: 'k-math' }),
        r === 1 ? text(P.X(at) + 12, P.Y(1) + 4, ph ? '3 depois' : '3 amostras depois', { anchor: 'start', cls: 'k-note' }) : '',
        r === 2 ? text(P.X(at) + 12, P.Y(0.8) + 4, ph ? 'mais fraco' : 'o mesmo estalo, com tamanho 0,8', { anchor: 'start', cls: 'k-note' }) : '');
    });
  };

  const impulseResponse = L => {
    const ph = L.phone;
    const C = ph ? plot({ x: 120, y: 66, w: 120, h: 70, xs: [-1.5, 1.5], ys: [0, 1] }) : plot({ x: 24, y: 96, w: 140, h: 80, xs: [-2.5, 2.5], ys: [0, 1] });
    const bx = ph ? { x: 120, y: 180, w: 120, h: 64 } : { x: 196, y: 112, w: 128, h: 64 };
    const P = ph ? broken({ x: 24, y: 320, w: 320, h: 70, parts: [[0, 1], [1999, 2002]], gap: 40, ys: [0, 1] })
      : broken({ x: 356, y: 96, w: 348, h: 80, parts: [[0, 2], [1998, 2003]], gap: 44, ys: [0, 1] });
    const flat = ph ? [0, 1, 1999] : [0, 1, 2, 1998, 1999];
    const tail = ph ? [2002] : [2002, 2003];
    const brY = P.y1 + 48;
    const cy = bx.y + bx.h / 2;
    return [
      text(ph ? 180 : C.X(0), ph ? 28 : C.y0 - 30, 'entra o estalo, δ[n]', { cls: 'k-name' }),
      text(ph ? 184 : 530, ph ? P.y0 - 34 : P.y0 - 30, 'o que volta, h[n]', { cls: 'k-name' }),
      axes(C, { xTicks: ph ? [[0, 'n = 0']] : [[-2, `${M}2`], [0, 'n = 0'], [2, '2']], zero: false }),
      ph ? arrow(L.slug, [[180, 160], [180, 176]]) : arrow(L.slug, [[168, cy], [192, cy]]),
      ph ? arrow(L.slug, [[180, 248], [180, 270]]) : arrow(L.slug, [[328, cy], [348, cy]]),
      baxis(P, ph ? [[0, '0'], [1999, '1.999'], [2001, '2.001']] : [[0, '0'], [2, '2'], [1998, '1.998'], [2000, '2.000'], [2002, '2.002']], { small: ph }),
      ph ? text(P.X(2000), P.y1 + 28, '2.000', { cls: 'k-tick', style: 'font-size:10px' }) : text(P.X(2001), P.y1 + 30, '2.001', { cls: 'k-tick' }),
      box(bx.x, bx.y, bx.w, bx.h, { name: 'a caixa', sub: 'lacrada' }),
      step(1, 'um estalo de tamanho 1 em n = 0', g({}, zeros(C, ph ? [-1, 1] : [-2, -1, 1, 2]), stems(C, [[0, 1]], { cls: 'k-stem-input', dot: 5, labels: () => '1', labelCls: 'k-num-input' }))),
      step(2, 'silêncio por 2.000 amostras, n = 0 a 1.999, um quarto de segundo',
        g({}, zeros(P, flat),
          line(P.X(0), brY - 6, P.X(0), brY + 6, { cls: 'k-axis' }), line(P.X(1999), brY - 6, P.X(1999), brY + 6, { cls: 'k-axis' }),
          line(P.X(0), brY, P.X(1999), brY, { cls: 'k-axis' }),
          text((P.X(0) + P.X(1999)) / 2, brY + 18, ph ? '2.000 amostras mudas, 0,25 s' : 'n = 0 a 1.999: 2.000 amostras mudas = 0,25 s', { cls: 'k-num' }))),
      step(3, 'depois 0,4, em n = 2.000', stems(P, [[2000, 0.4]], { dot: 5, labels: v => f1(v) })),
      step(4, 'depois 0,2, e silêncio para sempre', g({}, stems(P, [[2001, 0.2]], { dot: 5, labels: v => f1(v) }), zeros(P, tail))),
    ];
  };

  const wordAsClicks = L => {
    const ph = L.phone;
    const xs = [-0.6, 3.6], X0 = ph ? 150 : 300, W = ph ? 190 : 320, rh = ph ? 54 : 50;
    const W0 = plot({ x: X0, y: ph ? 40 : 40, w: W, h: rh, xs, ys: [-0.9, 0.9] });
    const rowY = i => (ph ? 150 : 140) + i * (ph ? 74 : 64);
    const R = i => plot({ x: X0, y: rowY(i), w: W, h: rh, xs, ys: [-0.9, 0.9] });
    const names = ['0,8 δ[n]', `+ 0,4 δ[n ${M} 1]`, `${M} 0,6 δ[n ${M} 2]`, `${M} 0,2 δ[n ${M} 3]`];
    const lx = ph ? 138 : 280;
    const last = R(3).y1;
    return [
      range(0, 3).map(n => text(W0.X(n), 18, n ? String(n) : 'n = 0', { cls: 'k-tick' })),
      axes(W0, { xTicks: [] }),
      text(lx, W0.Y(0) + 6, '“oi”', { anchor: 'end', cls: 'k-name' }),
      line(ph ? 16 : 40, (W0.y1 + R(0).y0) / 2 + 2, ph ? 344 : 680, (W0.y1 + R(0).y0) / 2 + 2, { cls: 'k-grid' }),
      step(1, `a palavra: 0,8; 0,4; ${M}0,6; ${M}0,2`, stems(W0, HI.map((v, n) => [n, v]), { cls: 'k-stem-input', dot: 5, labels: f1, labelCls: 'k-num-input' })),
      range(0, 3).map(i => axes(R(i), { xTicks: [] })),
      step(2, 'quatro estalos, um por fileira, cada um no seu lugar e tamanho',
        range(0, 3).map(i => g({}, zeros(R(i), range(0, 3).filter(n => n !== i)), stems(R(i), [[i, HI[i]]], { cls: 'k-stem-input', dot: 5, labels: f1, labelCls: 'k-num-input' })))),
      step(3, 'cada fileira é um impulso deslocado, com o seu tamanho',
        range(0, 3).map(i => text(lx, R(i).Y(0) + 5, names[i], { anchor: 'end', cls: 'k-math', style: ph ? 'font-size:14px' : 'font-size:17px' }))),
      step(4, 'as quatro fileiras somadas devolvem a palavra',
        text(ph ? 180 : 360, last + 36, ph ? 'as quatro fileiras somadas = “oi”' : 'as quatro fileiras somadas = “oi”, a de cima', { cls: 'k-note', style: ph ? 'font-size:15px' : undefined })),
    ];
  };

  const copies = L => {
    const ph = L.phone;
    const parts = [[0, 3], [2000, 2005]];
    const rowY = i => (ph ? 82 : 60) + i * (ph ? 100 : 70);
    const mk = (y, h) => ph ? broken({ x: 24, y, w: 320, h, parts, gap: 26, widths: [96, 198], ys: [-0.9, 0.9] })
      : broken({ x: 180, y, w: 520, h, parts, gap: 40, widths: [160, 320], ys: [-0.9, 0.9] });
    const rows = range(0, 3).map(i => mk(rowY(i), 52));
    const S = mk(ph ? 494 : 352, 52);
    const right = P => rescale(P, [-0.45, 0.45]);
    const copy = i => [[2000 + i, 0.4 * HI[i]], [2001 + i, 0.2 * HI[i]]];
    const small = ph ? 9 : undefined;
    const rn = range(2000, 2005);
    const names = ['do 0,8 em n = 0', 'do 0,4 em n = 1', `do ${M}0,6 em n = 2`, `do ${M}0,2 em n = 3`];
    const colW = ph ? 28 : 46;
    const tickY = S.y1 + (ph ? 18 : 26);
    const ticks = g({}, (ph ? [[0, '0'], [3, '3']] : [[0, 'n = 0'], [1, '1'], [2, '2'], [3, '3']]).map(([n, t]) => text(S.X(n), tickY, t, { cls: 'k-tick', style: ph ? 'font-size:10px' : undefined })),
      rn.map((n, i) => text(S.X(n), tickY + (ph && i % 2 ? 12 : 0), big(String(n)), { cls: 'k-tick', style: ph ? 'font-size:9.5px' : undefined })));
    const note = text(ph ? 180 : 440, S.y1 + (ph ? 50 : 48), ph ? 'pintado: duas cópias na mesma amostra,' : 'colunas pintadas: duas cópias caem na mesma amostra, p. ex. 0,16 + 0,16 = 0,32', { cls: 'k-num-accent', style: ph ? 'font-size:10px' : undefined });
    const note2 = ph ? text(180, S.y1 + 64, 'p. ex. 0,16 + 0,16 = 0,32', { cls: 'k-num-accent', style: 'font-size:10px' }) : '';
    return [
      [2001, 2002, 2003].map(n => rect(S.X(n) - colW / 2, rows[0].y0 - 18, colW, S.y1 - rows[0].y0 + 24, { cls: 'l2-col' })),
      text(20, 20, ph ? 'h = 0,4 e 0,2; cada cópia é h × um estalo' : 'h = 0,4 em n = 2.000 e 0,2 em 2.001; cada cópia é h vezes um estalo', { anchor: 'start', cls: 'k-label', style: ph ? 'font-size:9.5px' : undefined }),
      text(ph ? 20 : 700, ph ? 36 : 38, ph ? 'lado direito no dobro do tamanho' : 'as cópias e o eco estão no dobro do tamanho dos estalos', { anchor: ph ? 'start' : 'end', cls: 'k-tick', style: ph ? 'font-size:9.5px' : undefined }),
      rows.map((P, i) => g({}, baxis(P), ph ? text(24, P.y0 - 20, `cópia ${names[i]}`, { anchor: 'start', cls: 'k-tick', style: 'font-size:10px' }) : text(168, P.Y(0) + 4, names[i], { anchor: 'end', cls: 'k-tick' }))),
      baxis(S), ticks,
      text(ph ? 24 : 168, ph ? S.y0 - 20 : S.Y(0) + 4, 'eco (soma)', { anchor: ph ? 'start' : 'end', cls: 'k-name-accent' }),
      step(1, `os quatro estalos da palavra: 0,8; 0,4; ${M}0,6; ${M}0,2`,
        rows.map((P, i) => g({}, zeros(P, range(0, 3).filter(n => n !== i)), stems(P, [[i, HI[i]]], { cls: 'k-stem-input', dot: 4.5, labels: f1, labelCls: ph ? 'k-tick' : 'k-num-input' })))),
      [[0, 1], [2, 3]].map((pair, j) => step(2 + j, pair.map(i => `cópia de h do estalo em n = ${i}: ${copy(i).map(([, v]) => f2(v)).join('; ')}`).join('; '),
        pair.map(i => g({}, stems(right(rows[i]), copy(i), { dot: 4 }), zeros(rows[i], rn.filter(n => n !== 2000 + i && n !== 2001 + i)), vals(right(rows[i]), copy(i), f2, ph ? 'k-tick' : 'k-num', small))))),
      step(4, `a soma: 0,32; 0,32; ${M}0,16; ${M}0,20; ${M}0,04; duas cópias caem em n = 2.001, 2.002 e 2.003`,
        g({}, stems(right(S), ECHO.slice(0, 5).map((v, i) => [2000 + i, v]), { cls: 'k-stem-accent', dot: 5 }),
          ECHO.slice(0, 5).map((v, i) => text(S.X(2000 + i), v >= 0 ? right(S).Y(v) - 9 - (ph && i % 2 ? 9 : 0) : right(S).Y(v) + 18 + (ph && i % 2 ? 9 : 0), f2(v), { cls: 'k-num-accent', style: small ? `font-size:${small}px` : undefined })),
          zeros(S, [2005]), zeros(S, [0, 1, 2, 3]), note, note2)),
    ];
  };

  const rule = L => {
    const ph = L.phone;
    const badge = (x, y, n) => g({}, circle(x, y, 8, { cls: 'l2-badge' }), text(x, y + 4, String(n), { cls: 'k-tick', style: 'font-size:10px' }));
    const fs = ph ? 24 : 28, fy = ph ? 56 : 62;
    const pos = ph ? { y: 64, S: 134, x: 186, h: 268 } : { y: 120, S: 200, x: 266, h: 356 };
    const formula = g({},
      text(pos.y, fy, 'y[n] =', { cls: 'k-math', style: `font-size:${fs}px` }),
      text(pos.S, fy + 8, 'Σ', { cls: 'k-math', style: `font-size:${fs + 12}px;font-style:normal` }),
      text(pos.S, fy + 28, 'k', { cls: 'k-math', style: 'font-size:14px' }),
      text(pos.x, fy, 'x[k]', { cls: 'k-math', style: `font-size:${fs}px` }),
      text((pos.x + pos.h) / 2 - (ph ? 6 : 8), fy - 2, '·', { cls: 'k-math', style: `font-size:${fs}px;font-style:normal` }),
      text(pos.h, fy, `h[n ${M} k]`, { cls: 'k-math', style: `font-size:${fs}px` }),
      badge(pos.y - 10, fy + 26, 4), badge(pos.S, fy + 46, 1), badge(pos.x, fy + 26, 2), badge(pos.h, fy + 26, 3));
    const code = ['y = [0.0 for _ in range(len(x) + len(h) - 1)]', 'for k in range(len(x)):', '    for m in range(len(h)):', '        y[k + m] += x[k] * h[m]'];
    const cs = ph ? 11.2 : 11.5, cw = cs * 0.6, cx = ph ? 24 : 40, cy = ph ? 140 : 150, lh = 26;
    const at = (line, col) => cx + (col + 0.5) * cw;
    const keyX = ph ? 24 : 400, keyY = ph ? 300 : 150, kl = ph ? 26 : 30;
    const keys = [
      [1, 'Σ: os dois loops somam as cópias de h'],
      [2, 'x[k]: uma amostra da entrada'],
      [3, `h[n ${M} k] é h[m]: m = n ${M} k`],
      [4, 'y[n] é y[k + m]: n = k + m'],
    ];
    return [
      formula,
      rect(cx - 12, cy - 22, (ph ? 336 : 330), 4 * lh + 30, { cls: 'k-fill', rx: 6 }),
      code.map((s, i) => text(cx, cy + i * lh, s.replace(/ /g, ' '), { anchor: 'start', cls: 'k-num', style: `font-size:${cs}px` })),
      badge(at(1, 25), cy + lh - 4, 1), badge(at(2, 29), cy + 2 * lh - 4, 1),
      badge(at(3, 11.5), cy + 3 * lh + 14, 4), badge(at(3, 21.5), cy + 3 * lh + 14, 2), badge(at(3, 28.5), cy + 3 * lh + 14, 3),
      keys.map(([n, s], i) => g({}, badge(keyX + 8, keyY + i * kl - 4, n), text(keyX + 24, keyY + i * kl, s, { anchor: 'start', cls: 'k-label', style: ph ? 'font-size:11px' : undefined }))),
      text(keyX, keyY + 4 * kl + 10, ph ? 'essa soma inteira se escreve' : 'essa soma inteira se escreve x * h;', { anchor: 'start', cls: 'k-note', style: ph ? 'font-size:15px' : 'font-size:16px' }),
      text(keyX, keyY + 4 * kl + (ph ? 32 : 32), ph ? 'x * h; no código, * é só vezes' : 'no código, * é só multiplicação', { anchor: 'start', cls: 'k-note', style: ph ? 'font-size:15px' : 'font-size:16px' }),
    ];
  };

  const flipSlide = L => {
    const ph = L.phone;
    const ks = range(-1, 4), cw = ph ? 36 : 58, x0 = ph ? 96 : 120;
    const cx = k => x0 + (k + 1) * cw + cw / 2;
    const xk = k => (k >= 0 && k <= 3 ? HI[k] : 0);
    const hAt = (n, k) => ({ 2000: 0.4, 2001: 0.2 })[n - k] || 0;
    const fs = ph ? 'font-size:10.5px' : undefined;
    const label = (y, s) => text(x0 - 10, y + 4, s, { anchor: 'end', cls: 'k-label', style: ph ? 'font-size:10.5px' : undefined });
    const top = ph ? 96 : 92, hdr = ph ? 128 : 124, xr = ph ? 156 : 150, row0 = ph ? 196 : 192, pitch = ph ? 76 : 58;
    const chip = (x, y, v) => g({}, rect(x - cw / 2 + 4, y - 15, cw - 8, 24, { cls: 'k-box', rx: 4 }), text(x, y + 2, f1(v), { cls: 'k-num', style: fs }));
    const flipRow = g({},
      text(ph ? 16 : 40, 40, 'h, como foi medido', { anchor: 'start', cls: 'k-label' }),
      chip(ph ? 40 : 64, 66, 0.4), chip(ph ? 40 + cw : 64 + cw, 66, 0.2),
      text(ph ? 40 : 64, 96 - (ph ? 4 : 6), '2.000', { cls: 'k-tick', style: 'font-size:9.5px' }), text(ph ? 40 + cw : 64 + cw, 96 - (ph ? 4 : 6), '2.001', { cls: 'k-tick', style: 'font-size:9.5px' }),
      arrow(L.slug, [[ph ? 128 : 184, 62], [ph ? 196 : 262, 62]]),
      text(ph ? 162 : 223, 52, 'virar', { cls: 'k-label' }),
      text(ph ? 216 : 290, 40, ph ? 'h ao contrário' : 'h de trás para a frente', { anchor: 'start', cls: 'k-label' }),
      chip(ph ? 238 : 310, 66, 0.2), chip(ph ? 238 + cw : 310 + cw, 66, 0.4),
      text(ph ? 238 : 310, 96 - (ph ? 4 : 6), '2.001', { cls: 'k-tick', style: 'font-size:9.5px' }), text(ph ? 238 + cw : 310 + cw, 96 - (ph ? 4 : 6), '2.000', { cls: 'k-tick', style: 'font-size:9.5px' }));
    const posRow = (n, i) => {
      const y = row0 + i * pitch;
      const prods = ks.filter(k => hAt(n, k)).map(k => [k, xk(k) * hAt(n, k)]);
      const sum = prods.reduce((q, [, p]) => q + p, 0);
      const sumText = `${prods.map(([, p]) => (Math.abs(p) < 1e-9 ? '0' : p < 0 ? `(${f2(p)})` : f2(p))).join(' + ')} = ${f2(sum)}`;
      return g({},
        label(y, `n = ${big(String(n))}`),
        g({}, ks.filter(k => hAt(n, k)).map(k => g({}, chip(cx(k), y, hAt(n, k)),
          ph ? '' : text(cx(k), y - 19, `h[${big(String(n - k))}]`, { cls: 'k-tick', style: 'font-size:9.5px' })))),
        ks.filter(k => hAt(n, k)).map(k => text(cx(k), y + 22, xk(k) * hAt(n, k) ? f2(xk(k) * hAt(n, k)) : '0', { cls: xk(k) ? 'k-num-accent' : 'k-tick', style: ph ? 'font-size:9.5px' : 'font-size:11px' })),
        ph ? text(x0 + 3 * cw, y + 42, `y[${big(String(n))}] = ${sumText}`, { cls: 'k-num-accent', style: 'font-size:10.5px' })
          : text(x0 + 6 * cw + 12, y + 4, `y[${big(String(n))}] = ${sumText}`, { anchor: 'start', cls: 'k-num-accent', style: 'font-size:11px' }),
        i ? text(x0 - 10, y + 18, ph ? '1 à dir.' : '1 à direita', { anchor: 'end', cls: 'k-tick', style: ph ? 'font-size:9px' : undefined }) : '');
    };
    return [
      step(1, 'h, 0,4 e 0,2, vira 0,2 e 0,4, embaixo da palavra escrita ao longo de k', flipRow,
        g({}, label(hdr, 'k'), label(xr, 'x[k]'),
          ks.map(k => g({}, text(cx(k), hdr + 4, k < 0 ? `${M}1` : String(k), { cls: 'k-tick' }),
            text(cx(k), xr + 4, xk(k) ? f1(xk(k)) : '0', { cls: xk(k) ? 'k-num-input' : 'k-tick', style: fs }))),
          line(x0, hdr + 12, x0 + 6 * cw, hdr + 12, { cls: 'k-grid' }), line(ph ? 14 : 40, top, ph ? 346 : 700, top, { cls: 'k-grid' }))),
      step(2, 'em n = 2.000 o par invertido fica em k = −1 e 0: 0 + 0,32 = 0,32', posRow(2000, 0)),
      step(3, 'um passo à direita, n = 2.001: 0,16 + 0,16 = 0,32', posRow(2001, 1)),
      step(4, 'mais um passo, n = 2.002: 0,08 + (−0,24) = −0,16', posRow(2002, 2),
        text(ph ? 16 : 40, row0 + 3 * pitch - (ph ? 14 : 4), ph ? 'embaixo de cada k vai h[n − k]: em n = 2.000,' : 'embaixo de cada k vai h[n − k]: em n = 2.000, k = 0 pega h[2.000] e k = −1 pega h[2.001]', { anchor: 'start', cls: 'k-note', style: ph ? 'font-size:14px' : 'font-size:15px' }),
        ph ? text(16, row0 + 3 * pitch + 4, 'k = 0 pega h[2.000], k = −1 pega h[2.001]', { anchor: 'start', cls: 'k-note', style: 'font-size:14px' }) : ''),
    ];
  };

  const smootherResponse = L => {
    const ph = L.phone;
    const C = plot({ x: ph ? 16 : 40, y: ph ? 66 : 76, w: ph ? 96 : 120, h: 56, xs: [-1.5, 2.5], ys: [0, 1] });
    const bx = ph ? { x: 128, y: 74, w: 104, h: 48 } : { x: 44, y: 168, w: 112, h: 48 };
    const Hh = plot({ x: ph ? 248 : 40, y: ph ? 66 : 262, w: ph ? 96 : 120, h: 56, xs: [-1.5, 2.5], ys: [0, 1] });
    const P = plot({ x: ph ? 40 : 300, y: ph ? 264 : 70, w: ph ? 304 : 400, h: ph ? 220 : 230, xs: [-0.6, 8.6], ys: [-1.15, 1.15] });
    const y = n => 0.5 * tone(n) + 0.5 * tone(n - 1);
    const items = [['tone', 'entra o tom de 1.000 Hz, mudo antes de n = 0'], ['ink', 'convolução com 0,5 e 0,5']];
    const lead = P.X(0) + 14;
    return [
      text(ph ? 16 : 24, 28, ph ? 'um estalo' : 'um estalo no suavizador', { anchor: 'start', cls: 'k-name' }),
      axes(C, { xTicks: [[0, '0']], zero: false }), zeros(C, [-1, 1, 2]), stems(C, [[0, 1]], { cls: 'k-stem-input', dot: 4.5, labels: () => '1', labelCls: 'k-num-input' }),
      ph ? arrow(L.slug, [[114, 98], [124, 98]]) : arrow(L.slug, [[100, 146], [100, 164]]),
      ph ? arrow(L.slug, [[236, 98], [246, 98]]) : arrow(L.slug, [[100, 220], [100, 238]]),
      box(bx.x, bx.y, bx.w, bx.h, { name: 'suavizador' }),
      axes(Hh, { xTicks: [[0, '0'], [1, '1']], zero: false }), zeros(Hh, [-1, 2]), stems(Hh, [[0, 0.5], [1, 0.5]], { dot: 4.5, labels: () => '0,5', labelCls: ph ? 'k-tick' : 'k-num' }),
      text(ph ? 296 : 100, ph ? 166 : Hh.y1 + 40, 'h = 0,5 e 0,5', { cls: 'k-num' }),
      ph ? line(16, 188, 344, 188, { cls: 'k-grid' }) : line(250, 40, 250, 340, { cls: 'k-grid' }),
      text(P.x0, P.y0 - 40, ph ? 'o tom passando por ele' : 'o tom de 1.000 Hz passando por ele', { anchor: 'start', cls: 'k-name' }),
      axes(P, { yTicks: [[1, '1'], [-1, `${M}1`]], xTicks: range(0, 8).map(n => [n, n ? String(n) : 'n = 0']) }),
      k.curve(P, t => cosd(45 * t), { cls: 'k-curve-input l2-tone', from: 0 }),
      stems(P, range(0, 8).map(n => [n, y(n)]), { dot: 4.5 }),
      g({}, range(0, 8).map(n => circle(P.X(n), P.Y(tone(n)), 3.5, { cls: 'k-stem-input-dot' }))),
      circle(P.X(0), P.Y(0.5), 9, { cls: 'k-ring-missing' }),
      path(`M${P.X(0) + 9} ${P.Y(0.5)}H${lead}V${P.y0 - 12}`, { cls: 'k-guide' }),
      text(lead + 4, P.y0 - 14, '(1,000 + 0) / 2 = 0,500', { anchor: 'start', cls: 'k-num-accent', style: ph ? 'font-size:10.5px' : 'font-size:12px' }),
      ph ? key(40, 528, items, { cols: 1 }) : key(300, 352, items, { cols: 1 }),
      ['sai o mesmo tom, um pouco mais', 'fraco, com 0,92 do tamanho', 'que entrou, e meia amostra', 'atrasado'].map((line, i) => text(ph ? 40 : 300, (ph ? 582 : 404) + i * 16, line, { anchor: 'start', cls: 'k-note', style: ph ? 'font-size:13px' : 'font-size:14px' })),
    ];
  };

  const boosterFails = L => {
    const ph = L.phone;
    const row = (y0, size, ys, out, label) => {
      const A = ph ? plot({ x: 16, y: y0, w: 64, h: 80, xs: [-1.5, 1.5], ys }) : plot({ x: 60, y: y0, w: 120, h: 90, xs: [-2.5, 2.5], ys });
      const bx = ph ? [100, y0 + 18, 108, 48] : [228, y0 + 22, 160, 52];
      const cy = bx[1] + bx[3] / 2, Bx = ph ? 228 : 440;
      return g({},
        text(ph ? 16 : 60, y0 - 18, label, { anchor: 'start', cls: 'k-name' }),
        axes(A, { xTicks: [[0, 'n = 0']], zero: false }),
        arrow(L.slug, [[A.x1 + 4, cy], [bx[0] - 4, cy]]), arrow(L.slug, [[bx[0] + bx[2] + 4, cy], [Bx - 4, cy]]),
        box(...bx, { name: ph ? 'amp. antigo' : 'amplificador antigo', sub: '× 4, corta em 1' }),
        stems(A, [[0, size]], { cls: 'k-stem-input', dot: 5, labels: () => f1(size), labelCls: 'k-num-input' }),
        out);
    };
    const r1 = 80, r2 = ph ? 292 : 256;
    const mk = (y, ys) => ph ? plot({ x: 228, y, w: 116, h: 80, xs: [-1.5, 1.5], ys }) : plot({ x: 440, y, w: 160, h: 90, xs: [-2.5, 2.5], ys });
    const B1 = mk(r1, [0, 1.25]), B2 = mk(r2, [0, 1.25]);
    const gapX = B2.X(0) + (ph ? 20 : 28);
    return [
      text(ph ? 16 : 60, 20, ph ? 'o amplificador da lição 1, antes' : 'o amplificador da lição 1, antes do conserto', { anchor: 'start', cls: 'k-note' }),
      row(r1, 1, [0, 1.25], g({}, axes(B1, { xTicks: [[0, 'n = 0']], zero: false }), stems(B1, [[0, 1]], { dot: 5, labels: () => '1,0' }),
        text(ph ? 180 : B1.X(0), B1.y1 + (ph ? 40 : 38), '4 × 1 = 4, cortado em 1,0', { anchor: 'middle', cls: 'k-tick' })), 'um estalo de 1'),
      row(r2, 0.1, [0, 1.25], g({}, axes(B2, { xTicks: [[0, 'n = 0']], zero: false }),
        guess({ ...B2, X: n => B2.X(n) - 8 }, [[0, 0.1]], 4),
        stems({ ...B2, X: n => B2.X(n) + 8 }, [[0, 0.4]], { dot: 5 }),
        text(B2.X(0) - 16, B2.Y(0.1) - 4, ph ? '0,1' : 'previsto 0,1', { anchor: 'end', cls: 'k-tick' }),
        text(B2.X(0) + 14, B2.Y(0.4) - 8, 'real 0,4', { anchor: 'middle', cls: 'k-num' }),
        line(gapX, B2.Y(0.1), gapX, B2.Y(0.4), { cls: 'k-stem-accent' }),
        line(gapX - 4, B2.Y(0.1), gapX + 4, B2.Y(0.1), { cls: 'k-stem-accent' }), line(gapX - 4, B2.Y(0.4), gapX + 4, B2.Y(0.4), { cls: 'k-stem-accent' }),
        text(ph ? 344 : gapX + 12, ph ? B2.y0 + 6 : B2.Y(0.25) + 6, 'erra por 4×', { anchor: ph ? 'end' : 'start', cls: 'k-note-accent' }),
        text(ph ? 180 : B2.X(0), B2.y1 + (ph ? 40 : 38), 'previsão pelo caso de cima: 0,1 × 1,0 = 0,1', { anchor: 'middle', cls: 'k-tick' })), 'um estalo de 0,1'),
      ph ? key(16, 470, [['guess', 'a convolução prevê 0,1'], ['ink', 'o amplificador dá 0,4']], { cols: 1 })
        : key(60, 410, [['guess', 'o que a convolução prevê: 0,1'], ['ink', 'o que o amplificador dá: 0,4']], { dx: 300 }),
    ];
  };

  const pileOfClicks = L => {
    const ph = L.phone;
    const bx = ph ? 16 : 160, bw = ph ? 328 : 360, bh = 60, gapY = ph ? 54 : 52, y0 = ph ? 20 : 24;
    const ys = range(0, 3).map(i => y0 + i * (bh + gapY));
    const cx = bx + bw / 2;
    const B = [
      ['um monte de estalos', `x[n] = Σ x[k] δ[n ${M} k]`],
      ['T pega um estalo de cada vez', `y[n] = Σ x[k] T{δ[n ${M} k]}`],
      ['cada estalo dá uma cópia de h', `T{δ[n ${M} k]} = h[n ${M} k]`],
      ['convolução', `y[n] = Σ x[k] h[n ${M} k] = x * h`],
    ];
    const labels = ph ? ['T é linear', 'T é invariante no tempo', 'some as cópias'] : ['porque T é linear', 'porque T é invariante no tempo', 'some as cópias'];
    const mid = i => ys[i] + bh + gapY / 2;
    return [
      range(0, 2).map(i => arrow(L.slug, [[cx, ys[i] + bh + 4], [cx, ys[i + 1] - 4]])),
      labels.map((s, i) => text(cx + 12, mid(i) + 4, s, { anchor: 'start', cls: 'k-label', style: ph ? 'font-size:11px' : undefined })),
      B.map(([n, s], i) => box(bx, ys[i], bw, bh, { name: n, sub: s, cls: i === 3 ? 'k-box-accent' : 'k-box' })),
      cross(ph ? cx - 116 : cx + 170, mid(0)),
      text(ph ? cx - 102 : cx + 184, mid(0) - 2, ph ? 'o antigo, que' : 'o amplificador antigo,', { anchor: 'start', cls: 'k-num-accent', style: ph ? 'font-size:11px' : undefined }),
      text(ph ? cx - 102 : cx + 184, mid(0) + 14, ph ? 'corta, não é' : 'que corta, não é', { anchor: 'start', cls: 'k-num-accent', style: ph ? 'font-size:11px' : undefined }),
      ph ? '' : text(bx - 16, ys[0] + bh / 2 + 6, 'entra x', { anchor: 'end', cls: 'k-note' }),
      ph ? '' : text(bx - 16, ys[3] + bh / 2 + 6, 'sai y', { anchor: 'end', cls: 'k-note' }),
    ];
  };

  const twoReadings = L => {
    const ph = L.phone;
    const parts = [[2000, 2005]], rh = 52, ys = [-0.42, 0.42];
    const panel = (x, w, top, title, rowsIn, pitch, sumY) => {
      const out = [text(x, top - 38, title, { anchor: 'start', cls: 'k-name', style: ph ? 'font-size:14px' : undefined })];
      rowsIn.forEach(([name, pts], i) => {
        const P = broken({ x, y: top + i * pitch, w, h: rh, parts, ys });
        const all = range(2000, 2005).map(n => [n, (pts.find(([m]) => m === n) || [n, 0])[1]]);
        out.push(baxis(P), text(x, P.y0 - 18, name, { anchor: 'start', cls: 'k-tick' }),
          stems(P, all.filter(([, v]) => Math.abs(v) > 1e-9), { dot: 3.5 }), zeros(P, all.filter(([, v]) => Math.abs(v) <= 1e-9).map(([n]) => n)),
          vals(P, all, f2, 'k-tick', 10));
      });
      const S = broken({ x, y: sumY, w, h: rh, parts, ys });
      const sum = ECHO.slice(0, 5).map((v, i) => [2000 + i, v]);
      out.push(baxis(S, [[2000, '2.000'], [2002, '2.002'], [2004, '2.004']]), text(x, S.y0 - 18, 'soma', { anchor: 'start', cls: 'k-name-accent' }),
        stems(S, sum, { cls: 'k-stem-accent', dot: 4.5 }), zeros(S, [2005]), vals(S, sum, f2, 'k-num-accent', ph ? 11 : undefined));
      return g({}, out);
    };
    const leftRows = range(0, 3).map(i => [`h × ${f1(HI[i])}, a partir de ${big(String(2000 + i))}`, [[2000 + i, 0.4 * HI[i]], [2001 + i, 0.2 * HI[i]]]]);
    const rightRows = [[`“oi” × 0,4, a partir de 2.000`, HI.map((v, i) => [2000 + i, 0.4 * v])], [`“oi” × 0,2, a partir de 2.001`, HI.map((v, i) => [2001 + i, 0.2 * v])]];
    if (ph) return [
      panel(24, 320, 60, 'quatro cópias de h, uma por amostra', leftRows, 104, 60 + 4 * 104 + 10),
      line(20, 574, 340, 574, { cls: 'k-grid' }),
      panel(24, 320, 634, 'duas cópias da palavra, uma por h', rightRows, 104, 634 + 2 * 104 + 10),
      text(180, 948, 'x * h = h * x', { cls: 'k-math', style: 'font-size:22px' }),
    ];
    const sumY = 60 + 4 * 104 + 10;
    return [
      panel(24, 310, 60, 'quatro cópias de h, uma por amostra', leftRows, 104, sumY),
      line(360, 30, 360, sumY + rh + 30, { cls: 'k-grid' }),
      panel(390, 310, 60, 'duas cópias da palavra, uma por h', rightRows, 104, sumY),
      text(360, sumY + rh + 60, 'x * h = h * x', { cls: 'k-math', style: 'font-size:22px' }),
    ];
  };

  const canceller = L => {
    const ph = L.phone;
    if (ph) {
      return [
        step(1, 'a palavra sai de quem liga rumo à caixa',
          box(16, 16, 124, 48, { name: 'quem liga', sub: 'x' }),
          arrow(L.slug, [[78, 64], [78, 192]]),
          text(88, 160, 'x', { anchor: 'start', cls: 'k-label', style: 'font-size:11px' }),
          box(16, 196, 128, 104, { name: 'a caixa', sub: 'caminho do eco h', cls: 'k-box-accent' })),
        step(2, 'o eco volta, por cima da voz do outro lado',
          box(184, 230, 132, 48, { name: 'outro lado' }),
          arrow(L.slug, [[180, 270], [148, 270]]), arrow(L.slug, [[148, 238], [180, 238]]),
          text(164, 228, 'cobre', { cls: 'k-tick', style: 'font-size:9.5px' }),
          arrow(L.slug, [[78, 300], [78, 386]], { tone: 'accent' }),
          text(88, 336, 'voz do outro lado', { anchor: 'start', cls: 'k-label', style: 'font-size:11px' }), text(88, 350, '+ eco x * h', { anchor: 'start', cls: 'k-num-accent', style: 'font-size:11px' })),
        step(3, 'uma cópia da palavra vai para o cancelador',
          arrow(L.slug, [[78, 100], [257, 100], [257, 120]]),
          box(170, 120, 174, 64, { name: 'cancelador', sub: ' ' }), text(257, 164, '0,4·x[n−2000]', { cls: 'k-tick' }), text(257, 178, '+ 0,2·x[n−2001]', { cls: 'k-tick' })),
        step(4, 'o cancelador manda o palpite para um sinal de menos',
          arrow(L.slug, [[336, 184], [336, 400], [94, 400]]),
          text(326, 336, 'palpite x * h', { anchor: 'end', cls: 'k-label', style: 'font-size:11px' }),
          circle(78, 400, 13, { cls: 'k-box' }), text(78, 407, '−', { cls: 'k-name', style: 'font-size:22px' })),
        step(5, 'eco e palpite se anulam: só a outra voz chega ao fone',
          arrow(L.slug, [[78, 414], [78, 456]]),
          text(98, 428, 'outra voz + eco − palpite', { anchor: 'start', cls: 'k-num-accent', style: 'font-size:11px' }), text(98, 442, '= outra voz', { anchor: 'start', cls: 'k-num-accent', style: 'font-size:11px' }),
          box(16, 460, 140, 52, { name: 'fone', sub: 'só a outra voz' })),
      ];
    }
    const top = 80, ret = 280;
    return [
      step(1, 'a palavra sai de quem liga rumo à caixa',
        box(20, 56, 104, 48, { name: 'quem liga', sub: 'x' }),
        arrow(L.slug, [[124, top], [452, top]]),
        text(300, top - 10, 'x, a voz de quem liga', { cls: 'k-label' }),
        box(456, 52, 120, 56, { name: 'a caixa', sub: 'caminho do eco', cls: 'k-box-accent' })),
      step(2, 'o eco volta, por cima da voz do outro lado',
        box(612, 56, 96, 48, { name: 'outro lado' }),
        arrow(L.slug, [[612, 70], [576, 70]]), arrow(L.slug, [[576, 94], [612, 94]]),
        text(594, 86, 'cobre', { cls: 'k-tick', style: 'font-size:9px' }),
        arrow(L.slug, [[514, 108], [514, ret], [300, ret]], { tone: 'accent' }),
        text(526, 200, 'voz do outro lado', { anchor: 'start', cls: 'k-label' }), text(526, 216, '+ eco x * h', { anchor: 'start', cls: 'k-num-accent' })),
      step(3, 'uma cópia da palavra vai para o cancelador',
        arrow(L.slug, [[164, top], [164, 182], [196, 182]]),
        box(196, 158, 232, 52, { name: 'cancelador', sub: '0,4·x[n−2000] + 0,2·x[n−2001]' })),
      step(4, 'o cancelador manda o palpite para um sinal de menos',
        arrow(L.slug, [[284, 210], [284, ret - 16]]),
        text(296, 244, 'palpite x * h', { anchor: 'start', cls: 'k-label' }),
        circle(284, ret, 14, { cls: 'k-box' }), text(284, ret + 7, '−', { cls: 'k-name', style: 'font-size:22px' })),
      step(5, 'eco e palpite se anulam: só a outra voz chega ao fone',
        arrow(L.slug, [[268, ret], [148, ret]]),
        text(214, ret + 40, 'outra voz + eco − palpite', { cls: 'k-num-accent' }), text(214, ret + 56, '= outra voz', { cls: 'k-num-accent' }),
        box(20, 254, 128, 52, { name: 'fone', sub: 'só a outra voz' })),
    ];
  };

  const offByOne = L => {
    const ph = L.phone;
    const ns = range(2000, 2005), w = ph ? 300 : 560, x = ph ? 40 : 80;
    const rows = [['o eco', n => ECHO[n - 2000] ?? 0, 'ink'], ['o palpite, uma amostra atrasado', n => ECHO[n - 2001] ?? 0, 'guess'], ['o que sobra = eco − palpite', n => (ECHO[n - 2000] ?? 0) - (ECHO[n - 2001] ?? 0), 'accent']];
    const pitch = ph ? 150 : 146, top = ph ? 48 : 44;
    return [
      rows.map(([name, fn, kind], r) => {
        const P = broken({ x, y: top + r * pitch, w, h: 112, parts: [[2000, 2005]], ys: [-0.55, 0.55] });
        const pts = ns.map(n => [n, fn(n)]);
        const nz = pts.filter(([, v]) => Math.abs(v) > 1e-9), z = pts.filter(([, v]) => Math.abs(v) <= 1e-9).map(([n]) => n);
        const mark = kind === 'guess' ? guess(P, nz) : stems(P, nz, { cls: kind === 'accent' ? 'k-stem-accent' : 'k-stem', dot: 4 });
        return g({},
          baxis(P, r === 2 ? ns.map(n => [n, big(String(n))]) : [], { at: P.y1 + 30, small: ph }),
          text(x, P.y0 - 12, name, { anchor: 'start', cls: kind === 'accent' ? 'k-num-accent' : 'k-label', style: ph ? 'font-size:11px' : undefined }),
          mark, zeros(P, z), vals(P, pts, f2, kind === 'accent' ? 'k-num-accent' : 'k-tick', ph ? 10 : 11));
      }),
      text(ph ? 180 : 360, top + 3 * pitch + 30, 'medidor de eco: 133%', { cls: 'k-name-accent' }),
      text(ph ? 180 : 360, top + 3 * pitch + 54, ph ? 'soma dos quadrados da sobra,' : 'medidor de eco = soma dos quadrados da sobra ÷ soma dos quadrados do eco', { cls: 'k-tick' }),
      ph ? text(180, top + 3 * pitch + 70, 'dividida pela mesma conta do eco', { cls: 'k-tick' }) : '',
      text(ph ? 180 : 360, top + 3 * pitch + (ph ? 90 : 76), 'acima de 100% é pior que não ter cancelador', { cls: 'k-tick' }),
    ];
  };

  const slipTones = L => {
    const ph = L.phone;
    const C = plot({ x: ph ? 64 : 140, y: 50, w: ph ? 272 : 440, h: 180, xs: [0, 4], ys: [0, 4] });
    const data = [[300, 0.0553, '5,5%'], [1000, 0.5858, '59%'], [2000, 2, '200%'], [3400, 3.782, '378%']];
    return [
      axes(C, { zero: false, yTicks: [[0, '0%'], [1, '100%'], [2, '200%'], [4, '400%']], xTicks: data.map(([f], i) => [i + 0.5, `${big(String(f))} Hz`]) }),
      line(C.x0, C.Y(1), C.x1, C.Y(1), { cls: 'k-guide' }),
      ph ? text(C.x0 + 4, C.Y(1) - 8, 'sem cancelador', { anchor: 'start', cls: 'k-tick' }) : text(C.x1 + 8, C.Y(1) + 4, 'sem cancelador', { anchor: 'start', cls: 'k-tick' }),
      ph ? text(C.x0 + 4, C.Y(3.7), 'acima do tracejado,', { anchor: 'start', cls: 'k-tick' }) : text(C.x1 + 8, C.Y(1) - 28, 'acima disso,', { anchor: 'start', cls: 'k-tick' }),
      ph ? text(C.x0 + 4, C.Y(3.7) + 14, 'o eco piora', { anchor: 'start', cls: 'k-tick' }) : text(C.x1 + 8, C.Y(1) - 14, 'o eco piora', { anchor: 'start', cls: 'k-tick' }),
      bars(C, data.map(([, v, label], i) => ({ x: i + 0.5, v, label, cls: 'k-bar' })), { width: ph ? 30 : 48, labelCls: 'k-num' }),
      text(ph ? 180 : 360, 290, ph ? 'medidor com 1 amostra de atraso' : 'medidor de eco com uma amostra de atraso, em tons constantes', { cls: 'k-label' }),
    ];
  };

  const pointwise = L => {
    const ph = L.phone;
    const parts = [[0, 3], [2000, 2001]];
    const mk = y => ph ? broken({ x: 104, y, w: 240, h: 56, parts, gap: 30, widths: [140, 70], ys: [-0.9, 0.9] })
      : broken({ x: 120, y, w: 330, h: 60, parts, gap: 40, widths: [190, 100], ys: [-0.9, 0.9] });
    const X = mk(ph ? 40 : 40), Hh = mk(ph ? 138 : 140);
    const ns = [0, 1, 2, 3, 2000, 2001];
    const prodY = ph ? 236 : 246;
    const fs = ph ? 'font-size:11px' : undefined;
    const S = ph ? broken({ x: 40, y: 410, w: 300, h: 60, parts: [[2000, 2005]], ys: [-0.9, 0.9] }) : broken({ x: 490, y: 110, w: 220, h: 60, parts: [[2000, 2005]], ys: [-0.9, 0.9] });
    const sum = ECHO.slice(0, 5).map((v, i) => [2000 + i, v]);
    const hpts = [[2000, 0.4], [2001, 0.2]], xpts = HI.map((v, n) => [n, v]);
    return [
      baxis(X), baxis(Hh, ph ? [0, 1, 2, 3].map(n => [n, String(n)]) : ns.map(n => [n, big(String(n))]), { small: true }),
      ph ? g({}, text(Hh.X(2000), Hh.y1 + 16, '2.000', { cls: 'k-tick', style: 'font-size:10px' }), text(Hh.X(2001), Hh.y1 + 28, '2.001', { cls: 'k-tick', style: 'font-size:10px' })) : '',
      text(X.x0 - 12, X.Y(0) + 5, 'x[n]', { anchor: 'end', cls: 'k-math' }), text(Hh.x0 - 12, Hh.Y(0) + 5, 'h[n]', { anchor: 'end', cls: 'k-math' }),
      stems(X, xpts, { cls: 'k-stem-input', dot: 4 }), vals(X, xpts, f1, 'k-num-input', 10), zeros(X, [2000, 2001]),
      stems(Hh, hpts, { dot: 4 }), vals(Hh, hpts, f1, 'k-tick', 10), zeros(Hh, [0, 1, 2, 3]),
      text(X.x0 - 12, prodY + 4, 'x[n] × h[n]', { anchor: 'end', cls: 'k-label', style: ph ? 'font-size:10.5px' : undefined }),
      ns.map(n => g({}, rect(X.X(n) - (ph ? 12 : 16), prodY - 14, ph ? 24 : 32, 24, { cls: 'l2-chip', rx: 4 }), text(X.X(n), prodY + 3, '0', { cls: 'k-num', style: fs }))),
      cross(X.x0 + 4, prodY + 46), text(X.x0 + 18, prodY + 50, ph ? 'não prevê eco nenhum' : 'x[n] × h[n] não prevê eco nenhum', { anchor: 'start', cls: 'k-note' }),
      ph ? line(20, 350, 340, 350, { cls: 'k-grid' }) : line(470, 30, 470, 310, { cls: 'k-grid' }),
      text(S.x0, S.y0 - 26, ph ? 'x * h, as cópias: o eco real' : 'x * h: o eco real', { anchor: 'start', cls: 'k-name' }),
      text(S.x0, S.y0 - 10, 'mesma escala de x e h', { anchor: 'start', cls: 'k-tick', style: 'font-size:10px' }),
      baxis(S, [[2000, '2.000'], [2004, '2.004']]), stems(S, sum, { cls: 'k-stem-accent', dot: 4 }), zeros(S, [2005]), sum.map(([n, v], i) => text(S.X(n), v >= 0 ? S.Y(v) - 9 : S.Y(v) + 18 + (i % 2 ? 0 : 10), f2(v), { cls: 'k-num-accent', style: 'font-size:10px' })),
      check(S.x0 + 6, S.y1 + 50), text(S.x0 + 20, S.y1 + 54, 'cinco amostras de eco', { anchor: 'start', cls: 'k-label' }),
    ];
  };

  const css = '.k-fig .l2-phone :is(.k-tick, .k-num, .k-num-accent, .k-num-input, .k-label) { font-size: 11.2px; } .k-fig .l2-col { fill: var(--accent-soft); opacity: 0.55; } .k-fig .l2-tone { opacity: 0.4; } .k-fig .k-mark-ok { stroke: var(--ink); } .k-fig .l2-guess { stroke: var(--ink-soft); stroke-width: 1.5; stroke-dasharray: 3 3; } .k-fig .l2-guess-dot { fill: var(--ink-soft); } .k-fig .l2-chip { fill: var(--paper-2); } .k-fig .l2-badge { fill: var(--paper); stroke: var(--ink-soft); stroke-width: 1.2; }';
  const legible = parts => g({ cls: 'l2-phone' }, [parts].flat(Infinity).join('')
    .replace(/font-size:\s*([\d.]+)px/g, (all, size) => `font-size:${Math.max(Number(size), 11.2)}px`));
  const fig = (name, size, title, desc, caption, body, notes = null) => ({ name, w: 720, h: size[0], phone: { w: 360, h: size[1] }, title, desc, caption, ...(notes && { steps: notes.length, notes }), eyebrow: 'Lição 2 · resposta ao impulso e convolução', css, body: (kk, L) => (L.phone ? legible(body(L)) : body(L)) });

  return [
    fig('the-line', [250, 552],
      `Onde o eco nasce`,
      `Quem liga e o seu equipamento à esquerda, a linha digital indo para a direita até uma caixa numa esquina, depois o fio de cobre até a pessoa do outro lado; a voz de quem liga vai, a outra voz volta, e a caixa deixa um pouco da voz de quem liga vazar de volta, 2.000 amostras depois.`,
      `Quem fala, quem ouve e onde o eco nasce: a caixa da esquina deixa parte da voz de quem liga vazar de volta pela linha.`, theLine),
    fig('impulse', [332, 356],
      `O impulso, deslocado e com outro tamanho`,
      `Três fileiras de amostras: δ[n] vale 1 em n = 0 e 0 no resto; δ[n ${M} 3] é o mesmo estalo em n = 3; 0,8 δ[n] é o estalo com tamanho 0,8.`,
      `Em cima, o impulso δ[n]. No meio, δ[n ${M} 3], o mesmo estalo 3 amostras depois. Embaixo, 0,8 δ[n], o mesmo estalo com outro tamanho. As bolinhas vazias são amostras que valem 0.`, impulse),
    fig('impulse-response', [290, 470],
      `Entra um estalo, sai h`,
      `Um estalo de tamanho 1 entra na caixa lacrada, o caminho do eco; saem 2.000 amostras de silêncio, de n = 0 a 1.999, um quarto de segundo, depois 0,4 e 0,2, e depois silêncio.`,
      `O estalo entra na caixa que você não pode abrir. O que volta é a resposta ao impulso: 2.000 zeros, depois 0,4 e 0,2.`, impulseResponse, [
      `Você manda um estalo para dentro da caixa.`,
      `Por um quarto de segundo, não volta nada.`,
      `Aí aparece 0,4 do seu estalo.`,
      `Uma amostra depois vem 0,2, e é só isso.`,
    ]),
    fig('word-as-clicks', [450, 500],
      `Uma palavra são quatro estalos`,
      `A palavra “oi”, 0,8; 0,4; ${M}0,6; ${M}0,2, se desmonta em quatro estalos, cada um na sua fileira, com o seu tamanho e lugar, na mesma escala da palavra, e os quatro somados devolvem a palavra.`,
      `Cada amostra da palavra é um estalo com o seu próprio tamanho, no seu próprio lugar. Somando as quatro fileiras, a palavra volta.`, wordAsClicks, [
      `Aqui está a palavra, com quatro amostras.`,
      `Desmontando, cada amostra é um estalo separado.`,
      `Cada estalo tem nome: um impulso, deslocado e com o seu tamanho.`,
      `Somando as quatro fileiras, a palavra volta.`,
    ]),
    fig('copies', [470, 660],
      `Cada estalo solta uma cópia de h`,
      `Embaixo de cada estalo da palavra, uma cópia de h multiplicada pelo tamanho do estalo e começando 2.000 amostras depois dele; as quatro cópias somam o eco 0,32; 0,32; ${M}0,16; ${M}0,20; ${M}0,04, com duas cópias caindo em n = 2.001, 2.002 e 2.003.`,
      `Cada estalo solta uma cópia de h com duas barrinhas, multiplicada pelo tamanho dele e começando 2.000 amostras depois. Somando as cópias coluna por coluna, sai o eco.`, copies, [
      `Comece pelos quatro estalos da palavra.`,
      `Os dois primeiros soltam as suas cópias de h.`,
      `Os outros dois também.`,
      `Agora some cada coluna, e aí está o eco.`,
    ]),
    fig('convolution-rule', [340, 470],
      `A soma de convolução, peça por peça`,
      `y[n] = Σ em k de x[k] h[n ${M} k], com selos numerados ligando cada peça ao código com loops: Σ são os dois loops, x[k] é x[k], h[n ${M} k] é h[m] porque m = n ${M} k, e y[n] é y[k + m] porque n = k + m.`,
      `O mesmo número marca a mesma peça na fórmula e no código. Na fórmula, x * h é o nome do loop inteiro, e não de uma multiplicação.`, rule),
    fig('flip-slide', [400, 490],
      `Vire h, deslize, multiplique, some`,
      `h, 0,4 e depois 0,2, é escrito de trás para a frente, 0,2 e 0,4, e desliza pela palavra um passo por vez: em n = 2.000 os produtos somam 0,32, em 2.001 também 0,32, e em 2.002 0,08 + (${M}0,24) = ${M}0,16.`,
      `Uma amostra de saída por vez: vire h, deslize embaixo da palavra, multiplique cada par e some. Cada fileira é um passo a mais para a direita.`, flipSlide, [
      `Escreva h de trás para a frente, pronto para deslizar.`,
      `Em n = 2.000 só um produto não é zero: 0,32.`,
      `Um passo à direita, e dois produtos somam 0,32.`,
      `Mais um passo: 0,08 e −0,24 dão −0,16.`,
    ]),
    fig('smoother-response', [466, 650],
      `O suavizador e a sua resposta ao impulso`,
      `Um estalo no suavizador devolve 0,5 e 0,5. A convolução com o tom de 1.000 Hz dá 0,500; 0,854; 0,354; ${M}0,354 e assim por diante, e a primeira saída, em n = 0, é (1,000 + 0) / 2.`,
      `Primeiro, a resposta ao impulso do suavizador: 0,5 e 0,5. Depois o tom (pontos numa curva fraca) e a convolução dele com 0,5 e 0,5 (barrinhas cheias). A primeira saída, no círculo, é a que a lição 1 deixou em branco.`, smootherResponse),
    fig('booster-fails', [430, 520],
      `O amplificador que corta quebra a regra`,
      `O amplificador da lição 1 antes do conserto, vezes 4 e depois corte: um estalo de 1 dá 1,0 (4, cortado). Para um estalo de 0,1, a convolução prevê 0,1, mas o amplificador dá 0,4: erra por 4 vezes.`,
      `A resposta do amplificador antigo a um estalo não prevê a resposta a outro. Ele não é linear, então a convolução não vale.`, boosterFails),
    fig('pile-of-clicks', [430, 470],
      `Por que um estalo basta`,
      `Uma sequência de quatro caixas: o sinal como um monte de estalos; como T é linear, ele pega um estalo de cada vez, e o amplificador falha aqui; como T é invariante no tempo, cada estalo dá uma cópia de h; somando as cópias, sai x * h.`,
      `A demonstração, caixa por caixa. Cada seta diz qual propriedade usa.`, pileOfClicks),
    fig('two-readings', [630, 970],
      `Dois jeitos de montar o mesmo eco`,
      `À esquerda, quatro cópias de h, uma por amostra da palavra. À direita, duas cópias da palavra, vezes 0,4 a partir de 2.000 e vezes 0,2 a partir de 2.001. As duas somas dão 0,32; 0,32; ${M}0,16; ${M}0,20; ${M}0,04.`,
      `Quatro cópias de h ou duas cópias da palavra: o eco é o mesmo, porque x * h = h * x.`, twoReadings),
    fig('canceller', [350, 530],
      `O cancelador de eco`,
      `A voz x de quem liga se divide no seu equipamento: um ramo vai até a caixa e volta como eco, por cima da voz do outro lado; o outro passa pelo cancelador, 0,4 vez a voz de 2.000 amostras atrás mais 0,2 vez a de 2.001 atrás, e encontra a linha que chega num sinal de menos, onde eco menos palpite dá 0, então o fone recebe só a outra voz.`,
      `Siga uma palavra pelos dois caminhos. O eco e o palpite do cancelador chegam juntos ao sinal de menos e se anulam, e a voz do outro lado segue em frente.`, canceller, [
      `Quem liga fala, e a palavra vai para a caixa.`,
      `A caixa devolve um pouco dela, misturado com a outra voz.`,
      `O seu equipamento guardou uma cópia e passa para o cancelador.`,
      `O cancelador monta o palpite do eco.`,
      `Eco menos palpite dá zero, e a outra voz passa.`,
    ]),
    fig('off-by-one', [580, 620],
      `Uma amostra de atraso no “oi”`,
      `Com o palpite uma amostra atrasado, o “oi” deixa 0,32; 0; ${M}0,48; ${M}0,04; 0,16; 0,04: o medidor de eco, a soma dos quadrados da sobra dividida pela soma dos quadrados do eco, marca 133%.`,
      `O eco, o palpite uma amostra atrasado (tracejado) e a sobra. No “oi”, a sobra é maior que o próprio eco.`, offByOne),
    fig('slip-tones', [310, 310],
      `Uma amostra de atraso, tom por tom`,
      `Em tons constantes, um atraso de uma amostra deixa 5,5% do eco em 300 Hz, 59% em 1.000 Hz, 200% em 2.000 Hz e 378% em 3.400 Hz; acima de 100% é pior que não ter cancelador.`,
      `Quanto mais agudo o tom, mais caro sai o atraso de uma amostra. Acima do tracejado, o cancelador piora o eco.`, slipTones),
    fig('pointwise', [340, 580],
      `Multiplicar amostra por amostra não prevê nada`,
      `A palavra fica em n = 0 a 3, e h em 2.000 e 2.001; multiplicando amostra por amostra, todo produto é 0, então x[n] × h[n] não prevê eco nenhum, enquanto as cópias dão o eco real de cinco amostras.`,
      `Em x[n] × h[n], todo produto é zero. Já a convolução solta uma cópia de h a partir de cada amostra, e é essa soma que dá o eco.`, pointwise),
  ];
};
