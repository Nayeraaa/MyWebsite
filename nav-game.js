/* nav-game.js — pixel-character navigation for the landing page.
   Edit CONFIG below. Folders: add/remove/rename lines in `folders`.
   href: '#section-id' scrolls on this page; anything else opens that page/file. */
(() => {
  const CONFIG = {
    title: 'Elaf Alnayer',
    subtitle: 'Start by walking over a section — or click one',
    hint: '← → / A D to walk · click a folder',
    touchHint: 'Tap a folder or the floor',
    showOncePerSession: true,   // false = play on every visit to the home page
    speed: 260,                 // walking speed, px per second
    arriveBeat: 600,            // ms standing on a folder before it opens
    characterImage: null,       // e.g. 'my-sprite.png' (one image, facing right) to replace the built-in sprite
    folders: [
      { label: 'About Me', color: '#ffd54a', href: '#dossier' },
      { label: 'Research', color: '#7ec8ff', href: '#research' },
      { label: 'CV',       color: '#ff9db8', href: 'Elaf-Alnayer-CV.pdf' },
      { label: 'Contact',  color: '#9be59b', href: '#contact' }
    ]
  };

  /* ---------- pixel art ---------- */
  const PAL = { h: '#1b1410', s: '#b07a55', e: '#111', c: '#e94f37', p: '#3a3a3a', o: '#111' };
  const BODY = ['....hhhh....', '...hhhhhh...', '...hssssh...', '...sesses...', '...ssssss...', '....ssss....',
    '..cccccccc..', '.sccccccccs.', '.sccccccccs.', '.sccccccccs.', '..cccccccc..', '..pppppppp..', '..pppppppp..'];
  const LEGS = {
    i: ['..ppp..ppp..', '..ppp..ppp..', '..ooo..ooo..'],
    a: ['.ppp...ppp..', '.ppp...ppp..', '.ooo...ooo..'],
    b: ['..ppp...ppp.', '..ppp...ppp.', '..ooo...ooo.']
  };
  const rects = rows => {
    let o = '';
    rows.forEach((row, y) => {
      let x = 0;
      while (x < row.length) {
        const c = row[x];
        if (c === '.') { x++; continue; }
        let n = 1; while (row[x + n] === c) n++;
        o += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${PAL[c]}"/>`; x += n;
      }
    });
    return o;
  };
  const spriteSVG = () => `<svg viewBox="0 0 12 16" aria-hidden="true">${['i', 'a', 'b'].map(k => `<g class="fr f${k}">${rects(BODY.concat(LEGS[k]))}</g>`).join('')}</svg>`;
  const folderSVG = c => `<svg viewBox="0 0 18 14" aria-hidden="true" shape-rendering="crispEdges"><rect width="8" height="3" fill="#111"/><rect x="1" y="1" width="6" height="2" fill="${c}"/><rect y="2" width="18" height="12" fill="#111"/><rect x="1" y="3" width="16" height="10" fill="${c}"/><rect x="1" y="3" width="16" height="1" fill="#fff" opacity=".55"/><rect x="1" y="12" width="16" height="1" fill="#000" opacity=".15"/></svg>`;

  /* ---------- state ---------- */
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const keys = { l: false, r: false };
  let root, stage, ch, flip, btns, raf, last, prevFocus;
  let x = 0, tx = null, intent = null, face = 1, dwell = 0, ready = false, moving = false;

  const centerOf = b => { const r = b.getBoundingClientRect(), s = stage.getBoundingClientRect(); return r.left + r.width / 2 - s.left; };
  const overIdx = () => btns.findIndex(b => Math.abs(centerOf(b) - x) < b.getBoundingClientRect().width * 0.4);
  const walkTo = (px, why) => { if (!ready) return; tx = px; intent = why; dwell = 0; };

  /* ---------- build ---------- */
  function build() {
    root = document.createElement('div');
    root.id = 'game';
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Site navigation');
    root.innerHTML = `
      <button class="g-skip" type="button">SKIP ↗</button>
      <div class="g-head"><h2>${CONFIG.title}</h2><p>${CONFIG.subtitle}</p></div>
      <div class="g-stage">
        <div class="g-folders">${CONFIG.folders.map((f, i) => `<button class="g-f" type="button" data-i="${i}">${folderSVG(f.color)}<span>${f.label}</span><i></i></button>`).join('')}</div>
        <div class="g-floor"></div>
        <div class="g-char" data-s="spin" data-f="i"><div class="g-flip"><div class="g-ci">${CONFIG.characterImage ? `<img src="${CONFIG.characterImage}" alt="">` : spriteSVG()}</div></div></div>
        <div class="g-load" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div>LOADING</div><div class="g-bar"><i></i></div><div class="g-pct">0%</div></div>
        <p class="g-hint"><span class="h-key">${CONFIG.hint}</span><span class="h-touch">${CONFIG.touchHint}</span></p>
      </div>`;
    document.body.appendChild(root);
    stage = root.querySelector('.g-stage'); ch = root.querySelector('.g-char'); flip = root.querySelector('.g-flip');
    btns = [...root.querySelectorAll('.g-f')];
  }

  /* ---------- movement loop ---------- */
  function loop(t) {
    if (!root) return;
    const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
    if (ready) {
      const half = ch.offsetWidth / 2 + 12, W = stage.clientWidth;
      let dir = 0;
      if (keys.l || keys.r) { dir = (keys.r ? 1 : 0) - (keys.l ? 1 : 0); tx = null; intent = 'key'; }
      else if (tx != null) {
        if (RM) { x = tx; tx = null; }
        else { const d = tx - x; if (Math.abs(d) <= 3) { x = tx; tx = null; } else dir = Math.sign(d); }
      }
      if (dir) {
        x += dir * CONFIG.speed * dt; face = dir;
        if (tx != null && ((dir > 0 && x >= tx) || (dir < 0 && x <= tx))) { x = tx; tx = null; dir = 0; }
      }
      x = Math.min(W - half, Math.max(half, x));
      moving = !!dir;
      const over = overIdx();
      if (!moving && over >= 0 && (intent === 'click' || intent === 'key')) {
        dwell += dt * 1000;
        if (dwell >= CONFIG.arriveBeat) open(over);
      } else dwell = 0;
      btns.forEach((b, i) => {
        b.classList.toggle('arming', i === over && dwell > 0);
        b.lastElementChild.style.width = (i === over ? Math.min(100, dwell / CONFIG.arriveBeat * 100) : 0) + '%';
      });
      ch.dataset.s = moving ? 'walk' : 'idle';
      ch.dataset.f = moving ? (Math.floor(t / 170) % 2 ? 'a' : 'b') : 'i';
      flip.style.transform = `scaleX(${face})`;
    }
    ch.style.left = x + 'px';
    raf = requestAnimationFrame(loop);
  }

  /* ---------- loading ---------- */
  function load() {
    const DUR = RM ? 0 : 2400, t0 = performance.now(); let fonts = false, p = 0;
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => fonts = true);
    setTimeout(() => fonts = true, 4000);
    const bar = root.querySelector('.g-bar i'), pct = root.querySelector('.g-pct'), lo = root.querySelector('.g-load');
    (function step() {
      if (!root) return;
      let target = DUR ? Math.min(100, (performance.now() - t0) / DUR * 100) : 100;
      if (!fonts) target = Math.min(target, 92);
      p += (target - p) * (RM ? 1 : 0.18); if (target - p < 0.4) p = target;
      bar.style.width = p + '%'; pct.textContent = Math.round(p) + '%'; lo.setAttribute('aria-valuenow', Math.round(p));
      if (p >= 100) { root.classList.add('ready'); ch.dataset.s = 'idle'; x = stage.clientWidth / 2; ready = true; }
      else requestAnimationFrame(step);
    })();
  }

  /* ---------- open a destination ---------- */
  function open(i) {
    if (!ready) return; ready = false;
    const href = CONFIG.folders[i].href;
    root.classList.add('leaving');
    setTimeout(() => {
      close();
      if (href[0] === '#') {
        const el = document.querySelector(href);
        if (el) el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
        history.replaceState(null, '', href);
      } else location.href = href;
    }, RM ? 0 : 380);
  }

  /* ---------- events ---------- */
  const onKey = e => {
    const k = e.key;
    if (k === 'Escape') return close();
    const L = k === 'ArrowLeft' || k === 'a' || k === 'A', R = k === 'ArrowRight' || k === 'd' || k === 'D';
    if (!L && !R) return;
    e.preventDefault(); if (e.type === 'keydown') { keys.l = L ? true : keys.l; keys.r = R ? true : keys.r; }
    else { if (L) keys.l = false; if (R) keys.r = false; }
  };

  function close() {
    if (!root) return;
    cancelAnimationFrame(raf);
    removeEventListener('keydown', onKey); removeEventListener('keyup', onKey);
    root.remove(); root = null; ready = false;
    document.documentElement.classList.remove('g-lock');
    if (prevFocus && prevFocus.focus) prevFocus.focus({ preventScroll: true });
  }

  function show() {
    if (root) return;
    prevFocus = document.activeElement;
    keys.l = keys.r = false; tx = null; intent = null; dwell = 0; face = 1; ready = false;
    build();
    document.documentElement.classList.add('g-lock');
    x = stage.clientWidth / 2;
    root.querySelector('.g-skip').addEventListener('click', close);
    btns.forEach((b, i) => {
      b.addEventListener('click', () => {
        if (!ready) return;
        if (!moving && overIdx() === i) return open(i);   // already standing there: deliberate click
        walkTo(centerOf(b), 'click');
      });
      b.addEventListener('mouseenter', () => { b.classList.add('hot'); if (FINE) walkTo(centerOf(b), 'hover'); });
      b.addEventListener('mouseleave', () => b.classList.remove('hot'));
      b.addEventListener('focus', () => b.classList.add('hot'));
      b.addEventListener('blur', () => b.classList.remove('hot'));
    });
    stage.addEventListener('click', e => {
      if (e.target.closest('.g-f')) return;
      walkTo(e.clientX - stage.getBoundingClientRect().left, 'move');
    });
    addEventListener('keydown', onKey); addEventListener('keyup', onKey);
    last = performance.now(); raf = requestAnimationFrame(loop);
    load();
  }

  /* ---------- start ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-play]');
    if (a) { e.preventDefault(); show(); }
  });
  let auto = !location.hash;   // links like index.html#research skip the game
  try {
    if (auto && CONFIG.showOncePerSession) {
      if (sessionStorage.getItem('gameSeen')) auto = false; else sessionStorage.setItem('gameSeen', '1');
    }
  } catch (e) { }
  if (auto) show();
})();
