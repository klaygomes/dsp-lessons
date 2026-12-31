(() => {
  const K = window.Kit, FS = 8000;
  const { fmt, hz, MINUS } = K;
  const TAU = 2 * Math.PI;
  const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
  const pct = v => (v > 0 && v < 0.0005 ? 'menos de 0,1%' : `${fmt(v * 100, v < 0.1 ? 1 : 0)}%`);
  const pct1 = v => `${fmt(v * 100, 1)}%`;
  const joinList = items => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`);
  const signed = v => (v < 0 ? `${MINUS}${Math.abs(v)}` : String(v));
  const hz1 = v => v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  const VOICE = K.wav(window.LESSON_CALL);
  const VOICE_PEAK = VOICE.reduce((m, s) => Math.max(m, Math.abs(s)), 1e-6);

  const polymul = (a, b) => { const out = new Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { out[i + j] += x * y; })); return out; };
  const evalAt = (c, w) => c.reduce(([re, im], v, n) => [re + v * Math.cos(w * n), im - v * Math.sin(w * n)], [0, 0]);
  const gainOf = (B, A, f) => {
    const w = TAU * f / FS, [br, bi] = evalAt(B, w), [ar, ai] = evalAt(A, w), den = Math.hypot(ar, ai);
    return den < 1e-12 ? null : Math.hypot(br, bi) / den;
  };
  const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  function roots(c) {
    const n = c.length - 1;
    if (n < 1) return [];
    let r = Array.from({ length: n }, (_, k) => { const a = 0.4 + 2.1 * k; return [0.9 * Math.cos(a), 0.9 * Math.sin(a)]; });
    const P = z => c.reduce((acc, v) => { const m = cmul(acc, z); return [m[0] + v, m[1]]; }, [0, 0]);
    for (let it = 0; it < 600; it++) {
      r = r.map((ri, i) => {
        let d = [1, 0];
        r.forEach((rj, j) => { if (j !== i) d = cmul(d, [ri[0] - rj[0], ri[1] - rj[1]]); });
        const q = cdiv(P(ri), d);
        return [ri[0] - q[0], ri[1] - q[1]];
      });
    }
    return r;
  }
  const quad = (a1, a2) => {
    const disc = a1 * a1 - 4 * a2;
    if (disc >= 0) { const s = Math.sqrt(disc); return [[(-a1 + s) / 2, 0], [(-a1 - s) / 2, 0]]; }
    const s = Math.sqrt(-disc); return [[-a1 / 2, s / 2], [-a1 / 2, -s / 2]];
  };
  const radius = z => Math.hypot(z[0], z[1]);
  const RIM = 1 - 1e-6, onRim = z => radius(z) >= RIM;
  const toneOf = z => Math.abs(Math.atan2(z[1], z[0])) * FS / TAU;
  function run(B, A, x, clip) {
    const y = new Float32Array(x.length);
    for (let n = 0; n < x.length; n++) {
      let v = 0;
      for (let i = 0; i < B.length; i++) if (n - i >= 0) v += B[i] * x[n - i];
      for (let i = 1; i < A.length; i++) if (n - i >= 0) v -= A[i] * y[n - i];
      y[n] = clip ? Math.max(-1, Math.min(1, v)) : v;
    }
    return y;
  }
  const rnd = (v, s) => { const w = Math.max(-128, Math.min(127, Math.round(v / s))); return { w, v: w * s }; };

  const STEPS = [128, 64, 32, 16, 8, 4, 2];
  const notch1 = den => { const b = rnd(0.905, 1 / den), a = rnd(0.81, 1 / den); return { b, a, B: [b.v, 0, b.v], A: [1, 0, a.v] }; };
  const LAPTOP1 = { B: [0.905, 0, 0.905], A: [1, 0, 0.81] };

  const callWith = whines => {
    const n = VOICE.length + FS / 2, x = new Float32Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const f = whines[Math.floor(i / (FS / 2)) % whines.length];
      ph += TAU * f / FS;
      x[i] = 0.45 * (VOICE[i] || 0) / VOICE_PEAK + 0.15 * Math.sin(ph);
    }
    return x;
  };
  const clicks = () => { const x = new Float32Array(FS); [0, 2000, 4000, 6000].forEach(i => { x[i] = 0.5; }); return x; };
  const fadeIn = (y, len) => { for (let i = 0; i < Math.min(len, y.length); i++) y[i] *= i / len; return y; };
  const fit = y => { const p = y.reduce((m, v) => Math.max(m, Math.abs(v)), 0); return p > 1 ? y.map(v => v / p) : y; };

  function notchCoefs(f, r) { const c = Math.cos(TAU * f / FS); return { b: [1, -2 * c, 1], a: [1, -2 * r * c, r * r] }; }
  function multiplied(whines, r) {
    let B = [1], A = [1];
    whines.forEach(f => { const { b, a } = notchCoefs(f, r), kk = (a[0] + a[1] + a[2]) / (b[0] + b[1] + b[2]); B = polymul(B, b.map(v => kk * v)); A = polymul(A, a); });
    return { B, A };
  }
  function chipMulti(whines) {
    const L = multiplied(whines, 0.98), all = [...L.B, ...L.A.slice(1)], m = Math.max(...all.map(Math.abs));
    let den = 128; while (127 / den < m) den /= 2;
    const B = L.B.map(v => rnd(v, 1 / den).v), A = [1, ...L.A.slice(1).map(v => rnd(v, 1 / den).v)];
    return { B, A, den, L };
  }
  function chipSection(f, r) {
    const { b, a } = notchCoefs(f, r);
    const wb = rnd(b[1], 1 / 64), wa1 = rnd(a[1], 1 / 64), wa2 = rnd(a[2], 1 / 64);
    return { b: [1, wb.v, 1], a: [1, wa1.v, wa2.v], whole: [64, wb.w, 64, wa1.w, wa2.w] };
  }
  function cascadeOf(secs) {
    const chips = secs.map(s => (s.f === null || s.bad ? null : chipSection(s.f, s.r)));
    let B = [1], A = [1];
    chips.forEach(c => { if (c) { B = polymul(B, c.b); A = polymul(A, c.a); } });
    const sumB = B.reduce((s, v) => s + v, 0), sumA = A.reduce((s, v) => s + v, 0);
    const k = rnd(sumA / sumB, 1 / 128);
    return { chips, k, B: B.map(v => v * k.v), A };
  }
  const runCascade = (cas, x, clip) => cas.chips.filter(Boolean).reduce((y, c) => run(c.b, c.a, y, clip), x.map(v => v * cas.k.v));

  const CASES = [
    { whines: [1729.7, 1830.1, 1930.6], text: 'A central do litoral deixa o relógio esquentar, então o apito dela passeia entre três alturas próprias. Ache as três no gráfico dos tons da ligação. A equipe de lá fez o mesmo que a sua: multiplicou três filtros notch com polos em 0,98 numa regra só e carregou a regra no chip de 8 bits.' },
    { whines: [2039.5, 2139.8, 2239.9], text: 'A central do vale tem o mesmo problema, com outro relógio. Ache no gráfico as três alturas do apito dela. Ela roda o mesmo tipo de regra expandida, no mesmo chip.' },
    { whines: [2250.6, 2352.3, 2457.7], text: 'O apito da central do porto é mais agudo. Ache as três alturas no gráfico. A regra expandida de lá também zumbe.' },
    { whines: [1667.7, 1770.3, 1870.2], text: 'O apito da central do morro é mais grave, perto da voz em 1.500 Hz. Ache as três alturas no gráfico. Esta pede cuidado.' },
  ];
  const ORDINAL = ['mais grave', 'do meio', 'mais agudo'];

  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const a = -TAU / len, wr = Math.cos(a), wi = Math.sin(a);
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let k = 0; k < len / 2; k++) {
          const ur = re[i + k], ui = im[i + k], vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
          re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi;
          const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
        }
      }
    }
  }
  const SPEC_N = 16384;
  const specCache = new Map();
  function spectrumOf(caseIx) {
    if (specCache.has(caseIx)) return specCache.get(caseIx);
    const x = callWith(CASES[caseIx].whines), win = Array.from({ length: SPEC_N }, (_, i) => 0.5 - 0.5 * Math.cos(TAU * i / (SPEC_N - 1)));
    const mag = new Float32Array(SPEC_N / 2);
    let segs = 0;
    for (let s = 0; s + SPEC_N <= x.length; s += SPEC_N / 4) {
      const re = new Float64Array(SPEC_N), im = new Float64Array(SPEC_N);
      for (let i = 0; i < SPEC_N; i++) re[i] = x[s + i] * win[i];
      fft(re, im);
      for (let k = 0; k < SPEC_N / 2; k++) mag[k] += Math.hypot(re[k], im[k]);
      segs++;
    }
    const lo = Math.floor(1000 * SPEC_N / FS), hi = Math.ceil(3000 * SPEC_N / FS);
    let peak = 1e-9;
    for (let k = lo; k <= hi; k++) peak = Math.max(peak, mag[k]);
    const out = { size: f => { const b = f * SPEC_N / FS, k = Math.floor(b), t = b - k; return ((1 - t) * mag[k] + t * mag[k + 1]) / peak; }, maxIn: (f0, f1) => { let m = 0; for (let k = Math.ceil(f0 * SPEC_N / FS); k <= Math.floor(f1 * SPEC_N / FS); k++) m = Math.max(m, mag[k]); return m / peak; } };
    specCache.set(caseIx, out);
    return out;
  }

  const SPANS = [2000, 400, 100];
  function specDraw(s, view) {
    const { pen, c, w, h } = s;
    const G = { x: 40, y: 14, w: w - 66, h: h - 52 };
    const { f0, f1, minor, major } = view;
    const X = f => G.x + (f - f0) / (f1 - f0) * G.w, Y = v => G.y + G.h - Math.min(v, 1.05) / 1.05 * G.h;
    pen.line([[G.x, G.y + G.h], [G.x + G.w, G.y + G.h]], c.soft, 1);
    pen.line([[G.x, G.y], [G.x, G.y + G.h]], c.soft, 1);
    pen.text('0', G.x - 6, G.y + G.h + 4, { align: 'right', color: c.soft, size: 10 });
    pen.text('tam.', G.x - 6, G.y + 8, { align: 'right', color: c.soft, size: 10 });
    for (let f = Math.ceil(f0 / minor) * minor; f <= f1 + 1e-9; f += minor) {
      const isMajor = Math.abs(f / major - Math.round(f / major)) < 1e-9, x = X(f);
      pen.line([[x, G.y + G.h], [x, G.y + G.h + (isMajor ? 6 : 3)]], c.soft, 1);
      if (isMajor) pen.text(hz(f), x, G.y + G.h + 18, { color: c.soft, size: 10 });
    }
    pen.text('tom (Hz)', G.x + G.w, G.y + G.h + 34, { align: 'right', color: c.soft, size: 10 });
    const pts = [], n = Math.max(2, Math.round(G.w)), sp = view.spec, df = (f1 - f0) / n;
    for (let i = 0; i <= n; i++) { const f = f0 + df * i; pts.push([X(f), Y(df > SPEC_N / FS ? sp.maxIn(f - df / 2, f + df / 2) : sp.size(f))]); }
    pen.line(pts, c.ink, 1.4);
  }

  function stageDraw(s, view) {
    const { pen, c, w, h, ctx } = s;
    const wide = w >= 560;
    const circH = wide ? 250 : (view.zoom ? Math.round(0.7 * (w - 40) + 50) : 230);
    const top = Boolean(view.zoom), panelW = wide ? 290 : w - 40;
    const R = top ? panelW : 96, cx = wide ? 145 : w / 2, cy = top ? 26 + 1.22 * R : 125;
    if (top) {
      ctx.save(); ctx.beginPath(); ctx.rect(cx - panelW / 2, 18, panelW, 0.7 * R); ctx.clip();
      ctx.strokeStyle = c.ink; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI, 2 * Math.PI); ctx.stroke();
      pen.line([[cx, cy - R - 30], [cx, cy]], c.rule, 1);
      [1500, 2500].forEach(f => { const a = TAU * f / FS; pen.line([[cx, cy], [cx + 1.3 * R * Math.cos(a), cy - 1.3 * R * Math.sin(a)]], c.rule, 1); });
    } else {
      pen.line([[cx - R - 10, cy], [cx + R + 10, cy]], c.rule, 1);
      pen.line([[cx, cy - R - 14], [cx, cy + R + 14]], c.rule, 1);
      pen.ring(cx, cy, R, c.ink, 1.3);
      pen.text('0 Hz', cx + R + 5, cy + 15, { align: 'left', color: c.soft, size: 10 });
      pen.text('4.000', cx - R - 5, cy + 15, { align: 'right', color: c.soft, size: 10 });
    }
    pen.text('2.000 Hz', cx + 6, top ? 30 : cy - R - 16, { align: 'left', color: c.soft, size: 10 });
    const P = z => [cx + R * z[0], cy - R * z[1]];
    if (top) { [1500, 2500].forEach(f => { const a = TAU * f / FS; pen.text(hz(f), cx + 0.84 * R * Math.cos(a), cy - 0.84 * R * Math.sin(a) + 4, { color: c.soft, size: 10 }); }); }
    const xm = (x, y, sz, color, width) => { pen.line([[x - sz, y - sz], [x + sz, y + sz]], color, width); pen.line([[x + sz, y - sz], [x - sz, y + sz]], color, width); };
    const shown = z => !top || z[1] >= -1e-9;
    (view.zeros || []).filter(shown).forEach(z => { const [x, y] = P(z); ctx.fillStyle = c.paper; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, TAU); ctx.fill(); pen.ring(x, y, 4.5, c.ink, 1.5); });
    (view.lap || []).filter(shown).forEach(z => { const [x, y] = P(z); ctx.setLineDash([2, 2]); pen.ring(x, y, 7, c.soft, 1.2); ctx.setLineDash([]); xm(x, y, 3, c.soft, 1); });
    (view.pin || []).filter(shown).forEach(z => { const [x, y] = P(z); ctx.setLineDash([3, 3]); pen.ring(x, y, 9, c.input, 1.5); ctx.setLineDash([]); });
    (view.chip || []).filter(shown).forEach(z => {
      const [x, y] = P(z), out = onRim(z);
      if (out) { ctx.strokeStyle = c.accent; ctx.lineWidth = 1.6; ctx.strokeRect(x - 8, y - 8, 16, 16); }
      xm(x, y, 5, out ? c.accent : c.ink, 2.2);
    });
    if (top) { ctx.restore(); pen.text('o alto do círculo unitário, com zoom', cx, 18 + 0.7 * R + 16, { color: c.soft, size: 10 }); }

    const G = wide ? { x: 330, y: 22, w: w - 350, h: circH - 70 } : { x: 44, y: circH + 30, w: w - 60, h: 130 };
    const [f0, f1] = view.band;
    const X = f => G.x + (f - f0) / (f1 - f0) * G.w, Y = v => G.y + G.h - Math.min(v, 1.25) / 1.25 * G.h;
    pen.line([[G.x, G.y + G.h], [G.x + G.w, G.y + G.h]], c.soft, 1);
    pen.line([[G.x, Y(1)], [G.x + G.w, Y(1)]], c.rule, 1);
    pen.text('100%', G.x - 6, Y(1) + 4, { align: 'right', color: c.soft, size: 10 });
    pen.text('0%', G.x - 6, Y(0) + 4, { align: 'right', color: c.soft, size: 10 });
    view.ticks.forEach(f => pen.text(hz(f), X(f), G.y + G.h + 15, { color: c.soft, size: 10 }));
    pen.text('tom (Hz)', G.x + G.w, G.y + G.h + 30, { align: 'right', color: c.soft, size: 10 });
    pen.text('quanto passa', G.x, G.y - 8, { align: 'left', color: c.soft, size: 10 });
    const curve = (fn, color, width, dash) => {
      const pts = [];
      for (let i = 0; i <= 300; i++) { const f = f0 + (f1 - f0) * i / 300, v = fn(f); if (v !== null) pts.push([X(f), Y(v)]); }
      pen.line(pts, color, width, dash);
    };
    if (view.lapGain) curve(view.lapGain, c.soft, 1.5, [5, 4]);
    if (view.pinGain) curve(view.pinGain, c.input, 1.5, [3, 3]);
    if (view.chipGain === 'unstable') pen.text(wide || w >= 420 ? 'no chip: instável, sem ganho fixo' : 'chip: instável, sem ganho fixo', G.x + 4, Y(1.13) + 4, { align: 'left', color: c.accentInk, size: 11, weight: 500 });
    else if (view.chipGain) curve(view.chipGain, c.ink, 2);
    if (view.voice) {
      pen.line([[X(1500), G.y + G.h], [X(1500), G.y + G.h - 6]], c.soft, 1.5);
      pen.text(wide ? 'voz 1.500' : 'voz', X(1500), G.y + G.h + 15, { color: c.soft, size: 10 });
    }
    if (view.strip) {
      const S = wide ? { x: 44, y: circH + 30, w: w - 64, h: 90 } : { x: 44, y: circH + 220, w: w - 60, h: 90 };
      const Ys = v => S.y + S.h / 2 - Math.max(-1.2, Math.min(1.2, v)) / 1.2 * S.h / 2;
      pen.rect(S.x, Ys(1), S.w, Ys(-1) - Ys(1), c.inputSoft, 0.6);
      pen.line([[S.x, Ys(0)], [S.x + S.w, Ys(0)]], c.soft, 1);
      pen.text('+1', S.x - 6, Ys(1) + 4, { align: 'right', color: c.soft, size: 10 });
      pen.text(`${MINUS}1`, S.x - 6, Ys(-1) + 4, { align: 'right', color: c.soft, size: 10 });
      pen.text(view.strip.title, S.x, S.y - 8, { align: 'left', color: c.ink, size: 11 });
      pen.text('400 amostras, 50 ms', S.x + S.w, S.y + S.h + 14, { align: 'right', color: c.soft, size: 10 });
      const y = view.strip.y, pts = Array.from(y, (v, n) => [S.x + n / (y.length - 1) * S.w, Ys(v)]);
      pen.line(pts, view.strip.bad ? c.accent : c.ink, 1.1);
    }
  }
  const stageHeight = (act2, w) => (w >= 560 ? (act2 ? 400 : 260) : (act2 ? Math.round(0.7 * (w - 40) + 50) + 340 : 420));

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('chip-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const act2 = mode === 'fix';
    const st = act2
      ? { caseIx: 0, form: 'multi', unlocked: false, secs: null, solved: false, filter: true, source: 'call', errors: {} }
      : { revealed: false, stepIx: 0, filter: true, source: 'call', pinned: null };
    const defaults = () => [0, 1, 2].map(() => ({ f: null, r: 0.85, text: '' }));
    if (act2) st.secs = defaults();

    const code1 = act2 ? null : K.code($('code'), 'b = {bw}/{den}   # {b}\na = {aw}/{den}   # {a}\ny[n] = b * (x[n] + x[n-2])\n       - a * y[n-2]');
    const stage = K.stage($('stage'), s => stageDraw(s, view()), { height: w => stageHeight(act2, w) });
    const spec = { spanIx: 0, centre: 2000 };
    const specView = () => {
      const span = SPANS[spec.spanIx], c = Math.max(1000 + span / 2, Math.min(3000 - span / 2, spec.centre));
      const [minor, major] = span === 2000 ? [100, 500] : span === 400 ? [25, 100] : [5, 20];
      return { f0: c - span / 2, f1: c + span / 2, minor, major, spec: spectrumOf(st.caseIx) };
    };
    const specStage = act2 ? K.stage($('spec-stage'), s => specDraw(s, specView()), { height: w => (w < 560 ? 180 : 200) }) : null;
    function centreOnPeak() {
      const v = specView(), sp = v.spec;
      if (sp.maxIn(v.f0, v.f1) > 0.3) return;
      const now = (v.f0 + v.f1) / 2;
      let best = null;
      for (let f = 1000.5; f < 2999.5; f += 0.5) {
        const y = sp.size(f);
        if (y > 0.3 && y >= sp.size(f - 0.5) && y > sp.size(f + 0.5) && (best === null || Math.abs(f - now) < Math.abs(best - now))) best = f;
      }
      if (best !== null) spec.centre = Math.round(best / 5) * 5;
    }
    function renderSpec() {
      const v = specView(), span = v.f1 - v.f0, grain = span / 20;
      host.querySelectorAll('[data-span]').forEach((b, i) => b.setAttribute('aria-pressed', String(i === spec.spanIx)));
      $('centre-control').hidden = spec.spanIx === 0;
      $('centre').min = 1000 + span / 2; $('centre').max = 3000 - span / 2; $('centre').value = (v.f0 + v.f1) / 2;
      $('centre-out').textContent = hz((v.f0 + v.f1) / 2);
      $('centre').setAttribute('aria-valuetext', `${hz((v.f0 + v.f1) / 2)} Hz`);
      const peaks = [];
      for (let f = v.f0 + 1; f < v.f1 - 1; f += 0.25) { const y = v.spec.size(f); if (y > 0.3 && y >= v.spec.size(f - 0.25) && y > v.spec.size(f + 0.25)) peaks.push(Math.round(f / grain) * grain); }
      const named = [...new Set(peaks)].map(hz);
      $('spec-stage').setAttribute('aria-label', `O tamanho de cada tom na ligação que chega, de ${hz(v.f0)} a ${hz(v.f1)} Hz. ${named.length ? `Picos altos perto de ${joinList(named)} Hz, lidos de ${hz(grain)} em ${hz(grain)} Hz.` : 'Nenhum pico alto à vista.'}`);
      if (specStage) specStage.redraw();
    }

    function act1State() {
      const den = STEPS[st.stepIx], n = notch1(den);
      const chipPoles = quad(0, n.A[2]), lapPoles = quad(0, 0.81);
      const g = f => (near(n.A[2], 1) && near(f, 2000) ? n.b.v : gainOf(n.B, n.A, f));
      return { den, n, chipPoles, lapPoles, r: Math.sqrt(n.A[2]), g };
    }
    function act2Multi() {
      const cm = chipMulti(CASES[st.caseIx].whines), poles = roots(cm.A), lap = roots(cm.L.A);
      return { cm, poles, lap, rmax: Math.max(...poles.map(radius)) };
    }
    function act2Cascade() {
      const cas = cascadeOf(st.secs);
      const live = cas.chips.filter(Boolean), poles = live.flatMap(c => quad(c.a[1], c.a[2])), zeros = live.flatMap(c => quad(c.b[1], 1));
      const ringing = live.some(c => c.a[2] >= RIM && c.a[1] !== c.b[1]);
      return { cas, poles, zeros, rmax: Math.max(...poles.map(radius)), ringing };
    }
    function clickResponse(fn) { const x = new Float32Array(400); x[0] = 0.1; return fn(x); }

    function view() {
      if (!act2) {
        const a = act1State(), lapG = f => gainOf(LAPTOP1.B, LAPTOP1.A, f);
        if (!st.revealed) return { zeros: quad(0, 1), lap: a.lapPoles, band: [0, 4000], ticks: [0, 1000, 2000, 3000, 4000], lapGain: lapG };
        return { zeros: quad(0, 1), lap: a.lapPoles, chip: a.chipPoles, pin: st.pinned && st.pinned.poles, band: [0, 4000], ticks: [0, 1000, 2000, 3000, 4000], lapGain: lapG, chipGain: a.g, pinGain: st.pinned && st.pinned.g };
      }
      const band = [1000, 3000], ticks = [1000, 2000, 3000];
      if (st.form === 'multi') {
        const m = act2Multi();
        const y = clickResponse(x => run(m.cm.B, m.cm.A, x, true));
        return { zoom: true, voice: true, band, ticks, lap: m.lap, chip: m.poles, zeros: roots(m.cm.B.map(v => v / m.cm.B[0])), lapGain: f => gainOf(m.cm.L.B, m.cm.L.A, f), chipGain: m.rmax >= RIM ? 'unstable' : f => gainOf(m.cm.B, m.cm.A, f),
          strip: { y, bad: m.rmax >= RIM, title: 'no chip, depois de um estalo' } };
      }
      const cz = act2Cascade(), y = clickResponse(x => runCascade(cz.cas, x, true));
      return { zoom: true, voice: true, band, ticks, chip: cz.poles, zeros: cz.zeros, lap: st.secs.filter(s => s.f !== null && !s.bad).map(s => [s.r * Math.cos(TAU * s.f / FS), s.r * Math.sin(TAU * s.f / FS)]).flatMap(z => [z, [z[0], -z[1]]]),
        chipGain: cz.ringing || cz.rmax > 1 + 1e-6 ? 'unstable' : f => gainOf(cz.cas.B, cz.cas.A, f), strip: { y, bad: cz.ringing || y.some(v => Math.abs(v) >= 1), title: 'no chip, depois de um estalo' } };
    }

    function act1Why(a) {
      const d = a.den, n = a.n;
      const head = `0,905 × ${d} = ${fmt(0.905 * d, 2)}, guardado como ${n.b.w} (${fmt(n.b.v, 4)}); 0,81 × ${d} = ${fmt(0.81 * d, 2)}, guardado como ${n.a.w} (${fmt(n.a.v, 4)}).`;
      const g0 = a.g(0);
      if (d === 128) return `${head} Os polos vão de 0,9 para ${fmt(a.r, 4)}, e 0 Hz continua em ${pct1(g0)}. Quase nada mudou. Agora engrosse o passo.`;
      if (d >= 32) return `${head} O valor continua sendo o 0,8125 do passo 1/128: polos em ${fmt(a.r, 4)}, 0,0014 para fora, e 0 Hz em ${pct1(g0)}. Um par de polos sozinho quase não sente.`;
      if (d === 16) return `${head} O 0,905 é arredondado para baixo, até 0,875, então 0 Hz cai para ${pct1(g0)}, mas o 0,81 continua indo para 0,8125: os polos ficam em ${fmt(a.r, 4)}.`;
      if (d === 8 || d === 4) return `${head} Agora o 0,81 é arredondado para baixo, até 0,75, então os polos vão para dentro, em ${fmt(a.r, 3)}. Dentro quer dizer estável: o notch só fica mais largo, e o tom de 1.900 Hz cai para ${pct(a.g(1900))}. ${d === 4 ? `O 0,905 é arredondado para cima, até 1, então 0 Hz fica em ${pct1(g0)}.` : ''}`;
      return `${head} O 0,81 vai até 1: os polos vão parar exatamente no círculo em 2.000 Hz, em cima dos zeros. Eles nunca passam do círculo, mas com os polos ali não sobra notch nenhum: zero e polo se cancelam, e o filtro deixa passar todo tom em 100%, inclusive o apito. O loop dentro do programa agora tem os polos no círculo, então não é estável: o ruído de arredondamento que entra ali nunca escoa.`;
    }

    function act2Feedback(cz) {
      const whines = CASES[st.caseIx].whines;
      const bad = st.secs.map((s, i) => [s, i]).filter(([s]) => s.bad);
      if (bad.length) return { ok: false, msg: `Primeiro corrija o tom da seção ${bad[0][1] + 1}: digite um número inteiro de hertz, de 200 a 3.800.` };
      const filled = st.secs.map((s, i) => i).filter(i => st.secs[i].f !== null);
      if (!filled.length) return { ok: false, msg: 'Dê um tom a cada seção: as alturas do apito que você leu no gráfico dos tons da ligação. Aproxime até conseguir ler cada uma com um erro de poucos hertz no máximo.' };
      const onCircle = filled.filter(i => cz.cas.chips[i].a[2] >= RIM);
      if (onCircle.length) {
        const i = onCircle[0], r = st.secs[i].r, ch = cz.cas.chips[i], head = `Seção ${i + 1}: no raio ${fmt(r, 3)}, r² = ${fmt(r * r, 4)} é arredondado para 64/64 = 1 com o passo 1/64, então os polos dela ficam exatamente no círculo.`;
        if (ch.a[1] === ch.b[1]) return { ok: false, msg: `${head} O chip arredonda os zeros para o mesmo ponto, então polo e zero se cancelam: a curva de ganho fica reta em 100%, mas este notch sumiu, e nada é removido ali. Num chip de verdade, um grãozinho de ruído de arredondamento no loop ficaria soando ali para sempre. Traga esse raio para dentro.` };
        return { ok: false, msg: `${head} Os zeros dela caem um pouquinho ao lado, então nada se cancela: o gráfico da saída mostra um som que não morre nunca. Traga esse raio para dentro.` };
      }
      const out = filled.find(i => quad(cz.cas.chips[i].a[1], cz.cas.chips[i].a[2]).some(onRim));
      if (out !== undefined) return { ok: false, msg: `Seção ${out + 1}: depois do arredondamento, um dos polos dela está no círculo ou fora dele, então ela não é estável. Traga o raio para dentro, ou dê a ela uma das alturas do apito.` };
      const gW = whines.map(f => gainOf(cz.cas.B, cz.cas.A, f));
      const zeroTone = i => toneOf(quad(cz.cas.chips[i].b[1], 1)[0]);
      const onWhine = i => whines.findIndex(f => Math.abs(zeroTone(i) - f) < 2);
      const missed = whines.map((f, w) => w).filter(w => gW[w] >= 0.02);
      if (missed.length) {
        const w = missed[0], f = whines[w], name = ORDINAL[w];
        const tight = filled.find(i => onWhine(i) === w);
        if (tight !== undefined) {
          const s = st.secs[tight], rc = Math.sqrt(cz.cas.chips[tight].a[2]), off = Math.abs(zeroTone(tight) - f);
          return { ok: false, msg: `A seção ${tight + 1} está no apito ${name}: o chip põe os zeros dela a ${fmt(off, 1)} Hz dele. Mas, no raio ${fmt(s.r, 3)}, o chip guarda os polos em ${fmt(rc, 4)}, tão perto do círculo que o notch fica mais estreito que esse errinho: o apito passa com ${pct(gW[w])}. Traga o raio um pouco para dentro.` };
        }
        const owners = whines.map((_, v) => filled.filter(i => onWhine(i) === v));
        const shared = owners.findIndex(o => o.length > 1);
        if (shared >= 0) return { ok: false, msg: `As seções ${joinList(owners[shared].map(i => i + 1))} estão ${owners[shared].length === 2 ? 'as duas' : 'todas'} no apito ${ORDINAL[shared]}, então o apito ${name} fica sem seção e passa com ${pct(gW[w])}. Dê a cada seção um apito diferente.` };
        const free = filled.filter(i => onWhine(i) < 0);
        const tones = free.map(i => Math.round(zeroTone(i)));
        if (free.length > 1 && tones.every(t => t === tones[0])) return { ok: false, msg: `As seções ${joinList(free.map(i => i + 1))} põem os zeros em ${hz(tones[0])} Hz, onde não tem apito nenhum. Leia as três alturas no gráfico dos tons da ligação e dê uma para cada seção.` };
        if (!free.length) {
          const empty = st.secs.map((s, i) => i).filter(i => st.secs[i].f === null);
          return { ok: false, msg: `O apito ${name} passa com ${pct(gW[w])}: ainda não tem seção em cima dele. A seção ${empty[0] + 1} está sem tom; ache no gráfico o apito ${name} e dê a altura dele a essa seção.` };
        }
        const j = free.reduce((b, i) => (Math.abs(zeroTone(i) - f) < Math.abs(zeroTone(b) - f) ? i : b), free[0]), off = zeroTone(j) - f, dir = off < 0 ? 'abaixo' : 'acima';
        const by = Math.abs(off) < 15 ? `poucos hertz ${dir}` : Math.abs(off) < 60 ? `dezenas de hertz ${dir}` : `muito ${dir}`;
        const typed = st.secs[j].f, landed = Math.round(zeroTone(j));
        const where = typed === landed ? `os zeros dela estão em ${hz(landed)} Hz, onde você os colocou` : `o chip arredondou os seus ${hz(typed)} Hz, então os zeros dela estão em ${hz(landed)} Hz`;
        return { ok: false, msg: `O apito ${name} passa com ${pct(gW[w])}: não tem seção em cima dele. A livre mais próxima é a seção ${j + 1}: ${where}. Isso fica ${by} deste apito. Aproxime o pico dele no gráfico e leia a altura de novo.` };
      }
      const v = gainOf(cz.cas.B, cz.cas.A, 1500);
      if (v < 0.95) {
        const lo = filled.reduce((b, i) => (st.secs[i].r < st.secs[b].r ? i : b), filled[0]);
        return { ok: false, msg: `Todos os apitos estão abaixo de 2%, mas a voz em 1.500 Hz mantém só ${fmt(Math.floor(v * 1000) / 10, 1)}%, e precisa de mais de 95%. Polos muito para dentro do círculo fazem notches largos, que mordem a voz; a seção ${lo + 1} está em ${fmt(st.secs[lo].r, 3)}. Leve os polos para mais perto do círculo.` };
      }
      const rs = filled.map(i => fmt(Math.sqrt(cz.cas.chips[i].a[2]), 4));
      const over = v > 1.005 ? ', um pouco acima de 100%: o fator de volume deixa 0 Hz em 100%, e polos tão perto do círculo levantam alguns por cento os tons vizinhos dos notches' : '';
      return { ok: true, msg: `Consertado! Todos os polos do chip estão dentro do círculo (raios ${joinList([...new Set(rs)])}), o apito ficou em ${joinList(gW.map(pct))} em ${joinList(whines.map(hz))} Hz, e a voz em 1.500 Hz mantém ${pct(v)}${over}. Toque o áudio: o zumbido sumiu, e o apito também.` };
    }

    function nowText() {
      if (!audio.playing) return 'Parado.';
      const what = st.source === 'clicks' ? 'um estalo a cada quarto de segundo' : 'uma ligação com apito';
      if (!st.filter) return `Tocando ${what} com o filtro desligado.`;
      if (!act2) return `Tocando ${what}, pelo notch no chip com passo 1/${STEPS[st.stepIx]}.`;
      return `Tocando ${what}, ${st.form === 'multi' ? 'pela regra expandida' : 'pela cascata'} no chip${st.form === 'multi' ? ', com o volume subindo aos poucos' : ''}.`;
    }

    function render8k() {
      const x = st.source === 'clicks' ? clicks() : callWith(act2 ? CASES[st.caseIx].whines : [2000]);
      if (!st.filter) return fit(x);
      if (!act2) { const n = act1State().n; return fit(run(n.B, n.A, x, true)); }
      if (st.form === 'multi') { const m = chipMulti(CASES[st.caseIx].whines); return fadeIn(fit(run(m.B, m.A, x, true)), FS * 1.5); }
      return fadeIn(fit(runCascade(cascadeOf(st.secs), x, true)), FS * 0.1);
    }
    const audio = K.player({ rate: FS, gain: 0.3, onChange: on => { $('play').textContent = on ? 'Parar' : 'Tocar'; $('now').textContent = nowText(); } });

    function pinnedShare() {
      const x = callWith(CASES[st.caseIx].whines);
      const y = st.form === 'multi' ? (() => { const m = chipMulti(CASES[st.caseIx].whines); return run(m.B, m.A, x, true); })() : runCascade(cascadeOf(st.secs), x, true);
      let n = 0; y.forEach(v => { if (Math.abs(v) >= 1) n++; });
      return n / y.length;
    }

    function render() {
      $('filter').setAttribute('aria-pressed', String(st.filter));
      $('filter').textContent = st.filter ? 'Filtro ligado' : 'Filtro desligado';
      $('source').textContent = st.source === 'call' ? 'Som: ligação com apito' : 'Som: estalos';
      if (!act2) {
        const a = act1State();
        $('step').disabled = !st.revealed; $('pin').disabled = !st.revealed;
        $('step').value = st.stepIx; $('step-out').textContent = `1/${STEPS[st.stepIx]}`; $('step').setAttribute('aria-valuetext', `1/${STEPS[st.stepIx]}`);
        if (st.revealed) {
          $('result').textContent = `passo 1/${a.den} · guardados ${a.n.b.w} e ${a.n.a.w} · polos em ${fmt(a.r, 4)} · 0 Hz ${pct1(a.g(0))} · 1.500 Hz ${pct1(a.g(1500))} · 1.900 Hz ${pct1(a.g(1900))} · 2.000 Hz ${pct1(a.g(2000))}`;
          $('why').textContent = act1Why(a);
        } else {
          $('result').textContent = 'O notch da lição 6 no notebook: polos em 0,9, zeros no círculo em 2.000 Hz.';
          $('why').textContent = 'Responda à pergunta acima, e o passo fica por sua conta.';
        }
        $('code').hidden = !st.revealed;
        if (st.revealed) code1({ den: a.den, bw: a.n.b.w, aw: a.n.a.w, b: String(+a.n.b.v.toFixed(5)), a: String(+a.n.a.v.toFixed(5)) });
        $('compare').hidden = !st.pinned; $('key-pin').hidden = !st.pinned;
        if (st.pinned) {
          const p = st.pinned, rim = r => r >= 1 - 1e-9;
          const percent = f => `de ${pct1(p.g(f))} para ${pct1(a.g(f))}`;
          const moved = a.r > p.r + 1e-9 ? 'Os polos foram para fora.' : a.r < p.r - 1e-9 ? 'Os polos foram para dentro.' : 'O raio dos polos é o mesmo.';
          const volume = near(a.g(0), 1, 5e-4) && near(p.g(0), 1, 5e-4) ? '' : ` O volume também mudou: 0 Hz foi ${percent(0)}.`;
          const change = rim(a.r) && !rim(p.r) ? 'Os polos foram para o círculo, em cima dos zeros: o notch sumiu, e todo tom passa em 100%, inclusive o apito em 2.000 Hz.'
            : rim(p.r) && !rim(a.r) ? 'Os polos voltaram para dentro do círculo, saindo de cima dos zeros: o notch voltou, e o apito em 2.000 Hz é removido de novo.'
            : `${moved} A voz em 1.500 Hz foi ${percent(1500)}.${volume}`;
          $('compare').textContent = p.den === a.den ? `Marcado: passo 1/${p.den}. Mude o passo para comparar.` : `Marcado, passo 1/${p.den}: polos ${fmt(p.r, 4)}, 1.900 Hz ${pct1(p.g(1900))}. Agora, passo 1/${a.den}: polos ${fmt(a.r, 4)}, 1.900 Hz ${pct1(a.g(1900))}. ${change}`;
        }
        $('stage').setAttribute('aria-label', st.revealed ? `Círculo unitário e ganho. No chip com passo 1/${a.den}, os polos ficam no raio ${fmt(a.r, 4)}; no notebook, 0,9.` : 'Círculo unitário com o notch da lição 6 no notebook, e o ganho dele de 0 a 4.000 Hz.');
      } else {
        const c = CASES[st.caseIx];
        $('task-text').textContent = c.text;
        host.querySelectorAll('[data-form]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.form === st.form)); b.disabled = b.dataset.form === 'cascade' && !st.unlocked; });
        $('sections').hidden = st.form !== 'cascade' || !st.unlocked;
        if (st.form === 'multi') {
          const m = act2Multi(), outs = m.poles.filter(z => onRim(z) && z[1] >= 0), radii = [...new Set(outs.map(z => fmt(radius(z), 4)))];
          const pairs = outs.length === 1 ? 'um par de polos vai parar' : `${outs.length === 2 ? 'dois' : outs.length === 3 ? 'três' : outs.length} pares de polos vão parar`;
          $('result').textContent = `regra expandida · o maior coeficiente, ${fmt(Math.max(...m.cm.L.A.map(Math.abs)), 4)}, força o passo 1/${m.cm.den} · maior polo no chip ${fmt(m.rmax, 4)}`;
          $('why').textContent = outs.length ? `No chip, ${pairs} no círculo ou fora dele, ${radii.length > 1 ? 'nos raios' : 'no raio'} ${joinList(radii)}: um estalo cresce até ficar preso nos limites, como mostra o gráfico da saída. Toque a ligação para ouvir o zumbido (o volume sobe aos poucos, para poupar os seus ouvidos). Depois monte a regra como cascata.` : 'Todos os polos do chip estão dentro do círculo.';
          K.meter($('meter'), pinnedShare(), { max: 1 });
        } else {
          const cz = act2Cascade(), fb = act2Feedback(cz);
          const wasSolved = st.solved;
          st.solved = fb.ok;
          $('result').textContent = `cascata · passo 1/64 por seção · fator de volume ${cz.cas.k.w}/128 = ${fmt(cz.cas.k.v, 4)} · ${cz.poles.length ? `maior polo no chip ${fmt(cz.rmax, 4)}` : 'nenhuma seção tem tom ainda'}`;
          $('why').textContent = fb.msg;
          K.meter($('meter'), pinnedShare(), { max: 1 });
          host.querySelectorAll('.sec').forEach((el, i) => {
            const ch = cz.cas.chips[i];
            el.querySelector('[data-code]').hidden = !ch;
            if (ch) el.code({ b1: signed(ch.whole[1]), a1: signed(ch.whole[3]), a2: ch.whole[4] });
            if (!ch) el.querySelector('.chipnote').textContent = st.secs[i].bad ? '' : 'Sem tom ainda: esta seção deixa a ligação passar intacta.';
            else {
              const z = toneOf(quad(ch.b[1], 1)[0]), p = quad(ch.a[1], ch.a[2])[0];
              el.querySelector('.chipnote').textContent = `no chip: zeros ${hz1(z)} Hz · polos ${fmt(radius(p), 4)} em ${hz1(toneOf(p))} Hz`;
            }
            el.querySelector('output').textContent = fmt(st.secs[i].r, 3);
            el.querySelector('input[type="range"]').setAttribute('aria-valuetext', fmt(st.secs[i].r, 3));
          });
          if (st.solved && !wasSolved) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
        }
        host.querySelector('[data-k="key-ldash"]').hidden = st.form !== 'multi';
        $('another').hidden = !st.solved;
        $('stage').setAttribute('aria-label', `O alto do círculo unitário, o ganho de 1.000 a 3.000 Hz e a saída do chip depois de um estalo, ${st.form === 'multi' ? 'com a regra expandida' : 'com a cascata'}.`);
        renderSpec();
      }
      stage.redraw();
      if (audio.playing) audio.refresh();
      $('now').textContent = nowText();
    }

    function buildSections() {
      const box = $('sections');
      box.replaceChildren();
      st.secs.forEach((s, i) => {
        const el = document.createElement('div'); el.className = 'sec';
        const tid = `${uid}tone-${i}`, rid = `${uid}r-${i}`, eid = `${uid}err-${i}`;
        el.innerHTML = `<h4>Seção ${i + 1}</h4>
          <label for="${tid}">Tom dos zeros e polos dela</label>
          <div class="field"><input type="text" inputmode="numeric" id="${tid}" aria-describedby="${eid}" autocomplete="off"><span>Hz</span><span class="err" id="${eid}" aria-live="polite"></span></div>
          <label for="${rid}">Raio do polo: <output></output></label>
          <input type="range" id="${rid}" min="0.8" max="1" step="0.005">
          <pre data-code hidden></pre>
          <p class="chipnote"></p>`;
        el.code = K.code(el.querySelector('[data-code]'), 'x1 = {b1}/64\ny1 = {a1}/64\ny2 = {a2}/64\ny[n] = x[n] + x1*x[n-1] + x[n-2]\n       - y1*y[n-1] - y2*y[n-2]');
        const t = el.querySelector('input[type="text"]'), r = el.querySelector('input[type="range"]'), err = el.querySelector('.err');
        t.value = s.text; r.value = s.r;
        const apply = () => {
          const raw = t.value.replace(/\s|\.(?=\d{3}$)/g, '');
          if (!raw) { s.bad = false; s.f = null; s.text = ''; err.textContent = ''; render(); return; }
          if (!/^\d+$/.test(raw)) { s.bad = true; err.textContent = 'Digite um número inteiro de hertz, como 2.150.'; render(); return; }
          const v = Number(raw);
          if (v < 200 || v > 3800) { s.bad = true; err.textContent = `${hz(v)} Hz está fora do intervalo de 200 a 3.800 Hz.`; render(); return; }
          s.bad = false; err.textContent = ''; s.f = v; s.text = hz(v); render();
        };
        t.addEventListener('change', () => { apply(); if (!s.bad) t.value = s.text; });
        t.addEventListener('input', () => { const raw = t.value.replace(/\s|\.(?=\d{3}$)/g, ''); if (!raw || (/^\d+$/.test(raw) && Number(raw) >= 200 && Number(raw) <= 3800)) apply(); });
        t.addEventListener('keydown', e => {
          if (e.key === 'Enter') { apply(); if (!s.bad) t.value = s.text; }
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            const step = (e.shiftKey ? 10 : 1) * (e.key === 'ArrowUp' ? 1 : -1);
            s.f = Math.max(200, Math.min(3800, (s.bad || s.f === null ? 2000 : s.f) + step)); s.bad = false; s.text = hz(s.f); t.value = s.text; err.textContent = ''; render();
          }
        });
        r.addEventListener('input', () => { s.r = Math.round(Number(r.value) * 1000) / 1000; render(); });
        box.append(el);
      });
    }

    function buildAsks() {
      if (!act2) {
        K.ask($('ask'), {
          question: 'O notch da lição 6 tem os polos em 0,9. Vá engrossando o passo do chip. Em que passo os polos encostam no círculo (ou passam dele) pela primeira vez?',
          options: [['64', 'Em 1/64'], ['16', 'Em 1/16'], ['4', 'Em 1/4'], ['2', 'Em 1/2'], ['never', 'Em nenhum passo']], right: '2',
          hints: { 64: 'Em 1/64, 0,81 × 64 = 51,84, guardado como 52. Quanto é 52/64, e qual é a raiz quadrada disso?', 16: 'Em 1/16, 0,81 × 16 = 12,96, guardado como 13. Quanto é 13/16, e qual é a raiz quadrada disso?', 4: 'Em 1/4, 0,81 × 4 = 3,24 é arredondado para baixo, até 3. Um número menor leva os polos para dentro ou para fora?', never: 'O arredondamento pode ir para cima ou para baixo. Em cada passo, qual número inteiro de passos fica mais perto de 0,81, e onde isso coloca os polos?' },
          explain: 'Com passos mais grossos, o 0,81 quase sempre vai para 0,8125 ou 0,75, e os dois deixam os polos dentro. Só com o passo 1/2 o arredondamento leva o 0,81 até 1, e isso coloca os polos exatamente no círculo, em cima dos zeros. Eles nunca passam dali. Agora experimente todos os passos.',
          reveal: 'Pular: mostra aí', solved: st.revealed ? 'right' : null,
          onSolved: () => { st.revealed = true; host.querySelectorAll('[data-k="ask"] button.quiet').forEach(b => { b.disabled = true; }); document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' })); render(); }, focusAfter: () => $('step'),
        });
        return;
      }
      $('ask2').replaceChildren();
      if (st.unlocked) return;
      const q = document.createElement('div');
      $('ask2').append(q);
      K.ask(q, {
        question: 'Antes de montar: o raio do polo de cada seção começa em 0,85, e você vai poder deslizar esse raio de 0,80 até 1. O que o polo no chip vai fazer?',
        options: [['smooth', 'Seguir o controle sem solavancos'], ['jumps', 'Pular entre alguns raios fixos'], ['drag', 'Arrastar os outros polos junto']], right: 'jumps',
        hints: { smooth: 'O chip guarda o r² da seção como um número inteiro de 64 avos. O que acontece com esse número guardado quando o controle anda só um pouquinho?', drag: 'Que números o raio de uma seção muda? Alguma outra seção guarda esses números?' },
        explain: 'O chip guarda o r² como um número inteiro de 64 avos, então o polo no chip mantém o raio até esse número mudar, e aí pula para o próximo. O outro número guardado também acompanha o controle, então, longe de 2.000 Hz, o polo ainda dá pulinhos no ângulo enquanto o raio fica igual. Repare no texto do chip embaixo de cada seção enquanto você desliza.',
        onSolved: () => { st.unlocked = true; render(); }, focusAfter: () => host.querySelector('[data-form="cascade"]'),
      });
    }

    if (act2) {
      ['step-control', 'jump', 'pin', 'code'].forEach(k => { $(k).remove(); });
      ['task', 'form', 'meter', 'spec'].forEach(k => { $(k).hidden = false; });
    } else {
      ['task', 'spec', 'meter', 'form', 'ask2', 'sections', 'another'].forEach(k => { $(k).remove(); });
    }
    buildAsks();

    if (!act2) {
      $('step').addEventListener('input', () => { st.stepIx = Number($('step').value); render(); });
      $('pin').addEventListener('click', () => { const a = act1State(); st.pinned = { den: a.den, r: a.r, g: a.g, poles: a.chipPoles }; render(); });
    } else {
      host.querySelectorAll('[data-span]').forEach((btn, i) => btn.addEventListener('click', () => { spec.spanIx = i; centreOnPeak(); renderSpec(); }));
      $('centre').addEventListener('input', () => { spec.centre = Number($('centre').value); renderSpec(); });
      $('spec-stage').addEventListener('click', e => {
        const v = specView(), r = $('spec-stage').getBoundingClientRect(), gx = 40, gw = r.width - 66;
        const f = v.f0 + (e.clientX - r.left - gx) / gw * (v.f1 - v.f0);
        if (f < v.f0 || f > v.f1) return;
        spec.centre = Math.round(f / 5) * 5;
        if (spec.spanIx < SPANS.length - 1) spec.spanIx++;
        renderSpec();
      });
    }
    $('play').addEventListener('click', () => (audio.playing ? audio.stop() : audio.play(render8k)));
    $('filter').addEventListener('click', () => { st.filter = !st.filter; render(); });
    $('source').addEventListener('click', () => { st.source = st.source === 'call' ? 'clicks' : 'call'; render(); });
    if (act2) {
      host.querySelectorAll('[data-form]').forEach(b => b.addEventListener('click', () => {
        st.form = b.dataset.form;
        if (st.form === 'cascade' && !host.querySelector('.sec')) buildSections();
        render();
      }));
      $('another').addEventListener('click', () => {
        audio.stop();
        st.caseIx = (st.caseIx + 1) % CASES.length;
        Object.assign(st, { form: 'multi', solved: false, secs: defaults() });
        Object.assign(spec, { spanIx: 0, centre: 2000 });
        buildSections(); render(); host.querySelector('[data-form="multi"]').focus();
      });
    }
    $('reset').addEventListener('click', () => {
      audio.stop();
      if (!act2) Object.assign(st, { stepIx: 0, pinned: null, filter: true, source: 'call' });
      else { Object.assign(st, { form: st.unlocked ? 'cascade' : 'multi', solved: false, secs: defaults(), filter: true, source: 'call' }); if (st.unlocked) buildSections(); }
      render(); $('reset').focus();
    });
    render();
    return { stop: () => audio.stop() };
  }

  const act1 = mount(document.getElementById('lab'), 'explore');
  document.getElementById('start-act2').addEventListener('click', () => {
    act1.stop();
    const m = document.getElementById('act2-mount'), host = document.createElement('div');
    host.className = 'lab'; host.id = 'lab2';
    m.replaceChildren(host);
    mount(host, 'fix');
    host.querySelector('[data-k="task-text"]').focus();
  });
})();
