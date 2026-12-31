(() => {
  const K = window.Kit;
  const { fmt, hz } = K;
  const cosd = d => Math.cos(d * Math.PI / 180), sind = d => Math.sin(d * Math.PI / 180);
  const pct1 = v => `${K.local((v * 100).toFixed(1))}%`;
  const pctV = v => ((v > 1.1 && v < 1.1005) || (v < 0.9 && v > 0.8995) ? `${K.local((v * 100).toFixed(2))}%` : `${K.local((v * 100).toFixed(1))}%`);
  const pct0 = v => `${Math.round(v * 100)}%`;
  const dg = v => `${K.local(String(Number(v.toFixed(2))))}°`;

  const VOICE8 = K.wav(window.LESSON_CALL);
  const WIDE16 = K.wav(window.LESSON_WIDE);

  const players = {};
  const audio = {
    listeners: new Set(),
    current: null,
    play(rate, render) {
      Object.entries(players).forEach(([r, p]) => { if (Number(r) !== rate && p.playing) p.stop(); });
      if (!players[rate]) players[rate] = K.player({ rate, gain: 0.3, onChange: () => audio.listeners.forEach(fn => fn()) });
      audio.current = rate;
      players[rate].play(render);
    },
    refresh(rate, render) {
      const p = players[audio.current];
      if (!p || !p.playing) return;
      if (rate !== audio.current) { const at = p.ctx.currentTime - p.startedAt; p.stop(); audio.play(rate, render); return at; }
      p.render = render; p.refresh();
    },
    stop() { Object.values(players).forEach(p => { if (p.playing) p.stop(); }); },
    get playing() { return Object.values(players).some(p => p.playing); },
  };

  const weights = N => {
    if (N === 3) return [0.25, 0.5, 0.25];
    const c = (N - 1) / 2;
    return Array.from({ length: N }, (_, i) => { const j = i - c; return j === 0 ? 0.5 : Math.sin(Math.PI * j / 2) / (Math.PI * j); });
  };
  const share = (N, f) => {
    const p = 360 * f / 16000;
    if (N === 3) return Math.abs(0.5 * (1 + cosd(p)));
    let s = 0.5;
    for (let j = 1; j <= (N - 1) / 2; j++) s += 2 * Math.sin(Math.PI * j / 2) / (Math.PI * j) * cosd(j * p);
    return Math.abs(s);
  };
  const convolve = (x, h, gain) => {
    const c = (h.length - 1) / 2, out = new Float32Array(x.length), taps = h.map((w, i) => [i - c, w * gain]).filter(([, w]) => Math.abs(w) > 1e-12);
    for (let n = 0; n < x.length; n++) {
      let s = 0;
      for (const [j, w] of taps) { const i = n - j; if (i >= 0 && i < x.length) s += w * x[i]; }
      out[n] = s;
    }
    return out;
  };
  const zeroStuff = x => { const y = new Float32Array(x.length * 2); x.forEach((v, i) => { y[2 * i] = v; }); return y; };
  const keepEven = x => Float32Array.from({ length: Math.floor(x.length / 2) }, (_, i) => x[2 * i]);

  const CASES = [
    { vlo: 300, vhi: 2800, shortest: true, name: 'the gateway', text: 'Aquecimento pedido pela equipe da ponte: um gateway de walkie-talkie com 8.000 amostras/s de um lado e 16.000 do outro. Ele só promete voz de 300 a 2.800 Hz, então as imagens e os aliases dele ficam de 5.200 a 7.700 Hz. Especificação: voz entre 90% e 110%, e tudo de 5.200 a 7.700 Hz abaixo de 8%. Como o chip é barato, a equipe quer o filtro mais curto que passa, nos dois sentidos.' },
    { vlo: 300, vhi: 3400, name: 'your bridge', text: 'Agora é a sua ponte, com duas ligações esperando. Na subida, a voz gravada do seu colega precisa chegar à linha de banda larga sem o fantasma que anda ao contrário. Na descida, a voz de alguém da banda larga, cheia de “s”, precisa chegar à sua linha sem tons falsos. Todo tom de voz de 300 a 3.400 Hz tem que chegar entre 90% e 110%, e toda imagem ou alias, de 4.600 a 7.700 Hz, abaixo de 8%. Conserte os dois sentidos.' },
  ];
  const shareAt = (dir, len, place, f) => {
    if (len === 0) return dir === 'up' ? 0.5 : 1;
    if (dir === 'down' && place === 'after') return share(len, 2 * (f > 4000 ? 8000 - f : f));
    return share(len, f);
  };
  const lenName = n => (n === 0 ? 'sem filtro' : n === 3 ? 'a média dos vizinhos' : `o filtro de ${n} pesos`);
  const capital = s => `${s[0].toUpperCase()}${s.slice(1)}`;
  const dirName = d => (d === 'up' ? 'subida' : 'descida');
  const placeName = p => (p === 'before' ? 'antes' : 'depois');

  function metrics(c, dir, len, place) {
    const ilo = 8000 - c.vhi, ihi = 8000 - c.vlo;
    const flat = v => ({ vmin: v, vmax: v, imax: v, iat: ilo, vminAt: c.vlo, vmaxAt: c.vlo });
    let m;
    if (len === 0) m = flat(dir === 'up' ? 0.5 : 1);
    else {
      m = { vmin: Infinity, vmax: -Infinity, imax: -Infinity, iat: ilo };
      for (let f = c.vlo; f <= c.vhi; f += 5) { const v = shareAt(dir, len, place, f); if (v < m.vmin) { m.vmin = v; m.vminAt = f; } if (v > m.vmax) { m.vmax = v; m.vmaxAt = f; } }
      for (let f = ilo; f <= ihi; f += 5) { const v = shareAt(dir, len, place, f); if (v > m.imax) { m.imax = v; m.iat = f; } }
    }
    m.voiceOK = m.vmin >= 0.9 && m.vmax <= 1.1;
    m.imageOK = m.imax < 0.08;
    m.budget = len <= 31;
    m.pass = m.voiceOK && m.imageOK && m.budget;
    return m;
  }
  const passLens = (c, dir) => [3, 7, 15, 31, 47].filter(n => metrics(c, dir, n, 'before').pass);

  function hatch(ctx, x, y, w, h, color) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.strokeStyle = color; ctx.lineWidth = 1.2;
    for (let t = -h; t < w + h; t += 6) { ctx.beginPath(); ctx.moveTo(x + t, y + h); ctx.lineTo(x + t + h, y); ctx.stroke(); }
    ctx.restore();
  }

  function mountBridge(host, mode) {
    host.replaceChildren(document.getElementById('bridge-lab').content.cloneNode(true));
    host.dataset.mode = mode;
    const uid = `${host.id}-`;
    const $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore';
    const st = explore
      ? { f: 1000, phase: 'q1', pinned: null, source: false, t: 0 }
      : { caseIx: 0, dir: 'up', up: { len: 0 }, down: { len: 0, place: 'after' }, asked: false, solved: false, announced: false, source: false };
    const unlocked = () => (explore ? st.phase === 'free' : st.asked);

    const bridgeOut = (f, count) => Array.from({ length: count }, (_, m) => (m % 2 ? 0 : cosd(360 * f * (m / 2) / 8000)));
    const toneList = f => K.tones(Float32Array.from(bridgeOut(f, 160)), 16000).filter(t => t.size > 0.005);

    function drawWheel(s, cx, cy, R, title, sub, dots) {
      const { pen, c } = s;
      pen.line([[cx - R - 10, cy], [cx + R + 10, cy]], c.soft, 1);
      pen.ring(cx, cy, R, c.ink, 1.3);
      pen.text(title, cx, cy - R - 26, { color: c.ink, size: 13, font: 'body', weight: 600 });
      pen.text(sub, cx, cy - R - 10, { color: c.soft, size: 11 });
      dots.forEach(d => {
        d.trail.forEach((deg, i) => {
          const x = cx + R * cosd(deg), y = cy - R * sind(deg), a = 0.25 + 0.55 * (i + 1) / d.trail.length;
          d.ghost ? s.pen.ring(x, y, 3.5, c.accent, 1.3) : pen.dot(x, y, 2.6, c.ink, a);
        });
        const x = cx + R * cosd(d.deg), y = cy - R * sind(d.deg);
        pen.line([[cx, cy], [x, y]], d.ghost ? c.accent : c.ink, 1.4, d.ghost ? [4, 3] : []);
        pen.line([[x, y], [x, cy]], c.soft, 1, [2, 3]);
        if (d.ghost) { pen.dot(x, y, 7, c.paper); pen.ring(x, y, 7, c.accent, 2.2); } else pen.dot(x, y, 5, c.ink);
      });
    }

    function drawStrip(s, A, f, hi) {
      const { pen, c } = s, count = 24, y0 = A.y + A.h / 2, sc = A.h / 2 / 1.15, step = A.w / count;
      const v = bridgeOut(f, count);
      pen.text('com zeros: 16.000 amostras/s', A.x, A.y - 8, { align: 'left', color: c.ink, size: 12, font: 'body', weight: 600 });
      pen.line([[A.x, y0], [A.x + A.w, y0]], c.soft, 1);
      v.forEach((val, m) => {
        const x = A.x + (m + 0.5) * step, y = y0 - val * sc;
        if (m === hi) pen.ring(x, y, 8, c.input, 2);
        if (m % 2) { pen.dot(x, y0, 3.3, c.paper); pen.ring(x, y0, 3.3, c.ink, 1.3); }
        else { pen.line([[x, y0], [x, y]], c.ink, 1.8); pen.dot(x, y, 3.3, c.ink); }
        if (m % 4 === 0) pen.text(m ? String(m) : 'm = 0', x, A.y + A.h + 14, { color: c.soft, size: 10 });
      });
    }

    function drawMeter(s, A, f, shown) {
      const { pen, c, ctx } = s, X = v => A.x + v / 8000 * A.w, Y = v => A.y + A.h - v / 1.1 * A.h;
      pen.text('medidor de frequência, banda larga', A.x, A.y - 12, { align: 'left', color: c.ink, size: 12, font: 'body', weight: 600 });
      [[0.5, '½'], [1, '1']].forEach(([v, l]) => { pen.line([[A.x, Y(v)], [A.x + A.w, Y(v)]], c.rule, 1); pen.text(l, A.x - 6, Y(v) + 4, { align: 'right', color: c.soft, size: 10 }); });
      pen.line([[A.x, Y(0)], [A.x + A.w, Y(0)]], c.soft, 1);
      pen.line([[X(4000), A.y - 2], [X(4000), Y(0)]], c.soft, 1, [3, 4]);
      const ticks = A.w < 420 ? [0, 2000, 4000, 6000, 8000] : [0, 1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000];
      ticks.forEach(t => pen.text(t ? hz(t) : '0', X(t), Y(0) + 15, { color: c.soft, size: 10 }));
      pen.text('Hz', A.x + A.w, Y(0) + 29, { align: 'right', color: c.soft, size: 10 });
      const bw = A.w < 420 ? 10 : 14;
      if (st.pinned) st.pinned.tones.forEach(t => { const x = X(t.f) - bw / 2 - 3, y = Y(t.size); pen.line([[x, Y(0)], [x, y], [x + bw + 6, y], [x + bw + 6, Y(0)]], c.input, 1.5, [4, 3]); });
      if (!shown) { pen.text('?', X(f), Y(0.62), { color: c.soft, size: 18 }); return; }
      const tones = toneList(f);
      ctx.font = '500 11px "Geist Mono", ui-monospace, monospace';
      tones.forEach((t, i) => {
        const x = Math.min(Math.max(X(t.f) - bw / 2, A.x), A.x + A.w - bw), y = Y(t.size), isHum = Math.abs(t.f - f) < 1;
        if (isHum) pen.rect(x, y, bw, Y(0) - y, c.ink);
        else { pen.rect(x, y, bw, Y(0) - y, c.accentSoft); hatch(ctx, x, y, bw, Y(0) - y, c.accent); pen.line([[x, Y(0)], [x, y], [x + bw, y], [x + bw, Y(0)]], c.accent, 1.5); }
        const lab = `${hz(t.f)} Hz · ${pct0(t.size)}`, tw = ctx.measureText(lab).width;
        let align, lx;
        if (tones.length < 2 && Math.abs(t.f - 4000) < 1) { align = 'left'; lx = x + bw + 6; }
        else if (tones.length < 2) { align = 'center'; lx = Math.min(Math.max(x + bw / 2, A.x + tw / 2), A.x + A.w - tw / 2); }
        else if (i === 0) { align = 'right'; lx = Math.min(x + bw, X(4000) - 5); if (lx - tw < A.x) { align = 'left'; lx = A.x; } }
        else { align = 'left'; lx = Math.max(x, X(4000) + 5); if (lx + tw > A.x + A.w) { align = 'right'; lx = A.x + A.w; } }
        pen.text(lab, lx, y - 8 - (tones.length > 1 && i === 1 && Math.abs(X(tones[1].f) - X(tones[0].f)) < tw + 12 && align === 'right' ? 16 : 0), { align, color: isHum ? c.ink : c.accentInk, size: 11, weight: 500 });
      });
    }

    function drawFix(s) {
      const { pen, c, w, h } = s, cs = CASES[st.caseIx], cfg = st[st.dir];
      const A = { x: 44, y: 34, w: w - 60, h: h - 86 }, X = v => A.x + v / 8000 * A.w, Y = v => A.y + A.h - v / 1.15 * A.h;
      const ilo = 8000 - cs.vhi, ihi = 8000 - cs.vlo, m = metrics(cs, st.dir, cfg.len, cfg.place);
      pen.text(w < 520 ? `${dirName(st.dir)}: parte de cada tom` : st.dir === 'up' ? 'subida: parte de cada tom que chega à linha de banda larga' : 'descida: parte de cada tom que chega à sua linha', A.x, 16, { align: 'left', color: c.ink, size: 12, font: 'body', weight: 600 });
      [cs.vhi, ilo].forEach(f => pen.line([[X(f), A.y + 20], [X(f), Y(0)]], c.soft, 1.5));
      pen.rect(X(cs.vlo), Y(1.1), X(cs.vhi) - X(cs.vlo), Y(0.9) - Y(1.1), c.inputSoft);
      pen.line([[X(cs.vlo), Y(1.1)], [X(cs.vhi), Y(1.1)]], c.input, 1, [5, 4]); pen.line([[X(cs.vlo), Y(0.9)], [X(cs.vhi), Y(0.9)]], c.input, 1, [5, 4]);
      pen.rect(X(ilo), Y(0.08), X(ihi) - X(ilo), Y(0) - Y(0.08), c.inputSoft);
      pen.line([[X(ilo), Y(0.08)], [X(ihi), Y(0.08)]], c.input, 1, [5, 4]);

      [[0, '0%'], [0.5, '50%'], [1, '100%']].forEach(([v, l]) => pen.text(l, A.x - 6, Y(v) + 4, { align: 'right', color: c.soft, size: 10 }));
      pen.line([[A.x, Y(0)], [A.x + A.w, Y(0)]], c.soft, 1);
      const ticks = A.w < 420 ? [0, 2000, 4000, 6000, 8000] : [0, 1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000];
      ticks.forEach(t => pen.text(t ? hz(t) : '0', X(t), Y(0) + 15, { color: c.soft, size: 10 }));
      pen.text(st.dir === 'up' ? 'acima de 4.000 Hz: imagens' : 'acima de 4.000 Hz: viram 8.000 − tom', A.x + A.w, Y(0) + 30, { align: 'right', color: c.soft, size: 10 });
      const pts = [];
      for (let i = 0; i <= 400; i++) { const f = i * 20; pts.push([X(f), Y(shareAt(st.dir, cfg.len, cfg.place, f))]); }
      pen.line(pts, c.ink, 2.2);
      const wx = X(m.iat), wy = Y(m.imax);
      pen.dot(wx, wy, 4.5, m.imageOK ? c.input : c.accent);
      const label = `${pct1(m.imax)} em ${hz(m.iat)} Hz`;
      s.ctx.font = '500 11px "Geist Mono", ui-monospace, monospace';
      const tw = s.ctx.measureText(label).width, lines = [X(cs.vhi), X(ilo)], ly = Math.max(wy - 8, A.y + 30);
      const clear = (a, b) => a >= A.x && b <= A.x + A.w && lines.every(x => x < a - 3 || x > b + 3);
      const spot = clear(wx + 8, wx + 8 + tw) ? [wx + 8, ly, 'left'] : clear(wx - 8 - tw, wx - 8) ? [wx - 8, ly, 'right'] : [A.x + A.w, A.y + 12, 'right'];
      pen.text(label, spot[0], spot[1], { align: spot[2], color: m.imageOK ? c.ink : c.accentInk, size: 11, weight: 500 });
    }

    let loop = null;
    const stage = K.stage($('stage'), s => {
      const { w } = s, narrow = w < 640;
      if (!explore) { drawFix(s); return; }
      const shown = st.phase !== 'q1' || st.f === 1000;
      const n16 = Math.floor(st.t), n8 = Math.floor(n16 / 2), trailN = 4;
      const anim = Boolean(loop && loop.running);
      const at16 = (f, m) => 360 * f * m / 16000, at8 = (f, n) => 360 * f * n / 8000;
      const trail = (fn, k) => Array.from({ length: trailN }, (_, i) => k - trailN + i).filter(i => i >= 0).map(fn);
      const k16 = anim ? n16 : 4, k8 = anim ? n8 : 4;
      const ghostF = 8000 - st.f;
      const dots16 = [{ deg: at16(st.f, k16), trail: trail(i => at16(st.f, i), k16) }];
      if (shown) dots16.unshift({ deg: at16(ghostF, k16), trail: trail(i => at16(ghostF, i), k16), ghost: true });
      const R = narrow ? Math.min(54, w / 4 - 22) : 58;
      const W1 = narrow ? [w / 4, 92] : [84, 104], W2 = narrow ? [3 * w / 4, 92] : [236, 104];
      drawWheel(s, W1[0], W1[1], R, 'sua linha, 8.000/s', `${dg(360 * st.f / 8000)} por amostra`, [{ deg: at8(st.f, k8), trail: trail(i => at8(st.f, i), k8) }]);
      drawWheel(s, W2[0], W2[1], R, 'banda larga, 16.000/s', shown ? `${dg(360 * st.f / 16000)} e ${dg(360 * ghostF / 16000)}` : `${dg(360 * st.f / 16000)} por amostra`, dots16);
      const strip = narrow ? { x: 16, y: 196, w: w - 28, h: 90 } : { x: 330, y: 44, w: w - 344, h: 110 };
      drawStrip(s, strip, st.f, anim ? n16 % 24 : -1);
      const meter = narrow ? { x: 34, y: 346, w: w - 52, h: 150 } : { x: 44, y: 226, w: w - 64, h: 150 };
      drawMeter(s, meter, st.f, shown);
    }, { height: w => (explore ? (w < 640 ? 560 : 430) : (w < 640 ? 330 : 300)) });

    loop = K.loop(host, dt => { st.t = (st.t + dt * 1.6) % 96; stage.redraw(); });
    if (explore) loop.start();

    function exploreWhy() {
      const f = st.f, g = 8000 - f;
      if (st.phase === 'q1' && f === 1000) return 'O defeito do jeito que os chamados descrevem: o tom de 1.000 Hz chega com metade do tamanho, e há um fantasma do mesmo tamanho em 7.000 Hz. Responda à pergunta acima para mexer no tom.';
      if (f === 0) return '0 Hz, um nível constante: 1, 1, 1 na sua linha vira 1, 0, 1, 0. Isso é metade do nível mais metade de 8.000 Hz, a alternância 1, −1, 1, −1. Até um sinal parado ganha um fantasma, bem no topo da linha de banda larga.';
      if (f === 4000) return '4.000 Hz, o limite da sua linha: na banda larga, o tom gira 90° por amostra, e o fantasma gira o que falta para a meia volta, também 90°. Os dois são o mesmo tom, e, como ele começa bem à direita, as duas metades somam um tom só em tamanho inteiro: 1, 0, −1, 0. Um tom em cima do espelho é a própria imagem.';
      const apart = g - f;
      const where = f < 300 ? 'O tom está abaixo da faixa da voz. ' : f <= 3400 ? '' : 'O tom está acima da faixa da voz, perto do espelho. ';
      const gap = apart >= 4000 ? 'fáceis de separar' : apart >= 2000 ? 'ainda bem separados' : 'tão perto que, para separar, vai ser preciso um degrau bem íngreme em 4.000 Hz';
      return `Na linha de banda larga, ${hz(f)} Hz gira ${dg(360 * f / 16000)} por amostra (na sua linha, ${dg(360 * f / 8000)}), e o fantasma gira o que falta para a meia volta, ${dg(180 - 360 * f / 16000)}, o que dá ${hz(g)} Hz. Os dois ficam com 50%. ${where}Entre o tom e o fantasma há ${hz(apart)} Hz, e eles estão ${gap}. Quando você sobe o tom, o fantasma desce.`;
    }
    function pinCompare() {
      const p = st.pinned, d = st.f - p.f;
      if (!d) return `Fixado: ${hz(p.f)} Hz, fantasma em ${hz(8000 - p.f)} Hz. Mexa no controle para comparar.`;
      return `Fixado: ${hz(p.f)} Hz, com o fantasma em ${hz(8000 - p.f)} Hz. Agora: ${hz(st.f)} Hz, fantasma em ${hz(8000 - st.f)} Hz. O tom ${d > 0 ? 'subiu' : 'desceu'} ${hz(Math.abs(d))} Hz e o fantasma ${d > 0 ? 'desceu' : 'subiu'} ${hz(Math.abs(d))} Hz: os dois ficam sempre espelhados em 4.000 Hz.`;
    }

    function fixCheck(m, dir) {
      const cs = CASES[st.caseIx], ilo = 8000 - cs.vhi, ihi = 8000 - cs.vlo;
      const what = dir === 'up' ? 'Pior imagem' : 'Pior alias';
      const v = `Voz, ${hz(cs.vlo)} a ${hz(cs.vhi)} Hz: ${m.vmin === m.vmax ? pctV(m.vmin) : `${pctV(m.vmin)} a ${pctV(m.vmax)}`} ${m.voiceOK ? '✓ dentro de 90% a 110%' : '✗ fora de 90% a 110%'}`;
      const i = `${what}, ${hz(ilo)} a ${hz(ihi)} Hz: ${pct1(m.imax)} ${m.imageOK ? '✓ abaixo de 8%' : '✗ acima de 8%'}`;
      return [v, i];
    }
    function fixMessage() {
      const cs = CASES[st.caseIx], cfg = st[st.dir], m = metrics(cs, st.dir, cfg.len, cfg.place);
      const other = st.dir === 'up' ? 'down' : 'up', mo = metrics(cs, other, st[other].len, st[other].place);
      const shortest = passLens(cs, 'up')[0];
      let msg;
      if (cfg.len > 31) msg = m.voiceOK && m.imageOK ? `${capital(lenName(cfg.len))} atenderia a esses números (voz de ${pctV(m.vmin)} a ${pctV(m.vmax)}, pior caso ${pct1(m.imax)}), mas o chip só aguenta 31 pesos por amostra de saída. Ache um filtro que caiba no orçamento.` : `${capital(lenName(cfg.len))} passa do orçamento de 31 pesos do chip e, onde está, nem sequer atende à especificação: voz de ${pctV(m.vmin)} a ${pctV(m.vmax)}, pior caso ${pct1(m.imax)}. Mais pesos não compensam o lugar errado.`;
      else if (st.dir === 'up') {
        if (cfg.len === 0) msg = 'Sem filtro: só com os zeros, todo tom da voz fica com 50% e toda imagem também. A voz do seu colega chega com metade do tamanho, e acima de 4.000 Hz aparece um fantasma que anda ao contrário, do mesmo tamanho.';
        else if (!m.voiceOK && m.vmin < 0.9) msg = `${capital(lenName(cfg.len))} desce devagar demais: o topo da voz cai para ${pctV(m.vmin)} em ${hz(m.vminAt)} Hz, e a imagem em ${hz(m.iat)} Hz, o espelho de ${hz(8000 - m.iat)} Hz, fica com ${pct1(m.imax)}.`;
        else if (!m.voiceOK) msg = `A voz passa do ponto e chega a ${pctV(m.vmax)} em ${hz(m.vmaxAt)} Hz, e a imagem em ${hz(m.iat)} Hz fica com ${pct1(m.imax)}. Um filtro mais longo faz um degrau mais íngreme.`;
        else if (!m.imageOK) msg = `Foi quase. A voz fica entre ${pctV(m.vmin)} e ${pctV(m.vmax)}, mas a imagem em ${hz(m.iat)} Hz, o espelho de ${hz(8000 - m.iat)} Hz, fica com ${pct1(m.imax)}, acima de 8%. Um filtro mais longo faz um degrau mais íngreme.`;
        else msg = `A subida passa com ${lenName(cfg.len)}: voz de ${pctV(m.vmin)} a ${pctV(m.vmax)}, pior imagem ${pct1(m.imax)} em ${hz(m.iat)} Hz.${cs.shortest && cfg.len > shortest ? ' Funciona, mas o gateway pede o filtro mais curto que passa. Tente um menor.' : ''}`;
      } else if (st.dir === 'down') {
        if (cfg.len === 0) msg = `Sem filtro: todo tom de banda larga de ${hz(8000 - cs.vhi)} a ${hz(8000 - cs.vlo)} Hz cai dentro da faixa da voz em tamanho inteiro. O “s” de 6.000 Hz vai parar em 2.000 Hz com 100%, um tom que ninguém falou.`;
        else if (cfg.place === 'after') msg = `Lugar errado. O descarte já transformou o “s” de 6.000 Hz em 2.000 Hz, dentro da voz. Além disso, a 8.000 amostras/s, ${lenName(cfg.len)} faz o degrau em 2.000 Hz, e não em 4.000, por isso corta a voz e ainda deixa passar metade do tom falso.`;
        else if (!m.voiceOK) msg = `O lugar está certo, mas ${lenName(cfg.len)} ${m.vmin < 0.9 ? `derruba a voz para ${pctV(m.vmin)} em ${hz(m.vminAt)} Hz` : `passa do ponto e leva a voz a ${pctV(m.vmax)}`}, e o tom de banda larga em ${hz(m.iat)} Hz ainda chega à sua linha com ${pct1(m.imax)}, como ${hz(8000 - m.iat)} Hz.`;
        else if (!m.imageOK) msg = `O lugar está certo e a voz passa, mas o tom de banda larga em ${hz(m.iat)} Hz ainda chega à sua linha com ${pct1(m.imax)}, transformado em ${hz(8000 - m.iat)} Hz: acima de 8%.`;
        else msg = `A descida passa com ${lenName(cfg.len)} antes do descarte, ganho 1. Voz de ${pctV(m.vmin)} a ${pctV(m.vmax)}, pior alias ${pct1(m.imax)}.${cs.shortest && cfg.len > shortest ? ' Funciona, mas o gateway pede o filtro mais curto que passa. Tente um menor.' : ''}`;
      }
      if (m.pass && !mo.pass && !(cs.shortest && cfg.len > shortest)) msg += ` Agora passe para a ${dirName(other)}.`;
      const short = !cs.shortest || (st.up.len === shortest && st.down.len === shortest);
      return { msg, m, both: m.pass && mo.pass && short };
    }
    function successText() {
      const cs = CASES[st.caseIx];
      if (st.caseIx === 1) return 'Consertado nos dois sentidos. A voz do seu colega chega à banda larga sem o fantasma, e o “s” de quem está na banda larga não vira mais um tom de 2.000 Hz na sua linha. Não esqueça uma coisa: perto de 4.600 Hz, o filtro de 31 pesos ainda deixa passar até 7,3% de uma imagem. Essa ondulação vai voltar.';
      const s = passLens(cs, 'up')[0];
      return `O gateway está pronto com ${s} pesos, o filtro mais curto que passa nos dois sentidos. A voz dele para em 2.800 Hz, o que deixa um vão largo em volta de 4.000 Hz, e um filtro curto consegue descer o degrau ali dentro. A sua ponte leva a voz até 3.400 Hz: aperte “Agora a sua ponte”.`;
    }

    function chainText() {
      if (st.dir === 'up') return `Sua linha, 8.000/s → zeros → ${st.up.len ? `${lenName(st.up.len)}, ganho 2` : 'sem filtro'} → banda larga, 16.000/s`;
      const r = st.down.len ? `${lenName(st.down.len)}, ganho 1` : null;
      if (!r) return 'Banda larga, 16.000/s → uma sim, outra não → sua linha, 8.000/s (sem filtro)';
      return st.down.place === 'before' ? `Banda larga, 16.000/s → ${r} → uma sim, outra não → sua linha, 8.000/s` : `Banda larga, 16.000/s → uma sim, outra não → ${r} → sua linha, 8.000/s`;
    }

    function renderAudio() {
      if (explore) {
        if (st.source) { const f = st.f; return [8000, () => Float32Array.from({ length: 8000 }, (_, n) => 0.6 * cosd(360 * f * n / 8000))]; }
        const f = st.f; return [16000, () => Float32Array.from(bridgeOut(f, 16000).map(v => 0.6 * v))];
      }
      const cfg = st[st.dir];
      if (st.dir === 'up') {
        if (st.source) return [8000, () => VOICE8];
        const len = cfg.len;
        return [16000, () => { const xe = zeroStuff(VOICE8); return len ? convolve(xe, weights(len), 2) : xe; }];
      }
      if (st.source) return [16000, () => WIDE16];
      const { len, place } = cfg;
      return [8000, () => (!len ? keepEven(WIDE16) : place === 'before' ? keepEven(convolve(WIDE16, weights(len), 1)) : convolve(keepEven(WIDE16), weights(len), 1))];
    }
    function nowText() {
      if (!audio.playing) return explore ? 'Nada tocando. Aperte Tocar para ouvir o lado de banda larga da ponte.' : 'Nada tocando. Aperte Tocar para ouvir este sentido passando pela sua ponte.';
      if (explore) return st.source ? `Tocando o tom de ${hz(st.f)} Hz do jeito que a sua linha leva, 8.000 amostras/s.` : `Tocando o lado de banda larga: o tom de ${hz(st.f)} Hz${st.f > 0 && st.f < 4000 ? ` e o fantasma dele em ${hz(8000 - st.f)} Hz` : ''}, 16.000 amostras/s.`;
      const cfg = st[st.dir];
      if (st.dir === 'up') return st.source ? 'Tocando a voz do seu colega do jeito que foi enviada, 8.000 amostras/s.' : `Tocando a voz na linha de banda larga, ${cfg.len ? `com ${lenName(cfg.len)}` : 'só com os zeros'}, 16.000 amostras/s.`;
      return st.source ? 'Tocando a voz da banda larga do jeito que foi enviada, 16.000 amostras/s.' : `Tocando a voz da banda larga na sua linha, ${cfg.len ? `com ${lenName(cfg.len)} ${placeName(cfg.place)} do descarte` : 'sem filtro'}, 8.000 amostras/s.`;
    }
    audio.listeners.add(() => { $('play').textContent = audio.playing ? 'Parar' : 'Tocar'; $('now').textContent = nowText(); });

    const code = K.code(host.querySelector('[data-k="code"]'), '{lines}');
    function codeText() {
      if (explore) return `hum = ${st.f}  # Hz\nwide = put_zeros(tone(hum, 8000, 8000))`;
      const { len, place } = st[st.dir];
      if (st.dir === 'up') return len ? `wide = put_zeros(voice)\nout = low_pass(wide,\n               weights=${len}, gain=2)` : 'out = put_zeros(voice)';
      if (!len) return 'out = wide[::2]';
      return place === 'before' ? `clean = low_pass(wide,\n                 weights=${len}, gain=1)\nout = clean[::2]` : `kept = wide[::2]\nout = low_pass(kept,\n               weights=${len}, gain=1)`;
    }
    function render() {
      code({ lines: codeText() });
      if (explore) {
        $('hum').value = st.f; $('hum-out').textContent = `${hz(st.f)} Hz`; $('hum').setAttribute('aria-valuetext', `${hz(st.f)} Hz`);
        $('hum').disabled = !unlocked(); $('pin').disabled = !unlocked();
        const shown = st.phase !== 'q1' || st.f === 1000;
        if (shown) {
          const tones = toneList(st.f);
          $('result').textContent = `Entrada: ${hz(st.f)} Hz · saída: ${tones.map(t => `${hz(t.f)} Hz com ${pct0(t.size)}`).join(' e ')}`;
        } else $('result').textContent = `Entrada: ${hz(st.f)} Hz · saída: ?`;
        $('why').textContent = exploreWhy();
        $('compare').hidden = !st.pinned; $('key-pin').hidden = !st.pinned;
        if (st.pinned) $('compare').textContent = pinCompare();
        $('source').textContent = st.source ? 'Ouvir a banda larga' : 'Ouvir a sua linha';
        $('stage').setAttribute('aria-label', `Duas rodas, a saída com um zero em uma posição sim, outra não, e um medidor de frequência: ${st.f === 4000 ? 'o tom de 4.000 Hz e o fantasma dele formam um tom só, em tamanho inteiro' : st.f === 0 ? 'o nível constante vira metade em 0 Hz e metade em 8.000 Hz' : `o tom de ${hz(st.f)} Hz com 50% e um fantasma em ${hz(8000 - st.f)} Hz com 50%`}.`);
      } else {
        const cs = CASES[st.caseIx], cfg = st[st.dir];
        $('task-text').textContent = cs.text;
        host.querySelectorAll('[data-dir]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.dir === st.dir)));
        host.querySelectorAll('[data-len]').forEach(b => { b.setAttribute('aria-pressed', String(Number(b.dataset.len) === cfg.len)); b.disabled = !unlocked(); });
        host.querySelectorAll('[data-place]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.place === st.down.place)); b.disabled = !unlocked(); });
        $('place-control').hidden = st.dir !== 'down';
        $('len-label').textContent = st.dir === 'up' ? 'O filtro depois dos zeros, ganho 2' : 'O filtro, ganho 1';
        $('chain').textContent = chainText();
        const r = fixMessage(), [cv, ci] = fixCheck(r.m, st.dir);
        const mu = metrics(cs, 'up', st.up.len, 'before'), md = metrics(cs, 'down', st.down.len, st.down.place);
        const sh = passLens(cs, 'up')[0], tag = (mm, len) => (!mm.pass ? 'ainda não ✗' : cs.shortest && len > sh ? 'passa, mas não é o mais curto ✗' : 'passa ✓');
        $('result').textContent = `Subida: ${tag(mu, st.up.len)} · Descida: ${tag(md, st.down.len)}`;
        $('check-voice').textContent = cv; $('check-image').textContent = ci;
        $('check-voice').className = r.m.voiceOK ? 'ok' : 'bad'; $('check-image').className = r.m.imageOK ? 'ok' : 'bad';
        st.solved = r.both;
        $('why').textContent = !unlocked() ? 'Responda à pergunta acima para liberar os filtros.' : r.both ? successText() : r.msg;
        $('another').hidden = !st.solved;
        $('another').textContent = st.caseIx === 0 ? 'Agora a sua ponte' : 'Voltar ao gateway';
        $('zone-key').textContent = `o vão, de ${hz(cs.vhi)} a ${hz(8000 - cs.vhi)} Hz: a voz acaba e ${st.dir === 'up' ? 'a imagem' : 'o alias'} começa`;
        $('source').textContent = st.source ? 'Ouvir a saída da ponte' : st.dir === 'up' ? 'Ouvir o original, 8.000/s' : 'Ouvir o original, 16.000/s';
        if (st.solved && st.caseIx === 1 && !st.announced) { st.announced = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' })); }
        $('stage').setAttribute('aria-label', `${capital(dirName(st.dir))}: ${lenName(cfg.len)}${st.dir === 'down' && cfg.len ? `, ${placeName(cfg.place)} do descarte` : ''}. ${cv}. ${ci}.`);
      }
      stage.redraw();
      if (audio.playing) { const [rate, fn] = renderAudio(); audio.refresh(rate, fn); }
      $('now').textContent = nowText();
    }

    function buildAsks() {
      if (explore) {
        const q1 = document.createElement('div'), q2 = document.createElement('div');
        $('ask').replaceChildren(q1, q2);
        const ask2 = () => K.ask(q2, {
          question: 'Agora o seu colega sobe o tom até 4.000 Hz, o limite da sua linha, com o ponto começando bem à direita, de modo que as amostras são 1, −1, 1, −1. O que o medidor vai mostrar?',
          options: [['two', 'Dois tons, 4.000 e 8.000 Hz, cada um com metade do tamanho'], ['one', 'Um tom só em 4.000 Hz, em tamanho inteiro'], ['none', 'Só o tom do colega, com metade do tamanho: o fantasma some']], right: 'one',
          hints: { two: 'O fantasma gira o que falta para a meia volta, 180° menos o giro do tom. Na linha de banda larga, o tom de 4.000 Hz gira 90° por amostra. Quanto sobra para o fantasma?', none: 'O fantasma não some, ele sempre fica em algum lugar. Na banda larga, o tom gira 90° por amostra, e o fantasma gira o que falta para 180°. Onde ele vai parar?' },
          explain: 'Na linha de banda larga, o tom de 4.000 Hz gira 90° por amostra, e o fantasma gira o que falta para a meia volta, também 90°: é o mesmo tom. As duas metades somam o tamanho inteiro. (Se o ponto começasse no alto da roda, todas as amostras seriam 0, porque no limite o começo importa, como a lição 4 mostrou. No laboratório, o tom sempre começa bem à direita.) Agora mexa no controle.',
          solved: st.phase === 'free' ? 'right' : null,
          onSolved: () => { st.phase = 'free'; st.f = 4000; render(); }, focusAfter: () => $('hum'),
        });
        K.ask(q1, {
          question: 'O seu colega sobe o tom de 1.000 Hz para 1.500 Hz. Onde o fantasma vai aparecer?',
          options: [['3000', '3.000 Hz'], ['5500', '5.500 Hz'], ['6500', '6.500 Hz'], ['7500', '7.500 Hz']], right: '6500',
          hints: {
            3000: 'Isso seria o dobro do tom, abaixo de 4.000 Hz. O fantasma mora acima de 4.000 Hz, e a reclamação dizia que ele anda para o outro lado.',
            5500: 'Conte os giros. A 16.000 amostras/s, 1.000 Hz gira 22,5° e o fantasma 157,5°, que juntos dão meia volta. Nessa linha, 1.500 Hz gira 33,75°. Quanto falta para 180°, e que tom gira tudo isso?',
            7500: 'Quando o tom subiu de 500 para 1.000 Hz, o fantasma desceu de 7.500 para 7.000 Hz. Aqui o tom sobe de novo.',
          },
          explain: 'Na linha de banda larga, 1.500 Hz gira 33,75° por amostra, então o fantasma gira o que falta para a meia volta, 146,25°, que é 6.500 Hz. O tom subiu 500 Hz e o fantasma desceu 500 Hz.',
          solved: st.phase !== 'q1' ? 'right' : null,
          onSolved: () => { st.phase = 'q2'; st.f = 1500; render(); ask2(); }, focusAfter: () => q2.querySelector('button'),
        });
        if (st.phase !== 'q1') ask2();
        return;
      }
      if (st.asked) { $('ask').replaceChildren(); return; }
      K.ask($('ask'), {
        question: 'Antes de montar qualquer coisa: sem filtro nenhum, alguém na banda larga faz um chiado em 5.500 Hz. Onde esse chiado vai parar na sua linha?',
        options: [['1500', 'Em 1.500 Hz'], ['2500', 'Em 2.500 Hz'], ['5500', 'Em 5.500 Hz, ainda um chiado'], ['gone', 'Em lugar nenhum: a sua linha não guarda isso']], right: '2500',
        hints: { 1500: 'A dobra é um espelho em 4.000 Hz, e não um deslocamento de 4.000 Hz para baixo. O tom de 6.000 Hz foi parar em 2.000 Hz.', 5500: 'A sua linha tira 8.000 amostras/s, então não guarda nenhum tom acima de 4.000 Hz. O chiado tem que cair em algum lugar abaixo.', gone: 'Jogar amostras fora não apaga um tom, porque as que ficam continuam balançando. O tom de 6.000 Hz chegou como 2.000 Hz em tamanho inteiro.' },
        explain: 'Fique com uma amostra sim, outra não, e 5.500 Hz gira 247,5° entre as que ficam, o mesmo lugar de 112,5° para trás: 2.500 Hz, em tamanho inteiro, espelhado em 4.000 Hz. Ele cai dentro da voz. Agora conserte os dois sentidos com os controles.',
        solved: st.asked ? 'right' : null,
        onSolved: () => { st.asked = true; render(); }, focusAfter: () => host.querySelector('[data-len="3"]'),
      });
    }

    if (!explore) {
      ['hum-control', 'pin', 'jump', 'key-explore'].forEach(k => { $(k).hidden = true; });
      ['task', 'dir', 'chain', 'len-control', 'key-fix', 'checks'].forEach(k => { $(k).hidden = false; });
    }
    buildAsks();

    $('hum').addEventListener('input', () => { st.f = Number($('hum').value); render(); });
    $('pin').addEventListener('click', () => { st.pinned = { f: st.f, tones: toneList(st.f) }; render(); });
    $('play').addEventListener('click', () => { if (audio.playing) audio.stop(); else { const [rate, fn] = renderAudio(); audio.play(rate, fn); } $('now').textContent = nowText(); });
    $('source').addEventListener('click', () => { st.source = !st.source; render(); });
    if (!explore) {
      host.querySelectorAll('[data-dir]').forEach(b => b.addEventListener('click', () => { st.dir = b.dataset.dir; render(); }));
      host.querySelectorAll('[data-len]').forEach(b => b.addEventListener('click', () => { st[st.dir].len = Number(b.dataset.len); render(); }));
      host.querySelectorAll('[data-place]').forEach(b => b.addEventListener('click', () => { st.down.place = b.dataset.place; render(); }));
    } else ['dir', 'len-control', 'place-control', 'key-fix', 'checks', 'task', 'chain'].forEach(k => $(k).remove());
    $('another').addEventListener('click', () => {
      audio.stop(); st.caseIx = (st.caseIx + 1) % CASES.length;
      Object.assign(st, { dir: 'up', up: { len: 0 }, down: { len: 0, place: 'after' }, solved: false, source: false });
      buildAsks(); render(); host.querySelector('[data-len="0"]').focus();
    });
    $('reset').addEventListener('click', () => {
      audio.stop();
      if (explore) Object.assign(st, { f: st.phase === 'free' ? 1000 : st.f, pinned: null, source: false });
      else Object.assign(st, { dir: 'up', up: { len: 0 }, down: { len: 0, place: 'after' }, source: false });
      render(); $('reset').focus();
    });
    render();
    return { stop: () => audio.stop() };
  }

  const act1 = mountBridge(document.getElementById('lab'), 'explore');
  document.getElementById('start-act2').addEventListener('click', () => {
    act1.stop();
    const mount = document.getElementById('act2-mount'), host = document.createElement('div');
    host.className = 'lab'; host.id = 'lab2';
    mount.replaceChildren(host);
    mountBridge(host, 'fix');
    host.querySelector('.k-ask button').focus();
  });
})();
