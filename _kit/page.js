(() => {
  const say = (text, values = {}) => ((window.KIT_WORDS || {})[text] || text).replace(/\{(\w+)\}/g, (all, name) => values[name] ?? all);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const shown = fig => getComputedStyle(fig).display !== 'none';
  const endOf = fig => Math.max(0, ...fig.getAnimations({ subtree: true }).map(a => Number(a.effect.getComputedTiming().endTime) || 0));
  function play(holder) {
    const figs = [...holder.querySelectorAll('svg.k-fig[data-motion-root]')];
    clearTimeout(holder.kDone);
    figs.forEach(fig => {
      fig.classList.remove('k-done', 'k-wait');
      if (!shown(fig)) { fig.classList.add('k-done'); return; }
      fig.classList.add('k-reset'); fig.getBoundingClientRect(); fig.classList.remove('k-reset');
    });
    const end = Math.max(0, ...figs.filter(shown).map(endOf));
    holder.kDone = setTimeout(() => figs.forEach(fig => fig.classList.add('k-done')), end + 100);
  }
  const holders = [...document.querySelectorAll('figure.k-figure')].filter(h => h.querySelector('svg.k-fig[data-motion-root]'));
  const seen = 'IntersectionObserver' in window && new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting && e.intersectionRatio >= 0.4) { seen.unobserve(e.target); play(e.target); }
  }), { threshold: [0, 0.4] });
  const stepped = holder => {
    const figs = [...holder.querySelectorAll('svg.k-fig[data-motion-root]')];
    const list = holder.querySelector('.k-notes');
    const notes = [...list.children].map(li => li.innerHTML);
    const make = (tag, props) => Object.assign(document.createElement(tag), props);
    const back = make('button', { type: 'button', textContent: say('Back') });
    const next = make('button', { type: 'button', textContent: say('Next') });
    const count = make('span', { className: 'k-count' });
    const note = make('p', { className: 'k-note-line' });
    note.setAttribute('aria-live', 'polite');
    const controls = make('div', { className: 'k-stepper' });
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', say('Step through the figure'));
    controls.append(back, count, next, note);
    let at = 0;
    const show = () => {
      figs.forEach(fig => fig.querySelectorAll('[data-motion-item]').forEach(item => {
        item.classList.toggle('k-unseen', Number(item.dataset.step) > at + 1);
        item.classList.toggle('k-current', Number(item.dataset.step) === at + 1);
      }));
      note.innerHTML = notes[at];
      count.textContent = say('{n} of {all}', { n: at + 1, all: notes.length });
      back.setAttribute('aria-disabled', String(at === 0));
      next.setAttribute('aria-disabled', String(at === notes.length - 1));
    };
    const move = by => { at = Math.min(Math.max(at + by, 0), notes.length - 1); show(); };
    back.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    controls.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
    });
    figs.forEach(fig => fig.classList.add('k-done'));
    list.hidden = true;
    list.before(controls);
    show();
  };
  holders.filter(h => h.dataset.kind === 'stepped').forEach(stepped);
  holders.filter(h => h.dataset.kind !== 'stepped').forEach(holder => {
    const figs = [...holder.querySelectorAll('svg.k-fig[data-motion-root]')];
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'k-replay quiet'; b.textContent = say('Replay the animation');
    b.setAttribute('aria-label', `${say('Replay the animation')}: ${figs[0].querySelector('title')?.textContent || ''}`);
    b.addEventListener('click', () => play(holder));
    holder.append(b);
    if (reduced.matches || !seen) { figs.forEach(fig => fig.classList.add('k-done')); return; }
    figs.forEach(fig => fig.classList.add('k-wait'));
    seen.observe(holder);
  });

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'), target = a && document.getElementById(a.getAttribute('href').slice(1));
    if (!target) return;
    const focusable = target.matches('a, button, input, [tabindex]') ? target : target.querySelector('h2') || target;
    if (!focusable.hasAttribute('tabindex') && !focusable.matches('a, button, input')) focusable.tabIndex = -1;
    requestAnimationFrame(() => focusable.focus({ preventScroll: true }));
  });

  const ties = new Map();
  document.querySelectorAll('.k-nowrap').forEach(tie => {
    let box = tie.parentElement;
    while (box.parentElement && getComputedStyle(box).display.startsWith('inline')) box = box.parentElement;
    ties.set(box, [...(ties.get(box) || []), tie]);
  });
  const loosen = box => {
    const cs = getComputedStyle(box), room = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    ties.get(box).forEach(tie => { tie.classList.remove('k-loose'); if (tie.offsetWidth > room) tie.classList.add('k-loose'); });
  };
  if ('ResizeObserver' in window) {
    const watch = new ResizeObserver(entries => entries.forEach(e => loosen(e.target)));
    ties.forEach((_, box) => watch.observe(box));
  }
  if (window.Kit) document.querySelectorAll('[data-guess]').forEach(box => {
    const list = box.querySelector('.k-guess-options');
    const items = [...list.children];
    const held = [...box.querySelectorAll(':scope > .k-guess-reveal'), ...document.querySelectorAll(`[data-held="${box.dataset.guess}"]`)];
    const part = name => Object.fromEntries(items.map((li, i) => [String(i), li.querySelector(name)]));
    const labels = part('.k-guess-label'), reactions = part('.k-guess-reaction');
    const right = String(items.findIndex(li => li.hasAttribute('data-right')));
    const root = document.createElement('div');
    list.replaceWith(root);
    held.forEach(node => node.classList.add('k-concealed'));
    Kit.ask(root, {
      labelledBy: box.querySelector('.k-guess-q').id, options: Object.entries(labels), right,
      hints: reactions, explain: reactions[right], plain: true, reveal: say('Just tell me'),
      onSolved: () => held.forEach(node => node.classList.remove('k-concealed')),
    });
  });
  document.querySelectorAll('[data-reader]').forEach((box, number) => {
    const make = (tag, props) => Object.assign(document.createElement(tag), props);
    const list = box.querySelector('.k-reader-steps');
    const steps = [...list.children];
    const math = box.querySelector('.k-reader-math');
    const open = make('button', { type: 'button', className: 'k-reader-open quiet', textContent: say('Read it with me') });
    const back = make('button', { type: 'button', textContent: say('Back') });
    const next = make('button', { type: 'button', textContent: say('Next') });
    const close = make('button', { type: 'button', className: 'quiet', textContent: say('Close') });
    const count = make('span', { className: 'k-count' });
    const live = make('p', { className: 'k-sr' });
    live.setAttribute('aria-live', 'polite');
    const controls = make('div', { className: 'k-reader-controls' });
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', say('Read the formula step by step'));
    controls.append(back, count, next, close);
    math.after(open, controls, live);
    list.id = `reader-steps-${number + 1}`;
    open.setAttribute('aria-controls', list.id);
    let at = -1;
    const light = name => {
      box.querySelectorAll('.fp-lit').forEach(node => node.classList.remove('fp-lit'));
      const parts = name && name !== 'all' ? box.querySelectorAll(`.fp-${name}`) : [];
      parts.forEach(node => node.classList.add('fp-lit'));
      box.classList.toggle('dimmed', parts.length > 0);
    };
    const rest = () => light(at < 0 ? null : steps[at].dataset.part);
    const show = (to, aloud = true) => {
      at = Math.min(Math.max(to, 0), steps.length - 1);
      steps.forEach((li, i) => li.classList.toggle('current', i === at));
      count.textContent = say('{n} of {all}', { n: at + 1, all: steps.length });
      back.setAttribute('aria-disabled', String(at === 0));
      next.setAttribute('aria-disabled', String(at === steps.length - 1));
      if (aloud) live.textContent = steps[at].textContent;
      rest();
    };
    const set = (opened, to = 0) => {
      box.classList.toggle('open', opened);
      open.setAttribute('aria-expanded', String(opened));
      if (opened) show(to);
      else { at = -1; live.textContent = ''; rest(); }
    };
    open.addEventListener('click', () => { set(true); next.focus({ preventScroll: true }); });
    close.addEventListener('click', () => { set(false); open.focus({ preventScroll: true }); });
    back.addEventListener('click', () => show(at - 1));
    next.addEventListener('click', () => show(at + 1));
    controls.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); show(at + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(at - 1); }
      if (e.key === 'Escape') close.click();
    });
    const partAt = node => {
      const part = node.closest?.('.fp');
      return part && box.contains(part) ? [...part.classList].find(c => c.startsWith('fp-') && c !== 'fp-lit').slice(3) : null;
    };
    box.addEventListener('pointerover', e => {
      if (e.pointerType !== 'mouse') return;
      const name = partAt(e.target);
      if (name) light(name); else rest();
    });
    box.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') rest(); });
    box.addEventListener('click', e => {
      if (!e.target.closest('.k-reader-math, pre.k-src')) return;
      const name = partAt(e.target);
      const step = steps.findIndex(li => li.dataset.part === name);
      if (box.classList.contains('open')) { if (step >= 0) show(step); }
      else if (e.target.closest('.k-reader-math')) set(true, Math.max(step, 0));
      else light(name);
    });
    const source = box.querySelector('pre.k-src');
    if (source && navigator.clipboard) {
      const copy = make('button', { type: 'button', className: 'k-copy quiet', textContent: say('Copy the program') });
      copy.addEventListener('click', () => navigator.clipboard.writeText(`${source.textContent}\n`).then(() => { copy.textContent = say('Copied'); }, () => { copy.textContent = say('Copy did not work'); }));
      source.after(copy);
    }
    box.classList.add('live');
    open.setAttribute('aria-expanded', 'false');
  });

  const uncover = () => {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    let node = target?.closest('.k-concealed');
    if (!node) return;
    while (node) { node.classList.remove('k-concealed'); node = node.parentElement.closest('.k-concealed'); }
    target.scrollIntoView();
  };
  addEventListener('hashchange', uncover);
  uncover();

  document.querySelectorAll('.k-working').forEach(box => {
    const button = box.querySelector('.k-working-open'), body = box.querySelector('.k-working-body'), note = box.querySelector('.k-working-note');
    let shut = '';
    const reveal = () => { body.hidden = false; note.hidden = true; };
    if (button) {
      button.setAttribute('aria-expanded', 'false');
      button.addEventListener('click', () => {
        const open = body.hidden;
        if (open) { shut = button.textContent; reveal(); button.textContent = say('Hide the working'); }
        else { body.hidden = true; note.hidden = false; button.textContent = shut; }
        button.setAttribute('aria-expanded', String(open));
        if (open) body.focus();
      });
    }
    document.addEventListener('k:solved', e => {
      if (e.detail !== box.dataset.unlock) return;
      if (!button) { reveal(); return; }
      if (!button.disabled) return;
      button.disabled = false;
      button.textContent = say('Show the working');
      note.textContent = box.dataset.opened || say('You have fixed it, so this part is open to read.');
    });
  });
})();
