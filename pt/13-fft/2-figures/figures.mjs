export default k => {
  const { g, line, path, rect, circle, text, masked, plot, axes, box, arrow, step, fmt, range } = k;
  const M = '−';
  const n0 = v => Math.round(v).toLocaleString('pt-BR');
  const rad = d => d * Math.PI / 180;
  const at = (cx, cy, r, deg) => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))];
  const r2 = v => Math.round(v * 100) / 100;

  const head = (x, y, ang, tone = '', s = 9) => {
    const a = rad(ang), w = s * 0.42;
    const bx = x - s * Math.cos(a), by = y - s * Math.sin(a);
    const pts = [[x, y], [bx + w * Math.sin(a), by - w * Math.cos(a)], [bx - w * Math.sin(a), by + w * Math.cos(a)]];
    return path(`M${pts.map(([px, py]) => `${r2(px)} ${r2(py)}`).join('L')}Z`, { cls: `l13-head${tone ? '-' + tone : ''}` });
  };
  const vec = (x1, y1, x2, y2, o = {}) => {
    const { tone = '', s = 9, ...rest } = o;
    const len = Math.hypot(x2 - x1, y2 - y1), ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    if (len < 1) return '';
    const cut = Math.min(s * 0.8, len * 0.5);
    const ex = x2 - cut * Math.cos(rad(ang)), ey = y2 - cut * Math.sin(rad(ang));
    return g(rest, line(x1, y1, ex, ey, { cls: `spoke l13-vec${tone ? '-' + tone : ''}` }), head(x2, y2, ang, tone, s));
  };
  const arcArrow = (cx, cy, r, a0, a1, o = {}) => {
    const { tone = 'soft', s = 8, cls = 'l13-arc' } = o;
    const [x0, y0] = at(cx, cy, r, a0), [x1, y1] = at(cx, cy, r, a1);
    const cw = a1 > a0, large = Math.abs(a1 - a0) > 180 ? 1 : 0;
    const tangent = a1 + (cw ? 90 : -90);
    return g({}, path(`M${r2(x0)} ${r2(y0)}A${r} ${r} 0 ${large} ${cw ? 1 : 0} ${r2(x1)} ${r2(y1)}`, { cls }), head(x1, y1, tangent, tone, s));
  };
  const marker = (kind, x, y, tone = '') => {
    const c = `l13-mk${tone ? '-' + tone : ''}`;
    if (kind === 'circle') return circle(x, y, 4.5, { cls: c });
    if (kind === 'square') return rect(x - 4, y - 4, 8, 8, { cls: c });
    if (kind === 'tri') return path(`M${r2(x)} ${r2(y - 5.5)}L${r2(x + 5)} ${r2(y + 4)}L${r2(x - 5)} ${r2(y + 4)}Z`, { cls: c });
    return '';
  };
  const key = (x, y, items, { dx = 260, dy = 24, cols = items.length } = {}) => g({}, items.map(([draw, label], i) => {
    const lx = x + (i % cols) * dx, ly = y + Math.floor(i / cols) * dy;
    return g({}, draw(lx, ly - 4), text(lx + 34, ly, label, { anchor: 'start', cls: 'k-label' }));
  }));
  const keyLine = (cls, mk = '', tone = '') => (x, y) => g({}, line(x, y, x + 26, y, { cls }), marker(mk, x + 13, y, tone));
  const keySwatch = cls => (x, y) => rect(x + 4, y - 7, 18, 14, { cls });
  const sub = (s, n) => s + String(n).split('').map(c => '₀₁₂₃₄₅₆₇₈₉'[Number(c)]).join('');
  const sup = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]).join('');
  const W8 = j => (j ? `${j * 45}°` : '');

  const multiplyCost = L => {
    const ph = L.phone;
    const left = (x0, y0) => g({},
      text(x0, y0, 'uma amostra vira seta', { anchor: 'start', cls: 'k-name' }),
      text(x0, y0 + 22, 'amostra x, seta da roda (c, d)', { anchor: 'start', cls: 'k-label' }),
      box(x0, y0 + 50, 120, 52, { name: 'x × c', sub: 'parte direita' }),
      box(x0 + 140, y0 + 50, 120, 52, { name: 'x × d', sub: 'parte de cima' }),
      text(x0, y0 + 136, '2 multiplicações', { anchor: 'start', cls: 'k-name-accent' }));
    const right = (x0, y0) => g({},
      text(x0, y0, 'uma seta girada por outra', { anchor: 'start', cls: 'k-name' }),
      text(x0, y0 + 22, 'seta (a, b),', { anchor: 'start', cls: 'k-label' }), text(x0, y0 + 38, 'girada pela seta da roda (c, d)', { anchor: 'start', cls: 'k-label', style: ph ? 'font-size:11px' : undefined }),
      text(x0, y0 + 62, 'nova parte para a direita', { anchor: 'start', cls: 'k-tick' }),
      box(x0, y0 + 70, 104, 44, { name: 'a × c' }), text(x0 + 122, y0 + 98, M, { cls: 'k-name' }), box(x0 + 140, y0 + 70, 104, 44, { name: 'b × d' }),
      text(x0, y0 + 136, 'nova parte para cima', { anchor: 'start', cls: 'k-tick' }),
      box(x0, y0 + 144, 104, 44, { name: 'a × d' }), text(x0 + 122, y0 + 172, '+', { cls: 'k-name' }), box(x0 + 140, y0 + 144, 104, 44, { name: 'b × c' }),
      text(x0, y0 + 222, '4 multiplicações', { anchor: 'start', cls: 'k-name-accent' }));
    if (ph) return [left(20, 36), line(20, 210, 340, 210, { cls: 'k-grid' }), right(20, 244)];
    return [left(28, 44), line(352, 30, 352, 280, { cls: 'k-grid' }), right(384, 44)];
  };

  const workGrid = L => {
    const ph = L.phone;
    const cw = ph ? 1.2 : 2.8, ch = ph ? 2.2 : 2.6;
    const x0 = ph ? 48 : 70, y0 = ph ? 64 : 64, W = 205 * cw, H = 103 * ch, share = 25625 / 410;
    const tx = x0 + W + 8, msAt = ms => y0 + ms / 42.23 * H;
    const lines = [];
    for (let c = 10; c < 205; c += 10) lines.push(line(x0 + c * cw, y0, x0 + c * cw, y0 + H, { cls: 'l13-gridline' }));
    for (let r = 10; r < 103; r += 10) lines.push(line(x0, y0 + r * ch, x0 + W, y0 + r * ch, { cls: 'l13-gridline' }));
    return [
      text(x0, 22, ph ? 'uma fileira por bin, uma coluna por amostra' : 'uma fileira por bin, uma coluna por amostra: cada casinha é uma seta, 2 multiplicações', { anchor: 'start', cls: 'k-label', style: ph ? 'font-size:11px' : undefined }),
      text(x0, y0 - 10, 'amostra 0', { anchor: 'start', cls: 'k-tick' }), text(x0 + W, y0 - 10, '204', { anchor: 'end', cls: 'k-tick' }),
      text(x0 - 6, y0 + 9, ph ? 'bin 0' : 'bin 0', { anchor: 'end', cls: 'k-tick' }), text(x0 - 6, y0 + H, ph ? '102' : 'bin 102', { anchor: 'end', cls: 'k-tick' }),
      rect(x0, y0, W, H, { cls: 'l13-empty' }),
      step(1, 'a grade se enche fileira por fileira enquanto o relógio do chip anda',
        g({}, g({ anim: { k: 'scale', sy: 0, d: 0, len: 4 }, style: `transform-origin:0px ${y0}px` }, rect(x0, y0, W, H, { cls: 'l13-cell' })),
          g({ anim: { k: 'move', dy: -H, d: 0, len: 4 } }, line(x0 + W + 1, y0 + H, tx + 4, y0 + H, { cls: 'l13-clock' })))),
      lines,
      line(x0 + W + 2, y0, x0 + W + 2, y0 + H, { cls: 'k-axis' }),
      text(tx + 6, y0 + 4, ph ? '0' : '0 ms', { anchor: 'start', cls: 'k-tick' }),
      text(tx + 6, y0 + H + 4, ph ? '42,2' : '42,2 ms', { anchor: 'start', cls: 'k-tick' }),
      text(tx + 6, msAt(25.6) + 4, ph ? '25,6' : '25,6 ms', { anchor: 'start', cls: 'k-num' }),
      text(ph ? tx + 6 : tx + 6, y0 - 10, ph ? 'ms' : 'tempo', { anchor: 'start', cls: 'k-tick' }),
      step(2, 'aos 25,6 ms chega o próximo bloco: a parte do chip neste bloco são 25.625 multiplicações',
        g({ anim: { k: 'in', d: 4.2 } }, rect(x0, y0, W, share * ch, { cls: 'l13-budget' }),
          masked(x0 + W / 2, y0 + share * ch / 2 + 5, ph ? 'o chip faz: 25.625' : 'o que o chip faz num bloco: 25.625 multiplicações', { cls: 'k-num', size: ph ? 11 : 12 })),
        ph ? text(180, y0 + H + 58, 'tracejado: o que o chip faz por bloco', { cls: 'k-tick' }) : text(360, y0 + H + 58, 'contorno tracejado: o que o chip faz antes de chegar o próximo bloco', { cls: 'k-tick' })),
      step(3, 'a conta: precisa de 42.230, há 25.625',
        g({ anim: { k: 'in', d: 5.4 } }, text(ph ? 180 : 360, y0 + H + 34, ph ? 'precisa: 42.230, há: 25.625' : 'precisa de 42.230, há 25.625: cerca de 61% da grade', { cls: 'k-note' }))),
    ];
  };

  const backWheel = L => {
    const ph = L.phone;
    const cx = ph ? 180 : 210, cy = ph ? 170 : 175, R = ph ? 92 : 110;
    const pts = [[0, '0°', 'início: direita'], [90, '−90°', 'π/2'], [180, '−180°', 'π'], [270, '−270°', '3π/2']];
    const out = [line(cx - R - 16, cy, cx + R + 16, cy, { cls: 'k-axis' }), line(cx, cy - R - 16, cx, cy + R + 16, { cls: 'k-axis' }), circle(cx, cy, R, { cls: 'k-wheel', fill: 'none' })];
    const [sx, sy] = at(cx, cy, R, 45), [lx45, ly45] = at(cx, cy, R + 12, 45);
    out.push(line(cx, cy, sx, sy, { cls: 'k-guide' }), circle(sx, sy, 4, { cls: 'l13-mk-soft' }), text(lx45 + 2, ly45 + 8, ph ? '45°: um passo' : '45° para trás: um passo', { anchor: 'start', cls: 'k-tick' }));
    out.push(arcArrow(cx, cy, R * 0.32, 0, 88, { tone: '' , cls: 'l13-arc-ink' }), arcArrow(cx, cy, R * 0.5, 0, 178, { tone: '', cls: 'l13-arc-ink' }), arcArrow(cx, cy, R * 0.68, 0, 268, { tone: '', cls: 'l13-arc-ink' }));
    pts.forEach(([d, a, b]) => {
      const [x, y] = at(cx, cy, R, d);
      out.push(circle(x, y, 5, { cls: 'k-stem-dot' }));
      const lx = d === 0 ? x + 8 : d === 180 ? x - 8 : x + 10, ly = d === 90 ? y + 22 : d === 270 ? y - 24 : y - 30;
      const anchor = d === 0 ? 'start' : d === 180 ? 'end' : 'start';
      out.push(text(lx, ly, a, { anchor, cls: 'k-num' }), text(lx, ly + 15, d === 0 ? '0 radianos' : `= ${b}`, { anchor, cls: 'k-tick' }));
    });
    const notes = ph ? [180, cy + R + 66] : [410, 120];
    const [nx, ny] = notes, anchor = ph ? 'middle' : 'start';
    out.push(text(nx, ny, 'para trás = sentido horário', { anchor, cls: 'k-name' }),
      text(nx, ny + 28, '360° = 2π, uma volta', { anchor, cls: 'k-num' }),
      text(nx, ny + 52, '45° = 2π ÷ 8', { anchor, cls: 'k-num' }),
      text(nx, ny + 74, 'um passo da roda do bin 1 com N = 8', { anchor, cls: 'k-tick' }));
    return out;
  };

  const sharedArrows = L => {
    const ph = L.phone;
    const col = (i, x, yA, yB, yS, r) => {
      const a1 = 45 * i, a5 = 225 * i, odd = i % 2 === 1;
      const [ax, ay] = at(x, yA, r - 3, a1), [bx, by] = at(x, yB, r - 3, a5);
      return g({},
        circle(x, yA, r, { cls: 'l13-ring' }), vec(x, yA, ax, ay, { s: 8 }),
        text(x, yA + r + 15, `${(a1 % 360)}°`, { cls: 'k-tick' }),
        circle(x, yB, r, { cls: 'l13-ring' }), vec(x, yB, bx, by, { tone: odd ? 'accent' : '', s: 8 }),
        text(x, yB + r + 15, `${(a5 % 360)}°`, { cls: 'k-tick' }),
        text(x, yS, odd ? 'oposta' : 'igual', { cls: odd ? 'k-num-accent' : 'k-num' }));
    };
    const header = (x, y, i) => text(x, y, i === 0 ? 'n = 0' : String(i), { cls: 'k-tick' });
    const out = [];
    if (ph) {
      [0, 1].forEach(b => {
        const y0 = 30 + b * 250;
        out.push(text(12, y0 + 70, 'bin 1', { anchor: 'start', cls: 'k-name' }), text(12, y0 + 150, 'bin 5', { anchor: 'start', cls: 'k-name' }));
        range(0, 3).forEach(c => {
          const i = b * 4 + c, x = 110 + c * 70;
          out.push(header(x, y0 + 20, i), step(i + 1, `amostra ${i}: bin 1 ${45 * i % 360} graus para trás, bin 5 ${225 * i % 360}, ${i % 2 ? 'opostas' : 'iguais'}`,
            g({ anim: { k: 'in', d: i * 0.7, len: 0.6 } }, col(i, x, y0 + 64, y0 + 144, y0 + 214, 22))));
        });
      });
      out.push(text(180, 548, 'por amostra, para trás: bin 1 45°, bin 5 225°', { cls: 'k-tick' }));
      return out;
    }
    out.push(text(18, 104, 'bin 1', { anchor: 'start', cls: 'k-name' }), text(18, 122, '−45°', { anchor: 'start', cls: 'k-tick' }), text(18, 136, 'por amostra', { anchor: 'start', cls: 'k-tick' }),
      text(18, 194, 'bin 5', { anchor: 'start', cls: 'k-name' }), text(18, 212, '−225°', { anchor: 'start', cls: 'k-tick' }), text(18, 226, 'por amostra', { anchor: 'start', cls: 'k-tick' }));
    range(0, 7).forEach(i => {
      const x = 134 + i * 76;
      out.push(header(x, 50, i), step(i + 1, `amostra ${i}: bin 1 ${45 * i % 360} graus para trás, bin 5 ${225 * i % 360}, ${i % 2 ? 'opostas' : 'iguais'}`,
        g({ anim: { k: 'in', d: i * 0.7, len: 0.6 } }, col(i, x, 100, 190, 266, 26))));
    });
    out.push(text(360, 296, 'ângulos girados para trás a partir da direita, descontadas as voltas de 360°', { cls: 'k-tick' }));
    return out;
  };

  const oddWalk = L => {
    const ph = L.phone, u = ph ? 46 : 46;
    const pA = ph ? [60, 200] : [110, 270], pB = ph ? [60, 420] : [450, 230];
    const [ax, ay] = pA, [bx, by] = pB;
    const walk = [[1, 0, 'x[1]: 1 à direita'], [0, 1, 'x[3]: 1 acima'], [1, 0, 'x[5]: 1 à direita'], [0, 1, 'x[7]: 1 acima']];
    let px = ax, py = ay;
    const steps = walk.map(([dx, dy, s], i) => {
      const nx = px + dx * u, ny = py - dy * u;
      const lab = dx ? text((px + nx) / 2, py + 16, s.split(':')[0], { cls: 'k-tick' }) : text(nx + 8, py - 6, s.split(':')[0], { anchor: 'start', cls: 'k-tick' });
      const o = g({ anim: { k: 'in', d: i * 0.5, len: 0.5 } }, vec(px, py, nx, ny, { s: 8 }), lab);
      [px, py] = [nx, ny];
      return o;
    });
    const L2 = 2.828 * u;
    const titleA = text(ph ? 20 : 60, ph ? 30 : 34, '1. a parte ímpar, em fila', { anchor: 'start', cls: 'k-name' });
    const titleB = text(ph ? 20 : 420, ph ? 270 : 34, '2. girada os 45° que faltam', { anchor: 'start', cls: 'k-name' });
    const A = [titleA,
      text(ph ? 20 : 60, ph ? 50 : 54, 'cada ímpar na roda de 4 amostras', { anchor: 'start', cls: 'k-tick' }),
      line(ax - 10, ay, ax + 2 * u + 30, ay, { cls: 'k-axis' }),
      step(1, 'as quatro setas ímpares, direita, cima, direita, cima, uma depois da outra', g({}, steps)),
      step(2, 'somadas dão 2 à direita e 2 acima: comprimento 2,83, apontando 45 graus para cima',
        g({ anim: { k: 'in', d: 2.2 } }, vec(ax, ay, ax + 2 * u, ay - 2 * u, { tone: '', s: 10, cls: 'l13-thick' }),
          text(ax + 2 * u, ay - 2 * u - 14, '2,83 a 45°', { cls: 'k-num' })),
        g({ anim: { k: 'in', d: 2.2 } }, vec(bx, by, bx + 2 * u, by - 2 * u, { tone: 'faint', s: 9 }),
          text(bx + 2 * u + 6, by - 2 * u - 4, 'antes', { anchor: 'start', cls: 'k-tick' })))];
    const B = [titleB,
      line(bx - 10, by, bx + L2 + 24, by, { cls: 'k-axis' }),
      step(3, 'a parte ímpar gira 45 graus para trás e aponta para a direita, ainda com 2,83',
        g({ anim: { k: 'turn', r0: '-45deg', steps: 8, d: 3.2, len: 1.2 }, style: `transform-origin:${bx}px ${by}px` }, vec(bx, by, bx + L2, by, { s: 10 })),
        arcArrow(bx, by, 2.2 * u, -43, -3, { tone: 'soft' }),
        text(...at(bx, by, 2.2 * u + 12, -26), '−45°', { anchor: 'start', cls: 'k-tick' }),
        text(bx + L2, by + 20, '2,83 à direita', { anchor: 'end', cls: 'k-num' }))];
    return [A, B];
  };

  const butterfly = L => {
    if (L.phone) {
      const xa = 90, xb = 270, yT = 170, yX = 230, yOut = 330;
      return [
        text(xa, 46, 'parte par', { cls: 'k-num' }), text(xb, 46, 'parte ímpar', { cls: 'k-num' }),
        line(xa, 62, xa, yX, { cls: 'k-line' }), line(xb, 62, xb, yT - 24, { cls: 'k-line' }),
        line(xb, yT + 24, xb, yX, { cls: 'k-line' }),
        box(xb - 56, yT - 24, 112, 48, { name: 'gira', sub: 'seta da roda' }),
        line(xa, yX, xa, yOut - 50, { cls: 'k-line' }), line(xb, yX, xb, yOut - 50, { cls: 'k-line' }),
        line(xa, yX, xb, yOut - 50, { cls: 'k-line' }), line(xb, yX, xa, yOut - 50, { cls: 'k-line' }),
        circle(xa, yOut - 36, 14, { cls: 'l13-node' }), text(xa, yOut - 31, '+', { cls: 'k-name' }),
        circle(xb, yOut - 36, 14, { cls: 'l13-node' }), text(xb, yOut - 31, M, { cls: 'k-name' }),
        arrow(L.slug, [[xa, yOut - 22], [xa, yOut + 6]]), arrow(L.slug, [[xb, yOut - 22], [xb, yOut + 6]], { tone: 'accent' }),
        text(xa, yOut + 28, 'bin k', { cls: 'k-num' }), text(xb, yOut + 28, 'bin k + N ÷ 2', { cls: 'k-num-accent' }),
        text(180, yOut + 76, '4 multiplicações: um giro só', { cls: 'k-note' }),
      ];
    }
    const yT = 76, yB = 196, x0 = 190, xt = 300, xc = 440, xd = 550, xo = 580;
    return [
      text(60, yT + 4, 'parte par', { anchor: 'start', cls: 'k-num' }),
      text(60, yB + 4, 'parte ímpar', { anchor: 'start', cls: 'k-num' }),
      line(x0 - 30, yT, xc, yT, { cls: 'k-line' }), line(x0 - 30, yB, xt - 60, yB, { cls: 'k-line' }), line(xt + 60, yB, xc, yB, { cls: 'k-line' }),
      box(xt - 60, yB - 24, 120, 48, { name: 'gira', sub: 'seta da roda' }),
      line(xc, yT, xd - 14, yT, { cls: 'k-line' }), line(xc, yB, xd - 14, yB, { cls: 'k-line' }),
      line(xc, yT, xd - 14, yB, { cls: 'k-line' }), line(xc, yB, xd - 14, yT, { cls: 'k-line' }),
      circle(xd, yT, 14, { cls: 'l13-node' }), text(xd, yT + 5, '+', { cls: 'k-name' }),
      circle(xd, yB, 14, { cls: 'l13-node' }), text(xd, yB + 5, M, { cls: 'k-name' }),
      arrow(L.slug, [[xd + 14, yT], [xo + 8, yT]]), arrow(L.slug, [[xd + 14, yB], [xo + 8, yB]], { tone: 'accent' }),
      text(xo + 14, yT + 4, 'bin k', { anchor: 'start', cls: 'k-num' }),
      text(xo + 14, yB + 4, 'bin k + N ÷ 2', { anchor: 'start', cls: 'k-num-accent' }),
      text(360, 264, 'um giro, quatro multiplicações, para dois bins', { cls: 'k-note' }),
    ];
  };

  const splitTree = L => {
    const ph = L.phone, cell = ph ? 22 : 30, gaps = ph ? [0, 40, 24, 12] : [0, 60, 40, 24];
    const center = ph ? 150 : 290, ys = ph ? [70, 170, 270, 370] : [74, 154, 234, 314];
    const groupsAt = lev => {
      const n = 2 ** lev, size = 8 / n, total = 8 * cell + (n - 1) * gaps[lev];
      let x = center - total / 2;
      const order = [[0, 1, 2, 3, 4, 5, 6, 7], [0, 2, 4, 6, 1, 3, 5, 7], [0, 4, 2, 6, 1, 5, 3, 7], [0, 4, 2, 6, 1, 5, 3, 7]][lev];
      return range(0, n - 1).map(gi => { const o = { x, w: size * cell, items: order.slice(gi * size, gi * size + size) }; x += size * cell + gaps[lev]; return o; });
    };
    const levels = range(0, 3).map(groupsAt);
    const drawLevel = lev => g({}, levels[lev].map(G => g({},
      rect(G.x, ys[lev], G.w, 28, { cls: 'l13-cellbox', rx: 3 }),
      G.items.map((s, i) => g({}, i ? line(G.x + i * cell, ys[lev], G.x + i * cell, ys[lev] + 28, { cls: 'k-grid' }) : '', text(G.x + i * cell + cell / 2, ys[lev] + 19, String(s), { cls: 'k-num' }))))));
    const links = lev => g({}, levels[lev].map((P, pi) => [0, 1].map(c => {
      const C = levels[lev + 1][pi * 2 + c], px = P.x + P.w / 2, cx = C.x + C.w / 2, y1 = ys[lev] + 28, y2 = ys[lev + 1], mid = (y1 + y2) / 2;
      return path(`M${px} ${y1}L${px} ${mid}L${cx} ${mid}L${cx} ${y2}`, { cls: 'l13-link' });
    })));
    const counts = ph
      ? [['128'], ['80'], ['64'], ['48']]
      : [['128', '1 DFT de 8 amostras'], ['80', '2 DFTs de 4: 64', '+ 4 borboletas: 16'], ['64', '4 DFTs de 2: 32', '+ 8 borboletas: 32'], ['48', '8 amostras soltas: 0', '+ 12 borboletas: 48']];
    const cxCount = ph ? 336 : 520;
    const countAt = lev => g({}, text(cxCount, ys[lev] + 18, counts[lev][0], { anchor: ph ? 'end' : 'start', cls: lev === 3 ? 'k-name-accent' : 'k-name' }),
      ...(counts[lev].slice(1).map((s, i) => text(cxCount + 40, ys[lev] + 10 + i * 16, s, { anchor: 'start', cls: 'k-tick' }))));
    const labelsL1 = g({}, masked(levels[1][0].x + levels[1][0].w / 2, ys[1] - 12, 'pares', { cls: 'k-tick', size: 11 }), masked(levels[1][1].x + levels[1][1].w / 2, ys[1] - 12, 'ímpares', { cls: 'k-tick', size: 11 }));
    const ax = ph ? 14 : 22;
    return [
      text(ph ? 10 : 30, 30, ph ? 'divida para baixo, monte para cima' : 'divida em pares e ímpares até sobrar uma amostra, depois monte de volta', { anchor: 'start', cls: 'k-label' }),
      text(cxCount, ph ? 52 : 52, 'multiplicações', { anchor: ph ? 'end' : 'start', cls: 'k-tick' }),
      step(1, 'oito amostras, a DFT simples: 128 multiplicações', g({ anim: { k: 'in', d: 0 } }, drawLevel(0), countAt(0))),
      step(2, 'uma divisão em pares e ímpares: 80', g({ anim: { k: 'in', d: 1 } }, links(0), labelsL1, drawLevel(1), countAt(1))),
      step(3, 'mais uma divisão: 64', g({ anim: { k: 'in', d: 2 } }, links(1), drawLevel(2), countAt(2))),
      step(4, 'até as amostras soltas: 48, só borboletas', g({ anim: { k: 'in', d: 3 } }, links(2), drawLevel(3), countAt(3))),
      step(5, 'montando de volta, três camadas de borboletas',
        g({ anim: { k: 'in', d: 4.2 } }, arrow(L.slug, [[ax, ys[3] + 24], [ax, ys[0] + 4]]),
          ph ? '' : [1, 2, 3].map(l => text(ax + 10, (ys[4 - l] + ys[3 - l] + 28) / 2 + 4, `camada ${l}`, { anchor: 'start', cls: 'k-tick' })),
          ph ? text(180, 430, 'seta: as borboletas montam de volta', { cls: 'k-tick' }) : text(290, 372, 'seta: três camadas de borboletas montam os bins de volta', { cls: 'k-tick' }))),
    ];
  };

  const network = L => {
    const ph = L.phone, BR = [0, 4, 2, 6, 1, 5, 3, 7];
    const pos = p => (ph ? 44 + p * 38 : 70 + p * 40);
    const lay = c => (ph ? [86, 236, 386, 536][c] : [130, 300, 470, 640][c]);
    const P = (c, p) => (ph ? [pos(p), lay(c)] : [lay(c), pos(p)]);
    const out = [];
    for (let l = 1; l <= 3; l++) {
      const span = 2 ** (l - 1), size = 2 ** l;
      for (let b = 0; b < 8; b += size) for (let j = 0; j < span; j++) {
        const top = b + j, bot = top + span, tw = j * (8 / size), hi = l === 3 && top === 1;
        const cls = hi ? 'l13-net-hi' : 'l13-net';
        const [a0x, a0y] = P(l - 1, top), [b0x, b0y] = P(l - 1, bot), [a1x, a1y] = P(l, top), [b1x, b1y] = P(l, bot);
        const lead = 34, tail = 10;
        const off = (x, y, d) => (ph ? [x, y + d] : [x + d, y]);
        const [aSx, aSy] = off(a0x, a0y, lead), [bSx, bSy] = off(b0x, b0y, lead), [aEx, aEy] = off(a1x, a1y, -tail), [bEx, bEy] = off(b1x, b1y, -tail);
        out.push(g({},
          line(a0x, a0y, a1x, a1y, { cls }), line(b0x, b0y, b1x, b1y, { cls }),
          line(aSx, aSy, bEx, bEy, { cls }), line(bSx, bSy, aEx, aEy, { cls }),
          ph ? text(b0x + 5, b0y + 18, W8(tw), { anchor: 'start', cls: hi ? 'k-num-accent' : 'k-num', style: 'font-size:14px' }) : text(b0x + 4, b0y - 8, W8(tw), { anchor: 'start', cls: hi ? 'k-num-accent' : 'k-num', style: 'font-size:15px' }),
          ph ? text(b1x + 8, b1y - 4, M, { anchor: 'start', cls: 'k-name', style: 'font-size:18px' }) : text(b1x - 14, b1y + 18, M, { cls: 'k-name', style: 'font-size:20px' })));
      }
    }
    range(0, 3).forEach(c => range(0, 7).forEach(p => { const [x, y] = P(c, p); out.push(circle(x, y, 3, { cls: c === 3 && (p === 1 || p === 5) ? 'l13-mk-accent' : 'l13-mk' })); }));
    range(0, 7).forEach(p => {
      const [xi, yi] = P(0, p), [xo, yo] = P(3, p), hi = p === 1 || p === 5;
      if (ph) {
        out.push(text(xi, yi - 12, `x[${BR[p]}]`, { cls: 'k-num', style: 'font-size:11px' }),
          text(xo, yo + 20, `X[${p}]`, { cls: hi ? 'k-num-accent' : 'k-num', style: 'font-size:11px' }));
      } else {
        out.push(text(xi - 12, yi + 4, `x[${BR[p]}]`, { anchor: 'end', cls: 'k-num' }),
          text(xo + 12, yo + 4, `X[${p}]`, { anchor: 'start', cls: hi ? 'k-num-accent' : 'k-num' }));
      }
    });
    if (ph) {
      [1, 2, 3].forEach(l => { const y = (lay(l - 1) + lay(l)) / 2; out.push(text(6, y - 4, 'cam.', { anchor: 'start', cls: 'k-tick' }), text(6, y + 10, String(l), { anchor: 'start', cls: 'k-tick' })); });
      out.push(text(180, 600, 'entradas em ordem embaralhada', { cls: 'k-tick' }), text(180, 618, 'ângulo: gire a entrada para trás antes', { cls: 'k-tick' }), text(180, 636, '−: subtrai · grossa: bins 1 e 5', { cls: 'k-tick' }));
    } else {
      
      [1, 2, 3].forEach(l => out.push(text((lay(l - 1) + lay(l)) / 2, 40, `camada ${l}`, { cls: 'k-name' })));
      out.push(text(lay(0) - 12, 40, 'entrada', { anchor: 'end', cls: 'k-tick' }), text(lay(3) + 12, 40, 'bin', { anchor: 'start', cls: 'k-tick' }));
      out.push(text(360, 384, 'ângulo: gire antes a entrada para trás · sem ângulo: sem giro · −: esta saída subtrai', { cls: 'k-tick' }),
        text(360, 404, 'entradas em ordem embaralhada · grossa: a borboleta dos bins 1 e 5', { cls: 'k-tick' }));
    }
    return out;
  };

  const growth = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 92, y: 46, w: 244, h: 222, xs: [3, 10], ys: [1, 7] }) : plot({ x: 110, y: 46, w: 500, h: 250, xs: [3, 10], ys: [1, 7] });
    const Ns = range(3, 10), dir = n => Math.log10(2 * 2 ** n * 2 ** n), fft = n => Math.log10(2 * 2 ** n * n);
    const poly = fn => path(Ns.map((n, i) => `${i ? 'L' : 'M'}${r2(P.X(n))} ${r2(P.Y(fn(n)))}`).join(''), { cls: 'k-curve' });
    const polyF = path(Ns.map((n, i) => `${i ? 'L' : 'M'}${r2(P.X(n))} ${r2(P.Y(fft(n)))}`).join(''), { cls: 'k-curve-accent' });
    const yT = [[1, '10'], [2, '100'], [3, '1.000'], [4, '10.000'], [5, '100.000'], [6, '1.000.000'], [7, '10.000.000']];
    const xT = Ns.map(n => [n, n0(2 ** n)]);
    const ratio = (n, s, side) => {
      const x = P.X(n) + (side === 'left' ? -10 : 10);
      return g({}, line(x, P.Y(dir(n)) + 4, x, P.Y(fft(n)) - 4, { cls: 'l13-bracket' }),
        text(x + (side === 'left' ? -6 : 6), (P.Y(dir(n)) + P.Y(fft(n))) / 2 + 4, s, { anchor: side === 'left' ? 'end' : 'start', cls: 'k-num' }));
    };
    return [
      axes(P, { yTicks: yT, xTicks: xT, zero: false, grid: true }),
      text(P.x0, 26, ph ? 'multiplicações (log, de 10)' : 'multiplicações por bloco (escala log, a partir de 10)', { anchor: 'start', cls: 'k-tick' }),
      text(P.x1, P.y1 + 36, ph ? 'N, amostras (log, de 8)' : 'N, amostras por bloco (escala log, a partir de 8)', { anchor: 'end', cls: 'k-tick' }),
      poly(dir), Ns.map(n => marker('circle', P.X(n), P.Y(dir(n)))),
      polyF, Ns.map(n => marker('square', P.X(n), P.Y(fft(n)), 'accent')),
      ratio(3, '', 'right'), text(P.X(3) + 16, P.y1 - 8, ph ? '2,7×' : '2,7 vezes menos', { anchor: 'start', cls: 'k-num' }), ratio(8, ph ? '32×' : '32 vezes menos', 'right'), ratio(10, '', ph ? 'left' : 'right'),
      text(P.X(10) + (ph ? -16 : 16), (P.Y(dir(10)) + P.Y(fft(10))) / 2 + (ph ? 16 : -4), ph ? '102×' : '102 vezes', { anchor: ph ? 'end' : 'start', cls: 'k-num' }), ph ? '' : text(P.X(10) + 16, (P.Y(dir(10)) + P.Y(fft(10))) / 2 + 12, 'menos', { anchor: 'start', cls: 'k-num' }),
      ph ? key(20, 340, [[keyLine('k-curve', 'circle'), 'DFT simples, 2 × N × N'], [keyLine('k-curve-accent', 'square', 'accent'), 'FFT, 2 × N × log₂ N']], { cols: 1, dy: 24 })
        : key(110, 356, [[keyLine('k-curve', 'circle'), 'DFT simples, 2 × N × N'], [keyLine('k-curve-accent', 'square', 'accent'), 'FFT, 2 × N × log₂ N']], { dx: 280 }),
    ];
  };

  const bitReverse = L => {
    const ph = L.phone, bits = n => n.toString(2).padStart(3, '0'), rev = n => parseInt(bits(n).split('').reverse().join(''), 2);
    const y = i => (ph ? 76 : 70) + i * (ph ? 38 : 32);
    const lx = ph ? 120 : 250, rx = ph ? 240 : 470;
    const out = [
      text(lx, ph ? 44 : 40, 'amostra', { anchor: 'end', cls: 'k-name' }), text(rx, ph ? 44 : 40, 'lugar', { anchor: 'start', cls: 'k-name' }),
    ];
    range(0, 7).forEach(s => {
      const p = rev(s), hi = s === 4;
      out.push(text(lx - 46, y(s) + 4, String(s), { anchor: 'end', cls: hi ? 'k-num-accent' : 'k-num' }), text(lx, y(s) + 4, bits(s), { anchor: 'end', cls: hi ? 'k-num-accent' : 'k-num' }),
        text(rx, y(s) + 4, bits(s), { anchor: 'start', cls: s === 1 ? 'k-num-accent' : 'k-num' }), text(rx + 46, y(s) + 4, String(s), { anchor: 'start', cls: s === 1 ? 'k-num-accent' : 'k-num' }),
        vec(lx + 10, y(s), rx - 12, y(p), { tone: hi ? 'accent' : 'soft-solid', s: 8 }));
    });
    if (ph) out.push(text(180, 400, 'o lugar 1 é 001; ao contrário, 100 é 4', { cls: 'k-tick' }), text(180, 418, 'então a amostra 4 entra no lugar 1', { cls: 'k-tick' }));
    else out.push(text(lx - 46, y(8) + 6, 'n', { anchor: 'end', cls: 'k-tick' }), text(lx, y(8) + 6, 'bits', { anchor: 'end', cls: 'k-tick' }),
      text(rx, y(8) + 6, 'bits', { anchor: 'start', cls: 'k-tick' }), text(rx + 46, y(8) + 6, 'p', { anchor: 'start', cls: 'k-tick' }),
      text(360, y(8) + 34, 'bits lidos de trás para a frente: a amostra 4 (100) vai para o lugar 1 (001)', { cls: 'k-tick' }));
    return out;
  };

  const bins256 = L => {
    const ph = L.phone;
    const tones = [[697, 22], [770, 25], [852, 27], [941, 30], [1209, 39], [1336, 43], [1477, 47], [1633, 52]];
    const panel = (x0, w, f0, f1, y0, list, nameY) => {
      const X = f => x0 + (f - f0) / (f1 - f0) * w, axisY = y0 + 150, tonesIn = list;
      const out = [];
      const bins = range(Math.ceil(f0 / 31.25), Math.floor(f1 / 31.25));
      const toneBins = tonesIn.map(t => t[1]);
      bins.forEach(b => { if (b > Math.min(...toneBins) && b < Math.max(...toneBins) && !toneBins.includes(b)) out.push(rect(X(b * 31.25 - 15.625), y0 + 70, X(31.25) - X(0), axisY - y0 - 70, { cls: 'l13-shade' })); });
      range(Math.ceil(f0 / 39.0244), Math.floor(f1 / 39.0244)).forEach(b => out.push(line(X(b * 39.0244), y0 + 6, X(b * 39.0244), y0 + 26, { cls: 'k-curve-soft' })));
      out.push(line(x0, y0 + 16, x0 + w, y0 + 16, { cls: 'k-grid' }));
      out.push(line(x0, axisY, x0 + w, axisY, { cls: 'k-axis' }));
      bins.forEach(b => out.push(line(X(b * 31.25), axisY - 8, X(b * 31.25), axisY + (toneBins.includes(b) ? 8 : 4), { cls: 'k-axis' })));
      tonesIn.forEach(([f, b], i) => {
        const hi = f === 770, ty = y0 + 70 - (ph && i % 2 ? 0 : 0);
        out.push(line(X(f), ty + 6, X(b * 31.25), axisY - 10, { cls: 'l13-leader' }), circle(X(f), ty, 5, { cls: hi ? 'l13-mk-accent' : 'l13-mk' }),
          text(X(f), ty - 12, n0(f), { cls: hi ? 'k-num-accent' : 'k-num', style: ph ? 'font-size:11px' : undefined }),
          text(X(b * 31.25), axisY + 22, String(b), { cls: 'k-tick' }));
      });
      out.push(text(x0 + w, axisY + 40, nameY, { anchor: 'end', cls: 'k-tick' }));
      return [out, X];
    };
    if (ph) {
      const [a, Xa] = panel(40, 290, 670, 970, 40, tones.slice(0, 4), 'tons das fileiras, Hz (de 670)');
      const [b] = panel(40, 290, 1180, 1660, 280, tones.slice(4), 'tons das colunas, Hz (de 1.180)');
      return [a, b,
        text(40, 30, 'tracejado: bins com N = 205, para comparar', { anchor: 'start', cls: 'k-tick' }),
        text(40, 500, '770 Hz: a 0,36 bin do bin 25', { anchor: 'start', cls: 'k-num-accent', style: 'font-size:11px' }),
        text(40, 524, 'números sob o eixo: bins com N = 256', { anchor: 'start', cls: 'k-tick' }),
        key(30, 554, [[keySwatch('l13-shade'), 'um bin vazio entre dois tons']], { cols: 1 })];
    }
    const [p, X] = panel(50, 630, 650, 1650, 50, tones, 'Hz (eixo de 650); marcas: bins com N = 256, a cada 31,25 Hz');
    return [p,
      text(50, 46, 'bins com N = 205, a cada 39,02 Hz (tracejados, para comparar)', { anchor: 'start', cls: 'k-tick' }),
      text(50, 290, '770 Hz fica a 0,36 bin (11,25 Hz) do bin 25, a maior distância entre um tom e o seu bin', { anchor: 'start', cls: 'k-num-accent' }),
      key(50, 326, [[(x, y) => g({}, line(x + 13, y - 8, x + 13, y + 8, { cls: 'k-axis' })), 'bin com N = 256'], [keySwatch('l13-shade'), 'bin vazio'], [(x, y) => circle(x + 13, y, 5, { cls: 'l13-mk' }), 'tom do teclado'], [(x, y) => line(x + 13, y - 8, x + 13, y + 8, { cls: 'k-curve-soft' }), 'bin com N = 205']], { dx: 160 })];
  };

  const budget = L => {
    const ph = L.phone;
    const rows = range(0, 8).map(s => { const m = 256 >> s, small = m > 1 ? (2 ** s) * 2 * m * m : 0, bf = s * 512; return { s, small, bf, total: small + bf, fits: small + bf <= 32000 }; });
    const seg = fits => (fits ? 'l13-solid' : 'l13-hollow');
    const dots = (x, y, w, h) => g({}, rect(x, y, w, h, { fill: `url(#${L.slug}-dots)` }), rect(x, y, w, h, { cls: 'l13-dots-edge' }));
    const keyItems = [[keySwatch('l13-solid'), 'DFTs pequenas, cabem'], [keySwatch('l13-hollow'), 'DFTs pequenas, passam'], [(x, y) => dots(x + 4, y - 7, 18, 14), 'contas das borboletas']];
    const out = [];
    if (ph) {
      const P = plot({ x: 44, y: 60, w: 250, h: 360, xs: [0, 140000], ys: [-0.6, 8.6] });
      const bh = 24;
      rows.forEach(r => {
        const yc = P.y0 + (r.s + 0.5) / 9.2 * P.h, y = yc - bh / 2, xs = P.X(0), xm = P.X(r.small), xe = P.X(r.total);
        if (r.small) out.push(rect(xs, y, xm - xs, bh, { cls: seg(r.fits) }));
        if (r.bf) out.push(dots(xm, y, Math.max(xe - xm, 2), bh));
        out.push(masked(Math.max(xe, xs + 2) + 6, yc + 4, n0(r.total), { anchor: 'start', cls: r.fits ? 'k-num' : 'k-tick', size: 12 }), text(xs - 8, yc + 4, String(r.s), { anchor: 'end', cls: 'k-tick' }));
      });
      out.push(line(P.X(0), P.y0 - 6, P.X(0), P.y1 + 6, { cls: 'k-axis' }), line(P.X(0), P.y1 + 6, P.X(140000), P.y1 + 6, { cls: 'k-axis' }));
      [[0, '0'], [50000, '50.000'], [100000, '100.000']].forEach(([v, t]) => out.push(line(P.X(v), P.y1 + 6, P.X(v), P.y1 + 12, { cls: 'k-axis' }), text(P.X(v), P.y1 + 26, t, { cls: 'k-tick' })));
      out.unshift(line(P.X(32000), P.y0 - 14, P.X(32000), P.y1 + 6, { cls: 'k-curve-soft' }), text(P.X(32000) + 4, P.y0 - 18, '32.000: o orçamento', { anchor: 'start', cls: 'k-num' }));
      out.push(text(14, 24, 'divisões com N = 256, contas por bloco', { anchor: 'start', cls: 'k-tick' }), text(P.x1, P.y1 + 44, 'eixo desde 0', { anchor: 'end', cls: 'k-tick' }),
        text(20, P.y1 + 72, '205 = 5 × 41: não dá para dividir', { anchor: 'start', cls: 'k-label' }),
        key(20, P.y1 + 102, [...keyItems, [keyLine('k-curve-soft'), 'o orçamento do chip']], { cols: 1, dy: 22 }));
      return [dotsDef(L.slug), out];
    }
    const P = plot({ x: 110, y: 50, w: 470, h: 250, xs: [-0.6, 8.6], ys: [0, 140000] });
    const bw = 30;
    rows.forEach(r => {
      const x = P.X(r.s) - bw / 2, yb = P.Y(0), ym = P.Y(r.small), ye = P.Y(r.total);
      if (r.small) out.push(rect(x, ym, bw, yb - ym, { cls: seg(r.fits) }));
      if (r.bf) out.push(dots(x, ye, bw, Math.max(ym - ye, 2)));
      out.push(text(P.X(r.s), Math.min(ye, yb - 2) - 8, n0(r.total), { cls: r.fits ? 'k-num' : 'k-tick', style: 'font-size:11px' }));
    });
    out.push(axes(P, { yTicks: [[0, '0'], [50000, '50.000'], [100000, '100.000']], xTicks: range(0, 8).map(s => [s, String(s)]), zero: false }));
    out.push(line(P.x0, P.Y(32000), P.x1 + 10, P.Y(32000), { cls: 'k-curve-soft' }), text(P.x1 + 14, P.Y(32000) + 4, '32.000:', { anchor: 'start', cls: 'k-num' }), text(P.x1 + 14, P.Y(32000) + 20, 'o orçamento', { anchor: 'start', cls: 'k-tick' }), text(P.x1 + 14, P.Y(32000) + 34, 'por bloco', { anchor: 'start', cls: 'k-tick' }));
    out.push(text(P.x0, 30, 'multiplicações por bloco (desde 0)', { anchor: 'start', cls: 'k-tick' }), text(P.x1, P.y1 + 36, 'divisões, com N = 256', { anchor: 'end', cls: 'k-tick' }),
      text(P.x1 + 14, 60, '205 = 5 × 41:', { anchor: 'start', cls: 'k-label' }), text(P.x1 + 14, 76, 'não se divide', { anchor: 'start', cls: 'k-label' }));
    out.push(key(40, 372, keyItems, { dx: 200 }));
    return [dotsDef(L.slug), out];
  };
  const dotsDef = slug => `<defs><pattern id="${slug}-dots" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" class="l13-dots-bg"/><circle cx="2.5" cy="2.5" r="1.1" class="l13-dots-dot"/></pattern></defs>`;

  const wrapWheel = L => {
    const ph = L.phone;
    const wheel = (k, cx, cy, r) => {
      const dirs = {};
      range(0, 3).forEach(n => { const a = (90 * k * n) % 360; (dirs[a] = dirs[a] || []).push(n); });
      return g({}, line(cx - r - 8, cy, cx + r + 8, cy, { cls: 'k-grid' }), line(cx, cy - r - 8, cx, cy + r + 8, { cls: 'k-grid' }), circle(cx, cy, r, { cls: 'l13-ring' }),
        Object.entries(dirs).map(([a, ns]) => {
          const [x, y] = at(cx, cy, r, Number(a)), [lx, ly] = at(cx, cy, r + 16, Number(a));
          const anchor = Number(a) === 0 ? 'start' : Number(a) === 180 ? 'end' : 'middle';
          const lab = ns.length === 4 ? 'todas' : ns.join(', ');
          return g({}, vec(cx, cy, x, y, { s: 8, tone: k >= 4 ? 'accent' : '' }), text(Number(a) === 0 ? lx - 10 : Number(a) === 180 ? lx + 10 : lx, ly + (Number(a) === 90 ? 10 : Number(a) === 270 ? 0 : 4), lab, { anchor, cls: 'k-tick' }));
        }));
    };
    const sub = k => (k < 4 ? `${k * 90}° por amostra` : `${k * 90}° = 360° + ${(k - 4) * 90}°`);
    const out = [];
    if (ph) {
      range(0, 3).forEach(k => {
        const y = 100 + k * 170;
        out.push(step(k * 2 + 1, `bin ${k}: ${k * 90} graus para trás por amostra`, g({ anim: { k: 'in', d: k * 0.8, len: 0.6 } }, text(90, y - 64, `bin ${k}`, { cls: 'k-name' }), text(90, y + 70, sub(k), { cls: 'k-tick' }), wheel(k, 90, y, 32))),
          step(k * 2 + 2, `bin ${k + 4}: ${(k + 4) * 90} graus, cai em cima do bin ${k}`, g({ anim: { k: 'in', d: 3.4 + k * 0.8, len: 0.6 } }, text(270, y - 64, `bin ${k + 4}`, { cls: 'k-name' }), text(270, y + 70, sub(k + 4), { cls: 'k-tick' }), wheel(k + 4, 270, y, 32), text(180, y + 5, '=', { cls: 'k-name' }))));
      });
      out.push(text(180, 716, 'números: as amostras que apontam ali', { cls: 'k-tick' }));
      return out;
    }
    range(0, 7).forEach(k => {
      const c = k % 4, row = Math.floor(k / 4), cx = 120 + c * 160, cy = row ? 344 : 130;
      out.push(step(k + 1, `bin ${k}: ${k * 90} graus para trás por amostra${k >= 4 ? `, as mesmas setas do bin ${k - 4}` : ''}`,
        g({ anim: { k: 'in', d: k * 0.8, len: 0.6 } }, text(cx, cy - 74, `bin ${k}`, { cls: 'k-name' }), text(cx, cy + 80, sub(k), { cls: 'k-tick' }), wheel(k, cx, cy, 38))));
    });
    range(0, 3).forEach(c => out.push(text(120 + c * 160, 240, '= mesmas setas', { cls: 'k-name' })));
    out.push(text(360, 456, 'roda de 4 amostras; o número em cada seta diz que amostras apontam ali', { cls: 'k-tick' }));
    return out;
  };

  const goertzelS = (f, N = 205, k = 20) => {
    const c = 2 * Math.cos(2 * Math.PI * k / N); let s1 = 0, s2 = 0; const out = [];
    for (let n = 0; n < N; n++) { const x = f.reduce((a, t) => a + Math.cos(2 * Math.PI * t * n / 8000), 0); const s = x + c * s1 - s2; s2 = s1; s1 = s; out.push(s); }
    return out;
  };
  const S5 = goertzelS([770, 1336]), SW = goertzelS([1336]);

  const goertzelSwing = L => {
    const ph = L.phone, th = 360 * 20 / 205;
    const cx = ph ? 120 : 120, cy = ph ? 150 : 170, R = ph ? 70 : 72;
    const [px, py] = at(cx, cy, R, -th), [qx, qy] = at(cx, cy, R, th);
    const cross = (x, y) => g({}, line(x - 6, y - 6, x + 6, y + 6, { cls: 'l13-pole' }), line(x + 6, y - 6, x - 6, y + 6, { cls: 'l13-pole' }));
    const circ = [
      text(ph ? 20 : 24, ph ? 34 : 40, 'os polos no círculo unitário', { anchor: 'start', cls: 'k-name' }),
      line(cx - R - 14, cy, cx + 2 * R * Math.cos(rad(th)) + 4, cy, { cls: 'k-axis' }), line(cx, cy - R - 14, cx, cy + R + 14, { cls: 'k-axis' }),
      circle(cx, cy, R, { cls: 'k-wheel', fill: 'none' }),
      step(1, 'polos no ponto do bin 20, 35,1 graus para cima, e no espelho dele',
        g({ anim: { k: 'in', d: 0 } }, cross(px, py), cross(qx, qy),
          text(px + 4, py - 12, 'p: 35,1°', { anchor: 'start', cls: 'k-num' }), text(qx + 4, qy + 22, 'o espelho', { anchor: 'start', cls: 'k-num' }))),
      step(2, 'p mais o espelho: as partes para cima e para baixo se cancelam, e sobra 1,636 no eixo horizontal',
        g({ anim: { k: 'in', d: 1 } }, vec(cx, cy, px, py, { tone: 'soft-solid', s: 8 }), vec(px, py, px + (qx - cx), py + (qy - cy), { tone: 'soft-solid', s: 8 }),
          vec(cx, cy + 3, cx + 2 * R * Math.cos(rad(th)), cy + 3, { s: 9 }),
          text(cx + 2 * R * Math.cos(rad(th)) + 8, cy + 4, ph ? '1,636' : 'soma: 1,636', { anchor: 'start', cls: 'k-num' }))),
      text(ph ? 20 : 24, cy + R + (ph ? 48 : 52), 'cima e baixo se cancelam: 2 × cos 35,1°', { anchor: 'start', cls: 'k-tick' }),
    ];
    const P = ph ? plot({ x: 54, y: 340, w: 270, h: 171, xs: [0, 204], ys: [-190, 190] }) : plot({ x: 370, y: 60, w: 310, h: 190, xs: [0, 204], ys: [-190, 190] });
    const Q = ph ? plot({ x: 54, y: 556, w: 270, h: 27, xs: [0, 204], ys: [-30, 30] }) : plot({ x: 370, y: 300, w: 310, h: 30, xs: [0, 204], ys: [-30, 30] });
    const poly = (s, cls, anim) => path(s.map((v, n) => `${n ? 'L' : 'M'}${r2(P.X(n))} ${r2(P.Y(v))}`).join(''), { cls, ...(anim ? { pathLength: 1, anim } : {}) });
    const note = (n, v, s, dx = 0, dy = -10, anchor = 'middle') => g({}, circle(P.X(n), P.Y(v), 3, { cls: 'l13-mk' }), text(P.X(n) + dx, P.Y(v) + dy, s, { anchor, cls: 'k-num', style: 'font-size:11px' }));
    const i10 = S5.slice(0, 10).reduce((b, v, i) => (Math.abs(v) > Math.abs(S5[b]) ? i : b), 0);
    const i100 = range(95, 105).reduce((b, i) => (Math.abs(S5[i]) > Math.abs(S5[b]) ? i : b), 95);
    const plotPart = [
      text(P.x0, P.y0 - 20, 's[n], a saída do filtro', { anchor: 'start', cls: 'k-name' }),
      axes(P, { yTicks: [[150, '150'], [0, '0'], [-150, `${M}150`]], xTicks: [[0, 'n = 0'], [100, '100'], [204, '204']] }),
      step(3, 'a tecla 5 faz o som crescer sem parar: cerca de 8,5 nas dez primeiras amostras, 90 perto da amostra 100, 158 perto do fim',
        g({}, poly(S5, 'k-curve', { k: 'draw', d: 2, len: 3 }),
          g({ anim: { k: 'in', d: 4.6 } }, circle(P.X(i10), P.Y(S5[i10]), 3, { cls: 'l13-mk' }), line(P.X(i10), P.Y(S5[i10]) - 5, P.X(i10), P.Y(48), { cls: 'l13-leader' }), text(P.X(i10), P.Y(48) - 6, `${M}8,5`, { cls: 'k-num', style: 'font-size:11px' }),
            note(i100, S5[i100], '90', 0, S5[i100] > 0 ? -10 : 20), circle(P.X(203), P.Y(S5[203]), 3, { cls: 'l13-mk' }), text(P.X(203) - 8, P.Y(S5[203]) + 4, `${M}158`, { anchor: 'end', cls: 'k-num', style: 'font-size:11px' }), marker('circle', P.X(204), P.Y(S5[204]))))),
      step(4, 'um tom no ritmo errado, 1.336 Hz sozinho, continua pequeno',
        g({ anim: { k: 'in', d: 5.4 } }, text(Q.x0, Q.y0 - 12, 'só 1.336 Hz, mesma escala: ritmo errado', { anchor: 'start', cls: 'k-num', style: 'font-size:11px' }), line(Q.x0, Q.Y(0), Q.x1, Q.Y(0), { cls: 'k-grid' }),
          path(SW.map((v, n) => `${n ? 'L' : 'M'}${r2(Q.X(n))} ${r2(Q.Y(v))}`).join(''), { cls: 'k-curve-accent' }))),
      ph ? key(20, 610, [[keyLine('k-curve', 'circle'), 'tecla 5, 770 + 1.336 Hz']], { cols: 1 })
        : key(370, 368, [[keyLine('k-curve', 'circle'), 'tecla 5 (770 + 1.336 Hz), filtro do bin 20']], { cols: 1 }),
    ];
    return [circ, plotPart];
  };

  const goertzelFinal = L => {
    const ph = L.phone, sc = ph ? 1.15 : 1.45;
    const ox = ph ? 30 + 175 * sc : 40 + 175 * sc, oy = ph ? 60 + 105 * sc : 60 + 105 * sc;
    const X = v => ox + v * sc, Y = v => oy - v * sc;
    const a = -117.189, wr = -129.345, wi = 90.979, yr = 12.157, yi = -90.979, th = 360 * 20 / 205, rB = 158.14 * sc;
    const out = [
      line(X(-175), oy, X(40), oy, { cls: 'k-axis' }), line(ox, Y(105), ox, Y(-105), { cls: 'k-axis' }),
      text(ox + 6, Y(105) + 10, 'cima', { anchor: 'start', cls: 'k-tick' }),
      arcArrow(ox, oy, rB, 180, 180 + th, { tone: 'soft', cls: 'l13-arc' }),
      text(...at(ox, oy, rB - 16, 180 + th / 2), '−35,1°', { anchor: 'start', cls: 'k-tick' }),
      circle(X(-158.14), oy, 4, { cls: 'l13-mk-soft' }),
      text(X(-158.14) + 6, oy - 12, ph ? `${M}158,1` : `s[N${M}2] = ${M}158,1`, { anchor: 'start', cls: 'k-tick' }),
      vec(ox, oy, X(wr), Y(wi), { tone: 'soft', s: 9 }),
      vec(ox, oy, X(a), oy, { s: 10, cls: 'l13-thick' }),
      text((ox + X(a)) / 2, oy - 10, `s[N${M}1]`, { cls: 'k-num' }),
      vec(X(a), oy, X(a - wr), Y(-wi), { s: 10 }),
      vec(ox, oy, X(yr), Y(yi), { tone: 'accent', s: 11 }),
      text(X(yr) + 8, Y(yi) + 4, '91,8', { anchor: 'start', cls: 'k-num-accent' }),
    ];
    const notes = [
      ['1', `s[N${M}1] = ${M}117,2, a última saída`, 'k-num'],
      ['2', `s[N${M}2] = ${M}158,1, girada −35,1°:`, 'k-num'],
      ['', `${M}129,3 à direita, 91,0 acima (tracejada)`, 'k-num'],
      ['3', 'subtraia, ponta com cauda:', 'k-num'],
      ['', `12,2 à direita, 91,0 abaixo`, 'k-num'],
      ['4', 'comprimento 91,8: semelhança do bin 20', 'k-num-accent'],
    ];
    const [nx, ny, dy] = ph ? [20, 330, 19] : [400, 110, 24];
    notes.forEach(([n, s, c], i) => out.push(text(nx, ny + i * dy, n, { anchor: 'start', cls: 'k-tick' }), text(nx + 18, ny + i * dy, s, { anchor: 'start', cls: c })));
    out.push(text(ph ? 20 : 40, ph ? 30 : 34, ph ? `bin 20 com N = 205` : `o último passo de Goertzel no bin 20, com N = 205`, { anchor: 'start', cls: 'k-label' }));
    out.push(text(nx, ny + notes.length * dy + (ph ? 10 : 16), 'tracejada: a seta girada, desenhada', { anchor: 'start', cls: 'k-tick' }), text(nx, ny + notes.length * dy + (ph ? 26 : 32), 'a partir do centro, para comparar', { anchor: 'start', cls: 'k-tick' }));
    return out;
  };

  const crossover = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 60, y: 46, w: 280, h: 220, xs: [0, 20], ys: [0, 6000] }) : plot({ x: 100, y: 46, w: 520, h: 230, xs: [0, 20], ys: [0, 6000] });
    const bs = range(0, 20, 2);
    return [
      axes(P, { yTicks: [[0, '0'], [2000, '2.000'], [4096, '4.096'], [6000, '6.000']], xTicks: (ph ? [0, 8, 16, 20] : [0, 4, 8, 12, 16, 20]).map(b => [b, String(b)]), zero: false, grid: true }),
      text(P.x0, 26, ph ? 'multiplicações, N = 256 (desde 0)' : 'multiplicações por bloco, N = 256 (desde 0)', { anchor: 'start', cls: 'k-tick' }),
      text(P.x1, P.y1 + 36, 'bins calculados (desde 0)', { anchor: 'end', cls: 'k-tick' }),
      line(P.X(8), P.y0, P.X(8), P.y1, { cls: 'k-guide' }),
      text(P.X(8) + 6, P.y0 + 12, ph ? '8 bins de tecla' : 'os 8 bins do teclado', { anchor: 'start', cls: 'k-tick' }),
      path(`M${P.X(0)} ${P.Y(0)}L${P.X(20)} ${P.Y(5160)}`, { cls: 'k-curve' }), bs.map(b => marker('tri', P.X(b), P.Y(258 * b))),
      path(`M${P.X(0)} ${P.Y(4096)}L${P.X(20)} ${P.Y(4096)}`, { cls: 'k-curve-accent' }), bs.map(b => marker('square', P.X(b), P.Y(4096), 'accent')),
      text(P.X(8) + 8, P.Y(2064) + 18, '2.064', { anchor: 'start', cls: 'k-num' }),
      text(P.X(16) + 8, P.Y(4128) + 18, '4.128', { anchor: 'start', cls: 'k-num' }),
      line(P.X(15.88), P.Y(4096) + 8, P.X(15.88), P.y1, { cls: 'k-guide' }),
      text(P.X(15.88) - 6, P.y1 - 10, ph ? '15,9' : 'cruzam em 15,9 bins', { anchor: 'end', cls: 'k-num-accent' }),
      ph ? key(20, 330, [[keyLine('k-curve', 'tri'), 'Goertzel, 258 por bin'], [keyLine('k-curve-accent', 'square', 'accent'), 'FFT, 4.096 por todos']], { cols: 1, dy: 22 })
        : key(100, 340, [[keyLine('k-curve', 'tri'), 'Goertzel, 258 por bin'], [keyLine('k-curve-accent', 'square', 'accent'), 'FFT, 4.096 por todos os bins']], { dx: 260 }),
    ];
  };

  const CSS = `.k-fig .l13-vec { stroke: var(--ink); stroke-width: 2; }
.k-fig .l13-vec-accent { stroke: var(--accent); stroke-width: 2.5; }
.k-fig .l13-vec-soft { stroke: var(--ink-soft); stroke-width: 1.6; stroke-dasharray: 6 5; }
.k-fig .l13-vec-soft-solid { stroke: var(--ink-soft); stroke-width: 1.5; }
.k-fig .l13-vec-faint { stroke: var(--ink-soft); stroke-width: 1.5; opacity: 0.45; }
.k-fig .l13-thick .l13-vec { stroke-width: 2.8; }
.k-fig .l13-head { fill: var(--ink); stroke: none; }
.k-fig .l13-head-accent { fill: var(--accent); stroke: none; }
.k-fig .l13-head-soft, .k-fig .l13-head-soft-solid { fill: var(--ink-soft); stroke: none; }
.k-fig .l13-head-faint { fill: var(--ink-soft); opacity: 0.45; stroke: none; }
.k-fig .l13-arc { stroke: var(--ink-soft); stroke-width: 1.5; fill: none; }
.k-fig .l13-arc-ink { stroke: var(--ink); stroke-width: 1.5; fill: none; }
.k-fig .l13-ring { fill: none; stroke: var(--rule); stroke-width: 1.2; }
.k-fig .l13-mk { fill: var(--ink); stroke: none; }
.k-fig .l13-mk-accent { fill: var(--accent); stroke: none; }
.k-fig .l13-mk-soft { fill: var(--paper); stroke: var(--ink-soft); stroke-width: 1.5; }
.k-fig .l13-empty { fill: var(--paper-2); }
.k-fig .l13-cell { fill: var(--ink-soft); opacity: 0.6; }
.k-fig .l13-gridline { stroke: var(--paper); stroke-width: 0.7; }
.k-fig .l13-clock { stroke: var(--ink); stroke-width: 3; }
.k-fig .l13-budget { fill: none; stroke: var(--ink); stroke-width: 2; stroke-dasharray: 6 5; }
.k-fig .l13-node { fill: var(--paper); stroke: var(--ink); stroke-width: 1.5; }
.k-fig .l13-cellbox { fill: var(--paper-2); stroke: var(--ink); stroke-width: 1.2; }
.k-fig .l13-link { fill: none; stroke: var(--ink-soft); stroke-width: 1.2; }
.k-fig .l13-net { stroke: var(--ink-soft); stroke-width: 1.2; }
.k-fig .l13-net-hi { stroke: var(--accent); stroke-width: 4.5; }
.k-fig .l13-bracket { stroke: var(--ink-soft); stroke-width: 1.2; }
.k-fig .l13-shade { fill: var(--paper-2); }
.k-fig .l13-leader { stroke: var(--ink-soft); stroke-width: 1; }
.k-fig .l13-solid { fill: var(--ink); }
.k-fig .l13-hollow { fill: var(--paper); stroke: var(--ink); stroke-width: 1.5; }
.k-fig .l13-dots-bg { fill: var(--paper); }
.k-fig .l13-dots-dot { fill: var(--ink); }
.k-fig .l13-dots-edge { fill: none; stroke: var(--ink); stroke-width: 1.2; }
.k-fig .l13-pole { stroke: var(--ink); stroke-width: 2.2; }`;

  const fig = (name, size, title, desc, caption, body, notes) => ({ name, w: 720, h: size[0], phone: { w: 360, h: size[1] }, title, desc, caption, steps: notes ? notes.length : 0, ...(notes && { notes }), css: CSS, eyebrow: 'Lição 13 · a FFT', body: (kk, L) => body(L) });

  return [
    fig('multiply-cost', [300, 500], 'Quanto custa cada operação',
      'Transformar uma amostra em seta custa duas multiplicações, x vezes c e x vezes d; girar uma seta com outra custa quatro, a vezes c menos b vezes d para a parte da direita e a vezes d mais b vezes c para a parte de cima.',
      'Cada bloquinho é uma multiplicação. Uma amostra virar seta custa duas, e uma seta girar outra custa quatro.', multiplyCost),
    fig('work-grid', [440, 400], 'A conta de um bloco',
      'Uma grade de 103 bins por 205 amostras, cada casinha com duas multiplicações, 42.230 ao todo; quando o próximo bloco chega, depois de 25,6 ms, o chip fez 25.625 delas, cerca de 61%, contornadas.',
      'Uma fileira por bin, uma coluna por amostra: 42.230 multiplicações num bloco.', workGrid, ['Cada casinha da grade é uma amostra transformada em seta: 103 fileiras de 205.', 'Quando o próximo bloco chega, o chip só fez o que está dentro do tracejado: 25.625.', 'Precisa de 42.230 e só há 25.625.']),
    fig('back-wheel', [330, 470], 'Girar para trás, em graus e radianos',
      'Girando para trás, no sentido horário, a partir da direita: 90 graus aponta para baixo, 180 para a esquerda, 270 para cima; em radianos, π/2, π e 3π/2, com 360 graus iguais a 2π e 45 graus iguais a 2π ÷ 8.',
      'Para trás quer dizer no sentido horário. Cada giro está escrito em graus e em radianos, em que uma volta inteira é 2π.', backWheel),
    fig('shared-arrows', [310, 560], 'Os bins 1 e 5 dividem as setas',
      'Em cada amostra de 0 a 7, a roda de teste do bin 1 e a do bin 5: nas amostras pares as duas setas são idênticas, nas ímpares apontam para lados opostos.',
      'O bin 1 contra o bin 5, amostra por amostra. Nas pares, a mesma seta. Nas ímpares, a seta se inverte, com meia volta de diferença.', sharedArrows, ['Amostra 0: as duas rodas apontam para a direita.', 'Amostra 1: lados opostos.', 'Amostra 2: as duas apontam para baixo.', 'Amostra 3: opostas de novo.', 'Amostra 4: iguais.', 'Amostra 5: opostas.', 'Amostra 6: iguais.', 'Amostra 7: opostas. As pares concordam, e as ímpares se invertem.']),
    fig('odd-walk', [300, 500], 'A parte ímpar, na mão',
      'As quatro setas ímpares, direita, cima, direita, cima, somam uma seta de comprimento 2,83 a 45 graus; girada 45 graus para trás, ela aponta para a direita.',
      'A parte ímpar em fila, ponta com cauda, e depois girada os 45° que faltam.', oddWalk, ['As quatro amostras ímpares em fila: direita, cima, direita, cima.', 'Juntas elas fazem uma seta de comprimento 2,83, a 45°.', 'Gire a seta 45° para trás, uma vez, e ela aponta para a direita.']),
    fig('butterfly', [290, 440], 'Uma borboleta',
      'Entram a parte par e a parte ímpar; a ímpar é girada por uma seta da roda de teste; traços cruzados somam o resultado à parte par para o bin k e subtraem para o bin k + N ÷ 2.',
      'A parte ímpar é girada uma vez. Os traços cruzados somam o resultado no bin k e subtraem no bin meio bloco adiante.', butterfly),
    fig('split-tree', [390, 450], 'Dividindo até o fim',
      'Um bloco de 8 amostras se divide em pares e ímpares, e de novo, até amostras soltas; as multiplicações caem de 128 na DFT simples para 80 com uma divisão, 64 com duas e 48 até o fim, onde só restam borboletas.',
      'Cada nível divide cada bloco em amostras pares e ímpares. Os números contam as multiplicações se você parar de dividir naquele nível.', splitTree, ['Oito amostras, a DFT simples: 128 multiplicações.', 'Uma divisão em pares e ímpares: 80.', 'Mais uma divisão: 64.', 'Até as amostras soltas: 48, só borboletas.', 'Agora monte de volta, com três camadas de borboletas.']),
    fig('butterfly-network', [420, 650], 'A FFT de 8 amostras',
      'Três camadas de quatro borboletas; as entradas chegam em ordem embaralhada, x[0], x[4], x[2], x[6], x[1], x[5], x[3], x[7]; cada giro tem o seu ângulo escrito, e os bins aparecem em ordem, de X[0] a X[7]; a borboleta que faz os bins 1 e 5 está destacada.',
      'Leia das entradas para os bins: três camadas de quatro borboletas. Um ângulo quer dizer que aquela entrada é girada para trás antes de ser somada e subtraída; sem ângulo, não há giro. A borboleta grossa faz os bins 1 e 5.', network),
    fig('growth', [390, 400], 'A vantagem da FFT cresce com N',
      'Em escalas log, as 2N² multiplicações da DFT simples sobem de 128 com N = 8 a 2.097.152 com 1.024, enquanto as 2N log₂ N da FFT sobem de 48 a 20.480: 2,7 vezes menos com 8, 32 com 256, 102 com 1.024.',
      'Os dois eixos estão em escala log: para cima, cada marca da grade vale dez vezes a de baixo; para a direita, N dobra a cada marca. A distância entre as curvas mostra quantas vezes menos multiplicações a FFT precisa.', growth),
    fig('bit-reverse', [380, 430], 'Ordem de bits invertidos',
      'As amostras de 0 a 7 vão para os lugares cujos dígitos binários são os delas lidos ao contrário: a amostra 4, 100, vai para o lugar 1, 001.',
      'Escreva o número de cada amostra em binário e leia de trás para a frente: esse é o lugar em que ela entra na rede.', bitReverse),
    fig('bins-256', [350, 600], 'Os tons do teclado com N = 256',
      'Num eixo de frequência de 650 a 1.650 Hz com um bin a cada 31,25 Hz, os oito tons do teclado caem nos bins 22, 25, 27, 30, 39, 43, 47 e 52, com um bin vazio entre vizinhos; 770 Hz fica a 0,36 bin do bin 25; os bins de 205 amostras, a 39,02 Hz um do outro, aparecem tracejados no alto para comparar.',
      'Cada tom cai no seu próprio bin, com pelo menos um bin vazio entre vizinhos. As marcas tracejadas são os bins antigos, de 205 amostras.', bins256),
    fig('budget', [400, 640], 'Quanto custa cada divisão',
      'Num eixo que começa em 0, as multiplicações por bloco com N = 256 depois de 0 a 8 divisões: 131.072, 66.048, 33.792, 17.920, 10.240, 6.656, 5.120, 4.608 e 4.096, cada barra repartida entre DFTs pequenas e borboletas, contra o tracejado do orçamento, em 32.000; três divisões ou mais cabem nele.',
      'Cada barra é uma escolha de divisões, num eixo comum que começa em 0. As barras cheias cabem no orçamento do chip, as vazadas não; a parte pontilhada são as borboletas, que continuam pequenas.', budget),
    fig('wrap-wheel', [472, 736], 'Uma DFT de 4 amostras se repete a cada 4 bins',
      'Numa roda de 4 amostras, os bins de 0 a 3 giram para trás 0, 90, 180 e 270 graus por amostra; os bins de 4 a 7 giram uma volta inteira a mais, então as quatro setas deles caem exatamente sobre as dos bins de 0 a 3.',
      'O bin k gira para trás k × 90° por amostra. Os bins de 4 a 7 somam uma volta inteira, que não conta, então cada um cai em cima do bin quatro números abaixo.', wrapWheel, ['Bin 0: as quatro setas apontam para a direita.', 'Bin 1: um quarto de volta para trás por amostra.', 'Bin 2: meia volta por amostra.', 'Bin 3: três quartos de volta.', 'Bin 4: uma volta a mais, então são as setas do bin 0.', 'Bin 5: as setas do bin 1.', 'Bin 6: as setas do bin 2.', 'Bin 7: as setas do bin 3. A roda não tem mais nada de novo.']),
    fig('goertzel-swing', [400, 680], 'O filtro de Goertzel, empurrado na hora certa',
      'Um par de polos no círculo unitário, a 35,1 graus e no espelho, cuja soma é 1,636 no eixo horizontal; com a tecla 5, a saída do filtro chega a cerca de −8,5 nas dez primeiras amostras, 90 perto da amostra 100 e −158 perto do fim, enquanto 1.336 Hz sozinho continua pequeno.',
      'O par de polos no círculo, e a saída do filtro, que cresce como um balanço empurrado na hora certa.', goertzelSwing, ['Os dois polos ficam no círculo unitário, no ponto do bin 20 e no espelho dele.', 'O polo mais o espelho: as partes para cima e para baixo se cancelam, e sobra 1,636.', 'A tecla 5 empurra na hora certa, e o som cresce até 158.', 'Um tom no ritmo errado continua pequeno.']),
    fig('goertzel-final', [380, 480], 'O último passo de Goertzel',
      'A última saída, −117,2, fica no eixo horizontal; a anterior, −158,1, girada 35,1 graus para trás, vira a seta de −129,3 à direita e 91,0 acima; subtraindo, ponta com cauda, a conta para em 12,2 à direita e 91,0 abaixo, uma seta de comprimento 91,8: a semelhança do bin 20.',
      'Pegue a última saída, subtraia a anterior girada um passo da roda de teste para trás, e o comprimento do resultado é a semelhança do bin.', goertzelFinal),
    fig('crossover', [360, 390], 'Goertzel contra a FFT',
      'Com N = 256, Goertzel custa 258 multiplicações por bin, 2.064 por 8 bins e 4.128 por 16, contra as 4.096 fixas da FFT por todos os bins; as curvas se cruzam em 15,9 bins.',
      'Goertzel paga por bin, e a FFT paga uma vez por todos. Abaixo de cerca de 16 bins, Goertzel é mais barato.', crossover),
  ];
};
