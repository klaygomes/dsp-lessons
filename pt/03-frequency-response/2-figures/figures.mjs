export default k => {
  const { g, line, path, rect, circle, text, plot, axes, stems, legend, step, fmt, hz, cosd, sind, range } = k;
  const M = '−';
  const H = [0.15, 0.7, 0.15];
  const gain = f => 0.7 + 0.3 * cosd(360 * f / 8000);
  const turnOf = f => 360 * f / 8000;
  const pt = (cx, cy, R, a) => [cx + R * cosd(a), cy - R * sind(a)];
  const r2 = v => Math.round(v * 100) / 100;
  const arcD = (cx, cy, r, a0, a1) => {
    const [x0, y0] = pt(cx, cy, r, a0), [x1, y1] = pt(cx, cy, r, a1);
    return `M${r2(x0)} ${r2(y0)}A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 0 : 1} ${r2(x1)} ${r2(y1)}`;
  };
  const wedge = (cx, cy, r, a0, a1, o = {}) => {
    const [x0, y0] = pt(cx, cy, r, a0);
    return path(`M${cx} ${cy}L${r2(x0)} ${r2(y0)}${arcD(cx, cy, r, a0, a1).replace(/^M[^A]+/, '')}Z`, { cls: 'k-wedge', ...o });
  };
  const head = (x1, y1, x2, y2, len, half) => {
    const d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    const bx = x2 - ux * len, by = y2 - uy * len;
    return { bx, by, pts: `${r2(x2)},${r2(y2)} ${r2(bx - uy * half)},${r2(by + ux * half)} ${r2(bx + uy * half)},${r2(by - ux * half)}` };
  };
  const vec = (slug, x1, y1, x2, y2, accent = false, o = {}) => {
    const h = head(x1, y1, x2, y2, accent ? 8 : 7, accent ? 3.5 : 3);
    return g({}, line(x1, y1, h.bx, h.by, { cls: accent ? 'k-vec-sum' : 'k-vec-thin', ...o }), `<polygon class="${accent ? 'k-tip-accent' : 'k-tip'}" points="${h.pts}"/>`);
  };
  const chainPts = (ox, oy, s, w) => {
    let x = ox, y = oy; const out = [[x, y]];
    H.forEach((hk, kk) => { x += s * hk * cosd(-w * kk); y -= s * hk * sind(-w * kk); out.push([x, y]); });
    return out;
  };
  
  const click = (L) => {
    const ph = L.phone, xs = [-0.5, 4.5], ys = [0, 1.15];
    const A = ph ? plot({ x: 60, y: 60, w: 260, h: 100, xs, ys }) : plot({ x: 50, y: 70, w: 210, h: 130, xs, ys });
    const B = ph ? plot({ x: 60, y: 340, w: 260, h: 100, xs, ys }) : plot({ x: 470, y: 70, w: 210, h: 130, xs, ys });
    const ticks = range(0, 4).map(n => [n, n ? String(n) : 'n = 0']);
    return [
      ph ? g({}, arrow(L.slug, [[180, 196], [180, 214]]), arrow(L.slug, [[180, 262], [180, 280]]), k.box(120, 218, 120, 40, { name: 'a rota leste' }))
        : g({}, arrow(L.slug, [[270, A.Y(0) - 40], [306, A.Y(0) - 40]]), arrow(L.slug, [[424, A.Y(0) - 40], [460, A.Y(0) - 40]]), k.box(310, A.Y(0) - 64, 110, 48, { name: 'a rota leste' })),
      axes(A, { xTicks: ticks }), axes(B, { xTicks: ticks }),
      text(A.x0, A.y0 - 22, 'o estalo que entra', { anchor: 'start', cls: 'k-name' }),
      text(B.x0, B.y0 - 22, 'o que volta', { anchor: 'start', cls: 'k-name' }),
      stems(A, [[0, 1]], { cls: 'k-stem-soft', labels: v => fmt(v) }), zeros(A, [1, 2, 3, 4]),
      stems(B, [[0, 0.15], [1, 0.7], [2, 0.15]], { labels: v => fmt(v) }), zeros(B, [3, 4]),
      text(ph ? 180 : 360, L.H - 14, ph ? 'espalhado por três amostras' : 'entra uma amostra de valor 1, e ela volta espalhada por três amostras', { cls: 'k-note' }),
    ];
  };
  const zeros = (P, ns) => g({}, ns.map(n => circle(P.X(n), P.Y(0), 2, { cls: 'k-stop' })));

  const arrow = (slug, pts, o) => k.arrow(slug, pts, o);

  const convolution = (L) => {
    const ph = L.phone;
    const x = [0.2, 0.8, 1, 0.4, -0.6, -1, -0.4, 0.4];
    const xa = n => (n < 0 ? 0 : x[n]);
    const y = n => H[0] * xa(n) + H[1] * xa(n - 1) + H[2] * xa(n - 2);
    const xs = [-2.6, 7.6];
    const A = plot({ x: ph ? 46 : 60, y: 84, w: ph ? 300 : 620, h: 90, xs, ys: [-1.15, 1.15] });
    const B = plot({ x: A.x0, y: ph ? 254 : 236, w: A.w, h: 90, xs, ys: [-1.15, 1.15] });
    const colW = A.X(1) - A.X(0);
    const out = (ns, cls) => stems(B, ns.map(n => [n, y(n)]), { dot: 4.5, cls });
    const terms = `0,15 × ${fmt(x[7])} + 0,70 × (${fmt(x[6])}) + 0,15 × (${fmt(x[5])})`;
    return [
      text(A.x0, 30, 'três pesos, uma saída de cada vez', { anchor: 'start', cls: 'k-name' }),
      axes(A, { xTicks: [] }), stems(A, x.map((v, n) => [n, v]), { cls: 'k-stem-soft', dot: 4 }), zeros(A, [-2, -1]),
      text(A.X(-1.5), A.Y(0) - 10, 'silêncio', { cls: 'k-tick' }),
      text(A.x0 - 4, A.Y(0) + 4, 'entra', { anchor: 'end', cls: 'k-label' }),
      axes(B, { xTicks: range(0, 7).map(n => [n, n ? String(n) : 'n = 0']) }),
      text(B.x0 - 4, B.Y(0) + 4, 'sai', { anchor: 'end', cls: 'k-label' }),
      step(1, 'saídas em n = 0, 1 e 2', out([0, 1, 2], 'k-stem')),
      step(2, 'saídas em n = 3 até 6', out([3, 4, 5, 6], 'k-stem')),
      step(3, `a saída em n = 7: ${terms} = ${fmt(y(7))}`,
        g({}, rect(A.X(5) - colW * 0.48, A.y0 - 30, colW * 2.96, A.h + 30, { cls: 'k-window', rx: 4 }),
          ['0,15', '0,70', '0,15'].map((t, i) => text(A.X(5 + i), A.y0 - 12, t, { cls: 'k-num', style: ph ? 'font-size:10px' : undefined })),
          stems(A, [5, 6, 7].map(n => [n, x[n]]), { cls: 'k-stem', dot: 4 }),
          line(A.X(7), A.y1 + 4, A.X(7), B.Y(0), { cls: 'k-guide' })),
        g({}, out([7], 'k-stem-accent'),
          ph ? g({}, text(180, B.y1 + 42, 'out[7] = 0,15 × 0,40', { cls: 'k-num' }), text(180, B.y1 + 62, `+ 0,70 × (${M}0,40) + 0,15 × (${M}1,00)`, { cls: 'k-num' }), text(180, B.y1 + 84, `= ${fmt(y(7))}`, { cls: 'k-num-accent' }))
            : g({}, text(A.x0 + A.w / 2 - 30, B.y1 + 44, `out[7] = ${terms} =`, { cls: 'k-num' }), text(A.x0 + A.w / 2 + 184, B.y1 + 44, fmt(y(7)), { anchor: 'start', cls: 'k-num-accent' })))),
    ];
  };

  const toneInOut = (L) => {
    const ph = L.phone, slug = L.slug;
    const P = plot({ x: ph ? 44 : 70, y: 70, w: ph ? 296 : 580, h: 170, xs: [-0.5, 7.5], ys: [-1.15, 1.15] });
    const xin = n => [1, 0, -1, 0][n % 4], yout = n => 0.7 * xin(n + 3);
    const ns = range(0, 7), dx = 0.14;
    const items = [['stem-soft', 'entrada, 2.000 Hz'], ['stem', 'saída da rota']];
    const bx = P.X(5) + (P.X(1) - P.X(0)) * 0.42;
    return [
      axes(P, { yTicks: [[1, '1'], [-1, `${M}1`]], xTicks: ns.map(n => [n, n ? String(n) : 'n = 0']) }),
      line(P.x0, P.Y(0.7), P.x1, P.Y(0.7), { cls: 'k-guide' }),
      step(1, 'a entrada: 1, 0, -1, 0', g({}, stems(P, ns.filter(n => xin(n)).map(n => [n - dx, xin(n)]), { cls: 'k-stem-soft', dot: 4.5 }), zeros(P, ns.filter(n => !xin(n)).map(n => n - dx)))),
      step(2, 'a saída: 0; 0,70; 0; -0,70',
        g({}, stems(P, ns.filter(n => yout(n)).map(n => [n + dx, yout(n)]), { dot: 5 }), zeros(P, ns.filter(n => !yout(n)).map(n => n + dx))),
        g({}, vec(slug, P.X(-dx) + 7, P.Y(1) - 2, P.X(1 + dx) - 7, P.Y(0.7) - 6, true),
          text(P.X(1 + dx) + 10, P.Y(1) - 14, 'uma amostra depois', { anchor: 'start', cls: 'k-note-accent' }),
          line(bx, P.Y(0), bx, P.Y(0.7), { cls: 'k-bracket' }),
          line(bx - 5, P.Y(0.7), bx + 5, P.Y(0.7), { cls: 'k-bracket' }), line(bx - 5, P.Y(0), bx + 5, P.Y(0), { cls: 'k-bracket' }),
          text(bx + 9, P.Y(0.35) + 4, '0,70', { anchor: 'start', cls: 'k-num-accent' }))),
      ph ? legend(slug, 30, 300, items, { dx: 170 }) : legend(slug, 190, 286, items, { dx: 220 }),
    ];
  };

  const wheelFig = (L) => {
    const ph = L.phone;
    const tones = [0, 1000, 2000, 3000, 4000];
    const R = ph ? 34 : 44, rowH = ph ? 12 : 13;
    const cell = (f, cx, top) => {
      const t = turnOf(f), cy = top + R + 50, sTop = cy + R + 36;
      const uniq = f === 0 ? 1 : Math.round(360 / gcd(Math.round(t), 360));
      const out = [
        text(cx, top + 8, `${hz(f)} Hz`, { cls: 'k-name' }),
        line(cx - R - 8, cy, cx + R + 8, cy, { cls: 'k-axis' }), circle(cx, cy, R, { cls: 'k-wheel', fill: 'none' }),
        range(0, Math.min(uniq, 8) - 1).map(n => {
          const [sx, sy] = pt(cx, cy, R, t * n), [lx, ly] = pt(cx, cy, R + 15, t * n);
          return g({}, circle(sx, sy, 2.6, { cls: 'k-stop' }), text(lx, ly + 4, String(n), { cls: 'k-tick', style: 'font-size:10px' }));
        }),
        line(cx, sTop - 6, cx, sTop + rowH * 7.5, { cls: 'k-axis' }),
        line(cx - R, sTop - 6, cx - R, sTop + rowH * 7.5, { cls: 'k-guide' }), line(cx + R, sTop - 6, cx + R, sTop + rowH * 7.5, { cls: 'k-guide' }),
        text(cx - R, sTop + rowH * 7.5 + 14, `${M}1`, { cls: 'k-tick', style: 'font-size:10px' }), text(cx + R, sTop + rowH * 7.5 + 14, '+1', { cls: 'k-tick', style: 'font-size:10px' }),
        text(cx - R - 6, sTop + 4, '0', { anchor: 'end', cls: 'k-tick', style: 'font-size:9px' }), text(cx - R - 6, sTop + 7 * rowH + 4, '7', { anchor: 'end', cls: 'k-tick', style: 'font-size:9px' }),
        text(cx, top + 26, ph ? `${t}°/amostra` : `${t}° por amostra`, { cls: 'k-tick' }),
      ];
      const dot = g({}, line(cx, cy, cx + R, cy, { cls: 'k-spoke-line' }), circle(cx + R, cy, 5, { cls: 'k-dot' }));
      const strip = range(0, 7).map(n => {
        const v = cosd(t * n), yy = sTop + n * rowH, xx = cx + R * v;
        return g({}, line(cx, yy, xx, yy, { cls: 'k-hstem' }), circle(xx, yy, 2.8, { cls: 'k-stem-dot' }));
      });
      return { still: out, dot, strip };
    };
    const cells = tones.map((f, i) => {
      if (!ph) return cell(f, 72 + i * 144, 26);
      const row = i < 3 ? 0 : 1, col = row ? i - 3 : i;
      return cell(f, row ? 120 + col * 120 : 60 + col * 120, 24 + row * 330);
    });
    return [
      cells.map(c => c.still),
      cells.map(c => c.dot),
      cells.map(c => c.strip),
      ph ? text(180, L.H - 10, 'tiras: o tempo desce, n = 0 a 7', { cls: 'k-tick' })
        : text(360, L.H - 10, 'sob cada roda o tempo desce: a posição esquerda-direita em n = 0 a 7 dá as amostras', { cls: 'k-tick' }),
    ];
  };
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);

  const phaseFig = (L) => {
    const ph = L.phone;
    const R = ph ? 92 : 108, r = R * 0.7;
    const frameAt = (n, cx, cy) => g({},
      text(cx, cy - R - 30, `n = ${n}`, { cls: 'k-name' }),
      line(cx - R - 14, cy, cx + R + 14, cy, { cls: 'k-axis' }), line(cx, cy - R - 14, cx, cy + R + 14, { cls: 'k-axis' }),
      circle(cx, cy, R, { cls: 'k-wheel-soft', fill: 'none' }), circle(cx, cy, r, { cls: 'k-wheel', fill: 'none' }));
    const panel = (n, cx, cy) => {
      const inAt = 90 * n, outAt = inAt - 90;
      return g({},
        wedge(cx, cy, r - 6, outAt, inAt),
        line(cx, cy, ...pt(cx, cy, R, inAt), { cls: 'k-spoke-line' }), circle(...pt(cx, cy, R, inAt), 6.5, { cls: 'k-dot-in' }),
        line(cx, cy, ...pt(cx, cy, r, outAt), { cls: 'k-spoke-ink' }), circle(...pt(cx, cy, r, outAt), 6, { cls: 'k-dot-out' }),
        text(...pt(cx, cy, R + 24, inAt + 14).map((v, i) => v + (i ? 4 : 0)), 'entra', { cls: 'k-label' }),
        text(...pt(cx, cy, r - 24, outAt - 16).map((v, i) => v + (i ? 4 : 0)), 'sai', { cls: 'k-label' }),
        text(...pt(cx, cy, r * 0.42, inAt - 45).map((v, i) => v + (i ? 4 : 0)), '90°', { cls: 'k-num-accent' }));
    };
    const at = ph ? [[180, 150], [180, 420]] : [[180, 170], [540, 170]];
    const ky = ph ? 560 : 330;
    return [
      frameAt(0, ...at[0]), frameAt(1, ...at[1]),
      step(1, 'n = 0: o ponto da entrada está à direita, o da saída está embaixo', panel(0, ...at[0])),
      step(2, 'n = 1: os dois giraram 90 graus, e a distância continua de 90 graus', panel(1, ...at[1])),
      text(L.W / 2, ky, ph ? 'roda tracejada: entrada, tamanho 1' : 'roda tracejada: a entrada, tamanho 1. Roda cheia: a saída, tamanho 0,70.', { cls: 'k-note' }),
      ph ? text(180, ky + 22, 'roda cheia: saída, tamanho 0,70', { cls: 'k-note' }) : '',
      text(L.W / 2, ky + (ph ? 46 : 24), 'sombreado: a fase', { cls: 'k-note' }),
    ];
  };

  const arrowsTurning = (L) => {
    const ph = L.phone, slug = L.slug;
    const cx = ph ? 180 : 170, cy = ph ? 160 : 200, R = ph ? 92 : 108;
    const ox = ph ? 214 : 576, oy = ph ? 420 : 160, s = ph ? 110 : 132, w = 45;
    const hx = ph ? 62 : 420, hy = oy, heart = [0, 1, 2].map(i => pt(hx, hy, s * H[i], -i * w));
    const frame = rot => {
      const dots = [0, -w, -2 * w].map(a => pt(cx, cy, R, a + rot));
      const pts = chainPts(ox, oy, s, w).map(([x, y]) => { const dx = x - ox, dy = y - oy, c = cosd(rot), sn = sind(rot); return [ox + dx * c + dy * sn, oy - dx * sn + dy * c]; });
      return { dots, pts };
    };
    const now = frame(0), next = frame(w), P = now.pts;
    const mid = (a, b, off) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [mx + (b[1] - a[1]) / d * off, my - (b[0] - a[0]) / d * off + 4]; };
    return [
      text(ph ? 20 : 40, 24, 'três cópias do ponto de 1.000 Hz', { anchor: 'start', cls: 'k-name' }),
      text(ph ? 20 : 400, ph ? 304 : 24, 'as mesmas três, como setas', { anchor: 'start', cls: 'k-name' }),
      line(cx - R - 12, cy, cx + R + 12, cy, { cls: 'k-axis' }), circle(cx, cy, R, { cls: 'k-wheel', fill: 'none' }),
      step(1, 'o ponto fresquinho e os de 1 e 2 amostras atrás, a 45 graus um do outro', g({},
        line(cx, cy, ...now.dots[0], { cls: 'k-spoke-line' }), line(cx, cy, ...now.dots[1], { cls: 'k-spoke-line' }), line(cx, cy, ...now.dots[2], { cls: 'k-spoke-line' }),
        path(arcD(cx, cy, 34, -w, 0), { cls: 'k-arc-soft' }),
        circle(...now.dots[0], 6.5, { cls: 'k-dot-out' }), circle(...now.dots[1], 6, { cls: 'k-dot-old1' }), circle(...now.dots[2], 6, { cls: 'k-dot-old2' }),
        text(...pt(cx, cy, R + 34, 8), 'novo', { cls: 'k-label' }), text(...pt(cx, cy, R + 32, -w), '1 atrás', { cls: 'k-label' }), text(...pt(cx, cy, R + 24, -2 * w), '2 atrás', { cls: 'k-label' }),
        text(...pt(cx, cy, 52, -w / 2), '45°', { cls: 'k-tick' })),
        g({}, heart.map(([x, y]) => vec(slug, hx, hy, x, y)),
          text(heart[0][0] + 4, hy - 8, '0,15', { cls: 'k-num', anchor: 'start' }), text(heart[1][0] + 4, heart[1][1] + 14, '0,70', { cls: 'k-num', anchor: 'start' }),
          text(hx - 6, heart[2][1] + 4, '0,15', { cls: 'k-num', anchor: 'end' }),
          text(hx, hy - 34, 'encolhidas', { cls: 'k-tick' }))),
      step(2, 'as mesmas setas, uma na ponta da outra, e a soma', g({},
        [0, 1, 2].map(i => vec(slug, ...P[i], ...P[i + 1])), vec(slug, ...P[0], ...P[3], true),
        text(...mid(P[0], P[1], 16), '0,15', { cls: 'k-num' }), text(...mid(P[1], P[2], 24), '0,70', { cls: 'k-num' }), text(...mid(P[2], P[3], 24), '0,15', { cls: 'k-num' }),
        text(...mid(P[0], P[3], -40), 'soma 0,912', { cls: 'k-num-accent' }),
        text(ox + s * 0.32, oy - 34, 'uma na ponta da outra', { cls: 'k-tick' }))),
      step(3, 'uma amostra depois: tudo girou 45 graus',
        g({ cls: 'k-faint' }, next.dots.map(d => circle(...d, 10, { cls: 'k-halo' })), vec(slug, ...next.pts[0], ...next.pts[3], true)),
        g({}, path(arcD(ox, oy, s * 0.912 + 20, -24, -5), { cls: 'k-arc-accent' }), path(arcD(cx, cy, R + 14, 14, 40), { cls: 'k-arc-accent' }),
          text(ph ? 180 : 360, L.H - 30, ph ? 'apagado: uma amostra depois' : 'Apagado: uma amostra depois. As cópias e a soma giraram os mesmos 45°.', { cls: 'k-note' }),
          text(ph ? 180 : 360, L.H - 8, 'mesma velocidade, mesmo tom', { cls: 'k-note' }))),
    ];
  };

  const response = (L) => {
    const ph = L.phone;
    const P = plot({ x: ph ? 50 : 70, y: ph ? 96 : 92, w: ph ? 276 : 600, h: ph ? 190 : 200, xs: [0, 4000], ys: [0, 1.1] });
    const Q = plot({ x: P.x0, y: P.y1 + (ph ? 84 : 76), w: P.w, h: ph ? 70 : 64, xs: [0, 4000], ys: [0, 180] });
    const xt = ph ? [[0, '0'], [2000, '2.000 Hz'], [4000, '4.000']] : [[0, '0'], [1000, '1.000'], [2000, '2.000'], [3000, '3.000'], [4000, '4.000 Hz']];
    const yb = P.y0 - 30;
    const mark = (f, label, anchor = 'start', dy = -12, cls = 'k-num') => g({}, circle(P.X(f), P.Y(gain(f)), 4, { cls: cls === 'k-num-accent' ? 'k-stem-accent-dot' : 'k-stem-dot' }), text(P.X(f) + (anchor === 'start' ? 8 : anchor === 'end' ? -8 : 0), P.Y(gain(f)) + dy, label, { anchor, cls }));
    return [
      rect(P.X(300), P.Y(1), P.X(1000) - P.X(300), P.Y(0) - P.Y(1), { cls: 'k-region' }),
      rect(P.X(2000), P.Y(1), P.X(3400) - P.X(2000), P.Y(0) - P.Y(1), { cls: 'k-accent-band' }),
      text(P.X(650), P.y1 - 12, ph ? 'vogais' : 'corpo da vogal', { cls: 'k-label' }),
      text(P.X(2700), P.y1 - 12, ph ? 'consoantes' : 'contorno das consoantes', { cls: 'k-label', style: 'fill:var(--accent-ink)' }),
      line(P.X(300), yb, P.X(3400), yb, { cls: 'k-line' }), line(P.X(300), yb - 5, P.X(300), yb + 5, { cls: 'k-line' }), line(P.X(3400), yb - 5, P.X(3400), yb + 5, { cls: 'k-line' }),
      text(P.X(1850), yb - 8, ph ? 'faixa da voz, 300 a 3.400 Hz' : 'a faixa da voz no telefone: 300 a 3.400 Hz', { cls: 'k-tick' }),
      axes(P, { xTicks: xt, yTicks: [[1, '100%'], [0.5, '50%'], [0, '0%']], zero: false }),
      text(P.x0, P.y0 - 54, ph ? 'ganho: o que a rota deixa passar' : 'ganho: quanto de cada tom a rota deixa passar', { anchor: 'start', cls: 'k-name' }),
      k.gainCurve(P, gain),
      mark(2000, '70%', 'start', -10), mark(3000, 'sobras do “s”: 49%', ph ? 'end' : 'start', ph ? 20 : -12, 'k-num-accent'), mark(4000, '40%', 'end', 22),
      axes(Q, { xTicks: xt, yTicks: [[180, '180°'], [90, '90°'], [0, '0°']], zero: false }),
      text(Q.x0, Q.y0 - 12, 'fase: o atraso, 45° a cada 1.000 Hz', { anchor: 'start', cls: 'k-name' }),
      k.curve(Q, f => turnOf(f), { cls: 'k-curve' }),
    ];
  };

  const sameDelay = (L) => {
    const ph = L.phone;
    const R = ph ? 92 : 104;
    const panel = (f, cx, cy) => {
      const t = turnOf(f);
      return g({},
        text(cx, cy - R - 26, `${hz(f)} Hz: uma amostra é ${t}°`, { cls: 'k-name' }),
        line(cx - R - 12, cy, cx + R + 12, cy, { cls: 'k-axis' }), circle(cx, cy, R, { cls: 'k-wheel', fill: 'none' }),
        wedge(cx, cy, R - 14, 0, t),
        line(cx, cy, ...pt(cx, cy, R, t), { cls: 'k-spoke-ink' }), circle(...pt(cx, cy, R, t), 6.5, { cls: 'k-dot-out' }),
        line(cx, cy, ...pt(cx, cy, R, 0), { cls: 'k-spoke-line' }), circle(...pt(cx, cy, R, 0), 6, { cls: 'k-dot-old1' }),
        text(...pt(cx, cy, R * 0.45, t / 2), `${t}°`, { cls: 'k-num-accent' }));
    };
    const key = ph ? 560 : 300;
    return [
      ph ? [panel(1000, 180, 150), panel(2000, 180, 420)] : [panel(1000, 190, 160), panel(2000, 530, 160)],
      g({}, circle(ph ? 40 : 160, key - 4, 6, { cls: 'k-dot-out' }), text(ph ? 54 : 174, key, 'o ponto novo', { anchor: 'start', cls: 'k-label' }),
        circle(ph ? 190 : 330, key - 4, 6, { cls: 'k-dot-old1' }), text(ph ? 204 : 344, key, 'uma amostra atrás', { anchor: 'start', cls: 'k-label' })),
      text(ph ? 180 : 360, key + 30, ph ? 'o mesmo atraso no tempo,' : 'o mesmo atraso de uma amostra: mais graus para o ponto mais rápido', { cls: 'k-note' }),
      ph ? text(180, key + 52, 'mais graus para o ponto mais rápido', { cls: 'k-note' }) : '',
    ];
  };

  const ex2 = {
    out: [0.279, 0.345, 0.359, -0.244, -0.014, -0.345, -0.624, -0.245],
    out2: [0.558, 0.691, 0.719, -0.488, -0.029, -0.691, -1.248, -0.489],
    p500: n => 0.5 * gain(500) * cosd(22.5 * (n - 1)), p3k: n => 0.5 * gain(3000) * cosd(135 * (n - 1)),
    xin: [1.0, 0.11, 0.35, 0.54, -0.5, 0.16, -0.35, -0.82, 0.0, -0.82],
  };
  const keyRow = (x, y, kind, label) => {
    const mk = {
      p500: g({}, line(x, y, x + 26, y, { cls: 'k-part-a' }), circle(x + 13, y, 3.5, { cls: 'k-stem-soft-dot' })),
      p3k: g({}, line(x, y, x + 26, y, { cls: 'k-part-b' }), rect(x + 10, y - 3.5, 7, 7, { cls: 'k-stem-soft-dot' })),
      sum: g({}, line(x, y, x + 26, y, { cls: 'k-curve' }), circle(x + 13, y, 4.5, { cls: 'k-stem-dot' })),
      ring: circle(x + 13, y, 8, { cls: 'k-ring-missing k-ring-solid' }),
    }[kind];
    return g({}, mk, text(x + 36, y + 4, label, { anchor: 'start', cls: 'k-label' }));
  };

  const partsSum = (L) => {
    const ph = L.phone;
    const P = plot({ x: ph ? 44 : 70, y: 70, w: ph ? 300 : 600, h: ph ? 200 : 210, xs: [1.5, 9.5], ys: [-0.72, 0.55] });
    const ns = range(2, 9);
    const poly = (fn, cls) => path(ns.map((n, i) => `${i ? 'L' : 'M'}${r2(P.X(n))} ${r2(P.Y(fn(n)))}`).join(''), { cls });
    const sum = n => ex2.p500(n) + ex2.p3k(n);
    const keys = [['p500', '500 Hz, × 0,977, 1 atrás'], ['p3k', '3.000 Hz, × 0,488, 1 atrás'], ['sum', 'as duas partes somadas'], ['ring', 'a saída da regra do estalo']];
    return [
      axes(P, { yTicks: [[0.5, '0,5'], [0, '0'], [-0.5, `${M}0,5`]], xTicks: ns.map(n => [n, n === 2 ? 'n = 2' : String(n)]), zero: true }),
      text(P.x1, P.y1 + 36, ph ? 'começa em n = 2: pede as duas antes' : 'começa em n = 2: cada saída precisa das duas amostras anteriores', { anchor: 'end', cls: 'k-tick' }),
      ns.map((n, i) => circle(P.X(n), P.Y(ex2.out[i]), 8, { cls: 'k-ring-missing k-ring-solid' })),
      g({ cls: 'k-parts' }, poly(ex2.p500, 'k-part-a'), ns.map(n => circle(P.X(n), P.Y(ex2.p500(n)), 3.5, { cls: 'k-stem-soft-dot' })),
        poly(ex2.p3k, 'k-part-b'), ns.map(n => rect(P.X(n) - 3.5, P.Y(ex2.p3k(n)) - 3.5, 7, 7, { cls: 'k-stem-soft-dot' }))),
      ns.map(n => circle(P.X(n), P.Y(sum(n)), 4.5, { cls: 'k-stem-dot' })), poly(sum, 'k-curve'),
      text(P.X(2) - 10, P.y0 - 26, 'n = 2: 0,451 − 0,172 = 0,279', { anchor: 'start', cls: 'k-num' }),
      line(P.X(2), P.y0 - 20, P.X(2), P.Y(sum(2)) - 10, { cls: 'k-guide' }),
      ph ? keys.map(([kk, l], i) => keyRow(24, 336 + i * 24, kk, l)) : keys.map(([kk, l], i) => keyRow(70 + (i % 2) * 320, 340 + Math.floor(i / 2) * 26, kk, l)),
    ];
  };

  const twoTones = (L) => {
    const ph = L.phone;
    const rows = [
      [ph ? '500 Hz: a rota deixa passar 0,977' : 'parte de 500 Hz: a rota deixa passar 0,977', n => 0.5 * cosd(22.5 * n), n => 0.5 * gain(500) * cosd(22.5 * n), 0.6, [[0.5, '0,5'], [-0.5, `${M}0,5`]]],
      [ph ? '3.000 Hz: a rota deixa passar 0,488' : 'parte de 3.000 Hz: a rota deixa passar 0,488', n => 0.5 * cosd(135 * n), n => 0.5 * gain(3000) * cosd(135 * n), 0.6, [[0.5, '0,5'], [-0.5, `${M}0,5`]]],
      ['a soma: a voz de dois tons', n => ex2.xin[n], n => ex2.out[n - 1], 1.05, [[1, '1'], [0.5, '0,5'], [-0.5, `${M}0,5`], [-1, `${M}1`]]],
    ];
    const x0 = ph ? 50 : 80, w = ph ? 290 : 590, ns = range(1, 8);
    const tops = ph ? [56, 196, 336] : [52, 172, 292];
    const hs = [70, 70, 150];
    const out = [];
    rows.forEach(([title, fin, fout, ymax, yt], r) => {
      const P = plot({ x: x0, y: tops[r], w, h: hs[r], xs: [0.5, 8.5], ys: [-ymax, ymax] });
      const last = r === 2, focus = n => last || n === 4 || n === 6;
      const draw = (sel, o) => g(o, stems(P, ns.filter(sel).map(n => [n - 0.14, fin(n)]).filter(([, v]) => Math.abs(v) > 0.004), { cls: 'k-stem-soft', dot: 3.5 }),
        stems(P, ns.filter(sel).map(n => [n + 0.14, fout(n)]).filter(([, v]) => Math.abs(v) > 0.004), { dot: 4 }),
        zeros(P, ns.filter(sel).filter(n => Math.abs(fin(n)) <= 0.004).map(n => n - 0.14)), zeros(P, ns.filter(sel).filter(n => Math.abs(fout(n)) <= 0.004).map(n => n + 0.14)));
      out.push(text(x0, tops[r] - 12, title, { anchor: 'start', cls: last ? 'k-name' : 'k-label' }),
        rect(P.X(3.62), P.y0, P.X(4.38) - P.X(3.62), P.h, { cls: 'k-accent-band' }), rect(P.X(5.62), P.y0, P.X(6.38) - P.X(5.62), P.h, { cls: 'k-region' }),
        axes(P, { yTicks: [...yt, [0, '0']], xTicks: last ? ns.map(n => [n, n === 1 ? 'n = 1' : String(n)]) : [] }),
        draw(n => !focus(n), { cls: 'k-dim' }), draw(focus, {}));
      if (r === 0) out.push(text(P.X(4), P.y0 + 12, ph ? '0' : 'aqui é 0', { cls: 'k-tick' }));
      if (r === 1) out.push(text(P.X(6), P.y0 + 12, ph ? '0' : 'aqui é 0', { cls: 'k-tick' }));
      if (last) out.push(
        text(x0, P.y1 + 44, ph ? `n = 4, consoante: de ${M}0,50 para ${M}0,244` : `n = 4, consoante pura (sem 500 Hz): entra ${M}0,50, sai ${M}0,244: metade`, { anchor: 'start', cls: 'k-num-accent' }),
        text(x0, P.y1 + 64, ph ? `n = 6, vogal: de ${M}0,35 para ${M}0,345` : `n = 6, vogal pura (sem 3.000 Hz): entra ${M}0,35, sai ${M}0,345: intacta`, { anchor: 'start', cls: 'k-num' }));
    });
    const items = [['stem-soft', 'entrada em n'], ['stem', ph ? 'saída, 1 amostra antes' : 'saída, voltando uma amostra para desfazer o atraso']];
    return [out, ph ? legend(L.slug, 30, L.H - 14, items, { dx: 140 }) : legend(L.slug, 130, L.H - 14, items, { dx: 170 })];
  };

  const barPair = (P, x, v, cls, digits = 2, wB = 40) => g({},
    rect(P.X(x) - wB / 2, P.Y(v), wB, P.Y(0) - P.Y(v), { cls }), text(P.X(x), P.Y(v) - 8, fmt(v, digits), { cls: 'k-num' }));

  const volume = (L) => {
    const ph = L.phone;
    const A = plot({ x: 70, y: 70, w: ph ? 230 : 220, h: 180, xs: [0, 3], ys: [0, 2.2] });
    const B = plot({ x: ph ? 50 : 400, y: ph ? 384 : 70, w: 290, h: 180, xs: [1.5, 9.5], ys: [-1.4, 1.1] });
    const vals = ex2.out2, ns = range(2, 9), over = v => Math.abs(v) > 1;
    const pairs = ns.map((n, i) => [n, vals[i]]);
    return [
      text(A.x0, 34, 'a receita em × 2', { anchor: 'start', cls: 'k-name' }),
      axes(A, { xTicks: [[1, '500 Hz'], [2, '3.000 Hz']], yTicks: [[2, '2'], [1, '1'], [0, '0']], zero: false }),
      barPair(A, 1, 1.954, 'k-bar'), barPair(A, 2, 0.976, 'k-bar'),
      text(A.X(1.5), A.y1 + 46, 'proporção 0,98 ÷ 1,95 = 0,50', { cls: 'k-num' }),
      text(B.x0, ph ? B.y0 - 30 : 34, ph ? 'a voz de dois tons, × 2' : 'a voz de dois tons depois da rota, × 2', { anchor: 'start', cls: 'k-name' }),
      rect(B.x0, B.Y(1), B.w, B.Y(-1) - B.Y(1), { cls: 'k-fill' }),
      axes(B, { xTicks: ns.map(n => [n, n === 2 ? 'n = 2' : String(n)]), yTicks: [[1, '1'], [0, '0'], [-1, `${M}1`]] }),
      stems(B, pairs.filter(([, v]) => !over(v)), { dot: 4 }),
      stems(B, pairs.filter(([, v]) => over(v)), { cls: 'k-stem-soft', dot: 4 }),
      stems(B, pairs.filter(([, v]) => over(v)).map(([n, v]) => [n, Math.sign(v)]), { cls: 'k-stem-accent', dot: 0 }),
      pairs.filter(([, v]) => over(v)).map(([n, v]) => g({}, line(B.X(n) - 7, B.Y(Math.sign(v)), B.X(n) + 7, B.Y(Math.sign(v)), { cls: 'k-cut' }),
        text(B.X(n) - 12, B.Y(v) + 4, `pede ${fmt(v)}, corta em ${M}1`, { anchor: 'end', cls: 'k-num-accent' }))),
      text(B.x1, B.Y(1) - 6, 'o intervalo da linha, de −1 a 1', { anchor: 'end', cls: 'k-tick' }),
      text(B.x1, B.y1 + 40, 'fora do intervalo: corte, o zumbido da lição 1', { anchor: 'end', cls: 'k-note-accent' }),
    ];
  };

  const point = (L) => {
    const ph = L.phone, slug = L.slug, s = 200;
    const panel = (f, ox, oy) => {
      const pts = chainPts(ox, oy, s, turnOf(f)), [ex, ey] = pts[3];
      const A = H.reduce((a, hk, kk) => a + hk * cosd(turnOf(f) * kk), 0), B = H.reduce((a, hk, kk) => a + hk * sind(turnOf(f) * kk), 0);
      const G = Math.hypot(A, B), phi = turnOf(f), one = f === 1000;
            return g({},
        text(one ? ox - 30 : ox - 110, oy - 44, `${hz(f)} Hz`, { anchor: 'start', cls: 'k-name' }),
        line(ox - (one ? 30 : 110), oy, ox + (one ? 170 : 70), oy, { cls: 'k-axis' }),
        line(ox, oy - 24, ox, oy + (one ? 160 : 130), { cls: 'k-axis' }),
        path(arcD(ox, oy, 22, 0, -phi), { cls: 'k-arc-accent' }),
        text(ox + 6, oy - 10, `φ ${phi}° horário`, { cls: 'k-num-accent', anchor: 'start' }),
        pts.slice(0, 3).map(([x1, y1], i) => vec(slug, x1, y1, pts[i + 1][0], pts[i + 1][1])),
        vec(slug, ox, oy, ex, ey, true),
        one ? text(ex + 12, ey + 4, `(${fmt(A, 3)}; ${fmt(-B, 3)})`, { anchor: 'start', cls: 'k-num' })
          : text(ex - 12, ey + 4, `(${fmt(A, 3)}; ${fmt(-B, 3)})`, { anchor: 'end', cls: 'k-num' }),
        text(ex + (one ? 12 : -12), ey + 24, `soma: G ${fmt(G, 3)}`, { anchor: one ? 'start' : 'end', cls: 'k-num-accent' }));
    };
    if (ph) return [panel(1000, 70, 70), panel(3000, 220, 330),
      text(20, 500, 'cópias mais velhas: sentido horário.', { anchor: 'start', cls: 'k-tick' }),
      text(20, 530, '3.000 Hz: B ÷ A = −1, calculadora: −45°.', { anchor: 'start', cls: 'k-tick' }),
      text(20, 548, 'O ponto está embaixo à esquerda: 135°.', { anchor: 'start', cls: 'k-tick' })];
    return [panel(1000, 90, 80), panel(3000, 560, 80),
      text(60, 300, 'cópias mais velhas: sentido horário', { anchor: 'start', cls: 'k-tick' }),
      text(360, 296, '3.000 Hz: B ÷ A = −1, e a calculadora diz −45°.', { anchor: 'start', cls: 'k-tick' }),
      text(360, 314, 'O ponto está embaixo à esquerda: 135° horário.', { anchor: 'start', cls: 'k-tick' })];
  };

  const arrowsStrip = (L) => {
    const ph = L.phone, slug = L.slug, s = ph ? 104 : 92;
    const tones = [0, 1000, 2000, 3000, 4000];
    const slots = ph ? tones.map((f, i) => [140, 74 + i * 104]) : tones.map((f, i) => [62 + i * 142, 104]);
    const still = tones.map((f, i) => {
      const [ox, oy] = slots[i], w = turnOf(f), tilt = f === 0 ? [7, -7, 7] : f === 4000 ? [0, 12, 24] : [0, 0, 0];
      let px = ox, py = oy; const pts = [[px, py]];
      H.forEach((hk, kk) => { px += s * hk * cosd(-w * kk + tilt[kk]); py -= s * hk * sind(-w * kk + tilt[kk]); pts.push([px, py]); });
      const [ex, ey] = pts[3], sumOff = f === 0 ? -12 : 0;
      const segs = [0, 1, 2].map(j => vec(slug, pts[j][0], pts[j][1], pts[j + 1][0], pts[j + 1][1]));
      const xsAll = pts.map(p => p[0]), a0 = Math.min(...xsAll) - 10, a1 = Math.max(...xsAll) + 10;
      const lx = ph ? 260 : ox + 24, ly = ph ? oy - 14 : 200;
      return g({},
        line(a0, oy, a1, oy, { cls: 'k-axis' }), circle(ox, oy, 2.5, { cls: 'k-stop' }),
        segs, vec(slug, ox, oy + sumOff, ex, ey + sumOff, true),
        f === 0 ? [0, 1, 2].map(j => text((pts[j][0] + pts[j + 1][0]) / 2, oy + 16, ['0,15', '0,70', '0,15'][j], { cls: 'k-tick', style: 'font-size:10px' })) : '',
        text(lx, ly, `${hz(f)} Hz`, { cls: 'k-name', anchor: ph ? 'start' : 'middle' }),
        text(lx, ly + 20, `G ${fmt(gain(f), 3)}`, { cls: 'k-num-accent', anchor: ph ? 'start' : 'middle' }),
        text(lx, ly + 38, `φ ${turnOf(f)}°`, { cls: 'k-num', anchor: ph ? 'start' : 'middle' }));
    });
    const keyY = ph ? L.H - 40 : L.H - 34;
    return [
      ph ? '' : text(360, 30, 'as setas do estalo conforme o tom sobe, cópias velhas no sentido horário', { cls: 'k-name' }),
      still,
      g({}, vec(slug, ph ? 24 : 120, keyY, ph ? 52 : 148, keyY, true), text(ph ? 60 : 156, keyY + 4, ph ? 'a soma; φ: ângulo horário' : 'a soma: o comprimento é G, o ângulo no sentido horário é φ', { anchor: 'start', cls: 'k-label' })),
      ph ? text(180, L.H - 12, '0 e 4.000 Hz: inclinadas para aparecer', { cls: 'k-tick' })
        : text(360, L.H - 10, 'em 0 e 4.000 Hz as setas se sobrepõem; o desenho as inclina um pouco para mostrar', { cls: 'k-tick' }),
    ];
  };

  const toneBars = (L) => {
    const ph = L.phone;
    const fs = range(250, 3500, 250), sizes = [0.55, 0.9, 1.0, 0.8, 0.62, 0.5, 0.42, 0.38, 0.36, 0.4, 0.46, 0.5, 0.42, 0.3];
    const panel = (x0, y0, title, after) => {
      const P = plot({ x: x0, y: y0, w: ph ? 270 : 280, h: 150, xs: [0, 4000], ys: [0, 1.1] });
      const out = [
        text(P.x0, y0 - 14, title, { anchor: 'start', cls: 'k-name' }),
        axes(P, { xTicks: [[0, '0'], [2000, '2.000'], [4000, '4.000 Hz']], zero: false }),
        fs.map((f, i) => {
          const v = after ? sizes[i] * gain(f) : sizes[i];
          return g({}, rect(P.X(f) - 5, P.Y(v), 10, P.Y(0) - P.Y(v), { cls: 'k-bar' }));
        })];
      if (after) {
        const Q = plot({ x: P.x0, y: P.y1 + 50, w: P.w, h: 40, xs: [0, 4000], ys: [0, 1] });
        out.push(axes(Q, { yTicks: [[1, '100%'], [0, '0']], xTicks: [], zero: false }), k.curve(Q, gain, { cls: 'k-curve' }),
          text(Q.x0, Q.y0 - 8, 'cada barra encolhe pelo ganho da rota', { anchor: 'start', cls: 'k-tick' }));
      }
      return g({}, out);
    };
    return [
      panel(ph ? 50 : 60, 50, 'uma voz, uma barra por tom', false),
      panel(ph ? 50 : 400, ph ? 290 : 50, 'depois da rota', true),
      text(ph ? 180 : 360, L.H - 12, ph ? 'nenhuma barra nova, só menores' : 'nenhuma barra nova, nenhuma mudou de lugar: só o tamanho mudou', { cls: 'k-note' }),
    ];
  };

  const cascade = (L) => {
    const ph = L.phone;
    const hh = ph ? 64 : 76, ys = [0, 3];
    const mk = (x, y, w) => plot({ x, y, w, h: hh, xs: [0, 4000], ys });
    const yt = ph ? [[3, '300%'], [1, '100%'], [0, '0']] : [[3, '300%'], [2, '200%'], [1, '100%'], [0, '0']];
    const xt = [[0, '0'], [4000, ph ? '4.000' : '4.000 Hz']];
    const panel = (P, name, fn, cls) => g({}, axes(P, { xTicks: xt, yTicks: yt, zero: false }), line(P.x0, P.Y(1), P.x1, P.Y(1), { cls: 'k-grid' }),
      text(P.x0, P.y0 - 10, name, { anchor: 'start', cls: 'k-tick' }), k.curve(P, fn, { cls }));
    const W2 = ph ? 116 : 260, xl = ph ? 52 : 70, xr = ph ? 222 : 400, row = hh + (ph ? 70 : 64);
    const R0 = mk(ph ? 52 : 235, 50, ph ? 286 : 260), B1 = mk(xl, 50 + row, W2), V1 = mk(xr, 50 + row, W2), B2 = mk(xl, 50 + 2 * row, W2), V2 = mk(xr, 50 + 2 * row, W2);
    return [
      text(ph ? 20 : 40, 22, ph ? 'a rota e um de dois consertos' : 'a rota, seguida de um de dois consertos', { anchor: 'start', cls: 'k-name' }),
      panel(R0, 'a rota: caindo', gain, 'k-curve'),
      panel(B1, ph ? '× reforço, 1 ÷ ganho' : '× o reforço: 1 ÷ o ganho da rota', f => 1 / gain(f), 'k-curve-input'),
      panel(V1, ph ? '× volume, 2' : '× o botão de volume: 2 em todo tom', () => 2, 'k-curve-input'),
      panel(B2, '', () => 1, 'k-curve'), k.check(B2.x0 + 10, B2.y0 - 12),
      text(B2.x0 + 24, B2.y0 - 8, ph ? '= reto, 100%' : '= reto em 100%: a parede sumiu', { anchor: 'start', cls: 'k-num' }),
      panel(V2, '', f => 2 * gain(f), 'k-curve'), k.cross(V2.x0 + 10, V2.y0 - 12),
      [500, 3000].map(f => g({}, circle(V2.X(f), V2.Y(2 * gain(f)), 3.5, { cls: 'k-stem-dot' }), text(V2.X(f) + 4, V2.Y(2 * gain(f)) + 16, `${Math.round(200 * gain(f))}%`, { anchor: 'start', cls: 'k-tick' }))),
      text(V2.x0 + 24, V2.y0 - 8, ph ? '= ainda cai' : '= 195% em 500 Hz, 98% em 3.000 Hz', { anchor: 'start', cls: 'k-num' }),
      text(ph ? 180 : 360, L.H - 10, ph ? 'só o reforço endireita' : 'ganhos se multiplicam: só o reforço endireita a curva', { cls: 'k-note' }),
    ];
  };

  const css = `
.k-fig .k-wedge { fill: var(--accent-soft); stroke: var(--accent); stroke-width: 1; }
.k-fig .k-dot-in { fill: var(--paper); stroke: var(--ink-soft); stroke-width: 2.5; }
.k-fig .k-dim { opacity: 0.3; }
.k-fig .k-halo { fill: none; stroke: var(--ink-soft); stroke-width: 1.5; }
.k-fig .k-dot-out { fill: var(--ink); }
.k-fig .k-dot-old1 { fill: var(--paper); stroke: var(--ink); stroke-width: 2; }
.k-fig .k-dot-old2 { fill: var(--paper); stroke: var(--ink-soft); stroke-width: 1.5; }
.k-fig .k-spoke-ink { stroke: var(--ink); stroke-width: 1.5; }
.k-fig .k-wheel-soft { stroke: var(--ink-soft); stroke-width: 1.2; stroke-dasharray: 5 4; }
.k-fig .k-hstem { stroke: var(--ink); stroke-width: 1.6; }
.k-fig .k-window { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: 1.2; }
.k-fig .k-bracket { stroke: var(--accent); stroke-width: 2; }
.k-fig .k-vec-thin { stroke: var(--ink); stroke-width: 2; }
.k-fig .k-vec-sum { stroke: var(--accent); stroke-width: 3; }
.k-fig .k-tip { fill: var(--ink); }
.k-fig .k-tip-accent { fill: var(--accent); }
.k-fig .k-arc-accent { stroke: var(--accent); stroke-width: 1.5; fill: none; }
.k-fig .k-arc-soft { stroke: var(--ink-soft); stroke-width: 1.2; fill: none; }
.k-fig .k-accent-band { fill: var(--accent-soft); stroke: var(--accent); stroke-width: 1; }
.k-fig .k-region { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: 1; }
.k-fig .k-part-a { stroke: var(--ink-soft); stroke-width: 1.5; stroke-dasharray: 6 4; fill: none; }
.k-fig .k-part-b { stroke: var(--ink-soft); stroke-width: 1.5; stroke-dasharray: 1.5 3.5; stroke-linecap: round; fill: none; }
.k-fig .k-parts { opacity: 0.75; }
.k-fig .k-ring-solid { stroke-dasharray: none; stroke-width: 2; }
.k-fig .k-cut { stroke: var(--accent); stroke-width: 2.5; }
.k-fig .k-guide { stroke-dasharray: 1 3; stroke-linecap: round; }
.k-fig .k-band-a { fill: var(--paper-2); stroke: var(--rule); stroke-width: 1; }
.k-fig .k-band-b { fill: var(--paper); stroke: var(--rule); stroke-width: 1; }
.k-fig .k-band-off { fill: var(--rule); stroke: var(--ink-soft); stroke-width: 1; }
.k-fig .k-band-edge { stroke: var(--ink-soft); stroke-width: 1; }`;


  const fig = (name, size, title, desc, caption, body, notes = null) => ({ name, w: 720, h: size[0], phone: { w: 360, h: size[1] }, title, desc, caption, ...(notes && { steps: notes.length, notes }), css, eyebrow: 'Lição 3 · resposta em frequência', body: (kk, L) => body(L) });

  return [
    fig('click', [270, 510], 'Um estalo pela rota leste',
      'Uma amostra de valor 1 entra na rota leste; o que volta é 0,15 em n = 0, 0,70 em n = 1 e 0,15 em n = 2, e depois silêncio.',
      'A resposta ao impulso da rota.', click),
    fig('convolution', [380, 450], 'Cada saída é uma soma ponderada de três entradas',
      'Uma entrada de oito amostras e, embaixo, a saída. Cada saída é 0,15 da amostra de entrada acima dela, mais 0,70 da anterior, mais 0,15 da que veio antes dessa. Em n = 7 fica 0,15 × 0,40 + 0,70 × (−0,40) + 0,15 × (−1,00) = −0,37.',
      'Tracejado: a entrada. Cheio: a saída. Antes de n = 0 a linha está em silêncio.', convolution,
      ['As primeiras saídas. O silêncio antes da ligação conta como amostras de valor 0.', 'Continuando: cada saída olha para três entradas.', 'Em n = 7: 0,15 de 0,40, mais 0,70 de −0,40, mais 0,15 de −1,00.']),
    fig('tone-in-out', [320, 330], 'O tom de 2.000 Hz, na entrada e na saída',
      'A entrada de 2.000 Hz, 1, 0, −1, 0, e a saída da rota, 0; 0,70; 0; −0,70, no mesmo eixo: o mesmo desenho com 70% do tamanho, uma amostra depois.',
      'Tracejado: o que entra. Cheio: o que sai. Os pontinhos são amostras de valor 0.', toneInOut,
      ['Entra o tom: 1, 0, −1, 0.', 'Na saída, o mesmo desenho, com 0,70 do tamanho e uma amostra depois.']),
    fig('wheel', [380, 700], 'Cinco tons, cinco rodas',
      'Cinco rodas, para 0, 1.000, 2.000, 3.000 e 4.000 Hz; cada ponto gira 0, 45, 90, 135 ou 180 graus por amostra, e a posição esquerda-direita dele em cada amostra aparece numa tira embaixo: são as amostras do tom.',
      'Os números em cada roda dizem onde o ponto está naquela amostra. A tira embaixo é a posição esquerda-direita dele, com o tempo descendo.', wheelFig),
    fig('phase', [390, 630], 'O ponto da saída vem atrás do ponto da entrada',
      'O tom de 2.000 Hz em n = 0 e n = 1: o ponto da entrada, de tamanho 1, e o da saída, de tamanho 0,70, giram 90 graus, e a saída continua 90 graus atrás.',
      'A rota em 2.000 Hz: o mesmo ponto numa roda menor, uma amostra atrás.', phaseFig,
      ['Em n = 0 o ponto da entrada está à direita, e o da saída está 90° atrás.', 'Uma amostra depois, os dois giraram 90°. A distância entre eles não mudou, e essa distância é a fase.']),
    fig('same-delay', [370, 640], 'Uma amostra de atraso, em graus',
      'Duas rodas, de 1.000 Hz e 2.000 Hz, cada uma com o ponto novo e a cópia de uma amostra atrás; a parte sombreada tem 45 graus na primeira e 90 graus na segunda.',
      'Uma amostra de atraso vale 45° num ponto de 1.000 Hz e 90° num de 2.000 Hz.', sameDelay),
    fig('arrows-turning', [400, 660], 'Cópias de uma roda que gira giram juntas',
      'Em 1.000 Hz, o ponto novo, o de uma amostra atrás, 45 graus no sentido horário, e o de duas amostras atrás, 90 graus; desenhados como setas de 0,15; 0,70 e 0,15 uma na ponta da outra, a soma tem comprimento 0,912 e gira junto.',
      'À esquerda: as três cópias que a rota mistura. À direita: as mesmas cópias como setas, cada uma do tamanho do seu peso.', arrowsTurning,
      ['Três pontos, os mais velhos no sentido horário, e uma seta para cada um, encolhida para o peso dele.', 'As mesmas três setas, uma na ponta da outra. A seta âmbar é a soma delas, ou seja, a saída.', 'Uma amostra depois, tudo girou 45°, inclusive a soma. Mesma velocidade, mesmo tom.']),
    fig('response', [460, 520], 'A resposta em frequência da rota leste',
      'A rota deixa passar 100% em 0 Hz, 70% em 2.000 Hz, 49% em 3.000 Hz e 40% em 4.000 Hz, caindo sem degraus; a faixa da voz vai de 300 a 3.400 Hz, com as vogais nos graves e o contorno das consoantes entre 2.000 e 3.400 Hz, onde o ganho é menor; a fase sobe em uma reta de 0 a 180 graus.',
      'Em cima: o ganho em cada tom. Embaixo: a fase.', response),
    fig('two-tones', [560, 610], 'A vogal sobrevive, a consoante cai pela metade',
      'Três fileiras comparam entrada e saída, alinhadas com uma amostra de diferença: a parte de 500 Hz fica com 0,977, a de 3.000 Hz fica com 0,488 e, na soma, a consoante pura em n = 4 vai de −0,50 para −0,244, enquanto a vogal pura em n = 6 vai de −0,35 para −0,345.',
      'Cada saída está desenhada uma amostra antes, em cima da entrada dela, para que só o tamanho seja diferente.', twoTones),
    fig('parts-sum', [390, 440], 'As duas partes somadas dão a saída da regra do estalo',
      'De n = 2 a 9, a parte de 500 Hz (0,977, uma amostra atrasada) e a de 3.000 Hz (0,488, uma amostra atrasada) se somam coluna por coluna e caem em todos os pontos da saída da regra do estalo, começando por 0,451 − 0,172 = 0,279 em n = 2.',
      'Círculos e quadrados: as duas partes previstas. Curva cheia: as partes somadas. Anéis: a regra do estalo. A curva passa por todos os anéis.', partsSum),
    fig('volume', [320, 620], 'O botão de volume não tira a parede',
      'Com o volume em 2, a receita é 1,95 e 0,98, ainda na proporção de 0,50; a voz de dois tons depois da rota, com o mesmo volume, pede −1,25 em n = 8, fora do intervalo da linha, e é cortada em −1.',
      'Duas vezes mais alto, a mesma receita e uma amostra além do limite.', volume),
    fig('cascade', [470, 440], 'O reforço desfaz a parede, o botão de volume não',
      'O ganho da rota, que cai, vezes um reforço de 1 ÷ ganho, que sobe, dá uma reta em 100%; a mesma rota vezes um volume de 2, igual em todo tom, continua caindo: 195% em 500 Hz e 98% em 3.000 Hz.',
      'Os ganhos se multiplicam. Só um reforço que sobe onde a rota cai dá um resultado reto.', cascade),
    fig('arrows', [290, 580], 'As setas se enrolam conforme o tom sobe',
      'Filas de setas para 0, 1.000, 2.000, 3.000 e 4.000 Hz; conforme o tom sobe, a fila se enrola no sentido horário e a soma encolhe de 1,000 para 0,912; 0,700; 0,488 e 0,400, enquanto o ângulo vai de 0 a 180 graus; em 2.000 Hz a seta de 0,70 aponta direto para baixo.',
      'As mesmas três setas em cinco tons. O comprimento da soma é o ganho, e o ângulo dela no sentido horário é a fase.', arrowsStrip),
    fig('point', [340, 590], 'Leia o ângulo no ponto final',
      'Em 1.000 Hz a fila de setas termina em (0,645; −0,645): distância 0,912, 45 graus no sentido horário. Em 3.000 Hz ela termina em (−0,345; −0,345), embaixo e à esquerda: distância 0,488, 135 graus no sentido horário, mas uma calculadora que recebe B ÷ A = −1 responde −45 graus, que fica em cima e à direita.',
      'A distância até o ponto final é G. O quanto ele está virado no sentido horário é φ.', point),
    fig('tone-bars', [330, 580], 'Todo tom que sai tinha entrado',
      'Uma voz desenhada com uma barra por tom, de 250 a 3.500 Hz, antes e depois da rota; depois, as mesmas barras continuam nos mesmos lugares, cada uma encolhida pelo ganho da rota, as dos agudos mais que as outras.',
      'Uma voz de exemplo. Nada novo aparece e nada muda de lugar: só o tamanho de cada tom muda.', toneBars),
  ];
};
