  async function handleSubmit(event) {
  const f = event.target; if (!f) return;
    event.preventDefault(); // Prevents page reload

    const form = event.target;
    const result = document.getElementById('result');
    const submitBtn = form.querySelector('button[type="submit"]');

    // UI Feedback: Show loading state
    result.style.color = "#888";
    result.innerHTML = "Sending...";
    submitBtn.disabled = true;

    const formData = new FormData(form);

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        result.style.color = "#10B981"; // Green success text
        result.innerHTML = "Message sent successfully!";
        form.reset(); // Clear the form inputs
      } else {
        result.style.color = "#EF4444"; // Red error text
        result.innerHTML = data.message || "Something went wrong. Please try again.";
      }
    } catch (error) {
      result.style.color = "#EF4444";
      result.innerHTML = "Network error. Please try again later.";
    } finally {
      submitBtn.disabled = false;
    }
  }

/* ── NAME LETTER SPLIT ────────────────────── */
(function(){
  const el = document.getElementById('first-name');
  if (!el) return;
  const text = el.textContent;
  el.textContent = '';
  [...text].forEach(function(ch, i){
    const span = document.createElement('span');
    span.className = 'letter';
    span.style.animationDelay = (0.15 + i * 0.09) + 's';
    span.textContent = ch;
    el.appendChild(span);
  });
})();

/* ── TERMINAL TYPEWRITER + SIDEKICK REACTIONS ─────────────────── */
(function(){
  // Each role maps to a pose the sidekick strikes while that title is on screen.
  const roles = [
    { text: 'Data Analyst & Researcher',              pose: 'walk',  thought: '📊' },
    { text: 'ML Researcher · Peace Classifier Fellow', pose: 'think', thought: '🧠' },
    { text: 'Open Source Investigator',                pose: 'type',  thought: '🔎' },
    { text: 'Policy & Governance Analyst',             pose: 'point', thought: '📌' },
    { text: 'FinTech & Digital Economy Researcher',    pose: 'dance', thought: '💸' },
  ];
  const el = document.getElementById('typed-text');
  if (!el) return;
  const sidekick = document.getElementById('sidekick');
  const thoughtEl = document.getElementById('sk-thought');
  let ri = 0, ci = 0, deleting = false;

  function setPose(index){
    const role = roles[index];
    sidekick.className = 'sidekick pose-' + role.pose;
    thoughtEl.textContent = role.thought;
    // little "startle" pop whenever the pose changes
    sidekick.style.transform = 'scale(1.15)';
    setTimeout(function(){ sidekick.style.transform = 'scale(1)'; }, 180);
  }

  function type() {
    const current = roles[ri].text;
    if (!deleting) {
      el.textContent = current.slice(0, ++ci);
      if (ci === 1) setPose(ri); // strike the pose as soon as the role starts typing
      if (ci === current.length) { deleting = true; setTimeout(type, 2200); return; }
      setTimeout(type, 48);
    } else {
      el.textContent = current.slice(0, --ci);
      if (ci === 0) { deleting = false; ri = (ri + 1) % roles.length; setTimeout(type, 300); return; }
      setTimeout(type, 22);
    }
  }
  setPose(0);
  type();
})();

/* ── NAV SCROLL STYLE ────────────────────── */
window.addEventListener('scroll', function(){
  document.querySelector('nav').style.borderBottomColor =
    window.scrollY > 40 ? 'rgba(78,205,196,0.2)' : 'rgba(78,205,196,0.1)';
});

/* ── MOBILE MENU TOGGLE ──────────────────── */
(function(){
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('mobile-menu');

  function closeMenu(){
    document.body.classList.remove('nav-open');
    toggle.setAttribute('aria-expanded', 'false');
  }
  function openMenu(){
    document.body.classList.add('nav-open');
    toggle.setAttribute('aria-expanded', 'true');
  }

  toggle.addEventListener('click', function(){
    document.body.classList.contains('nav-open') ? closeMenu() : openMenu();
  });

  // Close the menu once a link is tapped, so scrolling to the section is visible.
  menu.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click', closeMenu);
  });

  // If the viewport grows back past the mobile breakpoint, reset menu state.
  window.addEventListener('resize', function(){
    if (window.innerWidth > 900) closeMenu();
  });

  // Escape key closes the menu too.
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape') closeMenu();
  });
})();

/* ── CUSTOM CURSOR ────────────────────────── */
(function(){
  // Only activate for devices with an actual pointer — never fight with touch.
  if (!window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  document.documentElement.classList.add('has-cursor');

  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  const label = document.getElementById('cursor-label');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
  let ringX = mouseX, ringY = mouseY;

  window.addEventListener('mousemove', function(e){
    mouseX = e.clientX; mouseY = e.clientY;
    dot.style.transform = 'translate(' + mouseX + 'px,' + mouseY + 'px) translate(-50%,-50%)';
  });

  function raf(){
    // Ring trails the dot with easing, giving the "follower" feel Eldon-style cursors use.
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    ring.style.transform = 'translate(' + ringX + 'px,' + ringY + 'px) translate(-50%,-50%)';
    requestAnimationFrame(raf);
  }
  if (!reduceMotion) requestAnimationFrame(raf);
  else {
    window.addEventListener('mousemove', function(){
      ring.style.transform = 'translate(' + mouseX + 'px,' + mouseY + 'px) translate(-50%,-50%)';
    });
  }

  // Elements can opt into a contextual cursor label via data-cursor="VIEW" etc.
  document.querySelectorAll('a, button, [data-cursor]').forEach(function(el){
    el.addEventListener('mouseenter', function(){
      ring.classList.add('is-active');
      document.body.classList.add('cursor-hovering');
      label.textContent = el.getAttribute('data-cursor') || '';
    });
    el.addEventListener('mouseleave', function(){
      ring.classList.remove('is-active');
      document.body.classList.remove('cursor-hovering');
      label.textContent = '';
    });
  });

  // Hide the cursor entirely when it leaves the window.
  document.addEventListener('mouseleave', function(){
    dot.style.opacity = '0'; ring.style.opacity = '0';
  });
  document.addEventListener('mouseenter', function(){
    dot.style.opacity = '1'; ring.style.opacity = '1';
  });
})();

/* ── MAGNETIC HOVER ───────────────────────── */
(function(){
  if (!window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.querySelectorAll('.magnetic').forEach(function(el){
    let bounds;
    el.addEventListener('mouseenter', function(){ bounds = el.getBoundingClientRect(); });
    el.addEventListener('mousemove', function(e){
      if (!bounds) bounds = el.getBoundingClientRect();
      const relX = e.clientX - bounds.left - bounds.width / 2;
      const relY = e.clientY - bounds.top - bounds.height / 2;
      // Pull the element a fraction of the distance toward the pointer — a light
      // "magnetic" tug rather than a full 1:1 follow.
      el.style.transform = 'translate(' + relX * 0.25 + 'px,' + relY * 0.35 + 'px)';
    });
    el.addEventListener('mouseleave', function(){
      el.style.transform = 'translate(0,0)';
    });
  });
})();

/* ── HORIZONTAL REPORTS RAIL ─────────────── */
(function(){
  const rail = document.getElementById('reports-rail');
  const fill = document.getElementById('reports-progress-fill');
  if (!rail || !fill) return;

  function updateProgress(){
    const max = rail.scrollWidth - rail.clientWidth;
    const pct = max > 0 ? (rail.scrollLeft / max) * 100 : 0;
    fill.style.width = pct + '%';
  }
  rail.addEventListener('scroll', updateProgress);
  window.addEventListener('resize', updateProgress);
  updateProgress();

  // Click-and-drag scrolling (mouse), in addition to native touch/trackpad scroll.
  let isDown = false, startX = 0, startScroll = 0, moved = false;

  rail.addEventListener('mousedown', function(e){
    isDown = true; moved = false;
    rail.classList.add('is-dragging');
    startX = e.pageX;
    startScroll = rail.scrollLeft;
  });
  window.addEventListener('mouseup', function(){
    isDown = false;
    rail.classList.remove('is-dragging');
  });
  window.addEventListener('mousemove', function(e){
    if (!isDown) return;
    e.preventDefault();
    const dx = e.pageX - startX;
    if (Math.abs(dx) > 4) moved = true;
    rail.scrollLeft = startScroll - dx;
  });
  // Prevent the drag from being read as a link click on the card underneath.
  rail.addEventListener('click', function(e){
    if (moved) { e.preventDefault(); e.stopPropagation(); }
  }, true);
})();

/* ── INTERSECTION REVEAL ─────────────────── */
(function(){
  const obs = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.isIntersecting){
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll(
    '.exp-item, .report-card, .skill-cell, .edu-card, .lead-item, [data-reveal]'
  ).forEach(function(el, i){
    el.style.transitionDelay = (i % 4) * 80 + 'ms';
    obs.observe(el);
  });
})();


/* ── SCROLL COMPANION: sidekick walks along as you scroll ── */
(function(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var src = document.querySelector('.hero .sidekick');
  if (!src) return;
  var comp = document.createElement('div');
  comp.className = 'companion';
  comp.setAttribute('aria-hidden','true');
  comp.innerHTML = src.outerHTML;
  document.body.appendChild(comp);
  comp.querySelectorAll('[id]').forEach(function(n){ n.removeAttribute('id'); });
  var sk = comp.querySelector('.sidekick');
  var thought = sk.querySelector('.sk-thought'); if (thought) thought.remove();
  var POSES = [['#experience','think'],['#research','point'],['#skills','type'],
               ['#education','think'],['#leadership','point'],['#contact','dance']];
  var idle;
  function setPose(p){ sk.className = 'sidekick pose-' + p; }
  function walk(){ setPose('walk'); clearTimeout(idle); idle = setTimeout(settle, 700); }
  function settle(){
    var pose = 'walk';
    for (var i = 0; i < POSES.length; i++){
      var el = document.querySelector(POSES[i][0]);
      if (el){
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight*0.6 && r.bottom > window.innerHeight*0.25){ pose = POSES[i][1]; break; }
      }
    }
    setPose(pose);
  }
  var last = window.scrollY;
  window.addEventListener('scroll', function(){
    var foot = document.querySelector('footer');
    var nearFoot = foot && foot.getBoundingClientRect().top < window.innerHeight*1.1;
    comp.classList.toggle('is-visible', window.scrollY > window.innerHeight*0.6 && !nearFoot);
    if (window.scrollY !== last){ walk(); last = window.scrollY; }
  }, {passive:true});
  settle();
})();

/* ── FOOTER CITY: night skyline with a walking sidekick ── */
(function(){
  var foot = document.querySelector('footer');
  var src = document.querySelector('.hero .sidekick');
  if (!foot || !src || foot.querySelector('.city')) return;
  var city = document.createElement('div');
  city.className = 'city'; city.setAttribute('aria-hidden','true');
  var stars = document.createElement('div'); stars.className = 'city-stars';
  for (var i = 0; i < 14; i++){
    var s = document.createElement('i');
    s.style.left = (Math.random()*96) + '%';
    s.style.top = (Math.random()*45) + '%';
    s.style.animationDelay = (Math.random()*3) + 's';
    stars.appendChild(s);
  }
  city.appendChild(stars);
  var sky = document.createElement('div'); sky.className = 'city-sky';
  for (var j = 0; j < 16; j++){
    var b = document.createElement('div'); b.className = 'cb';
    b.style.height = (20 + Math.random()*48) + 'px';
    b.style.left = (j*6.25 + Math.random()*2) + '%';
    b.style.background = (j % 2 ? 'var(--deep)' : 'var(--surface)');
    sky.appendChild(b);
  }
  city.appendChild(sky);
  var moon = document.createElement('div'); moon.className = 'city-moon'; city.appendChild(moon);
  var w = document.createElement('div'); w.className = 'city-walker';
  var cloneWrap = document.createElement('div'); cloneWrap.innerHTML = src.outerHTML;
  var clone = cloneWrap.firstElementChild;
  clone.removeAttribute('id');
  clone.querySelectorAll('[id]').forEach(function(n){ n.removeAttribute('id'); });
  var th = clone.querySelector('.sk-thought'); if (th) th.remove();
  w.appendChild(clone);
  city.appendChild(w);
  foot.appendChild(city);
})();
