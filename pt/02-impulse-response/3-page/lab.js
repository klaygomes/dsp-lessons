(() => {
  const K = window.Kit, FS = 8000;
  const { fmt, hz, MINUS } = K;
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const r2 = v => Math.round(v * 100) / 100;
  const cosd = d => Math.cos(d * Math.PI / 180);
  const pctText = v => (v < 1e-12 ? '0%' : v < 0.005 ? 'menos de 1%' : v < 0.095 ? `${(Math.round(v * 1000) / 10).toString().replace('.', ',')}%` : `${Math.round(v * 100)}%`);
  const sf = v => fmt(v, 2).replace(/(,\d)0$/, '$1');
  const s3 = v => fmt(v, 3).replace(/0+$/, '').replace(/,$/, ',0');
  const list = xs => xs.map(v => fmt(v)).join('; ');
  const joinList = items => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`);

  const RAW = K.wav(window.LESSON_CALL);
  const PEAK = RAW.reduce((m, s) => Math.max(m, Math.abs(s)), 1e-6);
  const VOICE = RAW.map(s => 0.8 * s / PEAK);
  const CALL = VOICE.subarray(0, Math.round(4.16 * FS));
  const slow = (x, speed) => Float32Array.from({ length: Math.floor(x.length / speed) }, (_, i) => {
    const t = i * speed, a = Math.floor(t), f = t - a;
    return (x[a] || 0) * (1 - f) + (x[a + 1] || 0) * f;
  });
  const FAR = slow(CALL, 0.8).map(v => 0.7 * v);
  const LOOP = 14 * FS, FAR_AT = Math.round(6.5 * FS);
  const LOUD = (() => { let best = 0, at = 0; for (let i = 0; i + 48 < CALL.length; i += 8) { let e = 0; for (let j = 0; j < 48; j++) e += CALL[i + j] ** 2; if (e > best) { best = e; at = i; } } return at; })();

  const SO = [0, 0.7, 0.5, -0.3];
  const HI = [0.8, 0.4, -0.6, -0.2];

  const CASES = [
    { D: 2012, a: 0.34, b: 0.17, text: 'Esta é a ligação do chamado, ao vivo. Ela mudou de rota, e a caixa mudou com a temperatura, então esqueça os números antigos. Espere um momento de silêncio, mande um estalo, descubra o h desta linha e dê ao cancelador o atraso e os dois tamanhos.' },
    { D: 2400, a: 0.3, b: 0.15, text: 'Próximo chamado: uma cidade mais distante, então a caixa fica no fim de um caminho mais comprido. A jogada é a mesma: estalo e leitura.' },
    { D: 1760, a: 0.5, b: -0.1, text: 'Uma central velha e barulhenta, com um vazamento mais forte. Olhe bem o respingo dela, porque ele tem alguma coisa diferente.' },
    { D: 2960, a: 0.25, b: 0.25, text: 'Uma caixa de longa distância em que o respingo é tão forte quanto o número que vem antes dele. Você já sabe o caminho: estalo, leitura, cancelamento.' },
  ];

  const taps = (D, a, b) => [[D, a], [D + 1, b]];
  const convAt = (x, tp, n, xAt = 0) => tp.reduce((s, [m, c]) => { const i = n - m - xAt; return s + (i >= 0 && i < x.length ? c * x[i] : 0); }, 0);

  function callSignal(c) {
    const ear = new Float32Array(LOOP), own = new Float32Array(LOOP);
    CALL.forEach((v, i) => { own[i] = v; });
    FAR.forEach((v, i) => { if (FAR_AT + i < LOOP) ear[FAR_AT + i] += v; });
    for (let n = 0; n < LOOP; n++) ear[n] += convAt(CALL, taps(c.D, c.a, c.b), n);
    return { ear, own };
  }

  const FAR_E = FAR.reduce((q, v) => q + v * v, 0);
  function farClean(c, g) {
    const tE = taps(c.D, c.a, c.b), tG = taps(g.d, g.s1, g.s2);
    let rr = 0;
    const lo = Math.min(c.D, g.d), hiN = Math.max(c.D, g.d) + CALL.length + 2;
    for (let n = lo; n <= hiN; n++) { const r = convAt(CALL, tE, n) - (g.on ? convAt(CALL, tG, n) : 0); rr += r * r; }
    return FAR_E / (FAR_E + rr);
  }

  function meterOf(sig, c, g) {
    const tE = taps(c.D, c.a, c.b), tG = taps(g.d, g.s1, g.s2);
    let ee = 0, rr = 0;
    if (sig === 'tone') {
      const x = n => cosd(45 * n), f = (tp, n) => tp.reduce((s, [m, k]) => s + k * x(n - m), 0);
      for (let n = 0; n < 800; n++) { const e = f(tE, n), r = e - (g.on ? f(tG, n) : 0); ee += e * e; rr += r * r; }
    } else {
      const x = sig === 'hi' ? HI : CALL;
      const lo = Math.min(c.D, g.d), hiN = Math.max(c.D, g.d) + x.length + 2;
      for (let n = lo; n <= hiN; n++) { const e = convAt(x, tE, n), r = e - (g.on ? convAt(x, tG, n) : 0); ee += e * e; rr += r * r; }
    }
    return ee > 0 ? rr / ee : 0;
  }

  function brokenAxis(A, parts, gap) {
    const count = parts.reduce((s, [a, b]) => s + b - a + 1, 0), unit = (A.w - gap * (parts.length - 1)) / count;
    let cur = A.x;
    const segs = parts.map(([a, b]) => { const s = { a, b, x0: cur, x1: cur + (b - a + 1) * unit }; cur = s.x1 + gap; return s; });
    const X = n => { const s = segs.find(q => n >= q.a && n <= q.b) || segs[segs.length - 1]; return s.x0 + (n - s.a + 0.5) * unit; };
    return { X, segs, unit };
  }
  function legible(s) {
    if (s.legible) return;
    const draw = s.pen.text;
    s.pen.text = (t, x, y, o) => draw.call(s.pen, t, x, y, s.w < 560 ? { ...o, size: Math.max(o.size || 11, 10.5) } : o);
    s.legible = true;
  }

  function drawAxis(s, B, y) {
    const { pen, c } = s;
    B.segs.forEach((g, i) => {
      pen.line([[g.x0 - 2, y], [g.x1 + 2, y]], c.soft, 1);
      if (i) { const m = (B.segs[i - 1].x1 + g.x0) / 2; pen.line([[m - 6, y + 6], [m - 2, y - 6]], c.soft, 1); pen.line([[m + 2, y + 6], [m + 6, y - 6]], c.soft, 1); }
    });
  }
  function stem(s, x, y0, v, scale, { color, dash = [], r = 3.5, square = false, label = null, labelColor, size = 10, lift = 0 }) {
    const { pen } = s, y = y0 - v * scale;
    if (Math.abs(v) < 1e-9) { pen.ring(x, y0, 2.4, s.c.soft, 1.2); return; }
    pen.line([[x, y0], [x, y]], color, 2, dash);
    if (square) pen.rect(x - r, y - r, 2 * r, 2 * r, color); else pen.dot(x, y, r, color);
    if (label) pen.text(label, x, v >= 0 ? y - 9 - lift : y + 17 + lift, { color: labelColor || color, size });
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('echo-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore';
    const st = explore
      ? { word: SO.slice(), h: [0.4, 0.2], clicked: false, clickSize: 0.1, revealed: false, anim: 5, view: 'rows', col: 2002, pinned: null }
      : { predicted: false, clean: false, caseIx: 0, measured: null, noisy: false, d: 0, s1: 0, s2: 0, sig: 'call', on: true, own: true, solved: false, t0: performance.now() };
    const kase = () => CASES[st.caseIx];
    const guess = () => ({ d: st.d, s1: st.s1, s2: st.s2, on: st.on });

    const audio = K.player({ rate: FS, gain: 0.3, onChange: on => { $('play').textContent = on ? 'Parar' : 'Tocar'; $('now').textContent = nowText(); } });
    const loop = K.loop(host, dt => { st.anim = Math.min(5, st.anim + dt * 1.6); stage.redraw(); if (st.anim >= 5) loop.stop(); });

    const clock = () => ((performance.now() - st.t0) / 1000) % 14;
    const lineState = t => (t < 4.6 ? 'caller' : t >= 6.2 && t < 11.9 ? 'far' : 'quiet');
    const STATE_TEXT = { caller: 'Quem liga está falando: o eco dessa voz está na linha.', far: 'A pessoa do outro lado está falando.', quiet: 'Momento de silêncio: ninguém está falando.' };

    function measuredH() {
      if (explore) return { taps: [[2000, st.h[0]], [2001, st.h[1]]], D: 2000, noise: null };
      const c = kase();
      if (st.noisy) return { taps: taps(c.D, c.a, c.b), D: c.D, noise: st.measured.noise };
      return { taps: taps(c.D, c.a, c.b), D: c.D, noise: null };
    }

    const hstage = K.stage($('hstage'), s => {
      legible(s);
      const { pen, c, w, h } = s;
      const m = measuredH(), D = m.D, A = { x: 44, w: w - 56 };
      const parts = w < 480 ? [[0, 1], [D - 1, D + 3]] : [[0, 2], [D - 2, D + 3]];
      const B = brokenAxis(A, parts, 30);
      const none = explore && st.clickSize === 0;
      const have = explore ? st.clicked && !none : Boolean(st.measured);
      const title = explore ? (w < 480 ? 'h[n]: a volta ÷ tamanho do estalo' : 'h[n]: o que volta, dividido pelo tamanho do estalo')
        : (w < 480 ? 'o que volta de um estalo de 0,1' : 'o que volta do seu estalo de 0,1 (ainda sem dividir)');
      pen.text(title, 12, 16, { align: 'left', color: c.ink, size: 13, font: 'body', weight: 600 });
      const vals = [];
      parts.forEach(([a, b]) => { for (let n = a; n <= b; n++) {
        const hv = m.taps.reduce((q, [k, v]) => q + (k === n ? v : 0), 0);
        vals.push([n, explore ? (none ? 0 : hv) : 0.1 * hv + (m.noise ? m.noise(n) : 0)]);
      } });
      const neg = have && vals.some(([, v]) => v < -1e-9);
      const top = 32, bottom = h - 58, maxV = Math.max(explore ? 0.5 : 0.05, ...vals.map(([, v]) => Math.abs(v)));
      const y0 = neg ? (top + h - 40) / 2 : bottom, scale = (neg ? (h - 40 - top) / 2 - 12 : bottom - top - 16) / maxV;
      drawAxis(s, B, y0);
      const tickY = neg ? h - 22 : y0 + 16;
      const ticks = w < 480 ? [0, D] : [0, 2, D - 2, D, D + 1, D + 3];
      if (have || explore) ticks.forEach(n => pen.text(hz(n), B.X(n), tickY, { color: c.soft, size: 10 }));
      pen.text(explore ? sf(maxV) : s3(maxV), A.x - 8, y0 - maxV * scale + 4, { align: 'right', color: c.soft, size: 10 });
      pen.line([[A.x - 4, y0 - maxV * scale], [A.x, y0 - maxV * scale]], c.soft, 1);
      if (!have) { pen.text(none && st.clicked ? 'estalo de 0: nada para dividir' : 'nenhum estalo ainda', w / 2, y0 - 30, { color: c.soft, size: 12 }); return; }
      vals.forEach(([n, v], i) => stem(s, B.X(n), y0, v, scale, { color: m.noise ? c.accent : c.ink, label: Math.abs(v) > 1e-9 ? (explore ? sf(v) : s3(v)) : null, labelColor: m.noise ? c.accentInk : c.ink, lift: w < 480 && i % 2 ? 11 : 0 }));
      if (!m.noise) {
        const xs = B.X(parts[0][0]), xe = B.X(D - 1), by = y0 + 28;
        pen.line([[xs, by], [xe, by]], c.soft, 1); pen.line([[xs, by - 4], [xs, by + 4]], c.soft, 1); pen.line([[xe, by - 4], [xe, by + 4]], c.soft, 1);
        pen.text(!explore ? 'amostras mudas' : w < 480 ? `${hz(D)} amostras mudas` : `n = 0 a ${hz(D - 1)}: ${hz(D)} amostras mudas`, (xs + xe) / 2, by + 14, { color: c.soft, size: 10 });
      }
    }, { height: () => 190 });

    function hWhy() {
      if (!explore) {
        if (!st.measured) return 'O botão do estalo manda um estalo de 0,1 pelo seu equipamento e desenha o que volta. h é o que volta, dividido pelo tamanho do estalo.';
        if (st.noisy) return `${st.measured.who === 'far' ? 'A pessoa do outro lado estava falando' : 'O eco de quem liga estava na linha'} quando o seu estalo voltou. O gráfico mostra as duas coisas empilhadas, e não dá para saber qual parte é qual. Espere um momento de silêncio e mande outro.`;
        return 'Agora a medida saiu limpa: silêncio, dois números pequenos e silêncio para sempre. Isso é o que um estalo de 0,1 trouxe de volta, ainda sem dividir por 0,1. Agora ajuste o cancelador.';
      }
      if (!st.clicked) return 'As perguntas logo abaixo já entregam o h. Mesmo assim, mande um estalo e veja o h sendo medido. Depois teste outros tamanhos de estalo.';
      const cs = st.clickSize, [a, b] = st.h;
      const moved = !near(a, 0.4) || !near(b, 0.2) ? ` Você mudou a linha nos controles de h, lá embaixo, então este é o h da linha nova.` : '';
      if (near(cs, 0)) return 'Um estalo de tamanho 0 é silêncio. Volta silêncio, então você não descobre nada sobre a caixa.';
      const back = `Um estalo de ${sf(cs)} traz de volta ${s3(a * cs)} e ${s3(b * cs)} em n = 2.000 e 2.001.`;
      if (near(cs, 1)) return `${back} Com um estalo inteiro, o que volta é o próprio h. Para quem estava na linha, foi um estouro e tanto.${moved}`;
      return `${back} A linha é linear, então é só dividir por ${sf(cs)}: o gráfico mostra h = ${sf(a)} e ${sf(b)}, seja qual for o tamanho do estalo.${moved}`;
    }

    function rowsData() {
      const x = st.word, tp = [[2000, st.h[0]], [2001, st.h[1]]];
      const copies = x.map((v, k) => tp.map(([m, c]) => [m + k, v * c]));
      const sum = []; for (let n = 2000; n <= 2005; n++) sum.push(convAt(x, tp, n));
      return { copies, sum, tp };
    }

    const stage = K.stage($('stage'), s => {
      legible(s);
      if (explore) return st.view === 'column' ? drawColumn(s) : drawRows(s);
      drawEarpiece(s);
    }, { height: w => (explore ? (w < 560 ? 552 : 472) : (w < 560 ? 330 : 250)) });

    function drawRows(s) {
      const { pen, c, w } = s, phone = w < 560;
      const left = phone ? 12 : 128, A = { x: left, w: w - left - 12 };
      const B = brokenAxis(A, [[0, 3], [2000, 2005]], phone ? 22 : 34);
      const d = rowsData(), shown = st.revealed;
      const maxR = Math.max(0.5, ...d.sum.map(Math.abs), ...d.copies.flat().map(([, v]) => Math.abs(v)));
      const pitch = phone ? 82 : 64, half = 21, half0 = phone ? 32 : 34, top = phone ? 54 : 30;
      const rowY = i => (i === 0 ? top + half0 : top + 2 * half0 + 26 + half + (i - 1) * pitch);
      const names = ['a palavra', ...st.word.map((v, k) => `cópia de x[${k}]`), 'o eco, a soma'];
      const zoom = (half / maxR) / half0;
      pen.text(`eco desenhado a ${zoom.toFixed(1).replace('.', ',')}× a escala da palavra`, w - 12, 14, { align: 'right', color: c.soft, size: 10 });
      names.forEach((name, i) => {
        const y = rowY(i);
        drawAxis(s, B, y);
        const col = i === 0 ? c.input : i === 5 ? c.accentInk : c.soft;
        if (phone) pen.text(name, 12, y - (i ? half : half0) - 18, { align: 'left', color: col, size: 10 });
        else pen.text(name, left - 12, y + 4, { align: 'right', color: col, size: 11 });
      });
      st.word.forEach((v, k) => stem(s, B.X(k), rowY(0), v, half0, { color: c.input, r: 5, label: fmt(v, 1), labelColor: c.input, size: 11 }));
      if (!shown) {
        for (let n = 2000; n <= 2005; n++) pen.text('?', B.X(n), rowY(5) - 8, { color: c.soft, size: 12 });
        return;
      }
      const sc = half / maxR;
      d.copies.forEach((cp, k) => {
        const a = Math.max(0, Math.min(1, st.anim - k));
        if (a <= 0) return;
        s.ctx.globalAlpha = a;
        stem(s, B.X(k), rowY(k + 1), st.word[k], half, { color: c.ink, r: 3.5, label: fmt(st.word[k], 1), labelColor: c.soft, size: phone ? 9 : 10 });
        cp.forEach(([n, v]) => stem(s, B.X(n), rowY(k + 1), v, sc, { color: c.ink, label: fmt(v), labelColor: c.ink, size: phone ? 9 : 10, lift: phone && n % 2 ? 9 : 0 }));
        s.ctx.globalAlpha = 1;
      });
      if (st.pinned) st.pinned.sum.forEach((v, i) => { const x = B.X(2000 + i) - B.unit / 2 + 4; if (Math.abs(v) > 1e-9) { pen.line([[x, rowY(5)], [x, rowY(5) - v * sc]], c.input, 1.5, [3, 3]); pen.rect(x - 3, rowY(5) - v * sc - 3, 6, 6, c.input); } });
      const a = Math.max(0, Math.min(1, st.anim - 4));
      if (a > 0) {
        s.ctx.globalAlpha = a;
        d.sum.forEach((v, i) => stem(s, B.X(2000 + i), rowY(5), r2(v), sc, { color: c.accent, r: 4.5, label: fmt(v), labelColor: c.accentInk, size: phone ? 9 : 11, lift: phone && i % 2 ? 9 : 0 }));
        s.ctx.globalAlpha = 1;
      }
      const ticks = phone ? [0, 3, 2000, 2005] : [0, 1, 2, 3, 2000, 2001, 2002, 2003, 2004, 2005];
      ticks.forEach(n => pen.text(hz(n), B.X(n), rowY(5) + half + 32, { color: c.soft, size: 10 }));
      st.layout = { B, row0: rowY(0), half: half0 };
    }

    function drawColumn(s) {
      const { pen, c, w } = s, phone = w < 560;
      const ks = [-1, 0, 1, 2, 3, 4], lx = phone ? 96 : 150, cw = (w - lx - 12) / 6, cx = k => lx + (k + 1) * cw + cw / 2;
      const n = st.col, tp = [[2000, st.h[0]], [2001, st.h[1]]];
      const hAt = k => tp.reduce((q, [m, v]) => q + (n - k === m ? v : 0), 0), xk = k => (k >= 0 && k <= 3 ? st.word[k] : 0);
      const rows = phone ? [36, 96, 166, 226] : [34, 90, 150, 206];
      const size = phone ? 11 : 13;
      ks.forEach(k => { if (xk(k) && hAt(k)) pen.rect(cx(k) - cw / 2 + 2, rows[1] - 24, cw - 4, rows[3] - rows[1] + 36, c.paper2); });
      const label = (y, t) => pen.text(t, lx - 10, y + 4, { align: 'right', color: c.soft, size: phone ? 10 : 12 });
      label(rows[0], 'k'); label(rows[1], 'x[k]'); label(rows[2], `h[${hz(n)} ${MINUS} k]`); label(rows[3], 'produto');
      pen.line([[lx, rows[0] + 14], [w - 12, rows[0] + 14]], c.rule, 1);
      let sum = 0;
      ks.forEach(k => {
        pen.text(k < 0 ? `${MINUS}1` : String(k), cx(k), rows[0] + 4, { color: c.soft, size: 11 });
        pen.text(xk(k) ? fmt(xk(k), 1) : '0', cx(k), rows[1] + 4, { color: xk(k) ? c.input : c.soft, size });
        const hv = hAt(k);
        if (hv) { s.ctx.strokeStyle = c.ink; s.ctx.lineWidth = 1.5; s.ctx.strokeRect(cx(k) - cw / 2 + 5, rows[2] - 15, cw - 10, 26); }
        pen.text(hv ? fmt(hv) : '0', cx(k), rows[2] + 4, { color: hv ? c.ink : c.soft, size });
        const p = xk(k) * hv; sum += p;
        pen.text(Math.abs(p) > 1e-9 ? fmt(p) : '0', cx(k), rows[3] + 4, { color: Math.abs(p) > 1e-9 ? c.accentInk : c.soft, size });
      });
      pen.text(`y[${hz(n)}] = ${fmt(sum)}`, lx + 3 * cw, rows[3] + 52, { color: c.accentInk, size: phone ? 15 : 17, font: 'body', weight: 600 });
      pen.text(phone ? 'h anda ao contrário quando k avança' : 'h está de trás para a frente: um passo à direita em x é um à esquerda em h', lx + 3 * cw, rows[3] + (phone ? 84 : 80), { color: c.soft, size: phone ? 9.5 : 11 });
    }

    function earRows() {
      const c = kase(), g = guess(), sig = st.sig;
      const tE = taps(c.D, c.a, c.b), tG = taps(g.d, g.s1, g.s2);
      let ns, fe, fg;
      if (sig === 'tone') { const x = n => cosd(45 * n); ns = Array.from({ length: 8 }, (_, i) => c.D + 100 + i); fe = n => tE.reduce((q, [m, k]) => q + k * x(n - m), 0); fg = n => tG.reduce((q, [m, k]) => q + k * x(n - m), 0); }
      else { const x = sig === 'hi' ? HI : CALL, at = sig === 'hi' ? 0 : LOUD; ns = Array.from({ length: sig === 'hi' ? 6 : 24 }, (_, i) => c.D + at + i); fe = n => convAt(x, tE, n); fg = n => convAt(x, tG, n); }
      return ns.map(n => { const e = fe(n), q = st.on ? fg(n) : 0; return { n, e, q, r: e - q }; });
    }

    function drawEarpiece(s) {
      const { pen, c, w } = s, phone = w < 560;
      const data = earRows(), cols = data.length, left = phone ? 12 : 120, A = { x: left, w: w - left - 12 };
      const step = A.w / cols, X = i => A.x + (i + 0.5) * step;
      const pitch = phone ? 92 : 70, top = phone ? 62 : 40, half = phone ? 24 : 22;
      const maxV = Math.max(0.3, ...data.map(d => Math.max(Math.abs(d.e), Math.abs(d.q), Math.abs(d.r))));
      const sc = half / maxV, labels = cols <= 8;
      const rows = [['eco', 'e', c.ink, []], [st.on ? 'o seu palpite' : 'palpite (desligado)', 'q', c.soft, [3, 3]], ['sobra', 'r', c.accent, []]];
      rows.forEach(([name, key, col, dash], i) => {
        const y = top + i * pitch;
        pen.line([[A.x, y], [A.x + A.w, y]], c.soft, 1);
        if (phone) pen.text(name, 12, y - half - 22, { align: 'left', color: i === 2 ? c.accentInk : c.soft, size: 10 });
        else pen.text(name, left - 12, y + 4, { align: 'right', color: i === 2 ? c.accentInk : c.soft, size: 11 });
        data.forEach((d, j) => stem(s, X(j), y, d[key], sc, { color: col, dash, r: labels ? 3.5 : 2.2, label: labels && Math.abs(d[key]) > 0.0005 ? fmt(d[key], 2) : null, labelColor: i === 2 ? c.accentInk : col === c.soft ? c.soft : c.ink, size: phone ? 9 : 10 }));
      });
      const y = top + 2 * pitch + half + 22;
      pen.text(st.sig === 'call' ? 'o trecho mais forte da ligação, no eco' : st.sig === 'hi' ? '“oi”, onde o eco dele cai' : 'o tom de 1.000 Hz, com o eco já começado', A.x + A.w / 2, y + 16, { color: c.soft, size: 10 });
    }


    function exploreWhy() {
      const d = rowsData(), [a, b] = st.h;
      if (st.view === 'column') {
        const n = st.col, tp = d.tp, terms = [];
        for (let k = 0; k <= 3; k++) tp.forEach(([m, v]) => { if (n - k === m && st.word[k] && v) terms.push([st.word[k], v]); });
        const sum = d.sum[n - 2000];
        if (!terms.length) return `Nada cai em n = ${hz(n)}: nenhuma amostra da palavra fica em cima de um número diferente de zero do h invertido. y[${hz(n)}] = 0.`;
        return `Em n = ${hz(n)}, ${joinList(terms.map(([x, v]) => `${fmt(x, 1)} × ${fmt(v)}`))}${terms.length > 1 ? ` somam ${fmt(sum)}` : ` = ${fmt(sum)}`}: o mesmo número daquela coluna na visão em fileiras.`;
      }
      let spill;
      if (st.word.every(v => near(v, 0))) return 'Uma palavra muda tem um eco mudo, seja qual for o h.';
      if (near(a, 0) && near(b, 0)) return 'Os dois tamanhos são 0, então esta caixa não deixa vazar nada e não há eco. Sorte de quem liga.';
      if (near(b, 0)) spill = `Sem respingo, o eco é a palavra vezes ${sf(a)}, uma cópia mais fraca com o mesmo desenho.`;
      else if (near(a, 0)) spill = `h[2.000] é 0, então só resta o respingo: o eco é a palavra vezes ${sf(b)}, com 2.001 amostras de atraso.`;
      else if (near(a, b)) spill = `Com tamanhos iguais, cada amostra do eco é ${sf(a)} × (x[n ${MINUS} 2.000] + x[n ${MINUS} 2.001]). É o suavizador com um atraso comprido.`;
      else if (b < 0) spill = `Um respingo negativo tira um pedaço da amostra anterior. Onde a palavra ziguezagueia, as cópias se reforçam e o eco fica mais áspero.`;
      else spill = `O respingo borra cada amostra para cima da seguinte, então o eco não é só a sua palavra em outro tamanho, ele sai mais borrado.`;
      let both = null;
      for (let n = 2001; n <= 2004; n++) { const k1 = n - 2000, k2 = n - 2001; if (st.word[k1] && st.word[k2] && a && b && Math.abs(d.sum[n - 2000]) > 1e-9) { both = n; break; } }
      const landing = both ? ` Em n = ${hz(both)} caem duas cópias: ${fmt(st.word[both - 2000], 1)} × ${sf(a)} + ${fmt(st.word[both - 2001], 1)} × ${sf(b)} = ${fmt(d.sum[both - 2000])}.` : '';
      const over = d.sum.some(v => Math.abs(v) > 1 + 1e-9) ? ' Uma amostra do eco passou de 1: esta página consegue fazer essa soma, mas o chip da sua linha cortaria.' : '';
      return spill + landing + over;
    }

    function echoText() {
      const d = rowsData(), first = d.sum.findIndex(v => Math.abs(v) > 1e-9);
      if (first < 0) return 'eco: silêncio';
      let last = d.sum.length - 1; while (Math.abs(d.sum[last]) < 1e-9) last--;
      return `eco a partir de n = ${hz(2000 + first)}: ${list(d.sum.slice(first, last + 1))}`;
    }

    function invalid() {
      const g = guess();
      if ([g.d, g.s1, g.s2].some(v => !Number.isFinite(v))) return 'Digite um número em cada uma das três caixinhas.';
      if (!Number.isInteger(g.d)) return `O atraso conta amostras inteiras, então tem que ser um número inteiro, e “${$('delay').value.trim()}” não é. Use o n da primeira amostra diferente de zero.`;
      if (g.d < 0 || g.d > 4000) return `O atraso precisa ficar entre 0 e 4.000 amostras, e ${g.d < 0 ? MINUS : ''}${hz(Math.abs(g.d))} está fora disso.`;
      if (Math.abs(g.s1) > 1 || Math.abs(g.s2) > 1) return 'Cada tamanho fica entre −1 e 1. Esta caixa só deixa vazar uma parte do que recebe.';
      return null;
    }

    function fixMessage() {
      const c = kase(), g = guess();
      const sigName = { call: 'na ligação', hi: 'no “oi”', tone: 'no tom de 1.000 Hz' }[st.sig];
      st.solved = false;
      const bad = invalid();
      if (bad) return bad;
      const m = meterOf(st.sig, c, g), meter = `O medidor de eco marca ${pctText(m)} ${sigName}.`;
      if (!st.on) return `Com o cancelador desligado, quem liga ouve o eco inteiro. ${meter}`;
      const eq = (u, v) => Math.abs(u - v) < 1e-9;
      if (g.d === c.D && eq(g.s1, c.a) && eq(g.s2, c.b)) {
        st.solved = true;
        const end = st.caseIx === 0 ? 'Quem liga ouve a pessoa do outro lado e mais ninguém. O eco sumiu.' : 'Esta linha também ficou limpa.';
        return `Consertado. O palpite cai em cima do eco, amostra por amostra, o medidor de eco marca 0% em todos os sinais, e a parte da outra voz no fone é de 100%. ${end}`;
      }
      if (st.caseIx === 0 && g.d === 2000 && eq(g.s1, 0.4) && eq(g.s2, 0.2)) return `Esses são os números da semana passada, lá do texto. Esta linha mudou de rota, e a caixa dela mudou junto. ${meter} Pergunte ao estalo dela.`;
      if (eq(g.d, 0) && eq(g.s1, 0) && eq(g.s2, 0)) return `O cancelador está todo zerado, então não subtrai nada. ${meter} Leia o atraso e os tamanhos no seu estalo.`;
      const off = g.d - c.D, way = off > 0 ? 'atrasado' : 'adiantado';
      if (st.sig === 'tone' && off !== 0 && m < 1e-9) return `${meter} Mas não comemore: o seu atraso está ${hz(Math.abs(off))} amostras ${way}. Este tom se repete a cada 8 amostras, então por ele não dá para saber. Volte o medidor para a ligação.`;
      const delayPart = off === 0 ? 'O atraso está certo' : `O atraso está ${hz(Math.abs(off))} amostra${Math.abs(off) === 1 ? '' : 's'} ${way}`;
      if (g.d > 0 && g.d < 10) return `Um atraso de ${g.d} amostra${g.d === 1 ? '' : 's'} é curto demais. O atraso se conta em amostras, e não em segundos: use o n em que está a primeira amostra diferente de zero. ${meter}`;
      if (eq(g.s1, 0.1 * c.a) && eq(g.s2, 0.1 * c.b)) return `${delayPart}, mas esses tamanhos são os números crus que o estalo de 0,1 trouxe de volta. h é o que volta dividido pelo tamanho do estalo, então divida os dois por 0,1. ${meter}`;
      const flip1 = eq(g.s1, -c.a), flip2 = eq(g.s2, -c.b), keep1 = eq(g.s1, c.a), keep2 = eq(g.s2, c.b);
      if (flip1 && flip2 && c.a && c.b) return `${delayPart}, mas os dois tamanhos estão com o sinal trocado, então o cancelador coloca uma segunda cópia do eco em vez de tirar. ${meter}`;
      if ((flip1 && keep2 && c.a) || (keep1 && flip2 && c.b)) return `${delayPart}, mas o ${flip1 ? 'primeiro' : 'segundo'} tamanho está com o sinal trocado, e essa parte do eco é somada em vez de retirada. ${meter}`;
      if (off !== 0 && keep1 && keep2) {
        if (Math.abs(off) === 1) {
          const why = st.sig === 'hi' ? 'O que sobra é o quanto o eco muda de uma amostra para a outra, e no “oi” ele muda aos saltos, então fica pior do que sem cancelador.'
            : st.sig === 'tone' ? 'Uma onda lenta quase não anda em uma amostra, então o palpite ainda combina em parte. É melhor que no “oi”, mas sobra mais da metade do eco.'
              : 'As partes agudas e rápidas da voz são as que mais sofrem com esse atraso.';
          return `Os tamanhos estão certos, mas o palpite está uma amostra ${way}. ${meter} ${why}`;
        }
        return `Os tamanhos estão certos, mas o atraso está ${hz(Math.abs(off))} amostras ${way}, e o palpite não acerta o eco. ${meter} Use o n da primeira amostra diferente de zero.`;
      }
      if (off !== 0) return `O seu atraso, ${hz(g.d)}, está ${hz(Math.abs(off))} amostra${Math.abs(off) === 1 ? '' : 's'} ${way}, e os tamanhos também estão errados. ${meter} Comece pelo atraso: em que ponto o eco do estalo deixa de ser silêncio?`;
      if (eq(g.s1, c.b) && eq(g.s2, c.a) && !eq(c.a, c.b)) return `O atraso está certo, mas os tamanhos estão trocados de lugar: o número maior vem primeiro, logo depois do silêncio. ${meter}`;
      const k1 = c.a ? g.s1 / c.a : NaN, k2 = c.b ? g.s2 / c.b : NaN;
      if (Math.abs(g.s1 - c.a) < 0.01 && Math.abs(g.s2 - c.b) < 0.01) return `O atraso está certo, e os seus tamanhos estão quase lá: ${String(g.s1).replace('.', ',').replace('-', MINUS)} e ${String(g.s2).replace('.', ',').replace('-', MINUS)}. ${meter} Leia de novo no seu estalo e copie exatamente.`;
      if (Number.isFinite(k1) && Number.isFinite(k2) && Math.abs(k1 - k2) < 1e-9 && k1 > 0 && !eq(k1, 1)) {
        const p = Math.round(Math.abs(1 - k1) * 100);
        return `O atraso está certo, e os dois tamanhos estão ${p}% ${k1 < 1 ? 'menores' : 'maiores'} do que deviam, então cada amostra da sobra é ${sf(Math.abs(1 - k1))} da amostra do eco, para qualquer palavra. ${meter}${m < 0.05 ? ' Passou perto: agora copie o estalo exatamente.' : ''}`;
      }
      if (keep1 || keep2) return `O atraso está certo, e o ${keep1 ? 'primeiro' : 'segundo'} tamanho também. O ${keep1 ? 'segundo' : 'primeiro'} não está: ele é a amostra que chega em n = ${keep1 ? 'atraso + 1' : 'atraso'}, dividida pelo tamanho do estalo, 0,1. ${meter}`;
      return `O atraso está certo. Os seus tamanhos são ${s3(g.s1)} e ${s3(g.s2)}: divida os dois números logo depois do silêncio pelo tamanho do estalo, 0,1. ${meter}`;
    }

    function nowText() {
      if (!audio.playing) return explore ? 'Parado. Aperte Tocar para ouvir a voz gravada e, 0,25 s depois, o que o seu h devolve.' : 'Parado. O botão Tocar passa a ligação ao vivo pelo fone, repetindo a cada 14 segundos.';
      if (explore) return `Tocando em repetição: a voz gravada e depois o eco dela por h = ${sf(st.h[0])} e ${sf(st.h[1])}. Aperte Parar para encerrar.`;
      return `Tocando o fone, repetindo a cada 14 segundos${st.own ? ', com a voz de quem liga, como essa pessoa a ouve na sala' : ''}, cancelador ${st.on ? 'ligado' : 'desligado'}. Aperte Parar para encerrar.`;
    }

    function render8k() {
      if (explore) {
        const out = new Float32Array(VOICE.length + 2400);
        for (let n = 0; n < out.length; n++) out[n] = 0.6 * (VOICE[n] || 0) + convAt(VOICE, [[2000, st.h[0]], [2001, st.h[1]]], n);
        const p = out.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
        return p > 1 ? out.map(v => v / p) : out;
      }
      const c = kase(), { ear, own } = callSignal(c), tG = taps(st.d, st.s1, st.s2);
      const out = new Float32Array(LOOP);
      for (let n = 0; n < LOOP; n++) out[n] = ear[n] - (st.on ? convAt(CALL, tG, n) : 0) + (st.own ? 0.5 * own[n] : 0);
      const p = out.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
      return p > 1 ? out.map(v => v / p) : out;
    }

    function render() {
      $('now').textContent = nowText();
      $('hwhy').textContent = hWhy();
      if (explore) {
        $('clicksize').value = st.clickSize; $('clicksize-out').textContent = sf(st.clickSize);
        st.word.forEach((v, k) => { $(`x${k}`).value = v; $(`x${k}-out`).textContent = fmt(v, 1); $(`x${k}`).disabled = !st.revealed; });
        st.h.forEach((v, k) => { $(`h${k}`).value = v; $(`h${k}-out`).textContent = sf(v); $(`h${k}`).disabled = !st.revealed; });
        $('view-rows').setAttribute('aria-pressed', String(st.view === 'rows')); $('view-column').setAttribute('aria-pressed', String(st.view === 'column'));
        $('view-rows').disabled = $('view-column').disabled = !st.revealed;
        $('col-control').hidden = st.view !== 'column'; $('col').value = st.col; $('col-out').textContent = hz(st.col);
        $('pin').disabled = !st.revealed;
        $('key-pin').hidden = !st.pinned;
        const q1 = $('ask').querySelector('.k-q');
        if (q1 && st.revealed) q1.textContent = near(st.h[0], 0.4) && near(st.h[1], 0.2) ? q1.dataset.base || q1.textContent : `${(q1.dataset.base = q1.dataset.base || q1.textContent)} (Já respondida. Depois você mudou a linha nos controles de h: agora ela é ${sf(st.h[0])} em 2.000 e ${sf(st.h[1])} em 2.001.)`;
        if (st.revealed) {
          $('result').textContent = '';
          const sp = document.createElement('span'); sp.className = 'changed'; sp.textContent = echoText(); $('result').append(sp);
          $('why').textContent = exploreWhy();
        } else {
          $('result').textContent = `“eu”: ${list(st.word)} · h: ${sf(st.h[0])} em 2.000 e ${sf(st.h[1])} em 2.001 · eco: ?`;
          $('why').textContent = 'Dê os seus palpites lá em cima, e o laboratório desenha cada cópia e depois a soma delas.';
        }
        $('compare').hidden = !st.pinned || st.view === 'column';
        if (st.pinned) {
          const now = rowsData().sum, same = now.every((v, i) => near(r2(v), r2(st.pinned.sum[i])));
          $('compare').textContent = same ? `Guardado: ${st.pinned.label}. Mude a palavra ou o h para comparar.`
            : `Guardado: ${st.pinned.label}, eco ${list(st.pinned.sum.slice(0, 5))}. Agora: eco ${list(now.slice(0, 5))}. ${near(st.pinned.h[0], st.h[0]) && near(st.pinned.h[1], st.h[1]) ? 'Mesmo h, palavra diferente: as cópias têm o mesmo desenho, só os tamanhos mudaram.' : 'Outro h: todas as cópias mudaram junto, e o eco inteiro também.'}`;
        }
        $('stage').setAttribute('aria-label', st.revealed ? `A palavra ${list(st.word)} e as quatro cópias de h; ${echoText()}.` : `A palavra ${list(st.word)}; o eco ainda não foi desenhado.`);
        $('hstage').setAttribute('aria-label', st.clicked && st.clickSize === 0 ? 'Um estalo de tamanho 0: não volta nada, então não há h para mostrar.' : st.clicked ? `h: 2.000 zeros, depois ${sf(st.h[0])} e ${sf(st.h[1])}, mostrado para um estalo de ${sf(st.clickSize)}.` : 'Nenhum estalo ainda.');
      } else {
        const c = kase(), blank = Boolean(invalid()), m = blank ? 0 : meterOf(st.sig, c, guess()), msg = fixMessage();
        $('task-text').textContent = c.text;
        $('why').textContent = !st.predicted ? 'Responda à pergunta lá em cima para liberar o botão do estalo.'
          : !st.clean ? 'Primeiro mande um estalo num momento de silêncio. O cancelador é liberado quando você tiver uma medida limpa desta linha.' : msg;
        $('result').textContent = blank ? 'cancelador: confira as caixinhas · medidor de eco ' : `cancelador: atraso ${hz(st.d)}, tamanhos ${s3(st.s1)} e ${s3(st.s2)} · medidor de eco `;
        const sp = document.createElement('span'); sp.className = !blank && m > 0.0001 ? 'changed' : ''; sp.textContent = blank ? '?' : pctText(m); $('result').append(sp);
        K.meter($('meter'), m, { max: 2, known: !blank, text: `${pctText(m)}${m > 2 ? ', passou da barra' : ''}` });
        const fc = blank ? 0 : farClean(c, guess());
        K.meter($('far-meter'), fc, { max: 1, known: !blank, text: fc > 0.9995 ? '100%' : `${Math.min(99, Math.round(fc * 100))}%` });
        host.querySelectorAll('[data-sig]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sig === st.sig)));
        $('cancel').setAttribute('aria-pressed', String(st.on)); $('cancel').textContent = st.on ? 'Cancelador ligado' : 'Cancelador desligado';
        $('own').setAttribute('aria-pressed', String(st.own));
        $('another').hidden = !st.solved;
        $('click').disabled = !st.predicted;
        ['delay', 's1', 's2'].forEach(k => { $(k).disabled = !st.clean; });
        if (!st.clean) st.solved = false;
        if (st.solved && st.caseIx === 0) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
        $('stage').setAttribute('aria-label', `Eco, o seu palpite e a sobra, ${st.sig === 'hi' ? 'no “oi”' : st.sig === 'tone' ? 'no tom de 1.000 Hz' : 'na ligação'}: medidor de eco em ${pctText(m)}.`);
        $('hstage').setAttribute('aria-label', !st.measured ? 'Nenhum estalo ainda.' : st.noisy ? 'Uma medida com ruído: outro som caiu em cima do estalo.' : `O que voltou do estalo de 0,1: silêncio até n = ${hz(c.D)}, depois ${s3(0.1 * c.a)} e ${s3(0.1 * c.b)}.`);
      }
      hstage.redraw(); stage.redraw();
      if (audio.playing) audio.refresh();
    }

    function buildAsks() {
      const q1 = document.createElement('div'), q2 = document.createElement('div'), q3 = document.createElement('div');
      $('ask').replaceChildren(q1, q2, q3);
      $('ask').className = 'k-predict';
      const lead = 'Uma palavra nova, “eu”: 0; 0,7; 0,5; −0,3. A linha é a mesma: h vale 0,4 em n = 2.000 e 0,2 em 2.001. ';
      K.ask(q1, {
        question: `${lead}Primeiro o palpite: onde começa o eco de “eu”?`,
        options: [['2000', 'n = 2.000'], ['2001', 'n = 2.001'], ['2002', 'n = 2.002']], right: '2001',
        hints: { 2000: 'Um estalo de tamanho 0 em n = 0 solta uma cópia de tamanho 0. Qual é a primeira amostra que não é silêncio?', 2002: 'A primeira amostra diferente de zero está em n = 1. A cópia de h dela começa 2.000 amostras depois.' },
        explain: 'O primeiro som da palavra está em n = 1, e a cópia de h dele começa 2.000 amostras depois, em 2.001.',
        onSolved: () => K.ask(q2, {
          question: 'Quantas amostras do eco fazem som?',
          options: [['3', '3'], ['4', '4'], ['5', '5']], right: '4',
          hints: { 3: 'Três amostras da palavra fazem som, mas cada cópia de h tem duas amostras, então a última cópia vai uma amostra além.', 5: 'Cinco é o certo para uma palavra em que as quatro amostras fazem som. Aqui só três fazem, em n = 1, 2 e 3.' },
          explain: 'Três amostras da palavra fazem som, de n = 1 a 3, e o respingo de h acrescenta uma: de 2.001 a 2.004.',
          onSolved: () => K.ask(q3, {
            question: 'Quanto valem as duas primeiras amostras do eco, em 2.001 e 2.002?',
            options: [['a', '0,70 e 0,50'], ['b', '0,28 e 0,20'], ['c', '0,28 e 0,34'], ['d', '0,28 e 0,14']], right: 'c',
            hints: { a: 'Essas são as amostras da própria palavra. A caixa devolve uma cópia em outro tamanho, e não a palavra.', b: 'Isso é a palavra vezes 0,4. Em 2.002 cai também uma segunda cópia, o respingo da amostra anterior.', d: 'Essa é só a primeira cópia. Em 2.002 começa também a cópia de x[2] = 0,5: some 0,5 × 0,4.' },
            explain: 'Em 2.001 só uma cópia começou: 0,7 × 0,4 = 0,28. Em 2.002 caem duas: 0,7 × 0,2 + 0,5 × 0,4 = 0,14 + 0,20 = 0,34.',
            onSolved: () => { st.revealed = true; st.anim = K.reduced.matches ? 5 : 0; render(); if (st.anim < 5) loop.start(); },
          }),
          focusAfter: () => q3.querySelector('button'),
        }),
        focusAfter: () => q2.querySelector('button'),
      });
    }

    function sendClick() {
      if (explore) { st.clicked = true; render(); return; }
      const c = kase(), t = clock(), at = Math.round(t * FS), { ear } = callSignal(c);
      const other = n => ear[(at + n) % LOOP];
      const shown = [0, 1, 2, c.D - 2, c.D - 1, c.D, c.D + 1, c.D + 2, c.D + 3];
      st.noisy = shown.some(n => Math.abs(other(n)) > 0.0005);
      st.measured = st.noisy ? { at, who: lineState(((at + c.D) % LOOP) / FS), noise: other } : { at };
      if (!st.noisy) st.clean = true;
      render();
    }

    if (explore) {
      ['task', 'meter', 'far-meter', 'far-note', 'fix-controls', 'cancel', 'own', 'another', 'line-state'].forEach(k => { $(k).hidden = true; });
      buildAsks();
      const drag = e => {
        if (!st.revealed || st.view !== 'rows' || !st.layout) return;
        const r = $('stage').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, L = st.layout;
        const k = [0, 1, 2, 3].reduce((b, i) => (Math.abs(L.B.X(i) - x) < Math.abs(L.B.X(b) - x) ? i : b), 0);
        if (Math.abs(L.B.X(k) - x) > L.B.unit || Math.abs(y - L.row0) > L.half + 24) return false;
        st.word[k] = Math.max(-1, Math.min(1, Math.round((L.row0 - y) / L.half * 10) / 10)); st.anim = 5; render();
        return true;
      };
      let dragging = false;
      $('stage').addEventListener('pointerdown', e => { if (drag(e)) { dragging = true; $('stage').setPointerCapture(e.pointerId); } });
      $('stage').addEventListener('pointermove', e => { if (dragging) drag(e); });
      $('stage').addEventListener('pointerup', () => { dragging = false; });
      [0, 1, 2, 3].forEach(k => $(`x${k}`).addEventListener('input', () => { st.word[k] = Math.round(Number($(`x${k}`).value) * 10) / 10; st.anim = 5; render(); }));
      [0, 1].forEach(k => $(`h${k}`).addEventListener('input', () => { st.h[k] = Math.round(Number($(`h${k}`).value) * 100) / 100; st.anim = 5; render(); }));
      $('clicksize').addEventListener('input', () => { st.clickSize = Math.round(Number($('clicksize').value) * 100) / 100; st.clicked = true; render(); });
      $('view-rows').addEventListener('click', () => { st.view = 'rows'; st.anim = 5; render(); });
      $('view-column').addEventListener('click', () => { st.view = 'column'; render(); });
      $('col').addEventListener('input', () => { st.col = Number($('col').value); render(); });
      $('pin').addEventListener('click', () => { st.pinned = { sum: rowsData().sum.map(r2), h: st.h.slice(), label: `“${near(st.word[0], 0) && near(st.word[1], 0.7) && near(st.word[2], 0.5) && near(st.word[3], -0.3) ? 'eu' : 'a sua palavra'}” ${list(st.word.map(v => Math.round(v * 10) / 10))} por h = ${sf(st.h[0])} e ${sf(st.h[1])}` }; render(); });
    } else {
      ['clicksize-control', 'explore-controls', 'pin', 'jump', 'key-in'].forEach(k => { $(k).hidden = true; });
      ['task', 'meter', 'far-meter', 'far-note', 'fix-controls', 'cancel', 'own', 'line-state', 'key-soft'].forEach(k => { $(k).hidden = false; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Um palpite antes de começar. Você vai medir h com um único estalo de tamanho 0,1. Depois quem liga fala por vários segundos, muito mais alto que isso, coisas que você nunca testou. Com os números certos, quanto do eco sobra?',
        options: [['most', 'Quase todo'], ['some', 'Só a parte que não se parece com um estalo'], ['none', 'Nada']], right: 'none',
        hints: { most: 'O estalo era fraco, mas você divide o que volta pelo tamanho dele. Além disso, uma caixa linear responde a uma amostra forte com uma cópia forte do mesmo h.', some: 'Olhe do que a voz de quem liga é feita. Existe nela alguma amostra que não seja um estalo de algum tamanho?' },
        explain: 'Toda amostra da voz é um estalo de algum tamanho, e cada uma volta como h vezes esse tamanho. Um estalo fraco contou sobre todas. Isso vale enquanto a caixa continuar como estava quando você mediu.',
        onSolved: () => { st.predicted = true; render(); },
      });
      $('key-sum-text').textContent = 'a sobra, depois de subtrair'; $('key-copy').replaceChildren($('key-copy').firstElementChild, 'o eco');
      $('click').textContent = 'Mandar um estalo (tamanho 0,1)';
      const num = k => { const t = $(k).value.trim().replace(/\s/g, ''); const v = (t.includes(',') || /^[1-9]\d{0,2}(\.\d{3})+$/.test(t) ? t.replace(/\./g, '') : t).replace(',', '.').replace(/^[−–]/, '-'); return v === '' ? NaN : Number(v); };
      const field = k => $(k).addEventListener('input', () => { st[k] = num(k); render(); });
      ['s1', 's2'].forEach(k => field(k));
      $('delay').addEventListener('input', () => { st.d = num('delay'); render(); });
      host.querySelectorAll('[data-sig]').forEach(b => b.addEventListener('click', () => { st.sig = b.dataset.sig; render(); }));
      $('cancel').addEventListener('click', () => { st.on = !st.on; render(); });
      $('own').addEventListener('click', () => { st.own = !st.own; render(); });
      $('another').addEventListener('click', () => {
        audio.stop(); st.caseIx = (st.caseIx % (CASES.length - 1)) + 1;
        Object.assign(st, { measured: null, noisy: false, clean: false, d: 0, s1: 0, s2: 0, solved: false, on: true });
        ['delay', 's1', 's2'].forEach(k => { $(k).value = 0; });
        render(); land(host);
      });
      let last = '';
      setInterval(() => { const t = lineState(clock()); if (t !== last) { last = t; $('line-state').textContent = STATE_TEXT[t]; $('line-state').classList.toggle('k-busy', t !== 'quiet'); } }, 200);
    }
    $('click').addEventListener('click', sendClick);
    $('play').addEventListener('click', () => (audio.playing ? audio.stop() : audio.play(render8k, explore ? 0 : (clock() % 14))));
    $('reset').addEventListener('click', () => {
      audio.stop();
      if (explore) Object.assign(st, { word: SO.slice(), h: [0.4, 0.2], clickSize: 0.1, view: 'rows', col: 2002, pinned: null, anim: 5 });
      else { Object.assign(st, { measured: null, noisy: false, clean: false, d: 0, s1: 0, s2: 0, sig: 'call', on: true, own: true, solved: false }); ['delay', 's1', 's2'].forEach(k => { $(k).value = 0; }); }
      render(); $('reset').focus();
    });
    render();
    return { stop: () => audio.stop() };
  }

  function land(host) {
    const top = host.querySelector('[data-k="task-text"]');
    top.tabIndex = -1;
    top.focus({ preventScroll: true });
    top.scrollIntoView({ block: 'start' });
  }

  const act1 = mount(document.getElementById('lab'), 'explore');
  document.getElementById('start-act2').addEventListener('click', () => {
    act1.stop();
    const m = document.getElementById('act2-mount'), host = document.createElement('div');
    host.className = 'lab'; host.id = 'lab2';
    m.replaceChildren(host);
    mount(host, 'fix');
    land(host);
  });

  (() => {
    const root = document.getElementById('slip-lab');
    if (!root) return;
    const $ = k => root.querySelector(`[data-k="${k}"]`);
    const show = K.hold(root);
    const st = { f: 1000, k: 8 };
    const code = K.code($('code'), 'guess[n] = 0.4 * voice[n - {d}]\n         + 0.2 * voice[n - {e}]');
    const data = () => {
      const x = n => cosd(360 * st.f / FS * n), echo = n => 0.4 * x(n - 2000) + 0.2 * x(n - 2001);
      return Array.from({ length: 80 }, (_, i) => { const n = 2100 + i, e = echo(n), q = echo(n - st.k); return { e, q, r: e - q }; });
    };
    const ratio = d => d.reduce((s, p) => s + p.r * p.r, 0) / d.reduce((s, p) => s + p.e * p.e, 0);
    const stage = K.stage($('stage'), s => {
      legible(s);
      const { pen, c, w } = s, d = data().slice(0, w < 560 ? 17 : 25), step = (w - 20) / d.length;
      const X = i => 10 + (i + 0.5) * step, top = 78, low = 208, sc = 46;
      pen.text('o eco e o seu palpite', 10, 14, { align: 'left', color: c.ink, size: 12, font: 'body', weight: 600 });
      pen.text('a sobra', 10, 146, { align: 'left', color: c.accentInk, size: 12, font: 'body', weight: 600 });
      [top, low].forEach(y => pen.line([[10, y], [w - 10, y]], c.soft, 1));
      d.forEach((p, i) => {
        stem(s, X(i) - 2.5, top, p.e, sc, { color: c.ink, r: 2.8 });
        stem(s, X(i) + 2.5, top, p.q, sc, { color: c.soft, dash: [3, 3], square: true, r: 2.5 });
        stem(s, X(i), low, p.r, sc * 0.7, { color: c.accent, r: 3 });
      });
    }, { height: () => 262 });

    function message(m) {
      const period = { 400: 20, 1000: 8, 2000: 4 }[st.f], tone = `${hz(st.f)} Hz`;
      if (st.k === 0) return 'Bem na hora, e o eco sumiu.';
      if (st.k % period === 0) return `0%, e mesmo assim o seu atraso está errado em ${st.k} amostras! Este tom se repete a cada ${period} amostras, então chegar ${st.k} amostras atrasado é igualzinho a chegar na hora.`;
      if (Math.abs(m - 4) < 1e-9) return 'De cabeça para baixo! Agora, subtrair o seu palpite coloca um segundo eco em cima do primeiro. Pior que isso não fica.';
      if (m > 2 + 1e-9) return `Pior do que sem cancelador. Em ${tone}, um palpite com esse atraso está mais perto de cabeça para baixo do que de certo.`;
      if (m > 1 + 1e-9) return `Pior do que sem cancelador. Em ${tone}, um palpite com esse atraso está tão fora de passo que subtrair acrescenta mais do que tira.`;
      if (Math.abs(m - 1) < 1e-9) return 'Exatamente 100%: dava na mesma desligar o cancelador.';
      return `Uma parte do eco ainda se anula, mas não tudo. Este tom se repete a cada ${period} amostras: experimente um atraso de ${period}.`;
    }

    function render() {
      const m = ratio(data()), text = pctText(m);
      $('late').value = st.k;
      $('late-out').textContent = String(st.k);
      code({ d: String(2000 + st.k), e: String(2001 + st.k) });
      $('result').textContent = `${hz(st.f)} Hz · medidor de eco ${text}`;
      $('why').textContent = message(m);
      root.querySelectorAll('[data-hz]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.hz) === st.f)));
      $('stage').setAttribute('aria-label', `O eco de um tom de ${hz(st.f)} Hz, um palpite ${st.k} amostras atrasado, e a sobra: medidor de eco em ${text}.`);
      stage.redraw();
    }

    $('late').addEventListener('input', () => { st.k = Number($('late').value); render(); });
    root.querySelectorAll('[data-hz]').forEach(b => b.addEventListener('click', () => { st.f = Number(b.dataset.hz); render(); }));
    K.ask($('ask'), {
      question: 'Um tom constante de 1.000 Hz. O seu palpite tem os tamanhos exatos, mas chega 8 amostras atrasado. Quanto marca o medidor de eco?',
      options: [['0', '0%'], ['59', '59%'], ['100', '100%'], ['400', '400%']], right: '0',
      hints: {
        59: 'Esse é o número para uma amostra de atraso. Pense no próprio tom: depois de quanto tempo ele dá a volta?',
        100: '100% é o medidor sem cancelador nenhum. O seu palpite não é silêncio. Será que ele é diferente do eco?',
        400: 'Isso seria um palpite exatamente de cabeça para baixo, o que aqui acontece com 4 amostras de atraso. Oito é o dobro disso.',
      },
      explain: 'O tom dá a volta a cada 8 amostras, então um palpite 8 amostras atrasado é, amostra por amostra, o próprio eco. Agora mexa no controle.',
      onSolved: () => { show('guess'); render(); document.dispatchEvent(new CustomEvent('k:solved', { detail: 'slip' })); },
      focusAfter: () => $('late'),
    });
    render();
  })();
})();
