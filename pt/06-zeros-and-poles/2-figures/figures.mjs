export default k => {
  const { g, line, path, rect, circle, text, masked, plot, axes, curve, stems, step, check, cross, fmt, cosd, sind, range, hz } = k;
  const M = '−', FS = 8000;
  const r2 = v => Math.round(v * 100) / 100;
  const r1 = v => Math.round(v * 10) / 10;
  const poly = (pts, o = {}) => path(pts.map(([x, y], i) => `${i ? 'L' : 'M'}${r2(x)} ${r2(y)}`).join(''), o);
  const polar = (cx, cy, R) => (r, d) => [cx + r * R * cosd(d), cy - r * R * sind(d)];
  const arcD = (cx, cy, R, d0, d1) => {
    const [x0, y0] = polar(cx, cy, R)(1, d0), [x1, y1] = polar(cx, cy, R)(1, d1);
    return `M${r2(x0)} ${r2(y0)}A${R} ${R} 0 ${Math.abs(d1 - d0) > 180 ? 1 : 0} ${d1 > d0 ? 0 : 1} ${r2(x1)} ${r2(y1)}`;
  };
  const inkHead = slug => `<defs><marker id="${slug}-ink" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon class="z6-head" points="0 0, 8 3, 0 6"/></marker></defs>`;
  const vec = (slug, x1, y1, x2, y2, o = {}) => {
    const { cls = 'z6-vec', head = 'ink', ...rest } = o;
    const id = head === 'ink' ? `${slug}-ink` : head === 'accent' ? `${slug}-arrow-accent` : `${slug}-arrow`;
    return line(x1, y1, x2, y2, { cls: `spoke ${cls}`, 'marker-end': `url(#${id})`, ...rest });
  };
  const arcArrow = (slug, cx, cy, R, d0, d1, o = {}) => {
    const { cls = 'z6-turn', head = 'ink', ...rest } = o;
    const id = head === 'ink' ? `${slug}-ink` : head === 'accent' ? `${slug}-arrow-accent` : `${slug}-arrow`;
    return path(arcD(cx, cy, R, d0, d1), { cls: `spoke ${cls}`, 'marker-end': `url(#${id})`, ...rest });
  };
  const rich = (x, y, html, o = {}) => { const { anchor = 'middle', ...rest } = o; return `<text ${k.attrs({ x: r2(x), y: r2(y), 'text-anchor': anchor, cls: 'k-label', ...rest })}>${html}</text>`; };
  const sup = s => `<tspan class="z6-sup" dy="-6">${s}</tspan><tspan dy="6">\u200b</tspan>`;
  const zeroO = (x, y, s = 6) => circle(x, y, s, { cls: 'z6-zero' });
  const poleX = (x, y, s = 6) => g({}, line(x - s, y - s, x + s, y + s, { cls: 'z6-pole' }), line(x - s, y + s, x + s, y - s, { cls: 'z6-pole' }));
  const rim = (cx, cy, R, o = {}) => {
    const { bottom = true, axis = true } = o;
    return g({},
      axis ? line(cx - R, cy, cx + R, cy, { cls: 'k-axis' }) : '',
      path(arcD(cx, cy, R, 0, 180), { cls: 'z6-rim' }),
      bottom ? path(arcD(cx, cy, R, 180, 360), { cls: 'z6-mirror-rim' }) : '');
  };
  const hzLabel = (P, d, s, o = {}) => {
    const { off = 18, cls = 'k-tick', dy = 4 } = o;
    const [x, y] = P(1, d), anchor = Math.abs(cosd(d)) < 0.2 ? 'middle' : cosd(d) > 0 ? 'start' : 'end';
    return text(x + off * cosd(d), y - off * sind(d) + dy, s, { anchor, cls });
  };
  const avgGain = f => Math.abs(cosd(180 * f / FS));
  const notchGain = (f, r = 0.9, th = 90) => {
    const w = 360 * f / FS, z = [cosd(w), sind(w)];
    const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    const at = p => d(p, [cosd(th), sind(th)]) * d(p, [cosd(th), -sind(th)]) / (d(p, [r * cosd(th), r * sind(th)]) * d(p, [r * cosd(th), -r * sind(th)]));
    return at(z) / at([1, 0]);
  };
  const css = `
.k-fig .z6-rim { stroke: var(--ink); stroke-width: 1.5; fill: none; }
.k-fig .z6-mirror-rim { stroke: var(--ink-soft); stroke-width: 1.4; stroke-dasharray: 1 4; stroke-linecap: round; fill: none; }
.k-fig .z6-zero { fill: var(--paper); stroke: var(--ink); stroke-width: 2; }
.k-fig .z6-pole { stroke: var(--ink); stroke-width: 2.2; stroke-linecap: round; }
.k-fig .z6-tone { fill: var(--ink); }
.k-fig .z6-tone-old { fill: var(--paper); stroke: var(--ink); stroke-width: 2; }
.k-fig .z6-result { fill: var(--accent); }
.k-fig .z6-dist { stroke: var(--ink); stroke-width: 1.6; }
.k-fig .z6-dist-pole { stroke: var(--ink); stroke-width: 1.6; stroke-dasharray: 8 3 2 3; }
.k-fig .z6-ref { stroke: var(--ink-soft); stroke-width: 1.4; stroke-dasharray: 6 5; fill: none; }
.k-fig .z6-vec { stroke: var(--ink); stroke-width: 2.2; }
.k-fig .z6-vec-in { stroke: var(--ink-soft); stroke-width: 1.8; stroke-dasharray: 6 5; }
.k-fig .z6-vec-mirror { stroke: var(--ink); stroke-width: 2.2; stroke-dasharray: 1 4; stroke-linecap: round; }
.k-fig .z6-vec-accent { stroke: var(--accent); stroke-width: 2.6; }
.k-fig .z6-turn { stroke: var(--ink-soft); stroke-width: 1.5; fill: none; }
.k-fig .z6-turn-accent { stroke: var(--accent); stroke-width: 2; fill: none; }
.k-fig .z6-head { fill: var(--ink); }
.k-fig .z6-chord { stroke: var(--ink); stroke-width: 1.6; }
.k-fig .z6-thread { stroke: var(--accent); stroke-width: 3; fill: none; stroke-linecap: round; }
.k-fig .z6-ruler { stroke: var(--ink-soft); stroke-width: 1.2; }
.k-fig .z6-bracket { stroke: var(--ink); stroke-width: 1.4; fill: none; }
.k-fig .z6-slice { fill: var(--paper); stroke: var(--ink-soft); stroke-width: 0.8; stroke-linejoin: round; }
.k-fig .z6-rimline { stroke: var(--ink); stroke-width: 2.6; fill: none; stroke-linecap: round; }
.k-fig .z6-walker { fill: var(--accent); stroke: var(--paper); stroke-width: 1.5; }
.k-fig .z6-spiral { stroke: var(--ink-soft); stroke-width: 1.2; fill: none; }
.k-fig .z6-loop { stroke: var(--accent); stroke-width: 2; fill: none; }
.k-fig .z6-sum { fill: var(--paper); stroke: var(--ink); stroke-width: 1.5; }
.k-fig .z6-pulse { fill: var(--accent); }
.k-fig .z6-avg { stroke: var(--ink); stroke-width: 2; fill: none; }
.k-fig .z6-two { stroke: var(--ink); stroke-width: 2; stroke-dasharray: 1 4; stroke-linecap: round; fill: none; }
.k-fig .z6-notch { stroke: var(--accent); stroke-width: 2.6; fill: none; }
.k-fig .z6-m { fill: var(--ink); stroke: var(--paper); stroke-width: 1; }
.k-fig .z6-m-hollow { fill: var(--paper); stroke: var(--ink); stroke-width: 1.6; }
.k-fig .z6-m-accent { fill: var(--accent); stroke: var(--paper); stroke-width: 1; }
.k-fig .z6-small { font-size: 10px; }
.k-fig .z6-faint-rim { stroke: var(--ink-soft); stroke-width: 1; fill: none; opacity: 0.6; }
.k-fig .z6-tile { fill: var(--paper-2); }
.k-fig .z6-sup { font-size: 0.75em; }
`;

  const average = L => {
    const ph = L.phone;
    const whine = n => (n % 2 ? -1 : 1), slow = n => cosd(22.5 * n);
    const panel = (x0, y0, w, fn, title, accent, base) => {
      const I = plot({ x: x0 + 34, y: y0 + 38, w, h: 80, xs: [-0.5, 7.5], ys: [-1.25, 1.25] });
      const O = plot({ x: x0 + 34, y: y0 + 176, w, h: 80, xs: [-0.5, 7.5], ys: [-1.25, 1.25] });
      const out = n => (fn(n) + fn(n - 1)) / 2;
      const by = I.y1 + 10;
      const pair = n => g({}, path(`M${r2(I.X(n - 1))} ${by - 5}V${by}H${r2(I.X(n))}V${by - 5}`, { cls: 'z6-bracket' }),
        line(I.X(n), by, I.X(n), O.y0 - 6, { cls: 'k-guide' }));
      const outStem = n => accent ? circle(O.X(n), O.Y(0), 4.5, { cls: 'k-stem-accent-dot' }) : stems(O, [[n, out(n)]], { dot: 4 });
      return g({},
        text(x0, y0 + 10, title, { anchor: 'start', cls: 'k-name' }),
        text(I.x0, I.y0 - 8, 'entrada', { anchor: 'start', cls: 'k-tick' }),
        text(O.x0, O.y0 - 8, 'saída: média desta amostra e da anterior', { anchor: 'start', cls: 'k-tick' }),
        axes(I, { xTicks: [], yTicks: [[1, '1'], [-1, `${M}1`]] }),
        axes(O, { xTicks: range(0, 7).map(n => [n, n ? String(n) : 'n = 0']), yTicks: [[1, '1'], [-1, `${M}1`]] }),
        circle(O.X(0), O.Y(0), 6, { cls: 'k-ring-missing' }),
        step(base, `${title}: as amostras que entram`, stems(I, range(0, 7).map(n => [n, fn(n)]), { cls: 'k-stem-soft', dot: 4 })),
        step(base + 1, accent ? 'cada par de vizinhas tem média 0' : 'cada par tem média um pouco menor',
          pair(7), range(1, 7).map(outStem),
          accent ? text(O.x1, O.y0 + 12, 'toda média: 0', { anchor: 'end', cls: 'k-note-accent' }) : text(O.x1, O.y1 + 36, 'menor, meia amostra atrasado', { anchor: 'end', cls: 'k-note' })));
    };
    const foot = text(ph ? 20 : 20, L.H - 10, 'anel tracejado: n = 0 não tem amostra antes', { anchor: 'start', cls: 'k-tick' });
    if (ph) return [panel(16, 14, 300, whine, 'o apito de 4.000 Hz', true, 1), line(16, 316, 344, 316, { cls: 'k-grid' }), panel(16, 334, 300, slow, 'um tom de voz de 500 Hz', false, 3), foot];
    return [panel(14, 14, 290, whine, 'o apito de 4.000 Hz', true, 1), line(360, 20, 360, 300, { cls: 'k-grid' }), panel(376, 14, 290, slow, 'um tom de voz de 500 Hz', false, 3), foot];
  };

  const wheelFig = L => {
    const ph = L.phone;
    const cases = [
      [1000, 45, 8, ['1,00; 0,71; 0,00; −0,71;', '−1,00; −0,71; 0,00; 0,71']],
      [2000, 90, 4, ['1, 0, −1, 0']],
      [4000, 180, 2, ['+1, −1']],
    ];
    return cases.map(([f, st, count, reads], i) => {
      const [cx, cy, R] = ph ? [86, 92 + i * 168, 54] : [124 + i * 236, 150, 70];
      const tx = ph ? 170 : cx - 100, ty = ph ? cy - 40 : cy + R + 46;
      return g({},
        text(tx, ty, ph ? `${hz(f)} Hz: ${st}°/amostra` : `${hz(f)} Hz: ${st}° por amostra`, { anchor: 'start', cls: 'k-name' }),
        text(tx, ty + 22, ph ? 'da esquerda à direita:' : 'posições, parada a parada:', { anchor: 'start', cls: 'k-tick' }),
        reads.map((s, j) => text(tx, ty + 42 + j * 18, s, { anchor: 'start', cls: 'k-num' })),
        k.wheel({ cx, cy, R, stepDeg: st, count, dotR: 5.5 }));
    });
  };

  const midpoint = L => {
    const ph = L.phone;
    const [cx, cy, R, A] = ph ? [20, 214, 276, 74] : [64, 356, 580, 120];
    const P = polar(cx, cy, R), Q = polar(cx, cy, A + 24), m = cosd(11.25);
    const [ox, oy] = P(1, 0), [fx, fy] = P(1, 22.5), [mx, my] = P(m, 11.25), [rx, ry] = P(1, 11.25);
    const at = x => cy - (x - cx) * Math.tan(11.25 * Math.PI / 180);
    const lx = ph ? 250 : 440;
    const [ax, ay] = Q(1, 22.5);
    const foot = ph ? 268 : 406;
    return [
      path(arcD(cx, cy, R, -2, ph ? 27 : 30), { cls: 'z6-rim' }),
      line(cx, cy, ax, ay, { cls: 'k-guide' }), line(cx, cy, cx + A + 24, cy, { cls: 'k-guide' }),
      line(fx, fy, ox, oy, { cls: 'z6-chord' }),
      line(cx, cy, mx, my, { cls: 'z6-dist' }),
      path(arcD(cx, cy, A, 0, 22.5), { cls: 'z6-turn' }),
      text(ax + 4, ay - 4, '22,5°', { anchor: 'start', cls: 'k-num' }),
      circle(cx, cy, 3.5, { cls: 'z6-tone' }), text(cx - 8, cy + 20, 'centro', { anchor: 'start', cls: 'k-tick' }),
      text(lx, at(lx) - 12, '0,98 do centro', { anchor: 'end', cls: 'k-num-accent' }),
      circle(fx, fy, 6, { cls: 'z6-tone' }), circle(ox, oy, 6, { cls: 'z6-tone-old' }), circle(mx, my, 5.5, { cls: 'z6-result' }),
      text(fx - 12, fy + 4, 'ponto de agora, n = 1', { anchor: 'end', cls: 'k-label' }),
      text(ox - 10, oy + 22, 'uma amostra antes, n = 0', { anchor: 'end', cls: 'k-label' }),
      text(mx - 14, my - (ph ? 22 : 16), 'ponto do meio: a média', { anchor: 'end', cls: 'k-label' }),
      line(rx + 3, ry, rx + (ph ? 8 : 14), ry, { cls: 'k-guide' }),
      text(rx + (ph ? 10 : 18), ry + 5, '−2%', { anchor: 'start', cls: 'k-note-accent', style: ph ? 'font-size:14px' : undefined }),
      text(ph ? 16 : 100, foot, '500 Hz: os pontos ficam a 22,5° um do outro', { anchor: 'start', cls: 'k-tick' }),
      text(ph ? 16 : 100, foot + 18, ph ? 'meio: 11,25° atrás do ponto de agora' : 'o ponto do meio está 11,25° atrás: meia amostra de atraso', { anchor: 'start', cls: 'k-tick' }),
      ph ? text(16, foot + 36, 'meia amostra de atraso', { anchor: 'start', cls: 'k-tick' }) : '',
    ];
  };

  const radians = L => {
    const ph = L.phone;
    const [cx, cy, R] = ph ? [180, 150, 50] : [210, 170, 90];
    const P = polar(cx, cy, R), y0 = ph ? 300 : 330, x0 = ph ? 23 : 60, len = 2 * Math.PI * R;
    const marks = [[45, 'π/4', '45°', '1.000 Hz', Math.PI / 4], [90, 'π/2', '90°', '2.000 Hz', Math.PI / 2], [180, 'π', '180°', '4.000 Hz', Math.PI], [360, '2π', '360°', '', 2 * Math.PI]];
    const tick = (v, s) => g({}, line(x0 + v * R, y0 - 6, x0 + v * R, y0 + 6, { cls: 'z6-ruler' }), text(x0 + v * R, y0 + 22, s, { cls: 'k-num' }));
    return [
      line(cx - R, cy, cx + R + 12, cy, { cls: 'k-axis' }),
      circle(cx, cy, R, { cls: 'z6-rim' }),
      line(cx, cy, ...P(1, 0), { cls: 'k-guide' }), text(cx + R / 2 - (ph ? 8 : 0), cy + 18, 'raio 1', { cls: 'k-tick' }),
      line(x0, y0, x0 + len + 10, y0, { cls: 'z6-ruler' }), tick(0, '0'),
      text(x0, y0 - 16, ph ? 'o caminho, esticado' : 'o caminho pela borda, esticado numa régua', { anchor: 'start', cls: 'k-label' }),
      marks.map(([d, rad, dg, f, v], i) => {
        const from = i ? marks[i - 1][0] : 0, start = i ? marks[i - 1][4] : 0;
        const [x, y] = P(1, d), off = ph ? 14 : 16;
        const [lx, ly] = [x + off * cosd(d), y - off * sind(d)], anchor = d === 90 ? 'middle' : d < 90 ? 'start' : 'end';
        return step(i + 1, `o caminho chega a ${rad}`,
          path(arcD(cx, cy, R, from, Math.min(d, 359.9)), { cls: 'z6-thread' }),
          line(x0 + start * R, y0, x0 + v * R, y0, { cls: 'z6-thread' }),
          tick(v, rad),
          circle(x, y, 4, { cls: 'k-stem-dot' }),
          d === 360 ? [text(x0 + len, y0 + 40, '≈ 6,28', { anchor: ph ? 'end' : 'middle', cls: 'k-tick' }), text(P(1, 0)[0] + 12, cy - 12, '2π', { anchor: 'start', cls: 'k-num' })]
            : [text(lx, ly - (d === 90 ? 26 : d === 180 ? 12 : 8), `${rad} = ${dg}`, { anchor, cls: 'k-num' }),
              text(lx, ly + (d === 90 ? -10 : d === 180 ? 6 : 10), f, { anchor, cls: 'k-tick' })]);
      }),
    ];
  };

  const unitCircle = L => {
    const ph = L.phone;
    const [cx, cy, R] = ph ? [180, 214, 110] : [360, 230, 130];
    const P = polar(cx, cy, R);
    const ticks = [[0, '0 Hz', '0°'], [1000, '1.000 Hz', '45°'], [2000, '2.000 Hz', '90°'], [3000, '3.000 Hz', '135°'], [4000, '4.000 Hz', '180°']];
    const spot = ([f, s, rad]) => {
      const d = 180 * f / 4000, [x, y] = P(1, d);
      const [ox, oy] = [x + 14 * cosd(d), y - 14 * sind(d)];
      const anchor = f === 2000 ? 'middle' : f < 2000 ? 'start' : 'end';
      const lift = f === 2000 ? -30 : f === 0 || f === 4000 ? -10 : -6;
      return g({},
        line(cx + (R - 7) * cosd(d), cy - (R - 7) * sind(d), cx + (R + 7) * cosd(d), cy - (R + 7) * sind(d), { cls: 'z6-chord' }),
        circle(x, y, 4, { cls: 'z6-tone' }),
        text(ox, oy + lift, s, { anchor, cls: 'k-num' }),
        text(ox, oy + lift + 16, rad, { anchor, cls: 'k-tick' }));
    };
    return [
      rim(cx, cy, R),
      text(cx, cy + R + 28, ph ? 'metade de baixo: vazia' : 'metade de baixo, pontilhada: vazia por enquanto', { cls: 'k-tick' }),
      ph ? [text(16, 22, 'cada tom onde o ponto dele', { anchor: 'start', cls: 'k-label' }), text(16, 40, 'chega depois de uma amostra', { anchor: 'start', cls: 'k-label' })] : text(24, 28, 'cada tom no lugar aonde o ponto dele chega depois de uma amostra', { anchor: 'start', cls: 'k-label' }),
      step(1, 'os lugares de 0, 2.000 e 4.000 Hz', [ticks[0], ticks[2], ticks[4]].map(spot)),
      step(2, 'os lugares de 1.000 e 3.000 Hz', [ticks[1], ticks[3]].map(spot)),
    ];
  };

  const zeroFig = L => {
    const ph = L.phone;
    const [cx, cy, R] = ph ? [200, 160, 110] : [230, 170, 135];
    const P = polar(cx, cy, R), [zx, zy] = P(1, 180), [ax, ay] = P(1, 0), [bx, by] = P(1, 90);
    const tx = ph ? 24 : 430, ty = ph ? 340 : 86;
    return [
      path(arcD(cx, cy, R, 0, 180), { cls: 'z6-rim' }), path(arcD(cx, cy, R, 180, 360), { cls: 'z6-mirror-rim' }),
      line(ax, ay, zx, zy, { cls: 'z6-ref' }),
      line(bx, by, zx, zy, { cls: 'z6-dist' }),
      text((bx + zx) / 2 + 12, (by + zy) / 2 + 18, '1,41', { anchor: 'start', cls: 'k-num' }),
      text(cx, cy + 20, '2,00', { cls: 'k-num' }),
      zeroO(zx, zy, 7), circle(ax, ay, 5.5, { cls: 'z6-tone' }), circle(bx, by, 5.5, { cls: 'z6-tone' }),
      text(zx - 14, zy - 4, 'zero', { anchor: 'end', cls: 'k-name' }), text(zx - 14, zy + 14, '4.000 Hz', { anchor: 'end', cls: 'k-tick' }),
      text(ax + 10, ay - 12, '0 Hz', { anchor: 'start', cls: 'k-tick' }), text(bx + 12, by - 8, '2.000 Hz', { anchor: 'start', cls: 'k-tick' }),
      text(tx, ty, 'passa = distância até o zero ÷ 2', { anchor: 'start', cls: 'k-name' }),
      text(tx, ty + 30, '0 Hz:      2,00 ÷ 2 = 100%', { anchor: 'start', cls: 'k-num' }),
      text(tx, ty + 52, '2.000 Hz:  1,41 ÷ 2 = 71%', { anchor: 'start', cls: 'k-num' }),
      text(tx, ty + 74, '4.000 Hz:  no zero, 0%', { anchor: 'start', cls: 'k-num-accent' }),
      text(tx, ty + 104, 'tracejado: 0 Hz, para comparar', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const jTurn = L => {
    const ph = L.phone, s = L.slug;
    const [ax, ay, R] = ph ? [180, 150, 100] : [190, 160, 100];
    const [bx, by] = ph ? [150, 396] : [500, 160];
    const P = polar(ax, ay, R), Q = polar(bx, by, R);
    const c = 0.7071;
    return [
      circle(ax, ay, R, { cls: 'z6-faint-rim' }), line(ax - R - 12, ay, ax + R + 12, ay, { cls: 'k-axis' }),
      circle(bx, by, R, { cls: 'z6-faint-rim' }), line(bx - R - 12, by, bx + R + 12, by, { cls: 'k-axis' }),
      circle(...Q(1, 45), 4.5, { cls: 'z6-tone' }),
      text(bx, by + R + 30, 'o ponto em 45°: qual é o nome dele?', { cls: 'k-tick' }),
      step(1, 'o número 1: uma seta para a direita', vec(s, ax, ay, ...P(1, 0)), text(...P(1.12, 0).map((v, i) => v + [6, 4][i]), '1', { anchor: 'start', cls: 'k-name' })),
      step(2, 'vezes j: um quarto de volta anti-horário, até o j no topo',
        g({}, arcArrow(s, ax, ay, R * 0.55, 6, 84), text(...P(0.68, 45), '× j', { anchor: 'start', cls: 'k-label' })),
        g({}, vec(s, ax, ay, ...P(1, 90)), text(ax + 8, ay - R - 10, 'j', { anchor: 'start', cls: 'k-name' }))),
      step(3, 'vezes j de novo: mais um quarto de volta, até o −1',
        g({}, arcArrow(s, ax, ay, R * 0.55, 96, 174), text(...P(0.68, 135).map((v, i) => v + [-4, 0][i]), '× j de novo', { anchor: 'end', cls: 'k-label' })),
        g({}, vec(s, ax, ay, ...P(1, 180), { cls: 'z6-vec-accent', head: 'accent' }), text(ax - R - 10, ay + 30, `${M}1`, { anchor: 'start', cls: 'k-name-accent' }), text(ax, ay + R + 34, 'j × j = −1: dois quartos viram a seta', { cls: 'k-note' }))),
      step(4, 'o ponto a 45 graus na borda é 0,71 para a direita, mais j vezes 0,71 para cima',
        g({},
          line(bx, by + 8, bx + c * R, by + 8, { cls: 'z6-chord' }), text(bx + c * R / 2, by + 24, '0,71 à direita', { cls: 'k-tick' }),
          line(bx + c * R + 8, by, bx + c * R + 8, by - c * R, { cls: 'z6-chord' }), text(bx + c * R + 16, by - c * R / 2 + 4, '+ j × 0,71 acima', { anchor: 'start', cls: 'k-tick' }),
          vec(s, bx, by, ...Q(1, 45)), text(...Q(1, 45).map((v, i) => v + [10, -10][i]), '0,71 + 0,71j', { anchor: 'start', cls: 'k-num' }))),
    ];
  };

  const multiply = L => {
    const ph = L.phone, s = L.slug;
    const one = (cx, cy, R, inR, inD, outR, outD, base, lines) => {
      const P = polar(cx, cy, R);
      const scale = inR / outR;
      return g({},
        circle(cx, cy, R, { cls: 'z6-faint-rim' }), line(cx - R - 12, cy, cx + R + 12, cy, { cls: 'k-axis' }),
        vec(s, cx, cy, ...P(inR, inD), { cls: 'z6-vec-in', head: 'soft' }),
        path(arcD(cx, cy, R * 0.3, 0, inD), { cls: 'z6-turn' }),
        text(...P(0.42, inD / 2), `${inD}°`, { anchor: 'start', cls: 'k-tick' }),
        step(base, 'os ângulos se empilham', g({},
          path(arcD(cx, cy, R * 0.48, inD, outD), { cls: 'z6-turn-accent' }),
          text(...P(0.62, (inD + outD) / 2).map((v, i) => v + [inD + outD > 200 ? -2 : 4, -2][i]), `+${outD - inD}°`, { anchor: inD + outD > 200 ? 'end' : 'start', cls: 'k-num-accent' }))),
        step(base + 1, 'e os comprimentos se multiplicam', g({},
          g({},
            g({},
              vec(s, cx, cy, ...P(outR, outD), { cls: 'z6-vec-accent', head: 'accent' }))))),
        lines.map(([t, c], i) => text(ph ? 20 : cx - R - 10, cy + R + 32 + i * 20, t, { anchor: 'start', cls: c })));
    };
    const A = ph ? [180, 130, 90] : [190, 140, 100], B = ph ? [180, 440, 90] : [530, 140, 100];
    return [
      one(...A, 1, 45, 1, 90, 1, [['tracejada: 0,71 + 0,71j, tam. 1, 45°', 'k-tick'], ['vezes ele mesmo: tamanho 1 × 1 = 1', 'k-tick'], ['ângulo 45° + 45° = 90°: o ponto j', 'k-num-accent']]),
      one(...B, 0.9, 90, 0.81, 180, 3, [['tracejada: 0,9j, tamanho 0,9, 90°', 'k-tick'], ['vezes ele mesmo: 0,9 × 0,9 = 0,81', 'k-tick'], ['ângulo 90° + 90° = 180°: −0,81', 'k-num-accent']]),
      ph ? '' : line(360, 30, 360, 300, { cls: 'k-grid' }),
    ];
  };

  const spinning = L => {
    const ph = L.phone, s = L.slug;
    const [cx, cy, R] = ph ? [130, 150, 84] : [140, 176, 96];
    const P = polar(cx, cy, R);
    const S = ph ? plot({ x: 40, y: 300, w: 300, h: 130, xs: [-0.5, 7.5], ys: [-1.45, 1.3] }) : plot({ x: 330, y: 70, w: 360, h: 170, xs: [-0.5, 7.5], ys: [-1.45, 1.3] });
    const at = n => 0.4 + n * 0.55;
    const [ix, iy, iR] = ph ? [100, 560, 62] : [420, 350, 62];
    const I = polar(ix, iy, iR);
    return [
      line(cx - R, cy, cx + R, cy, { cls: 'k-axis' }), circle(cx, cy, R, { cls: 'z6-rim' }),
      range(0, 7).map(n => { const [x, y] = P(1, 45 * n); return g({}, circle(x, y, 3, { cls: 'k-stop' }), text(...P(1.17, 45 * n).map((v, i) => v + [0, 4][i]), String(n), { cls: 'k-tick' })); }),
      rich(cx - R, 26, ph ? `e${sup('jωn')}: 45° por amostra` : `a seta e${sup('jωn')}, 1.000 Hz: 45° por amostra`, { anchor: 'start', cls: 'k-label' }),
      axes(S, { xTicks: range(0, 7).map(n => [n, n ? String(n) : 'n = 0']), yTicks: [[1, '1'], [-1, `${M}1`]] }),
      text(S.x0, S.y0 - 16, 'a sombra dela, cos ωn: as amostras', { anchor: 'start', cls: 'k-label' }),
      step(1, 'a seta anda 45 graus no sentido anti-horário por amostra',
        g({},
          vec(s, cx, cy, ...P(1, 45)), circle(...P(1, 45), 5.5, { cls: 'k-dot' }))),
      step(2, 'a sombra dela cai no eixo e escreve cada amostra embaixo',
        line(...P(1, 45), P(1, 45)[0], cy, { cls: 'k-guide' }), circle(P(1, 45)[0], cy, 4, { cls: 'z6-tone' }),
        range(0, 7).map(n => g({}, stems(S, [[n, cosd(45 * n)]], { dot: 4, labels: v => fmt(v), labelCls: ph ? 'k-tick' : 'k-num' })))),
      step(3, 'vezes j leva a seta de 45 para 135 graus: os ângulos se somam',
        g({},
          circle(ix, iy, iR, { cls: 'z6-faint-rim' }), line(ix - iR - 10, iy, ix + iR + 10, iy, { cls: 'k-axis' }),
          vec(s, ix, iy, ...I(1, 45), { cls: 'z6-vec-in', head: 'soft' }), vec(s, ix, iy, ...I(1, 135), { cls: 'z6-vec-accent', head: 'accent' }),
          path(arcD(ix, iy, iR * 0.45, 45, 135), { cls: 'z6-turn-accent' }),
          rich(ix + iR + 18, iy - 34, ph ? `j × e${sup('jπ/4')}:` : `e${sup('jπ/4')} tracejada, vezes j:`, { anchor: 'start', cls: 'k-label' }),
          text(ix + iR + 18, iy - 14, ph ? '45° + 90° = 135°' : '45° + 90° = 135°: somam', { anchor: 'start', cls: 'k-num' }),
          text(ix + iR + 18, iy + 6, '= −0,71 + 0,71j', { anchor: 'start', cls: 'k-num-accent' }))),
    ];
  };

  const delay = L => {
    const ph = L.phone, s = L.slug;
    const [cx, cy, R] = ph ? [180, 150, 110] : [190, 160, 116];
    const P = polar(cx, cy, R);
    const tx = ph ? 24 : 400, ty = ph ? 330 : 90;
    return [
      rim(cx, cy, R),
      range(0, 7).map(n => circle(...P(1, 45 * n), 2.5, { cls: 'k-stop' })),
      step(1, 'o ponto de agora e a cópia de uma amostra antes giram juntos, 45 graus por amostra',
        g({},
          line(cx, cy, ...P(1, 135), { cls: 'k-guide' }), line(cx, cy, ...P(1, 90), { cls: 'k-guide' }),
          arcArrow(s, cx, cy, R * 1.12, 131, 94, { cls: 'z6-turn-accent', head: 'accent' }),
          circle(...P(1, 90), 6.5, { cls: 'z6-tone-old' }), circle(...P(1, 135), 6.5, { cls: 'z6-tone' }))),
      step(2, 'o arco entre eles é vezes z elevado a menos um: um giro para trás',
        g({},
          text(...P(1.12, 112.5).map((v, i) => v + [0, -12][i]), '× z⁻¹', { cls: 'k-num-accent' }),
          text(...P(1, 135).map((v, i) => v + [-12, -2][i]), 'agora: zⁿ', { anchor: 'end', cls: 'k-label' }),
          text(...P(1, 90).map((v, i) => v + [10, -10][i]), 'uma amostra antes', { anchor: 'start', cls: 'k-label' }))),
      text(tx, ty, '× z⁻¹: um giro para trás', { anchor: 'start', cls: 'k-name' }),
      text(tx, ty + 28, 'x[n − 1] = z⁻¹ · zⁿ', { anchor: 'start', cls: 'k-num' }),
      text(tx, ty + 50, 'aqui, 1.000 Hz: o giro é de 45°', { anchor: 'start', cls: 'k-tick' }),
      text(tx, ty + 80, 'mais velho é no sentido horário', { anchor: 'start', cls: 'k-note' }),
      text(tx, ty + 108, 'cheio: agora · anel: uma amostra antes', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const mirror = L => {
    const ph = L.phone, s = L.slug;
    const A = ph ? [180, 140, 100] : [180, 150, 110], B = ph ? [180, 470, 100] : [540, 150, 110];
    const half = 0.5, c = 0.7071;
    const PA = polar(A[0], A[1], A[2]), PB = polar(B[0], B[1], B[2]);
    const [sx, sy] = PA(c, 0);
    return [
      g({}, path(arcD(A[0], A[1], A[2], 0, 180), { cls: 'z6-rim' }), path(arcD(A[0], A[1], A[2], 180, 360), { cls: 'z6-mirror-rim' }), line(A[0] - A[2] - 12, A[1], A[0] + A[2] + 12, A[1], { cls: 'k-axis' })),
      g({}, path(arcD(B[0], B[1], B[2], 0, 180), { cls: 'z6-rim' }), path(arcD(B[0], B[1], B[2], 180, 360), { cls: 'z6-mirror-rim' }), line(B[0] - B[2] - 12, B[1], B[0] + B[2] + 12, B[1], { cls: 'k-axis' })),
      text(A[0] - A[2], 24, ph ? 'um tom real: duas meias setas' : 'um tom real: duas setas de meio tamanho', { anchor: 'start', cls: 'k-name' }),
      text(B[0] - B[2], ph ? 354 : 24, 'um zero só na seta direta', { anchor: 'start', cls: 'k-name' }),
      step(1, 'uma seta de meio tamanho gira no sentido anti-horário em cima, e a seta espelhada no sentido horário embaixo',
        g({}, vec(s, A[0], A[1], ...PA(half, 45))),
        g({}, vec(s, A[0], A[1], ...PA(half, -45), { cls: 'z6-vec-mirror' }))),
      step(2, 'somadas ponta com cauda, caem sempre no eixo horizontal: em n = 1, 0,71',
        g({},
          vec(s, ...PA(half, 45), sx, sy, { cls: 'z6-vec-mirror' }), circle(sx, sy, 5.5, { cls: 'z6-result' }),
          text(sx + 8, sy + 22, 'soma 0,71', { anchor: 'start', cls: 'k-num-accent' }),
          text(ph ? 20 : A[0] - A[2] - 10, A[1] + A[2] + 30, '½(0,71 + 0,71j) + ½(0,71 − 0,71j) = 0,71', { anchor: 'start', cls: 'k-num' }))),
      text(ph ? 20 : A[0] - A[2] - 10, A[1] + A[2] + 50, 'cheia: seta · pontilhada: espelhada', { anchor: 'start', cls: 'k-tick' }),
      step(3, 'o zero leva a seta direta a 0',
        zeroO(...PB(1, 45), 7), text(...PB(1, 45).map((v, i) => v + [12, -10][i]), 'zero', { anchor: 'start', cls: 'k-label' }),
        g({}, circle(B[0], B[1], 4, { cls: 'z6-tone' }), text(B[0] - 8, B[1] - 14, 'direta: 0', { anchor: 'end', cls: 'k-label' }))),
      step(4, 'a seta espelhada continua girando',
        g({}, vec(s, B[0], B[1], ...PB(half, -45), { cls: 'z6-vec-mirror' })),
        g({}, text(ph ? 20 : B[0] - B[2] - 10, B[1] + B[2] + 30, 'a seta espelhada continua girando', { anchor: 'start', cls: 'k-num' }),
      text(ph ? 20 : B[0] - B[2] - 10, B[1] + B[2] + 50, '(novo tamanho e giro não desenhados)', { anchor: 'start', cls: 'k-note-accent' }))),
      ph ? '' : line(360, 30, 360, 330, { cls: 'k-grid' }),
    ];
  };

  const dull = L => {
    const ph = L.phone;
    const [cx, cy, R] = ph ? [180, 160, 116] : [220, 170, 130];
    const P = polar(cx, cy, R), [ux, uy] = P(1, 90), [dx, dy] = P(1, 270), [tx0, ty0] = P(1, 67.5), [ox, oy] = P(1, 0);
    const tx = ph ? 24 : 420, ty = ph ? 340 : 80;
    return [
      rim(cx, cy, R, { axis: false }),
      line(ox, oy, ux, uy, { cls: 'z6-ref' }), line(ox, oy, dx, dy, { cls: 'z6-ref' }),
      line(tx0, ty0, ux, uy, { cls: 'z6-dist' }), line(tx0, ty0, dx, dy, { cls: 'z6-dist' }),
      text((tx0 + ux) / 2, Math.min(ty0, uy) - 12, '0,39', { cls: 'k-num' }),
      text(tx0 + 0.62 * (dx - tx0) - 10, ty0 + 0.62 * (dy - ty0), '1,96', { anchor: 'end', cls: 'k-num' }),
      text(ox - 0.3 * (ox - ux) - 12, oy - 0.3 * (oy - uy) + 8, '1,41', { anchor: 'end', cls: 'k-tick' }),
      text(ox - 0.3 * (ox - dx) - 12, oy - 0.3 * (oy - dy) + 2, '1,41', { anchor: 'end', cls: 'k-tick' }),
      zeroO(ux, uy, 7), zeroO(dx, dy, 7), circle(tx0, ty0, 5.5, { cls: 'z6-tone' }), circle(ox, oy, 5.5, { cls: 'z6-tone' }),
      text(ux - 10, uy - 10, 'zero em j', { anchor: 'end', cls: 'k-label' }), text(dx, dy + 24, 'zero em −j', { cls: 'k-label' }),
      text(tx0 + 10, ty0 - 10, '1.500 Hz', { anchor: 'start', cls: 'k-tick' }), text(ox + 10, oy + 18, '0 Hz', { anchor: 'start', cls: 'k-tick' }),
      text(tx, ty, '1.500 Hz:  0,39 × 1,96 ≈ 0,76', { anchor: 'start', cls: 'k-num' }),
      text(tx, ty + 24, '0 Hz:      1,41 × 1,41 = 2', { anchor: 'start', cls: 'k-num' }),
      text(tx, ty + 54, '0,76 ÷ 2: de 1.500 Hz passa 38%', { anchor: 'start', cls: 'k-num-accent' }),
      text(tx, ty + 84, 'tracejado: 0 Hz, para comparar', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const zeroPair = L => {
    const ph = L.phone;
    const tiles = [[45, 'π/4', '1.000 Hz', `${M}1,41`, `y[n] = x[n] ${M} 1,41 x[n${M}1] + x[n${M}2]`], [90, 'π/2', '2.000 Hz', '0', `y[n] = x[n] + x[n${M}2]`], [135, '3π/4', '3.000 Hz', '+1,41', `y[n] = x[n] + 1,41 x[n${M}1] + x[n${M}2]`]];
    return [tiles.map(([th, rad, f, wgt, prog], i) => {
      const [cx, cy, R] = ph ? [70, 86 + i * 156, 50] : [120 + i * 240, 104, 66];
      const P = polar(cx, cy, R), [ax, ay] = P(1, th), [bx, by] = P(1, -th), [tx0, ty0] = P(1, 22.5);
      const x0 = ph ? 140 : cx - 108, y0 = ph ? cy - 34 : cy + R + 34;
      return g({},
        th === 90 ? rect(ph ? 8 : cx - 116, ph ? cy - 66 : 16, ph ? 344 : 232, ph ? 140 : 292, { cls: 'z6-tile', rx: 6 }) : '',
        rim(cx, cy, R),
        line(tx0, ty0, ax, ay, { cls: 'z6-dist' }), line(tx0, ty0, bx, by, { cls: 'z6-dist' }),
        zeroO(ax, ay, 6), zeroO(bx, by, 6), circle(tx0, ty0, 4.5, { cls: 'z6-tone' }),
        text(x0, y0, `θ = ${rad}, ${f}${th === 90 ? ': o apito' : ''}`, { anchor: 'start', cls: 'k-name', style: 'font-size:14px' }),
        text(x0, y0 + 22, `peso do meio −2cos θ = ${wgt}`, { anchor: 'start', cls: th === 90 ? 'k-num-accent' : 'k-num' }),
        ph && th !== 90 ? [text(x0, y0 + 44, prog.split(' + x[n−2]')[0], { anchor: 'start', cls: 'k-tick' }), text(x0 + 30, y0 + 60, '+ x[n−2]', { anchor: 'start', cls: 'k-tick' })]
          : text(x0, y0 + 44, prog, { anchor: 'start', cls: 'k-tick', style: 'font-size:10px' }));
    }), ph ? [text(16, L.H - 30, 'em cada quadro: anéis, os zeros em θ e −θ;', { anchor: 'start', cls: 'k-tick' }), text(16, L.H - 12, 'ponto cheio, um tom de 500 Hz e as distâncias', { anchor: 'start', cls: 'k-tick' })] : text(24, L.H - 12, 'anéis: o par de zeros em θ e −θ; ponto: um tom de 500 Hz', { anchor: 'start', cls: 'k-tick' })];
  };

  const zPlane = L => {
    const ph = L.phone;
    const Hs = (x, y) => {
      const d = (a, b) => Math.hypot(x - a, y - b);
      return 0.905 * d(0, 1) * d(0, -1) / (d(0, 0.9) * d(0, -0.9) + 1e-9);
    };
    const hmax = 2.6;
    const h = (x, y) => Math.min(Hs(x, y), hmax);
    const [cx, cy, S, D, K, HS] = ph ? [190, 220, 112, 56, -22, 34] : [250, 250, 160, 84, -36, 48];
    const proj = (x, y, z) => [cx + x * S + y * K, cy + y * D - z * HS];
    const E = 1.15;
    const xsP = [...range(-E, E, 0.025), 0, 0.02, -0.02, 0.05, -0.05].sort((a, b) => a - b);
    const ysS = [...range(-E, 0.8, 0.1).map(v => Math.round(v * 100) / 100), 0.9, 1];
    const items = ysS.map(y => ({ depth: y, el: () => {
      const top = xsP.map(x => proj(x, y, h(x, y)));
      const pts = [proj(-E, y, 0), ...top, proj(E, y, 0)];
      return path(pts.map(([a, b], i) => `${i ? 'L' : 'M'}${r1(a)} ${r1(b)}`).join('') + 'Z', { cls: 'z6-slice' });
    } }));
    const segs = range(0, 179).map(i => {
      const t0 = i * 2, t1 = t0 + 2;
      const pts = range(t0, t1, 0.5).map(t => proj(cosd(t), sind(t), h(cosd(t), sind(t))));
      return { depth: (sind(t0) + sind(t1)) / 2 + 0.0001, el: () => poly(pts, { cls: 'z6-rimline' }) };
    });
    const order = [...items, ...segs].sort((a, b) => a.depth - b.depth).map(o => o.el());
    const tones = range(0, 4000, 500);
    const G = ph ? plot({ x: 44, y: 430, w: 120, h: 70, xs: [-250, 4250], ys: [0, 1.2] }) : plot({ x: 540, y: 70, w: 140, h: 80, xs: [-250, 4250], ys: [0, 1.2] });
    const [pkx, pky] = proj(0, -0.9, hmax), [pitx, pity] = proj(0, 1, 0), [rmx, rmy] = proj(1, 0, h(1, 0));
    return [
      order,
      ph ? g({}, line(pkx - 4, pky, pkx - 24, pky + 16, { cls: 'k-guide' }), text(pkx - 28, pky + 22, 'picos em ±0,9j', { anchor: 'end', cls: 'k-label' }))
        : g({}, line(pkx + 4, pky, pkx + 24, pky + 16, { cls: 'k-guide' }), text(pkx + 28, pky + 22, 'picos em ±0,9j', { anchor: 'start', cls: 'k-label' })),
      line(pitx, pity + 4, pitx, pity + (ph ? 22 : 26), { cls: 'k-guide' }), text(pitx, pity + (ph ? 36 : 40), 'buraco: zero em j, 2.000 Hz', { cls: 'k-label' }),
      ph ? text(pitx, pity + 54, 'traço escuro: a borda, onde moram os tons', { cls: 'k-label' })
        : g({}, line(rmx + 6, rmy, rmx + 78, rmy, { cls: 'k-guide' }), text(rmx + 82, rmy - 4, 'a borda:', { anchor: 'start', cls: 'k-label' }), text(rmx + 82, rmy + 12, 'os tons moram aqui', { anchor: 'start', cls: 'k-label' })),
      text(ph ? 14 : 20, 26, ph ? 'quanto sobe: o tamanho de H no plano' : 'quanto sobe: o tamanho de H em cada ponto do plano', { anchor: 'start', cls: 'k-label' }),
      text(G.x0, G.y0 - 24, 'quanto ele sobe', { anchor: 'start', cls: 'k-tick' }),
      axes(G, { xTicks: [[0, '0'], [2000, '2.000'], [4000, '4.000 Hz']], yTicks: [[1, '1'], [0, '0']], zero: false }),
      step(1, 'um caminhante, o tom, anda pela borda de 0 Hz a 4.000 Hz; ele só desce a 0 em 2.000 Hz',
        [500, 2000].map(f => { const d = 180 * f / 4000, [x, y] = proj(cosd(d), sind(d), h(cosd(d), sind(d))); return circle(x, y, 6.5, { cls: 'z6-walker' }); })),
      step(2, 'quanto o caminhante sobe, tom a tom',
        tones.map((f, i) => g({}, stems(G, [[f, notchGain(f)]], { dot: 3 })))),
    ];
  };

  const feedback = L => {
    const ph = L.phone, s = L.slug;
    const box = (x, y, w, h, name, cls) => k.box(x, y, w, h, { name, cls });
    const sum = (x, y) => g({}, circle(x, y, 16, { cls: 'z6-sum' }), text(x, y + 6, '+', { cls: 'k-name', style: 'font-size:18px' }));
    const A = (pts, tone) => k.arrow(s, pts, tone ? { tone, cls: 'k-arrow' } : {});
    if (ph) {
      return [
        text(120, 26, 'x[n]', { cls: 'k-name' }),
        step(1, 'a entrada e a entrada de duas amostras atrás se somam e são multiplicadas por 0,905',
          g({}, A([[120, 36], [120, 202]]), A([[120, 64], [226, 64], [226, 98]]), A([[226, 142], [226, 220], [138, 220]]),
            A([[120, 238], [120, 258]]), A([[120, 302], [120, 342]]), A([[120, 378], [120, 516]]))),
        box(160, 100, 132, 40, 'duas atrás'), sum(120, 220), box(72, 260, 96, 40, '× 0,905'), sum(120, 360),
        text(120, 538, 'y[n]', { cls: 'k-name' }),
        step(2, 'o loop: a saída de duas amostras atrás, vezes menos 0,81, volta para a soma',
          g({}, A([[120, 470], [282, 470], [282, 454]], 'accent'), A([[282, 410], [282, 360], [258, 360]], 'accent'), A([[176, 360], [138, 360]], 'accent'), text(200, 500, 'realimentação', { anchor: 'start', cls: 'k-note-accent' })), box(220, 412, 124, 40, 'duas atrás', 'k-box-accent'), box(176, 340, 80, 40, '× −0,81', 'k-box-accent')),
      ];
    }
    return [
      text(20, 52, 'x[n]', { anchor: 'start', cls: 'k-name' }),
      step(1, 'a entrada e a entrada de duas amostras atrás se somam e são multiplicadas por 0,905',
        g({}, A([[60, 46], [222, 46]]), A([[80, 46], [80, 124], [98, 124]]), A([[232, 124], [240, 124], [240, 64]]),
          A([[258, 46], [282, 46]]), A([[380, 46], [422, 46]]), A([[458, 46], [640, 46]]))),
      box(100, 104, 132, 40, 'duas atrás'), sum(240, 46), box(284, 26, 96, 40, '× 0,905'), sum(440, 46),
      text(648, 52, 'y[n]', { anchor: 'start', cls: 'k-name' }),
      step(2, 'o loop: a saída de duas amostras atrás, vezes menos 0,81, volta para a soma',
        g({}, A([[600, 46], [600, 88]], 'accent'), A([[600, 130], [600, 186], [490, 186]], 'accent'), A([[440, 166], [440, 64]], 'accent'), text(250, 232, 'realimentação: o filtro reusa a própria saída', { anchor: 'start', cls: 'k-note-accent' })), box(534, 90, 132, 40, 'duas atrás', 'k-box-accent'), box(392, 166, 96, 40, '× −0,81', 'k-box-accent')),
    ];
  };

  const notchFig = L => {
    const ph = L.phone;
    const [cx, cy, R, d0] = ph ? [180, 350, 290, 54] : [360, 540, 470, 44];
    const P = polar(cx, cy, R);
    const [zx, zy] = P(1, 90), [px, py] = P(0.9, 90), [ax, ay] = P(1, 67.5), [bx, by] = P(1, 85.5);
    const tx = ph ? 20 : 40, ty = ph ? 160 : 238;
    return [
      path(arcD(cx, cy, R, d0, 180 - d0), { cls: 'z6-rim' }),
      line(zx, zy - 12, zx, py + 40, { cls: 'k-guide' }),
      line(ax, ay, zx, zy, { cls: 'z6-dist' }), line(ax, ay, px, py, { cls: 'z6-dist-pole' }),
      text(zx + (ph ? 0.7 : 0.6) * (ax - zx), zy + (ph ? 0.7 : 0.6) * (ay - zy) - 16, '0,39', { cls: 'k-num' }),
      text((ax + px) / 2 + (ph ? -30 : 10), (ay + py) / 2 + 22, '0,38', { cls: 'k-num' }),
      zeroO(zx, zy, 7), poleX(px, py, 6.5), circle(ax, ay, 5.5, { cls: 'z6-tone' }), circle(bx, by, 4.5, { cls: 'z6-tone' }),
      text(zx - 12, zy - 10, ph ? 'zero, 2.000 Hz' : 'zero em 2.000 Hz: removido', { anchor: 'end', cls: 'k-label' }),
      text(px - 12, py + 4, ph ? 'polo em 0,9' : 'polo, raio 0,9', { anchor: 'end', cls: 'k-label' }),
      text(ax + (ph ? 4 : 10), ay + (ph ? 30 : -10), '1.500 Hz', { anchor: ph ? 'end' : 'start', cls: 'k-tick' }),
      text(bx + 2, by - 14, ph ? '1.900' : '1.900 Hz', { anchor: 'start', cls: 'k-tick' }),
      ph ? '' : [[1000, 45], [3000, 135]].map(([f, d]) => text(...P(1, d).map((v, i) => v + [d < 90 ? -12 : 12, 4][i]), `${hz(f)} Hz`, { anchor: d < 90 ? 'end' : 'start', cls: 'k-tick' })),
      text(tx, ty, ph ? 'cheia: até o zero · traço-ponto: até o polo' : 'cheia: distância até o zero · traço-ponto: distância até o polo', { anchor: 'start', cls: 'k-tick' }),
      text(tx, ty + 24, ph ? '1.500 Hz: 0,39 contra 0,38, se cancelam' : '1.500 Hz: 0,39 até o zero, 0,38 até o polo: quase se cancelam', { anchor: 'start', cls: 'k-num' }),
      text(tx, ty + 46, ph ? 'passa 97% (só os zeros: 38%)' : 'com o par espelhado de baixo: passa 97% (só os zeros: 38%)', { anchor: 'start', cls: 'k-num-accent' }),
      text(tx, ty + 68, '1.900 Hz: passa 60% · 2.000 Hz: removido', { anchor: 'start', cls: 'k-num' }),
      text(tx, ty + 90, ph ? 'par espelhado de baixo: não desenhado' : 'o zero e o polo espelhados, abaixo do eixo, não aparecem', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const gainCurves = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 46, y: 40, w: 286, h: 200, xs: [0, 4000], ys: [0, 1.08] }) : plot({ x: 70, y: 40, w: 600, h: 210, xs: [0, 4000], ys: [0, 1.08] });
    const two = f => Math.abs(cosd(360 * f / FS));
    const mk = (shape, x, y, cls) => shape === 'square' ? rect(x - 4, y - 4, 8, 8, { cls }) : shape === 'tri' ? path(`M${r2(x)} ${r2(y - 5.5)}L${r2(x + 5)} ${r2(y + 3.5)}L${r2(x - 5)} ${r2(y + 3.5)}Z`, { cls }) : circle(x, y, 4.5, { cls });
    const series = [
      ['z6-avg', 'circle', 'z6-m', avgGain, [0, 1000, 2000, 3000, 4000], 'a média'],
      ['z6-two', 'square', 'z6-m-hollow', two, [0, 1000, 2000, 3000, 4000], ph ? 'duas atrás' : 'o filtro de duas atrás'],
      ['z6-notch', 'tri', 'z6-m-accent', f => notchGain(f), [1500, 1800, 1900, 2000, 2100, 2200, 2500], ph ? 'o notch' : 'o notch, polos em 0,9'],
    ];
    const key = (x, y, [cls, shape, mcls, , , name]) => g({}, line(x, y, x + 30, y, { cls }), mk(shape, x + 15, y, mcls), text(x + 38, y + 4, name, { anchor: 'start', cls: 'k-label' }));
    return [
      axes(P, { xTicks: ph ? [[0, '0'], [2000, '2.000'], [4000, '4.000']] : range(0, 4000, 1000).map(f => [f, f ? hz(f) : '0']), yTicks: [[1, '100%'], [0.5, '50%'], [0, '0%']], zero: false, grid: true }),
      text(P.x1, P.y1 + 36, 'tom, Hz', { anchor: 'end', cls: 'k-tick' }), text(P.x0, P.y0 - 14, 'passa', { anchor: 'start', cls: 'k-tick' }),
      series.map(([cls, shape, mcls, fn, at]) => g({}, curve(P, fn, { cls, n: 800 }), at.map(f => mk(shape, P.X(f), P.Y(fn(f)), mcls)))),
      text(P.X(3000) + 8, P.Y(avgGain(3000)) + 4, '38%', { anchor: 'start', cls: 'k-num' }),
      text(P.X(1900) - 8, P.Y(0.6) + 4, '60%', { anchor: 'end', cls: 'k-num-accent' }),
      ph ? series.map((sr, i) => key(20, 290 + i * 22, sr)) : series.map((sr, i) => key(70 + i * 210, 314, sr)),
    ];
  };

  const echo = L => {
    const ph = L.phone;
    const rows = [[0.9, 'raio 0,9: estável', 'cai a 0,5% em n = 50, 6,25 ms', true], [1, 'raio 1: soa para sempre', '±1 para sempre', false], [1.1, 'raio 1,1: estoura', 'outra escala: 117 em n = 50', false]];
    return [
      text(ph ? 16 : 20, 26, ph ? 'só o loop, com um estalo na entrada' : 'só o loop da realimentação, y[n] = x[n] − r² y[n − 2], com um estalo na entrada', { anchor: 'start', cls: 'k-label' }),
      ph ? text(16, 44, 'y[n] = x[n] − r² y[n − 2]', { anchor: 'start', cls: 'k-num' }) : '',
      rows.map(([r, name, note, ok], i) => {
        const top = ph ? 80 + i * 158 : 56 + i * 120;
        const big = i === 2, lim = big ? 130 : 1.3;
        const P = ph ? plot({ x: 30, y: top + 46, w: 316, h: 70, xs: [-1, 51], ys: [-lim, lim] }) : plot({ x: 170, y: top + 16, w: 530, h: 76, xs: [-1, 51], ys: [-lim, lim] });
        const [ccx, ccy, cR] = ph ? [300, top + 2, 26] : [72, top + 54, 42];
        const C = polar(ccx, ccy, cR);
        const vals = range(0, 50, 2).map(n => [n, (-(r * r)) ** (n / 2)]);
        const mx = ph ? 16 + name.length * 7.6 + 14 : P.x0 + name.length * 7.6 + 14, my = (ph ? top : top + 6) - 5;
        const yTicks = ph ? [] : big ? [[117, '117'], [-117, `${M}117`]] : [[1, '1'], [-1, `${M}1`]];
        return step(i + 1, `raio ${fmt(r, r === 1 ? 0 : 1)}: ${note}`,
          text(ph ? 16 : P.x0, ph ? top : top + 6, name, { anchor: 'start', cls: 'k-name', style: 'font-size:14px' }),
          ok ? check(mx, my) : cross(mx, my),
          text(ph ? 16 : P.x1, ph ? top + 18 : top + 6, note, { anchor: ph ? 'start' : 'end', cls: 'k-tick' }),
          circle(ccx, ccy, cR, { cls: 'z6-rim' }), line(ccx - cR - 6, ccy, ccx + cR + 6, ccy, { cls: 'k-axis' }),
          poleX(...C(r, 90), 4.5), poleX(...C(r, 270), 4.5),
          axes(P, { xTicks: big ? [[0, 'n = 0'], [10, '10'], [20, '20'], [30, '30'], [40, '40'], [50, '50']] : [], yTicks }),
          vals.map(([n, v]) => stems(P, [[n, v]], { dot: ph ? 2.2 : 2.8 })),
          range(1, 49, 2).map(n => circle(P.X(n), P.Y(0), 1.2, { cls: 'k-stop' })));
      }),
      text(ph ? 16 : 170, L.H - 12, ph ? 'os polos aparecem ao lado de cada fileira' : 'ao lado, o par de polos: dentro, em cima ou fora do círculo', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const fig = (name, size, phone, title, desc, caption, body, notes) => ({
    name, w: 720, h: size, phone: { w: 360, h: phone }, title, desc, caption, steps: notes ? notes.length : 0, ...(notes && { notes }), css, eyebrow: 'Lição 6 · zeros e polos',
    body: (kk, L) => [inkHead(L.slug), body(L)],
  });

  return [
    fig('average', 330, 690, 'A média das vizinhas remove o apito',
      'Oito amostras do apito de 4.000 Hz alternam +1 e −1, e cada média de uma amostra com a anterior dá 0; num tom de 500 Hz, cada média é uma haste um pouco menor, o mesmo tom com meia amostra de atraso.',
      'Cada saída é a média de uma amostra com a anterior. No apito, as vizinhas se cancelam. O tom lento de 500 Hz quase não sente.',
      average, ['O apito entra: +1, −1, e assim por diante.', 'Cada par de vizinhas tem uma para cima e uma para baixo, então toda média dá 0.', 'Agora um tom de voz, de 500 Hz. As vizinhas dele são quase iguais.', 'O tom sai um pouco menor, com meia amostra de atraso.']),
    fig('wheel', 330, 540, 'Todo tom gira uma roda',
      'Pontos girando no sentido anti-horário 45, 90 e 180 graus por amostra, em 1.000, 2.000 e 4.000 Hz, com as paradas numeradas e a posição da esquerda para a direita lida em cada uma.',
      'Um tom é um ponto que gira 360° × tom ÷ 8.000 por amostra. A posição dele da esquerda para a direita em cada parada é a amostra.',
      wheelFig),
    fig('midpoint', 440, 320, 'A média é um ponto do meio',
      'O ponto de agora de 500 Hz e o de uma amostra antes ficam a 22,5 graus um do outro na borda; o ponto do meio está a 0,98 do centro e 11,25 graus atrás do ponto de agora, 2% para dentro da borda.',
      'A borda ampliada: a média de dois pontos é o ponto no meio do segmento entre eles. O vãozinho até a borda são os 2% que se perdem em 500 Hz.',
      midpoint),
    fig('radians', 390, 370, 'Radianos: um giro medido pelo caminho',
      'Um ponto dá uma volta numa roda de raio 1 enquanto um fio se desenrola numa régua; 45 graus é π/4 e 1.000 Hz, 90 graus é π/2 e 2.000 Hz, 180 graus é π e 4.000 Hz, e a volta completa é 2π, cerca de 6,28.',
      'Os mesmos giros, medidos com outra régua: quanto você anda numa borda de raio 1.',
      radians),
    fig('unit-circle', 400, 370, 'O círculo unitário: um lugar para cada tom',
      'Um ponto percorre a metade de cima de um círculo de raio 1, de 0 Hz na direita até 4.000 Hz na esquerda, deixando uma marca a cada 1.000 Hz, com 0, 45, 90, 135 e 180 graus; a metade de baixo, pontilhada, está vazia por enquanto.',
      'Cada tom ganha um endereço: onde o ponto dele vai parar depois de uma amostra. O ângulo é o giro do tom por amostra.',
      unitCircle, ['0 Hz fica na direita, 2.000 Hz no topo e 4.000 Hz na extrema esquerda.', 'Todos os outros tons se encaixam no meio, em ordem: aqui estão 1.000 e 3.000 Hz.']),
    fig('zero', 330, 470, 'A média tem um zero',
      'O filtro da média tem um zero em 4.000 Hz, à esquerda do círculo; 0 Hz está a 2,00 dele e 2.000 Hz está a 1,41, então de 2.000 Hz passa 1,41 ÷ 2, ou 71%.',
      'O quanto de um tom passa é a distância dele até o zero, comparada com 2, a distância de 0 Hz.',
      zeroFig),
    fig('j-turn', 330, 540, 'j é um quarto de volta',
      'A seta 1 dá um quarto de volta anti-horário até o j no topo, depois outro até o −1 na esquerda, então j × j = −1; o ponto a 45 graus na borda é 0,71 para a direita mais j vezes 0,71 para cima.',
      'Multiplicar por j gira a seta um quarto de volta no sentido anti-horário. Dois quartos de volta viram a seta para o outro lado.',
      jTurn, ['Comece pelo número 1, uma seta para a direita.', 'Vezes j: um quarto de volta, e você está em j.', 'Vezes j de novo: mais um quarto de volta, e você está em −1.', 'Todo ponto é um tanto para a direita, mais j vezes um tanto para cima.']),
    fig('multiply', 330, 640, 'Multiplicar pontos: os tamanhos se multiplicam, os ângulos se somam',
      '0,71 + 0,71j vezes ele mesmo tem tamanho 1 e ângulo 45 + 45 = 90 graus, o ponto j; 0,9j vezes ele mesmo tem tamanho 0,81 e ângulo 180 graus, −0,81.',
      'As setas tracejadas entram, e a cheia é o produto: os ângulos se empilham e os comprimentos se multiplicam.',
      multiply, ['Pegue 0,71 + 0,71j, a 45°, vezes ele mesmo: os ângulos somam 90°.', 'O comprimento é 1 × 1 = 1, então o produto é j.', 'Agora 0,9j, a 90°, vezes ele mesmo: os ângulos somam 180°.', 'O comprimento é 0,9 × 0,9 = 0,81, então o produto é −0,81.']),
    fig('spinning-arrow', 430, 660, 'O tom é uma seta que gira',
      'A seta de 1.000 Hz anda 45 graus por amostra; a sombra dela escreve as amostras 1,00; 0,71; 0,00; −0,71; −1,00; −0,71; 0,00; 0,71, e vezes j leva a seta de 45 para 135 graus.',
      'A sombra horizontal da seta que gira é a amostra que você lê na roda desde a lição 3.',
      spinning, ['Em n = 1, a seta de 1.000 Hz está em 45°, e a sombra dela marca 0,71.', 'Vá girando a seta, e as sombras escrevem o tom inteiro.', 'Uma multiplicação para treinar: vezes j soma 90° ao ângulo.']),
    fig('delay', 330, 470, 'Um atraso gira o ponto para trás',
      'O ponto de agora de 1.000 Hz e a cópia de uma amostra antes giram juntos, a cópia antiga sempre 45 graus atrás no sentido horário; o arco entre eles é vezes z elevado a menos um.',
      'A cópia de uma amostra antes fica um giro atrás do ponto de agora, no sentido horário.',
      delay, ['O ponto de agora de 1.000 Hz e o mesmo ponto uma amostra atrás.', 'Ir de agora até antes é vezes z⁻¹: o mesmo giro, ao contrário.']),
    fig('mirror-arrow', 360, 660, 'Um tom real são duas setas',
      'Duas setas de meio tamanho giram em sentidos opostos, uma na metade de cima e a seta espelhada na de baixo; somadas, ficam sempre no eixo horizontal, 0,71 em n = 1. Um zero na seta direta leva essa seta a 0, e a espelhada continua girando.',
      'Uma seta e a sua seta espelhada somam um tom real. Um zero em uma delas remove só aquela metade.',
      mirror, ['Duas setas de meio tamanho: uma gira no sentido anti-horário, e a espelhada, no horário.', 'Somadas ponta com cauda, elas caem no eixo horizontal: em n = 1, no 0,71.', 'Agora ponha um zero só no endereço da seta direta. Daquela seta não sobra nada.', 'A seta espelhada continua girando. Esse zero muda o tamanho e o giro dela (não desenhado aqui), mas não a remove.']),
    fig('dull', 350, 490, 'Zeros em ±j abafam 1.500 Hz',
      'Com zeros em j e −j, 1.500 Hz está a 0,39 e 1,96 deles, um produto de cerca de 0,76, contra 1,41 vezes 1,41, ou 2, para 0 Hz, então de 1.500 Hz passa 38%.',
      'Multiplique as distâncias até os dois zeros e compare com 0 Hz: de 1.500 Hz passa só 38%.',
      dull),
    fig('zero-pair', 344, 506, 'Um par de zeros em qualquer ângulo',
      'Pares de zeros em θ = π/4, π/2 e 3π/4, com pesos do meio −1,41, 0 e +1,41; o programa é y[n] = x[n] − 2cos θ x[n−1] + x[n−2], e θ = π/2 dá x[n] + x[n−2].',
      'Ponha o par no ângulo θ do apito e no espelho dele. O peso do meio do programa é −2cos θ.',
      zeroPair),
    fig('z-plane', 400, 570, 'O tamanho de H no plano inteiro',
      'Um relevo do tamanho de H: buracos nos zeros ±j na borda e picos em ±0,9j logo para dentro; um caminhante na borda, de 0 Hz a 4.000 Hz, fica perto de 1 e só desce a 0 em 2.000 Hz',
      'O tamanho de H desenhado como relevo, com a frente aberta bem no zero em j. Os tons só andam pela borda.',
      zPlane, ['Há buracos onde estão os zeros e picos onde estão os polos. Em 500 Hz o caminhante está no alto, e em 2.000 Hz está no buraco.', 'Ande a borda inteira: o caminho só afunda perto de 2.000 Hz.']),
    fig('feedback', 256, 560, 'Realimentação: o filtro ouve a si mesmo',
      'Diagrama de blocos de y[n] = 0,905 (x[n] + x[n−2]) − 0,81 y[n−2]: a entrada e a de duas amostras atrás são somadas e multiplicadas por 0,905, e a saída de duas amostras atrás, vezes −0,81, volta para a soma.',
      'O loop depois da soma é a realimentação: uma saída volta duas amostras mais tarde, vezes −0,81.',
      feedback, ['A entrada e a de duas amostras atrás se somam, e a soma é multiplicada por 0,905.', 'A saída espera duas amostras, é multiplicada por −0,81 e entra na conta de novo.']),
    fig('notch', 340, 270, 'Um polo ao lado do zero salva a voz',
      'O topo do círculo de perto: zero em 2.000 Hz e polo com raio 0,9 logo abaixo; 1.500 Hz está a 0,39 do zero e 0,38 do polo, então passa 97% (38% só com os zeros); de 1.900 Hz passa 60%, e 2.000 Hz é removido.',
      'Longe da fenda, as distâncias de um tom até o zero e até o polo quase se cancelam. Só perto de 2.000 Hz o zero ganha.',
      notchFig),
    fig('gain-curves', 340, 370, 'Três filtros, três curvas de ganho',
      'Ganho de 0 a 4.000 Hz: a média cai de 100% até 0 em 4.000 Hz (38% em 3.000 Hz), o filtro de duas atrás vai a 0 em 2.000 Hz, e o notch fica perto de 100%, menos numa queda estreita até 0 em 2.000 Hz (60% em 1.900 Hz).',
      'O notch remove 2.000 Hz e deixa passar quase todo o resto. O filtro de duas atrás leva junto o meio da voz.',
      gainCurves),
    fig('echo', 450, 590, 'O raio do polo: quanto do som sobrevive',
      'Um estalo passando só pelo loop: com polos de raio 0,9, o som cai a 0,5% na amostra 50; com raio 1, fica soando em ±1 para sempre; com raio 1,1, cresce até 117 na amostra 50, desenhado em outra escala.',
      'Só o loop da realimentação, com um estalo na entrada. Cada sobra é a anterior vezes −r².',
      echo, ['Polos dentro do círculo: o som vai sumindo.', 'Polos em cima do círculo: ele não some nunca.', 'Polos do lado de fora: ele cresce. Essa fileira precisa de outra escala, 117 vezes mais alta.']),
  ];
};
