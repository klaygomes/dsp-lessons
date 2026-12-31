(() => {
  const K = window.Kit, FS = 8000, LIMIT = 4000, VOICE_TOP = 3400, PERIOD = 0.9, STOPS = 8;
  const { hz, MINUS } = K;
  const cosd = d => Math.cos(d * Math.PI / 180), sind = d => Math.sin(d * Math.PI / 180);
  const stored = f => { const m = ((f % FS) + FS) % FS; return m <= LIMIT ? m : FS - m; };
  const turnOf = f => 360 * f / FS;
  const degText = d => `${Number.isInteger(d) ? d : K.local(d.toFixed(1))}°`;
  const pctText = v => (v > 0 && v < 0.005 ? 'menos de 1%' : `${Math.round(v * 100)}%`);
  const joinList = items => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`);
  const num = v => (Math.abs(v) < 0.005 ? '0' : Math.abs(v - Math.round(v)) < 0.005 ? `${v < 0 ? MINUS : ''}${Math.abs(Math.round(v))}` : K.fmt(v));

  function fft(re, im, inverse) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = (inverse ? 2 : -2) * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang), half = len >> 1;
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let j = 0; j < half; j++) {
          const a = i + j, b = a + half, tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
          re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
          const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
        }
      }
    }
    if (inverse) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
  }
  const SLOPE = 600;
  const gainAt = (cut, f) => Math.max(0, Math.min(1, (cut + SLOPE - f) / (2 * SLOPE)));
  function shape(x, gainOf) {
    let n = 1; while (n < x.length) n <<= 1;
    const re = new Float64Array(n), im = new Float64Array(n);
    re.set(x); fft(re, im, false);
    for (let k = 0; k < n; k++) { const a = gainOf(Math.min(k, n - k) * FS / n); re[k] *= a; im[k] *= a; }
    fft(re, im, true);
    return Float32Array.from(re.subarray(0, x.length));
  }

  const RAW = K.wav(window.LESSON_CALL).subarray(0, Math.round(8.98 * FS));
  const VOICE = (() => { const v = shape(RAW, f => (f > VOICE_TOP ? 0 : 1)), peak = v.reduce((m, s) => Math.max(m, Math.abs(s)), 1e-6); return v.map(s => 0.5 * s / peak); })();
  const voiceCache = new Map();
  const voiceAt = c => { if (!voiceCache.has(c)) voiceCache.set(c, shape(VOICE, f => gainAt(c, f))); return voiceCache.get(c); };

  const CASES = [
    { text: 'Na linha: uma voz que vai até 3.400 Hz, o assobio de 5.000 Hz da clínica e o guincho de 4.600 Hz do ventilador. Coloque o filtro e depois deslize a frequência de corte. A tarefa está cumprida quando todos os aliases estiverem fora da faixa da voz, e a voz mantiver pelo menos 90% de cada tom até 3.400 Hz.',
      extra: [{ name: 'assobio', f: 5000, size: 0.25 }, { name: 'guincho', f: 4600, size: 0.12 }] },
    { text: 'Outra chamada: a voz, um bipe de 6.500 Hz de um pager na mesa de quem liga e um guincho de 4.700 Hz de outro ventilador cansado. O filtro e o teste são os mesmos: todos os aliases fora da faixa da voz, e cada tom da voz até 3.400 Hz mantido em 90% ou mais.',
      extra: [{ name: 'bipe do pager', f: 6500, size: 0.2 }, { name: 'guincho do ventilador', f: 4700, size: 0.12 }] },
    { text: 'Mais uma chamada: a voz, um apito de 7.000 Hz de uma televisão velha na sala e um piado de 5.400 Hz de um alarme de fumaça. O filtro e o teste são os mesmos: todos os aliases fora da faixa da voz, e cada tom da voz até 3.400 Hz mantido em 90% ou mais.',
      extra: [{ name: 'apito da televisão', f: 7000, size: 0.2 }, { name: 'piado do alarme', f: 5400, size: 0.15 }] },
  ];

  function arcPts(cx, cy, r0, r1, a0, a1) {
    const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) / 4)), pts = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, r = r0 + (r1 - r0) * i / n; pts.push([cx + r * cosd(a), cy - r * sind(a)]); }
    return pts;
  }

  function drawExplore(s, st) {
    const { pen, c, w, h } = s, wide = w >= 560;
    const R = wide ? Math.min(84, h / 2 - 60) : 78, cx = wide ? 116 : w / 2, cy = wide ? h / 2 - 2 : 104;
    const A = wide ? { x: 262, y: 26, w: w - 262 - 14, h: h - 70 } : { x: 34, y: 228, w: w - 46, h: h - 228 - 40 };
    const f = st.tone, turn = turnOf(f), sf = stored(f), back = f > LIMIT && f < FS;
    const anim = st.animating, phase = anim ? (st.t / PERIOD) % STOPS : STOPS - 1, upto = Math.floor(phase);
    pen.line([[cx - R, cy], [cx + R, cy]], c.soft, 1, [3, 4]);
    pen.line(arcPts(cx, cy, R, R, 0, 360), c.ink, 1.5);
    const labelled = new Set();
    for (let n = 0; n <= upto; n++) {
      const a = turn * n, x = cx + R * cosd(a), y = cy - R * sind(a), key = Math.round(((a % 360) + 360) % 360);
      pen.dot(x, y, 4, c.ink);
      if (!labelled.has(key)) { labelled.add(key); pen.text(String(n), cx + (R + 15) * cosd(a), cy - (R + 15) * sind(a) + 4, { color: c.soft, size: 11 }); }
    }
    const from = anim ? turn * upto : 0, to = anim ? turn * phase : turn;
    if (f > 0) {
      const laps = (to - from) / 360;
      pen.line(arcPts(cx, cy, R - 10, R - 10 - Math.min(laps, 2) * 8, from, to), c.soft, 1.2, [3, 3], 0.8);
      const shortTo = from + (back ? -(360 - (turn % 360)) : (turn % 360 === 0 ? 0 : turn % 360));
      if (!anim && f !== FS && f % FS !== 0) pen.line(arcPts(cx, cy, R - 26, R - 26, turn * 0, shortTo - from), c.accent, 2.2);
    }
    const ma = anim ? turn * phase : turn;
    pen.line([[cx, cy], [cx + R * cosd(ma), cy - R * sind(ma)]], c.soft, 1, [3, 3]);
    pen.ring(cx + R * cosd(ma), cy - R * sind(ma), 7, c.ink, 2);
    pen.text(anim ? `amostra ${upto}` : `${degText(turn)} por amostra`, cx, cy + R + 34, { color: c.ink, size: 12 });
    if (!anim && f > 0 && f % FS !== 0) pen.text(back ? `parece ${degText(360 - (turn % 360))} no sentido horário` : (turn % 360 === 180 ? 'bate e volta' : `caminho curto: ${degText(turn % 360)}`), cx, cy + R + 50, { color: c.accentInk, size: 11 });

    const X = n => A.x + (n + 0.3) / 8.6 * A.w, Y = v => A.y + A.h / 2 - v / 1.25 * A.h / 2;
    pen.line([[A.x, Y(0)], [A.x + A.w, Y(0)]], c.soft, 1);
    pen.text('1', A.x - 6, Y(1) + 4, { align: 'right', color: c.soft });
    pen.text(`${MINUS}1`, A.x - 6, Y(-1) + 4, { align: 'right', color: c.soft });
    const wave = (fq, from, to) => { const pts = [], m = Math.ceil(A.w / 1.5); for (let i = 0; i <= m; i++) { const t = from + (to - from) * i / m; pts.push([X(t), Y(cosd(turnOf(fq) * t))]); } return pts; };
    pen.line(wave(f, -0.3, 8.3), c.soft, 1.3, [5, 4]);
    if (st.pinned) {
      pen.line(wave(st.pinned.stored, -0.3, 8.3), c.input, 1.6, [6, 4]);
      for (let n = 0; n <= 8; n++) pen.ring(X(n), Y(cosd(turnOf(st.pinned.f) * n)), 7, c.input, 1.5);
    }
    pen.line(wave(sf, -0.3, 8.3), c.accent, 2.2);
    for (let n = 0; n <= 8; n++) {
      const v = cosd(turn * n), x = X(n);
      pen.line([[x, Y(0)], [x, Y(v)]], c.ink, 1.8); pen.dot(x, Y(v), 4.5, c.ink);
      pen.text(n === 0 ? 'n = 0' : String(n), x, A.y + A.h + 18, { color: c.soft, size: 10 });
    }
  }

  function drawFix(s, st, view) {
    const { pen, c, w, h } = s, narrow = w < 560;
    const top = 8, bh = 34, names = narrow ? ['mic.', 'amostr.', 'lista'] : ['microfone', 'amostrador', 'lista'];
    const bw = narrow ? (w - 24) / 5.2 : Math.min(130, w / 6);
    const boxes = [];
    const x0 = 8, gap = (w - 16 - 5 * bw) / 4;
    const order = ['mic', 'f1', 'sampler', 'f2', 'stores'];
    order.forEach((k, i) => boxes.push({ k, x: x0 + i * (bw + gap) }));
    boxes.forEach((b, i) => {
      const filled = (b.k === 'f1' && st.place === 'before') || (b.k === 'f2' && st.place === 'after');
      const label = b.k === 'mic' ? names[0] : b.k === 'sampler' ? names[1] : b.k === 'stores' ? names[2] : filled ? 'filtro' : '';
      if (b.k.startsWith('f') && !filled) pen.line([[b.x, top + bh / 2], [b.x + bw, top + bh / 2]], c.soft, 1.2);
      else {
        s.ctx.fillStyle = filled ? c.inputSoft : c.paper2; s.ctx.fillRect(b.x, top, bw, bh);
        s.ctx.strokeStyle = filled ? c.input : c.ink; s.ctx.lineWidth = 1.5; s.ctx.strokeRect(b.x + 0.5, top + 0.5, bw - 1, bh - 1);
        pen.text(label, b.x + bw / 2, top + bh / 2 + 4, { color: c.ink, size: narrow ? 11 : 13, font: 'body', weight: 600 });
      }
      if (i < boxes.length - 1) { const x1 = b.x + bw, x2 = boxes[i + 1].x; pen.line([[x1 + 2, top + bh / 2], [x2 - 4, top + bh / 2]], c.soft, 1.2); pen.line([[x2 - 8, top + bh / 2 - 4], [x2 - 3, top + bh / 2], [x2 - 8, top + bh / 2 + 4]], c.soft, 1.2); }
    });

    const FMAX = 7500;
    const P = { x: 14, w: w - 28 };
    const X = f => P.x + f / FMAX * P.w;
    const strip = (y, hh, title) => {
      pen.text(title, P.x, y - 8, { align: 'left', color: c.ink, size: 13, font: 'body', weight: 600 });
      pen.line([[P.x, y + hh], [P.x + P.w, y + hh]], c.soft, 1);
      pen.line([[X(LIMIT), y - 2], [X(LIMIT), y + hh]], c.soft, 1, [4, 4]);
      const ticks = narrow ? [0, 2000, 3000, 4000, 6000] : [0, 1000, 2000, 3000, 3400, 4000, 5000, 6000, 7000];
      ticks.forEach(f => pen.text(f === 0 ? '0' : hz(f), X(f), y + hh + 14, { color: c.soft, size: 10 }));
      return { y, hh, Y: v => y + hh - v * (hh - 8) };
    };
    const hh = narrow ? 78 : 72;
    const S1 = strip(top + bh + 34, hh, 'o som que chega ao amostrador');
    const S2 = strip(S1.y + hh + (narrow ? 64 : 50), hh, 'o que o telefone guarda');
    s.ctx.globalAlpha = 0.5; s.ctx.fillStyle = c.paper2; s.ctx.fillRect(X(LIMIT) + 1, S2.y, X(FMAX) - X(LIMIT) - 1, hh); s.ctx.globalAlpha = 1;
    pen.text(narrow ? 'nada aqui' : 'nada é guardado acima de 4.000 Hz', (X(LIMIT) + X(FMAX)) / 2, S2.Y(0.55), { color: c.soft, size: 10 });

    const voiceBand = (S, gf, lvl = 0.45) => {
      const pts = []; for (let f = 0; f <= VOICE_TOP; f += 25) pts.push([X(f), S.Y(lvl * gf(f))]);
      pts.push([X(VOICE_TOP), S.Y(0)]);
      s.ctx.fillStyle = c.paper2; s.ctx.beginPath(); s.ctx.moveTo(X(0), S.Y(0)); pts.forEach(([x, y]) => s.ctx.lineTo(x, y)); s.ctx.closePath(); s.ctx.fill();
      pen.line(pts, c.ink, 1.5);
    };
    const gBefore = f => (st.place === 'before' ? gainAt(st.cut, f) : 1), gAfter = f => (st.place === 'after' ? gainAt(st.cut, f) : 1);
    voiceBand(S1, gBefore);
    voiceBand(S2, f => gBefore(f) * gAfter(f));
    const spike = (S, f, v, color, label, ly, align = 'center') => {
      if (v > 0.005) { pen.line([[X(f), S.Y(0)], [X(f), S.Y(v)]], color, 3); pen.dot(X(f), S.Y(v), 3.5, color); }
      else pen.ring(X(f), S.Y(0) - 6, 5.5, c.soft, 1.2);
      if (label) {
        const lx = X(f) + (align === 'right' ? -4 : align === 'left' ? 4 : 0), ly2 = S.Y(Math.max(v, 0.12)) - ly;
        s.ctx.font = '400 10px "Geist Mono", ui-monospace, monospace'; const tw = s.ctx.measureText(label).width, x0 = align === 'right' ? lx - tw : align === 'left' ? lx : lx - tw / 2;
        pen.rect(x0 - 2, ly2 - 9, tw + 4, 12, c.paper);
      }
      if (label) pen.text(label, X(f) + (align === 'right' ? -4 : align === 'left' ? 4 : 0), S.Y(Math.max(v, 0.12)) - ly, { align, color: v > 0.005 ? (color === c.accent ? c.accentInk : c.ink) : c.soft, size: 10 });
    };
    const gain = (S, cut) => { pen.line([[X(0), S.Y(1)], [X(cut - SLOPE), S.Y(1)], [X(cut + SLOPE), S.Y(0)], [X(FMAX), S.Y(0)]], c.input, 2); pen.dot(X(cut), S.Y(0.5), 4, c.input); };
    if (st.place === 'before') gain(S1, st.cut);
    if (st.place === 'after') gain(S2, st.cut);
    view.extra.forEach(e => {
      const lowF = view.extra.every(o => o.f >= e.f), lowA = view.extra.every(o => o.alias >= e.alias), short = e.name.split(' ')[0];
      spike(S1, e.f, 0.8 * e.reach, c.ink, narrow ? '' : `${short} ${hz(e.f)}`, 8, lowF || X(e.f) + 90 > w ? 'right' : 'left');
      spike(S2, e.alias, 0.8 * e.kept, c.accent, narrow ? '' : `alias do ${short}`, 8, lowA ? 'right' : 'left');
    });
    if (narrow) {
      const by = arr => arr.slice().sort((a, b) => a[1] - b[1]).map(([n, f]) => `${n.split(' ')[0]} ${hz(f)}`).join(', ');
      pen.text(`tons verdadeiros: ${by(view.extra.map(e => [e.name, e.f]))} Hz`, P.x, S1.y + hh + 30, { align: 'left', color: c.soft, size: 10 });
      pen.text(`guardados em: ${by(view.extra.map(e => [e.name, e.alias]))} Hz`, P.x, S2.y + hh + 30, { align: 'left', color: c.soft, size: 10 });
    }
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('tone-lab').content.cloneNode(true));
    const spare = document.createElement('div'), uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`) || spare;
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore';
    (explore ? ['task', 'place', 'cut-control', 'meter2', 'key-fix', 'another'] : ['tone-control', 'play-true', 'freeze', 'pin', 'key-explore']).forEach(k => host.querySelector(`[data-k="${k}"]`).remove());
    const st = { tone: 5000, unlocked: false, pinned: null, t: 0, frozen: false, animating: false, place: 'none', cut: 4800, caseIx: 0, solved: false };

    function fixView() {
      const g = f => gainAt(st.cut, f);
      const extra = CASES[st.caseIx].extra.map(e => {
        const alias = stored(e.f), reach = st.place === 'before' ? g(e.f) : 1, kept = reach * (st.place === 'after' ? g(alias) : 1);
        return { ...e, alias, reach, kept };
      });
      const voiceKept = st.place === 'none' ? 1 : g(VOICE_TOP);
      const passesTo = st.place === 'before' ? st.cut + SLOPE : null, leakTop = st.cut + SLOPE - 0.01 * 2 * SLOPE;
      return { extra, voiceKept, passesTo, leaksIntoVoice: st.place === 'before' && leakTop > FS - VOICE_TOP, worst: Math.max(...extra.map(e => e.kept)) };
    }

    const stage = K.stage($('stage'), s => (explore ? drawExplore(s, st) : drawFix(s, st, fixView())), {
      height: w => (explore ? (w < 560 ? 400 : 290) : (w < 560 ? 350 : 300)),
    });
    const loop = K.loop(host, dt => { st.t += dt; stage.redraw(); });
    const syncLoop = () => {
      st.animating = explore && !st.frozen && !K.reduced.matches;
      if (st.animating) loop.start(); else loop.stop();
      $('freeze').setAttribute('aria-pressed', String(st.frozen)); $('freeze').textContent = st.frozen ? 'Girar a roda' : 'Congelar a roda';
      stage.redraw();
    };

    const trueAudio = K.player({ rate: 48000, gain: 0.3, onChange: () => updateAudioText() });
    const storeAudio = K.player({ rate: FS, gain: 0.3, onChange: () => updateAudioText() });
    const renderTrue = () => { const f = st.tone; return Float32Array.from({ length: 48000 }, (_, i) => (f === 0 ? 0 : 0.5 * Math.cos(2 * Math.PI * f * i / 48000))); };
    const renderStored = () => {
      if (explore) { const sf = stored(st.tone); return Float32Array.from({ length: FS }, (_, n) => (sf === 0 ? 0 : 0.5 * Math.cos(2 * Math.PI * st.tone * n / FS))); }
      const v = fixView(), voice = st.place === 'none' ? VOICE : voiceAt(st.cut), out = Float32Array.from(voice);
      v.extra.forEach(e => { if (e.kept > 0) for (let n = 0; n < out.length; n++) out[n] += e.kept * e.size * Math.cos(2 * Math.PI * e.f * n / FS); });
      const peak = out.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
      return peak > 1 ? out.map(x => x / peak) : out;
    };
    function updateAudioText() {
      $('play-true').textContent = trueAudio.playing ? 'Parar o tom verdadeiro' : 'Ouvir o tom verdadeiro';
      $('play').textContent = storeAudio.playing ? 'Parar' : 'Ouvir o que o telefone guarda';
      let t = 'Nada tocando.';
      if (trueAudio.playing) t = st.tone === 0 ? 'Tocando o tom verdadeiro: 0 Hz é uma constante, então não há nada para ouvir.' : `Tocando o tom verdadeiro, de ${hz(st.tone)} Hz, como o som na sala.`;
      if (storeAudio.playing) {
        if (explore) t = stored(st.tone) === 0 ? 'Tocando o que o telefone guarda: uma constante, 0 Hz, então não há nada para ouvir.' : `Tocando o que o telefone guarda, ${hz(stored(st.tone))} Hz, como a outra ponta toca.`;
        else t = `Tocando a chamada guardada: ${st.place === 'none' ? 'sem filtro' : `filtro ${st.place === 'before' ? 'antes' : 'depois'} do amostrador, frequência de corte em ${hz(st.cut)} Hz`}.`;
      }
      $('now').textContent = t;
    }

    function exploreWhy() {
      const f = st.tone, turn = turnOf(f), sf = stored(f);
      if (f === 0) return '0 Hz: o ponto nunca sai da direita, então toda amostra marca 1. O telefone guarda uma constante, 0 Hz: nada para ouvir.';
      if (f < LIMIT) return `A ${hz(f)} Hz, o ponto gira ${degText(turn)} por amostra, menos que meia volta. O caminho curto é o caminho de verdade, então o telefone guarda ${hz(f)} Hz, o próprio tom verdadeiro.`;
      if (f === LIMIT) return `A 4.000 Hz, o ponto gira exatamente 180° por amostra. Começando na direita, é um bate e volta: 1, ${MINUS}1, 1, ${MINUS}1. Um tom guardado não passa dessa velocidade, e aqui mora uma coisa esquisita. A gente vai olhar esse caso de perto mais adiante.`;
      if (f < FS) return `A ${hz(f)} Hz, o ponto gira ${degText(turn)} por amostra, mais que meia volta. Para quem olha uma vez por amostra, isso parece ${degText(360 - turn)} para trás, que é justamente o giro a ${hz(sf)} Hz. Então o telefone guarda ${hz(sf)} Hz, um tom que nunca entrou.`;
      return 'A 8.000 Hz, o ponto gira 360°, uma volta inteira: o ponto está de volta na direita toda vez que alguém olha, então toda amostra marca 1. Um tom verdadeiro de furar o ouvido, guardado como uma constante.';
    }
    function pinCompare() {
      const p = st.pinned, sf = stored(st.tone);
      if (p.f === st.tone) return `Você fixou ${hz(p.f)} Hz, guardado em ${hz(p.stored)} Hz. Agora mexa no controle e compare.`;
      const head = `Fixado: ${hz(p.f)} Hz, guardado em ${hz(p.stored)} Hz. Agora: ${hz(st.tone)} Hz, guardado em ${hz(sf)} Hz.`;
      if (p.stored === sf) return `${head} O tom guardado é o mesmo, então as amostras são exatamente as mesmas: cada ponto fica dentro de um anel azul, e nada na lista separa os dois tons verdadeiros.`;
      return `${head} Os tons guardados são diferentes, então as amostras também são: os pontos saem de dentro dos anéis azuis.`;
    }

    function fixMessage(v) {
      const ex = v.extra, names = joinList(ex.map(e => `o ${e.name}`)), voicePct = pctText(v.voiceKept);
      const aliasList = joinList(ex.map(e => `${hz(e.alias)} Hz`));
      const keptOnes = ex.filter(e => e.kept > 0.01);
      st.solved = false;
      if (st.place === 'none') return `Sem filtro. O telefone guarda ${joinList(ex.map(e => `o ${e.name} em ${hz(e.alias)} Hz`))}, os dois com força total, bem no meio dos tons da voz. Coloque um filtro no caminho.`;
      if (st.place === 'after') {
        const keptTxt = joinList(keptOnes.map(e => `o alias do ${e.name} em ${hz(e.alias)} Hz (${pctText(e.kept)})`));
        if (v.voiceKept >= 0.9) return `A voz mantém ${voicePct} do tom mais agudo dela, mas o telefone ainda guarda ${keptTxt}. Depois do amostrador, os aliases estão em ${aliasList}, no meio dos tons da voz, onde o seu filtro prometeu manter tudo.`;
        if (!keptOnes.length) return `Depois do amostrador, essa frequência de corte remove os dois aliases, mas o tom de 3.400 Hz da voz fica com só ${voicePct}. A essa altura os aliases estão em ${aliasList}, dentro da voz, então uma frequência de corte baixa o bastante para alcançar os dois come a voz também.`;
        return `Depois do amostrador, essa frequência de corte ainda deixa ${keptTxt}, e o tom de 3.400 Hz da voz fica com só ${voicePct}. Os aliases moram dentro da voz. Onde quer que você coloque a frequência de corte, perde voz, fica com alias, ou as duas coisas.`;
      }
      if (v.voiceKept < 0.9) return `Antes do amostrador, nada desta chamada se dobra para dentro da voz, mas o seu filtro começa a descer cedo demais e leva a voz junto: o tom de 3.400 Hz fica com só ${voicePct}. Aumente a frequência de corte.`;
      if (keptOnes.length) return `${keptOnes.map(e => `O ${e.name} de ${hz(e.f)} Hz ainda passa com ${pctText(e.kept)} e é guardado em ${hz(e.alias)} Hz, dentro da voz.`).join(' ')} Abaixe a frequência de corte.`;
      if (v.leaksIntoVoice) return `Nada desta chamada passa, mas a rampa do seu filtro ainda deixa passar tons verdadeiros até ${hz(v.passesTo)} Hz, e qualquer coisa entre 4.600 e ${hz(v.passesTo)} Hz se dobraria para dentro da faixa da voz, abaixo de 3.400 Hz. Abaixe um pouco a frequência de corte.`;
      st.solved = true;
      const tail = `a voz mantém ${voicePct} do tom mais agudo dela, e o que a rampa deixa passar acima de 4.000 Hz se dobra para cima de 3.400 Hz, fora da faixa da voz.`;
      if (st.caseIx === 0) return `Consertado. O filtro tira o assobio e o guincho antes do amostrador, enquanto eles ainda são 5.000 e 4.600 Hz, então o telefone não guarda nenhum dos dois aliases; ${tail} A clínica não ouve nada em 5.000 Hz, que é a verdade.`;
      return `Consertado. ${names[0].toUpperCase()}${names.slice(1)} somem antes de poderem se dobrar; ${tail}`;
    }

    const code = K.code($('code'), explore
      ? 'stored = [cos(2*pi*{f}*n/8000)\n          for n in range(9)]'
      : '{first}\n{second}');

    function render() {
      if (explore) {
        const f = st.tone, sf = stored(f);
        $('tone').value = f; $('tone-out').textContent = `${hz(f)} Hz`;
        code({ f });
        $('tone').disabled = !st.unlocked; $('pin').disabled = !st.unlocked;
        $('result').textContent = `Tom verdadeiro ${hz(f)} Hz · ${degText(turnOf(f))} por amostra · guardado em `;
        const sp = document.createElement('span'); sp.className = sf !== f ? 'changed' : ''; sp.textContent = `${hz(sf)} Hz`;
        $('result').append(sp);
        $('why').textContent = st.unlocked ? exploreWhy() : `${exploreWhy()} Responda às três perguntas acima para destravar o controle.`;
        K.meter($('meter'), sf, { max: LIMIT, text: `${hz(sf)} Hz` });
        $('compare').hidden = !st.pinned; $('key-pin').hidden = !st.pinned;
        if (st.pinned) $('compare').textContent = pinCompare();
        const list = Array.from({ length: 9 }, (_, n) => num(cosd(turnOf(f) * n))).join('; ');
        $('stage').setAttribute('aria-label', `À esquerda, a roda: A ${hz(f)} Hz, o ponto gira ${degText(turnOf(f))} por amostra. À direita, o tom verdadeiro com as nove amostras, ${list}, e o tom de ${hz(sf)} Hz que o telefone guarda passando por elas.`);
      } else {
        const v = fixView();
        $('task-text').textContent = CASES[st.caseIx].text;
        const call = `filter(${st.place === 'before' ? 'sound' : 'stored'}, cutoff=${st.cut})`;
        code(st.place === 'before' ? { first: `sound = ${call}`, second: 'stored = sample(sound)' }
          : st.place === 'after' ? { first: 'stored = sample(sound)', second: `stored = ${call}` }
          : { first: 'stored = sample(sound)', second: '# sem filtro' });
        host.querySelectorAll('[data-place]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.place === st.place)); b.disabled = !st.unlocked; });
        $('cut').value = st.cut; $('cut-out').textContent = `${hz(st.cut)} Hz`;
        $('cut').disabled = !st.unlocked || st.place === 'none';
        const place = st.place === 'none' ? 'Sem filtro' : `Filtro ${st.place === 'before' ? 'antes' : 'depois'} do amostrador, frequência de corte em ${hz(st.cut)} Hz`;
        $('result').textContent = `${place} · `;
        const sp = document.createElement('span'); sp.className = v.worst > 0.01 || v.voiceKept < 0.9 || v.leaksIntoVoice ? 'changed' : '';
        sp.textContent = `tom de 3.400 Hz da voz: ${pctText(v.voiceKept)} · ${v.extra.map(e => `alias do ${e.name}: ${pctText(e.kept)}`).join(' · ')}${v.passesTo ? ` · a rampa deixa passar um pouco até ${hz(v.passesTo)} Hz` : ''}`;
        $('result').append(sp);
        $('why').textContent = st.unlocked ? fixMessage(v) : 'Responda à pergunta acima para destravar o filtro.';
        K.meter($('meter'), v.worst, { max: 1 });
        K.meter($('meter2'), v.voiceKept, { max: 1 });
        $('another').hidden = !st.solved;
        if (st.solved && st.caseIx === 0) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
        $('stage').setAttribute('aria-label', `O caminho: microfone, ${st.place === 'before' ? 'filtro, ' : ''}amostrador, ${st.place === 'after' ? 'filtro, ' : ''}lista. Guardado: ${v.extra.map(e => `alias do ${e.name} em ${hz(e.alias)} Hz, ${pctText(e.kept)}`).join('; ')}; o tom de 3.400 Hz da voz em ${pctText(v.voiceKept)}.`);
      }
      stage.redraw();
      if (trueAudio.playing) trueAudio.refresh();
      if (storeAudio.playing) storeAudio.refresh();
      updateAudioText();
    }

    function buildAsks() {
      const root = $('ask');
      root.replaceChildren();
      if (explore) {
        const qs = [document.createElement('div'), document.createElement('div'), document.createElement('div')];
        root.append(qs[0]);
        const show = f => { st.tone = f; st.t = 0; render(); };
        const third = () => K.ask(qs[2], {
          question: 'A última: um tom verdadeiro de 7.800 Hz, um tiquinho menos que uma volta inteira por amostra. O que o telefone guarda?',
          options: [['7800', '7.800 Hz'], ['3800', '3.800 Hz'], ['200', '200 Hz, um ronco grave']], right: '200',
          hints: { 7800: 'A 7.800 Hz, o ponto gira 351° por amostra, bem mais que meia volta. O telefone não consegue guardar esse tom como ele é. Quanto falta para 351° completarem a volta?', 3800: 'A 3.800 Hz, o ponto gira 171°. A 7.800 Hz, o ponto gira 351°, só 9° a menos que uma volta inteira: que tom avança 9° por amostra?' },
          explain: 'A 7.800 Hz, o ponto gira 351°, 9° a menos que uma volta inteira, então isso parece 9° para trás: o giro de 200 Hz (9 ÷ 45 × 1.000), um ronco lento e grave. Agora o controle é seu. Arraste de 0 a 8.000 Hz, e o medidor mostra o tom guardado.',
          onSolved: () => { st.unlocked = true; show(7800); document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' })); }, focusAfter: () => ({ focus: () => $('tone').focus({ preventScroll: true }) }),
        });
        const second = () => K.ask(qs[1], {
          question: 'A próxima: um tom verdadeiro de 7.000 Hz é guardado como o quê?',
          options: [['7000', '7.000 Hz'], ['3000', '3.000 Hz'], ['1000', '1.000 Hz']], right: '1000',
          hints: { 7000: 'A 7.000 Hz, o ponto gira 315° por amostra, mais que meia volta. Quanto falta para completar a volta?', 3000: 'A 3.000 Hz, o ponto gira 135°. A 7.000 Hz, o ponto gira 315°, só 45° a menos que uma volta inteira: que tom avança 45° por amostra?' },
          explain: 'A 7.000 Hz, o ponto gira 315°, 45° a menos que uma volta inteira, então isso parece 45° para trás: o giro de 1.000 Hz.',
          onSolved: () => { show(7000); root.append(qs[2]); third(); }, focusAfter: () => qs[2].querySelector('button'),
        });
        K.ask(qs[0], {
          question: 'Antes de arrastar qualquer coisa: um tom verdadeiro de 4.500 Hz é guardado como o quê?',
          options: [['4500', '4.500 Hz'], ['3500', '3.500 Hz'], ['500', '500 Hz']], right: '3500',
          hints: { 4500: 'A 4.500 Hz, o ponto gira 202,5° por amostra, mais que meia volta. Será que uma amostra vê o ponto indo pelo caminho comprido?', 500: 'A 500 Hz, o ponto gira só 22,5°. A 4.500 Hz, o ponto gira 202,5°, 157,5° a menos que uma volta inteira: que tom avança 157,5° por amostra?' },
          explain: 'A 4.500 Hz, o ponto gira 202,5°, o que parece 157,5° para trás. 157,5° é o giro de 3.500 Hz (157,5 ÷ 45 × 1.000).',
          onSolved: () => { show(4500); root.append(qs[1]); second(); }, focusAfter: () => qs[1].querySelector('button'),
        });
        return;
      }
      if (st.caseIx !== 0) { st.unlocked = true; return; }
      K.ask(root, {
        question: 'Antes de mexer no filtro: digamos que o ventilador se gaste mais e o guincho suba para 4.900 Hz. Onde o telefone guardaria esse tom?',
        options: [['4900', '4.900 Hz, sem mudar'], ['3100', '3.100 Hz'], ['900', '900 Hz']], right: '3100',
        hints: { 4900: '4.900 Hz está acima do limite de Nyquist, então o telefone não consegue guardar esse tom como ele é. Quanto ele passa de 4.000 Hz?', 900: '900 Hz é quanto o guincho ficaria acima do limite de Nyquist. Dobre: ele cai essa mesma distância abaixo de 4.000 Hz.' },
        explain: '4.900 Hz está 900 acima do limite de Nyquist, então se dobra para 900 abaixo: 3.100 Hz, dentro da voz. O guincho de hoje, em 4.600 Hz, se dobra do mesmo jeito para 3.400 Hz, e o assobio para 3.000 Hz. Agora coloque o filtro.',
        onSolved: () => { st.unlocked = true; render(); },
        focusAfter: () => ({ focus: () => host.querySelector('[data-place="after"]').focus({ preventScroll: true }) }),
      });
    }

    if (!explore) {
      ['task', 'cut-control', 'place', 'meter2', 'key-fix'].forEach(k => { $(k).hidden = false; });
      $('meter-name').textContent = 'O que sobrou do alias mais forte'; $('meter-lo').textContent = '0%'; $('meter-hi').textContent = '100%';
    }
    if (K.reduced.matches) $('freeze').hidden = true;
    buildAsks();

    $('tone').addEventListener('input', () => { st.tone = Number($('tone').value); st.t = 0; render(); });
    $('pin').addEventListener('click', () => { st.pinned = { f: st.tone, stored: stored(st.tone) }; render(); });
    $('freeze').addEventListener('click', () => { st.frozen = !st.frozen; syncLoop(); });
    $('play-true').addEventListener('click', () => { if (trueAudio.playing) trueAudio.stop(); else { storeAudio.stop(); trueAudio.play(renderTrue); } });
    $('play').addEventListener('click', () => { if (storeAudio.playing) storeAudio.stop(); else { trueAudio.stop(); storeAudio.play(renderStored); } });
    host.querySelectorAll('[data-place]').forEach(b => b.addEventListener('click', () => { st.place = b.dataset.place; render(); }));
    $('cut').addEventListener('input', () => { st.cut = Number($('cut').value); render(); });
    $('another').addEventListener('click', () => {
      storeAudio.stop(); st.caseIx = (st.caseIx % (CASES.length - 1)) + 1;
      Object.assign(st, { place: 'none', cut: 4800, solved: false }); buildAsks(); render(); host.querySelector('[data-place="after"]').focus({ preventScroll: true }); $('task').scrollIntoView({ block: 'start' });
    });
    $('reset').addEventListener('click', () => {
      trueAudio.stop(); storeAudio.stop();
      if (explore) Object.assign(st, { tone: st.unlocked ? 5000 : st.tone, pinned: null, t: 0, frozen: false });
      else Object.assign(st, { place: 'none', cut: 4800, solved: false });
      syncLoop(); render(); $('reset').focus();
    });
    K.reduced.addEventListener('change', () => { $('freeze').hidden = K.reduced.matches; syncLoop(); });
    syncLoop();
    render();
    return { stop: () => { trueAudio.stop(); storeAudio.stop(); } };
  }

  const act1 = mount(document.getElementById('lab'), 'explore');
  document.getElementById('start-act2').addEventListener('click', () => {
    act1.stop();
    const holder = document.getElementById('act2-mount'), host = document.createElement('div');
    host.className = 'lab'; host.id = 'lab2';
    holder.replaceChildren(host);
    mount(host, 'fix');
    host.querySelector('.k-ask button').focus();
  });

  (() => {
    const host = document.getElementById('knife'), $ = k => host.querySelector(`[data-k="${k}"]`);
    const st = { deg: 0, found: new Set() };
    const value = n => cosd(180 * n + st.deg);
    const code = K.code($('code'), 'samples = [cos(pi*n + radians({deg}))\n           for n in range(4)]');
    const stage = K.stage($('stage'), s => {
      const { pen, c, w, h } = s, wide = w >= 560;
      const R = 56, cx = wide ? 126 : w / 2, cy = wide ? h / 2 : 92;
      const A = wide ? { x: 250, y: 30, w: w - 264, h: h - 70 } : { x: 28, y: 204, w: w - 40, h: h - 240 };
      pen.line(arcPts(cx, cy, R, R, 0, 360), c.ink, 1.5);
      pen.line([[cx - R - 10, cy], [cx + R + 10, cy]], c.soft, 1, [3, 4]);
      [['n = 0, 2', st.deg], ['n = 1, 3', st.deg + 180]].forEach(([label, a]) => {
        const x = cx + R * cosd(a), y = cy - R * sind(a);
        pen.line([[cx, cy], [x, y]], c.soft, 1, [3, 3]);
        pen.line([[x, y], [x, cy]], c.input, 1.5);
        pen.dot(x, y, 5, c.ink);
        pen.text(label, cx + (R + 12) * cosd(a), cy - (R + 16) * sind(a) + 4, { color: c.soft, size: 11, align: cosd(a) > 0.3 ? 'left' : cosd(a) < -0.3 ? 'right' : 'center' });
      });
      const X = n => A.x + (n + 0.3) / 3.6 * A.w, Y = v => A.y + A.h / 2 - v / 1.2 * A.h / 2;
      pen.line([[A.x, Y(0)], [A.x + A.w, Y(0)]], c.soft, 1);
      pen.text('1', A.x - 6, Y(1) + 4, { align: 'right', color: c.soft });
      pen.text(`${MINUS}1`, A.x - 6, Y(-1) + 4, { align: 'right', color: c.soft });
      const pts = [];
      for (let t = -0.3; t <= 3.3; t += 0.03) pts.push([X(t), Y(cosd(180 * t + st.deg))]);
      pen.line(pts, c.soft, 1.3, [5, 4]);
      for (let n = 0; n <= 3; n++) {
        pen.line([[X(n), Y(0)], [X(n), Y(value(n))]], c.ink, 1.8);
        pen.dot(X(n), Y(value(n)), 5, c.accent);
        pen.text(n === 0 ? 'n = 0' : String(n), X(n), A.y + A.h + 18, { color: c.soft, size: 11 });
      }
    }, { height: w => (w < 560 ? 380 : 230) });
    function render() {
      const size = Math.abs(cosd(st.deg)), near = v => (Math.abs(v) > 0.99 && Math.abs(v) < 0.99999 ? `${v < 0 ? MINUS : ''}${K.local(Math.abs(v).toFixed(3))}` : num(v));
      const list = [0, 1, 2, 3].map(n => near(value(n))).join(', ');
      const off = st.deg === 90 || st.deg === 270;
      if (off) st.found.add(st.deg);
      $('start').value = st.deg; $('start-out').textContent = `${st.deg}°`;
      code({ deg: st.deg });
      K.meter($('meter'), size, { max: 1, text: near(size) });
      const other = num(Math.max(...Array.from({ length: 8 }, (_, n) => Math.abs(cosd(135 * n + st.deg)))));
      let why;
      if (off) why = `Nada. O tom de 4.000 Hz continua com o mesmo volume, e a lista é só zeros: toda olhada pegou o ponto no meio do caminho.${st.found.size === 2 ? ' Você achou os dois pontos cegos.' : ' Tem mais um começo que faz isso.'}`;
      else if (st.deg % 180 === 0) why = 'Um bate e volta de tamanho cheio. Desta vez toda olhada pegou o ponto numa das pontas do balanço.';
      else why = `Um bate e volta de tamanho ${near(size)}. O tom não mudou, só o instante da primeira olhada do telefone. Você consegue zerar?`;
      $('result').textContent = `Guardado: ${list.split(', ').join('; ')}`;
      $('why').textContent = why;
      $('other').textContent = `Para comparar, um tom de 3.000 Hz que começa no mesmo ângulo ainda chega a ${other} em 8 amostras.`;
      $('stage').setAttribute('aria-label', `Um tom de 4.000 Hz cujo ponto começa em ${st.deg} graus. As amostras dele são ${list.split(', ').join('; ')}.`);
      stage.redraw();
    }
    $('start').addEventListener('input', () => { st.deg = Number($('start').value); render(); });
    render();
  })();
})();
