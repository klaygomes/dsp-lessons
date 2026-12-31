import * as D from './dsp.mjs';

const CSS = `
.k-fig .l-pole { stroke: var(--ink); stroke-width: 1.3; fill: none; }
.k-fig .l-zero { stroke: var(--ink-soft); stroke-width: 2.6; stroke-dasharray: 8 3 2 3; fill: none; }
.k-fig .l-win { fill: var(--ink-soft); opacity: 0.16; }
.k-fig .l-win-edge { stroke: var(--ink-soft); stroke-width: 1.2; fill: none; }
.k-fig .l-sum { stroke: var(--accent); stroke-width: 4; fill: none; }
.k-fig .l-half { stroke: var(--ink-soft); stroke-width: 1.5; fill: none; }
.k-fig .l-ref { stroke: var(--ink-soft); stroke-width: 1.5; stroke-dasharray: 6 5; fill: none; }
.k-fig .l-ink { stroke: var(--ink); stroke-width: 2; fill: none; }
.k-fig .l-thin { stroke: var(--ink); stroke-width: 1.2; fill: none; }
.k-fig .l-soft { stroke: var(--ink-soft); stroke-width: 1; fill: none; }
.k-fig .l-env { stroke: var(--ink-soft); stroke-width: 2.2; fill: none; }
.k-fig .l-dot { stroke: var(--ink-soft); stroke-width: 2; stroke-dasharray: 0.5 5; stroke-linecap: round; fill: none; }
.k-fig .l-ap { stroke: var(--input); stroke-width: 2; fill: none; }
.k-fig .l-total { stroke: var(--accent); stroke-width: 2.5; fill: none; }
.k-fig .l-arc { stroke: var(--accent); stroke-width: 2.5; fill: none; }
.k-fig .l-m-ink { fill: var(--ink); }
.k-fig .l-m-hollow { fill: var(--paper); stroke: var(--ink); stroke-width: 1.5; }
.k-fig .l-m-soft { fill: var(--paper); stroke: var(--ink-soft); stroke-width: 1.5; }
.k-fig .l-m-ap { fill: var(--input); }
.k-fig .l-m-total { fill: var(--accent); }
.k-fig .l-x { stroke: var(--ink); stroke-width: 2.2; stroke-linecap: round; }
.k-fig .l-x-accent { stroke: var(--accent); stroke-width: 2.5; stroke-linecap: round; }
.k-fig .l-o { fill: var(--paper); stroke: var(--ink); stroke-width: 2; }
.k-fig .l-tri1 { fill: var(--paper-2); }
.k-fig .l-tri2 { fill: none; stroke: var(--ink); stroke-width: 2.4; stroke-linejoin: round; }
.k-fig .l-halo { fill: var(--paper); }
.k-fig .l-wedge { fill: var(--accent-soft); stroke: none; opacity: 0.8; }
.k-fig .l-bracket { stroke: var(--accent); stroke-width: 2; fill: none; }
.k-fig .l-bracket-input { stroke: var(--input); stroke-width: 2; fill: none; }
`;

export default k => {
  const dec = s => String(s).replace('.', ',');
  const { g, line, path, rect, circle, text, masked, plot, axes, band, stems, step, fmt, hz, cosd, sind, range } = k;
  const M = '−';
  const r2 = v => Math.round(v * 100) / 100;
  const poly = (pts, cls, o = {}) => path(pts.map(([x, y], i) => `${i ? 'L' : 'M'}${r2(x)} ${r2(y)}`).join(''), { cls, ...o });
  const fn = (P, f, a, b, cls, n = 300, o = {}) => poly(range(0, n).map(i => { const t = a + (b - a) * i / n; return [P.X(t), P.Y(f(t))]; }), cls, o);
  const mark = (shape, x, y, cls, s = 4.5) => shape === 'circle' ? circle(x, y, s, { cls })
    : shape === 'square' ? rect(x - s, y - s, 2 * s, 2 * s, { cls })
    : shape === 'triangle' ? path(`M${r2(x)} ${r2(y - s - 1)}L${r2(x + s + 1)} ${r2(y + s)}L${r2(x - s - 1)} ${r2(y + s)}Z`, { cls, fill: undefined })
    : path(`M${r2(x)} ${r2(y - s - 1)}L${r2(x + s + 1)} ${r2(y)}L${r2(x)} ${r2(y + s + 1)}L${r2(x - s - 1)} ${r2(y)}Z`, { cls, fill: undefined });
  const marks = (P, f, xs, shape, cls) => g({}, xs.map(t => mark(shape, P.X(t), P.Y(f(t)), cls)));
  const key = (x, y, items, { dx = 230, dy = 22, cols = items.length } = {}) => g({}, items.map(([lineCls, shape, mcls, label], i) => {
    const lx = x + (i % cols) * dx, ly = y + Math.floor(i / cols) * dy;
    return g({}, lineCls ? line(lx, ly - 4, lx + 28, ly - 4, { cls: lineCls }) : '', shape ? mark(shape, lx + 14, ly - 4, mcls, 4) : '', text(lx + 36, ly, label, { anchor: 'start', cls: 'k-label' }));
  }));
  const xmark = (x, y, cls = 'l-x', s = 6) => g({}, line(x - s, y - s, x + s, y + s, { cls }), line(x - s, y + s, x + s, y - s, { cls }));
  const omark = (x, y, cls = 'l-o', s = 6) => circle(x, y, s, { cls });
  const arc = (cx, cy, r, a0, a1, cls = 'l-arc') => {
    const p = a => [cx + r * cosd(a), cy - r * sind(a)], [x0, y0] = p(a0), [x1, y1] = p(a1);
    return path(`M${r2(x0)} ${r2(y0)}A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 0 : 1} ${r2(x1)} ${r2(y1)}`, { cls });
  };
  const turnHz = f => 360 * f / 8000;
  const N = D.notch, AP = D.allpass(0.65, 1200);
  const ph = f => D.phaseDeg(N, f);
  const gdN = f => D.gd(N, f), gdA = f => D.gd(AP, f);

  const smear = L => {
    const ph1 = L.phone;
    const bursts = ph1 ? [[1000, 4], [1800, 24], [1000, 44]] : [[1000, 4], [1800, 24], [1000, 44], [1800, 64]];
    const last = ph1 ? 76 : 94;
    const x0 = ph1 ? 20 : 40, w = L.W - x0 - (ph1 ? 20 : 30);
    const top = ph1 ? 78 : 86, bot = ph1 ? 232 : 220, amp = ph1 ? 30 : 34;
    const S = plot({ x: x0, y: top - amp, w, h: 2 * amp, xs: [0, last], ys: [-1, 1] });
    const R = plot({ x: x0, y: bot - amp, w, h: 2 * amp, xs: [0, last], ys: [-1, 1] });
    const px = w / last;
    const info = f => ({ shape: f === 1000 ? 0.31 : 3.24, wave: f === 1000 ? 0.20 : 0.56, gain: f === 1000 ? 0.987 : 0.701 });
    const env = (t, s) => { const u = t - s; if (u < 0 || u > 20) return 0; return Math.min(1, u / 2, (20 - u) / 2); };
    const envOut = (t, s, d) => { const u = t - s - d; if (u < 0) return 0; if (u <= 20) return Math.min(1, u / 2.5, (20 - u) / 2 + 0.25 * (d > 1)); return d > 1 ? 0.25 * Math.exp(-(u - 20) / 2.5) : 0; };
    const sent = ([f, s]) => fn(S, t => env(t, s) * cosd(turnHz(f) * (t - s)), s - 0.5, s + 20.5, 'k-line', 260);
    const recv = ([f, s]) => { const I = info(f); return fn(R, t => I.gain * envOut(t, s, I.shape) * cosd(turnHz(f) * (t - s - I.wave)), s, s + (f === 1000 ? 20.5 : 30), 'k-line', 340); };
    const ghost = ([, s]) => fn(R, t => env(t, s), s - 0.5, s + 20.5, 'l-ref', 80);
    const lows = bursts.filter(b => b[0] === 1000), highs = bursts.filter(b => b[0] === 1800);
    const h0 = highs[0][1], next = bursts.find(b => b[1] === h0 + 20)[1];
    const overlap = rect(R.X(next), R.y0 - 4, px * 3.6, R.h + 8, { fill: `url(#${L.slug}-hatch)`, cls: 'k-bar-hatch' });
    const bx = R.X(h0), by = R.y1 + 40, late = bx + 3.24 * px;
    const arrive = (d, dx = 0) => ({ k: 'move', dy: -24, dx, d, len: 1.4 });
    const big = ph1 ? 24 : 32, bigX = x0;
    return [
      text(x0, top - amp - 16, 'na ida: rajadas nítidas, em fila', { anchor: 'start', cls: 'k-name' }),
      text(x0, bot - amp - 18, 'na chegada', { anchor: 'start', cls: 'k-name' }),
      line(S.x0, top, S.x1, top, { cls: 'k-axis' }), line(R.x0, bot, R.x1, bot, { cls: 'k-axis' }),
      step(4, 'o borrão onde uma rajada atrasada cobre a seguinte', g({ anim: { k: 'in', d: 4.6 } }, overlap)),
      step(1, 'as rajadas enviadas, alternando 1.000 Hz e 1.800 Hz', g({}, bursts.map(sent),
        bursts.map(([f, s]) => text(S.X(s + 10), top + amp + 16, `${hz(f)} Hz`, { cls: 'k-tick' })))),
      step(2, 'as rajadas de 1.000 Hz chegam quase na hora',
        g({ anim: { k: 'in', d: 1, len: 0.5 } }, g({ anim: arrive(1) }, lows.map(recv)))),
      highs.map(ghost), lows.map(ghost),
      step(3, 'as rajadas de 1.800 Hz chegam atrasadas e invadem a rajada seguinte',
        g({ anim: { k: 'in', d: 2.5, len: 0.5 } }, g({ anim: arrive(2.5, -3.24 * px) }, highs.map(recv)))),
      step(4, 'as rajadas de 1.800 Hz, atrasadas além da tolerância do fax, borram a seguinte',
        g({ anim: { k: 'in', d: 4.6 } },
          bursts.map(([f, s]) => text(R.X(s + 10), R.y1 + 16, `${hz(f)} Hz`, { cls: 'k-tick' })),
          text(R.X(next) + px * 1.8, R.y0 - 10, 'borrão', { cls: 'k-note-accent' }))),
      text(x0, R.y1 + 44, ph1 ? 'tracejado: cada rajada na hora' : 'tracejado: onde cada rajada estaria se chegasse na hora', { anchor: 'start', cls: 'k-tick' }),
      ph1 ? g({}, text(x0, L.H - 30, 'ganho: 1.000 Hz 98,7%, 1.800 Hz 70,1%', { anchor: 'start', cls: 'k-label' }), text(x0, L.H - 12, 'todos os tons com volume de sobra', { anchor: 'start', cls: 'k-label' }))
        : text(L.W - 30, top - amp - 16, 'ganho: 1.000 Hz 98,7%, 1.800 Hz 70,1%', { anchor: 'end', cls: 'k-label' }),
    ];
  };

  const wheelPhase = L => {
    const ph1 = L.phone;
    const cx = ph1 ? 180 : 170, cy = ph1 ? 170 : 175, R = ph1 ? 100 : 112, aIn = 0, aOut = aIn - 45.5, gOut = 0.701;
    const at = (a, r) => [cx + r * cosd(a), cy - r * sind(a)];
    const [ix, iy] = at(aIn, R), [ox, oy] = at(aOut, R * gOut);
    const P = ph1 ? plot({ x: 40, y: 380, w: 290, h: 120, xs: [-0.6, 3.4], ys: [-1.15, 1.15] }) : plot({ x: 390, y: 90, w: 300, h: 160, xs: [-0.6, 3.4], ys: [-1.15, 1.15] });
    const w81 = t => cosd(81 * t), wOut = t => gOut * cosd(81 * t - 45.5);
    const by = P.y0 - 8;
    const [lx, ly] = at(-22.75, R * 0.56);
    return [
      line(cx - R - 14, cy, cx + R + 14, cy, { cls: 'k-axis' }),
      circle(cx, cy, R, { cls: 'k-wheel', fill: 'none' }),
      circle(cx, cy, R * gOut, { cls: 'l-soft' }),
      text(cx, cy + R + 26, '1.800 Hz: 81° por amostra, em n = 0', { cls: 'k-tick' }),
      text(cx, cy + R + 44, 'anel de dentro: tamanho da saída, 70,1%', { cls: 'k-tick' }),
      step(1, 'os pontos da entrada e da saída giram 81 graus por amostra no sentido anti-horário, o da saída 45,5 graus atrás',
        g({ anim: { k: 'turn', r0: `${4 * 81}deg`, steps: 5, d: 0, len: 4 }, style: `transform-origin:${cx}px ${cy}px` },
          line(cx, cy, ix, iy, { cls: 'l-ref' }), circle(ix, iy, 6, { cls: 'l-m-soft' }),
          line(cx, cy, ox, oy, { cls: 'k-line' }), circle(ox, oy, 6, { cls: 'l-m-ink' }),
          arc(cx, cy, R * 0.36, aOut, aIn))),
      text(ix - 4, iy - 14, 'entrada', { anchor: 'start', cls: 'k-label' }),
      text(ox + 10, oy + 16, 'saída', { anchor: 'start', cls: 'k-label' }),
      axes(P, { xTicks: [[0, 'n = 0'], [1, '1'], [2, '2'], [3, '3 amostras']], yTicks: [[1, '1'], [-1, `${M}1`]] }),
      fn(P, w81, -0.6, 3.4, 'l-ref'), fn(P, wOut, -0.6, 3.4, 'k-line'),
      range(0, 3).map(n => g({}, circle(P.X(n), P.Y(w81(n)), 4, { cls: 'l-m-soft' }), circle(P.X(n), P.Y(wOut(n)), 4, { cls: 'l-m-ink' }))),
      key(P.x0 - 30, P.y1 + 52, [['l-ref', 'circle', 'l-m-soft', 'entrada'], ['k-line', 'circle', 'l-m-ink', 'saída']], { dx: 130 }),
      step(2, 'a distância é de 45,5 graus: 45,5 dividido por 81 dá 0,56 amostra',
        g({ anim: { k: 'in', d: 4.2 } },
          text(lx + 4, ly + 4, '45,5°', { anchor: 'start', cls: 'k-num-accent' }),
          path(`M${r2(P.X(0))} ${by + 5}V${by}H${r2(P.X(0.562))}V${by + 5}`, { cls: 'l-bracket' }),
          text(P.X(0.562) + 8, by + 2, 'crista 0,56 amostra depois', { anchor: 'start', cls: 'k-num-accent' }),
          text(ph1 ? 180 : 540, L.H - 14, '45,5° ÷ 81° por amostra = 0,56 amostra', { cls: 'k-note' }))),
    ];
  };

  const phaseLines = L => {
    const ph1 = L.phone;
    const cx = ph1 ? 140 : 230, cy = ph1 ? 190 : 205, R = ph1 ? 118 : 150;
    const T = [cx + R * cosd(45), cy - R * sind(45)];
    const items = [
      { p: [cx, cy - 0.85 * R], pole: true, name: 'polo de cima', dir: -11.4 },
      { p: [cx, cy + 0.85 * R], pole: true, name: 'polo de baixo', dir: 65.6 },
      { p: [cx, cy - R], pole: false, name: 'zero do alto', dir: -22.5 },
      { p: [cx, cy + R], pole: false, name: 'zero de baixo', dir: 67.5 },
    ];
    const lab = (it, i) => it.pole ? text(it.p[0] - 12, it.p[1] + 4, 'polo', { anchor: 'end', cls: 'k-tick' }) : text(it.p[0], it.p[1] + (i === 2 ? -12 : 22), 'zero', { cls: 'k-tick' });
    const sx = ph1 ? 24 : 440, sy = ph1 ? 470 : 200;
    return [
      line(cx - R - 14, cy, cx + R + 14, cy, { cls: 'k-axis' }),
      circle(cx, cy, R, { cls: 'k-wheel', fill: 'none' }),
      items.map(it => line(it.p[0], it.p[1], it.p[0] + 30, it.p[1], { cls: 'l-soft' })),
      items.filter(it => !it.pole).map(it => line(it.p[0], it.p[1], T[0], T[1], { cls: 'l-zero' })),
      items.filter(it => it.pole).map(it => line(it.p[0], it.p[1], T[0], T[1], { cls: 'l-pole' })),
      items.map((it, i) => arc(it.p[0], it.p[1], [70, 40, 50, 26][i], Math.min(0, it.dir), Math.max(0, it.dir), 'l-arc')),
      text(cx + (ph1 ? 20 : 36), items[0].p[1] + (ph1 ? 30 : 38), '−11,4°', { anchor: 'start', cls: 'k-num-accent' }),
      text(cx - 14, items[1].p[1] - 22, '+65,6°', { anchor: 'end', cls: 'k-num-accent' }),
      text(cx + 46, items[2].p[1] - 6, '−22,5°', { anchor: 'start', cls: 'k-num-accent' }),
      text(cx + 30, items[3].p[1] + 16, '+67,5°', { anchor: 'start', cls: 'k-num-accent' }),
      items.map(it => it.pole ? xmark(it.p[0], it.p[1]) : omark(it.p[0], it.p[1])),
      items.map(lab),
      circle(T[0], T[1], 6, { cls: 'l-m-total' }),
      text(T[0] + 12, T[1] - 8, '1.000 Hz', { anchor: 'start', cls: 'k-label' }),
      g({}, items.map((it, i) => text(sx, sy - 100 + i * 20, `${it.name}: ${it.dir > 0 ? '+' : M}${dec(Math.abs(it.dir).toFixed(1))}°, conta ${it.pole ? '+' : M}`, { anchor: 'start', cls: 'k-label' }))),
      text(sx, sy, `polos:  ${M}11,4° + 65,6° = 54,2°`, { anchor: 'start', cls: 'k-num' }),
      text(sx, sy + 24, `zeros:  ${M}22,5° + 67,5° = 45,0°`, { anchor: 'start', cls: 'k-num' }),
      text(sx, sy + 56, 'fase = 54,2° − 45,0° = 9,2°', { anchor: 'start', cls: 'k-num-accent' }),
      text(sx, sy + 80, 'riscos curtos: apontam para 0°', { anchor: 'start', cls: 'k-tick' }),
      text(sx, sy + 96, 'ângulos no sentido anti-horário', { anchor: 'start', cls: 'k-tick' }),
      text(sx, sy + 112, 'arcos âmbar: cada direção', { anchor: 'start', cls: 'k-tick' }),
      key(sx, sy + 144, [['l-pole', null, null, '× polo: o segmento conta com mais'], ['l-zero', null, null, '○ zero: o segmento conta com menos']], { cols: 1 }),
    ];
  };

  const linearPhase = L => {
    const ph1 = L.phone;
    const P = ph1 ? plot({ x: 50, y: 40, w: 290, h: 300, xs: [0, 2000], ys: [0, 290] }) : plot({ x: 62, y: 40, w: 455, h: 260, xs: [0, 2000], ys: [0, 290] });
    const dl = f => 3 * turnHz(f), av = f => 0.5 * turnHz(f);
    return [
      axes(P, { xTicks: [[0, '0'], [500, '500'], [1000, '1.000'], [1500, '1.500'], [2000, '2.000']], yTicks: [[0, '0°'], [90, '90°'], [180, '180°'], [270, '270°']], xTitle: 'tom, Hz', yTitle: 'fase, graus', zero: false }),
      fn(P, dl, 0, 2000, 'l-ink'), marks(P, dl, [500, 1000, 2000], 'square', 'l-m-ink'),
      fn(P, av, 0, 2000, 'l-dot'), marks(P, av, [500, 1000, 1500, 2000], 'circle', 'l-m-soft'),
      fn(P, ph, 0, 1995, 'l-total', 400), marks(P, ph, [1000, 1250, 1500, 1650, 1750, 1800], 'triangle', 'l-m-total'),
      masked(P.X(ph1 ? 760 : 900), P.Y(dl(ph1 ? 760 : 900)) - 16, ph1 ? 'atraso de 3' : 'atraso puro de 3 amostras', { anchor: 'end', cls: 'k-label' }),
      ph1 ? '' : masked(P.X(1300), P.Y(av(1300)) - 14, 'média de duas', { anchor: 'end', cls: 'k-label' }),
      ph1 ? '' : text(P.x1 + 10, P.Y(270) + 4, 'reta: o mesmo', { anchor: 'start', cls: 'k-note' }),
      ph1 ? '' : text(P.x1 + 10, P.Y(270) + 24, 'atraso para todos', { anchor: 'start', cls: 'k-note' }),
      ph1 ? '' : text(P.x1 + 10, P.Y(45) + 4, 'reta: 0,5 amostra', { anchor: 'start', cls: 'k-tick' }),
      ph1 ? '' : text(P.x1 + 10, P.Y(88) + 4, 'o notch entorta', { anchor: 'start', cls: 'k-note-accent' }),
      ph1 ? text(P.x0, L.H - 64, 'retas: mesmo atraso para todo tom', { anchor: 'start', cls: 'k-note' }) : '',
      key(ph1 ? 20 : 70, L.H - (ph1 ? 30 : 18), [['l-ink', 'square', 'l-m-ink', ph1 ? 'atraso, 3' : 'atraso: 3 amostras'], ['l-dot', 'circle', 'l-m-soft', ph1 ? 'média' : 'média: 0,5 amostra'], ['l-total', 'triangle', 'l-m-total', 'o notch']], ph1 ? { dx: 112 } : { dx: 190 }),
    ];
  };

  const burstTones = L => {
    const ph1 = L.phone;
    const hann = (n, Ln) => (n < 0 || n > Ln ? 0 : 0.5 - 0.5 * Math.cos(2 * Math.PI * n / Ln));
    const spec = Ln => { const S = f => { let re = 0, im = 0; for (let n = 0; n < Ln; n++) { const a = 2 * Math.PI * (f - 1800) * n / 8000, w = hann(n + 0.5, Ln); re += w * Math.cos(a); im += w * Math.sin(a); } return Math.hypot(re, im); }; const s0 = S(1800); return range(1300, 2300, 50).map(f => [f, S(f) / s0]); };
    const row = (y, Ln, widthText, i) => {
      const B = ph1 ? plot({ x: 40, y, w: 290, h: 90, xs: [0, 64], ys: [-1.1, 1.1] }) : plot({ x: 50, y, w: 290, h: 110, xs: [0, 64], ys: [-1.1, 1.1] });
      const C = ph1 ? plot({ x: 40, y: y + 150, w: 290, h: 80, xs: [1250, 2350], ys: [0, 1.1] }) : plot({ x: 420, y, w: 270, h: 110, xs: [1250, 2350], ys: [0, 1.1] });
      const s0 = 32 - Ln / 2, burst = t => hann(t - s0, Ln) * cosd(81 * (t - s0));
      const bars = spec(Ln).filter(([, v]) => v > 0.01);
      const bw = ph1 ? 4 : 5;
      const ttl = text(B.x0, B.y0 - 12, `rajada de ${Ln} amostras`, { anchor: 'start', cls: 'k-name' });
      const burstG = fn(B, burst, 0, 64, 'k-line', 400);
      const clusterG = g({}, bars.map(([f, v]) => rect(C.X(f) - bw / 2, C.Y(v), bw, C.Y(0) - C.Y(v), { cls: f === 1800 ? 'k-bar-accent' : 'k-bar' })));
      const clusterTitle = g({}, text(C.x0, C.y0 - 12, 'os tons dela', { anchor: 'start', cls: 'k-name' }),
        line(B.x0, B.Y(0), B.x1, B.Y(0), { cls: 'k-axis' }), line(C.x0, C.Y(0), C.x1, C.Y(0), { cls: 'k-axis' }),
        text(B.x1, B.y1 + 18, '64 amostras', { anchor: 'end', cls: 'k-tick' }), text(B.x0, B.y1 + 18, '0', { anchor: 'start', cls: 'k-tick' }),
        [1300, 1800, 2300].map(f => text(C.X(f), C.y1 + 18, f === 2300 ? '2.300 Hz' : hz(f), { cls: 'k-tick' })),
        text(C.x1, C.y0 - 12, widthText, { anchor: 'end', cls: 'k-label' }));
      return { B, C, ttl, burstG, clusterG, clusterTitle };
    };
    const A = row(60, 60, 'na metade: 270 Hz', 0);
    const Bq = row(ph1 ? 400 : 250, 30, 'na metade: 530 Hz', 1);
    const origin = P => `transform-origin:${r2((P.x0 + P.x1) / 2)}px ${r2(P.Y(0))}px`;
    const originC = C => `transform-origin:${r2(C.X(1800))}px ${r2(C.Y(0))}px`;
    return [
      Bq.ttl, Bq.clusterTitle, Bq.burstG,
      step(1, 'uma rajada de 60 amostras em 1.800 Hz é feita de uma turma estreita de tons em volta de 1.800 Hz', g({}, A.ttl, A.burstG, A.clusterTitle, A.clusterG)),
      step(2, 'a rajada de 30 amostras tem uma turma mais larga', g({ anim: { k: 'in', d: 1.2 } }, Bq.clusterG)),
      text(ph1 ? 20 : 360, L.H - 12, ph1 ? 'rajada curta: turma mais larga' : 'uma rajada mais curta precisa de mais tons vizinhos', { anchor: ph1 ? 'start' : 'middle', cls: 'k-note' }),
      text(ph1 ? 20 : 360, L.H - 36, 'barra âmbar: 1.800 Hz, o tom da rajada', { anchor: ph1 ? 'start' : 'middle', cls: 'k-tick' }),
    ];
  };

  const catchUp = L => {
    const ph1 = L.phone;
    const R = ph1 ? 50 : 62;
    const w1 = ph1 ? [90, 96] : [104, 116], w2 = ph1 ? [270, 96] : [104, 330];
    const lo = 1560, hi = 1645;
    const Pin = ph1 ? plot({ x: 30, y: 250, w: 310, h: 150, xs: [lo, hi], ys: [-2.1, 2.1] }) : plot({ x: 230, y: 50, w: 460, h: 150, xs: [lo, hi], ys: [-2.1, 2.1] });
    const Pout = ph1 ? plot({ x: 30, y: 500, w: 310, h: 150, xs: [lo, hi], ys: [-2.1, 2.1] }) : plot({ x: 230, y: 262, w: 460, h: 150, xs: [lo, hi], ys: [-2.1, 2.1] });
    const sIn = n => cosd(76.5 * n) + cosd(81 * n), eIn = n => 2 * Math.abs(cosd(2.25 * n));
    const g1 = 0.8304, g2 = 0.7011, p1 = 33.863, p2 = 45.488;
    const sOut = n => g1 * cosd(76.5 * n - p1) + g2 * cosd(81 * n - p2);
    const eOut = n => Math.hypot(g1 * cosd(-p1) + g2 * cosd(4.5 * n - p2), g1 * sind(-p1) + g2 * sind(4.5 * n - p2));
    const wheelAt = ([cx, cy], a1, a2, anim, title, r1 = 1, r2 = 1, ring = 8.5) => {
      const at = (a, f) => [cx + f * R * cosd(a), cy - f * R * sind(a)], [x1, y1] = at(a1, r1), [x2, y2] = at(a2, r2);
      const dots = (kid, step) => anim ? g({ anim: { k: 'turn', r0: `${7 * step}deg`, steps: 8, d: 0, len: 3 }, style: `transform-origin:${cx}px ${cy}px` }, kid) : kid;
      return g({}, line(cx - R - 8, cy, cx + R + 8, cy, { cls: 'k-axis' }), circle(cx, cy, R, { cls: 'k-wheel', fill: 'none' }),
        dots(g({}, line(cx, cy, x1, y1, { cls: 'l-soft' }), circle(x1, y1, ring, { cls: 'l-m-hollow' })), 76.5),
        dots(g({}, line(cx, cy, x2, y2, { cls: 'k-line' }), circle(x2, y2, 5, { cls: 'l-m-ink' })), 81),
        title.map((t, i) => text(cx, cy + R + 22 + i * 16, t, { cls: 'k-tick' })));
    };
    const row = (P, s, e, waveCls, label) => g({},
      line(P.x0, P.Y(0), P.x1, P.Y(0), { cls: 'k-axis' }),
      fn(P, s, lo, hi, waveCls, 900),
      fn(P, e, lo, hi, 'l-env', 300),
      text(P.x0, P.y0 - 10, label, { anchor: 'start', cls: 'k-name' }),
      [1560, 1580, 1600, 1620, 1640].map(n => text(P.X(n), P.y1 + 18, hz(n), { cls: 'k-tick' })));
    const px = Pin.w / (hi - lo), outPeak = 1602.583, outTop = eOut(outPeak);
    const before = (P, ring = true) => g({}, line(P.X(1600), P.y0 - 2, P.X(1600), P.y1 - 4, { cls: 'l-ref' }), ring ? circle(P.X(1600), P.Y(2), 5, { cls: 'l-m-hollow' }) : '');
    return [
      step(1, 'na mesma roda, o ponto de 1.800 Hz ganha 4,5 graus por amostra do ponto de 1.700 Hz e se alinha com ele na amostra 1.600',
        wheelAt(w1, 0, 0, true, ['entrada, amostra 1.600:', 'os pontos se alinham'])),
      row(Pin, sIn, eIn, 'l-ref', 'entrada: 1.700 Hz + 1.800 Hz'),
      step(2, 'a soma cresce; o pico da onda de volume está na amostra 1.600',
        g({ anim: { k: 'in', d: 3.2 } }, before(Pin),
          text(Pin.X(1600) + 8, Pin.y0 + 2, 'pico, 1.600', { anchor: 'start', cls: 'k-label' }))),
      step(3, 'depois do notch, o ponto de 1.800 Hz fica 11,6 graus mais para trás',
        g({ anim: { k: 'in', d: 4.4 } }, wheelAt(w2, -p1, -p2, false, ['saída: o de 1.800 Hz', 'fica 11,6° mais atrás'], g1, g2, 5),
          row(Pout, sOut, eOut, 'k-line', 'saída, depois do notch'), arc(w2[0], w2[1], R * 0.4, -p2, -p1),
          text(w2[0] + R * 0.72 * cosd(-98), w2[1] - R * 0.72 * sind(-98), '11,6°', { anchor: 'middle', cls: 'k-num-accent' }))),
      step(4, 'o pico da onda de volume escorrega 2,58 amostras, mas as ondinhas andam só cerca de meia amostra',
        g({ anim: { k: 'in', d: 5.4 } }, before(Pout, false),
          text(Pout.x0, Pout.y1 + 36, ph1 ? 'ondinhas: cerca de 0,5 amostra' : 'as ondinhas de dentro andam só cerca de 0,5 amostra', { anchor: 'start', cls: 'k-label' })),
        g({ anim: { k: 'in', d: 5.4 } }, g({ anim: { k: 'move', dx: -2.583 * px, d: 6, len: 2 } },
          line(Pout.X(outPeak), Pout.y0 - 2, Pout.X(outPeak), Pout.y1 - 4, { cls: 'l-total' }), mark('diamond', Pout.X(outPeak), Pout.Y(outTop), 'l-m-total', 5),
          text(Pout.X(outPeak) + 8, Pout.y0 + 2, ph1 ? '2,58 amostras depois' : 'pico: 2,58 amostras atrasado', { anchor: 'start', cls: 'k-num-accent' }),
          text(ph1 ? 20 : 230, L.H - 30, '11,6° ÷ 4,5° por amostra = 2,58 amostras', { anchor: 'start', cls: 'k-note' })))),
      text(ph1 ? 20 : 230, L.H - 10, ph1 ? 'tracejado: o pico antes, 1.600' : 'tracejado: o pico antes do notch, em 1.600', { anchor: 'start', cls: 'k-tick' }),
      key(ph1 ? 20 : 30, ph1 ? 214 : 456, [[null, 'circle', 'l-m-hollow', '1.700 Hz'], [null, 'circle', 'l-m-ink', '1.800 Hz']], { dx: ph1 ? 110 : 96, cols: 2 }),
    ];
  };

  const groupDelay = L => {
    const ph1 = L.phone;
    const P = ph1 ? plot({ x: 46, y: 40, w: 280, h: 280, xs: [1000, 1900], ys: [0, 70] }) : plot({ x: 70, y: 40, w: 600, h: 280, xs: [1000, 1900], ys: [0, 70] });
    const lineThrough = (f0, p0, s, a, b, cls, o) => fn(P, f => p0 + s * (turnHz(f) - turnHz(f0)), a, b, cls, 2, o);
    const sec = (a, b) => { const s = (ph(b) - ph(a)) / (turnHz(b) - turnHz(a)); return lineThrough(a, ph(a), s, Math.max(1000, a - 140), Math.min(1900, b + 120), 'l-soft'); };
    const t1750 = gdN(1750);
    return [
      axes(P, { xTicks: [[1000, '1.000'], [1300, '1.300'], [1600, '1.600'], [1900, '1.900 Hz']], yTicks: [[0, '0°'], [20, '20°'], [40, '40°'], [60, '60°']], yTitle: 'fase na saída do notch', zero: false }),
      step(1, 'a curva de fase do notch de 1.000 a 1.900 Hz', fn(P, ph, 1000, 1900, 'l-ink', 300)),
      step(2, 'uma reta pelos pontos de 1.700 e 1.800 Hz: 11,6 graus por 4,5 graus dá 2,58 amostras',
        g({ anim: { k: 'in', d: 1 } }, sec(1700, 1800),
          mark('circle', P.X(1700), P.Y(ph(1700)), 'l-m-hollow'), mark('circle', P.X(1800), P.Y(ph(1800)), 'l-m-hollow'),
          masked(P.X(ph1 ? 1680 : 1690), P.Y(ph1 ? 44 : 38), '11,6° ÷ 4,5° = 2,58 amostras', { anchor: 'end', cls: 'k-label' }))),
      step(3, 'os dois tons se aproximam e a reta se inclina',
        g({ anim: { k: 'in', d: 2 } }, [[1720, 1780], [1735, 1765]].map(([a, b]) => g({}, sec(a, b), mark('circle', P.X(a), P.Y(ph(a)), 'l-m-hollow', 3), mark('circle', P.X(b), P.Y(ph(b)), 'l-m-hollow', 3))))),
      step(4, 'ela encosta na curva em 1.750 Hz: inclinação de 2,56 amostras, o atraso de grupo',
        g({ anim: { k: 'in', d: 4.2 } }, lineThrough(1750, ph(1750), t1750, 1590, 1900, 'l-total'), mark('diamond', P.X(1750), P.Y(ph(1750)), 'l-m-total'),
          masked(P.X(ph1 ? 1890 : 1640), P.Y(ph1 ? 12 : 16), ph1 ? '2,56 amostras em 1.750' : '2,56 amostras em 1.750 Hz', { anchor: ph1 ? 'end' : 'start', cls: 'k-num-accent' }))),
      step(5, 'perto de 1.000 Hz, a reta por 1.000 e 1.100 Hz é quase deitada: 1,5 por 4,5 dá 0,34 amostra',
        g({ anim: { k: 'in', d: 5.2 } }, lineThrough(1000, ph(1000), (ph(1100) - ph(1000)) / 4.5, 1000, 1140, 'l-thin'),
          mark('square', P.X(1000), P.Y(ph(1000)), 'l-m-ink', 3.5), mark('square', P.X(1100), P.Y(ph(1100)), 'l-m-ink', 3.5),
          masked(P.X(1015), P.Y(3), '1,53° ÷ 4,5° = 0,34 amostra', { anchor: 'start', cls: 'k-label' }))),
      text(ph1 ? 20 : P.X(1030), ph1 ? L.H - 46 : P.Y(62), 'fase íngreme, rajada atrasada', { anchor: 'start', cls: 'k-note' }),
      text(ph1 ? 20 : P.X(1030), ph1 ? L.H - 26 : P.Y(62) + 22, ph1 ? '4,5°: o giro a mais por amostra' : '4,5°: o que um tom 100 Hz acima gira a mais por amostra', { anchor: 'start', cls: 'k-tick' }),
      ph1 ? text(20, L.H - 10, 'de um tom 100 Hz acima', { anchor: 'start', cls: 'k-tick' }) : '',
    ];
  };

  const symmetry = L => {
    const ph1 = L.phone;
    const P = ph1 ? plot({ x: 30, y: 80, w: 300, h: 110, xs: [-0.6, 2.6], ys: [0, 0.65] }) : plot({ x: 30, y: 80, w: 300, h: 150, xs: [-0.6, 2.6], ys: [0, 0.65] });
    const cx = ph1 ? 180 : 540, cy = ph1 ? 400 : 175, R = ph1 ? 88 : 100;
    const at = a => [cx + R * cosd(a), cy - R * sind(a)];
    const top = P.y0 - 22;
    const pairArrow = (from, to) => { const x = P.X(to) + (from < to ? -6 : 6); return k.arrow(L.slug, [[P.X(from), P.Y(0.5) - 24], [P.X(from), top], [x, top], [x, P.Y(0) - 26]]); };
    const [mx, my] = at(90), [fx, fy] = at(135), [ox, oy] = at(45);
    const two = (x, y, a, b, anchor) => g({}, text(x, y, a, { anchor, cls: 'k-label' }), text(x, y + 16, b, { anchor, cls: 'k-tick' }));
    return [
      text(P.x0, P.y0 - 60, 'pesos 1/2, 0, 1/2', { anchor: 'start', cls: 'k-name' }),
      line(P.x0, P.Y(0), P.x1, P.Y(0), { cls: 'k-axis' }),
      stems(P, [[0, 0.5], [1, 0], [2, 0.5]], { labels: v => (v ? '1/2' : '0') }),
      pairArrow(0, 1), pairArrow(2, 1),
      text(P.X(1), top - 14, 'pares em volta do meio', { cls: 'k-tick' }),
      [[0, 'input[n]'], [1, 'input[n − 1]'], [2, 'input[n − 2]']].map(([n, s]) => text(P.X(n), P.y1 + 20, s, { cls: 'k-tick' })),
      text(P.X(1), P.y1 + 38, 'o meio', { cls: 'k-label' }),
      line(cx - R - 12, cy, cx + R + 12, cy, { cls: 'k-axis' }), circle(cx, cy, R, { cls: 'k-wheel', fill: 'none' }),
      line(cx, cy, fx, fy, { cls: 'l-soft' }), line(cx, cy, ox, oy, { cls: 'l-soft' }),
      circle(fx, fy, 5, { cls: 'l-m-hollow' }), circle(ox, oy, 5, { cls: 'l-m-hollow' }), circle(mx, my, 6, { cls: 'l-m-ink' }),
      k.vectors(L.slug, [cx, cy], [[R * 0.5 * cosd(135), R * 0.5 * sind(135)], [R * 0.5 * cosd(45), R * 0.5 * sind(45)]], { cls: 'l-half' }),
      k.arrow(L.slug, [[cx, cy], [cx, cy - 0.707 * R + 6]], { tone: 'accent', cls: 'l-sum' }),
      two(fx - 10, fy - 10, 'input[n]', '45° à frente', 'end'),
      two(ox + 10, oy - 10, 'input[n − 2]', '45° atrás', 'start'),
      text(mx, my - 14, 'o ponto do meio', { cls: 'k-label' }),
      text(cx, cy + R + 24, 'as duas metades, ponta com ponta: 0,71,', { cls: 'k-num-accent' }),
      text(cx, cy + R + 42, 'na direção do ponto do meio (1.000 Hz)', { cls: 'k-tick' }),
      text(ph1 ? 180 : 360, L.H - 12, ph1 ? 'os pares se equilibram no meio' : 'os pares se equilibram no meio: uma amostra de atraso em todo tom', { cls: 'k-note' }),
    ];
  };

  const apGeom = (cx, cy, R) => {
    const pole = [cx + 0.65 * R * cosd(54), cy - 0.65 * R * sind(54)], zero = [cx + R / 0.65 * cosd(54), cy - R / 0.65 * sind(54)];
    const mpole = [pole[0], 2 * cy - pole[1]], mzero = [zero[0], 2 * cy - zero[1]];
    const tone = a => [cx + R * cosd(a), cy - R * sind(a)];
    return { pole, zero, mpole, mzero, tone };
  };

  const allPass = L => {
    const ph1 = L.phone;
    const cx = ph1 ? 150 : 180, cy = ph1 ? 210 : 222, R = ph1 ? 92 : 120;
    const G = apGeom(cx, cy, R);
    const pos = [[45, '1.000 Hz'], [90, '2.000 Hz'], [135, '3.000 Hz']];
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) / R;
    const T2 = G.tone(90);
    const tx = ph1 ? 24 : 400, ty = ph1 ? 420 : 110;
    const halo = ([x, y]) => circle(x, y, 8, { cls: 'l-halo' });
    return [
      step(4, 'dois triângulos de mesmo formato: centro, polo, tom e centro, tom, zero; lados de 0,65 para 1 e de 1 para 1,54',
        g({ anim: { k: 'in', d: 4 } },
          path(`M${cx} ${cy}L${r2(G.pole[0])} ${r2(G.pole[1])}L${r2(T2[0])} ${r2(T2[1])}Z`, { cls: 'l-tri1' }),
          path(`M${cx} ${cy}L${r2(T2[0])} ${r2(T2[1])}L${r2(G.zero[0])} ${r2(G.zero[1])}Z`, { cls: 'l-tri2' }),
          text(tx, ty + 112, 'em 2.000 Hz, triângulos de mesmo formato:', { anchor: 'start', cls: 'k-label' }),
          text(tx, ty + 132, ph1 ? 'cheio: centro, polo, tom, 0,65 : 1' : 'cheio: centro, polo, tom; lados 0,65 : 1', { anchor: 'start', cls: 'k-label' }),
          text(tx, ty + 152, ph1 ? 'contorno: centro, tom, zero, 1 : 1,54' : 'contorno: centro, tom, zero; lados 1 : 1,54', { anchor: 'start', cls: 'k-label' }))),
      line(cx - R - 14, cy, cx + R + 70, cy, { cls: 'k-axis' }),
      circle(cx, cy, R, { cls: 'k-wheel', fill: 'none' }),
      line(cx, cy, G.zero[0], G.zero[1], { cls: 'l-soft' }), line(cx, cy, G.mzero[0], G.mzero[1], { cls: 'l-soft' }),
      pos.map(([a, name], i) => {
        const T = G.tone(a), dz = dist(T, G.zero), dp = dist(T, G.pole);
        return step(i + 1, `em ${name}: a distância até o zero é ${fmt(dz)}, até o polo ${fmt(dp)}, proporção 1,54`,
          g({ anim: { k: 'in', d: i * 1.3, len: 0.8 } },
            line(G.zero[0], G.zero[1], T[0], T[1], { cls: 'l-zero' }), line(G.pole[0], G.pole[1], T[0], T[1], { cls: 'l-pole' }),
            circle(T[0], T[1], 5.5, { cls: 'l-m-total' }),
            text(T[0] + (a > 100 ? -10 : a > 60 ? -8 : 14), T[1] + (a > 60 ? -12 : 6), name, { anchor: a > 60 ? 'end' : 'start', cls: 'k-tick' }),
            text(tx, ty + 30 + i * 24, `${name}`, { anchor: 'start', cls: 'k-num' }),
            text(tx + (ph1 ? 90 : 100), ty + 30 + i * 24, `${fmt(dz)} ÷ ${fmt(dp)} = 1,54`, { anchor: 'start', cls: 'k-num-accent' })));
      }),
      [G.pole, G.mpole].map(halo), xmark(...G.pole), omark(...G.zero), xmark(...G.mpole), omark(...G.mzero),
      masked(G.pole[0] + 12, G.pole[1] + 18, 'polo 0,65', { anchor: 'start', cls: 'k-label', size: 11 }),
      text(G.mpole[0] + 12, G.mpole[1] + 4, 'polo', { anchor: 'start', cls: 'k-tick' }),
      text(G.zero[0] + 12, G.zero[1] + 4, ph1 ? 'zero 1,54' : 'zero 1,54, em 54°', { anchor: 'start', cls: 'k-label' }),
      text(G.mzero[0] + 12, G.mzero[1] + 4, ph1 ? 'par espelhado' : 'par espelhado, −54°', { anchor: 'start', cls: 'k-label' }),
      text(tx, ty, 'distância ao zero ÷ ao polo', { anchor: 'start', cls: 'k-name' }),
      key(tx, ty + (ph1 ? 186 : 196), [['l-pole', null, null, 'segmento que sai do polo'], ['l-zero', null, null, 'segmento que sai do zero']], { cols: 1 }),
    ];
  };

  const swing = L => {
    const ph1 = L.phone;
    const scale = ph1 ? 250 : 262;
    const panel = (x0, y0, a, b, title, sp, sz, i) => {
      const X = u => x0 + (u + 0.12) * scale, Y = v => y0 + (1.32 - v) * scale;
      const p = [0.65 * cosd(54), 0.65 * sind(54)], z = [cosd(54) / 0.65, sind(54) / 0.65];
      const P = [X(p[0]), Y(p[1])], Z = [X(z[0]), Y(z[1])];
      const T = d => [X(cosd(d)), Y(sind(d))];
      const ang = (o, t) => Math.atan2(-(t[1] - o[1]), t[0] - o[0]) * 180 / Math.PI;
      const ta = T(a), tb = T(b);
      const rimPts = range(30, 100, 1).map(d => T(d)).filter(([x, y]) => x >= x0 - 2 && y >= y0 - 2);
      const apA = ang(P, ta), apB = ang(P, tb), azA = ang(Z, ta), azB = ang(Z, tb);
      return {
        base: g({}, text(x0, y0 - 14, title, { anchor: 'start', cls: 'k-name' }), poly(rimPts, 'k-wheel'), xmark(...P), omark(...Z),
          text(P[0] + 12, P[1] + 4, 'polo', { anchor: 'start', cls: 'k-tick' }), text(Z[0] + 12, Z[1] + 4, 'zero', { anchor: 'start', cls: 'k-tick' }),
          (() => { const d = i ? 50 : 40, rx = X(1.06 * cosd(d)), ry = Y(1.06 * sind(d)); return text(rx + 4, ry + 4, ph1 ? 'círculo' : 'círculo unitário', { anchor: 'start', cls: 'k-tick' }); })()),
        lines: g({}, line(P[0], P[1], ta[0], ta[1], { cls: 'l-pole' }), line(P[0], P[1], tb[0], tb[1], { cls: 'l-pole' }),
          line(Z[0], Z[1], ta[0], ta[1], { cls: 'l-zero' }), line(Z[0], Z[1], tb[0], tb[1], { cls: 'l-zero' }),
          circle(ta[0], ta[1], 4.5, { cls: 'l-m-hollow' }), circle(tb[0], tb[1], 4.5, { cls: 'l-m-total' })),
        moving: g({}, path(`M${r2(P[0])} ${r2(P[1])}L${r2(ta[0])} ${r2(ta[1])}L${r2(tb[0])} ${r2(tb[1])}Z`, { cls: 'l-wedge' }),
          path(`M${r2(Z[0])} ${r2(Z[1])}L${r2(ta[0])} ${r2(ta[1])}L${r2(tb[0])} ${r2(tb[1])}Z`, { cls: 'l-wedge' }),
          line(P[0], P[1], ta[0], ta[1], { cls: 'l-pole' }), line(P[0], P[1], tb[0], tb[1], { cls: 'l-pole' }),
          line(Z[0], Z[1], ta[0], ta[1], { cls: 'l-zero' }), line(Z[0], Z[1], tb[0], tb[1], { cls: 'l-zero' }),
          circle(ta[0], ta[1], 4.5, { cls: 'l-m-hollow' }), circle(tb[0], tb[1], 4.5, { cls: 'l-m-total' }),
          arc(P[0], P[1], 70, Math.min(apA, apB), Math.max(apA, apB)), arc(Z[0], Z[1], 90, Math.min(azA, azB), Math.max(azA, azB)),
          text(P[0] - 8, P[1] + 24, `segmento do polo: vira ${sp}`, { anchor: 'start', cls: 'k-num-accent' }),
          (() => { const mx = (Z[0] + (ta[0] + tb[0]) / 2) / 2, my = (Z[1] + (ta[1] + tb[1]) / 2) / 2; return i ? text(x0, y0 + 8, `segmento do zero: ${sz}, ao contrário`, { anchor: 'start', cls: 'k-num-accent' }) : text(mx + 14, my, ph1 ? `zero: ${sz},` : `zero: ${sz},`, { anchor: 'start', cls: 'k-num-accent' }); })(),
          i ? '' : text((Z[0] + (ta[0] + tb[0]) / 2) / 2 + 14, (Z[1] + (ta[1] + tb[1]) / 2) / 2 + 16, 'ao contrário', { anchor: 'start', cls: 'k-num-accent' })),
      };
    };
    const A = panel(ph1 ? 14 : 20, 50, 51.75, 56.25, 'perto do polo: 1.150 a 1.250 Hz', '12,8°', '8,3°', 0);
    const B = panel(ph1 ? 14 : 380, ph1 ? 380 : 50, 78.75, 83.25, 'longe: 1.750 a 1.850 Hz', '7,2°', '2,7°', 1);
    return [
      A.base, B.base, B.lines,
      step(1, 'perto de 1.200 Hz, quando o tom anda 100 Hz, o segmento do polo vira 12,8 graus e o do zero 8,3 graus ao contrário', A.moving),
      step(2, 'perto de 1.800 Hz, os mesmos 100 Hz viram o segmento do polo só 7,2 graus e o do zero 2,7 graus', B.moving),
      text(ph1 ? 14 : 20, L.H - 12, ph1 ? 'perto do polo, os segmentos viram muito' : 'a cada 100 Hz: perto do polo os segmentos viram muito; longe, quase nada', { anchor: 'start', cls: 'k-note' }),
      key(ph1 ? 14 : 20, L.H - 40, [[null, 'circle', 'l-m-hollow', 'o tom'], [null, 'circle', 'l-m-total', '100 Hz acima']], { dx: 150 }),
    ];
  };

  const delayFix = L => {
    const ph1 = L.phone;
    const P = ph1 ? plot({ x: 46, y: 40, w: 280, h: 300, xs: [1000, 1800], ys: [0, 6.6] }) : plot({ x: 60, y: 40, w: 430, h: 280, xs: [1000, 1800], ys: [0, 6.6] });
    const tot = f => gdN(f) + gdA(f), pts = [1000, 1200, 1500, 1600, 1650, 1800];
    const lo = 4.72;
    return [
      rect(P.x0, P.Y(lo + 1.5), P.w, P.Y(lo - 0.04) - P.Y(lo + 1.5), { cls: 'l-win' }),
      line(P.x0, P.Y(lo + 1.5), P.x1, P.Y(lo + 1.5), { cls: 'l-win-edge' }), line(P.x0, P.Y(lo - 0.04), P.x1, P.Y(lo - 0.04), { cls: 'l-win-edge' }),
      axes(P, { xTicks: [[1000, '1.000'], [1200, '1.200'], [1400, '1.400'], [1600, '1.600'], [1800, '1.800 Hz']], yTicks: [[0, '0'], [2, '2'], [4, '4'], [6, '6']], yTitle: 'atraso de grupo, amostras', zero: false }),
      fn(P, gdN, 1000, 1800, 'l-ref'), marks(P, gdN, pts, 'circle', 'l-m-soft'),
      fn(P, gdA, 1000, 1800, 'l-ap'), marks(P, gdA, pts, 'square', 'l-m-ap'),
      fn(P, tot, 1000, 1800, 'l-total'), marks(P, tot, pts, 'diamond', 'l-m-total'),
      masked(P.X(1300), P.Y(6.22) - 6, ph1 ? 'sombra: tolerância, 1,5 amostra' : 'sombra: tolerância do fax, 1,5 amostra (4,72 a 6,22)', { anchor: 'middle', cls: 'k-label', size: 11 }),
      ph1 ? '' : text(P.x1 + 12, P.Y(5.67) + 4, 'os dois: 4,72 a 5,67', { anchor: 'start', cls: 'k-num-accent' }),
      ph1 ? '' : text(P.x1 + 12, P.Y(3.24) + 4, 'notch: 0,31 a 3,24', { anchor: 'start', cls: 'k-label' }),
      ph1 ? '' : text(P.x1 + 12, P.Y(2.43) + 4, 'passa-tudo: 2,43', { anchor: 'start', cls: 'k-label' }),
      masked(P.X(1200), P.Y(5.03) + (ph1 ? 90 : 48), 'pico do passa-tudo: 5,03', { cls: 'k-label', size: 11 }),
      key(ph1 ? 20 : 60, L.H - (ph1 ? 40 : 14), [['l-ref', 'circle', 'l-m-soft', 'só o notch'], ['l-ap', 'square', 'l-m-ap', 'o passa-tudo'], ['l-total', 'diamond', 'l-m-total', 'os dois juntos']], ph1 ? { cols: 2, dx: 160 } : { dx: 170 }),
    ];
  };

  const minPhase = L => {
    const ph1 = L.phone;
    const A = ph1 ? plot({ x: 40, y: 70, w: 130, h: 110, xs: [-0.6, 1.6], ys: [-0.8, 1.4] }) : plot({ x: 60, y: 76, w: 180, h: 110, xs: [-0.6, 1.6], ys: [-0.8, 1.4] });
    const B = ph1 ? plot({ x: 210, y: 70, w: 130, h: 110, xs: [-0.6, 1.6], ys: [-0.8, 1.4] }) : plot({ x: 60, y: 286, w: 180, h: 110, xs: [-0.6, 1.6], ys: [-0.8, 1.4] });
    const Gp = ph1 ? plot({ x: 50, y: 290, w: 270, h: 160, xs: [0, 4000], ys: [0, 1.7] }) : plot({ x: 360, y: 76, w: 310, h: 220, xs: [0, 4000], ys: [0, 1.7] });
    const gain = f => Math.sqrt(1.25 - Math.cos(D.W(f)));
    const pair = (P, vals, title, sub) => g({}, text(P.x0 - 20, P.y0 - 38, title, { anchor: 'start', cls: 'k-name' }), text(P.x0 - 20, P.y0 - 22, sub, { anchor: 'start', cls: 'k-tick' }),
      line(P.x0, P.Y(0), P.x1, P.Y(0), { cls: 'k-axis' }),
      vals.map((v, n) => stems(P, [[n, v]], { cls: v === 1 ? 'k-stem-accent' : 'k-stem', labels: x => fmt(x, 1) })),
      [0, 1].map(n => text(P.X(n), P.y1 + 30, `n = ${n}`, { cls: 'k-tick' })));
    return [
      pair(A, [1, -0.5], 'A: grande na frente', 'zero em 0,5, dentro'),
      pair(B, [-0.5, 1], 'B: grande depois', 'zero em 2, fora'),
      axes(Gp, { xTicks: [[0, '0'], [2000, '2.000'], [4000, '4.000 Hz']], yTicks: [[0, '0'], [0.5, '0,5'], [1, '1'], [1.5, '1,5']], yTitle: 'ganho', zero: false }),
      fn(Gp, gain, 0, 4000, 'l-ink'), marks(Gp, gain, range(0, 4000, 500), 'circle', 'l-m-hollow'),
      [[0, '0,5'], [2000, '1,12'], [4000, '1,5']].map(([f, s]) => text(Gp.X(f) + (f === 4000 ? -8 : 8), Gp.Y(gain(f)) + (f === 2000 ? 20 : -10), s, { anchor: f === 4000 ? 'end' : 'start', cls: 'k-num' })),
      key(Gp.x0, Gp.y1 + 44, [['l-ink', null, null, 'A'], [null, 'circle', 'l-m-hollow', 'B, na mesma curva']], { dx: 80 }),
      text(ph1 ? 180 : 150, L.H - 12, 'mesmos ganhos; o som de A vem antes', { cls: 'k-note' }),
    ];
  };

  const inverse = L => {
    const ph1 = L.phone;
    const cx = ph1 ? 120 : 130, cy = ph1 ? 150 : 150, R = 70;
    const p = [cx + 1.54 * R * cosd(54), cy - 1.54 * R * sind(54)], z = [cx + 0.65 * R * cosd(54), cy - 0.65 * R * sind(54)];
    const P = ph1 ? plot({ x: 40, y: 300, w: 290, h: 150, xs: [-0.5, 9.5], ys: [-55, 55] }) : plot({ x: 330, y: 50, w: 360, h: 190, xs: [-0.5, 9.5], ys: [-55, 55] });
    const h = n => 1.54 ** n * cosd(54 * n);
    return [
      line(cx - R - 12, cy, cx + R + 60, cy, { cls: 'k-axis' }), circle(cx, cy, R, { cls: 'k-wheel', fill: 'none' }),
      line(cx, cy, p[0], p[1], { cls: 'l-soft' }),
      xmark(...p, 'l-x-accent', 7), omark(...z),
      text(p[0] + 12, p[1] + 4, 'polo em 1,54, fora', { anchor: 'start', cls: 'k-num-accent' }),
      text(z[0] - 10, z[1] + 4, 'zero 0,65', { anchor: 'end', cls: 'k-tick' }),
      text(cx, cy + R + 28, 'o passa-tudo ao contrário', { cls: 'k-tick' }),
      line(P.x0, P.Y(0), P.x1, P.Y(0), { cls: 'k-axis' }),
      fn(P, n => 1.54 ** n, 0, 9.3, 'l-soft', 100), fn(P, n => -(1.54 ** n), 0, 9.3, 'l-soft', 100),
      stems(P, range(0, 9).map(n => [n, h(n)]), { cls: 'k-stem-accent', dot: 3.5 }),
      text(P.x0, P.y1 + 36, 'curvas finas: ×1,54 a cada amostra', { anchor: 'start', cls: 'k-tick' }),
      [0, 4, 8].map(n => text(P.X(n), P.y1 + 18, n ? String(n) : 'n = 0', { cls: 'k-tick' })),
      text(P.x0, P.y0 - 12, 'o som cresce: instável', { anchor: 'start', cls: 'k-name' }),
    ];
  };

  const fig = (name, h, ph, title, desc, caption, body, steps = 0, notes) => ({ name, w: 720, h, phone: { w: 360, h: ph }, title, desc, caption, steps, ...(notes && { notes }), css: CSS, eyebrow: 'Lição 8 · fase e atraso', body: (kk, L) => body(L) });

  return [
    fig('smear', 330, 390, 'As rajadas chegam fora do horário',
      'Rajadas de fax alternando 1.000 Hz e 1.800 Hz, na ida e na chegada. As de 1.000 Hz chegam quase na hora; as de 1.800 Hz chegam atrasadas e invadem a rajada seguinte. Ganhos de 98,7% e 70,1%.',
      'Um esboço com rajadas bem curtas, para os atrasos aparecerem.', smear, 4, ['Estas são as rajadas saindo do fax do cartório.', 'As rajadas de 1.000 Hz chegam quase na hora.', 'As de 1.800 Hz chegam atrasadas. O tracejado mostra onde elas estariam se chegassem na hora.', 'Agora o rabo atrasado fica em cima da rajada seguinte. Essa sobreposição é o borrão.']),
    fig('wheel-phase', 370, 610, 'Fase: o ponto da saída fica atrás do da entrada',
      'Um tom de 1.800 Hz na roda, girando 81 graus por amostra. O ponto da saída, numa roda encolhida para 70,1%, fica 45,5 graus atrás do ponto da entrada, no sentido horário. Embaixo, a crista das ondinhas de saída chega 0,56 amostra depois da crista das de entrada.',
      'Em 1.800 Hz, o notch encolhe a roda para 70,1% (o ganho) e puxa o ponto 45,5° para trás (a fase): 45,5° ÷ 81° = 0,56 amostra de atraso.', wheelPhase, 2, ['Os dois pontos giram 81° por amostra. A roda da saída é menor, e o ponto dela vem atrás.', 'A distância é de 45,5°, então as ondinhas atrasam 45,5 ÷ 81 = 0,56 amostra.']),
    fig('phase-lines', 410, 680, 'A fase tirada dos segmentos',
      'O círculo unitário com os polos do notch em 0,85, bem para cima e bem para baixo, e zeros no alto e embaixo do círculo. De cada um sai um segmento até o ponto de 1.000 Hz, em 45 graus. Os segmentos dos polos apontam para menos 11,4 e mais 65,6 graus e contam com mais; os dos zeros, para menos 22,5 e mais 67,5 e contam com menos. A fase é de 9,2 graus.',
      'Fase = soma das direções dos segmentos dos polos, menos a soma das direções dos segmentos dos zeros: 54,2° − 45,0° = 9,2° em 1.000 Hz.', phaseLines),
    fig('linear-phase', 400, 500, 'Fase reta é atraso igual',
      'Fase contra tom, de 0 a 2.000 Hz. O atraso de 3 amostras é uma reta íngreme que chega a 270 graus, a média de duas amostras é uma reta suave que chega a 45 graus, e o notch vai se arrastando e dispara para cima perto de 2.000 Hz.',
      'Uma fase que é uma reta passando pelo zero é fase linear: todos os tons com o mesmo atraso. A do notch não é reta.', linearPhase),
    fig('burst-tones', 450, 720, 'Uma rajada é feita de muitos tons vizinhos',
      'Uma rajada de fax em 1.800 Hz, primeiro com 60 amostras e depois com 30, crescendo e sumindo. Ao lado ou embaixo de cada uma, os tons de que ela é feita, em barras que são mais altas em 1.800 Hz; na metade do tamanho máximo, a turma da rajada de 60 amostras tem 270 Hz de largura, e a da rajada de 30, 530 Hz.',
      'Ligar e desligar um tom traz os vizinhos dele junto. Quanto mais curta a rajada, mais larga a turma de tons.', burstTones, 2, ['Uma rajada de 60 amostras é uma turma estreita de tons em volta de 1.800 Hz.', 'Corte a rajada pela metade, e a turma de tons dela fica mais ou menos duas vezes mais larga.']),
    fig('catch-up', 530, 760, 'Dois tons, uma onda de volume e o notch',
      'Dois pontos na mesma roda, 1.700 e 1.800 Hz, se alinham na amostra 1.600, onde a soma deles chega ao pico. Depois do notch, o ponto de 1.800 Hz fica 11,6 graus mais para trás; ele ganha 4,5 graus por amostra, então o pico da onda de volume chega 2,58 amostras atrasado, mas as ondinhas de dentro andam só cerca de meia amostra.',
      'Antes e depois do notch. Avance passo a passo e compare quanto as ondinhas andam com quanto anda o pico da onda de volume.', catchUp, 4, ['Na amostra 1.600, os pontos de 1.700 e 1.800 Hz apontam para o mesmo lado.', 'Por isso é ali que a soma chega ao pico.', 'O notch puxa o ponto de 1.800 Hz 11,6° mais para trás que o outro.', 'O ponto mais rápido precisa recuperar primeiro: o pico da onda de volume chega 2,58 amostras atrasado.']),
    fig('group-delay', 360, 450, 'O atraso de grupo é a inclinação da fase',
      'A fase do notch de 1.000 a 1.900 Hz. A reta por 1.700 e 1.800 Hz tem inclinação de 11,6 por 4,5, ou 2,58 amostras. Quando os tons se aproximam, ela encosta na curva em 1.750 Hz, 2,56 amostras. A reta por 1.000 e 1.100 Hz é quase deitada, 0,34 amostra.',
      'Quanto mais íngreme a subida da fase, mais atrasada chega uma rajada ali. Essa inclinação é o atraso de grupo.', groupDelay, 5, ['Esta é a fase do notch de 1.000 a 1.900 Hz.', 'A reta por 1.700 e 1.800 Hz sobe 11,6° em 4,5° de giro: 2,58 amostras.', 'Aproxime os dois tons, e a reta se inclina um pouco.', 'Em um tom só, ela apenas encosta na curva: 2,56 amostras em 1.750 Hz.', 'Perto de 1.000 Hz, a reta é quase deitada: 0,34 amostra.']),
    fig('symmetry', 360, 590, 'Pesos simétricos se equilibram no meio',
      'Os pesos 1/2, 0, 1/2 como três hastes, com setas que ligam cada um de fora ao meio. Numa roda de 1.000 Hz, a amostra mais nova está 45 graus à frente do ponto do meio e a mais velha 45 graus atrás; as metades delas, uma na ponta da outra, apontam exatamente para o ponto do meio, com tamanho 0,71.',
      'Os pares se equilibram na amostra do meio: uma amostra de atraso em todo tom.', symmetry),
    fig('all-pass', 440, 640, 'Um passa-tudo mantém a mesma proporção em todo lugar',
      'Círculo unitário com um polo de raio 0,65 e um zero em 1,54 na reta de 54 graus, e o par espelhado em menos 54 graus. Em 1.000, 2.000 e 3.000 Hz, a distância até o zero dividida pela distância até o polo é 1,54. Dois triângulos sombreados, centro, polo e tom e centro, tom e zero, têm o mesmo formato.',
      'Onde quer que o tom esteja, a distância até o zero é 1,54 vez a distância até o polo, então o passa-tudo deixa passar todos os tons com 100%.', allPass, 4, ['Em 1.000 Hz, a distância ao zero dividida pela distância ao polo é 1,54.', 'Em 2.000 Hz, as duas distâncias mudam, mas a proporção continua 1,54.', 'Em 3.000 Hz, 1,54 outra vez.', 'O motivo é que os dois triângulos têm o mesmo formato.']),
    fig('swing', 420, 760, 'Os segmentos viram mais depressa perto do polo',
      'Dois closes do polo e do zero de cima do passa-tudo. Quando o tom anda 100 Hz perto de 1.200 Hz, o segmento do polo vira 12,8 graus e o do zero 8,3 graus ao contrário. Perto de 1.800 Hz, o mesmo passo vira os segmentos 7,2 e 2,7 graus.',
      'É como a sua cabeça quando um carro passa: os segmentos viram muito quando o tom passa perto do polo, e quase nada quando ele está longe.', swing, 2, ['Perto do polo, 100 Hz de tom viram o segmento dele 12,8°, e o do zero 8,3° ao contrário.', 'Longe do polo, os mesmos 100 Hz viram os segmentos só 7,2° e 2,7°.']),
    fig('delay-fix', 400, 500, 'O passa-tudo completa onde o notch está adiantado',
      'Atraso de grupo de 1.000 a 1.800 Hz. O do notch sobe de 0,31 a 3,24 amostras. O do passa-tudo é um morro com pico de 5,03 perto de 1.200 Hz, que desce até 2,43. Juntos, vão de 4,72 a 5,67 amostras, dentro de uma tolerância de 1,5 amostra.',
      'O passa-tudo segura os tons de baixo da faixa, e assim a linha inteira cabe na tolerância de 1,5 amostra do fax: de 4,72 a 5,67 amostras.', delayFix),
    fig('minimum-phase', 470, 580, 'Mesmos ganhos, horários diferentes',
      'O filtro A responde a um estalo com 1 e depois menos 0,5; o filtro B, com menos 0,5 e depois 1. As curvas de ganho são idênticas: 0,5 em 0 Hz, 1,12 em 2.000 Hz, 1,5 em 4.000 Hz.',
      'Os ganhos são iguais, mas o som de A vem antes. A, com o zero dentro, é de fase mínima.', minPhase),
    fig('inverse', 290, 510, 'Rodar o passa-tudo ao contrário é instável',
      'O passa-tudo invertido tem um polo em 1,54, fora do círculo unitário. O resto de som dele cresce a cada amostra.',
      'Troque os polos do passa-tudo pelos zeros, e o zero em 1,54 vira um polo fora do círculo: o resto de som cresce em vez de sumir.', inverse),
  ];
};
