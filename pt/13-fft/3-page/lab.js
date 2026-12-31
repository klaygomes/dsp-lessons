(() => {
  const K = window.Kit, FS = 8000;
  const { fmt, MINUS } = K;
  const n0 = v => Math.round(v).toLocaleString('pt-BR');
  const ROWS = [697, 770, 852, 941], COLS = [1209, 1336, 1477, 1633], KEYS = ['123A', '456B', '789C', '*0#D'];
  const TONE = [1, 1, 0, -1, -1, -1, 0, 1], CLICK = [1, 2, 0, 1, -1, 0, 1, 0];

  function fftSplit(x, splits) {
    let mults = 0;
    const rec = (idx, s) => {
      const m = idx.length, re = new Float64Array(m), im = new Float64Array(m);
      if (m === 1) { re[0] = x[idx[0]]; return [re, im]; }
      if (s === 0) {
        for (let k = 0; k < m; k++) for (let n = 0; n < m; n++) { const a = -2 * Math.PI * k * n / m; re[k] += x[idx[n]] * Math.cos(a); im[k] += x[idx[n]] * Math.sin(a); mults += 2; }
        return [re, im];
      }
      const [er, ei] = rec(idx.filter((_, i) => i % 2 === 0), s - 1), [or, oi] = rec(idx.filter((_, i) => i % 2 === 1), s - 1), h = m / 2;
      for (let k = 0; k < h; k++) {
        const a = -2 * Math.PI * k / m, c = Math.cos(a), d = Math.sin(a), tr = or[k] * c - oi[k] * d, ti = or[k] * d + oi[k] * c;
        mults += 4;
        re[k] = er[k] + tr; im[k] = ei[k] + ti; re[k + h] = er[k] - tr; im[k + h] = ei[k] - ti;
      }
      return [re, im];
    };
    const [re, im] = rec([...Array(x.length).keys()], splits);
    return { re, im, mults };
  }
  function directBins(x, kmax) {
    const N = x.length, re = new Float64Array(kmax + 1), im = new Float64Array(kmax + 1);
    for (let k = 0; k <= kmax; k++) for (let n = 0; n < N; n++) { const a = -2 * Math.PI * k * n / N; re[k] += x[n] * Math.cos(a); im[k] += x[n] * Math.sin(a); }
    return { re, im, mults: 2 * (kmax + 1) * N };
  }
  function goertzel(x, k) {
    const N = x.length, c = 2 * Math.cos(2 * Math.PI * k / N); let s1 = 0, s2 = 0;
    for (let n = 0; n < N; n++) { const s = x[n] + c * s1 - s2; s2 = s1; s1 = s; }
    const a = -2 * Math.PI * k / N;
    return { re: s1 - Math.cos(a) * s2, im: -Math.sin(a) * s2, mults: N + 2 };
  }

  const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const len = a => Math.hypot(a[0], a[1]);
  const W8 = k => [Math.cos(-2 * Math.PI * k / 8), Math.sin(-2 * Math.PI * k / 8)];
  const snap = v => (Math.abs(v) < 0.005 ? 0 : v);
  function words(a) {
    const re = snap(a[0]), im = snap(a[1]);
    if (!re && !im) return '0';
    const h = re ? `${fmt(Math.abs(re))} ${re > 0 ? 'à direita' : 'à esquerda'}` : '', v = im ? `${fmt(Math.abs(im))} ${im > 0 ? 'para cima' : 'para baixo'}` : '';
    return [h, v].filter(Boolean).join(', ');
  }
  const same = (a, b) => Math.abs(a[0] - b[0]) < 0.005 && Math.abs(a[1] - b[1]) < 0.005;

  function arrowOn(s, x1, y1, x2, y2, color, width = 2, dash = [], alpha = 1) {
    const L = Math.hypot(x2 - x1, y2 - y1);
    if (L < 1.5) { s.pen.dot(x2, y2, 2.5, color, alpha); return; }
    const ux = (x2 - x1) / L, uy = (y2 - y1) / L, hd = Math.min(9, L * 0.45);
    s.pen.line([[x1, y1], [x2 - ux * hd * 0.7, y2 - uy * hd * 0.7]], color, width, dash, alpha);
    const ctx = s.ctx; ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.beginPath();
    ctx.moveTo(x2, y2); ctx.lineTo(x2 - ux * hd - uy * hd * 0.42, y2 - uy * hd + ux * hd * 0.42); ctx.lineTo(x2 - ux * hd + uy * hd * 0.42, y2 - uy * hd - ux * hd * 0.42);
    ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  }

  function act1() {
    const root = document.getElementById('lab'), $ = id => document.getElementById(`lab-${id}`);
    const st = { x: CLICK.slice(), k: 3, method: 0, pinned: null, solved: new Map(), matched: new Set(), missed: new Set(), move: null };
    const show = K.hold(root);
    const code = K.code($('code'), 'x = [{x}]\nk = {k}');
    const cells = [];
    for (let n = 0; n < 8; n++) {
      const lab = document.createElement('label'), inp = document.createElement('input');
      inp.type = 'text'; inp.inputMode = 'numeric'; inp.id = `lab-x${n}`; inp.setAttribute('aria-describedby', 'lab-err'); inp.autocomplete = 'off';
      lab.htmlFor = inp.id; lab.textContent = `x[${n}]`; lab.append(inp);
      inp.addEventListener('change', () => edit(n, inp));
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') edit(n, inp); });
      $('rec').append(lab); cells.push(inp);
    }
    function edit(n, inp) {
      const raw = inp.value.trim().replace(MINUS, '-').replace('−', '-');
      const v = Number(raw);
      if (raw === '' || !Number.isFinite(v) || !Number.isInteger(v) || v < -5 || v > 5) {
        inp.setAttribute('aria-invalid', 'true');
        $('err').textContent = `x[${n}] = “${inp.value}” não vale: use um número inteiro de ${MINUS}5 a 5. O valor continua ${fmtInt(st.x[n])}.`;
        inp.value = fmtInt(st.x[n]);
        return;
      }
      inp.removeAttribute('aria-invalid'); $('err').textContent = '';
      if (st.x[n] !== v) { st.x[n] = v; render(); }
    }
    const fmtInt = v => (v < 0 ? MINUS + Math.abs(v) : String(v));
    const caseKey = () => `${st.x.join(',')}|${st.k}`;

    const recKey = () => st.x.join(',');
    function parts(kk = st.k) {
      const ev = [0, 2, 4, 6].map(n => st.x[n]), od = [1, 3, 5, 7].map(n => st.x[n]);
      const dft4 = (v, k) => v.reduce((a, s, r) => add(a, [s * Math.cos(-2 * Math.PI * k * r / 4), s * Math.sin(-2 * Math.PI * k * r / 4)]), [0, 0]);
      const E = dft4(ev, kk), O = dft4(od, kk), WO = cmul(W8(kk), O);
      return { E, O, WO, Xk: add(E, WO), Xk4: sub(E, WO) };
    }
    function options(p) {
      const cands = [['right', p.Xk4], ['same', p.Xk], ['swap', sub(p.WO, p.E)], ['noturn', sub(p.E, p.O)]];
      const keep = [];
      cands.forEach(([id, v]) => { if (!keep.some(([, w]) => same(v, w))) keep.push([id, v]); });
      const h = [...caseKey()].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);
      return keep.map(([id, v], i) => [id, v, (i * 7 + h) % 11]).sort((a, b) => a[2] - b[2]).map(([id, v]) => [id, words(v)]);
    }

    const stage = K.stage($('stage'), s => {
      const { w, h, c, pen } = s, p = parts(), k = st.k, shown = st.solved.has(caseKey()) || len(p.WO) < 0.005;
      const narrow = w < 560, cw = (w - 64) / 8, R = Math.max(10, Math.min(18, cw / 2 - 6));
      const rowY = [30 + R, 30 + 3 * R + 26];
      pen.text(`bin ${k}`, 4, rowY[0] + 4, { align: 'left', color: c.ink, size: 13, font: 'body', weight: 600 });
      pen.text(`bin ${k + 4}`, 4, rowY[1] + 4, { align: 'left', color: c.accentInk, size: 13, font: 'body', weight: 600 });
      for (let n = 0; n < 8; n++) {
        const cx = 64 + cw * (n + 0.5);
        pen.text(n === 0 ? 'n = 0' : String(n), cx, 14, { color: c.soft, size: 10 });
        [k, k + 4].forEach((b, r) => {
          const ang = 45 * b * n * Math.PI / 180, cy = rowY[r];
          pen.ring(cx, cy, R, c.rule, 1);
          const flip = r === 1 && n % 2 === 1;
          arrowOn(s, cx, cy, cx + (R - 2) * Math.cos(ang), cy + (R - 2) * Math.sin(ang), r === 1 ? c.accent : c.ink, r === 1 ? 2 : 1.8, r === 1 ? [4, 2.5] : []);
        });
        pen.text(n % 2 ? 'oposta' : 'igual', cx, rowY[1] + R + 14, { color: n % 2 ? c.accentInk : c.soft, size: narrow ? 9 : 10 });
      }
      const top = rowY[1] + R + 30, panels = narrow ? [[0, top, w, 150], [0, top + 168, w / 2, 170], [w / 2, top + 168, w / 2, 170]] : [[0, top, w / 3, h - top - 4], [w / 3, top, w / 3, h - top - 4], [2 * w / 3, top, w / 3, h - top - 4]];
      const all = [p.E, p.O, p.WO, p.Xk, p.Xk4, ...(st.pinned ? [st.pinned.Xk, st.pinned.Xk4] : [])];
      const big = Math.max(1, ...all.map(len), len(p.E) + len(p.WO));
      const titles = ['parte par E', 'parte ímpar, antes e depois do giro', `bins: E + girada, E ${MINUS} girada`];
      panels.forEach(([x0, y0, pw, ph], i) => {
        const cx = x0 + pw / 2, cy = y0 + 18 + (ph - 18) / 2, sc = Math.min(pw / 2 - 14, (ph - 30) / 2) / big;
        pen.line([[x0 + 10, cy], [x0 + pw - 10, cy]], c.rule, 1); pen.line([[cx, y0 + 22], [cx, y0 + ph - 4]], c.rule, 1);
        pen.text(narrow && i === 2 ? `bins ${k} e ${k + 4}` : narrow && i === 1 ? 'parte ímpar girada' : titles[i], x0 + pw / 2, y0 + 12, { color: c.soft, size: 11 });
        const P = v => [cx + v[0] * sc, cy - v[1] * sc];
        if (i === 0) arrowOn(s, cx, cy, ...P(p.E), c.ink, 2.2);
        if (i === 1) { arrowOn(s, cx, cy, ...P(p.O), c.soft, 1.8, [1.5, 3]); arrowOn(s, cx, cy, ...P(p.WO), c.ink, 2.2); }
        if (i === 2) {
          const e = P(p.E);
          arrowOn(s, cx, cy, ...e, c.soft, 1.6);
          arrowOn(s, ...e, ...P(p.Xk), c.ink, 2.2);
          pen.dot(...P(p.Xk), 3.5, c.ink);
          if (shown) { arrowOn(s, ...e, ...P(p.Xk4), c.accent, 2.4, [6, 3]); pen.dot(...P(p.Xk4), 3.5, c.accent); }
          else pen.text('?', e[0] - 12, e[1] - 10, { color: c.accentInk, size: 16, weight: 600 });
          if (st.pinned) { s.ctx.setLineDash([3, 2.5]); [st.pinned.Xk, ...(st.pinned.shown ? [st.pinned.Xk4] : [])].forEach(v => pen.ring(...P(v), 7, c.input, 1.8)); s.ctx.setLineDash([]); }
        }
      });
    }, { height: w => (w < 560 ? 520 : 360) });

    $('ask').addEventListener('click', () => { if ($('ask').querySelector('.k-wrong')) st.missed.add(caseKey()); });

    function askMove() {
      const key = caseKey(), k = st.k;
      if (!st.matched.size || st.move?.counted || st.move?.key === key) return;
      const m = [1, 2, 3, 4, 5, 6, 7][[...key].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 3) % 7];
      const move = st.move = { key, counted: false }, even = m % 2 === 0;
      const why = even ? `x[${m}] é uma amostra par, então fica na parte par, que o bin ${k} e o bin ${k + 4} somam.` : `x[${m}] é uma amostra ímpar, então fica na parte ímpar, que o bin ${k} soma e o bin ${k + 4} subtrai.`;
      K.ask($('ask2'), {
        question: `Agora uma pergunta diferente. Se você somar 1 a x[${m}], o que acontece com os bins ${k} e ${k + 4}?`,
        options: [['same', 'Os dois mudam para o mesmo lado'], ['opposite', 'Eles mudam para lados opostos'], ['one', `Só o bin ${k} muda`], ['none', 'Nenhum dos dois muda']],
        right: even ? 'same' : 'opposite',
        hints: {
          same: why, opposite: why,
          one: `Toda amostra entra em todos os bins, então o bin ${k + 4} também sente a mudança.`,
          none: 'Uma amostra diferente dá uma seta diferente, e todo bin soma essa seta.',
        },
        explain: why,
        onSolved: how => { move.counted = !how && !$('ask2').querySelector('.k-wrong'); render(true); },
      });
    }

    const handEx = () => st.k === 1 && st.x.every((v, i) => v === TONE[i]);
    function render(keepAsk = false) {
      const p = parts(), key = caseKey(), deg = len(p.WO) < 0.005, shown = st.solved.has(key) || deg, k = st.k;
      cells.forEach((inp, n) => { inp.value = fmtInt(st.x[n]); });
      code({ x: st.x.join(', '), k });
      root.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.k) === k)));
      root.querySelectorAll('[data-splits]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.splits) === st.method)));
      const ask = $('ask');
      if (deg || st.solved.has(key)) show('first');
      if (deg) { ask.replaceChildren(); }
      else if (!keepAsk) {
        K.ask(ask, {
          question: `Parte par E: ${words(p.E)}. Parte ímpar girada: ${words(p.WO)}. O bin ${k} é a soma das duas, ${words(p.Xk)}. O bin ${k + 4} usa as mesmas duas partes. Quanto ele dá?`,
          options: options(p), right: 'right',
          hints: {
            same: `Esse é o próprio bin ${k}. No bin ${k + 4} as setas das amostras ímpares ficam invertidas, então a parte ímpar girada é subtraída em vez de somada.`,
            swap: 'Essa resposta inverte a parte par também. As setas das amostras pares são iguais nos dois bins, e só a parte ímpar troca mais por menos.',
            noturn: `Essa resposta subtrai a parte ímpar antes do giro extra. O bin ${k + 4} precisa da mesma parte ímpar girada que o bin ${k}.`,
          },
          explain: `Bin ${k + 4} = E ${MINUS} parte ímpar girada = ${words(p.Xk4)}, e a DFT simples concorda.`,
          solved: st.solved.get(key) || null,
          onSolved: how => { st.solved.set(key, how ? 'shown' : 'right'); if (!how && !st.missed.has(key) && !handEx()) st.matched.add(recKey()); render(true); },
        });
      }
      $('result').textContent = `E = ${words(p.E)} · ímpar girada = ${words(p.WO)} · bin ${k} = ${words(p.Xk)} · bin ${k + 4} = ${shown ? words(p.Xk4) : '?'}`;
      const speed = [`A roda do bin 0 não gira nunca, e a do bin 4 dá meia volta a cada amostra`, 'A cada amostra, a roda do bin 1 gira 45° para trás, e a do bin 5, 225°', 'A cada amostra, a roda do bin 2 gira 90° para trás, e a do bin 6, 270°', 'A cada amostra, a roda do bin 3 gira 135° para trás, e a do bin 7, 315°'][k];
      const extra = `${speed}. São 180° a mais, por isso as amostras pares concordam e as ímpares se invertem.`;
      const turnNote = k === 0 ? ' No bin 0 o giro extra é de 0°, então a parte ímpar entra sem girar.' : ` A parte ímpar recebe os ${45 * k}° extras para trás de uma vez só.`;
      $('why').textContent = deg
        ? `${extra} Aqui a parte ímpar girada é 0, então os bins ${k} e ${k + 4} são os dois iguais à parte par, ${words(p.E)}. Não há o que adivinhar: escolha outro bin ou mude a gravação.`
        : shown ? `${extra}${turnNote} O bin ${k} soma a parte ímpar girada a E, e o bin ${k + 4} subtrai: um giro só para dois bins.` : `${extra}${turnNote} Dê o seu palpite para o bin ${k + 4} ali em cima.`;
      const all = fftSplit(st.x, st.method), slow = fftSplit(st.x, 0);
      const diff = Math.max(...all.re.map((v, i) => Math.hypot(v - slow.re[i], all.im[i] - slow.im[i])));
      const open = kk => st.solved.has(`${recKey()}|${kk}`) || len(parts(kk).WO) < 0.005;
      const waiting = [0, 1, 2, 3].filter(kk => !open(kk)).flatMap(kk => [kk + 4, (4 - kk + 8) % 8]);
      const hide = i => i !== k && waiting.includes(i);
      const list = [...all.re].map((v, i) => (hide(i) ? '?' : words([v, all.im[i]]))).map((s, i) => `${i}: ${s}`).join(' · ');
      const held = waiting.some(i => i !== k) ? ' Os bins com ? estão esperando o seu palpite.' : '';
      $('bins').textContent = `${['DFT simples', 'Uma divisão', 'Divisão até o fim'][[0, 1, 3].indexOf(st.method)]}, ${all.mults} multiplicações. Bins ${list}. Maior diferença para a DFT simples: ${diff < 0.005 ? '0,00, só arredondamento' : fmt(diff)}.${held}`;
      askMove();
      const n = st.matched.size + (st.move?.counted ? 1 : 0);
      const note = handEx() ? ' Os bins 1 e 5 do tom cortado são o exemplo feito à mão no texto, então não contam aqui.' : st.matched.has(recKey()) ? ' Esta gravação já contou um acerto.' : '';
      $('count').textContent = n >= 3 ? 'Três de primeira: você já entendeu a borboleta. Pode continuar mexendo no laboratório.' : `Acertos de primeira: ${n} de 3. Para uma pergunta nova sobre os bins, mude uma amostra ou escolha uma gravação pronta.${note}`;
      $('key-pin').hidden = !st.pinned;
      $('compare').hidden = !st.pinned;
      if (st.pinned) {
        const pk = st.pinned;
        const both = pk.shown && shown, same2 = same(pk.Xk, p.Xk) && (!both || same(pk.Xk4, p.Xk4));
        $('compare').textContent = `Marcados (os anéis tracejados no quadro dos bins): bin ${pk.k} = ${words(pk.Xk)}, bin ${pk.k + 4} = ${pk.shown ? words(pk.Xk4) : '?'}. Agora: bin ${k} = ${words(p.Xk)}, bin ${k + 4} = ${shown ? words(p.Xk4) : '?'}. ${same2 ? (both ? 'Os mesmos dois bins.' : `O mesmo bin ${k}.`) : pk.k === k ? 'Os mesmos bins com outra gravação: as somas mudaram, mas a regra continua.' : 'Outro par de bins: as setas são outras, mas continua sendo somar e subtrair.'}`;
      }
      $('stage').setAttribute('aria-label', `Bin ${k} e bin ${k + 4}: as setas da roda de teste para as amostras de 0 a 7, as ímpares invertidas no bin ${k + 4}; parte par ${words(p.E)}, parte ímpar girada ${words(p.WO)}, bin ${k} ${words(p.Xk)}${shown ? `, bin ${k + 4} ${words(p.Xk4)}` : ''}.`);
      stage.redraw();
    }

    root.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { st.k = Number(b.dataset.k); render(); }));
    root.querySelectorAll('[data-splits]').forEach(b => b.addEventListener('click', () => { st.method = Number(b.dataset.splits); render(); }));
    root.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => {
      const pr = b.dataset.preset;
      st.x = pr === 'tone' ? TONE.slice() : pr === 'click' ? CLICK.slice() : Array.from({ length: 8 }, () => Math.floor(Math.random() * 7) - 3);
      cells.forEach(c => c.removeAttribute('aria-invalid')); $('err').textContent = '';
      render();
    }));
    $('pin').addEventListener('click', () => { const p = parts(); st.pinned = { k: st.k, Xk: p.Xk, Xk4: p.Xk4, shown: st.solved.has(caseKey()) || len(p.WO) < 0.005 }; render(); });
    $('reset').addEventListener('click', () => {
      Object.assign(st, { x: CLICK.slice(), k: 3, method: 0, pinned: null });
      cells.forEach(c => c.removeAttribute('aria-invalid')); $('err').textContent = '';
      render(); $('reset').focus();
    });
    render();
  }

  act1();

  const CASES = [
    { rate: 1000000, text: 'A sua linha, ao vivo. Alguém está digitando um código de quatro dígitos. O chip faz cerca de 1.000.000 de multiplicações por segundo, ou seja, 25.625 por bloco de 205 amostras e 32.000 por bloco de 256. Faça o detector dar conta.' },
    { rate: 400000, text: 'Uma central mais antiga entra na rede, e o chip dela faz 400.000 multiplicações por segundo. O detector e o cliente são os mesmos: faça dar conta aqui também.' },
    { rate: 250000, text: 'Numa central rural, o chip é compartilhado com um cancelador de eco, e sobram para o detector 250.000 multiplicações por segundo. Faça o detector dar conta.' },
    { rate: 1600000, text: 'Uma central mais nova tem um chip mais rápido, de 1.600.000 multiplicações por segundo. Qual é o mínimo de divisões de que ele precisa?' },
    { rate: 180000, text: 'Um chipzinho reserva tem 180.000 multiplicações por segundo para o detector. Faça dar conta.' },
  ];
  const PRESS = 0.15, GAP = 0.3, LEAD = 0.2, CALL = 1.5;
  const binOf = (f, N) => Math.round(f * N / FS);

  function makeCall() {
    const digits = Array.from({ length: 4 }, () => '0123456789'[Math.floor(Math.random() * 10)]);
    const x = new Float32Array(Math.round(CALL * FS));
    digits.forEach((d, i) => {
      const r = KEYS.findIndex(s => s.includes(d)), c = KEYS[r].indexOf(d), p1 = Math.random() * 2 * Math.PI, p2 = Math.random() * 2 * Math.PI;
      const t0 = Math.round((LEAD + i * GAP) * FS), t1 = t0 + Math.round(PRESS * FS);
      for (let n = t0; n < t1; n++) x[n] = Math.cos(2 * Math.PI * ROWS[r] * (n - t0) / FS + p1) + Math.cos(2 * Math.PI * COLS[c] * (n - t0) / FS + p2);
    });
    return { digits, x };
  }

  function cost(N, splits, method) {
    if (method === 'goertzel') return 8 * (N + 2);
    if (N === 205) return 2 * 103 * 205;
    const m = 256 >> splits;
    return (m > 1 ? (2 ** splits) * 2 * m * m : 0) + splits * 512;
  }
  const minSplits = budget => [0, 1, 2, 3, 4, 5, 6, 7, 8].find(s => cost(256, s, 'dft') <= budget);

  function detect(call, N, splits, method, rate) {
    const p = cost(N, splits, method) / rate, T = N / FS, events = [];
    let finish = 0, prev = null, last = null;
    for (let b = 0; (b + 1) * N <= call.x.length; b++) {
      const blk = Array.from(call.x.subarray(b * N, (b + 1) * N));
      let mag;
      if (method === 'goertzel') {
        const res = [...ROWS, ...COLS].map(f => goertzel(blk, binOf(f, N)));
        mag = i => Math.hypot(res[i].re, res[i].im);
      } else {
        const r = N === 205 ? directBins(blk, 102) : fftSplit(blk, splits);
        mag = i => { const k = binOf([...ROWS, ...COLS][i], N); return Math.hypot(r.re[k], r.im[k]); };
      }
      const pct = [0, 1, 2, 3, 4, 5, 6, 7].map(i => mag(i) / (N / 2));
      const rr = [0, 1, 2, 3].filter(i => pct[i] >= 0.25), cc = [0, 1, 2, 3].filter(i => pct[4 + i] >= 0.25);
      const key = rr.length === 1 && cc.length === 1 ? KEYS[rr[0]][cc[0]] : null;
      const end = (b + 1) * T;
      finish = Math.max(finish, end) + p;
      if (key && key !== prev) { events.push({ key, at: finish, block: end, delay: finish - end }); last = { key, pct, r: rr[0], c: cc[0] }; }
      else if (key && last && pct[last.r] + pct[4 + last.c] > last.pct[last.r] + last.pct[4 + last.c]) last.pct = pct;
      prev = key;
    }
    return { events, p, T, last, behindPerMin: Math.max(0, p / T - 1) * 60 };
  }

  function act2(host) {
    host.replaceChildren(document.getElementById('act2-lab').content.cloneNode(true));
    const $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = `lab2-${el.dataset.k}`; });
    const st = { caseIx: 0, N: 205, splits: 0, method: 'dft', solved: false, everSolved: false, call: makeCall(), guessed: false };
    let result = null;

    const budgetOf = N => CASES[st.caseIx].rate * N / FS;
    const LOGMIN = Math.log10(1000), LOGMAX = Math.log10(140000);
    const pos = v => Math.max(0, Math.min(1, (Math.log10(Math.max(v, 1000)) - LOGMIN) / (LOGMAX - LOGMIN)));

    const code = K.code($('code'), 'N = {n}\nSPLITS = {s}');

    const stage = K.stage($('stage'), s => {
      const { w, h, c, pen } = s;
      if (!result) return;
      const x0 = 70, x1 = w - 30, rows = [40, 104];
      const ev = result.events, lastT = Math.max(CALL + 0.3, ...ev.map(e => e.at + 0.2));
      const tmax = Math.min(Math.max(2, Math.ceil(lastT * 2) / 2), 8), X = t => x0 + Math.min(t, tmax) / tmax * (x1 - x0);
      pen.text('quem liga', 4, rows[0] + 4, { align: 'left', color: c.ink, size: 12, font: 'body', weight: 600 });
      pen.text('detector', 4, rows[1] + 4, { align: 'left', color: c.ink, size: 12, font: 'body', weight: 600 });
      pen.line([[x0, h - 34], [x1, h - 34]], c.soft, 1);
      for (let t = 0; t <= tmax + 1e-9; t += tmax > 4 ? 1 : 0.5) { pen.line([[X(t), h - 38], [X(t), h - 30]], c.soft, 1); pen.text(t === 0 ? '0 s' : t.toLocaleString('pt-BR'), X(t), h - 16, { color: c.soft, size: 10 }); }
      pen.text('segundos de ligação', x1, h - 2, { align: 'right', color: c.soft, size: 10 });
      const bw = Math.max(14, X(PRESS) - X(0));
      st.call.digits.forEach((d, i) => {
        const t0 = LEAD + i * GAP;
        pen.rect(X(t0), rows[0] - 12, X(t0 + PRESS) - X(t0), 24, c.paper2);
        s.ctx.strokeStyle = c.ink; s.ctx.lineWidth = 1.5; s.ctx.strokeRect(X(t0) + 0.5, rows[0] - 11.5, X(t0 + PRESS) - X(t0) - 1, 23);
        pen.text(d, (X(t0) + X(t0 + PRESS)) / 2, rows[0] + 5, { color: c.ink, size: 13, weight: 500 });
      });
      ev.forEach((e, i) => {
        const press = LEAD + i * GAP, late = e.delay > result.T + 1e-6, beyond = e.at > tmax;
        const xl = Math.min(X(e.at), x1 + 30 - bw), xd = xl + bw / 2;
        pen.line([[X(press + PRESS / 2), rows[0] + 13], [xl, rows[1] - 13]], late ? c.accent : c.ink, 1.2, late ? [4, 3] : [], 0.8);
        pen.rect(xl, rows[1] - 12, bw, 24, late ? c.accentSoft : c.paper2);
        s.ctx.strokeStyle = late ? c.accent : c.ink; s.ctx.lineWidth = late ? 2 : 1.5; s.ctx.setLineDash(late ? [4, 3] : []); s.ctx.strokeRect(xl + 0.5, rows[1] - 11.5, bw - 1, 23); s.ctx.setLineDash([]);
        pen.text(e.key, xd, rows[1] + 5, { color: late ? c.accentInk : c.ink, size: 13, weight: 500 });
        if (late) pen.text(beyond ? `${fmt(e.at, 1)} s →` : `+${fmt(e.at - press - PRESS, 1)} s`, xd, rows[1] + 26, { color: c.accentInk, size: 10 });
      });
      if (s.playhead !== undefined) pen.line([[X(s.playhead), 18], [X(s.playhead), h - 34]], c.input, 2);
    }, { height: w => (w < 560 ? 190 : 170) });

    function render() {
      const budget = budgetOf(st.N), m = cost(st.N, st.splits, st.method), fits = m <= budget + 1e-9;
      result = detect(st.call, st.N, st.splits, st.method, CASES[st.caseIx].rate);
      $('task-text').textContent = CASES[st.caseIx].text;
      code({ n: st.N, s: st.N === 256 && st.method === 'dft' ? st.splits : 0 });
      host.querySelectorAll('[data-n]').forEach(b => { b.setAttribute('aria-pressed', String(Number(b.dataset.n) === st.N)); });
      host.querySelectorAll('[data-method]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.method === st.method)));
      askSplits();
      const canSplit = st.guessed && st.N === 256 && st.method === 'dft';
      $('split').disabled = !canSplit || st.splits >= 8; $('join').disabled = !canSplit || st.splits <= 0;
      $('splits-out').textContent = st.N === 256 && st.method === 'dft' ? `${st.splits} (${2 ** st.splits} DFT${st.splits ? 's' : ''} de ${256 >> st.splits})` : '0';
      $('split-note').textContent = st.method === 'goertzel' ? 'Goertzel roda um filtro por bin, então não há o que dividir.' : st.N === 205 ? '205 = 5 × 41 não se divide ao meio.' : !st.guessed ? 'Responda primeiro a pergunta acima.' : st.splits === 8 ? 'Até o fim: só restam borboletas.' : '';
      const meter = $('meter');
      meter.querySelector('.fill').style.width = `${pos(m) * 100}%`;
      meter.dataset.fits = String(fits);
      meter.querySelector('.budget').style.left = `${pos(budget) * 100}%`;
      meter.querySelector('output').textContent = `${n0(m)} de ${n0(budget)}${fits ? ': dentro do orçamento ✓' : ': acima do orçamento ✗'}`;
      $('landings').textContent = st.N === 256 ? 'Com 256 amostras, os oito tons do teclado continuam em oito bins diferentes, com um bin vazio entre os vizinhos.' : '';
      $('meter-label').textContent = `Multiplicações por bloco de ${st.N} amostras (escala log). Marca tracejada: o orçamento.`;
      $('why').textContent = feedback(m, budget, fits);
      $('methods').hidden = !st.everSolved;
      const lastPress = result.last;
      $('matches').textContent = lastPress ? `Último dígito, ${lastPress.key}: os dois bins dele marcam ${Math.round(lastPress.pct[lastPress.r] * 100)}% e ${Math.round(lastPress.pct[4 + lastPress.c] * 100)}%, e a nota de corte é 25%.` : '';
      $('stage').setAttribute('aria-label', `Linha do tempo: quem liga aperta ${st.call.digits.join(' ')}; o detector avisa ${result.events.map(e => `${e.key} em ${fmt(e.at, 2)} s`).join(', ')}.`);
      $('another').hidden = !st.solved;
      $('another').textContent = st.caseIx === CASES.length - 1 ? 'Voltar para a sua linha' : 'Testar outra central';
      $('now').textContent = nowText();
      stage.redraw();
      if (audio.playing) audio.refresh();
    }

    function feedback(m, budget, fits) {
      const over = m - budget, perMin = n0(Math.max(0, m / budget - 1) * 60), story = st.caseIx === 0;
      const need = minSplits(budget);
      st.solved = false;
      if (st.method === 'goertzel') {
        if (!fits) return `${n0(m)} por bloco passa do orçamento de ${n0(budget)}.`;
        return `${n0(m)} por bloco, bem abaixo de ${n0(budget)}, e os dígitos aparecem ao vivo. Mas oito filtros só leem oito bins. Eles não enxergam a energia que uma voz tem no resto da faixa, então não conseguem rejeitar uma voz que imita uma tecla. A sua linha precisa de todos os bins para essa checagem, por isso fica com a FFT. (O laboratório só mostra a leitura das teclas.)`;
      }
      if (st.N === 205) return `São ${n0(m)} por bloco contra ${n0(budget)}, ${Math.round((m / budget - 1) * 100)}% a mais. Cada segundo de som leva ${fmt(m / budget, 2)} s para ser processado, então o detector atrasa mais ${perMin} segundos a cada minuto de ligação, e os dígitos aparecem tarde. Além disso, 205 = 5 × 41 não se divide ao meio nem uma vez.`;
      if (!fits) {
        const head = st.splits === 0 ? `${n0(m)} por bloco, pior que com 205, porque esta DFT simples calcula todos os 256 bins.` : st.splits === 1 ? `Uma divisão: duas DFTs de 128 mais 128 borboletas, ${n0(m)} por bloco.` : `${st.splits} divisões: ${n0(m)} por bloco.`;
        return `${head} São ${n0(over)} acima do orçamento de ${n0(budget)}, então o detector atrasa mais ${perMin} segundos a cada minuto de ligação.`;
      }
      st.solved = true;
      const spare = `abaixo do orçamento de ${n0(budget)}, e ainda sobram ${n0(budget - m)}`;
      const extra = st.splits > need ? ` Com ${need} ${need > 1 ? 'divisões' : 'divisão'} a conta já cabia, e cada divisão a mais deixa o bloco ainda mais barato.` : st.splits < 8 ? ' Se você dividir mais, fica ainda mais barato.' : '';
      if (story && !st.everSolved) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      st.everSolved = true;
      if (story) return `Consertado. São ${n0(m)} multiplicações por bloco, ${spare}. Cada bloco fica pronto antes de o próximo chegar, e o código do cliente, ${st.call.digits.join(' ')}, aparece enquanto é digitado.${extra} Aperte Tocar a ligação para ouvir o bipe de cada dígito logo depois da tecla.`;
      return `Consertado nesta central: ${n0(m)} por bloco, ${spare}. Os dígitos ${st.call.digits.join(' ')} aparecem ao vivo.${extra}`;
    }

    function nowText() {
      if (!audio.playing) return '';
      const late = result.events.some(e => e.delay > result.T + 1e-6);
      return `Tocando as teclas e os bipes do detector: ${late ? 'os bipes ficam cada vez mais atrasados em relação às teclas' : 'cada bipe vem logo depois da sua tecla'}.`;
    }

    function render8k() {
      const lastT = Math.max(CALL, ...result.events.map(e => e.at + 0.2)), total = Math.min(Math.ceil(lastT * FS), 12 * FS);
      const y = new Float32Array(total);
      for (let n = 0; n < Math.min(total, st.call.x.length); n++) y[n] = 0.4 * st.call.x[n];
      result.events.forEach(e => {
        const t0 = Math.round(e.at * FS);
        for (let n = 0; n < 320 && t0 + n < total; n++) y[t0 + n] += 0.5 * Math.sin(2 * Math.PI * 3000 * n / FS) * Math.exp(-n / 90);
      });
      return y;
    }
    const audio = K.player({ rate: FS, gain: 0.3, onChange: on => { $('play').textContent = on ? 'Parar' : 'Tocar a ligação'; $('now').textContent = nowText(); if (on) loop.start(); else { loop.stop(); delete stage.playhead; stage.redraw(); } } });
    const loop = K.loop(host, () => {
      if (!audio.playing) return;
      stage.playhead = (audio.ctx.currentTime - audio.startedAt) % audio.duration;
      stage.redraw();
    });

    function askSplits() {
      if (st.guessed || st.N !== 256 || st.method !== 'dft' || $('ask').querySelector('[data-q="splits"]')) return;
      const b = budgetOf(256), need = minSplits(b), lo = Math.max(0, Math.min(need - 1 - (st.caseIx % 2), 5));
      const q = document.createElement('div'); q.dataset.q = 'splits'; $('ask').append(q);
      const say = v => `${v} ${v === 1 ? 'divisão' : 'divisões'}`;
      K.ask(q, {
        question: `Agora o bloco tem 256 amostras e o orçamento é de ${n0(b)} por bloco. Antes de dividir: com quantas divisões o detector cabe no orçamento?`,
        options: [lo, lo + 1, lo + 2, lo + 3].map(v => [String(v), say(v)]), right: String(need),
        hints: Object.fromEntries([lo, lo + 1, lo + 2, lo + 3].filter(v => v !== need).map(v => [String(v), v < need
          ? `Faça a conta: com ${say(v)} ainda sobra DFT simples demais, e o total não cabe em ${n0(b)}.`
          : `Com ${say(v)} cabe, mas veja se menos que isso não bastaria.`])),
        explain: `Com ${say(need)} são ${n0(cost(256, need, 'dft'))} por bloco, abaixo de ${n0(b)}, enquanto com ${say(need - 1)} ainda são ${n0(cost(256, need - 1, 'dft'))}. Agora aperte Dividir de novo.`,
        onSolved: () => { st.guessed = true; render(); }, focusAfter: () => $('split'),
      });
    }

    function buildAsk() {
      $('ask').replaceChildren();
      st.guessed = false;
    }

    host.querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', () => { st.N = Number(b.dataset.n); if (st.N === 205) st.splits = 0; render(); }));
    host.querySelectorAll('[data-method]').forEach(b => b.addEventListener('click', () => { st.method = b.dataset.method; render(); }));
    $('split').addEventListener('click', () => { st.splits = Math.min(8, st.splits + 1); render(); if ($('split').disabled) $('join').focus(); });
    $('join').addEventListener('click', () => { st.splits = Math.max(0, st.splits - 1); render(); if ($('join').disabled) $('split').focus(); });
    $('play').addEventListener('click', () => (audio.playing ? audio.stop() : audio.play(render8k)));
    $('another').addEventListener('click', () => {
      audio.stop();
      Object.assign(st, { caseIx: (st.caseIx + 1) % CASES.length, N: 205, splits: 0, method: 'dft', solved: false, call: makeCall() });
      buildAsk(); render(); host.querySelector('[data-n="256"]').focus();
    });
    $('reset').addEventListener('click', () => {
      audio.stop();
      Object.assign(st, { N: 205, splits: 0, method: 'dft', solved: false });
      render(); $('reset').focus();
    });
    buildAsk();
    render();
    return { stop: () => audio.stop() };
  }

  document.getElementById('start-act2').addEventListener('click', () => {
    const mount = document.getElementById('act2-mount'), host = document.createElement('div');
    host.className = 'lab'; host.id = 'lab2';
    const h = document.createElement('h3'); h.textContent = 'Laboratório: faça o detector dar conta';
    mount.replaceChildren(host);
    act2(host);
    host.prepend(h);
    host.querySelector('[data-n="256"]').focus();
  });
})();
