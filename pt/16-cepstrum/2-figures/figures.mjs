export default k => {
  const { g, line, path, rect, circle, text, plot, axes, curve, stems, step, fmt, hz, cosd, sind, range } = k;
  const M = '−';
  const r2 = v => Math.round(v * 100) / 100;
  const FS = 8000;
  const gainAt = (f, D, a = 0.5) => { const w = 2 * Math.PI * f / FS; return Math.hypot(1 + a * Math.cos(w * D), a * Math.sin(w * D)); };
  const logGain = (f, D, a = 0.5) => Math.log(gainAt(f, D, a));

  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let len = 2; len <= n; len <<= 1) {
      const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a);
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let j = 0; j < len / 2; j++) {
          const p = i + j, q = p + len / 2, tr = re[q] * cr - im[q] * ci, ti = re[q] * ci + im[q] * cr;
          re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti;
          const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
        }
      }
    }
  }
  const cepstrumOfLog = logs => { const re = Float64Array.from(logs), im = new Float64Array(logs.length); fft(re, im); return re.map(v => v / logs.length); };
  const pureEchoCepstrum = (N, D, a = 0.5) => cepstrumOfLog(Array.from({ length: N }, (_, kk) => logGain(kk * FS / N, D, a)));
  const argmaxFrom = (c, lo, hi) => { let b = lo; for (let q = lo; q < hi; q++) if (c[q] > c[b]) b = q; return b; };

  const SIM = (() => {
    let seed = 1;
    const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 - 0.5; };
    const N = 8192, D = 1200, hop = N / 2, blocks = 8, L = N + (blocks - 1) * hop;
    let turn = 0;
    const src = Float64Array.from({ length: L }, (_, n) => {
      turn += (125 + 40 * Math.sin(2 * Math.PI * n / 11000) + 20 * Math.sin(2 * Math.PI * n / 4100)) / FS;
      let buzz = 0;
      if (turn >= 1) { turn -= 1; buzz = 1; }
      return (n % 2600 < 1700 ? 1 : 0.02) * (buzz + 0.15 * rnd());
    });
    const reson = (x, f) => { const th = 2 * Math.PI * f / FS, y = new Float64Array(x.length); for (let n = 0; n < x.length; n++) y[n] = x[n] + 2 * 0.95 * Math.cos(th) * (n > 0 ? y[n - 1] : 0) - 0.95 * 0.95 * (n > 1 ? y[n - 2] : 0); return y; };
    const voice = reson(reson(src, 700), 1200);
    const heard = voice.map((s, n) => s + (n >= D ? 0.5 * voice[n - D] : 0));
    const logsOf = start => {
      const re = new Float64Array(N), im = new Float64Array(N);
      for (let n = 0; n < N; n++) re[n] = heard[start + n] * (0.5 - 0.5 * Math.cos(2 * Math.PI * n / N));
      fft(re, im);
      const size = re.map((_, kk) => Math.hypot(re[kk], im[kk]));
      const top = size.reduce((m, v) => Math.max(m, v), 0);
      return size.map(v => Math.log(Math.max(v, top * 1e-6)));
    };
    const all = range(0, blocks - 1).map(b => logsOf(b * hop));
    const logs = all[0].map((_, kk) => all.reduce((s, l) => s + l[kk], 0) / blocks);
    const c = cepstrumOfLog(logs), one = cepstrumOfLog(all[0]);
    const peak = argmaxFrom(c, 100, N / 2);
    const rest = list => range(100, N / 2 - 1).reduce((m, q) => (Math.abs(q - 1200) > 3 ? Math.max(m, list[q]) : m), 0);
    return { voice, heard, logs, c, one, peak, next: rest(c), oneNext: rest(one), N };
  })();

  const pure = { 1024: argmaxFrom(pureEchoCepstrum(1024, 1200), 1, 512), 2048: argmaxFrom(pureEchoCepstrum(2048, 1200), 1, 1024), 8192: argmaxFrom(pureEchoCepstrum(8192, 1200), 1, 4096) };
  const LIST = range(0, 15).map(kk => logGain(kk * 500, 4));
  const LIST_C = cepstrumOfLog(LIST);
  const checks = [
    [fmt(gainAt(500, 4)), '1,12'], [fmt(gainAt(1000, 4)), '0,50'], [fmt(gainAt(2000, 4)), '1,50'],
    [fmt(LIST[0]), '0,41'], [fmt(LIST[1]), '0,11'], [fmt(LIST[2]), '−0,69'],
    [fmt(LIST_C[4]), '0,27'], [fmt(LIST_C[8]), '−0,13'], [fmt(LIST_C[12]), '0,27'], [fmt(LIST_C[4] * 16), '4,39'],
    [String(pure[1024]), '176'], [String(pure[2048]), '848'], [String(pure[8192]), '1200'],
    [String(SIM.peak), '1200'],
    [fmt(Math.log(150) - Math.log(50)), '1,10'],
  ];
  checks.forEach(([got, want]) => { if (got !== want) throw new Error(`figure number ${got}, sheet says ${want}`); });
  if (SIM.next > 0.45 * SIM.c[1200] || SIM.oneNext < 1.5 * SIM.next) throw new Error(`voice bumps ${SIM.oneNext} and ${SIM.next} against ${SIM.c[1200]}`);
  console.log('cepstrum', fmt(SIM.c[1200]), fmt(SIM.one[1200]), fmt(SIM.c[2400]), 'bumps', fmt(SIM.oneNext), fmt(SIM.next));

  const CSS = `
.k-fig .c-copy { stroke: var(--ink); stroke-width: 1.8; stroke-dasharray: 4 3; fill: none; }
.k-fig .c-copy-dot { fill: var(--paper); stroke: var(--ink); stroke-width: 1.5; }
.k-fig .c-dash { stroke: var(--ink); stroke-width: 1.6; stroke-dasharray: 6 4; fill: none; }
.k-fig .c-dot-line { stroke: var(--ink); stroke-width: 2; stroke-dasharray: 0.5 4; stroke-linecap: round; fill: none; }
.k-fig .c-dashdot { stroke: var(--ink); stroke-width: 1.4; stroke-dasharray: 8 3 1.5 3; fill: none; }
.k-fig .c-ref { stroke: var(--ink-soft); stroke-width: 1.5; stroke-dasharray: 6 4; fill: none; }
.k-fig .c-orig { stroke: var(--ink); stroke-width: 2.4; stroke-linecap: round; }
.k-fig .c-echo { stroke: var(--ink); stroke-width: 2.2; stroke-dasharray: 5 3; }
.k-fig .c-sum { stroke: var(--accent); stroke-width: 2.8; stroke-linecap: round; }
.k-fig .c-head { fill: var(--ink); }
.k-fig .c-head-open { fill: var(--paper); stroke: var(--ink); stroke-width: 1.5; stroke-linejoin: round; }
.k-fig .c-head-accent { fill: var(--accent); }
.k-fig .c-shade { fill: var(--paper-2); }
.k-fig .c-ring { fill: none; stroke: var(--ink-soft); stroke-width: 1; }
.k-fig .c-tone-dot { fill: var(--ink); }
.k-fig .c-echo-dot { fill: var(--paper); stroke: var(--ink); stroke-width: 2; }
.k-fig .c-block { fill: none; stroke: var(--ink-soft); stroke-width: 1.5; stroke-dasharray: 5 3; }
.k-fig .c-bar-ref { fill: var(--paper); stroke: var(--ink); stroke-width: 1.5; stroke-dasharray: 4 2; }
.k-fig .c-env { fill: var(--ink); stroke: var(--ink); stroke-width: 0.6; }
.k-fig .c-env-line { stroke: var(--ink); stroke-width: 1; fill: none; }
.k-fig .c-bracket { stroke: var(--ink-soft); stroke-width: 1.3; fill: none; }
.k-fig .c-bracket-accent { stroke: var(--accent); stroke-width: 1.8; fill: none; }
.k-fig .c-tick { stroke: var(--ink); stroke-width: 1.3; }
.k-fig .c-arc { stroke: var(--ink-soft); stroke-width: 1.2; fill: none; }
.k-fig .c-small { font-family: var(--font-mono); font-size: 10px; fill: var(--ink-soft); }
`;

  const head = (x1, y1, x2, y2, len, half) => {
    const d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    const bx = x2 - ux * len, by = y2 - uy * len;
    return { bx, by, pts: `${r2(x2)},${r2(y2)} ${r2(bx - uy * half)},${r2(by + ux * half)} ${r2(bx + uy * half)},${r2(by - ux * half)}` };
  };
  const LINE = { orig: 'c-orig', echo: 'c-echo', sum: 'c-sum' };
  const HEAD = { orig: 'c-head', echo: 'c-head-open', sum: 'c-head-accent' };
  const vec = (x1, y1, x2, y2, kind = 'orig', o = {}) => {
    const h = head(x1, y1, x2, y2, 11, 5.5);
    return g(o, line(x1, y1, h.bx, h.by, { cls: LINE[kind] }), `<polygon class="${HEAD[kind]}" points="${h.pts}"/>`);
  };
  const keyLine = (x, y, kind, label, o = {}) => {
    const w = o.w ?? 26;
    const mark = kind === 'stem' ? g({}, line(x + 9, y + 3, x + 9, y - 11, { cls: 'k-stem' }), circle(x + 9, y - 11, 3.5, { cls: 'k-stem-dot' }))
      : kind === 'stem-copy' ? g({}, line(x + 9, y + 3, x + 9, y - 11, { cls: 'c-copy' }), circle(x + 9, y - 11, 3.5, { cls: 'c-copy-dot' }))
      : kind === 'stem-soft' ? g({}, line(x + 9, y + 3, x + 9, y - 11, { cls: 'k-stem-soft' }), circle(x + 9, y - 11, 3.5, { cls: 'k-stem-soft-dot' }))
      : kind === 'stem-accent' ? g({}, line(x + 9, y + 3, x + 9, y - 11, { cls: 'k-stem-accent' }), circle(x + 9, y - 11, 3.5, { cls: 'k-stem-accent-dot' }))
      : kind === 'bar' ? rect(x, y - 10, 18, 13, { cls: 'k-bar' })
      : kind === 'bar-accent' ? rect(x, y - 10, 18, 13, { cls: 'k-bar-accent' })
      : kind === 'bar-ref' ? rect(x, y - 10, 18, 13, { cls: 'c-bar-ref' })
      : kind === 'block' ? rect(x, y - 10, 18, 13, { cls: 'c-block' })
      : kind === 'tone-dot' ? circle(x + 9, y - 4, 5, { cls: 'c-tone-dot' })
      : kind === 'echo-dot' ? circle(x + 9, y - 4, 5, { cls: 'c-echo-dot' })
      : ['orig', 'echo', 'sum'].includes(kind) ? vec(x, y - 4, x + w, y - 4, kind)
      : line(x, y - 4, x + w, y - 4, { cls: kind });
    const dx = ['stem', 'stem-copy', 'stem-soft', 'stem-accent', 'bar', 'bar-accent', 'bar-ref', 'block', 'tone-dot', 'echo-dot'].includes(kind) ? 26 : w + 8;
    return g({}, mark, text(x + dx, y, label, { anchor: 'start', cls: 'k-label' }));
  };
  const hzTicks = list => list.map(f => [f, hz(f)]);
  const pathOf = (P, pts) => pts.map(([x, v], i) => `${i ? 'L' : 'M'}${r2(P.X(x))} ${r2(P.Y(v))}`).join('');
  const envelope = (P, xs, ys, { clip = [-Infinity, Infinity], px = 1 } = {}) => {
    const cols = new Map();
    xs.forEach((x, i) => {
      if (x < P.xs[0] || x > P.xs[1]) return;
      const c = Math.round((P.X(x) - P.x0) / px), v = Math.min(clip[1], Math.max(clip[0], ys[i])), e = cols.get(c);
      cols.set(c, e ? [Math.min(e[0], v), Math.max(e[1], v)] : [v, v]);
    });
    const keys = [...cols.keys()].sort((a, b) => a - b);
    const lo = keys.map(c => [P.x0 + c * px, P.Y(cols.get(c)[0])]), hi = keys.map(c => [P.x0 + c * px, P.Y(cols.get(c)[1])]);
    const d = hi.map(([x, y], i) => `${i ? 'L' : 'M'}${r2(x)} ${r2(y)}`).join('') + lo.reverse().map(([x, y]) => `L${r2(x)} ${r2(y + 0.6)}`).join('') + 'Z';
    return path(d, { cls: 'c-env' });
  };
  const bracket = (x, y1, y2, cls = 'c-bracket', w = 5) => path(`M${r2(x - w)} ${r2(y1)}L${r2(x)} ${r2(y1)}L${r2(x)} ${r2(y2)}L${r2(x - w)} ${r2(y2)}`, { cls });
  const turnAt = (cx, cy, r0, o = {}) => ({ anim: { k: 'turn', r0: `${r0}deg`, steps: 24, ...o }, style: `transform-origin:${r2(cx)}px ${r2(cy)}px` });

  const echoSamples = L => {
    const ph = L.phone;
    const ns = range(0, 11);
    const cols = [
      { f: 2000, title: '2.000 Hz', out: 'da amostra 4 em diante: 1,5' },
      { f: 1000, title: '1.000 Hz', out: 'da amostra 4 em diante: 0,5' },
    ];
    const rowLabels = ph ? ['o tom', '0,5 × a amostra 4 antes', 'a soma'] : ['o tom', '0,5 × a amostra 4 antes', 'a soma'];
    const column = (c, i) => {
      const x0 = ph ? 40 : (i ? 420 : 60), w = ph ? 300 : 270, top = ph ? 36 + i * 330 : 36;
      const gap = ph ? 86 : 92, h = ph ? 52 : 58;
      const rows = [0, 1, 2].map(r => plot({ x: x0, y: top + 22 + r * gap, w, h, xs: [-0.6, 11.6], ys: [-1.7, 1.7] }));
      const tone = n => r2(cosd(360 * c.f / FS * n));
      const copy = ns.filter(n => n >= 4).map(n => [n, 0.5 * tone(n - 4)]);
      const sum = ns.map(n => [n, tone(n) + (n >= 4 ? 0.5 * tone(n - 4) : 0)]);
      const last = rows[2];
      return g({},
        rect(rows[0].X(3.5), rows[0].y0 - 8, rows[0].X(11.6) - rows[0].X(3.5), last.y1 - rows[0].y0 + 16, { cls: 'c-shade' }),
        text(x0, top, c.title, { anchor: 'start', cls: 'k-name' }),
        text(rows[0].X(3.5) + 4, top, 'da amostra 4 em diante', { anchor: 'start', cls: 'k-tick' }),
        rows.map((P, r) => g({}, line(P.x0, P.Y(0), P.x1, P.Y(0), { cls: 'k-axis' }), text(x0 - (ph ? 30 : 46), P.y0 - 4, rowLabels[r], { anchor: 'start', cls: 'k-tick' }))),
        stems(rows[0], ns.map(n => [n, tone(n)]), { dot: 3.5 }),
        stems(rows[1], copy, { cls: 'c-copy', dot: 3.5, hollow: true }),
        stems(last, sum, { dot: 3.5 }),
        ns.filter(n => n % 4 === 0).map(n => text(last.X(n), last.y1 + 16, n ? String(n) : 'n = 0', { cls: 'k-tick' })),
        text(last.X(4) + 8, last.Y(sum[4][1]) + (sum[4][1] > 0 ? 4 : 12), fmt(sum[4][1], 1), { anchor: 'start', cls: 'k-num-accent' }),
        text(x0, last.y1 + 40, c.out, { anchor: 'start', cls: 'k-num-accent' }));
    };
    return [column(cols[0], 0), column(cols[1], 1),
      ph ? g({}, keyLine(20, 690, 'stem', 'o tom e a soma'), keyLine(20, 714, 'stem-copy', 'o eco: metade, 4 amostras de atraso'))
        : g({}, keyLine(60, 380, 'stem', 'o tom e a soma, traço cheio'), keyLine(360, 380, 'stem-copy', 'o eco: metade, 4 amostras de atraso'))];
  };

  const gainRipple = L => {
    const ph = L.phone, x0 = ph ? 50 : 80, x1 = ph ? 336 : 690;
    const P = plot({ x: x0, y: 64, w: x1 - x0, h: ph ? 190 : 200, xs: [0, 4000], ys: [0, 1.95] });
    const dots = [0, 500, 1000, 2000, 3000, 4000];
    const top = P.Y(1.86);
    return [
      axes(P, { xTicks: hzTicks(ph ? [0, 1000, 2000, 3000, 4000] : [0, 500, 1000, 1500, 2000, 2500, 3000, 3500, 4000]).map(([f, s]) => [f, ph && f ? `${f / 1000}k` : s]), yTicks: [[0, '0'], [0.5, '0,5'], [1, '1'], [1.5, '1,5']], yTitle: 'ganho' }),
      text(x1, P.y1 + 36, ph ? 'tom (Hz; 1k = 1.000)' : 'tom (Hz)', { anchor: 'end', cls: 'k-tick' }),
      line(P.x0, P.Y(1), P.x1, P.Y(1), { cls: 'k-grid' }),
      curve(P, f => gainAt(f, 4), { n: 400 }),
      dots.map(f => { const v = gainAt(f, 4); return g({}, circle(P.X(f), P.Y(v), 4.5, { cls: 'k-stem-dot' }), k.masked(P.X(f) + (f === 4000 ? -8 : f === 0 ? 8 : f === 500 ? (ph ? 8 : -10) : 0), f === 500 ? P.Y(v) + (ph ? -8 : 18) : v > 1 ? P.Y(v) - 10 : P.Y(v) + 22, fmt(v), { anchor: f === 4000 || (f === 500 && !ph) ? 'end' : f === 0 || f === 500 ? 'start' : 'middle', cls: 'k-num' })); }),
      path(`M${r2(P.X(0))} ${r2(top + 6)}L${r2(P.X(0))} ${r2(top)}L${r2(P.X(2000))} ${r2(top)}L${r2(P.X(2000))} ${r2(top + 6)}`, { cls: 'c-bracket-accent' }),
      text(P.X(ph ? 1450 : 1000), top - 8, ph ? 'um pico a cada 2.000 Hz' : 'um pico a cada 2.000 Hz', { cls: 'k-num-accent' }),
    ];
  };

  const echoWheel = L => {
    const ph = L.phone, R = ph ? 76 : 80;
    const stops = [500, 1000, 2000];
    const P = ph ? plot({ x: 50, y: 520, w: 286, h: 120, xs: [0, 4000], ys: [0, 1.75] }) : plot({ x: 80, y: 300, w: 610, h: 120, xs: [0, 4000], ys: [0, 1.75] });
    const panel = (f, i) => {
      const th = 4 * 360 * f / FS, gn = gainAt(f, 4);
      const ox = ph ? 34 : 34 + i * 235, oy = ph ? 92 + i * 136 : 136;
      const tx = ox + R, lift = th === 180 ? -10 : 0, drop = th === 360 ? 12 : th === 180 ? 10 : 0;
      const ex = tx + (R / 2) * cosd(-th), ey = oy + lift - (R / 2) * sind(-th);
      const d = i * 2.4;
      const tagX = ph ? 184 : ox, tagY = ph ? oy - 34 : oy + 70;
      const tags = [`eco ${th}° atrás`, `ganho ${fmt(gn)}`];
      return [
        step(i + 1, `${hz(f)} Hz: a seta do eco fica ${th} graus para trás, e a seta da soma tem comprimento ${fmt(gn)}`,
          g({},
            text(ph ? tagX : ox, ph ? tagY : 56, `${hz(f)} Hz`, { anchor: 'start', cls: 'k-name' }),
            vec(ox, oy, tx, oy, 'orig'),
            lift ? line(tx, oy, tx, oy + lift, { cls: 'k-guide' }) : ''),
          g(turnAt(tx, oy + lift, -th, { d, len: 1.4 }), vec(tx, oy + lift, ex, ey, 'echo')),
          g({ anim: { k: 'in', d: d + 1.4, len: 0.6 } },
            vec(ox, oy + drop, ex, th === 90 ? ey : oy + drop, 'sum'),
            tags.map((s, j) => text(tagX, tagY + (ph ? 22 : 0) + j * 18, s, { anchor: 'start', cls: j ? 'k-num-accent' : 'k-num' })),
            circle(P.X(f), P.Y(gn), 5, { cls: 'k-dot' }),
            k.masked(P.X(f) + 8, P.Y(gn) + (gn > 1 ? -8 : 18), fmt(gn), { anchor: 'start', cls: 'k-num-accent' }))),
      ];
    };
    return [
      stops.map(panel),
      text(P.x0 - (ph ? 40 : 66), P.y0 - 22, ph ? 'comprimento da soma, tom a tom' : 'o comprimento da seta da soma é o ganho, tom a tom', { anchor: 'start', cls: 'k-name' }),
      axes(P, { xTicks: hzTicks(ph ? [0, 2000, 4000] : [0, 500, 1000, 2000, 3000, 4000]), yTicks: [[0.5, '0,5'], [1.5, '1,5']] }),
      text(P.x1, P.y1 + 36, 'tom (Hz)', { anchor: 'end', cls: 'k-tick' }),
      step(4, 'a curva de ganho inteira: o comprimento da seta da soma conforme o tom sobe de 0 a 4.000 Hz',
        curve(P, f => gainAt(f, 4), { n: 300, anim: { k: 'draw', d: 7.4, len: 2 } })),
      ph ? g({}, keyLine(20, 444, 'orig', 'original, comprimento 1'), keyLine(20, 466, 'echo', 'eco, comprimento 0,5'), keyLine(240, 444, 'sum', 'a soma'))
        : g({}, keyLine(80, 252, 'orig', 'original, comprimento 1'), keyLine(298, 252, 'echo', 'eco, 0,5, 4 amostras atrás'), keyLine(590, 252, 'sum', 'a soma')),
    ];
  };

  const delayVsRipple = L => {
    const ph = L.phone, x0 = ph ? 50 : 80, x1 = ph ? 336 : 690;
    const P = plot({ x: x0, y: 50, w: x1 - x0, h: ph ? 190 : 200, xs: [0, 4000], ys: [0, 1.75] });
    return [
      axes(P, { xTicks: hzTicks(ph ? [0, 2000, 4000] : [0, 1000, 2000, 3000, 4000]), yTicks: [[0.5, '0,5'], [1, '1'], [1.5, '1,5']], yTitle: 'ganho' }),
      text(x1, P.y1 + 36, 'tom (Hz)', { anchor: 'end', cls: 'k-tick' }),
      curve(P, f => gainAt(f, 40), { n: 1600, cls: 'c-dash' }),
      curve(P, f => gainAt(f, 4), { n: 400 }),
      ph ? g({}, keyLine(20, 316, 'k-curve', 'atraso 4: um pico a cada 2.000 Hz'), keyLine(20, 340, 'c-dash', 'atraso 40: um pico a cada 200 Hz'))
        : g({}, keyLine(80, 314, 'k-curve', 'atraso 4: dois morros largos, um pico a cada 2.000 Hz'), keyLine(80, 338, 'c-dash', 'atraso 40: vinte morros estreitos, um pico a cada 200 Hz')),
    ];
  };

  const voiceLog10 = f => {
    const s = (a, b, t) => a + (b - a) * (0.5 - 0.5 * Math.cos(Math.PI * t));
    if (f <= 700) return s(1.4, 2, f / 700);
    if (f <= 3000) return s(2, 0, (f - 700) / 2300);
    return s(0, 0.5, (f - 3000) / 1000);
  };
  const logSpectrum = L => {
    const ph = L.phone, x0 = ph ? 50 : 80, x1 = ph ? 336 : 690;
    const V = f => 10 ** voiceLog10(f), E = f => V(f) * gainAt(f, 80);
    const T = plot({ x: x0, y: 70, w: x1 - x0, h: ph ? 170 : 170, xs: [0, 4000], ys: [0, 185] });
    const B = plot({ x: x0, y: ph ? 340 : 330, w: x1 - x0, h: ph ? 170 : 160, xs: [0, 4000], ys: [-2, 6.5] });
    const ticks = hzTicks(ph ? [0, 700, 2000, 3000, 4000] : [0, 700, 1000, 2000, 3000, 4000]);
    const bx = [700, 3000];
    return [
      text(x0 - (ph ? 40 : 66), T.y0 - 30, 'o espectro de uma voz com eco', { anchor: 'start', cls: 'k-name' }),
      axes(T, { xTicks: ticks, yTicks: [[0, '0'], [50, '50'], [100, '100'], [150, '150']], yTitle: 'tamanho' }),
      curve(T, V, { n: 400, cls: 'c-ref' }),
      curve(T, E, { n: 2400, cls: 'k-curve' }),
      rect(T.X(650), T.Y(150), T.X(750) - T.X(650), T.Y(50) - T.Y(150), { cls: 'c-block' }),
      text(T.X(700), T.Y(150) - 8, 'variação 100', { cls: 'k-num' }),
      rect(T.X(2950), T.Y(12), T.X(3050) - T.X(2950), T.Y(0) - T.Y(12), { cls: 'c-block' }),
      text(T.X(3000), T.Y(12) - 8, 'variação 1', { cls: 'k-num' }),
      text(x0 - (ph ? 40 : 66), B.y0 - 30, 'o mesmo, depois do log', { anchor: 'start', cls: 'k-name' }),
      axes(B, { xTicks: ticks, yTicks: [[0, '0'], [2, '2'], [4, '4'], [6, '6']], yTitle: 'log do tamanho' }),
      text(x1, B.y1 + 36, 'tom (Hz)', { anchor: 'end', cls: 'k-tick' }),
      curve(B, f => Math.log(V(f)), { n: 400, cls: 'c-ref' }),
      curve(B, f => Math.log(E(f)), { n: 2400, cls: 'k-curve' }),
      bx.map(f => g({}, rect(B.X(f - 50), B.Y(Math.log(1.5 * V(f))), B.X(f + 50) - B.X(f - 50), B.Y(Math.log(0.5 * V(f))) - B.Y(Math.log(1.5 * V(f))), { cls: 'c-bracket-accent' }),
        text(B.X(f), f === 700 ? B.Y(Math.log(1.5 * V(f))) - 8 : B.Y(Math.log(0.5 * V(f))) + 18, 'variação 1,10', { cls: 'k-num-accent' }))),
      ph ? g({}, keyLine(20, 580, 'c-ref', 'a voz sozinha'), keyLine(20, 604, 'k-curve', 'a voz com o eco'))
        : g({}, keyLine(80, 546, 'c-ref', 'a voz sozinha, tracejada'), keyLine(360, 546, 'k-curve', 'a voz com o eco')),
    ];
  };

  const toneCircle = L => {
    const ph = L.phone, cx = ph ? 180 : 250, cy = ph ? 200 : 210, R = ph ? 104 : 140, lr = R + (ph ? 24 : 30);
    const tones = range(0, 15).map(i => i * 500);
    const at = (f, r) => [cx + r * cosd(360 * f / FS), cy - r * sind(360 * f / FS)];
    return [
      line(cx - R - 8, cy, cx + R + 18, cy, { cls: 'k-axis' }),
      circle(cx, cy, R, { cls: 'c-ring' }),
      range(1, 7).map(i => { const [x, y1] = at(i * 500, R), [, y2] = at(FS - i * 500, R); return line(x, y1, x, y2, { cls: 'k-guide' }); }),
      tones.map(f => { const [x, y] = at(f, R), [tx, ty] = at(f, lr); return g({}, circle(x, y, 4.5, { cls: f > 4000 ? 'c-echo-dot' : 'c-tone-dot' }), text(tx, ty + 4, hz(f), { cls: ph ? 'c-small' : 'k-tick' })); }),
      ph ? g({}, text(180, 372, 'em cima: 0 a 4.000 Hz', { cls: 'k-label' }), text(180, 392, 'embaixo: as setas espelhadas', { cls: 'k-label' }), text(180, 412, 'tracejado: par de espelhos, mesmo ganho', { cls: 'k-label' }))
        : g({}, keyLine(470, 150, 'tone-dot', '0 a 4.000 Hz, em cima'), keyLine(470, 176, 'echo-dot', '4.500 a 7.500 Hz: o espelho'), keyLine(470, 202, 'k-guide', 'par de espelhos: mesmo ganho'), text(470, 250, '16 bins, a cada 500 Hz', { anchor: 'start', cls: 'k-label' }), text(470, 270, 'uma volta no círculo', { anchor: 'start', cls: 'k-label' })),
    ];
  };

  const listDft = L => {
    const ph = L.phone;
    const A = ph ? plot({ x: 46, y: 64, w: 290, h: 180, xs: [-0.7, 15.7], ys: [-1.0, 0.75] }) : plot({ x: 70, y: 64, w: 290, h: 200, xs: [-0.7, 15.7], ys: [-1.0, 0.75] });
    const B = ph ? plot({ x: 46, y: 352, w: 290, h: 180, xs: [-0.7, 15.7], ys: [-0.2, 0.34] }) : plot({ x: 420, y: 64, w: 280, h: 200, xs: [-0.7, 15.7], ys: [-0.2, 0.34] });
    const bw = ph ? 11 : 11;
    const bar = (P, kk, v, cls) => rect(P.X(kk) - bw / 2, Math.min(P.Y(v), P.Y(0)), bw, Math.abs(P.Y(v) - P.Y(0)), { cls });
    const kTicks = [0, 4, 8, 12, 15].map(kk => [kk, String(kk)]);
    return [
      text(A.x0 - 30, A.y0 - 34, 'a lista de logs, 16 bins', { anchor: 'start', cls: 'k-name' }),
      axes(A, { xTicks: kTicks, yTicks: [[0.4, '0,4'], [0, '0'], [-0.7, `${M}0,7`]] }),
      rect(A.X(-0.5), A.Y(0.62), A.X(3.5) - A.X(-0.5), A.Y(-0.94) - A.Y(0.62), { cls: 'c-block' }),
      text(A.X(-0.5), A.Y(0.62) - 24, 'este bloco se repete:', { anchor: 'start', cls: 'k-tick' }),
      LIST.map((v, kk) => bar(A, kk, v, 'k-bar')),
      text(A.X(-0.5), A.Y(0.62) - 8, [0, 1, 2, 3].map(kk => fmt(LIST[kk])).join('; '), { anchor: 'start', cls: 'k-num' }),
      text(A.x1, A.y1 + 36, 'bin (a cada 500 Hz)', { anchor: 'end', cls: 'k-tick' }),
      text(B.x0 - 30, B.y0 - 34, 'a DFT dela ÷ 16', { anchor: 'start', cls: 'k-name' }),
      axes(B, { xTicks: kTicks, yTicks: [[0.27, '0,27'], [0, '0'], [-0.13, `${M}0,13`]], yTitle: 'DFT ÷ 16' }),
      text(B.x1, B.y1 + 36, 'posição', { anchor: 'end', cls: 'k-tick' }),
      range(0, 15).map(kk => bar(B, kk, LIST_C[kk], kk === 4 ? 'k-bar-accent' : kk === 12 ? 'c-bar-ref' : 'k-bar')),
      text(B.X(4), B.Y(LIST_C[4]) - 8, 'posição 4: 0,27', { cls: 'k-num-accent' }),
      text(B.X(8), B.Y(LIST_C[8]) + 16, fmt(LIST_C[8]), { cls: 'k-num' }),
      text(B.X(12), B.Y(LIST_C[12]) - 22, '0,27,', { cls: 'k-num' }), text(B.X(12), B.Y(LIST_C[12]) - 8, 'espelho da 4', { cls: 'k-tick' }),
      text(ph ? 46 : 420, ph ? 590 : 330, 'sem dividir, dá 4,39 na posição 4', { anchor: 'start', cls: 'k-tick' }),
      text(ph ? 46 : 420, ph ? 608 : 348, 'posição 0: ' + fmt(LIST_C[0], 3) + ', a média da lista', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const lappingEcho = L => {
    const ph = L.phone, R = ph ? 52 : 56;
    const P = ph ? plot({ x: 50, y: 400, w: 286, h: 130, xs: [0, 8000], ys: [-0.8, 0.5] }) : plot({ x: 80, y: 262, w: 610, h: 150, xs: [0, 8000], ys: [-0.8, 0.5] });
    const panel = i => {
      const f = 500 * i, tone = 360 * f / FS, behind = 4 * tone;
      const cx = ph ? 90 + ((i - 1) % 2) * 180 : 110 + (i - 1) * 168, cy = ph ? 92 + Math.floor((i - 1) / 2) * 170 : 110;
      const at = a => [cx + R * cosd(a), cy - R * sind(a)];
      const [tx, ty] = at(tone), [ex, ey] = at(tone - behind);
      return g({},
        line(cx - R - 8, cy, cx + R + 8, cy, { cls: 'k-axis' }), circle(cx, cy, R, { cls: 'c-ring' }),
        circle(tx, ty, 5, { cls: 'c-tone-dot' }), circle(ex, ey, 8, { cls: 'c-echo-dot' }),
        i === 4 ? circle(tx, ty, 4, { cls: 'c-tone-dot' }) : '',
        text(cx, cy - R - 16, `${hz(f)} Hz`, { cls: 'k-name' }),
        text(cx, cy + R + 22, i === 4 ? 'uma volta atrás' : `eco ${behind}° atrás`, { cls: 'k-num' }));
    };
    const bump = (from, to, n) => g({},
      curve(P, f => logGain(f, 4), { from, to, n }));
    return [
      [1, 2, 3, 4].map(i => step(i, `${hz(500 * i)} Hz: o eco está ${360 / 4 * i} graus atrás`, panel(i), bump(500 * (i - 1), 500 * i, 30))),
      step(5, 'de 2.000 a 8.000 Hz a mesma coisa acontece mais três vezes: quatro voltas, quatro ondulações',
        g({},
          curve(P, f => logGain(f, 4), { from: 2000, to: 8000, n: 240 }),
          [1, 2, 3, 4].map(j => text(P.X(2000 * j - 1000), P.Y(0.5) - 4, `volta ${j}`, { cls: 'k-num-accent' })))),
      text(P.x0 - (ph ? 40 : 46), P.y0 - 24, 'log do ganho, atraso 4', { anchor: 'start', cls: 'k-name' }),
      axes(P, { xTicks: hzTicks(ph ? [0, 4000, 8000] : [0, 2000, 4000, 6000, 8000]), yTicks: [[0.41, '0,41'], [0, '0'], [-0.69, `${M}0,69`]] }),
      text(P.x1, P.y1 + 36, 'tom (Hz), uma volta na roda', { anchor: 'end', cls: 'k-tick' }),
      ph ? g({}, keyLine(20, 600, 'tone-dot', 'o tom'), keyLine(120, 600, 'echo-dot', 'o eco, 4 amostras atrás'))
        : g({}, keyLine(120, 470, 'tone-dot', 'o ponto do tom'), keyLine(320, 470, 'echo-dot', 'o ponto do eco, 4 amostras atrás')),
    ];
  };

  const cepstrumFig = L => {
    const ph = L.phone;
    const word = range(0, 2599).map(n => (n < 700 ? SIM.voice[200 + n] * (0.5 - 0.5 * Math.cos(2 * Math.PI * n / 700)) : 0));
    const call = word.map((v, n) => v + (n >= 1200 ? 0.5 * word[n - 1200] : 0));
    const peak = word.reduce((m, v) => Math.max(m, Math.abs(v)), 0) * 1.15;
    const pos = ph ? [[50, 60], [50, 308], [50, 570]] : [[34, 80], [290, 80], [546, 80]];
    const w = ph ? 286 : 150, h = ph ? 110 : 130;
    const A = plot({ x: pos[0][0], y: pos[0][1], w, h, xs: [0, 2600], ys: [-peak, peak] });
    const B = plot({ x: pos[1][0], y: pos[1][1], w, h, xs: [0, 4000], ys: [-4, 6] });
    const C = plot({ x: pos[2][0], y: pos[2][1], w, h, xs: [0, 2600], ys: [-0.1, 0.3] });
    const nsA = range(0, 2599), half = range(0, SIM.N / 2 - 1);
    const arrowAt = (x1, y1, x2, y2, label) => g({}, k.arrow(L.slug, [[x1, y1], [x2, y2]]), ph ? text(x1 + 14, (y1 + y2) / 2 + 4, label, { anchor: 'start', cls: 'k-num' }) : text((x1 + x2) / 2, y1 - 10, label, { cls: 'k-num' }));
    const qTicks = [[0, '0'], [1200, '1.200'], [2400, '2.400']];
    return [
      [[A, 'ligação com eco'], [B, 'espectro em log, média'], [C, 'o cepstro dela']].map(([P, s]) => text(P.x0, P.y0 - 18, s, { anchor: 'start', cls: 'k-name' })),
      line(A.x0, A.Y(0), A.x1, A.Y(0), { cls: 'k-axis' }),
      envelope(A, nsA, call),
      qTicks.map(([v, s]) => text(A.X(v), A.y1 + 16, s, { cls: 'k-tick' })), text(A.x1, A.y1 + 32, 'tempo (amostras)', { anchor: 'end', cls: 'k-tick' }),
      text(A.X(1200) + 6, A.Y(peak * 0.75), 'eco', { anchor: 'start', cls: 'k-tick' }),
      line(B.x0, B.y1, B.x1, B.y1, { cls: 'k-axis' }),
      envelope(B, half.map(kk => kk * FS / SIM.N), half.map(kk => SIM.logs[kk]), { clip: [-4, 6] }),
      [[0, '0'], [4000, '4.000']].map(([v, s]) => text(B.X(v), B.y1 + 16, s, { cls: 'k-tick' })), text(B.x1, B.y1 + 32, 'tom (Hz)', { anchor: 'end', cls: 'k-tick' }),
      text(B.x0, B.y1 + 50, 'ondula a cada 6,67 Hz,', { anchor: 'start', cls: 'k-tick' }), text(B.x0, B.y1 + 64, 'fino demais para ver', { anchor: 'start', cls: 'k-tick' }),
      line(C.x0, C.Y(0), C.x1, C.Y(0), { cls: 'k-axis' }),
      envelope(C, half, half.map(q => SIM.c[q]), { clip: [-0.1, 0.3] }),
      circle(C.X(1200), C.Y(SIM.c[1200]), 4.5, { cls: 'k-dot' }),
      text(C.X(1200) + 8, C.Y(SIM.c[1200]) + 4, 'pico', { anchor: 'start', cls: 'k-num-accent' }),
      qTicks.map(([v, s]) => text(C.X(v), C.y1 + 16, s, { cls: 'k-tick' })), text(C.x1, C.y1 + 32, 'quefrência (amostras)', { anchor: 'end', cls: 'k-tick' }),
      text(C.x0, C.y1 + 50, 'pico em 1.200 amostras,', { anchor: 'start', cls: 'k-num-accent' }), text(C.x0, C.y1 + 66, '0,15 s: o atraso', { anchor: 'start', cls: 'k-num-accent' }),
      ph ? g({}, arrowAt(180, 220, 180, 262, 'FFT e log'), arrowAt(180, 494, 180, 532, 'FFT'))
        : g({}, arrowAt(196, 145, 280, 145, 'FFT e log'), arrowAt(452, 145, 536, 145, 'FFT')),
    ];
  };

  const binsVsRipple = L => {
    const ph = L.phone;
    const lo = 1000, hi = 1020;
    const T = ph ? plot({ x: 30, y: 60, w: 306, h: 80, xs: [lo, hi], ys: [0, 1.6] }) : plot({ x: 170, y: 56, w: 300, h: 90, xs: [lo, hi], ys: [0, 1.6] });
    const rows = [1024, 2048, 8192].map((N, i) => {
      const P = ph ? plot({ x: 30, y: 210 + i * 146, w: 306, h: 50, xs: [lo, hi], ys: [0, 1.6] }) : plot({ x: 170, y: 196 + i * 78, w: 300, h: 50, xs: [lo, hi], ys: [0, 1.6] });
      const step = FS / N, bins = range(Math.ceil(lo / step), Math.floor(hi / step)).map(kk => kk * step);
      const per = N / 1200, ok = pure[N] === 1200;
      const sx = ph ? 30 : 500, sy = ph ? P.y1 + 26 : P.y0 + 14;
      return g({},
        line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
        text(ph ? P.x0 : P.x0 - 12, ph ? P.y0 - 8 : P.y1 - 18, `N = ${hz(N)}`, { anchor: ph ? 'start' : 'end', cls: 'k-name' }),
        ph ? '' : text(P.x0 - 12, P.y1, `bins a cada ${step.toFixed(2).replace('.', ',')} Hz`, { anchor: 'end', cls: 'k-tick' }),
        ph ? text(P.x1, P.y0 - 8, `bins a cada ${step.toFixed(2).replace('.', ',')} Hz`, { anchor: 'end', cls: 'k-tick' }) : '',
        stems(P, bins.map(f => [f, gainAt(f, 1200)]), { dot: 2.6 }),
        text(sx, sy, `${(per < 1 ? per.toFixed(2) : per.toFixed(1)).replace('.', ',')} bins por ondulação`, { anchor: 'start', cls: 'k-num' }),
        ok ? k.check(sx + 8, sy + 18) : k.cross(sx + 8, sy + 18),
        text(sx + 24, sy + 22, ok ? `pico em ${hz(pure[N])}: certo` : `pico em ${hz(pure[N])}: errado`, { anchor: 'start', cls: ok ? 'k-num-accent' : 'k-num' }));
    });
    return [
      text(T.x0, T.y0 - 22, ph ? 'ondulação de um eco de 1.200 amostras' : 'a ondulação de um eco de 1.200 amostras, de 1.000 a 1.020 Hz', { anchor: 'start', cls: 'k-name' }),
      line(T.x0, T.y1, T.x1, T.y1, { cls: 'k-axis' }),
      curve(T, f => gainAt(f, 1200), { n: 400 }),
      [1000, 1006.67, 1013.33, 1020].map(f => line(T.X(f), T.y1, T.X(f), T.y1 + 5, { cls: 'k-axis' })),
      text(T.X(1003.33), T.y1 + 20, 'uma ondulação: 6,67 Hz', { cls: 'k-tick' }),
      rows,
      text(ph ? 30 : 170, ph ? 668 : 446, ph ? 'hastes: o que os bins de cada N enxergam' : 'hastes: a ondulação nos bins de cada bloco, de 1.000 a 1.020 Hz', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const realCepstrum = L => {
    const ph = L.phone, x0 = ph ? 50 : 80, x1 = ph ? 336 : 690;
    const qs = range(0, 2500);
    const panel = (list, y, name, note) => {
      const P = plot({ x: x0, y, w: x1 - x0, h: ph ? 170 : 160, xs: [0, 2500], ys: [-0.1, 0.3] });
      return g({},
        text(x0 - (ph ? 40 : 60), y - 24, name, { anchor: 'start', cls: 'k-name' }),
        axes(P, { xTicks: ph ? [[0, '0'], [1200, '1.200'], [2400, '2.400']] : [[0, '0'], [100, '100'], [500, '500'], [1000, '1.000'], [1200, '1.200'], [1500, '1.500'], [2000, '2.000'], [2400, '2.400']], yTicks: [[0.2, '0,2'], [0.1, '0,1'], [0, '0']] }),
        rect(P.x0, P.y0, P.X(100) - P.x0, P.h, { cls: 'c-shade' }),
        envelope(P, qs, qs.map(q => list[q]), { clip: [-0.1, 0.3] }),
        line(P.X(100), P.y0, P.X(100), P.y1, { cls: 'c-dash' }),
        circle(P.X(1200), P.Y(list[1200]), 5, { cls: 'k-dot' }),
        k.masked(P.X(1200) + 10, P.Y(list[1200]) + 4, 'eco, em 1.200', { anchor: 'start', cls: 'k-num-accent' }),
        text(P.x1, P.y0 + 14, note, { anchor: 'end', cls: 'k-label' }),
        text(x1, P.y1 + 36, 'quefrência (amostras)', { anchor: 'end', cls: 'k-tick' }));
    };
    return [
      panel(SIM.one, 60, 'um bloco só', ph ? 'picos da voz' : 'a voz deixa picos próprios'),
      panel(SIM.c, ph ? 310 : 300, 'a média de 8 blocos', ph ? 'eles afundam' : 'os picos da voz afundam, o eco fica'),
    ];
  };

  const lopsidedLog = L => {
    const ph = L.phone;
    const A = ph ? plot({ x: 50, y: 70, w: 286, h: 170, xs: [0, 4000], ys: [-0.8, 0.6] }) : plot({ x: 70, y: 70, w: 280, h: 190, xs: [0, 4000], ys: [-0.8, 0.6] });
    const B = ph ? plot({ x: 50, y: 360, w: 286, h: 170, xs: [0, 4000], ys: [-0.8, 0.6] }) : plot({ x: 420, y: 70, w: 280, h: 190, xs: [0, 4000], ys: [-0.8, 0.6] });
    const w = f => 2 * Math.PI * f / FS * 4;
    const t1 = f => 0.5 * Math.cos(w(f)), t2 = f => -0.125 * Math.cos(2 * w(f)), t3 = f => (0.125 / 3) * Math.cos(3 * w(f));
    const yt = [[0.41, '0,41'], [0, '0'], [-0.5, `${M}0,5`], [-0.69, `${M}0,69`]];
    return [
      text(A.x0 - 40, A.y0 - 30, 'log do ganho, atraso 4', { anchor: 'start', cls: 'k-name' }),
      axes(A, { xTicks: hzTicks([0, 2000, 4000]), yTicks: yt }),
      text(A.x1, A.y1 + 36, 'tom (Hz)', { anchor: 'end', cls: 'k-tick' }),
      curve(A, t1, { n: 200, cls: 'c-ref' }),
      curve(A, f => logGain(f, 4), { n: 300 }),
      text(A.X(1000), A.Y(-0.69) + 18, 'vales: −0,69', { cls: 'k-num-accent' }),
      text(A.X(2000), A.Y(0.5) - 8, 'picos: 0,41', { cls: 'k-num' }),
      text(B.x0 - 40, B.y0 - 30, 'a soma de três cossenos quase chega nela', { anchor: 'start', cls: 'k-name' }),
      axes(B, { xTicks: hzTicks([0, 2000, 4000]), yTicks: [[0.5, '0,5'], [0, '0'], [-0.5, `${M}0,5`]] }),
      text(B.x1, B.y1 + 36, 'tom (Hz)', { anchor: 'end', cls: 'k-tick' }),
      curve(B, t1, { n: 200, cls: 'c-ref' }),
      curve(B, t2, { n: 300, cls: 'c-dot-line' }),
      curve(B, t3, { n: 300, cls: 'c-dashdot' }),
      curve(B, f => t1(f) + t2(f) + t3(f), { n: 300 }),
      ph ? g({}, keyLine(20, 580, 'c-ref', '0,5 cos, o cosseno puro'), keyLine(20, 602, 'c-dot-line', `${M}0,125 cos, o dobro de rápido`), keyLine(20, 624, 'c-dashdot', '0,042 cos, o triplo'), keyLine(20, 646, 'k-curve', 'log do ganho; a soma dos três'))
        : g({}, keyLine(70, 330, 'c-ref', '0,5 cos: o cosseno puro'), keyLine(400, 330, 'c-dot-line', `${M}0,125 cos: o dobro de rápido`), keyLine(70, 354, 'c-dashdot', '0,042 cos: o triplo de rápido'), keyLine(400, 354, 'k-curve', 'à esquerda, o log; à direita, a soma')),
    ];
  };

  const cancellerFig = L => {
    const ph = L.phone, A = (pts, o) => k.arrow(L.slug, pts, o);
    const sub = (x, y) => g({}, circle(x, y, 14, { cls: 'k-mask-box' }), circle(x, y, 14, { cls: 'k-box' }), text(x, y + 5, '−', { cls: 'k-name' }));
    const diagram = (ox, oy, fb) => {
      const sx = ox + 150, outX = ox + 300, by = oy + 92;
      const tap = fb ? ox + 262 : ox + 60;
      return g({},
        text(ox, oy - 6, 'ouvido', { anchor: 'start', cls: 'k-label' }),
        line(ox, oy, sx - 14, oy, { cls: 'k-arrow' }), A([[sx - 30, oy], [sx - 16, oy]]),
        sub(sx, oy),
        A([[sx + 14, oy], [outX, oy]]),
        text(outX, oy - 8, fb ? 'limpo' : 'saída', { anchor: 'end', cls: 'k-label' }),
        circle(tap, oy, 3, { cls: 'c-tone-dot' }),
        line(tap, oy, tap, by, { cls: 'k-arrow' }),
        k.box(fb ? tap - 32 : tap - 10, by - 18, 64, 36, { name: 'D' }),
        fb ? g({}, A([[tap - 32, by], [sx + 56, by]]), k.box(sx - 10, by - 18, 64, 36, { name: '× α' }), path(`M${sx - 10} ${by}L${sx - 40} ${by}L${sx - 40} ${oy + 30}L${sx} ${oy + 30}`, { cls: 'k-arrow' }), A([[sx, oy + 30], [sx, oy + 16]]))
          : g({}, A([[tap + 54, by], [sx - 22, by]]), k.box(sx - 20, by - 18, 64, 36, { name: '× α' }), path(`M${sx + 44} ${by}L${sx + 60} ${by}L${sx + 60} ${oy + 30}L${sx} ${oy + 30}`, { cls: 'k-arrow' }), A([[sx, oy + 30], [sx, oy + 16]])),
        text(ox, by + 52, fb ? 'subtrai cópia atrasada do limpo' : 'subtrai cópia atrasada do ouvido', { anchor: 'start', cls: 'k-name' }),
        fb ? text(ox, by + 72, 'no total: exatamente 1', { anchor: 'start', cls: 'k-num' }) : `<text x="${ox}" y="${by + 72}" text-anchor="start" class="k-num">no total: 1 − α<tspan baseline-shift="super" font-size="9">2</tspan> z<tspan baseline-shift="super" font-size="9">−2D</tspan></text>`);
    };
    const resp = (ox, oy, fb) => {
      const P = plot({ x: ox + 20, y: oy, w: ph ? 286 : 270, h: 100, xs: [-0.4, 2.6], ys: [-0.4, 1.15] });
      const out = fb ? [[0, 1]] : [[0, 1], [2, -0.25]];
      return g({},
        line(P.x0, P.Y(0), P.x1, P.Y(0), { cls: 'k-axis' }),
        [[0, 'n = 0'], [1, 'D'], [2, '2D']].map(([v, s]) => text(P.X(v), P.y1 + 16, s, { cls: 'k-tick' })),
        stems(P, [[0.07, 1], [1, 0.5]], { cls: 'k-stem-soft', dot: 3.5 }),
        stems(P, out.filter(([n]) => n === 0), { dot: 4 }),
        fb ? text(P.X(1.7), P.Y(0.3), 'não sobra nada', { cls: 'k-num' })
          : g({}, stems(P, [[2, -0.25]], { cls: 'k-stem-accent', dot: 4.5 }), text(P.X(2) - 10, P.Y(-0.25) + 4, `${M}0,25 em 2D`, { anchor: 'end', cls: 'k-num-accent' })),
        text(P.x0 - 20, P.y0 - 12, 'um estalo passando pelo eco:', { anchor: 'start', cls: 'k-label' }));
    };
    if (ph) return [
      diagram(20, 40, false), resp(20, 260, false),
      diagram(20, 440, true), resp(20, 660, true),
      keyLine(20, 836, 'stem-soft', 'ouvido: o estalo e o eco dele'), keyLine(20, 860, 'stem', 'o que sai'),
    ];
    return [
      diagram(24, 50, false), diagram(384, 50, true),
      resp(24, 260, false), resp(384, 260, true),
      keyLine(44, 430, 'stem-soft', 'ouvido: o estalo e o eco (tracejado)'), keyLine(400, 430, 'stem', 'o que sai'),
    ];
  };

  const fig = (name, size, title, desc, caption, body, steps = 0, notes) => ({ name, w: 720, h: size[0], phone: { w: 360, h: size[1] }, title, desc, caption, steps, notes, css: CSS, eyebrow: 'Lição 16 · o cepstro', body: (kk, L) => body(L) });

  return [
    fig('echo-samples', [400, 730], 'O mesmo eco, mais forte aqui, mais fraco ali',
      'À esquerda, um tom de 2.000 Hz, a cópia dele com metade do tamanho e 4 amostras de atraso, e a soma, que tem 1,5 de tamanho da amostra 4 em diante. À direita, o mesmo para 1.000 Hz, em que a cópia puxa contra o tom e a soma tem 0,5 da amostra 4 em diante.',
      'O eco é meia cópia de cada tom, com 4 amostras de atraso. Em 2.000 Hz, a cópia cai em cima do tom; em 1.000 Hz, puxa contra ele.', echoSamples),
    fig('gain-ripple', [340, 330], 'O ganho do eco ondula',
      'Ganho em função do tom, de 0 a 4.000 Hz, para um eco com 4 amostras de atraso e força 0,5: uma curva lisa entre 0,5 e 1,5, com pontos em 0, 500, 1.000, 2.000, 3.000 e 4.000 Hz marcando 1,5, 1,12, 0,5, 1,5, 0,5 e 1,5. Há um pico a cada 2.000 Hz.',
      'O ganho do eco de 4 amostras em todos os tons de 0 a 4.000 Hz, com seis dos valores marcados. Há um pico a cada 2.000 Hz.', gainRipple),
    fig('echo-wheel', [470, 690], 'A seta do eco dá a volta',
      'A seta original, de comprimento 1, com a seta do eco, de metade do comprimento, presa na ponta e atrasada em 4 passos de amostra. Em 500 Hz o eco fica 90 graus atrás e a soma tem comprimento 1,12; em 1.000 Hz, 180 graus e soma 0,5; em 2.000 Hz, 360 graus e soma 1,5. Embaixo, o comprimento da soma em função do tom desenha a curva de ganho.',
      'Em cada tom, a seta do eco fica 4 passos de amostra atrás da original: 90° em 500 Hz, 180° em 1.000 Hz, uma volta inteira em 2.000 Hz. O comprimento da seta da soma é o ganho.', echoWheel, 4, [
      '500 Hz: o eco fica 90° atrás, em ângulo reto, e a soma tem comprimento 1,12.',
      '1.000 Hz: ele fica 180° atrás, apontando direto para trás, e só sobra 0,50.',
      '2.000 Hz: ele fica uma volta inteira atrás, em cima, e a soma é 1,50.',
      'Junte os comprimentos, tom após tom, e você tem a ondulação.',
    ]),
    fig('delay-vs-ripple', [360, 360], 'Um atraso mais longo aperta a ondulação',
      'Duas curvas de ganho de 0 a 4.000 Hz, com força 0,5: atraso 4, em traço cheio, com um pico a cada 2.000 Hz, ou dois morros largos; atraso 40, tracejada, com um pico a cada 200 Hz, ou vinte morros estreitos.',
      'Dois morros largos contra vinte estreitos. Com dez vezes o atraso, a ondulação fica dez vezes mais apertada.', delayVsRipple),
    fig('log-spectrum', [570, 620], 'O log deixa a ondulação do mesmo tamanho',
      'Em cima, um espectro com formato de voz, forte perto de 700 Hz e fraco perto de 3.000 Hz, multiplicado pela ondulação do eco, num eixo linear. Perto de 700 Hz ele vai e volta entre 150 e 50, uma variação de 100; perto de 3.000 Hz, entre 1,5 e 0,5, uma variação de 1. Embaixo, o mesmo depois do log: a variação é de 1,10 nos dois lugares.',
      'Em cima, a ondulação do eco é enorme no morro da voz e invisível no vale. Embaixo, depois do log, a mesma ondulação tem o mesmo tamanho em todo lugar.', logSpectrum),
    fig('tone-circle', [420, 430], 'Dezesseis tons em volta do círculo',
      'O círculo unitário com 16 pontos, a 500 Hz um do outro, marcados de 0 a 7.500 Hz, com 0 Hz à direita. Os tons de 0 a 4.000 Hz ficam na metade de cima; os de 4.500 a 7.500 Hz, na de baixo, que são as setas espelhadas. Cada par de espelhos está ligado: 4.500 com 3.500, 5.000 com 3.000, e assim por diante.',
      'O ganho do eco é medido nestes 16 tons, sem voz e sem gravação. Cada tom abaixo do eixo espelha um de cima e tem o mesmo ganho.', toneCircle),
    fig('list-dft', [370, 630], 'A DFT da lista aponta a posição 4',
      'À esquerda, o log do ganho em 16 tons, em barras, repetindo 0,41, 0,11, −0,69 e 0,11, com o primeiro bloco de quatro contornado. À direita, a DFT dessa lista dividida por 16: a posição 4 vale 0,27, a posição 8 vale −0,13 e a posição 12 vale 0,27, o espelho da posição 4.',
      'A lista se repete a cada 4 bins, então completa 4 voltas nos 16, e a DFT responde na posição 4, que é o atraso. A posição 12 é o espelho dela.', listDft),
    fig('lapping-echo', [490, 640], 'O eco fica para trás, volta após volta',
      'Quatro círculos, para os tons de 500, 1.000, 1.500 e 2.000 Hz, cada um com o ponto do tom e o ponto do eco com 4 amostras de atraso, que fica 90, 180, 270 e 360 graus para trás. Embaixo, o log do ganho de 0 a 8.000 Hz, com uma ondulação para cada volta, 4 ao todo.',
      'Em 2.000 Hz o eco já ficou uma volta inteira para trás. Enquanto o tom sobe de 0 a 8.000 Hz, o atraso do eco soma 4 voltas inteiras, então o log do ganho tem 4 ondulações.', lappingEcho, 5, [
      '500 Hz: o tom girou 22,5°, e o eco está 90° atrás dele.',
      '1.000 Hz: 180° atrás, do lado oposto. É o fundo de um vale.',
      '1.500 Hz: 270° atrás, já perto de se alinhar de novo.',
      '2.000 Hz: uma volta inteira atrás, alinhado outra vez. É uma ondulação.',
      'Mais três voltas até 8.000 Hz: quatro ondulações, uma para cada amostra de atraso.',
    ]),
    fig('cepstrum', [330, 770], 'O cepstro: o espectro de um espectro',
      'Três painéis. Uma ligação com um eco de 1.200 amostras de atraso, em função do tempo em amostras; uma seta com o rótulo FFT e log; o espectro em log dela, média de 8 blocos, em função do tom, felpudo, com uma ondulação a cada 6,67 Hz; uma seta com o rótulo FFT; o cepstro em função da quefrência em amostras, com um pico em 1.200 amostras, 0,15 s.',
      'A receita num relance.', cepstrumFig),
    fig('bins-vs-ripple', [460, 690], 'O bloco precisa ter mais que 2D amostras',
      'A ondulação de 6,67 Hz de um eco de 1.200 amostras, de 1.000 a 1.020 Hz, e a mesma ondulação amostrada pelos bins de três tamanhos de bloco. N = 1.024: bins a cada 7,81 Hz, 0,85 por ondulação, pico errado em 176. N = 2.048: bins a cada 3,91 Hz, 1,7 por ondulação, pico errado em 848. N = 8.192: bins a cada 0,98 Hz, 6,8 por ondulação, pico em 1.200.',
      'Com mais de dois bins por ondulação, o pico aparece no lugar certo, 1.200, com blocos de 8.192 amostras. Com blocos curtos demais, ele cai numa quefrência errada, 176 ou 848.', binsVsRipple),
    fig('real-cepstrum', [500, 520], 'Um bloco contra a média de oito',
      'Dois cepstros de uma voz inventada, com a altura mudando e um eco de 1.200 amostras de atraso e força 0,5, da quefrência 0 à 2.500. Um tracejado marca a quefrência 100. Num bloco só, a altura da voz deixa picos próprios perto do começo. Na média de 8 blocos eles afundaram, e o pico do eco em 1.200 continua tão alto quanto antes.',
      'A mesma ligação, num bloco só e depois na média de oito. O eco está no mesmo lugar todas as vezes, então fica. A altura da voz não para de mudar, então os picos dela somem.', realCepstrum),
    fig('lopsided-log', [370, 670], 'A ondulação torta',
      'À esquerda, o log do ganho de um eco de 4 amostras com força 0,5, com picos de 0,41 e vales de −0,69, ao lado de um cosseno puro de tamanho 0,5. À direita, três cossenos, 0,5 cos, −0,125 cos com o dobro da rapidez e 0,042 cos com o triplo, e a soma deles, que quase coincide com o log torto.',
      'O log achata os picos e estica os vales. Para descrever essa ondulação torta, entram cossenos com o dobro e o triplo da rapidez: são os piquinhos em 2D e 3D.', lopsidedLog),
    fig('canceller', [450, 880], 'Dois canceladores',
      'À esquerda, o cancelador que subtrai uma cópia atrasada e reduzida do que foi ouvido; no total, ele multiplica por 1 menos α ao quadrado vezes z elevado a −2D. À direita, o cancelador com realimentação, que subtrai uma cópia atrasada e reduzida da própria saída, o sinal limpo; no total, exatamente 1. Embaixo de cada um, um estalo passando pelo eco. O primeiro deixa −0,25 em 2D; o segundo não deixa nada.',
      'Se você subtrai uma cópia atrasada do que ouviu, sobra o eco do eco, −0,25 em 2D. Se subtrai uma cópia atrasada do sinal limpo, não sobra nada.', cancellerFig),
  ];
};
