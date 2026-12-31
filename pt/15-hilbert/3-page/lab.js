(() => {
  const K = window.Kit, FS = 8000, MINUS = K.MINUS, hz = K.hz;
  const $ = id => document.getElementById(id);
  const signed = (v, s) => `${v > 0 ? '+' : v < 0 ? MINUS : ''}${s}`;
  const sgnHz = f => signed(f, `${hz(Math.abs(f))} Hz`);
  const turnOf = f => 360 * f / FS;
  const degText = d => signed(d, `${Number((Math.abs(d)).toFixed(1)).toLocaleString('pt-BR')}°`);
  const pctText = v => (!isFinite(v) || v >= 10 ? 'mais de 1.000%' : v >= 0.1 ? `${Math.round(v * 100).toLocaleString('pt-BR')}%` : `${K.local((v * 100).toFixed(2))}%`);

  const hann = (n, D) => 0.5 + 0.5 * Math.cos(Math.PI * n / (D + 1));
  function taps(N, win) {
    const D = (N - 1) / 2, out = [];
    for (let k = 0; k < N; k++) { const n = k - D; if (n % 2) out.push([k, 2 / (Math.PI * n) * (win ? hann(n, D) : 1)]); }
    return out;
  }
  function gain(N, win, f) {
    const D = (N - 1) / 2, w = 2 * Math.PI * f / FS;
    let s = 0;
    for (let n = 1; n <= D; n += 2) s += 4 / (Math.PI * n) * (win ? hann(n, D) : 1) * Math.sin(w * n);
    return s;
  }
  function ghostAt(N, win, d, f) {
    const G = gain(N, win, f), th = 2 * Math.PI * f / FS * ((N - 1) / 2 - d);
    const den = Math.hypot(1 + G * Math.cos(th), G * Math.sin(th));
    return den < 1e-9 ? Infinity : Math.hypot(1 - G * Math.cos(th), G * Math.sin(th)) / den;
  }
  function worst(N, win, d, lo, hi) {
    let best = { v: -1, f: lo };
    for (let f = lo; f <= hi; f += 5) { const v = ghostAt(N, win, d, f); if (v > best.v) best = { v, f }; }
    return best;
  }

  const RAW = K.wav(window.LESSON_CALL);
  const RAW_PEAK = RAW.reduce((m, v) => Math.max(m, Math.abs(v)), 1e-6);
  const HP = Array.from({ length: 511 }, (_, k) => {
    const n = k - 255, low = n ? Math.sin(2 * Math.PI * 300 * n / FS) / (Math.PI * n) : 600 / FS;
    return (n ? 0 : 1) - low * (0.54 + 0.46 * Math.cos(Math.PI * n / 255));
  });
  let cut = null;
  const voice = () => (cut ||= Float32Array.from({ length: RAW.length + FS / 4 }, (_, i) => {
    let s = 0;
    for (let k = 0; k < HP.length; k++) { const j = i + 255 - k; if (j >= 0 && j < RAW.length) s += HP[k] * RAW[j]; }
    return s / RAW_PEAK;
  }));
  function fir(x, list) {
    const y = new Float32Array(x.length);
    for (let n = 0; n < x.length; n++) { let s = 0; for (const [k, h] of list) { const i = n - k; if (i >= 0) s += h * x[i]; } y[n] = s; }
    return y;
  }
  function ssb(x, N, win, d, shift) {
    const xh = fir(x, taps(N, win)), w = 2 * Math.PI * shift / FS;
    return x.map((_, n) => (n - d >= 0 ? x[n - d] : 0) * Math.cos(w * n) - xh[n] * Math.sin(w * n));
  }
  const plainMul = (x, shift) => { const w = 2 * Math.PI * shift / FS; return x.map((v, n) => v * Math.cos(w * n)); };
  const level = x => { const p = x.reduce((m, v) => Math.max(m, Math.abs(v)), 0); return p > 0.9 ? x.map(v => v * 0.9 / p) : x; };

  function arrowTo(ctx, x0, y0, x1, y1, color, { dotted = false, open = false, width = 2.2, alpha = 1, dash = null } = {}) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 2) return;
    const ux = (x1 - x0) / len, uy = (y1 - y0) / len, hl = Math.min(10, len * 0.45), hw = hl * 0.5;
    const bx = x1 - ux * hl, by = y1 - uy * hl;
    ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
    ctx.setLineDash(dash || (dotted ? [0.5, 5] : []));
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(bx, by); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(bx - uy * hw, by + ux * hw); ctx.lineTo(bx + uy * hw, by - ux * hw); ctx.closePath();
    if (open) { ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--paper'); ctx.fill(); ctx.lineWidth = 1.5; ctx.stroke(); } else { ctx.fillStyle = color; ctx.fill(); }
    ctx.restore();
  }
  function hatchRect(ctx, x, y, w, h, c) {
    ctx.save(); ctx.fillStyle = c.accentSoft; ctx.fillRect(x, y, w, h);
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.strokeStyle = c.accent; ctx.lineWidth = 1.5;
    for (let i = -h; i < w + h; i += 6) { ctx.beginPath(); ctx.moveTo(x + i, y + h); ctx.lineTo(x + i + h, y); ctx.stroke(); }
    ctx.restore(); ctx.strokeStyle = c.accent; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, w, h);
  }
  function outlineRect(ctx, x, y, w, h, color, dash = [5, 3]) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.setLineDash(dash); ctx.strokeRect(x, y, w, h); ctx.restore();
  }

  const a1 = { revealed: false, tone: 1000, shift: 300, mode: 'tone', src: 'tone', all: false, raw: false, paused: false, pinned: null, t: 1 };
  const multName = q => {
    if (q.shift === 0) return 'sem deslocamento';
    if (q.mode === 'tone') return `× um tom de ${hz(Math.abs(q.shift))} Hz, deslocamento ${sgnHz(q.shift)}`;
    if (q.mode === 'arrow') return `× uma seta que gira a ${sgnHz(q.shift)}`;
    return `sem as setas espelhadas, deslocamento ${sgnHz(q.shift)}`;
  };
  const drawLen = size => 0.35 + 0.6 * size;
  const VOICE_LO = 300, VOICE_HI = 3400;

  function outputs() {
    const f = a1.tone, s = a1.shift;
    if (a1.mode === 'analytic') return { arrows: [{ F: f + s, size: 1, mirror: false, ghost: false }], bars: [{ f: Math.abs(f + s), size: 1, kind: 'wanted' }] };
    const arrows = a1.mode === 'tone'
      ? [{ F: f + s, size: 0.25, mirror: false, ghost: false }, { F: f - s, size: 0.25, mirror: false, ghost: true }, { F: -f + s, size: 0.25, mirror: true, ghost: true }, { F: -f - s, size: 0.25, mirror: true, ghost: false }]
      : [{ F: f + s, size: 0.5, mirror: false, ghost: false }, { F: -f + s, size: 0.5, mirror: true, ghost: true }];
    if (s === 0) return { arrows: arrows.map(a => ({ ...a, ghost: false })), bars: [{ f, size: 1, kind: 'both' }] };
    return { arrows, bars: [{ f: Math.abs(f + s), size: 0.5, kind: 'wanted' }, { f: Math.abs(f - s), size: 0.5, kind: 'ghost' }] };
  }

  const hold1 = K.hold($('lab')), hold2 = K.hold($('lab2'));
  const reducedNow = () => K.reduced.matches;
  const stage1 = K.stage($('a1-stage'), s => {
    const { ctx, c, w, h } = s, phone = w < 560, o = outputs();
    const still = reducedNow() || a1.paused;
    const t = still ? 1 : a1.t;
    const R = phone ? Math.min(100, w / 2 - 34) : Math.min(116, h / 2 - 34);
    const cx = phone ? w / 2 : R + 36, cy = phone ? R + 34 : h / 2;
    s.pen.line([[cx - R - 14, cy], [cx + R + 14, cy]], c.soft, 1);
    s.pen.ring(cx, cy, R, c.soft, 1);
    const at = (F, len) => { const a = turnOf(F) * t * Math.PI / 180; return [cx + len * R * Math.cos(a), cy - len * R * Math.sin(a)]; };
    const callA = turnOf(a1.tone) * t * Math.PI / 180, callL = drawLen(0.5) * R, faint = a1.revealed ? 0.35 : 0.9;
    const own = !a1.revealed || a1.all;
    if (own) arrowTo(ctx, cx, cy, cx + callL * Math.cos(callA), cy - callL * Math.sin(callA), c.soft, { width: 1.2, alpha: faint });
    if (own) arrowTo(ctx, cx, cy, cx + callL * Math.cos(callA), cy + callL * Math.sin(callA), c.soft, { width: 1.2, dotted: true, open: true, alpha: faint });
    if (own) s.pen.text(a1.revealed ? 'clarinhas: as setas da ligação' : 'as duas setas da própria ligação', cx, cy + R + 26, { color: c.soft, size: 11 });
    if (a1.revealed) {
      const shown = a1.mode === 'tone' && !a1.all ? o.arrows.filter((a, i) => i === 0 || i === 2) : o.arrows;
      shown.forEach((a, i) => {
        const [x, y] = at(a.F, drawLen(a.size));
        if (still) {
          const r0 = R * (0.14 + 0.05 * i), end = turnOf(a.F) * Math.PI / 180;
          if (Math.abs(end) > 0.02) { ctx.save(); ctx.strokeStyle = a.ghost ? c.accent : c.ink; ctx.globalAlpha = 0.5; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, r0, 0, -end, end > 0); ctx.stroke(); ctx.restore(); }
        }
        arrowTo(ctx, cx, cy, x, y, a.ghost ? c.accent : c.ink, { dotted: a.mirror, open: a.mirror, width: a.ghost ? 4 : 2.2, dash: a.ghost ? (a.mirror ? [7, 5, 0.5, 5] : [7, 4]) : null });
      });
    }
    const S = phone ? { x: 34, y: 2 * R + 92, w: w - 52, h: h - 2 * R - 140 } : { x: 2 * R + 96, y: 34, w: w - 2 * R - 116, h: h - 82 };
    const X = f => S.x + f / 4000 * S.w;
    s.pen.line([[S.x, S.y + S.h], [S.x + S.w, S.y + S.h]], c.soft, 1);
    [0, 1000, 2000, 3000, 4000].forEach(f => s.pen.text(hz(f), X(f), S.y + S.h + 16, { color: c.soft, size: 10 }));
    s.pen.text('Hz', S.x + S.w, S.y + S.h + 30, { align: 'right', color: c.soft, size: 10 });
    s.pen.text('o que a linha leva, 0 a 4.000 Hz', S.x, S.y - 14, { align: 'left', color: c.ink, size: 13, font: 'body', weight: 600 });
    if (a1.src === 'voice') { voiceRows(s, S, X, o); return; }
    const Y = v => S.y + S.h - v / 1.75 * S.h, bw = 12;
    outlineRect(ctx, X(a1.tone) - bw / 2, Y(1), bw, Y(0) - Y(1), c.soft);
    if (a1.pinned) a1.pinned.bars.forEach(b => outlineRect(ctx, X(b.f) - bw / 2 - 3, Y(b.size) - 3, bw + 6, Y(0) - Y(b.size) + 3, c.input, [3, 3]));
    const labels = [{ x: X(a1.tone), top: Y(1), s: 'tom da ligação', color: c.soft }];
    if (a1.revealed) o.bars.forEach(b => {
      const x = X(b.f) - bw / 2;
      if (b.kind === 'ghost') hatchRect(ctx, x, Y(b.size), bw, Y(0) - Y(b.size), c);
      else s.pen.rect(x, Y(b.size), bw, Y(0) - Y(b.size), c.ink);
      labels.push({ x: X(b.f), top: Y(b.size), s: b.kind === 'ghost' ? `fantasma ${hz(b.f)}` : b.kind === 'both' ? `${hz(b.f)}, sem deslocar` : `cópia boa ${hz(b.f)}`, color: b.kind === 'ghost' ? c.accentInk : c.ink });
    });
    placeLabels(s, S, labels, Y(1) - 8);
  }, { height: w => (w < 560 ? 470 : 300) });

  function placeLabels(s, S, labels, base) {
    const rows = [];
    labels.forEach(l => {
      const half = l.s.length * 3.3 + 4;
      l.cx = Math.max(S.x + half, Math.min(S.x + S.w - half, l.x));
      let r = 0;
      while ((rows[r] || []).some(o => Math.abs(o.cx - l.cx) < o.half + half)) r++;
      (rows[r] = rows[r] || []).push({ cx: l.cx, half });
      l.y = base - 15 * r;
    });
    labels.forEach(l => {
      if (l.y >= l.top - 12) return;
      let y0 = l.y + 4;
      labels.filter(o => o !== l && o.y > l.y && Math.abs(o.cx - l.x) < o.s.length * 3.3 + 4).sort((p, q) => p.y - q.y).forEach(o => {
        if (o.y - 13 > y0) s.pen.line([[l.x, y0], [l.x, o.y - 13]], l.color, 1, [2, 2]);
        y0 = Math.max(y0, o.y + 5);
      });
      if (l.top - 2 > y0) s.pen.line([[l.x, y0], [l.x, l.top - 2]], l.color, 1, [2, 2]);
    });
    labels.forEach(l => s.pen.text(l.s, l.cx, l.y, { color: l.color, size: 11 }));
  }
  function bandSpans(fn) {
    const spans = [];
    for (let f = VOICE_LO; f <= VOICE_HI; f += 25) {
      const v = Math.min(4000, Math.abs(fn(f))), last = spans[spans.length - 1];
      if (last && Math.abs(last[1] - v) <= 26) last[1] = v; else spans.push([v, v]);
    }
    return spans.map(([a, b]) => [Math.min(a, b), Math.max(a, b)]);
  }
  function voiceRows(s, S, X, o) {
    const { ctx, c } = s, rh = Math.min(22, S.h / 5.5), gap = (S.h - 3 * rh) / 3;
    const rowY = i => S.y + 14 + i * (rh + gap) + gap / 2;
    const f = a1.tone, sh = a1.shift, analytic = a1.mode === 'analytic';
    const rows = [
      { name: `a voz, ${hz(VOICE_LO)} a ${hz(VOICE_HI)} Hz`, spans: [[VOICE_LO, VOICE_HI]], kind: 'call', mark: f },
      { name: sh === 0 ? 'na linha: a voz, sem mudança' : 'cópia boa', spans: bandSpans(v => v + sh), kind: 'wanted', mark: Math.abs(f + sh) },
      { name: sh === 0 ? '' : analytic ? 'fantasma: nenhum, sem setas espelhadas' : 'fantasma', spans: sh === 0 || analytic ? [] : bandSpans(v => v - sh), kind: 'ghost', mark: Math.abs(f - sh) },
    ];
    const p = a1.pinned, pinSpans = p ? [[], bandSpans(v => v + p.shift), p.shift === 0 || p.mode === 'analytic' ? [] : bandSpans(v => v - p.shift)] : [[], [], []];
    rows.forEach((r, i) => {
      const y = rowY(i);
      pinSpans[i].forEach(([a, b]) => outlineRect(ctx, X(a) - 3, y - 3, Math.max(2, X(b) - X(a)) + 6, rh + 6, c.input, [3, 3]));
      if (r.name) s.pen.rect(S.x - 2, y - 15, r.name.length * 6.6 + 4, 13, c.paper);
      if (r.name) s.pen.text(r.name, S.x, y - 4, { align: 'left', color: r.kind === 'ghost' ? c.accentInk : r.kind === 'call' ? c.soft : c.ink, size: 11 });
      if (!a1.revealed && i > 0) return;
      r.spans.forEach(([a, b]) => {
        const x = X(a), w2 = Math.max(2, X(b) - X(a));
        if (r.kind === 'call') outlineRect(ctx, x, y, w2, rh, c.soft);
        else if (r.kind === 'ghost') hatchRect(ctx, x, y, w2, rh, c);
        else s.pen.rect(x, y, w2, rh, c.ink);
      });
      if (r.spans.length) s.pen.line([[X(r.mark), y - 3], [X(r.mark), y + rh + 3]], c.input, 2);
    });
  }
  const loop1 = K.loop($('lab'), dt => { a1.t += dt * 1.2; stage1.redraw(); });

  function a1Why() {
    const f = a1.tone, s = a1.shift, top = turnOf(f + s), mir = turnOf(-f + s), end = Math.abs(s) === 500 ? ' Você chegou ao limite do controle deslizante.' : '';
    const voice = a1.src === 'voice' ? ' Na voz isso acontece com todos os tons ao mesmo tempo, e a roda acompanha um deles (risquinhos verde-azulados).' : '';
    const hzOf = v => `${hz(Math.abs(v))} Hz`;
    const crossed = f + s < 0 ? `A seta direta freou, passou do zero e agora gira no sentido horário, um tom negativo que soa como o positivo: a cópia boa está em ${hzOf(f + s)}.`
      : f + s === 0 ? 'A seta direta fica parada: a cópia boa vira um tom de 0 Hz, um valor constante.' : '';
    if (a1.mode === 'analytic') return `${crossed || `Só sobrou a seta direta da ligação: uma cópia em ${hzOf(f + s)}.`} Sem seta espelhada, não tem fantasma.${voice}`;
    if (s === 0) return `Sem deslocamento: multiplicar pelo número 1 não muda nada.${voice}`;
    if (s > 0 && s < f) return `A seta direta acelera para ${degText(top)} por amostra: é a cópia boa. A seta espelhada freia para ${degText(mir)}, e a sombra dela, o fantasma, soa em ${hzOf(f - s)}.${end}${voice}`;
    if (s === f) return `A seta espelhada fica parada, então o fantasma vira um tom de 0 Hz, um valor constante.${end}${voice}`;
    if (s > f) return `A seta espelhada freou, passou do zero e agora gira no sentido anti-horário, ${degText(mir)} por amostra. A sombra dela continua soando: o fantasma está em ${hzOf(s - f)}.${end}${voice}`;
    if (a1.mode === 'tone') return `Um tom de −${hzOf(s)} tem as mesmas amostras que um de +${hzOf(s)}, então as duas cópias são as mesmas de antes. A que você quer agora é a de baixo, em ${hzOf(f + s)}, e o fantasma está em ${hzOf(f - s)}.${end}${voice}`;
    const wantedPart = crossed || `A seta direta agora gira ${degText(top)} por amostra: é a cópia boa, ${hzOf(f + s)}.`;
    return `Um deslocamento negativo soma um giro no sentido horário a todas as setas. ${wantedPart} A espelhada acelera para ${degText(mir)}, então o fantasma está em ${hzOf(f - s)}. A cópia boa continua sendo a que vem da seta direta.${end}${voice}`;
  }
  function a1Compare() {
    const p = a1.pinned, o = outputs(), name = q => `${hz(q.tone)} Hz ${multName(q)}`;
    const ghostOf = bars => bars.find(b => b.kind === 'ghost');
    const pg = ghostOf(p.bars), ng = ghostOf(o.bars);
    let tail;
    if (p.tone === a1.tone && p.shift === a1.shift && p.mode !== a1.mode && p.mode !== 'analytic' && a1.mode !== 'analytic') tail = 'As duas sombras são as mesmas nos dois casos: na linha, multiplicar por uma seta ou por um tom dá no mesmo.';
    else if (!ng && !pg) tail = a1.mode === 'analytic' ? 'Uma cópia só, a um deslocamento do tom da ligação, e nenhum fantasma.' : 'Agora não há deslocamento, então só existe a própria ligação.';
    else if (!ng && pg) tail = a1.mode === 'analytic' ? 'Agora não tem fantasma nenhum: sem as setas espelhadas, nada fica mais lento.' : 'Agora não há deslocamento, então só existe a própria ligação.';
    else if (ng && !pg) tail = p.mode === 'analytic' ? 'O fantasma voltou, porque as setas espelhadas voltaram.' : 'O fantasma apareceu porque o deslocamento saiu do zero.';
    else if (ng && pg && p.tone === a1.tone && Math.abs(p.shift) <= p.tone && Math.abs(a1.shift) <= a1.tone) tail = `O fantasma foi de ${hz(pg.f)} para ${hz(ng.f)} Hz enquanto a cópia boa ia para o outro lado: os dois ficam sempre um de cada lado do tom da ligação, agora a ${hz(Math.abs(2 * a1.shift))} Hz um do outro.`;
    else if (Math.abs(a1.shift) <= a1.tone) tail = 'A cópia boa e o fantasma ficam um deslocamento acima e abaixo do tom da ligação.';
    else tail = 'O deslocamento é maior que o tom da ligação, então uma cópia bateu em 0 Hz, voltou e não está mais a um deslocamento de distância.';
    if (p.tone === a1.tone && p.shift === a1.shift && p.mode === a1.mode) return `Fixado: ${name(p)}. Mexa num controle para comparar.`;
    return `Fixado: ${name(p)}. Agora: ${name(a1)}. ${tail}`;
  }
  function a1Render() {
    const o = outputs();
    $('a1-tone').value = a1.tone; $('a1-tone-out').textContent = `${hz(a1.tone)} Hz`;
    $('a1-shift').value = a1.shift; $('a1-shift-out').textContent = sgnHz(a1.shift);
    ['a1-tone', 'a1-shift', 'a1-play', 'a1-raw', 'a1-pin'].forEach(id => { $(id).disabled = !a1.revealed; });
    document.querySelectorAll('[data-mode]').forEach(b => { b.disabled = !a1.revealed; b.setAttribute('aria-pressed', String(b.dataset.mode === a1.mode)); });
    document.querySelectorAll('[data-src]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.src === a1.src)));
    const voiced = a1.src === 'voice';
    $('a1-tone').min = voiced ? VOICE_LO : 100;
    $('a1-all').hidden = !a1.revealed || a1.mode !== 'tone'; $('a1-all').textContent = a1.all ? 'Mostrar duas setas' : 'Mostrar as quatro setas';
    $('a1-all').setAttribute('aria-pressed', String(a1.all));
    $('a1-key-faint').hidden = a1.revealed && !a1.all; $('a1-key-tick').hidden = !voiced;
    $('a1-raw').setAttribute('aria-pressed', String(a1.raw)); $('a1-raw').textContent = 'Ouvir sem deslocar';
    $('a1-pause').textContent = a1.paused ? 'Continuar as setas' : 'Pausar as setas';
    $('a1-pause').hidden = reducedNow();
    const res = $('a1-result');
    if (!a1.revealed) {
      res.textContent = `tom da ligação ${hz(a1.tone)} Hz · deslocamento ${sgnHz(a1.shift)}`;
      $('a1-why').textContent = 'Responda à pergunta acima para ligar o multiplicador e liberar os controles.';
    } else {
      const wanted = o.bars.find(b => b.kind !== 'ghost'), ghost = o.bars.find(b => b.kind === 'ghost');
      res.textContent = `${hz(a1.tone)} Hz ${multName(a1)} · ${a1.shift === 0 ? 'saída' : 'cópia boa'} ${hz(wanted.f)} Hz · `;
      const sp = document.createElement('span'); sp.className = ghost ? 'changed' : ''; sp.textContent = ghost ? `fantasma ${hz(ghost.f)} Hz` : 'sem fantasma';
      res.append(sp);
      $('a1-why').textContent = a1Why();
    }
    $('a1-compare').hidden = !a1.pinned; $('a1-key-pin').hidden = !a1.pinned;
    if (a1.pinned) $('a1-compare').textContent = a1Compare();
    $('a1-stage').setAttribute('aria-label', a1.revealed
      ? `Ligação de ${hz(a1.tone)} Hz, ${multName(a1)}. ${o.bars.map(b => `${b.kind === 'ghost' ? 'fantasma' : 'cópia boa'} em ${hz(b.f)} Hz`).join(', ')}.`
      : `O tom de ${hz(a1.tone)} Hz da ligação e as duas setas dele.`);
    if (a1.revealed && !reducedNow() && !a1.paused) loop1.start(); else loop1.stop();
    stage1.redraw();
    if (audio1.playing) audio1.refresh();
    $('a1-now').textContent = now1();
  }
  function render1() {
    let x;
    if (a1.src === 'voice') {
      if (a1.raw) x = voice();
      else if (a1.mode === 'analytic') x = ssb(voice(), 63, true, 31, a1.shift);
      else x = plainMul(voice(), a1.shift);
    } else {
      const wf = 2 * Math.PI * a1.tone / FS, ws = 2 * Math.PI * a1.shift / FS;
      x = Float32Array.from({ length: FS }, (_, n) => (a1.raw ? Math.cos(wf * n) : a1.mode === 'analytic' ? Math.cos((wf + ws) * n) : Math.cos(wf * n) * Math.cos(ws * n)));
    }
    return level(x);
  }
  function now1() {
    if (!audio1.playing) return 'Nada tocando.';
    const what = a1.src === 'voice' ? 'a voz gravada' : `o tom de ${hz(a1.tone)} Hz`;
    if (a1.raw) return `Tocando ${what}, sem deslocar.`;
    if (a1.mode === 'analytic') return `Tocando ${what} com deslocamento de ${sgnHz(a1.shift)} e sem as setas espelhadas: uma cópia, sem fantasma.`;
    return `Tocando ${what}, ${multName(a1)}: ${a1.shift === 0 ? 'sem mudança' : 'repare nas duas cópias, a boa e o fantasma'}.`;
  }
  const audio1 = K.player({ rate: FS, gain: 0.3, onChange: on => { $('a1-play').textContent = on ? 'Parar' : 'Tocar'; $('a1-now').textContent = now1(); } });

  K.ask($('a1-ask'), {
    question: 'Agora desloque o tom de 1.000 Hz em 300 Hz para baixo. Onde o fantasma vai parar?',
    options: [['700', 'Em 700 Hz'], ['1300', 'Em 1.300 Hz'], ['none', 'Em lugar nenhum: deslocar para baixo não cria fantasma'], ['400', 'Em 400 Hz']],
    right: '1300',
    hints: {
      '700': 'Para 700 Hz vai a seta direta: 45° menos 13,5° por amostra. Siga a seta espelhada, a −45° por amostra.',
      none: 'A ligação continua levando as setas espelhadas, para qualquer lado que você desloque. O que um giro de −13,5° por amostra faz com o de −45°?',
      '400': 'Cada cópia anda um deslocamento só, e não dois. Siga a seta espelhada: −45° por amostra e mais 13,5° no sentido horário.',
    },
    explain: 'Pegue a seta que gira a −300 Hz. Ela soma 13,5° no sentido horário por amostra a todas as setas da ligação. A direta freia para +31,5°, a cópia boa em 700 Hz. A espelhada acelera para −58,5°, −1.300 Hz, e a sombra dela soa em 1.300 Hz: agora o fantasma fica em cima. Experimente os controles.',
    onSolved: () => { a1.revealed = true; a1.shift = -300; hold1('go'); a1Render(); stage1.resize(); },
    focusAfter: () => $('a1-shift'),
  });

  $('a1-tone').addEventListener('input', () => { a1.tone = Number($('a1-tone').value); a1Render(); });
  $('a1-shift').addEventListener('input', () => { a1.shift = Number($('a1-shift').value); a1Render(); });
  document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { a1.mode = b.dataset.mode; a1Render(); }));
  document.querySelectorAll('[data-src]').forEach(b => b.addEventListener('click', () => { a1.src = b.dataset.src; if (a1.src === 'voice') a1.tone = Math.max(a1.tone, VOICE_LO); a1Render(); }));
  $('a1-raw').addEventListener('click', () => { a1.raw = !a1.raw; a1Render(); });
  $('a1-all').addEventListener('click', () => { a1.all = !a1.all; a1Render(); });
  $('a1-pause').addEventListener('click', () => { a1.paused = !a1.paused; a1Render(); });
  $('a1-pin').addEventListener('click', () => { a1.pinned = { tone: a1.tone, shift: a1.shift, mode: a1.mode, bars: outputs().bars }; a1Render(); });
  $('a1-play').addEventListener('click', () => (audio1.playing ? audio1.stop() : audio1.play(render1)));
  $('a1-reset').addEventListener('click', () => {
    audio1.stop();
    Object.assign(a1, { tone: 1000, shift: a1.revealed ? -300 : 300, mode: 'tone', src: 'tone', all: false, raw: false, pinned: null, paused: false, t: 1 });
    a1Render(); $('a1-reset').focus();
  });
  K.reduced.addEventListener('change', a1Render);
  a1Render();

  const CASES = [
    { text: 'O disque-denúncia: suba em 300 Hz a voz de quem liga e mantenha o fantasma abaixo de 5% da cópia boa em todos os tons de 300 a 3.400 Hz. Use o transformador de Hilbert mais curto que consiga isso, porque cada coeficiente aumenta o atraso.', shift: 300, lo: 300, hi: 3400, target: 0.05, start: { N: 31, win: true, d: 14, s: 300 } },
    { text: 'A redação quer um disfarce mais limpo para a sua principal fonte: ainda 300 Hz para cima, mas com o fantasma abaixo de 2% de 300 a 3.400 Hz. Ache o transformador de Hilbert mais curto que consiga isso.', shift: 300, lo: 300, hi: 3400, target: 0.02, start: { N: 35, win: true, d: 15, s: 300 } },
    { text: 'Uma rádio comunitária que põe os ouvintes no ar: os aparelhos bons descem até 250 Hz. Desça a voz de quem liga em 200 Hz, com o fantasma abaixo de 3% de 250 a 3.400 Hz.', shift: -200, lo: 250, hi: 3400, target: 0.03, start: { N: 31, win: true, d: 15, s: 0 } },
    { text: 'Uma central antiga, com linhas que não levam nada abaixo de 400 Hz: suba 450 Hz, com o fantasma abaixo de 5% de 400 a 3.400 Hz.', shift: 450, lo: 400, hi: 3400, target: 0.05, start: { N: 19, win: true, d: 9, s: 0 } },
    { text: 'Uma linha de estúdio de rádio que desce até 200 Hz: suba 250 Hz, com o fantasma abaixo de 5% de 200 a 3.400 Hz.', shift: 250, lo: 200, hi: 3400, target: 0.05, start: { N: 39, win: true, d: 12, s: 250 } },
  ];
  const shortestFor = c => { for (let N = 7; N <= 63; N += 4) if (worst(N, true, (N - 1) / 2, c.lo, c.hi).v < c.target) return N; return 63; };
  const a2 = { caseIx: 0, N: 31, win: true, d: 14, s: 300, unlocked: false, matched: false, solved: false, out: 'shifter' };
  const pctT = c => `${Math.round(c.target * 100)}%`;

  const stage2 = K.stage($('a2-stage'), s => {
    const { c, w, h, pen } = s, cs = CASES[a2.caseIx], top = 0.2;
    const P = { x: 46, y: 18, w: w - 64, h: h - 58 };
    const X = f => P.x + f / 4000 * P.w, Y = v => P.y + P.h - Math.min(v, top) / top * P.h;
    pen.rect(X(cs.lo), P.y, X(cs.hi) - X(cs.lo), P.h, c.paper2);
    [0, 0.05, 0.1, 0.2].forEach(v => pen.text(`${Math.round(v * 100)}%`, P.x - 6, Y(v) + 4, { align: 'right', color: c.soft, size: 10 }));
    pen.line([[P.x, Y(0)], [P.x + P.w, Y(0)]], c.soft, 1);
    [0, 1000, 2000, 3000, 4000].forEach(f => pen.text(hz(f), X(f), P.y + P.h + 16, { color: c.soft, size: 10 }));
    pen.text('Hz', P.x + P.w, P.y + P.h + 30, { align: 'right', color: c.soft, size: 10 });
    pen.line([[P.x, Y(cs.target)], [P.x + P.w, Y(cs.target)]], c.soft, 1.5, [6, 4]);
    if (!a2.unlocked) { pen.text('a curva aparece após o palpite', P.x + P.w / 2, P.y + P.h / 2, { color: c.soft, size: 12 }); return; }
    const pts = [], over = [];
    for (let f = 0; f <= 4000; f += 10) { const v = ghostAt(a2.N, a2.win, a2.d, f); pts.push([X(f), Y(isFinite(v) ? v : top)]); if (!(v <= top)) over.push(f); }
    pen.line(pts, c.ink, 2);
    over.filter((f, i) => i % 20 === 10).forEach(f => { const x = X(f); pen.line([[x - 4, P.y + 6], [x, P.y], [x + 4, P.y + 6]], c.ink, 1.5); });
    if (over.length) pen.text('▲ passa de 20%', P.x + P.w, P.y - 4, { align: 'right', color: c.soft, size: 10 });
    const wv = worst(a2.N, a2.win, a2.d, cs.lo, cs.hi);
    pen.dot(X(wv.f), Y(wv.v), 5, c.accent);
    const label = `pior: ${pctText(wv.v)} em ${hz(wv.f)} Hz`, lw = label.length * 6.6;
    const right = X(wv.f) + 10 + lw <= P.x + P.w, lx = Math.max(P.x + lw / 2, Math.min(P.x + P.w - lw / 2, right ? X(wv.f) + 10 + lw / 2 : X(wv.f) - 10 - lw / 2));
    const yt = Y(cs.target), clear = y => Math.abs(y - 4 - yt) > 10 && y - 11 > P.y && y + 4 < P.y + P.h;
    const ly = [Y(wv.v) + 4, Y(wv.v) - 8, Y(wv.v) + 16, Y(wv.v) - 20, Y(wv.v) + 28].find(clear) ?? Y(wv.v) + 4;
    pen.rect(lx - lw / 2 - 3, ly - 11, lw + 6, 15, c.paper);
    pen.text(label, lx, ly, { color: c.accentInk, size: 11 });
  }, { height: w => (w < 560 ? 250 : 230) });

  function a2Eval() {
    const cs = CASES[a2.caseIx], D = (a2.N - 1) / 2, m = a2.d - D, wv = worst(a2.N, a2.win, a2.d, cs.lo, cs.hi);
    const pass = wv.v < cs.target, shortest = shortestFor(cs), shiftOK = a2.s === cs.shift;
    return { cs, D, m, wv, pass, shortest, shiftOK, solved: m === 0 && a2.win && a2.N === shortest && shiftOK && pass };
  }
  function shiftMsg(cs) {
    const dir = v => (v > 0 ? 'para cima' : 'para baixo');
    if (a2.s === 0) return `O deslocamento é de 0 Hz, então a voz passa sem disfarce. Esta linha pede ${hz(Math.abs(cs.shift))} Hz ${dir(cs.shift)}.`;
    if (a2.s === -cs.shift) return `Mais e menos estão trocados: a voz anda ${hz(Math.abs(cs.shift))} Hz ${dir(a2.s)} em vez de ${dir(cs.shift)}.`;
    return `O deslocamento é de ${sgnHz(a2.s)}, mas esta linha pede ${sgnHz(cs.shift)}: a diferença é de ${hz(Math.abs(a2.s - cs.shift))} Hz.`;
  }
  function a2Message(e) {
    const { cs, m, wv } = e, where = `${pctText(wv.v)} em ${hz(wv.f)} Hz`;
    if (e.solved) {
      const ms = K.local((e.D / 8).toFixed(3).replace(/\.?0+$/, ''));
      if (a2.caseIx === 0) return `Consertado. A voz de quem liga sobe 300 Hz, o fantasma no pior caso é de ${where} e fica abaixo de 0,5% em todos os tons de 500 Hz para cima. Os ${a2.N} coeficientes custam ${e.D} amostras de atraso, ${ms} ms, que ninguém percebe. Os repórteres ouvem uma voz só, fina e desconhecida, e o disque-denúncia vai para o ar.`;
      return `Consertado: ${a2.N} coeficientes, caixa de atraso com ${e.D} amostras (${ms} ms) e deslocamento de ${sgnHz(a2.s)}. O pior fantasma é de ${where}, abaixo da meta de ${pctT(cs)}.`;
    }
    const parts = [];
    if (a2.s === 0) return `${shiftMsg(cs)} Sem deslocamento não há cópia boa nem fantasma para medir, então o medidor fica esperando.`;
    if (m !== 0) {
      const big = !isFinite(wv.v) || wv.v >= 10 ? ` O fantasma estoura a escala perto de ${hz(wv.f)} Hz, onde a própria cópia boa se cancela.` : ` O fantasma chega a ${where}.`;
      if (a2.d === 0) parts.push(`A caixa de atraso não segura nada, então o caminho do cosseno chega antes da saída do transformador de Hilbert.${big}`);
      else if (a2.d === a2.N - 1 || a2.d === a2.N) parts.push(`Não é aí: ${a2.d} amostras é quase o comprimento inteiro do transformador de Hilbert. O atraso da saída dele é só a distância até o coeficiente do meio, o de n = 0.${big}`);
      else if (Math.abs(m) === 1) parts.push(`Errou por uma: o caminho do cosseno está uma amostra ${m < 0 ? 'adiantado' : 'atrasado'}. Uma amostra só já desalinha as setas espelhadas.${big}`);
      else if (m < 0) parts.push(`O caminho do cosseno ainda está adiantado: a saída do transformador de Hilbert chega depois da saída da sua caixa de atraso. ${a2.last === 'len' ? 'Um transformador de Hilbert mais comprido atrasa mais. ' : ''}Aumente o atraso.${big}`);
      else parts.push(`Agora o caminho do cosseno está atrasado: a sua caixa de atraso segura o sinal mais do que o transformador de Hilbert atrasa a saída dele. Diminua o atraso.${big}`);
    } else if (!a2.win) {
      parts.push(e.pass
        ? `Os caminhos estão no compasso, e o pior fantasma, ${where}, fica abaixo da meta, mas sem janela isso custa ${a2.N} coeficientes. Com a janela de Hann dá para fazer com menos: ligue a janela e ache o mais curto.`
        : `Os caminhos estão no compasso, mas falta a janela: a lista é truncada de uma vez, e a ondulação dela (o fenômeno de Gibbs da lição 10) deixa um fantasma de ${where}. ${a2.N < e.shortest ? 'Além disso, a lista está curta: ela precisa de mais coeficientes e também da janela.' : 'Ligue a janela.'}`);
    } else if (!e.pass) {
      parts.push(`Os caminhos estão no compasso. O fantasma é de ${where}${wv.f === cs.lo ? ', bem no começo da faixa' : ''}, acima da meta de ${pctT(cs)}: este transformador de Hilbert é curto demais, e a faixa de transição dele ainda invade a voz. Aumente o comprimento e ajuste a caixa de atraso junto.`);
    } else if (a2.N > e.shortest) {
      parts.push(`Abaixo da meta: no pior caso, ${where}. Só que um transformador de Hilbert mais curto também passaria, e cada coeficiente a menos encurta o atraso que se ouve na ligação. Ache o mais curto que ainda passa.`);
    }
    if (!e.shiftOK) parts.push(parts.length ? `Há também outro problema. ${shiftMsg(cs)}` : `O fantasma está abaixo da meta, ${where}. ${shiftMsg(cs)}`);
    return parts.join(' ');
  }
  function a2Render() {
    const e = a2Eval(), { cs, D } = e;
    $('a2-task').textContent = cs.text;
    $('a2-len').value = a2.N; $('a2-len-out').textContent = `${a2.N} coeficientes`;
    $('a2-delay').value = a2.d; $('a2-delay-out').textContent = `${a2.d} amostra${a2.d === 1 ? '' : 's'}`;
    $('a2-shift').value = a2.s; $('a2-shift-out').textContent = sgnHz(a2.s);
    ['a2-len', 'a2-delay', 'a2-shift', 'a2-play'].forEach(id => { $(id).disabled = !a2.unlocked; });
    document.querySelectorAll('[data-win]').forEach(b => { b.disabled = !a2.unlocked; b.setAttribute('aria-pressed', String((b.dataset.win === 'hann') === a2.win)); });
    document.querySelectorAll('[data-out]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.out === a2.out)));
    $('a2-c-delay').textContent = `${a2.d} amostra${a2.d === 1 ? '' : 's'}`;
    $('a2-c-hilbert').textContent = `${a2.N}, ${a2.win ? 'Hann' : 'sem janela'}`;
    $('a2-c-cos').textContent = sgnHz(a2.s); $('a2-c-sin').textContent = sgnHz(a2.s);
    $('a2-c-delay').classList.toggle('bad', a2.unlocked && e.m !== 0);
    $('a2-meter').style.setProperty('--target', `${cs.target / 0.1 * 100}%`); $('a2-target-label').textContent = pctT(cs);
    $('a2-meter-label').textContent = `Medidor de fantasma, ${hz(cs.lo)} a ${hz(cs.hi)} Hz (meta ${pctT(cs)})`;
    if (a2.unlocked) {
      if (a2.s === 0) K.meter($('a2-meter'), 0, { max: 0.1, text: 'sem deslocamento' });
      else K.meter($('a2-meter'), Math.min(e.wv.v, 1), { max: 0.1, text: `${pctText(e.wv.v)}${e.wv.v > 0.1 ? ', estourou' : ''}` });
      $('a2-result').textContent = `${a2.N} coeficientes, ${a2.win ? 'Hann' : 'sem janela'} · caixa de atraso ${a2.d} · deslocamento ${sgnHz(a2.s)} · pior fantasma `;
      const sp = document.createElement('span'); sp.className = e.pass ? '' : 'changed'; sp.textContent = a2.s === 0 ? 'nenhum: sem deslocamento' : pctText(e.wv.v);
      $('a2-result').append(sp);
      $('a2-why').textContent = a2Message(e);
    } else {
      K.meter($('a2-meter'), 0, { known: false });
      $('a2-result').textContent = `${a2.N} coeficientes · caixa de atraso ${a2.d} · deslocamento ${sgnHz(a2.s)}`;
      $('a2-why').textContent = 'Responda à pergunta acima para liberar os controles.';
    }
    if (a2.unlocked) { hold2('knobs'); if (e.m === 0 || a2.caseIx !== 0) a2.matched = true; }
    if (a2.matched) hold2('more');
    a2.solved = a2.unlocked && e.solved;
    $('a2-another').hidden = !a2.solved;
    if (a2.solved && a2.caseIx === 0) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
    $('a2-stage').setAttribute('aria-label', a2.unlocked ? `Fantasma em cada tom com ${a2.N} coeficientes e caixa de atraso ${a2.d}: pior ${pctText(e.wv.v)} em ${hz(e.wv.f)} Hz, meta ${pctT(cs)}.` : 'A faixa a proteger e a meta.');
    stage2.redraw();
    if (audio2.playing) audio2.refresh();
    $('a2-now').textContent = now2();
  }
  function render2() {
    if (a2.out === 'raw') return level(voice());
    if (a2.out === 'plain') return level(plainMul(voice(), a2.s));
    return level(ssb(voice(), a2.N, a2.win, a2.d, a2.s));
  }
  function now2() {
    if (!audio2.playing) return 'Nada tocando.';
    if (a2.out === 'raw') return 'Tocando a ligação, sem deslocar.';
    if (a2.out === 'plain') return `Tocando a multiplicação simples por ${sgnHz(a2.s)}: é o defeito, com a cópia boa e o fantasma juntos.`;
    return `Tocando o seu deslocador: ${a2.N} coeficientes, caixa de atraso ${a2.d}, deslocamento ${sgnHz(a2.s)}.`;
  }
  const audio2 = K.player({ rate: FS, gain: 0.3, onChange: on => { $('a2-play').textContent = on ? 'Parar' : 'Tocar'; $('a2-now').textContent = now2(); } });

  function a2Ask() {
    $('a2-ask').replaceChildren();
    if (a2.caseIx !== 0) { a2.unlocked = true; return; }
    const q = document.createElement('div');
    $('a2-ask').append(q);
    K.ask(q, {
      question: 'Digamos que a caixa de atraso está certa para os 31 coeficientes. Em que tom da voz, de 300 a 3.400 Hz, o fantasma que sobra vai ser mais alto?',
      options: [['middle', 'Perto de 1.000 Hz'], ['bottom', 'Lá embaixo, perto de 300 Hz'], ['top', 'Lá em cima, perto de 3.400 Hz'], ['none', 'Em lugar nenhum, não sobra fantasma']],
      right: 'bottom',
      hints: {
        middle: 'O meio da faixa é a parte mais fácil para o filtro. Pense em onde a gente pediu uma mudança repentina.',
        top: 'Perto de 4.000 Hz o filtro sofre mesmo, mas a voz para em 3.400 Hz. Olhe para a outra ponta.',
        none: 'Os 31 coeficientes são uma lista sem fim truncada. Será que o ganho é exatamente 1 em todo lugar?',
      },
      explain: 'Os controles são seus. Ajuste a caixa de atraso e veja em que lugar da curva cai o ponto do pior tom. A explicação vem logo depois deste laboratório.',
      onSolved: () => { a2.unlocked = true; a2Render(); stage2.resize(); document.dispatchEvent(new CustomEvent('k:solved', { detail: 'a2-predict' })); },
      focusAfter: () => $('a2-delay'),
    });
  }

  $('a2-len').addEventListener('input', () => { a2.N = Number($('a2-len').value); a2.last = 'len'; a2Render(); });
  $('a2-delay').addEventListener('input', () => { a2.d = Number($('a2-delay').value); a2.last = 'delay'; a2Render(); });
  $('a2-shift').addEventListener('input', () => { a2.s = Number($('a2-shift').value); a2Render(); });
  document.querySelectorAll('[data-win]').forEach(b => b.addEventListener('click', () => { a2.win = b.dataset.win === 'hann'; a2Render(); }));
  document.querySelectorAll('[data-out]').forEach(b => b.addEventListener('click', () => { a2.out = b.dataset.out; a2Render(); }));
  $('a2-play').addEventListener('click', () => (audio2.playing ? audio2.stop() : audio2.play(render2)));
  $('a2-another').addEventListener('click', () => {
    audio2.stop();
    a2.caseIx = a2.caseIx % (CASES.length - 1) + 1;
    Object.assign(a2, CASES[a2.caseIx].start, { solved: false, last: null });
    a2Ask(); a2Render(); $('a2-len').focus();
  });
  $('a2-reset').addEventListener('click', () => {
    audio2.stop();
    Object.assign(a2, CASES[a2.caseIx].start, { out: 'shifter', solved: false, last: null });
    a2Render(); $('a2-reset').focus();
  });
  $('start-act2').addEventListener('click', () => {
    audio1.stop();
    $('start-act2').hidden = true; $('lab2').hidden = false;
    a2Render(); stage2.resize();
    ($('lab2').querySelector('.k-ask button') || $('a2-len')).focus();
  });
  a2Ask(); a2Render();
})();
