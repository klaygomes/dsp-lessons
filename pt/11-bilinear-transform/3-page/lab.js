(() => {
  const K = window.Kit, FS = 8000;
  const { hz } = K;
  const pc = v => `${(v * 100).toFixed(1).replace('.', ',')}%`;
  const warp = F => FS / Math.PI * Math.atan(Math.PI * F / FS);
  const unwarp = f => FS / Math.PI * Math.tan(Math.PI * f / FS);
  const exg = (F, c) => 1 / Math.sqrt(1 + (F / c) ** 4);
  const design = fc => {
    const W = 2 * Math.PI * fc, Kc = 2 * FS, A = Kc * Kc + Math.SQRT2 * W * Kc + W * W;
    return { b: [W * W / A, 2 * W * W / A, W * W / A], a: [(2 * W * W - 2 * Kc * Kc) / A, (Kc * Kc - Math.SQRT2 * W * Kc + W * W) / A] };
  };
  const dgain = ({ b, a }, f) => {
    const w = 2 * Math.PI * f / FS, c1 = Math.cos(w), s1 = Math.sin(w), c2 = Math.cos(2 * w), s2 = Math.sin(2 * w);
    return Math.hypot(b[0] + b[1] * c1 + b[2] * c2, b[1] * s1 + b[2] * s2) / Math.hypot(1 + a[0] * c1 + a[1] * c2, a[0] * s1 + a[1] * s2);
  };
  const run = ({ b, a }, x) => {
    const y = new Float32Array(x.length);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let n = 0; n < x.length; n++) {
      const v = b[0] * x[n] + b[1] * x1 + b[2] * x2 - a[0] * y1 - a[1] * y2;
      x2 = x1; x1 = x[n]; y2 = y1; y1 = v; y[n] = v;
    }
    return y;
  };
  const SCRIPT = design(3400), PREWARPED = unwarp(3400);

  const RULER_MAX = 100000, LOG = Math.log(RULER_MAX + 1);
  const posOfF = F => Math.log(F + 1) / LOG, FofPos = p => Math.exp(p * LOG) - 1;
  const STOPS = [[0, 100, 1], [100, 1000, 5], [1000, 10000, 50], [10000, RULER_MAX, 500]]
    .flatMap(([a, b, d], i) => Array.from({ length: (b - a) / d + (i === 3 ? 1 : 0) }, (_, k) => a + k * d));
  const stopOf = F => STOPS.reduce((best, v, i) => (Math.abs(v - F) < Math.abs(STOPS[best] - F) ? i : best), 0);
  const C_MIN = 1000, C_MAX = 20000, CLOG = Math.log(C_MAX / C_MIN);
  const posOfC = C => Math.log(C / C_MIN) / CLOG, CofPos = p => C_MIN * Math.exp(p * CLOG);

  const CASES = [
    { X: 3250, text: 'A central do outro lado da cidade também vai ser desligada, e o manual dela sumiu. A medição foi feita hoje de manhã: a central deixa passar 71% em 3.250 Hz, e essa é a frequência de corte dela. Ajuste a frequência de corte do protótipo para a sua cópia também deixar passar 71% ali.' },
    { X: 3100, text: 'Uma terceira central, na cidade seguinte. O filtro de cada linha, lá, é o mesmo Butterworth, com o ponto de 71% em 3.100 Hz. Copie essa também.' },
    { X: 3500, text: 'Uma central mais nova, com a faixa mais larga: o ponto de 71% dela fica em 3.500 Hz, lá em cima, onde o aperto é mais forte. Copie essa também.' },
    { X: 2900, text: 'Uma linha rural antiga, com a faixa mais estreita: o ponto de 71% dela fica em 2.900 Hz. Copie essa também.' },
  ];

  const VOICE = (() => {
    const v = K.wav(window.LESSON_CALL), peak = v.reduce((m, s) => Math.max(m, Math.abs(s)), 1e-6);
    return v.map(s => 0.9 * s / peak);
  })();
  function fft(re, im, inverse) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = (inverse ? 2 : -2) * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let k = 0; k < len / 2; k++) {
          const ar = re[i + k], ai = im[i + k], br = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, bi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
          re[i + k] = ar + br; im[i + k] = ai + bi; re[i + k + len / 2] = ar - br; im[i + k + len / 2] = ai - bi;
          const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
        }
      }
    }
  }
  let SPEC = null;
  const NFFT = 1 << Math.ceil(Math.log2(VOICE.length + FS / 4));
  function voiceThrough(gainAt) {
    if (!SPEC) {
      const re = new Float64Array(NFFT), im = new Float64Array(NFFT);
      VOICE.forEach((v, i) => { re[i] = v; });
      fft(re, im, false); SPEC = { re, im };
    }
    const re = Float64Array.from(SPEC.re), im = Float64Array.from(SPEC.im);
    for (let k = 0; k <= NFFT / 2; k++) {
      const gk = gainAt(k * FS / NFFT);
      re[k] *= gk; im[k] *= gk;
      if (k && k < NFFT / 2) { re[NFFT - k] *= gk; im[NFFT - k] *= gk; }
    }
    fft(re, im, true);
    const out = new Float32Array(VOICE.length + FS / 4);
    for (let i = 0; i < out.length; i++) out[i] = re[i] / NFFT;
    return out;
  }
  const voicePadded = () => { const x = new Float32Array(VOICE.length + FS / 4); x.set(VOICE); return x; };

  function geom(w) {
    const phone = w < 560;
    const R = phone ? Math.max(70, Math.min(100, w / 2 - 60)) : 112;
    const cx = w / 2, cy = R + 58, rulerY = cy + 72;
    const P = { x0: phone ? 46 : 64, x1: w - (phone ? 40 : 70), y0: rulerY + 74, h: phone ? 160 : 170 };
    P.y1 = P.y0 + P.h;
    P.X = f => P.x0 + f / 4000 * (P.x1 - P.x0);
    P.Y = v => P.y1 - v / 1.05 * P.h;
    return { phone, R, cx, cy, rulerY, rx0: 24, rx1: w - 28, P };
  }

  function mountLab(host, mode) {
    host.replaceChildren(document.getElementById('ruler-lab').content.cloneNode(true));
    const uid = `${host.id}-`;
    const $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore';
    const state = explore
      ? { revealed: false, F: 3400, pinned: null, source: 'tone', through: 'cp' }
      : { caseIx: 0, C: CASES[0].X, unlocked: false, solved: false, everSolved: false, source: 'voice', through: 'cp' };
    const X = () => CASES[state.caseIx].X;
    const target = () => unwarp(X());
    const copyFilter = () => (explore ? SCRIPT : design(state.C));
    const exCut = () => (explore ? 3400 : X());
    const markF = () => (explore ? state.F : state.C);
    const markLive = () => (explore ? state.revealed : state.unlocked);

    const xOnRuler = (G, F) => G.rx0 + posOfF(F) * (G.rx1 - G.rx0);
    const onCircle = (G, f, extra = 0) => { const t = Math.PI * f / 4000; return [G.cx + (G.R + extra) * Math.cos(t), G.cy - (G.R + extra) * Math.sin(t)]; };

    const code = K.code($('code'), explore
      ? 'F = {F}  # na régua, Hz\nf = 8000 / pi * atan(pi * F / 8000)'
      : 'cutoff = {C}  # o protótipo, Hz\nb, a = design(cutoff)');

    const stage = K.stage($('stage'), s => {
      const { pen, c, w } = s, G = geom(w), { P } = G;
      const F = markF(), f = warp(F), flt = copyFilter(), cut = exCut();
      pen.line([[G.cx - G.R - 14, G.cy], [G.cx + G.R + 14, G.cy]], c.soft, 1);
      const arcPts = Array.from({ length: 91 }, (_, i) => onCircle(G, i * 4000 / 90));
      pen.line(arcPts, c.ink, 1.5);
      [1000, 2000, 3000].forEach(t => {
        const [x1, y1] = onCircle(G, t, -5), [x2, y2] = onCircle(G, t, 5), [lx, ly] = onCircle(G, t, -20);
        pen.line([[x1, y1], [x2, y2]], c.soft, 1);
        if (explore || Math.abs(t - X()) > 450) pen.text(hz(t), lx, ly + 4, { color: c.soft, size: 10 });
      });
      pen.text('0 Hz', G.cx + G.R, G.cy + 16, { color: c.soft, size: 10 });
      pen.text('4.000 Hz', G.cx - G.R, G.cy + 16, { color: c.soft, size: 10 });
      pen.text(G.phone ? 'o meio círculo: tons digitais f' : 'o meio círculo: tons digitais f, de 0 a 4.000 Hz', G.rx0, 16, { color: c.ink, size: 12, font: 'body', weight: 600, align: 'left' });

      const x4k = xOnRuler(G, 4000);
      pen.rect(x4k, G.rulerY - 9, G.rx1 - x4k, 9, c.paper2);
      pen.line([[G.rx0, G.rulerY], [G.rx1, G.rulerY]], c.ink, 1.5);
      const ticks = G.phone ? [[0, '0'], [10, '10'], [100, '100'], [1000, '1.000'], [10000, '10.000'], [100000, '100.000']] : [[0, '0'], [10, '10'], [100, '100'], [1000, '1.000'], [10000, '10.000'], [100000, '100.000 Hz']];
      ticks.forEach(([t, lab]) => {
        const x = xOnRuler(G, t);
        pen.line([[x, G.rulerY], [x, G.rulerY + 5]], c.soft, 1);
        pen.text(lab, G.phone && t === 10000 ? x - 10 : x, G.rulerY + 18, { color: c.soft, size: 10, align: t === 0 ? 'left' : t === RULER_MAX ? 'right' : 'center' });
      });
      pen.line([[x4k, G.rulerY - 9], [x4k, G.rulerY + 5]], c.soft, 2);
      pen.text(G.phone ? 'régua analógica F, log: cada risco ×10' : 'a régua analógica: frequência F, escala log, cada risco ×10, 0 na ponta esquerda', G.rx0, G.rulerY + 36, { color: c.ink, size: 11, align: 'left' });

      if (!explore) {
        const [tx, ty] = onCircle(G, X());
        pen.ring(tx, ty, 7, c.ink, 2);
      }
      if (explore && state.pinned !== null) {
        const xp = xOnRuler(G, state.pinned), [px, py] = onCircle(G, warp(state.pinned));
        pen.line([[xp, G.rulerY - 2], [px, py]], c.input, 1, [], 0.5);
        pen.ring(px, py, 7, c.input, 2); pen.ring(xp, G.rulerY - 7, 5, c.input, 2);
      }
      const xm = xOnRuler(G, F), [lx, ly] = onCircle(G, f);
      pen.line([[xm, G.rulerY - 8], [lx, ly]], c.soft, 1, [], markLive() ? 0.9 : 0.4);
      s.ctx.globalAlpha = markLive() ? 1 : 0.5;
      s.ctx.fillStyle = c.input; s.ctx.beginPath(); s.ctx.moveTo(xm, G.rulerY - 2); s.ctx.lineTo(xm + 7, G.rulerY - 15); s.ctx.lineTo(xm - 7, G.rulerY - 15); s.ctx.closePath(); s.ctx.fill();
      s.ctx.globalAlpha = 1;
      pen.dot(lx, ly, 6, c.accent);
      const width = (t, size, weight = 400) => { s.ctx.font = `${weight} ${size}px "Geist Mono", ui-monospace, monospace`; return s.ctx.measureText(t).width; };
      const [tx, ty] = onCircle(G, f, 18), right = f < 2000, landLab = `f = ${hz(f)}`, landW = width(landLab, 12, 500);
      const tight = !right && tx - 2 < 10 + landW;
      if (tight) pen.text(landLab, 4, f > 3800 ? ly + 24 : ly - 12, { color: c.accentInk, size: 12, align: 'left', weight: 500 });
      else pen.text(landLab, right ? Math.min(tx + 2, w - 4 - landW) : tx - 2, ty + (f > 3900 ? -6 : 4), { color: c.accentInk, size: 12, align: right ? 'left' : 'right', weight: 500 });
      const fLab = `F = ${hz(F)}`, fHalf = width(fLab, 11, 500) / 2, fx = Math.max(4 + fHalf, Math.min(w - 4 - fHalf, xm));
      pen.text(fLab, fx, G.rulerY - 20, { color: c.input, size: 11, weight: 500 });

      pen.line([[P.x0, P.y1], [P.x1, P.y1]], c.soft, 1);
      pen.line([[P.x0, P.y0], [P.x0, P.y1]], c.soft, 1);
      [[0, '0%'], [0.5, '50%'], [1, '100%']].forEach(([v, lab]) => pen.text(lab, P.x0 - 6, P.Y(v) + 4, { color: c.soft, size: 10, align: 'right' }));
      (G.phone ? [0, 2000, 4000] : [0, 1000, 2000, 3000, 4000]).forEach(t => pen.text(t === 4000 ? '4.000 Hz' : hz(t), P.X(t), P.y1 + 16, { color: c.soft, size: 10, align: t === 4000 ? 'right' : 'center' }));
      pen.text('ganho', P.x0, P.y0 - 8, { color: c.soft, size: 10, align: 'left' });
      pen.text(G.phone ? 'tom digital f' : 'tom digital f, a partir de 0', P.x1, P.y1 + 32, { color: c.soft, size: 10, align: 'right' });
      pen.line([[P.x0, P.Y(Math.SQRT1_2)], [P.x1, P.Y(Math.SQRT1_2)]], c.soft, 1);
      pen.text('71%', P.x1 + 4, P.Y(Math.SQRT1_2) + 4, { color: c.soft, size: 10, align: 'left' });
      const N = 160, curvePts = fn => Array.from({ length: N + 1 }, (_, i) => { const t = 4000 * i / N; return [P.X(t), P.Y(fn(t))]; });
      pen.line(curvePts(t => exg(t, cut)), c.ink, 2.2);
      pen.line(curvePts(t => dgain(flt, t)), c.ink, 2, [9, 5]);
      [2000, 3000].forEach(t => { pen.dot(P.X(t), P.Y(exg(t, cut)), 4, c.ink); });
      [2000, 3000].forEach(t => { s.ctx.strokeStyle = c.ink; s.ctx.lineWidth = 1.6; s.ctx.strokeRect(P.X(t) - 3.5, P.Y(dgain(flt, t)) - 3.5, 7, 7); });

      if (explore) {
        const gv = exg(F, 3400), yv = P.Y(gv), xc = P.X(f);
        if (F <= 4000) {
          const xe = P.X(F);
          if (xe - xc > 26) {
            pen.line([[xe - 8, yv], [xc + 9, yv]], c.soft, 1.2);
            pen.line([[xc + 15, yv - 4], [xc + 9, yv], [xc + 15, yv + 4]], c.soft, 1.2);
            if (xe - xc > 90) pen.text('mesmo ganho', (xe + xc) / 2, yv + 15, { color: c.soft, size: 10 });
          }
          pen.ring(xe, yv, 6, c.ink, 2);
        } else {
          pen.line([[P.x1 + 2, yv], [xc + 9, yv]], c.soft, 1.2);
          pen.line([[xc + 15, yv - 4], [xc + 9, yv], [xc + 15, yv + 4]], c.soft, 1.2);
          const one = G.phone ? `vem de ${hz(F)} Hz` : `mesmo ganho da central em ${hz(F)} Hz`;
          const two = ['mesmo ganho da central', `em ${hz(F)} Hz`], short = ['mesmo ganho', `de ${hz(F)} Hz`];
          const clear = (lines, align, x, base) => {
            const lw = Math.max(...lines.map(t => width(t, 10))), left = align === 'left' ? x : x - lw, top = base - 13 * (lines.length - 1) - 9;
            if (left < 4 || left + lw > w - 4 || top < P.y0) return false;
            const y71 = P.Y(Math.SQRT1_2);
            if (y71 > top - 3 && y71 < base + 5) return false;
            for (let px = left; px <= Math.min(left + lw, P.x1); px += 2) {
              const t = (px - P.x0) / (P.x1 - P.x0) * 4000;
              if (t < 0) continue;
              if ([exg(t, 3400), dgain(SCRIPT, t)].some(g => { const y = P.Y(g); return y > top - 3 && y < base + 5; })) return false;
            }
            return true;
          };
          const tries = [[[one], 'left', xc + 20, yv - 7], [two, 'left', xc + 20, yv - 7], [short, 'left', xc + 20, yv - 7]];
          for (let b = yv - 10; b > P.y0 + 20; b -= 4) tries.push([two, 'right', w - 4, b], [short, 'right', w - 4, b]);
          const [lines, align, x, base] = tries.find(t => clear(...t)) || [short, 'right', w - 4, yv - 7];
          lines.forEach((t, i) => pen.text(t, x, base - (lines.length - 1 - i) * 13, { color: c.soft, size: 10, align }));
          if (base < yv - 12) pen.line([[P.x1 + 2, base + 5], [P.x1 + 2, yv]], c.soft, 1.2);
        }
        pen.dot(xc, yv, 5.5, c.accent);
      } else {
        const fc = warp(state.C), xe = P.X(X()), xc = P.X(fc), y71 = P.Y(Math.SQRT1_2);
        pen.ring(xe, y71, 7, c.ink, 2);
        pen.dot(xc, y71, 5.5, c.accent);
        pen.text(G.phone ? `anel: central, ${hz(X())} Hz` : `anel: o ponto de 71% da central, ${hz(X())} Hz`, P.x0, P.y1 + 52, { color: c.ink, size: 11, align: 'left' });
        pen.text(G.phone ? `ponto: sua cópia, ${hz(fc)} Hz` : `ponto: o ponto de 71% da sua cópia, ${hz(fc)} Hz`, P.x0, P.y1 + 70, { color: c.accentInk, size: 11, align: 'left' });
      }
    }, { height: w => (w < 560 ? 550 : 530) + (explore ? 0 : 44) });

    const regions = (F, f) => {
      const d = f - F;
      if (F < 0.5) return 'O 0 Hz da régua cai no 0 Hz do meio círculo: os dois começam juntos.';
      if (F < 700) return `As frequências baixas quase não saem do lugar: ${hz(F)} Hz ${Math.round(-d) === 0 ? 'caem neles mesmos, arredondando para o hertz' : `descem só ${hz(-d)} Hz`}. Aqui embaixo a cópia é quase exata.`;
      if (F < 2600) return `O aperto começa a aparecer: ${hz(F)} Hz caem ${hz(-d)} Hz abaixo, em ${hz(f)} Hz.`;
      if (Math.abs(F - 3400) < 0.5) return `A frequência de corte da central, 3.400 Hz, cai em 2.363 Hz. O defeito é esse: a sua cópia deixa passar em 2.363 Hz os 70,7% da central, enquanto a própria central ainda deixa passar ${pc(exg(f, 3400))} ali.`;
      if (F <= 4000) return `Bem no meio do aperto: ${hz(F)} Hz caem ${hz(-d)} Hz abaixo. A frequência de corte da central, 3.400 Hz, também está neste trecho, e foi por isso que ela foi parar tão embaixo.`;
      if (F < 10000) return `Acima de 4.000 Hz: a sua linha nunca carregaria ${hz(F)} Hz, mas o aperto ainda acha um lugar para essa frequência, em ${hz(f)} Hz.`;
      if (F < 20000) return `Muito além da sua linha, e mesmo assim sobra um lugar, em ${hz(f)} Hz. Tudo o que vai de 10.000 Hz para cima divide os últimos 635 Hz.`;
      if (F >= RULER_MAX - 0.5) return 'O fim desta régua, 100.000 Hz, cai em 3.935 Hz. Um milhão cairia em 3.994 Hz, e o infinito, exatamente em 4.000 Hz.';
      return `Lá longe: ${hz(F)} Hz caem em ${hz(f)} Hz, só ${hz(4000 - f)} Hz abaixo de 4.000 Hz. O infinito cairia exatamente em 4.000 Hz.`;
    };
    const gainLine = (F, f) => {
      const gv = exg(F, 3400), gc = dgain(SCRIPT, f);
      return F <= 4000
        ? ` A central deixa passar ${pc(gv)} em ${hz(F)} Hz, e a sua cópia deixa passar ${pc(gc)} em ${hz(f)} Hz: é o mesmo ganho${Math.round(F - f) === 0 ? ', no mesmo tom, arredondando para o hertz.' : ', só que num tom mais abaixo.'}`
        : ` A central deixa passar ${pc(gv)} em ${hz(F)} Hz, uma frequência que a sua linha não carrega, e a sua cópia deixa passar esses mesmos ${pc(gc)} em ${hz(f)} Hz.`;
    };

    function fixFeedback() {
      const x = X(), C = state.C, T = target(), fc = warp(C), gx = dgain(design(C), x), drop = x - warp(x);
      state.solved = Math.abs(gx - Math.SQRT1_2) <= 0.01;
      if (state.solved) return `Consertado. Em ${hz(x)} Hz a sua cópia deixa passar ${pc(gx)}, e o ponto de 71% dela está em cima do da central. A frequência de corte do protótipo é ${hz(C)} Hz, ${(C / x).toFixed(1).replace('.', ',')} vezes a da central. ${state.caseIx === 0 ? 'Os mesmos tons passam pelos dois filtros, e o som da linha volta a ficar claro.' : 'Mais uma central copiada.'}`;
      if (Math.abs(C - x) / x < 0.005) return `Essa é a própria frequência de corte medida, ${hz(x)} Hz, sem prewarping. O aperto arrasta esse ponto para ${hz(fc)} Hz, e em ${hz(x)} Hz a sua cópia deixa passar só ${pc(gx)}.`;
      if (Math.abs(C - warp(x)) / warp(x) < 0.02) return `${hz(C)} Hz é onde os ${hz(x)} Hz caem: é o aperto rodado para a frente, com a arctan. O prewarping roda de trás para a frente, com a tan, a partir do tom que você quer.`;
      if (Math.abs(C - PREWARPED) / PREWARPED < 0.01) return `${hz(C)} Hz é a resposta para os 3.400 Hz do manual. O ponto de 71% desta central fica em ${hz(x)} Hz, então ela pede a mesma conta de trás para a frente, a partir de ${hz(x)} Hz. Com ${hz(C)} Hz, o ponto de 71% da sua cópia cai em ${hz(fc)} Hz, e em ${hz(x)} Hz ela deixa passar ${pc(gx)}.`;
      if (C < x) return `Isso está abaixo da frequência de corte da própria central. O aperto só leva as frequências para baixo, então um protótipo mais baixo cai mais baixo ainda, em ${hz(fc)} Hz. Vá para cima, e não para baixo.`;
      if (Math.abs(C - (x + drop)) / (x + drop) < 0.03) return `Você só somou de volta o que tinha caído: ${hz(x)} Hz caíram ${hz(drop)} Hz abaixo, então você pediu ${hz(C)} Hz. Só que aqui em cima o aperto é mais forte, e os próprios ${hz(C)} Hz caem em ${hz(fc)} Hz, o que ainda é pouco. Continue subindo.`;
      if (C < T) return `Você subiu, mas ainda falta: o ponto de 71% da sua cópia cai em ${hz(fc)} Hz, ${hz(x - fc)} Hz abaixo do da central. Em ${hz(x)} Hz ela deixa passar ${pc(gx)}. Perto do alto da linha o aperto é forte, então o protótipo precisa ir ${T / C > 1.25 ? 'muito mais alto' : 'mais alto ainda'}.`;
      return `Passou do ponto: os 71% da sua cópia caem em ${hz(fc)} Hz, ${hz(fc - x)} Hz acima dos da central, e por isso em ${hz(x)} Hz ela deixa passar ${pc(gx)}, e não 70,7%. Volte um pouco para baixo.`;
    }

    function nowText() {
      if (!audio.playing) return explore && !state.revealed ? 'Nada tocando.' : 'Nada tocando.';
      const through = { ex: explore ? 'pela central' : `pela central (${hz(X())} Hz)`, cp: 'pela sua cópia', off: 'sem filtro' }[state.through];
      if (state.source === 'tone') {
        const f = Math.round(warp(markF())), g = state.through === 'off' ? 1 : state.through === 'ex' ? exg(f, exCut()) : dgain(copyFilter(), f);
        if (f < 1) return 'A marca cai em 0 Hz, e um tom de 0 Hz é silêncio.';
        return `Tocando um tom de ${hz(f)} Hz, onde a marca cai, ${through}: passam ${pc(g)}.`;
      }
      return `Tocando a voz gravada ${through}.${state.through === 'cp' && explore ? ' Repare como a parte aguda da voz fica abafada.' : ''}`;
    }
    const cache = new Map();
    function render8k() {
      const flt = copyFilter(), F = markF();
      if (state.source === 'tone') {
        const f = Math.round(warp(F)), base = Float32Array.from({ length: 2 * FS }, (_, n) => 0.5 * Math.sin(2 * Math.PI * f * n / FS));
        const y = state.through === 'off' ? base : state.through === 'ex' ? base.map(v => v * exg(f, exCut())) : run(flt, base);
        return y.slice(FS);
      }
      const key = `${state.through}:${state.through === 'ex' ? exCut() : state.through === 'cp' ? (explore ? 'script' : state.C) : ''}`;
      if (!cache.has(key)) {
        if (cache.size > 12) cache.clear();
        cache.set(key, state.through === 'off' ? voicePadded() : state.through === 'ex' ? voiceThrough(t => exg(t, exCut())) : run(flt, voicePadded()));
      }
      return cache.get(key);
    }
    const audio = K.player({ rate: FS, gain: 0.3, onChange: on => { $('play').textContent = on ? 'Parar' : 'Tocar'; $('now').textContent = nowText(); } });

    function render() {
      const F = markF(), f = warp(F);
      code(explore ? { F: Math.round(F) } : { C: Math.round(state.C) });
      host.querySelectorAll('[data-source]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.source === state.source)));
      host.querySelectorAll('[data-through]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.through === state.through)));
      $('play').disabled = !markLive(); $('pin').disabled = !explore || !state.revealed;
      if (explore) {
        $('F').value = String(stopOf(state.F));
        $('F-out').textContent = `${hz(state.F)} Hz`;
        $('F').setAttribute('aria-valuetext', `${hz(state.F)} Hz, cai em ${hz(f)} Hz`);
        $('F').disabled = !state.revealed;
        host.querySelectorAll('[data-hz]').forEach(b => { b.disabled = !state.revealed; });
        if (state.revealed) {
          $('result').textContent = `F = ${hz(F)} Hz na régua → `;
          const sp = document.createElement('span'); sp.className = 'changed'; sp.textContent = `f = ${hz(f)} Hz`;
          $('result').append(sp, Math.round(F - f) === 0 ? ' · não saiu do lugar' : ` · desceu ${hz(F - f)} Hz`);
          $('why').textContent = regions(F, f) + (F < 0.5 || Math.abs(F - 3400) < 0.5 ? '' : gainLine(F, f));
        } else {
          $('result').textContent = `F = ${hz(F)} Hz na régua → f = ${hz(f)} Hz`;
          $('why').textContent = 'Primeiro responda à pergunta lá em cima, e depois você pode arrastar a marca.';
        }
        $('compare').hidden = state.pinned === null;
        if (state.pinned === null) $('compare').textContent = '';
        if (state.pinned !== null) {
          const p = state.pinned, pf = warp(p);
          $('compare').textContent = Math.abs(p - F) < 0.5 ? `Fixado: ${hz(p)} Hz → ${hz(pf)} Hz. Mova a marca para comparar.`
            : `Fixado: ${hz(p)} Hz → ${hz(pf)} Hz. Agora: ${hz(F)} Hz → ${hz(f)} Hz. Na régua, a distância entre os dois é de ${hz(Math.abs(F - p))} Hz, e no meio círculo, de ${hz(Math.abs(f - pf))} Hz. ${Math.round(Math.abs(F - p)) === Math.round(Math.abs(f - pf)) ? 'Aqui embaixo as duas distâncias são iguais, arredondando para o hertz.' : Math.max(F, p) > 4000 ? 'Quanto mais alto, mais forte o aperto.' : 'Mesmo abaixo de 4.000 Hz, o aperto encurta a distância.'}`;
        }
        $('key-pin').hidden = state.pinned === null;
        $('stage').setAttribute('aria-label', `A régua analógica com uma marca em ${hz(F)} Hz, que cai no meio círculo em ${hz(f)} Hz. Embaixo, o ganho da central e o da sua cópia, de 0 a 4.000 Hz.`);
      } else {
        const x = X(), fc = warp(state.C), gx = dgain(design(state.C), x);
        $('task-text').textContent = CASES[state.caseIx].text;
        $('C').value = String(Math.round(posOfC(state.C) * 1000));
        $('C-out').textContent = `${hz(state.C)} Hz`;
        $('C').setAttribute('aria-valuetext', `${hz(state.C)} Hz, o ponto de 71% cai em ${hz(fc)} Hz`);
        ['C', 'C-typed', 'C-set'].forEach(k => { $(k).disabled = !state.unlocked; });
        $('result').textContent = `frequência de corte do protótipo em ${hz(state.C)} Hz → os 71% da sua cópia em `;
        const sp = document.createElement('span'); sp.className = 'changed'; sp.textContent = `${hz(fc)} Hz`;
        $('result').append(sp, ` · os da central em ${hz(x)} Hz`);
        $('why').textContent = state.unlocked ? fixFeedback() : 'Responda à pergunta lá em cima para liberar o botão. Por enquanto ele está parado na própria frequência de corte medida.';
        K.meter($('meter'), gx, { max: 1, text: `${pc(gx)} em ${hz(x)} Hz` });
        $('meter-label').textContent = `O medidor: a sua cópia em ${hz(x)} Hz (alvo: 70,7%)`;
        $('another').hidden = !state.solved;
        $('myth').hidden = !state.solved;
        if (state.solved) {
          const below = x - 400;
          $('myth').textContent = `Mais uma olhada, 400 Hz abaixo da frequência de corte: em ${hz(below)} Hz a central deixa passar ${pc(exg(below, x))}, e a sua cópia, ${pc(dgain(design(state.C), below))}. Em 4.000 Hz são ${pc(exg(4000, x))} contra 0%. O botão acertou um tom só, e não a curva toda.`;
          if (!state.everSolved) { state.everSolved = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' })); }
        }
        $('stage').setAttribute('aria-label', `A frequência de corte do protótipo, ${hz(state.C)} Hz na régua analógica, cai em ${hz(fc)} Hz, e o ponto de 71% da central está em ${hz(x)} Hz. Embaixo, o ganho da central e o da sua cópia, de 0 a 4.000 Hz.`);
      }
      stage.redraw();
      if (audio.playing) audio.refresh();
      $('now').textContent = nowText();
    }

    function buildAsks() {
      if (explore) {
        const second = () => {
          K.ask($('ask2'), {
            question: 'Então quanto de um tom de 3.800 Hz a sua cópia deixa passar?',
            options: [['62', 'Cerca de 62%'], ['11', 'Cerca de 11%'], ['1', 'Cerca de 1%']], right: '1',
            hints: { 62: 'Esse é o ganho da central em 3.800 Hz analógicos. Em 3.800 Hz, a sua cópia copia a central em outra frequência. Qual?', 11: 'Esse é o ganho da central em 10.000 Hz, que caem em 3.365 Hz. Os 3.800 Hz vêm de muito mais longe.' },
            explain: 'Em 3.800 Hz, a sua cópia deixa passar exatamente o que a central deixa em 32.356 Hz: 1,1%. Agora experimente a régua e os atalhos.',
            reveal: 'Pular: mostra aí', solved: state.revealed ? 'right' : null,
            onSolved: () => { state.revealed = true; render(); }, focusAfter: () => $('F'),
          });
        };
        K.ask($('ask'), {
          question: 'Que frequência analógica cai no tom digital de 3.800 Hz?',
          options: [['4300', 'Cerca de 4.300 Hz'], ['25000', 'Cerca de 25.000 Hz'], ['32000', 'Cerca de 32.000 Hz'], ['60000', 'Cerca de 60.000 Hz']], right: '32000',
          hints: { 4300: 'Lá embaixo o aperto é suave, mas aqui em cima ele é forte: os 3.400 Hz já caíram mil hertz abaixo.', 25000: 'Confira no sentido direto: 25.000 Hz caem em cerca de 3.742 Hz, e não em 3.800. Perto do topo não adianta chutar. Rode a fórmula de trás para a frente, com a tan.', 60000: 'Confira no sentido direto: 60.000 Hz caem em cerca de 3.892 Hz, e não em 3.800. Perto do topo não adianta chutar. Rode a fórmula de trás para a frente, com a tan.' },
          explain: 'De trás para a frente: 2.546,5 × tan(π × 3.800 ÷ 8.000) = 2.546,5 × 12,706 = 32.356 Hz, muito além de qualquer coisa que a sua linha carregue.',
          reveal: 'Pular: mostra aí', solved: state.revealed ? 'right' : null,
          onSolved: () => second(), focusAfter: () => $('ask2').querySelector('button'),
        });
        if (state.revealed) second();
        return;
      }
      if (state.unlocked) { $('ask').replaceChildren(); return; }
      K.ask($('ask'), {
        question: 'Antes de mexer no botão: com o ponto de 71% da sua cópia em cima do da central, como as duas vão ficar nos outros tons?',
        options: [['same', 'Vão ficar iguais em todos os tons'], ['flat', 'A sua cópia vai deixar passar mais abaixo da frequência de corte e menos acima'], ['low', 'A sua cópia vai deixar passar menos abaixo da frequência de corte e mais acima']], right: 'flat',
        hints: { same: 'O botão mexe num número só, a frequência de corte do protótipo. O aperto continua entortando todos os outros tons. Onde cai o infinito do filtro analógico?', low: 'Acima da frequência de corte, a sua cópia precisa chegar a 0% em 4.000 Hz, onde cai o infinito. A central nunca chega a 0%. Qual das duas deixa passar mais lá em cima?' },
        explain: 'Um botão só acerta um tom. Abaixo dele a sua cópia fica mais plana que a central, e acima cai mais depressa, até 0% em 4.000 Hz. O botão é seu: ache o ajuste.',
        onSolved: () => { state.unlocked = true; render(); }, focusAfter: () => $('C'),
      });
    }

    if (!explore) {
      ['F-control', 'presets', 'jump'].forEach(k => { $(k).hidden = true; });
      ['task', 'C-control', 'meter', 'key-target'].forEach(k => { $(k).hidden = false; });
      $('pin').hidden = true;
      $('key-mark').textContent = 'a frequência de corte do protótipo, na régua analógica';
      $('key-ex').textContent = 'a central que você precisa igualar';
      $('key-cp').textContent = 'a sua cópia, com o protótipo do botão';
      host.querySelector('[data-source="tone"]').textContent = 'Um tom na frequência de corte da sua cópia';
    }

    const setF = F => { state.F = Math.max(0, Math.min(RULER_MAX, Math.round(F))); render(); };
    const setC = C => { state.C = Math.max(C_MIN, Math.min(C_MAX, Math.round(C))); $('C-msg').textContent = ''; $('C-msg').classList.remove('bad'); render(); };
    $('F').max = String(STOPS.length - 1);
    $('F').addEventListener('input', () => setF(STOPS[Number($('F').value)]));
    $('C').addEventListener('input', () => setC(CofPos(Number($('C').value) / 1000)));
    host.querySelectorAll('[data-hz]').forEach(b => b.addEventListener('click', () => setF(Number(b.dataset.hz))));
    const typed = () => {
      const raw = $('C-typed').value.trim().replace(/\./g, ''), msg = $('C-msg');
      const bad = t => { msg.textContent = t; msg.classList.add('bad'); $('C-typed').focus(); };
      if (!raw) return bad('Primeiro digite uma frequência de corte em hertz, por exemplo 5.000.');
      if (!/^\d+$/.test(raw)) return bad('Digite um número inteiro de hertz, como 5000 ou 5.000.');
      const v = Number(raw);
      if (v < C_MIN || v > C_MAX) return bad(`O botão vai de 1.000 a 20.000 Hz, e ${hz(v)} Hz fica fora disso.`);
      setC(v);
    };
    $('C-set').addEventListener('click', typed);
    $('C-typed').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); typed(); } });

    const canvas = $('stage');
    let dragging = false;
    const fromPointer = e => {
      const r = canvas.getBoundingClientRect(), G = geom(r.width), x = e.clientX - r.left, p = Math.max(0, Math.min(1, (x - G.rx0) / (G.rx1 - G.rx0)));
      if (explore) setF(FofPos(p)); else setC(FofPos(p));
    };
    canvas.addEventListener('pointerdown', e => {
      if (!markLive()) return;
      const r = canvas.getBoundingClientRect(), G = geom(r.width), y = e.clientY - r.top;
      if (Math.abs(y - G.rulerY) > 30) return;
      dragging = true; canvas.setPointerCapture(e.pointerId); fromPointer(e);
    });
    canvas.addEventListener('pointermove', e => { if (dragging) fromPointer(e); });
    ['pointerup', 'pointercancel'].forEach(t => canvas.addEventListener(t, () => { dragging = false; }));

    host.querySelectorAll('[data-source]').forEach(b => b.addEventListener('click', () => { state.source = b.dataset.source; render(); }));
    host.querySelectorAll('[data-through]').forEach(b => b.addEventListener('click', () => { state.through = b.dataset.through; render(); }));
    $('play').addEventListener('click', () => (audio.playing ? audio.stop() : audio.play(render8k)));
    $('pin').addEventListener('click', () => { state.pinned = state.F; render(); });
    $('another').addEventListener('click', () => {
      audio.stop();
      state.caseIx = (state.caseIx % (CASES.length - 1)) + 1;
      Object.assign(state, { C: CASES[state.caseIx].X, solved: false });
      $('C-typed').value = ''; $('C-msg').textContent = '';
      render(); $('C').focus();
    });
    $('reset').addEventListener('click', () => {
      audio.stop();
      if (explore) Object.assign(state, { F: 3400, pinned: null, source: 'tone', through: 'cp' });
      else Object.assign(state, { C: X(), solved: false, source: 'voice', through: 'cp' });
      if (!explore) { $('C-typed').value = ''; $('C-msg').textContent = ''; }
      render(); $('reset').focus();
    });
    buildAsks();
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
