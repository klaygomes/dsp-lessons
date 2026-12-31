(() => {
  const K = window.Kit, FS = 8000, TAU = 2 * Math.PI;
  const { fmt, hz } = K;
  const VOICE_LO = 300, VOICE_HI = 3400, START_ZERO = 2000, LOCK_HZ = 20;
  const pctText = v => (v > 0 && v < 0.005 ? 'under 1%' : v >= 10 ? 'over 1,000%' : `${hz(Math.round(v * 100))}%`);
  const voiceText = v => (v >= 10 ? 'over 1,000%' : `${hz(Math.floor(v * 100 + 1e-9))}%`);
  const degText = d => `${Number(d.toFixed(2))}°`;
  const omega = f => TAU * f / FS;
  const at = (P, r, th) => [P.cx + r * P.R * Math.cos(th), P.cy - r * P.R * Math.sin(th)];

  const VOICE = K.wav(window.LESSON_CALL);
  const VOICE_PEAK = VOICE.reduce((m, s) => Math.max(m, Math.abs(s)), 1e-6);

  const avgGain = f => { const g = Math.abs(Math.cos(omega(f) / 2)); return g < 1e-9 ? 0 : g; };

  function notch(zeroHz, r) {
    const th = omega(zeroHz), c = Math.cos(th);
    const raw = f => {
      const w = omega(f), x = Math.cos(w), y = Math.sin(w);
      const d = (px, py) => Math.hypot(x - px, y - py);
      const top = d(c, Math.sin(th)) * d(c, -Math.sin(th));
      const bottom = r > 0 ? d(r * c, r * Math.sin(th)) * d(r * c, -r * Math.sin(th)) : 1;
      return top / Math.max(bottom, 1e-12);
    };
    let peak = 0;
    for (let f = 0; f <= 4000; f += 5) peak = Math.max(peak, raw(f));
    const ref = raw(0), known = ref > 1e-9;
    const gain = f => raw(f) / ref;
    let sum = 0, n = 0;
    if (known) for (let f = VOICE_LO; f <= VOICE_HI; f += 10) { sum += gain(f); n++; }
    return { gain, known, voice: known ? sum / n : NaN, b: [1 / peak, -2 * c / peak, 1 / peak], a: [1, -2 * r * c, r * r], stable: r < 1 };
  }

  function runFilter(x, b, a) {
    const y = new Float32Array(x.length);
    for (let i = 0; i < x.length; i++) {
      let acc = 0;
      for (let k = 0; k < b.length; k++) if (i >= k) acc += b[k] * x[i - k];
      for (let k = 1; k < a.length; k++) if (i >= k) acc -= a[k] * y[i - k];
      y[i] = acc;
    }
    return y;
  }

  function call(whineHz) {
    const n = VOICE.length + FS / 2, x = new Float32Array(n);
    for (let i = 0; i < n; i++) x[i] = (i < VOICE.length ? 0.55 * VOICE[i] / VOICE_PEAK : 0) + 0.16 * Math.cos(omega(whineHz) * i);
    return x;
  }

  function newWhine(avoid) {
    let f;
    do { f = 2230 + 10 * Math.floor(Math.random() * 115); } while (f % 100 === 0 || Math.abs(f - avoid) < 400);
    return f;
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('filter-lab').content.cloneNode(true));
    host.dataset.mode = mode;
    const uid = `${host.id}-`;
    const $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore';
    const state = explore
      ? { revealed: false, tone: 2000, pinned: null, filter: true }
      : { unlocked: false, heard: false, poleAsked: false, poleReady: false, zero: START_ZERO, r: 0, whine: newWhine(START_ZERO), solved: false, everSolved: false, filter: true };
    const code = K.code($('code'), explore
      ? ['tone = {tone}  # Hz', 'step = 360 * tone / 8000  # degrees', 'out[n] = (x[n] + x[n - 1]) / 2']
      : ['a = {a}  # zeros at {hz} Hz', 'r = {r}      # pole radius', 'g = {g}   # 0 Hz at 100%',
        'out[n] = g*(x[n] + a*x[n-1] + x[n-2])', '         - r*a*out[n-1]', '         - r*r*out[n-2]']);
    const zeroAt = () => (!explore && Math.abs(state.zero - state.whine) <= LOCK_HZ ? state.whine : state.zero);

    const layout = (w, h) => {
      if (w < 560) {
        const R = Math.min(w * 0.3, 104);
        return { circle: { cx: w / 2, cy: 30 + R, R }, chart: { x0: 46, x1: w - 22, y0: 2 * R + 96, y1: h - 40 } };
      }
      const R = Math.min(h * 0.36, 104);
      return { circle: { cx: 52 + R, cy: h / 2 + 4, R }, chart: { x0: 2 * R + 150, x1: w - 24, y0: 30, y1: h - 40 } };
    };

    function drawChart(s, C, gain, { unstable = false, mark = null, pin = null, whine = null, zero = null, hidden = false } = {}) {
      const { pen, c } = s, X = f => C.x0 + f / 4000 * (C.x1 - C.x0), Y = g => C.y1 - g * (C.y1 - C.y0);
      const note = (t, color) => {
        const x = (C.x0 + C.x1) / 2, y = (C.y0 + C.y1) / 2;
        s.ctx.font = '400 12px "Geist Mono", ui-monospace, monospace';
        const wd = s.ctx.measureText(t).width;
        pen.rect(x - wd / 2 - 8, y - 15, wd + 16, 22, c.paper);
        pen.text(t, x, y, { color, size: 12 });
      };
      if (!explore) {
        pen.rect(X(VOICE_LO), C.y0, X(VOICE_HI) - X(VOICE_LO), C.y1 - C.y0, c.paper2);
      }
      [0, 0.5, 1].forEach(g => { pen.line([[C.x0, Y(g)], [C.x1, Y(g)]], c.rule, 1); pen.text(`${g * 100}%`, C.x0 - 8, Y(g) + 4, { align: 'right', color: c.soft }); });
      pen.line([[C.x0, C.y1], [C.x1, C.y1]], c.soft, 1);
      [0, 1000, 2000, 3000, 4000].forEach(f => pen.text(f ? hz(f) : '0', X(f), C.y1 + 16, { color: c.soft, size: 10 }));
      pen.text('tone, Hz', C.x1, C.y1 + 32, { align: 'right', color: c.soft, size: 10 });
      if (whine !== null) pen.line([[X(whine), C.y1], [X(whine), C.y0 + 22]], c.soft, 3);
      const whineLabel = () => {
        if (whine === null) return;
        s.ctx.font = '400 10px "Geist Mono", ui-monospace, monospace';
        const wd = s.ctx.measureText('whine').width;
        pen.rect(X(whine) - wd / 2 - 3, C.y0 + 7, wd + 6, 12, c.paper);
        pen.text('whine', X(whine), C.y0 + 16, { color: c.soft, size: 10 });
      };
      if (zero !== null) pen.line([[X(zero), C.y1 + 1], [X(zero), C.y1 - 9]], c.input, 3);
      if (hidden) { note('the curve appears after your guess', c.soft); whineLabel(); return; }
      if (unstable) { note(state.r > 1 ? 'unstable: no gain to draw' : 'poles on the rim: not safe to run', c.accentInk); whineLabel(); return; }
      if (gain === null) { note('0 Hz removed: nothing to compare with', c.accentInk); whineLabel(); return; }
      const runs = [];
      let run = null, prev = null;
      for (let i = 0; i <= 800; i++) {
        const f = 4000 * i / 800, g = gain(f), p = [X(f), Y(Math.min(g, 1))], over = g > 1.005;
        if (!run || run.over !== over) { runs.push(run = { over, pts: prev ? [prev] : [] }); }
        run.pts.push(p); prev = p;
      }
      runs.forEach(r => pen.line(r.pts, c.ink, 2, r.over ? [4, 4] : []));
      whineLabel();
      if (!explore && (C.x1 - C.x0 > 420 || !runs.some(r => r.over))) pen.text('voice tones', X(VOICE_LO), C.y0 - 8, { align: 'left', color: c.soft, size: 10 });
      if (runs.some(r => r.over)) pen.text('dashed: above 100%, louder than 0 Hz', C.x1, C.y0 - 8, { align: 'right', color: c.soft, size: 10 });
      if (pin !== null) { pen.line([[X(pin), C.y1], [X(pin), Y(gain(pin))]], c.input, 1.5, [4, 4]); pen.ring(X(pin), Y(gain(pin)), 5, c.input, 2); }
      if (mark !== null) pen.dot(X(mark), Y(gain(mark)), 5.5, c.accent);
    }

    function drawRim(s, P, mirror) {
      const { ctx, pen, c } = s;
      pen.line([[P.cx - P.R, P.cy], [P.cx + P.R, P.cy]], c.soft, 1);
      ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5; ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(P.cx, P.cy, P.R, Math.PI, 2 * Math.PI); ctx.stroke();
      ctx.strokeStyle = mirror ? c.soft : c.ink; ctx.setLineDash(mirror ? [1, 4] : []);
      ctx.beginPath(); ctx.arc(P.cx, P.cy, P.R, 0, Math.PI); ctx.stroke(); ctx.setLineDash([]);
      pen.text('0 Hz', P.cx + P.R + 5, P.cy + 15, { align: 'left', color: c.soft, size: 10 });
      pen.text('4,000 Hz', P.cx - P.R - 5, P.cy + 15, { align: 'right', color: c.soft, size: 10 });
      pen.text('2,000 Hz', P.cx, P.cy - P.R - 10, { color: c.soft, size: 10 });
    }

    function drawExplore(s) {
      const { pen, c, w, h } = s, L = layout(w, h), P = L.circle;
      drawRim(s, P, false);
      const w0 = omega(state.tone), [ox, oy] = at(P, 1, 0), [fx, fy] = at(P, 1, w0);
      const m = Math.cos(w0 / 2), [mx, my] = at(P, Math.abs(m), m >= 0 ? w0 / 2 : w0 / 2 + Math.PI);
      if (state.revealed) {
        pen.line([[fx, fy], [ox, oy]], c.ink, 1.4);
        pen.line([[P.cx, P.cy], [mx, my]], c.accent, 2);
        pen.dot(mx, my, 5.5, c.accent);
        pen.text(`${fmt(Math.abs(m))} from the center`, P.cx, P.cy + P.R + 22, { color: c.accentInk, size: 12 });
      }
      pen.ring(ox, oy, 6, c.ink, 2);
      pen.dot(fx, fy, 6.5, c.input);
      drawChart(s, L.chart, avgGain, { hidden: !state.revealed, mark: state.tone, pin: state.pinned });
    }

    function drawFix(s) {
      const { pen, c, w, h } = s, L = layout(w, h), P = L.circle, F = notch(zeroAt(), state.r), th = omega(zeroAt());
      drawRim(s, P, true);
      if (state.r > 0) {
        pen.line([[P.cx, P.cy], at(P, Math.max(state.r, 1), th)], c.rule, 1, [3, 4]);
        [th, -th].forEach((t, i) => { const [x, y] = at(P, state.r, t); const k = 6; pen.line([[x - k, y - k], [x + k, y + k]], c.input, 2.5, [], i ? 0.55 : 1); pen.line([[x - k, y + k], [x + k, y - k]], c.input, 2.5, [], i ? 0.55 : 1); });
      }
      [th, -th].forEach((t, i) => { const [x, y] = at(P, 1, t); s.ctx.globalAlpha = i ? 0.55 : 1; pen.ring(x, y, 7, c.input, 2.5); s.ctx.globalAlpha = 1; });
      const caption = [state.solved ? `whine ${hz(state.whine)} Hz` : '', state.r > 0 ? `poles at r ${state.r.toFixed(2)}` : ''].filter(Boolean).join(' · ');
      if (caption) pen.text(caption, P.cx, P.cy + P.R + 22, { color: c.ink, size: 11 });
      drawChart(s, L.chart, F.known ? F.gain : null, { hidden: !state.unlocked, unstable: !F.stable, whine: state.heard ? state.whine : null, zero: zeroAt() });
    }

    const stage = K.stage($('stage'), s => (explore ? drawExplore(s) : drawFix(s)), { height: w => (w < 560 ? 500 : 280) });

    function exploreWhy() {
      const f = state.tone, d = 360 * f / FS, m = avgGain(f);
      if (f === 0) return 'A 0 Hz tone is a constant, 1, 1, 1. Both dots sit on the same spot, so every average is 1. All of it passes.';
      if (f === 4000) return 'Your whine. The two dots sit 180° apart, on opposite sides. Halfway between them is the center, so the tone is removed.';
      const base = `The two dots sit ${degText(d)} apart. The halfway point is ${fmt(m)} from the center and ${degText(d / 2)} behind the fresh dot: ${pctText(m)} passes.`;
      if (f <= 1000) return `${base} A slow tone hardly moves between samples, so the average hardly touches it.`;
      if (f >= 3500) return `${base} The dots are nearly opposite, and the halfway point is falling into the center.`;
      return base;
    }

    const offChart = F => F.stable && F.known && Math.max(F.gain(state.whine), F.voice) > 2;

    function fixMessage(F) {
      if (!state.unlocked) return 'Answer the question above first, then you can move the zero pair.';
      if (offChart(F)) return `Your zeros weaken 0 Hz a lot, and every tone is measured against 0 Hz. That’s why the shares come out above 100%. Move the zeros toward the whine.${state.heard ? '' : ' Play the call: once you’ve heard it, the frequency meter marks the whine.'}`;
      if (!F.stable) return state.r > 1
        ? `Poles at ${state.r.toFixed(2)}, outside the circle: whatever is left of a sound grows about ${state.r.toFixed(2)} times with each sample. The filter blows up. Pull them back inside.`
        : 'Poles exactly on the circle land on the zeros. On paper they cancel: a stable filter that does nothing. The loop in your program still sits on the rim, and it never forgets a thing. Pull them inside.';
      if (!F.known) return 'Your zeros sit on 0 Hz, so 0 Hz is removed and there’s nothing left to compare with. The whine isn’t down there.';
      const whine = F.gain(state.whine);
      const listen = state.heard ? '' : ' Play the call: once you’ve heard it, the frequency meter marks the whine.';
      if (whine >= 0.005) {
        if (whine > 1.005) return `The whine is still there, and it passes ${pctText(whine)}: more than 0 Hz, which now sits nearer your zeros than the whine does.${listen}`;
        if (state.r > 0) return `The whine is still there: ${pctText(whine)} passes. Poles can’t remove a tone. Only a zero on its address can.${listen}`;
        return `The whine is still there: ${pctText(whine)} passes.${listen}`;
      }
      const at = `your zero pair is on ${hz(zeroAt())} Hz`;
      if (F.voice < 0.9) {
        if (state.r === 0) return state.poleReady
          ? `The whine is gone: ${at}. The voice keeps only ${voiceText(F.voice)}. Now move the poles out from the center, beside the zeros.`
          : `The whine is gone: ${at}. But the voice keeps only ${voiceText(F.voice)}, sock and all. One more question before you get the poles.`;
        if (state.r < 0.7) return `No whine, and the voice is up to ${voiceText(F.voice)}. This far from the rim, a pole is too far from its zero to make up for it.`;
        return `The voice keeps ${voiceText(F.voice)}, and you need 90%. Tones near the whine still feel the zeros more than the poles.`;
      }
      return `Fixed! The whine at ${hz(state.whine)} Hz passes 0%, and the voice keeps ${voiceText(F.voice)}. The poles are at ${state.r.toFixed(2)}, inside the circle, so nothing keeps ringing.`;
    }

    function nowText() {
      const off = state.filter ? '' : explore ? ' Filter off changes only the sound: the wheel, the meter and the curve still show the average.' : ' Filter off changes only the sound: the meters and the curve still show your filter.';
      const route = state.filter ? (explore ? 'through the average' : 'through your filter') : 'with the filter off';
      if (!audio.playing) return (explore ? `Not playing. Play runs the call, plus a tone at the slider’s pitch, ${route}.` : `Not playing. Play runs the call, whine and all, ${route}.`) + off;
      return (explore ? `Playing the call with a ${hz(state.tone)} Hz tone, ${route}.` : `Playing the call with the whine, ${route}.`) + off;
    }

    function render8k() {
      const x = call(explore ? state.tone : state.whine);
      if (!state.filter) return x;
      if (explore) return runFilter(x, [0.5, 0.5], [1]);
      const F = notch(zeroAt(), state.r);
      return runFilter(x, F.b, F.a);
    }
    const audio = K.player({ rate: FS, gain: 0.3, onChange: on => { $('play').textContent = on ? 'Stop' : 'Play the call'; $('now').textContent = nowText(); } });

    function render() {
      if (explore) {
        $('tone').value = state.tone; $('tone-out').textContent = `${hz(state.tone)} Hz`;
        code({ tone: state.tone });
        $('tone').disabled = !state.revealed; $('pin').disabled = !state.revealed;
        const g = avgGain(state.tone);
        $('result').replaceChildren(`Tone ${hz(state.tone)} Hz · `);
        if (state.revealed) {
          const sp = document.createElement('span'); sp.className = g < 0.995 ? 'changed' : ''; sp.textContent = state.tone === 4000 ? 'passes 0%, removed' : `passes ${pctText(g)}`;
          $('result').append(sp);
          $('why').textContent = exploreWhy();
          K.meter($('meter-a'), g, { max: 1 });
        } else {
          $('result').append('passes ?');
          $('why').textContent = 'Guess first. Then the halfway point, the meter and the curve show up.';
          K.meter($('meter-a'), 0, { max: 1, known: false });
        }
        $('key-mid').hidden = !state.revealed;
        $('compare').hidden = state.pinned === null;
        if (state.pinned !== null) {
          const p = state.pinned, f = state.tone;
          $('compare').textContent = p === f ? `Pinned ${hz(p)} Hz. Move the slider to compare.`
            : `Pinned ${hz(p)} Hz passes ${pctText(avgGain(p))}; now ${hz(f)} Hz passes ${pctText(avgGain(f))}. ${hz(Math.max(p, f))} Hz turns further per sample, so its two dots sit further apart and their midpoint lands closer to the center.`;
        }
        $('key-pin').hidden = state.pinned === null;
        $('stage').setAttribute('aria-label', state.revealed
          ? `The wheel at ${hz(state.tone)} Hz: the fresh dot, the dot one sample before, and their midpoint ${fmt(avgGain(state.tone))} from the center. Beside it, the share each tone passes, from 100% at 0 Hz down to 0% at 4,000 Hz.`
          : `The wheel at ${hz(state.tone)} Hz: the fresh dot and the dot one sample before.`);
      } else {
        const F = notch(zeroAt(), state.r), locked = zeroAt() === state.whine;
        $('zero').value = state.zero; $('zero-out').textContent = locked ? `${hz(zeroAt())} Hz, locked onto the whine` : `${hz(state.zero)} Hz`;
        if (document.activeElement !== $('zero-typed')) $('zero-typed').value = String(zeroAt());
        $('zero').setAttribute('aria-valuetext', $('zero-out').textContent);
        $('pole').value = state.r;
        const a = -2 * Math.cos(omega(zeroAt())), r = state.r;
        code({ a: fmt(a, 3).replace('−', '-'), hz: hz(zeroAt()), r: r.toFixed(2), g: 2 + a > 1e-9 ? ((1 + r * a + r * r) / (2 + a)).toFixed(3) : 'undefined' });
        $('pole-out').textContent = state.r === 0 ? (state.poleReady ? '0 (no poles)' : '0 (no poles yet)') : `${state.r.toFixed(2)}${state.r > 1 ? ' (outside the circle)' : state.r === 1 ? ' (on the circle)' : ''}`;
        ['zero', 'zero-typed', 'play'].forEach(k => { $(k).disabled = !state.unlocked; });
        $('pole').disabled = !state.unlocked || !state.poleReady;
        $('key-pole').hidden = state.r === 0;
        $('key-spike').hidden = !state.heard;
        if (state.unlocked && F.stable && F.known && F.gain(state.whine) < 0.005 && !state.poleAsked) askPoles();
        const msg = fixMessage(F);
        const solvedNow = state.unlocked && F.stable && F.known && F.gain(state.whine) < 0.005 && F.voice >= 0.9;
        state.solved = solvedNow;
        if (!state.unlocked) {
          $('result').textContent = 'Whine passes ? · voice keeps ?';
          K.meter($('meter-a'), 0, { max: 1, known: false }); K.meter($('meter-b'), 0, { max: 1, known: false });
        } else if (!F.stable) {
          $('result').replaceChildren('Filter: ');
          const sp = document.createElement('span'); sp.className = 'changed'; sp.textContent = state.r > 1 ? 'unstable, it blows up' : 'poles on the rim, not safe to run';
          $('result').append(sp);
          const why = state.r > 1 ? 'unstable' : 'on the rim';
          K.meter($('meter-a'), 0, { max: 1, text: why }); K.meter($('meter-b'), 0, { max: 1, text: why });
        } else if (!F.known) {
          $('result').replaceChildren('Zeros on 0 Hz · ');
          const sp = document.createElement('span'); sp.className = 'changed'; sp.textContent = 'nothing to compare with';
          $('result').append(sp);
          K.meter($('meter-a'), 0, { max: 1, known: false }); K.meter($('meter-b'), 0, { max: 1, known: false });
        } else if (offChart(F)) {
          $('result').replaceChildren(`Zeros ${hz(zeroAt())} Hz · `);
          const sp = document.createElement('span'); sp.className = 'changed'; sp.textContent = '0 Hz nearly gone, shares off the chart';
          $('result').append(sp);
          K.meter($('meter-a'), 1, { max: 1, text: 'off the chart' }); K.meter($('meter-b'), 1, { max: 1, text: 'off the chart' });
        } else {
          const wv = F.gain(state.whine);
          $('result').replaceChildren(`Zeros ${hz(zeroAt())} Hz · poles ${state.r ? state.r.toFixed(2) : 'none'} · whine passes `);
          const a = document.createElement('span'); a.className = wv >= 0.005 ? 'changed' : ''; a.textContent = pctText(wv);
          const b = document.createElement('span'); b.className = F.voice < 0.9 ? 'changed' : ''; b.textContent = voiceText(F.voice);
          $('result').append(a, ' · voice keeps ', b);
          K.meter($('meter-a'), wv, { max: 1, text: wv < 0.005 ? '0%' : wv > 1 ? `${pctText(wv)}, past the bar` : pctText(wv) });
          K.meter($('meter-b'), F.voice, { max: 1, text: F.voice > 1 ? `${voiceText(F.voice)}, past the bar` : voiceText(F.voice) });
        }
        $('why').textContent = msg;
        $('another').hidden = !solvedNow;
        if (solvedNow && !state.everSolved) { state.everSolved = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' })); }
        $('stage').setAttribute('aria-label', `The unit circle with your zero pair at ${hz(zeroAt())} Hz${state.r ? ` and poles at radius ${state.r.toFixed(2)}` : ''}.${state.unlocked ? ` Beside it, how much each tone passes compared with 0 Hz, with the voice tones shaded${state.heard ? ' and the whine marked on the frequency meter' : ''}.` : ' The curve beside it appears after your answer.'}`);
      }
      $('filter').setAttribute('aria-pressed', String(state.filter));
      $('filter').textContent = state.filter ? 'Filter on' : 'Filter off';
      stage.redraw();
      if (audio.playing) {
        if (!explore && state.filter && state.r >= 1) { audio.stop(); $('now').textContent = 'Stopped: a loop on the rim or outside it isn’t safe to play. Pull the poles back inside the circle.'; }
        else audio.refresh();
      } else $('now').textContent = nowText();
    }

    function setZero(v) { state.zero = Math.max(0, Math.min(4000, v)); render(); }

    function askPoles() {
      state.poleAsked = true;
      $('ask-poles').hidden = false;
      K.ask($('ask-poles'), {
        question: 'Next come the poles, moving from the center out toward the rim, each beside its zero. What does the voice meter do on the way?',
        options: [['rise', 'It rises'], ['fall', 'It falls further'], ['same', 'It stays put']], right: 'rise',
        hints: { fall: 'A pole is on the bottom of the fraction. Does dividing by a short distance make a tone quieter or louder?', same: 'Every tone has a distance to the poles, not only the whine. What happens to the fraction for a tone near the whine?' },
        explain: 'Near the rim, a pole sits almost on top of its zero. A tone away from the whine finds the two distances nearly equal, and they cancel. Now move the poles.',
        onSolved: () => { state.poleReady = true; render(); }, focusAfter: () => $('pole'),
      });
    }

    if (explore) {
      K.ask($('ask'), {
        question: 'Place your bet. A 2,000 Hz tone goes through the average. How much of it passes?',
        options: [['50', 'About 50%'], ['71', 'About 71%'], ['95', 'About 95%']], right: '71',
        hints: { 50: '2,000 is halfway to 4,000, so it’s a fair hunch. But the dots are a quarter turn apart. Is the point between them halfway to the center?', 95: 'The average is gentle with slow tones. At 90° per sample, though, the two dots are far apart. Can the point between them stay near the rim?' },
        explain: 'The two dots are a quarter turn apart, so the point between them is 0.71 from the center: 71% passes. Now sweep the slider from 0 to 4,000 Hz.',
        reveal: 'Skip: show me',
        onSolved: () => { state.revealed = true; render(); }, focusAfter: () => $('tone'),
      });
    } else {
      $('task').hidden = false;
      $('task-text').textContent = 'The test line. Within 20 Hz of the whine, the zero pair locks on. Every share is compared with 0 Hz.';
      ['tone-control', 'pin', 'jump', 'key-explore'].forEach(k => { $(k).hidden = true; });
      ['zero-control', 'pole-control', 'key-fix', 'meter-b'].forEach(k => { $(k).hidden = false; });
      $('meter-a-label').textContent = 'Whine: share that passes (done at 0%)';
      $('play').disabled = true;
      K.ask($('ask'), {
        question: 'Before you touch anything: suppose your zero pair is already right on the whine, with no poles. What would the voice meter read?',
        options: [['most', 'Above 90%'], ['less', 'Well under 90%'], ['none', 'About 0%']], right: 'less',
        hints: { most: 'One whine, one tone gone, the rest untouched? Remember the sock. A zero drags down its neighbors too.', none: 'Only tones near a zero are close to nothing. What about the ones far around the circle?' },
        explain: 'A zero pair drags down every tone near it, so the voice goes dull, like the sock ticket. The zero pair is yours: play the call, find the whine, and hear how dull.',
        onSolved: () => { state.unlocked = true; render(); }, focusAfter: () => $('play'),
      });
    }

    $('tone').addEventListener('input', () => { state.tone = Number($('tone').value); render(); });
    $('pin').addEventListener('click', () => { state.pinned = state.tone; render(); });
    $('zero').addEventListener('input', () => { $('zero-msg').textContent = ''; $('zero-msg').className = ''; setZero(Number($('zero').value)); });
    $('zero-typed').addEventListener('change', () => {
      const raw = $('zero-typed').value.replace(/[,\s]/g, ''), v = Number(raw);
      if (!/^\d+$/.test(raw) || v > 4000) {
        $('zero-msg').textContent = 'Type a whole number of hertz, from 0 to 4,000.'; $('zero-msg').className = 'bad';
        $('zero-typed').value = String(state.zero); return;
      }
      setZero(v);
      $('zero-msg').textContent = zeroAt() === state.whine ? `Zero pair locked onto the whine at ${hz(zeroAt())} Hz.` : `Zero pair moved to ${hz(v)} Hz.`; $('zero-msg').className = '';
    });
    $('zero-typed').addEventListener('keydown', e => { if (e.key === 'Enter') $('zero-typed').dispatchEvent(new Event('change')); });
    $('pole').addEventListener('input', () => { state.r = Math.round(Number($('pole').value) * 100) / 100; render(); });
    $('play').addEventListener('click', () => {
      if (audio.playing) { audio.stop(); return; }
      if (!explore && state.filter && state.r >= 1) { $('now').textContent = 'Not playing: a loop on the rim or outside it isn’t safe to play. Pull the poles back inside the circle first.'; return; }
      audio.play(render8k);
      if (!explore && !state.heard) { state.heard = true; render(); }
    });
    $('filter').addEventListener('click', () => { state.filter = !state.filter; render(); });
    $('another').addEventListener('click', () => {
      audio.stop();
      Object.assign(state, { whine: newWhine(state.whine), zero: START_ZERO, r: 0, solved: false, heard: false });
      $('zero-msg').textContent = '';
      render(); $('zero').focus();
    });
    $('reset').addEventListener('click', () => {
      audio.stop();
      if (explore) Object.assign(state, { tone: state.revealed ? 2000 : state.tone, pinned: null, filter: true });
      else Object.assign(state, { zero: START_ZERO, r: 0, filter: true });
      $('zero-msg').textContent = '';
      render(); $('reset').focus();
    });
    render();
    return { stop: () => audio.stop() };
  }

  (function spiral() {
    const host = document.getElementById('spiral-lab'), $ = k => host.querySelector(`[data-k="${k}"]`);
    const MAX = 24, state = { r: 0.9, n: 0 };
    const code = K.code($('code'), ['p = {r} * 1j   # a quarter turn', 'x = 1', 'for step in range({n}):', '    x = x * p', 'print(x.real)  # {re}']);
    const left = n => (n % 2 ? 0 : (n % 4 ? -1 : 1) * state.r ** n);
    const stage = K.stage($('stage'), s => {
      const { pen, c, w, h } = s, reach = 1.35, R = Math.min(w, h) / 2 / reach - 8, cx = w / 2, cy = h / 2;
      pen.line([[cx - R * reach, cy], [cx + R * reach, cy]], c.soft, 1);
      pen.ring(cx, cy, R, c.ink, 1.5);
      pen.text('rim, radius 1', cx, cy - R - 8, { color: c.soft, size: 10 });
      const pts = [];
      let gone = false;
      for (let n = 0; n <= state.n; n++) {
        const d = state.r ** n, a = n * Math.PI / 2;
        if (d > reach) { gone = true; break; }
        pts.push([cx + R * d * Math.cos(a), cy - R * d * Math.sin(a)]);
      }
      pen.line(pts, c.soft, 1, [3, 3]);
      pts.forEach(([x, y], n) => pen.dot(x, y, n === state.n ? 6.5 : 3.5, n === state.n ? c.accent : c.ink));
      if (gone) pen.text('the dot has left the picture', cx, h - 6, { color: c.accentInk, size: 11 });
    }, { height: () => 290 });

    function render() {
      const { r, n } = state, d = r ** n, re = left(n);
      $('radius').value = r; $('radius-out').textContent = r.toFixed(2);
      code({ r: r.toFixed(2), n, re: fmt(re, 2).replace('−', '-') });
      $('again').disabled = n >= MAX;
      $('result').textContent = `n = ${n} · distance from the center ${fmt(d, 2)} · left-right ${fmt(re, 2)}`;
      const seen = Array.from({ length: n + 1 }, (_, i) => fmt(left(i), 2)).slice(-8).join(', ');
      $('list').textContent = `Left-right readings${n > 7 ? ', the last eight' : ''}: ${seen}`;
      const fate = r < 1 ? 'Each step is closer to the center, so the readings fade away.' : r === 1 ? 'On the rim, the dot never gets closer or farther: 1, 0, −1, 0, forever.' : 'Outside the rim, every step is farther out than the last. This one never calms down.';
      $('why').textContent = n === 0 ? 'The dot starts at 1. Each press multiplies it by p once more.' : fate;
      $('stage').setAttribute('aria-label', `The unit circle and the first ${n + 1} powers of ${r.toFixed(2)}j. The newest one is ${fmt(d, 2)} from the center.`);
      stage.redraw();
    }

    const show = K.hold(host);
    K.ask($('ask'), {
      question: 'The dot starts at 1. You multiply it by 0.9j four times. Where is it?',
      options: [['home', 'Back at 1'], ['short', 'On the right, short of 1'], ['left', 'On the left, short of −1']], right: 'short',
      hints: { home: 'Four quarter turns do bring the angle home. What happened to the size, four times over?', left: 'Count the quarter turns: up, left, down, and then?' },
      explain: 'Four quarter turns make a full turn, and the size is 0.9 × 0.9 × 0.9 × 0.9, about 0.66. Now press the button yourself.',
      onSolved: () => { show('ask'); render(); }, focusAfter: () => $('again'),
    });
    $('again').addEventListener('click', () => { state.n = Math.min(MAX, state.n + 1); render(); });
    $('start').addEventListener('click', () => { state.n = 0; render(); });
    $('radius').addEventListener('input', () => { state.r = Math.round(Number($('radius').value) * 100) / 100; render(); });
    render();
  })();

  const act1 = mount(document.getElementById('lab'), 'explore');
  document.getElementById('start-act2').addEventListener('click', () => {
    act1.stop();
    const holder = document.getElementById('act2-mount'), host = document.createElement('div');
    host.className = 'lab'; host.id = 'lab2';
    holder.replaceChildren(host);
    mount(host, 'fix');
    host.querySelector('.k-ask button').focus();
  });
})();
