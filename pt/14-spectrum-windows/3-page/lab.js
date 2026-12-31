(() => {
  const K = window.Kit, FS = 8000, TAU = 2 * Math.PI;
  const { hz } = K;
  const ROWS = [697, 770, 852, 941], COLS = [1209, 1336, 1477, 1633];
  const LABELS = [['1', '2', '3', 'A'], ['4', '5', '6', 'B'], ['7', '8', '9', 'C'], ['*', '0', '#', 'D']];
  const MAX_N = 320;
  const p1 = v => `${K.local((v * 100).toFixed(1))}%`;
  const p0 = v => `${Math.round(v * 100)}%`;
  const num = (v, d = 2) => v.toLocaleString('pt-BR', { maximumFractionDigits: d });
  const hzx = f => `${num(f)} Hz`;
  const ms = n => `${num(n / 8, 1)} ms`;
  const hannW = (n, N) => 0.5 - 0.5 * Math.cos(TAU * n / N);
  const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;

  function hatchFor(ctx, c) {
    const t = document.createElement('canvas'); t.width = 6; t.height = 6;
    const x = t.getContext('2d');
    x.fillStyle = c.accentSoft; x.fillRect(0, 0, 6, 6);
    x.strokeStyle = c.accent; x.lineWidth = 1.5; x.beginPath(); x.moveTo(-1, 7); x.lineTo(7, -1); x.stroke();
    return ctx.createPattern(t, 'repeat');
  }
  function plate(pen, ctx, c, s, x, y, o = {}) {
    const size = o.size || 11, align = o.align || 'center';
    ctx.font = `${o.weight || 400} ${size}px "Geist Mono", ui-monospace, monospace`;
    const tw = ctx.measureText(s).width, x0 = align === 'center' ? x - tw / 2 : align === 'right' ? x - tw : x;
    pen.rect(x0 - 2, y - size + 1, tw + 4, size + 3, c.paper);
    pen.text(s, x, y, o);
  }
  function closestLanding(N) {
    let best = null;
    for (const set of [ROWS, COLS]) for (const a of set) for (const b of set) {
      if (a === b) continue;
      const kb = Math.round(b * N / FS), d = Math.abs(a * N / FS - kb);
      if (!best || d < best.d) best = { d, tone: a, owner: b, bin: kb, hz: Math.abs(a - kb * FS / N) };
    }
    return best;
  }

  function blockMatches(f, phi, N) {
    const out = [];
    for (let k = 0; k <= N / 2; k++) {
      let re = 0, im = 0;
      for (let n = 0; n < N; n++) { const x = Math.cos(TAU * f * n / FS + phi), t = TAU * k * n / N; re += x * Math.cos(t); im -= x * Math.sin(t); }
      out.push(Math.hypot(re, im) / (N / 2));
    }
    return out;
  }
  function chains(f, phi, N, k) {
    const w = TAU * f / FS, wk = TAU * k / N, a = [[0, 0]], b = [];
    let x = 0, y = 0;
    for (let n = 0; n < N; n++) { const t = phi + (w - wk) * n; x += Math.cos(t) / N; y += Math.sin(t) / N; a.push([x, y]); }
    b.push([x, y]);
    for (let n = 0; n < N; n++) { const t = -phi + (-w - wk) * n; x += Math.cos(t) / N; y += Math.sin(t) / N; b.push([x, y]); }
    const len = pts => Math.hypot(pts[pts.length - 1][0] - pts[0][0], pts[pts.length - 1][1] - pts[0][1]);
    return { a, b, la: len(a), lb: len(b), total: Math.hypot(x, y) };
  }

  const engines = new Map();
  function engine(N, win) {
    const key = `${N}-${win}`;
    if (engines.has(key)) return engines.get(key);
    const w = Array.from({ length: N }, (_, n) => (win === 'hann' ? hannW(n, N) : 1));
    const sw = w.reduce((s, v) => s + v, 0);
    const tones = [...ROWS, ...COLS], bins = tones.map(f => Math.round(f * N / FS));
    const C = tones.map(f => bins.map(b => {
      let ar = 0, ai = 0, cr = 0, ci = 0;
      for (let n = 0; n < N; n++) {
        const t1 = (TAU * f / FS - TAU * b / N) * n, t2 = (-TAU * f / FS - TAU * b / N) * n;
        ar += w[n] * Math.cos(t1); ai += w[n] * Math.sin(t1); cr += w[n] * Math.cos(t2); ci += w[n] * Math.sin(t2);
      }
      return [ar / sw, ai / sw, cr / sw, ci / sw];
    }));
    const e = { N, win, bins, C };
    engines.set(key, e);
    return e;
  }
  function keyMatches(e, r, c, pr, pc) {
    const t = [r, 4 + c], ph = [pr, pc];
    return e.bins.map((_, b) => {
      let re = 0, im = 0;
      t.forEach((ti, i) => {
        const [ar, ai, cr, ci] = e.C[ti][b], cs = Math.cos(ph[i]), sn = Math.sin(ph[i]);
        re += ar * cs - ai * sn + cr * cs + ci * sn; im += ar * sn + ai * cs - cr * sn + ci * cs;
      });
      return Math.hypot(re, im);
    });
  }
  function survey(e, cs, bar) {
    const G = 8, starts = Array.from({ length: G }, (_, i) => TAU * (i + cs.off) / G);
    const presses = [];
    let leak = { v: -1 }, faint = { v: 9 };
    for (const who of ['loud', 'faint']) {
      const S = who === 'loud' ? cs.loud : cs.faint;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
        const p = { who, r, c, S, decoded: 0, thrown: 0, unheard: 0, wrong: 0, worst: null, worstScore: -1 };
        for (const pr of starts) for (const pc of starts) {
          const m = keyMatches(e, r, c, pr, pc).map(v => v * S);
          const own = [r, 4 + c];
          const above = m.map(v => v > bar);
          const nr = above.slice(0, 4).filter(Boolean).length, nc = above.slice(4).filter(Boolean).length;
          if (nr > 1 || nc > 1) p.thrown++;
          else if (nr === 0 || nc === 0) p.unheard++;
          else if (above[r] && above[4 + c]) p.decoded++;
          else p.wrong++;
          const ownMin = Math.min(m[r], m[4 + c]), other = m.map((v, i) => (own.includes(i) ? -1 : v)), lk = Math.max(...other);
          const score = who === 'loud' ? lk : -ownMin;
          if (score > p.worstScore) { p.worstScore = score; p.worst = m; }
          if (who === 'loud' && lk > leak.v) leak = { v: lk, r, c, bin: other.indexOf(lk) };
          if (who === 'faint' && ownMin < faint.v) faint = { v: ownMin, r, c };
        }
        p.total = G * G;
        presses.push(p);
      }
    }
    const ok = presses.filter(p => p.decoded === p.total).length;
    return { presses, leak, faint, ok };
  }

  const CASES = [
    { loud: 2, faint: 0.1, off: 0.31, names: ['Central de atendimento', 'Cliente rural'], text: 'Os fones da central de atendimento são muito fortes: as teclas dela chegam com o dobro da força das do cliente de volume alto, então os bins próprios marcam bem mais de 100%. O cliente rural também está na linha, e cada um aperta as 16 teclas. Ache uma janela, um comprimento de bloco e uma nota de corte que reconheçam as 32, com o bloco dentro de um toque de 40 ms. Aqui todo bloco começa junto com o toque.',
      end: 'A central para de perder teclas, e o cliente rural passa a ser ouvido.' },
    { loud: 1, faint: 0.04, off: 0.6, names: ['Cliente de volume alto', 'Central rural distante'], text: 'Notícia boa corre, e uma segunda central rural quer entrar. Ela chega mais fraca ainda, e o cliente de volume alto voltou à força de sempre. Ajuste o detector de novo.',
      end: 'As teclas da central distante agora são reconhecidas também.' },
    { loud: 1.6, faint: 0.05, off: 0.13, names: ['Fone forte', 'Linha muito fraca'], text: 'Os dois problemas de uma vez: um fone 1,6 vez mais forte que o do cliente de volume alto e uma linha com metade da força da rural. Ainda dá para encaixar uma nota de corte?',
      end: 'As teclas dos dois clientes são reconhecidas, por um vão que quase não existia.' },
  ];
  const keyName = (r, c) => LABELS[r][c];
  const rowOf = (i, prep) => (i < 4 ? `${prep === 'em' ? 'na' : 'da'} fileira do ${keyName(i, 0)} (${hz(ROWS[i])} Hz)` : `${prep === 'em' ? 'na' : 'da'} coluna do ${keyName(0, i - 4)} (${hz(COLS[i - 4])} Hz)`);

  function mountLab(host, mode) {
    host.replaceChildren(document.getElementById('spectrum-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore';
    $('pin').setAttribute('aria-describedby', uid + 'pin-note');
    const st = explore
      ? { N: 16, f: 1250, phi: 0, bin: 3, revealed: false, dial: false, pinned: null, steady: false }
      : { caseIx: 0, win: 'none', N: 256, bar: 0.12, unlocked: false, sel: { who: 'loud', r: 1, c: 0 }, solved: false };
    let pattern = null, patternKey = '';
    const code = K.code($('code'), explore ? 'N = {n}\ntone = {f}\nstart = {deg}  # graus\nk = {k}  # bin das correntes' : 'WINDOW = "{w}"\nN = {n}\nBAR = {bar}');
    const stepOf = N => FS / N / 8;

    const stage = K.stage($('stage'), s => {
      const { pen, c, w, h, ctx } = s;
      if (patternKey !== c.accent + c.accentSoft) { pattern = hatchFor(ctx, c); patternKey = c.accent + c.accentSoft; }
      if (explore) drawExplore(s, pen, c, w, h, ctx); else drawFix(s, pen, c, w, h, ctx);
    }, { height: w => (explore ? (w < 560 ? 420 : 300) : (w < 560 ? 470 : 300)) });

    function drawExplore(s, pen, c, w, h, ctx) {
      const stacked = w < 560, N = st.N, nb = N / 2;
      const A = stacked ? { x: 44, y: 22, w: w - 60, h: 140 } : { x: 44, y: 24, w: Math.round(w * 0.58) - 60, h: h - 70 };
      const pad = 14, X = k => A.x + pad + (k / nb) * (A.w - 2 * pad), Y = v => A.y + A.h - Math.min(v, 1.05) / 1.05 * A.h;
      pen.line([[A.x, A.y + A.h], [A.x + A.w, A.y + A.h]], c.soft, 1);
      [[0, '0%'], [0.5, '50%'], [1, '100%']].forEach(([v, t]) => { pen.text(t, A.x - 6, Y(v) + 4, { align: 'right', color: c.soft, size: 10 }); pen.line([[A.x, Y(v)], [A.x + A.w, Y(v)]], c.rule, 1); });
      pen.text('0 Hz', A.x, A.y + A.h + 16, { color: c.soft, size: 10, align: 'left' }); pen.text('2.000', X(nb / 2), A.y + A.h + 16, { color: c.soft, size: 10 }); pen.text('4.000 Hz', A.x + A.w, A.y + A.h + 16, { color: c.soft, size: 10, align: 'right' });
      pen.text(`semelhança em cada bin, ${N} amostras`, A.x, A.y - 8, { align: 'left', color: c.soft, size: 11 });
      if (!st.revealed) {
        pen.text('Dê o palpite acima para ver as semelhanças.', A.x + A.w / 2, A.y + A.h / 2, { color: c.soft, size: 12 });
        return;
      }
      const m = blockMatches(st.f, st.phi, N), fb = st.f * N / FS, lo = Math.floor(fb + 1e-9), hi = Math.ceil(fb - 1e-9);
      const bw = Math.max(1.5, Math.min(22, (A.w - 2 * pad) / (nb + 1) * 0.62));
      m.forEach((v, k) => {
        const x = X(k) - bw / 2, top = Y(v), own = k === lo || k === hi;
        if (v < 1e-6) { pen.line([[x, A.y + A.h - 0.5], [x + bw, A.y + A.h - 0.5]], c.ink, 1.5); return; }
        if (own) pen.rect(x, top, bw, A.y + A.h - top, c.ink);
        else { ctx.fillStyle = pattern; ctx.fillRect(x, top, bw, A.y + A.h - top); if (bw > 3) { ctx.strokeStyle = c.accent; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, top + 0.5, bw - 1, A.y + A.h - top - 1); } }
      });
      if (st.pinned && st.pinned.N === N) st.pinned.m.forEach((v, k) => { const top = Y(v); pen.line([[X(k) - bw / 2 - 2, top], [X(k) + bw / 2 + 2, top]], c.input, 2, [3, 2]); });
      const tx = X(fb);
      pen.line([[tx, A.y + 2], [tx, A.y + A.h]], c.input, 1.5);
      const roomy = (A.w - 2 * pad) / (nb + 1) >= 24;
      m.forEach((v, k) => { if (roomy || v > 1.05) plate(pen, ctx, c, p0(v), X(k), Math.max(A.y + 10, Y(v) - 5), { color: c.ink, size: 10 }); });
      pen.text(`tom ${hzx(st.f)}`, Math.min(Math.max(tx, A.x + 40), A.x + A.w - 40), A.y + A.h + 32, { color: c.input, size: 11, weight: 500 });
      const bx = X(st.bin);
      ctx.strokeStyle = c.ink; ctx.lineWidth = 1; ctx.setLineDash([2, 2]); ctx.strokeRect(bx - bw / 2 - 3, A.y, bw + 6, A.h + 4); ctx.setLineDash([]);
      const B = stacked ? { x: 20, y: 225, w: w - 40, h: h - 240 } : { x: Math.round(w * 0.58) + 10, y: 24, w: w - Math.round(w * 0.58) - 30, h: h - 50 };
      const ch = chains(st.f, st.phi, N, st.bin);
      const pts = [...ch.a, ...ch.b];
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      const minX = Math.min(0, ...xs), maxX = Math.max(0, ...xs), minY = Math.min(0, ...ys), maxY = Math.max(0, ...ys);
      const span = Math.max(maxX - minX, maxY - minY, 1e-3), sc = Math.min(B.w - 20, B.h - 46) / span;
      const ox = B.x + 10 + (B.w - 20 - (maxX - minX) * sc) / 2 - minX * sc, oy = B.y + 24 + (B.h - 46 - (maxY - minY) * sc) / 2 + maxY * sc;
      const P = ([x, y]) => [ox + x * sc, oy - y * sc];
      pen.text(`bin ${st.bin} (${hzx(st.bin * FS / N)}): as duas correntes`, B.x, B.y + 6, { align: 'left', color: c.soft, size: 11 });
      pen.line(ch.a.map(P), c.ink, 1.6);
      pen.line(ch.b.map(P), c.soft, 1.8, [1, 3]);
      pen.line([P([0, 0]), P(ch.b[ch.b.length - 1])], c.accent, 3, [7, 4]);
      pen.dot(...P([0, 0]), 3, c.ink); pen.dot(...P(ch.b[ch.b.length - 1]), 3.5, c.accent);
      const barPx = Math.min(B.w * 0.4, 0.1 * sc) > 8 ? 0.1 * sc : 0.01 * sc;
      const barVal = Math.min(B.w * 0.4, 0.1 * sc) > 8 ? '10%' : '1%';
      if (barPx < B.w * 0.6) { pen.line([[B.x + B.w - barPx, B.y + B.h - 4], [B.x + B.w, B.y + B.h - 4]], c.soft, 2); pen.text(`${barVal} de uma semelhança completa`, B.x + B.w, B.y + B.h - 10, { align: 'right', color: c.soft, size: 10 }); }
    }

    function drawFix(s, pen, c, w, h, ctx) {
      const stacked = w < 560;
      const e = engine(st.N, st.win), sv = survey(e, CASES[st.caseIx], st.bar);
      st.sv = sv;
      const A = stacked ? { x: 40, y: 44, w: w - 56, h: 172 } : { x: 44, y: 44, w: Math.round(w * 0.56) - 60, h: h - 98 };
      const top = 0.25, Y = v => A.y + A.h - Math.min(v, top) / top * A.h;
      pen.line([[A.x, A.y + A.h], [A.x + A.w, A.y + A.h]], c.soft, 1);
      [[0, '0%'], [0.1, '10%'], [0.2, '20%']].forEach(([v, t]) => { pen.text(t, A.x - 6, Y(v) + 4, { align: 'right', color: c.soft, size: 10 }); pen.line([[A.x, Y(v)], [A.x + A.w, Y(v)]], c.rule, 1); });
      const sel = sv.presses.find(p => p.who === st.sel.who && p.r === st.sel.r && p.c === st.sel.c);
      const label = `${keyName(sel.r, sel.c)} ${sel.who === 'loud' ? 'forte' : 'rural'}, na pior partida`;
      pen.text(st.unlocked ? label : 'os oito bins do teclado', A.x, A.y - 26, { align: 'left', color: c.soft, size: 11 });
      if (st.unlocked && sel.who === 'loud' && CASES[st.caseIx].loud > 1) pen.text(`acima de 100%: tons mais fortes (${num(CASES[st.caseIx].loud, 1)}×)`, A.x, A.y + A.h + 46, { align: 'left', color: c.soft, size: stacked ? 9 : 10 });
      const slot = A.w / 8, bw = Math.min(26, slot * 0.55);
      [...ROWS, ...COLS].forEach((f, i) => {
        const x = A.x + slot * (i + 0.5);
        pen.text(hz(f), x, A.y + A.h + 15, { color: c.soft, size: 10 });
        if (!st.unlocked) return;
        const v = sel.worst[i], own = i === sel.r || i === 4 + sel.c, y = Y(v);
        if (own) pen.rect(x - bw / 2, y, bw, A.y + A.h - y, c.ink);
        else { ctx.fillStyle = pattern; ctx.fillRect(x - bw / 2, y, bw, A.y + A.h - y); }
        if (v > top) pen.line([[x - bw / 2 - 2, A.y + 6], [x + bw / 2 + 2, A.y + 2]], c.paper, 3);
      });
      pen.text('fileiras', A.x + slot * 2, A.y + A.h + 30, { color: c.soft, size: 10 }); pen.text('colunas', A.x + slot * 6, A.y + A.h + 30, { color: c.soft, size: 10 });
      pen.line([[A.x, Y(st.bar)], [A.x + A.w, Y(st.bar)]], c.input, 2);
      if (st.unlocked) [...ROWS, ...COLS].forEach((f, i) => {
        const x = A.x + slot * (i + 0.5), v = sel.worst[i], own = i === sel.r || i === 4 + sel.c;
        plate(pen, ctx, c, v > top || (stacked && v >= 0.1) ? p0(v) : p1(v), x, Math.max(A.y - 6, Y(v) - 5), { color: own ? c.ink : c.accentInk, size: stacked ? 11 : 10 });
      });
      const M = stacked ? { x: 24, y: 290, w: w - 48, h: h - 300 } : { x: Math.round(w * 0.56) + 16, y: 26, w: w - Math.round(w * 0.56) - 40, h: h - 60 };
      const sx = v => M.x + Math.min(v, 0.2) / 0.2 * M.w, axisY = M.y + Math.min(M.h / 2 + 8, 110);
      pen.text('uma escala só, de 0% a 20%', M.x, M.y, { align: 'left', color: c.soft, size: 11 });
      if (!st.unlocked) { pen.text('Primeiro o palpite.', M.x + M.w / 2, axisY, { color: c.soft, size: 11 }); return; }
      const L = sv.leak.v, F = sv.faint.v;
      if (L < F) pen.rect(sx(L), axisY - 12, sx(F) - sx(L), 24, c.inputSoft);
      pen.line([[M.x, axisY], [M.x + M.w, axisY]], c.soft, 1);
      [0, 0.05, 0.1, 0.15, 0.2].forEach(v => { pen.line([[sx(v), axisY - 3], [sx(v), axisY + 3]], c.soft, 1); pen.text(`${Math.round(v * 100)}%`, sx(v), axisY + 54, { color: c.soft, size: 10 }); });
      const lx = sx(L), fx = sx(F);
      ctx.fillStyle = c.accent; ctx.beginPath(); ctx.moveTo(lx - 6, axisY - 16); ctx.lineTo(lx + 6, axisY - 16); ctx.lineTo(lx, axisY - 4); ctx.fill();
      pen.rect(fx - 5, axisY + 4, 10, 10, c.ink);
      const lt = `${L > 0.2 ? '› ' : ''}vaza ${p1(L)}`, ft = `${F > 0.2 ? '› ' : ''}rural ${p1(F)}`;
      const clampX = (x, t) => Math.min(Math.max(x, M.x + t.length * 3.3), M.x + M.w - t.length * 3.3);
      const bx = sx(st.bar);
      pen.line([[bx, axisY - 14], [bx, axisY + 16]], c.input, 2.5);
      plate(pen, ctx, c, lt, clampX(lx, lt), axisY - 22, { color: c.accentInk, size: 11 });
      plate(pen, ctx, c, ft, clampX(fx, ft), axisY + 30, { color: c.ink, size: 11 });
      plate(pen, ctx, c, `nota de corte ${num(st.bar * 100, 1)}%`, clampX(bx, 'nota de corte 00,0%'), axisY - 40, { color: c.input, size: 11, weight: 500 });
    }

    function exploreWhy(m) {
      const N = st.N, fb = st.f * N / FS, d = fb - Math.round(fb), spacing = hzx(FS / N);
      const kk = Math.round(fb);
      if (near(d, 0, 1e-6)) {
        if (kk === 0 || kk === N / 2) return `${hzx(st.f)} cai em cima do bin ${kk}, um bin que é o próprio espelho: as duas setas param ali e se empilham, então na nossa escala ele marca qualquer coisa até 200%, conforme a partida: agora, ${p0(m[kk])}. Todos os outros bins marcam 0%.`;
        return `${hzx(st.f)} cai exatamente em cima do bin ${kk}. Contra qualquer outro bin, a seta que sobra dá voltas inteiras, e a espelhada também, então todas as correntes fecham menos uma: 100% no bin ${kk} e 0% no resto. Aqui o botão de partida não muda nada.`;
      }
      const lo = Math.floor(fb), hi = lo + 1, far = m.map((v, k) => (k === lo || k === hi ? 1 : v)).reduce((a, b) => Math.min(a, b), 1);
      const half = near(Math.abs(fb - lo), 0.5, 1e-6);
      const edge = fb < 1 || fb > N / 2 - 1 ? ` O tom está a menos de um bin de ${fb < 1 ? '0 Hz' : '4.000 Hz'}, onde a seta espelhada dele fica pertinho, então a corrente espelhada também é comprida. Conforme a partida, ela soma com a outra corrente ou trabalha contra, e por isso uma semelhança pode passar de 100% ou quase sumir.` : '';
      const whole = Math.max(m[lo] ?? 0, m[hi] ?? 0) < 0.995;
      const head = half ? `${hzx(st.f)} está bem no meio entre os bins ${lo} e ${hi}, separados por ${spacing}. ${whole ? 'Nenhum dos dois vê o tom inteiro:' : 'Os dois bins mais próximos marcam'} ${p0(m[lo])} e ${p0(m[hi])}.`
        : `${hzx(st.f)} está a ${num(Math.abs(d), 2)} de bin do bin ${kk}. Os bins mais próximos marcam ${p0(m[lo] ?? 0)} e ${p0(m[hi] ?? 0)}.`;
      const over = !edge && Math.max(m[lo] ?? 0, m[hi] ?? 0) > 1.005 ? ' Num bloco curto, uma semelhança pode passar de 100%: ali a corrente espelhada é comprida e soma com a outra.' : '';
      const quiet = m.findIndex((v, k) => k !== lo && k !== hi && v < 0.0005);
      const rest = quiet < 0 ? `então todos os bins vazam: até o mais quieto marca ${p1(far)}.` : `então nenhuma corrente fecha. O bin ${quiet} ainda marca ${p1(m[quiet])}, só porque a corrente e a corrente espelhada dele calham de se cancelar nesta partida.`;
      return `${head} Nenhuma seta que sobra dá um número inteiro de voltas, ${rest}${edge}${over}`;
    }
    function chainText() {
      const ch = chains(st.f, st.phi, st.N, st.bin);
      return `Bin ${st.bin} (${hzx(st.bin * FS / st.N)}): corrente ${p1(ch.la)}, corrente espelhada ${p1(ch.lb)}, emendadas ${p1(ch.total)}.`;
    }

    function fixFeedback(sv) {
      const L = sv.leak, F = sv.faint, N = st.N, bar = st.bar;
      const lname = `um ${keyName(L.r, L.c)} forte marca ${p1(L.v)} ${rowOf(L.bin, 'em')}`, fname = `o bin próprio mais fraco do ${keyName(F.r, F.c)} rural marca ${p1(F.v)}`;
      if (N > MAX_N) return `Um bloco de ${N} amostras dura ${ms(N)}, mais que o toque mais curto, de 40 ms, então ele invade a próxima tecla.`;
      if (L.v >= F.v) {
        if (st.win === 'none') return `Sem janela, ${lname}, enquanto ${fname}. A marca do vazamento fica acima da marca rural, então nenhuma nota de corte cabe entre as duas.`;
        const tones = [ROWS[L.r], COLS[L.c]], binHz = engine(N, 'hann').bins[L.bin] * FS / N;
        const src = tones.reduce((a, b) => (Math.abs(b - binHz) < Math.abs(a - binHz) ? b : a)), d = Math.abs(src - binHz) / (FS / N);
        const where = d < 1.75 ? 'dentro do lóbulo principal dele, que alcança 2 bins' : 'perto da borda do lóbulo principal dele';
        const louder = CASES[st.caseIx].loud, fainter = 0.1 / CASES[st.caseIx].faint, x = v => (near(v, 2, 1e-6) ? 'duas vezes' : `${num(v, 1)} vez`);
        const changed = [louder > 1 ? `as suas teclas fortes estão ${x(louder)} mais fortes, então todo vazamento fica ${x(louder)} maior` : '', fainter > 1 ? `as teclas rurais chegam com só ${Math.round(100 / fainter)}% da força que tinham, então sobra bem menos espaço embaixo delas` : ''].filter(Boolean).join(', e ');
        const room = d < 1.75 ? '' : ` Essa distância bastava quando as teclas fortes eram dez vezes maiores que as fracas. Nesta linha, ${changed}.`;
        return `Com Hann e ${N} amostras, os bins ficam separados por ${hzx(FS / N)}. O bin ${rowOf(L.bin, 'de')} cai em ${hzx(binHz)}, a ${hzx(Math.abs(src - binHz))} (${num(d, 2)} bin) do tom de ${hz(src)} Hz, ${where}: ${lname}, acima da marca rural.${room}`;
      }
      if (bar <= L.v) return `A sua nota de corte, ${num(bar * 100, 1)}%, não passa por cima de todos os vazamentos: ${lname}, então esse toque é descartado.`;
      if (bar >= F.v) return `A sua nota de corte, ${num(bar * 100, 1)}%, está acima de uma tecla rural: ${fname}, então essa tecla nunca é ouvida.`;
      return null;
    }

    function pressStatus(p) {
      if (p.decoded === p.total) return ['ok', 'reconhecida em toda partida'];
      if (p.thrown >= p.unheard && p.thrown >= p.wrong) return ['thrown', `descartada em ${p.thrown} de ${p.total} partidas`];
      if (p.unheard >= p.wrong) return ['unheard', `nunca ouvida em ${p.unheard} de ${p.total} partidas`];
      return ['wrong', `lida como tecla errada em ${p.wrong} de ${p.total} partidas`];
    }

    function buildPads() {
      const pads = $('pads');
      pads.replaceChildren();
      ['loud', 'faint'].forEach(who => {
        const box = document.createElement('div'); box.className = 'pad';
        const h = document.createElement('p'); h.className = 'pad-title'; h.textContent = who === 'loud' ? 'Cliente de volume alto' : 'Cliente rural';
        const grid = document.createElement('div'); grid.className = 'pad-grid'; grid.setAttribute('role', 'group'); grid.setAttribute('aria-label', `Os 16 toques: ${h.textContent}`);
        LABELS.forEach((row, r) => row.forEach((lab, c) => {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'pad-key'; b.dataset.who = who; b.dataset.r = r; b.dataset.c = c;
          b.tabIndex = -1;
          b.addEventListener('click', () => { st.sel = { who, r, c }; render(); });
          b.addEventListener('keydown', ev => {
            const moves = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] };
            if (!moves[ev.key]) return;
            ev.preventDefault();
            const [dr, dc] = moves[ev.key], nr = (r + dr + 4) % 4, nc = (c + dc + 4) % 4;
            st.sel = { who, r: nr, c: nc }; render();
            pads.querySelector(`[data-who="${who}"][data-r="${nr}"][data-c="${nc}"]`).focus();
          });
          grid.append(b);
        }));
        box.append(h, grid); pads.append(box);
      });
    }
    function renderPads(sv) {
      host.querySelectorAll('.pad-title').forEach((t, i) => { t.textContent = CASES[st.caseIx].names[i]; t.nextElementSibling.setAttribute('aria-label', `Os 16 toques: ${t.textContent}`); });
      host.querySelectorAll('.pad-key').forEach(b => {
        const p = sv.presses.find(q => q.who === b.dataset.who && q.r === Number(b.dataset.r) && q.c === Number(b.dataset.c));
        const [cls, text] = pressStatus(p), lab = keyName(p.r, p.c);
        const isSel = st.sel.who === p.who && st.sel.r === p.r && st.sel.c === p.c;
        b.className = `pad-key k-${cls}${isSel ? ' sel' : ''}`;
        b.textContent = `${lab} ${cls === 'ok' ? '✓' : cls === 'thrown' ? '✗' : cls === 'unheard' ? '–' : '?'}`;
        b.setAttribute('aria-label', `${lab} ${p.who === 'loud' ? 'forte' : 'rural'}: ${text}`);
        b.setAttribute('aria-pressed', String(isSel));
        b.tabIndex = (st.sel.who === p.who ? (isSel ? 0 : -1) : (p.r === 0 && p.c === 0 ? 0 : -1));
        b.disabled = !st.unlocked;
      });
    }

    function nowText() {
      if (!audio.playing) return explore ? 'Nada tocando. O botão de tocar repete o bloco sem parar, que é como a DFT o vê.' : 'Nada tocando. O botão de tocar faz soar a tecla escolhida do jeito que ela chega na linha.';
      if (!explore) { const p = st.sel; return `Tocando o ${keyName(p.r, p.c)} ${p.who === 'loud' ? 'forte' : 'rural'}: ${hz(ROWS[p.r])} Hz e ${hz(COLS[p.c])} Hz juntos.`; }
      const fb = st.f * st.N / FS;
      if (st.steady) return `Tocando o tom contínuo de ${hzx(st.f)}: uma altura só, pura.`;
      return near(fb, Math.round(fb), 1e-6) ? `Tocando o bloco de ${st.N} amostras em repetição. O tom dá voltas inteiras no bloco, então as repetições se emendam sem salto: um tom puro de ${hzx(st.f)}.`
        : `Tocando o bloco de ${st.N} amostras em repetição. O bloco termina no meio de uma volta, então cada repetição dá um salto: os saltos são o vazamento que dá para ouvir, tons a mais nos bins.`;
    }
    function render8k() {
      if (!explore) {
        const p = st.sel, S = (p.who === 'loud' ? CASES[st.caseIx].loud : CASES[st.caseIx].faint) * 0.22;
        return Float32Array.from({ length: FS }, (_, n) => S * (Math.cos(TAU * ROWS[p.r] * n / FS) + Math.cos(TAU * COLS[p.c] * n / FS)));
      }
      if (st.steady) return Float32Array.from({ length: FS * 32 }, (_, n) => 0.5 * Math.cos(TAU * st.f * n / FS + st.phi));
      const reps = Math.ceil(FS / st.N);
      return Float32Array.from({ length: st.N * reps }, (_, i) => 0.5 * Math.cos(TAU * st.f * (i % st.N) / FS + st.phi));
    }
    const audio = K.player({ rate: FS, gain: 0.3, onChange: on => { $('play').textContent = on ? 'Parar' : explore ? 'Tocar o bloco em repetição' : 'Tocar esta tecla'; $('now').textContent = nowText(); } });

    function render() {
      code(explore ? { n: st.N, f: String(Number(st.f.toFixed(2))), deg: Math.round(st.phi * 180 / Math.PI), k: st.bin }
        : { w: st.win, n: st.N, bar: String(Number(st.bar.toFixed(3))) });
      if (explore) {
        const N = st.N, step = stepOf(N), m = blockMatches(st.f, st.phi, N);
        host.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.n) === N)));
        Object.assign($('tone'), { step, value: st.f, disabled: !st.revealed });
        $('tone-out').textContent = `${hzx(st.f)} (bin ${num(st.f * N / FS, 3)})`;
        Object.assign($('start'), { value: Math.round(st.phi * 180 / Math.PI), disabled: !st.dial });
        $('start-out').textContent = `${Math.round(st.phi * 180 / Math.PI)}°`;
        Object.assign($('bin'), { max: N / 2, value: st.bin, disabled: !st.revealed });
        $('bin-out').textContent = `${st.bin} (${hzx(st.bin * FS / N)})`;
        host.querySelectorAll('[data-n]').forEach(b => { b.disabled = !st.revealed; });
        $('t770').disabled = !st.revealed;
        $('pin').disabled = !st.revealed; $('play').disabled = !st.revealed; $('steady').disabled = !st.revealed;
        $('steady').setAttribute('aria-pressed', String(st.steady));
        if (st.revealed) {
          $('result').textContent = `${N} amostras · bins a cada ${hzx(FS / N)} · tom ${hzx(st.f)} · partida ${Math.round(st.phi * 180 / Math.PI)}°`;
          $('why').textContent = `${exploreWhy(m)} ${chainText()}`;
        } else {
          $('result').textContent = `${N} amostras · bins a cada ${hzx(FS / N)} · tom ${hzx(st.f)}`;
          $('why').textContent = 'Dê o palpite acima para ver o que os bins pegam.';
        }
        $('key-pin').hidden = !st.pinned;
        $('compare').hidden = !st.pinned;
        if (st.pinned) {
          if (st.pinned.N !== N) $('compare').textContent = `Fixado: ${st.pinned.N} amostras, ${hzx(st.pinned.f)}. Volte para ${st.pinned.N} amostras para comparar bin por bin.`;
          else {
            const big = m.reduce((a, v, k) => Math.max(a, Math.abs(v - st.pinned.m[k])), 0), kb = st.bin;
            const fb = st.f * N / FS, lo = Math.max(0, Math.floor(fb + 1e-9)), hi = Math.min(N / 2, Math.ceil(fb - 1e-9));
            const near2 = lo === hi ? `o bin ${lo}, o do próprio tom, marcava ${p1(st.pinned.m[lo])} no fixado e marca ${p1(m[lo])} agora` : `os bins mais próximos, ${lo} e ${hi}, marcavam ${p1(st.pinned.m[lo])} e ${p1(st.pinned.m[hi])} no fixado e marcam ${p1(m[lo])} e ${p1(m[hi])} agora`;
            $('compare').textContent = big < 0.0005 ? `Fixado: ${hzx(st.pinned.f)}, partida ${st.pinned.deg}°. Nada mudou ainda: mexa num controle para comparar.`
              : `Fixado: ${hzx(st.pinned.f)}, partida ${st.pinned.deg}°. Bin ${kb}, o das correntes na tela: ${p1(st.pinned.m[kb])} no fixado e ${p1(m[kb])} agora. Em volta do tom, ${near2}.`;
          }
        }
        $('stage').setAttribute('aria-label', st.revealed ? `Semelhanças de um tom de ${hzx(st.f)} num bloco de ${N} amostras em todos os bins de 0 a 4.000 Hz, e as duas correntes do bin ${st.bin}.` : 'Os bins do bloco, antes do seu palpite.');
      } else {
        const e = engine(st.N, st.win), sv = survey(e, CASES[st.caseIx], st.bar);
        st.sv = sv;
        ['fix-controls', 'stage', 'key2', 'code', 'result', 'why', 'pads-box', 'play-row', 'now'].forEach(k => { $(k).hidden = !st.unlocked; });
        host.querySelectorAll('[data-win]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.win === st.win)); b.disabled = !st.unlocked; });
        Object.assign($('len'), { value: st.N, disabled: !st.unlocked });
        $('len-out').textContent = `${st.N} amostras, ${ms(st.N)}${st.N > MAX_N ? ', mais que um toque' : ''}`;
        Object.assign($('bar'), { value: Math.round(st.bar * 1000) / 10, disabled: !st.unlocked });
        $('bar-out').textContent = `${num(st.bar * 100, 1)}%`;
        $('task-text').textContent = CASES[st.caseIx].text;
        $('play').disabled = !st.unlocked;
        renderPads(sv);
        const loudOk = sv.presses.filter(p => p.who === 'loud' && p.decoded === p.total).length, faintOk = sv.presses.filter(p => p.who === 'faint' && p.decoded === p.total).length;
        if (!st.unlocked) {
          $('result').textContent = `${st.win === 'hann' ? 'Hann' : 'Sem janela'} · ${st.N} amostras · nota de corte ${num(st.bar * 100, 1)}%`;
          $('why').textContent = 'Primeiro dê o palpite acima, e os controles se abrem.';
        } else {
          $('result').textContent = `${st.win === 'hann' ? 'Hann' : 'Sem janela'} · ${st.N} amostras · nota de corte ${num(st.bar * 100, 1)}% · reconhecidas: fortes ${loudOk} de 16, rurais ${faintOk} de 16`;
          const fb = fixFeedback(sv);
          const wasSolved = st.solved;
          st.solved = !fb;
          $('why').textContent = fb || `Consertado. Os 32 toques são reconhecidos em toda partida. O pior vazamento forte é de ${p1(sv.leak.v)}, a tecla rural mais fraca marca ${p1(sv.faint.v)}, e a sua nota de corte em ${num(st.bar * 100, 1)}% fica entre os dois, num bloco de ${ms(st.N)} que começa junto com o toque. ${CASES[st.caseIx].end}`;
          if (st.solved && !wasSolved) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
          const p = sv.presses.find(q => q.who === st.sel.who && q.r === st.sel.r && q.c === st.sel.c);
          $('compare').hidden = false;
          $('compare').textContent = `Escolhida: ${keyName(p.r, p.c)} ${p.who === 'loud' ? 'forte' : 'rural'}, ${pressStatus(p)[1]}. O gráfico mostra a pior partida dela.`;
        }
        $('another').hidden = !st.solved;
        $('stage').setAttribute('aria-label', st.unlocked ? `Os oito bins do teclado no toque escolhido, com a nota de corte em ${num(st.bar * 100, 1)}%, e uma escala com o pior vazamento forte em ${p1(sv.leak.v)} e a tecla rural mais fraca em ${p1(sv.faint.v)}.` : 'Os oito bins do teclado, antes do seu palpite.');
      }
      stage.redraw();
      if (audio.playing) audio.refresh();
      $('now').textContent = nowText();
    }

    function buildAsks() {
      if (explore) {
        K.ask($('ask'), {
          question: 'O laboratório começa com 16 amostras e 1.250 Hz, bem no meio entre os bins de 1.000 e 1.500 Hz. Se você dobrar o bloco para 32 amostras e puser o tom no meio entre dois bins de novo, em 1.125 Hz, quanto vão marcar os dois bins mais próximos?',
          options: [['up', 'Mais perto de 100%'], ['same', 'Quase o mesmo'], ['down', 'Mais perto de 0%']], right: 'same',
          hints: { up: 'Conte em bins, e não em hertz. Com 32 amostras, a quantos bins 1.125 Hz está dos bins de cada lado? E com 16 amostras?',
            down: 'Conte em bins, e não em hertz. Com 32 amostras, a quantos bins 1.125 Hz está dos bins de cada lado? E com 16 amostras?' },
          explain: 'Quase o mesmo: agora 61% e 66%, contra 60% e 68% com 16 amostras. O meio do caminho é meio bin em qualquer comprimento, e a seta que sobra dá meia volta de novo. O laboratório está em 32 amostras. Para ver o mesmo meio bin com 16 amostras, aperte 16 e leve o tom para 1.250 Hz. Agora o controle do tom, o comprimento do bloco e as correntes são seus.',
          reveal: 'Pular: mostra aí', solved: st.revealed ? 'right' : null,
          onSolved: () => { if (!st.revealed) { st.N = 32; st.f = 1125; st.bin = 4; } st.revealed = true; render(); askDial(); }, focusAfter: () => $('tone'),
        });
        if (st.revealed) askDial();
        return;
      }
      $('ask2').replaceChildren();
      if (st.caseIx !== 0) { st.unlocked = true; return; }
      const q = document.createElement('div');
      $('ask2').append(q);
      K.ask(q, {
        question: 'Antes, um palpite. Com Hann, blocos de 208, 216 e 232 amostras reconhecem todas as teclas dos clientes de volume alto e rural. Neles, o tom vizinho mais próximo cai a 1,85, 1,79 e 1,79 bin do bin que você lê. As teclas da central de atendimento têm o dobro da força das do cliente de volume alto. Quais dos três blocos continuam funcionando?',
        options: [['all', 'Os três'], ['one', 'Só o de 208'], ['none', 'Nenhum']], right: 'one',
        hints: { all: 'Uma coisa mudou na linha. O que ela faz com cada vazamento?',
          none: 'A curva cai depressa nesse trecho: compare o espaço que cada comprimento deixa.' },
        explain: 'Só o de 208. Com a central, todo vazamento fica com o dobro do tamanho. A 1,79 bin ele passa da tecla rural, e a 1,85 fica logo abaixo dela. Agora experimente os controles.',
        onSolved: () => { st.unlocked = true; render(); }, focusAfter: () => host.querySelector('[data-win="hann"]'),
      });
    }
    function askDial() {
      K.ask($('ask2'), {
        question: 'Agora, o botão de partida. Ponha o tom exatamente em cima de um bin (o laboratório leva o tom para 1.000 Hz) e gire o botão. O que acontece com as semelhanças?',
        options: [['nothing', 'Nada se mexe'], ['others', 'Os outros bins balançam um pouco'], ['own', 'O bin dele balança e o resto fica em 0%']], right: 'nothing',
        hints: { others: 'Em cima de um bin, as duas setas dão voltas inteiras contra todos os outros bins. Uma corrente fechada se abre só porque começa em outro lugar?',
          own: 'No próprio bin, a corrente da seta é reta, 100%, e a corrente da seta espelhada fecha. Girar a partida muda o comprimento de uma corrente reta?' },
        explain: 'Nada se mexe: todas as correntes fecham, menos a reta, e uma partida nova só gira o desenho inteiro. Agora tire o tom de cima do bin e gire o botão de novo: todos os bins balançam.',
        reveal: 'Pular: mostra aí', solved: st.dial ? 'right' : null,
        onSolved: () => { st.dial = true; st.f = 1000; st.phi = 0; render(); }, focusAfter: () => $('start'),
      });
    }

    if (!explore) {
      ['explore-controls', 'key1', 'pin', 'pin-note', 'steady', 'jump'].forEach(k => { $(k).hidden = true; });
      ['fix-controls', 'task', 'key2', 'pads-box'].forEach(k => { $(k).hidden = false; });
      $('title').textContent = 'Laboratório, parte 2: conserte o detector';
      $('play').textContent = 'Tocar esta tecla';
      buildPads();
    }
    buildAsks();

    if (explore) {
      host.querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', () => {
        const N = Number(b.dataset.n), s = stepOf(N);
        st.N = N; st.f = Math.min(4000, Math.round(st.f / s) * s); st.bin = Math.min(st.bin, N / 2);
        if (N === 256 && st.bin < 8) st.bin = Math.round(st.f * N / FS);
        render();
      }));
      $('t770').addEventListener('click', () => { st.f = 770; st.N = 256; st.bin = 27; render(); });
      $('tone').addEventListener('input', () => { const s = stepOf(st.N); st.f = Math.round(Number($('tone').value) / s) * s; render(); });
      $('start').addEventListener('input', () => { st.phi = Number($('start').value) * Math.PI / 180; render(); });
      $('bin').addEventListener('input', () => { st.bin = Number($('bin').value); render(); });
      $('stage').addEventListener('click', ev => {
        if (!st.revealed) return;
        const r = $('stage').getBoundingClientRect(), w = r.width, x = ev.clientX - r.left, y = ev.clientY - r.top;
        const stacked = w < 560, Aw = stacked ? w - 60 : Math.round(w * 0.58) - 60, Ah = stacked ? 140 : r.height - 70;
        if (x < 44 || x > 44 + Aw || y > 24 + Ah + 20) return;
        st.bin = Math.max(0, Math.min(st.N / 2, Math.round((x - 58) / (Aw - 28) * st.N / 2))); render();
      });
      $('pin').addEventListener('click', () => { st.pinned = { N: st.N, f: st.f, deg: Math.round(st.phi * 180 / Math.PI), m: blockMatches(st.f, st.phi, st.N) }; render(); });
      $('steady').addEventListener('click', () => { st.steady = !st.steady; render(); });
    } else {
      host.querySelectorAll('[data-win]').forEach(b => b.addEventListener('click', () => { st.win = b.dataset.win; render(); }));
      $('len').addEventListener('input', () => { const v = Math.round(Number($('len').value) / 8) * 8; st.N = Math.max(64, Math.min(512, v)); render(); });
      $('bar').addEventListener('input', () => { const v = Math.round(Number($('bar').value) * 10) / 1000; st.bar = Math.max(0, Math.min(0.2, v)); render(); });
      $('another').addEventListener('click', () => {
        audio.stop();
        st.caseIx = (st.caseIx + 1) % CASES.length;
        Object.assign(st, { win: 'none', N: 256, bar: 0.12, solved: false, sel: { who: 'loud', r: 1, c: 0 } });
        buildAsks(); render(); host.querySelector('[data-win="none"]').focus();
      });
    }
    $('play').addEventListener('click', () => (audio.playing ? audio.stop() : audio.play(render8k)));
    $('reset').addEventListener('click', () => {
      audio.stop();
      if (explore) Object.assign(st, { N: 16, f: 1250, phi: 0, bin: 3, pinned: null, steady: false });
      else Object.assign(st, { win: 'none', N: 256, bar: 0.12, solved: false, sel: { who: 'loud', r: 1, c: 0 } });
      render(); $('reset').focus();
    });
    render();
    return { stop: () => audio.stop() };
  }

  const act1 = mountLab(document.getElementById('lab'), 'explore');
  document.getElementById('start-act2').addEventListener('click', () => {
    act1.stop();
    const mount = document.getElementById('act2-mount'), host = document.createElement('div');
    host.className = 'lab'; host.id = 'lab2';
    mount.replaceChildren(host);
    mountLab(host, 'fix');
    host.querySelector('.k-ask button').focus();
  });
})();
