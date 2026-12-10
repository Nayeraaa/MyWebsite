/* nav-game.js — landing hero: your character walks to section folders.
   Styled to match the site (navy, Instrument Serif, DM Mono, blue/orange accents).
   Edit FOLDERS below to add / rename / re-link folders. */
  Edit FOLDERS below to add / rename / re-link folders. */
(() => {
  const FOLDERS = [
    { label: 'Research', href: '#research',           color: '#d8b189' },
    { label: 'Profile',  href: '#dossier',            color: '#b4552f' },
    { label: 'CV',       href: 'Elaf-Alnayer-CV.pdf', color: '#a8845c' },
    { label: 'Contact',  href: '#contact',            color: '#efe3d2' }
  ];
  const TEXT = {
    sub: 'Start by walking over a section — or click one',
    keys: '← → / A D to walk · hover or click a folder',
    touch: 'tap a folder or the floor'
  };
  { label: 'Research', href: '#research',           color: '#4da8ff' },
  { label: 'Profile',  href: '#dossier',            color: '#ff4d29' },
  { label: 'CV',       href: 'Elaf-Alnayer-CV.pdf', color: '#8ec2ff' },
  { label: 'Contact',  href: '#contact',            color: '#eef2fa' }
];
const TEXT = {
  sub: 'Walk over a folder, or click one',
  keys: '← → / A D to walk · hover or click a folder',
  touch: 'tap a folder or the floor'
};
  /* repair: make sure scrollspace + sheet sit AFTER the sticky hero, not inside it */
  const space = document.querySelector('.scrollspace'), sheet = document.getElementById('sheet');
  if (space && sheet && home.contains(space)) home.after(space, sheet);

  /* ---------- styles ---------- */
  const css = `
  const css = `
.scrollspace{height:100vh}
#home{background:radial-gradient(60vw 50vw at 0 0,rgba(255,77,41,.14),transparent 60%),radial-gradient(60vw 50vw at 100% 45%,rgba(77,168,255,.14),transparent 60%),#0a0e1a}
#home .xh-chip{position:absolute;z-index:2;top:13vh;left:50%;transform:translateX(-50%);padding:4px 14px;border:1px solid #2a3a5c;border-radius:99px;font:400 11px 'DM Mono',monospace;letter-spacing:1px;text-transform:uppercase;color:#8fa0c0;white-space:nowrap;opacity:0;transition:opacity .8s .1s}
#home .xh-name{position:absolute;z-index:1;top:calc(13vh + 34px);left:0;right:0;text-align:center;white-space:nowrap;font:400 clamp(48px,11vw,190px)/1 'Instrument Serif',serif;letter-spacing:-.02em;color:#eef2fa;opacity:0;transition:opacity .9s .2s;pointer-events:none}
#home .xh-name em{color:#4da8ff}
#home .xh-sub{position:absolute;z-index:2;top:calc(13vh + 34px + clamp(48px,11vw,190px) + 18px);left:0;right:0;text-align:center;padding:0 20px;font:400 12px/1.8 'DM Mono',monospace;letter-spacing:2px;text-transform:uppercase;color:#8fa0c0;opacity:0;transition:opacity .8s .5s}
#home.ready .xh-chip,#home.ready .xh-name,#home.ready .xh-sub{opacity:1}
#home .xh-folders{position:absolute;z-index:2;left:0;right:0;bottom:calc(14vh + 230px);display:flex;justify-content:center;gap:clamp(14px,6vw,96px);padding:0 4vw;opacity:0;pointer-events:none;transition:opacity .8s .6s}
#home.ready .xh-folders{opacity:1;pointer-events:auto}
#home .xh-f{display:flex;flex-direction:column;align-items:center;gap:12px;width:clamp(66px,9vw,112px);background:none;border:0;color:#eef2fa;cursor:pointer;font:500 11px 'DM Mono',monospace;letter-spacing:2px;text-transform:uppercase;transition:transform .25s}
#home .xh-f svg{width:100%;height:auto;display:block;overflow:visible}
#home .xh-f path{fill:#121a30;stroke:var(--c);stroke-width:2;stroke-linejoin:round;transition:fill .25s}
#home .xh-f path:last-child{fill:none}
#home .xh-f span{padding:4px 12px;border:1px solid #2a3a5c;border-radius:99px;transition:background .25s,color .25s,border-color .25s}
#home .xh-f i{display:block;height:2px;width:0;background:var(--c);align-self:flex-start}
#home .xh-f:hover,#home .xh-f.hot{transform:translateY(-8px)}
#home .xh-f:hover path:first-child,#home .xh-f.hot path:first-child{fill:var(--c)}
#home .xh-f:hover path:last-child,#home .xh-f.hot path:last-child{stroke:#0a0e1a}
#home .xh-f:hover span,#home .xh-f.hot span{background:var(--c);border-color:var(--c);color:#0a0e1a}
#home .xh-char{--k:3.2;position:absolute;z-index:3;left:50%;bottom:calc(14vh + 2px);margin-left:-23px;transform:scale(var(--k));transform-origin:50% 100%;transition:bottom .8s cubic-bezier(.5,0,.3,1)}
#home:not(.ready) .xh-char{bottom:46vh}
#home .xh-flip{width:46px;height:58px}
#home .xh-char[data-s=spin] .xh-flip{animation:xh-turn 1.1s linear infinite}
#home .xh-char[data-s=idle] .sidekick{animation:xh-idle 2.4s ease-in-out infinite}
@keyframes xh-turn{to{transform:rotateY(360deg)}}
@keyframes xh-idle{50%{transform:translateY(-2px)}}
#home .xh-char .sk-hair{background:#4a3528;box-shadow:-6px 4px 0 -1px #4a3528,6px 4px 0 -1px #4a3528,0 -3px 0 -1px #4a3528}
#home .xh-char .sk-leg{background:#eef2fa}
#home .xh-char .sk-pin{background:#ff4d29;box-shadow:0 0 6px #ff4d29}
#home .ground{border-top:1px solid #2a3a5c;background:linear-gradient(90deg,#4da8ff 2px,transparent 2px) 0 0/70px 60% repeat-x}
#home .peek{background:#fff;color:#0a0e1a;font-weight:500}
#home .xh-load{position:absolute;z-index:3;left:50%;bottom:30vh;width:min(260px,64vw);transform:translateX(-50%);text-align:center;font:400 11px 'DM Mono',monospace;letter-spacing:3px;color:#8fa0c0;transition:opacity .5s,transform .5s}
#home .xh-bar{height:2px;margin:14px 0 10px;background:#223052}
#home .xh-bar i{display:block;height:100%;width:0;background:#4da8ff}
#home.ready .xh-load{opacity:0;transform:translate(-50%,10px);pointer-events:none}
#home .xh-hint{position:absolute;z-index:3;left:var(--gap);bottom:calc(9vh + 20px);font:400 12px 'DM Mono',monospace;color:#8fa0c0;letter-spacing:2px;opacity:0;transition:opacity .8s .7s}
#home.ready .xh-hint{opacity:1}
#home .xh-hint .t{display:none}
@media (hover:none){#home .xh-hint .k{display:none}#home .xh-hint .t{display:inline}}
@media (max-width:600px){#home .xh-sub{font-size:10px}#home .xh-folders{bottom:calc(14vh + 170px);gap:10px}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- markup ---------- */
  const folderSVG = '<svg viewBox="0 0 90 70" aria-hidden="true"><path d="M4 12h26l8 9h48v42H4z"/><path d="M4 28h82"/></svg>';
  home.innerHTML = `
    <h1 class="sr">Elaf Alnayer</h1>
    <div class="xh-name" aria-hidden="true">Elaf Alnayer</div>
    <p class="xh-sub">${TEXT.sub}</p>
    <div class="xh-folders">${FOLDERS.map((f, i) => `<button class="xh-f" type="button" data-i="${i}" style="--c:${f.color}">${folderSVG}<span>${f.label}</span><i></i></button>`).join('')}</div>
    <div class="ground" id="ground"></div>
    <div class="xh-char" data-s="spin" aria-hidden="true"><div class="xh-flip"><div class="sidekick">
      <i class="sk-hair"></i><i class="sk-pin"></i>
      <div class="sk-head"><i class="sk-e l"></i><i class="sk-e r"></i><i class="sk-er l"></i><i class="sk-er r"></i><i class="sk-m"></i></div>
      <i class="sk-arm l"></i><i class="sk-arm r"></i><i class="sk-nk"></i><i class="sk-body"></i><i class="sk-leg l"></i><i class="sk-leg r"></i><i class="sk-sh"></i>
    </div></div></div>
    <div class="xh-load" role="progressbar" aria-valuemin="0" aria-valuemax="100"><span>LOADING</span><div class="xh-bar"><i></i></div><b>0%</b></div>
    <div class="xh-hint"><span class="k">${TEXT.keys}</span><span class="t">${TEXT.touch}</span></div>
    <a class="peek" href="#research"><span>01 — RESEARCH</span><span>↓</span></a>`;

  const q = s => home.querySelector(s);
  const ch = q('.xh-char'), flip = q('.xh-flip'), side = q('.sidekick'), btns = [...home.querySelectorAll('.xh-f')];
  let x = home.clientWidth / 2, tx = null, intent = null, face = 1, dwell = 0, ready = false, moving = false, last = performance.now();
  const keys = { l: 0, r: 0 };

  const fit = () => ch.style.setProperty('--k', Math.max(2.1, Math.min(3.4, innerHeight / 280)).toFixed(2));
  fit(); addEventListener('resize', fit);

  const cx = b => { const r = b.getBoundingClientRect(), h = home.getBoundingClientRect(); return r.left + r.width / 2 - h.left; };
  const over = () => btns.findIndex(b => Math.abs(cx(b) - x) < b.getBoundingClientRect().width * .45);
  const walk = (px, why) => { if (!ready) return; tx = px; intent = why; dwell = 0; };

  function go(i) {
    if (!ready) return; ready = false;
    const h = FOLDERS[i].href;
    setTimeout(() => {
      if (h[0] === '#') {
        const el = document.querySelector(h);
        if (el) el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
        history.replaceState(null, '', h);
      } else location.href = h;
      ready = true; intent = null; dwell = 0;
    }, RM ? 0 : 250);
  }

  /* loading: character spins until 100% */
  function load() {
    ready = false; home.classList.remove('ready'); ch.dataset.s = 'spin';
    const t0 = performance.now(); let p = 0, fonts = false;
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => fonts = true); setTimeout(() => fonts = true, 4000);
    const bar = q('.xh-bar i'), pct = q('.xh-load b'), box = q('.xh-load');
    (function step() {
      let t = RM ? 100 : Math.min(100, (performance.now() - t0) / LOAD_MS * 100); if (!fonts) t = Math.min(t, 92);
      p += (t - p) * (RM ? 1 : .18); if (t - p < .4) p = t;
      bar.style.width = p + '%'; pct.textContent = Math.round(p) + '%'; box.setAttribute('aria-valuenow', Math.round(p));
      if (p >= 100) { home.classList.add('ready'); ch.dataset.s = 'idle'; x = home.clientWidth / 2; ready = true; }
      else requestAnimationFrame(step);
    })();
  }
  load();

  /* movement */
  (function loop(t) {
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    if (ready) {
      const half = ch.getBoundingClientRect().width / 2 + 8, W = home.clientWidth; let dir = 0;
      if (keys.l || keys.r) { dir = keys.r - keys.l; tx = null; intent = 'key'; }
      else if (tx != null) { if (RM) { x = tx; tx = null; } else { const d = tx - x; if (Math.abs(d) <= 3) { x = tx; tx = null; } else dir = Math.sign(d); } }
      if (dir) { x += dir * SPEED * dt; face = dir; if (tx != null && ((dir > 0 && x >= tx) || (dir < 0 && x <= tx))) { x = tx; tx = null; dir = 0; } }
      x = Math.min(W - half, Math.max(half, x)); moving = !!dir;
      const o = over();
      if (!moving && o >= 0 && (intent === 'click' || intent === 'key')) { dwell += dt * 1000; if (dwell >= BEAT) go(o); } else dwell = 0;
      btns.forEach((b, i) => { b.lastElementChild.style.width = (i === o ? Math.min(100, dwell / BEAT * 100) : 0) + '%'; });
      ch.dataset.s = moving ? 'walk' : 'idle';
      side.className = 'sidekick' + (moving ? ' pose-walk' : '');
      flip.style.transform = 'scaleX(' + face + ')';
    }
    ch.style.left = x + 'px';
    requestAnimationFrame(loop);
  })(performance.now());

  /* input */
  btns.forEach((b, i) => {
    b.addEventListener('click', () => { if (!ready) return; if (!moving && over() === i) return go(i); walk(cx(b), 'click'); });
    b.addEventListener('mouseenter', () => { b.classList.add('hot'); if (FINE) walk(cx(b), 'hover'); });
    b.addEventListener('mouseleave', () => b.classList.remove('hot'));
    b.addEventListener('focus', () => b.classList.add('hot')); b.addEventListener('blur', () => b.classList.remove('hot'));
  });
  home.addEventListener('click', e => { if (e.target.closest('a,button')) return; walk(e.clientX - home.getBoundingClientRect().left, 'move'); });
  const inHero = () => scrollY < innerHeight * .6 && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '');
  const isL = k => k === 'ArrowLeft' || k === 'a' || k === 'A', isR = k => k === 'ArrowRight' || k === 'd' || k === 'D';
  addEventListener('keydown', e => { if (!inHero() || !(isL(e.key) || isR(e.key))) return; e.preventDefault(); if (isL(e.key)) keys.l = 1; if (isR(e.key)) keys.r = 1; });
  addEventListener('keyup', e => { if (isL(e.key)) keys.l = 0; if (isR(e.key)) keys.r = 0; });

  /* ~/play in the menu replays the intro */
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-play]'); if (!a) return;
    e.preventDefault(); scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); load();
  });
})();
