/* =====================================================================
   nav-game.js — hero game for the scroll hero (SINGLE FILE)
   Contains: config + CSS + markup + logic. Replaces nav-game.css AND the
   old nav-game.js. Needs the existing #home, #sheet and the ROBOT (.sk-*)
   + pose-walk / pose-dance CSS that is already inside index.html.
   ===================================================================== */
(function () {
  "use strict";

  /* ---------- EDIT ME: everything you'd want to tweak ---------- */
  var CONFIG = {
    title: "Elaf Alnayer",
    subtitle: "Start by walking over a desired section, or click it",
    hintKey: "← → / A D to walk · hover a folder · or scroll ↓",
    hintTouch: "tap a folder to walk there · or scroll ↓",
    loadingMs: 2600,   // minimum fake-load time
    arrivalMs: 700,    // the "beat" standing on a folder before it opens
    speed: 0.26,       // walking speed, fraction of screen width per second
    folders: [
      // type: "section" -> smooth-scrolls to an #id on this page
      //       "link"    -> goes to a URL / file (same tab)
      //       "event"   -> fires document event "hg:open" {detail:{id}}
      // color: folder + label accent (any CSS hex colour)
      { id: "research", label: "Research", type: "section", href: "#research", color: "#4da8ff" },
      { id: "profile",  label: "Profile",  type: "section", href: "#dossier",  color: "#ff4d29" },
      { id: "cv",       label: "CV",       type: "link",    href: "Elaf-Alnayer-CV.pdf", color: "#8ec2ff" },
      { id: "contact",  label: "Contact",  type: "section", href: "#contact",  color: "#ff8a5c" }
    ]
  };

  var home = document.getElementById("home");
  var sheet = document.getElementById("sheet");
  if (!home) return;
  (function heal() {   // if a missing </div> trapped the sheet inside the 100vh hero, move it back out
    var parent = home.parentNode, sp = document.querySelector(".scrollspace");
    if (sp && home.contains(sp)) parent.insertBefore(sp, home.nextSibling);
    if (sheet && home.contains(sheet)) parent.insertBefore(sheet, sp && sp.parentNode === parent ? sp.nextSibling : home.nextSibling);
  })();
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- CSS (injected, all scoped to #hg / #home) ---------- */
  var css = [
    "html.hg-lock{overflow:hidden}",
    "#home .cue{opacity:.55}",
    "#hg{position:absolute;inset:0;z-index:2;pointer-events:none;color:#fff;font:400 10px/1.8 'Press Start 2P',monospace}",
    "#hg a,#hg button{pointer-events:auto}",
    "#hg button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}",

    /* header */
    ".hg-head{position:absolute;left:0;right:0;top:clamp(64px,13vh,130px);text-align:center;padding:0 16px;opacity:0;transform:translateY(-10px);transition:opacity .6s .15s,transform .6s .15s}",
    ".hg-title{font:400 clamp(16px,3.6vw,30px)/1.4 'Press Start 2P',monospace;margin:0 0 16px;letter-spacing:0}",
    ".hg-sub{font-size:clamp(7px,1.35vw,11px);color:#bbb;max-width:640px;margin:0 auto;line-height:2}",
    ".hg-hint{font-size:clamp(6px,1.1vw,8px);color:#777;margin-top:10px;line-height:2}",
    ".hg-touch{display:none}@media (hover:none){.hg-key{display:none}.hg-touch{display:inline}}",
    "#hg.ready .hg-head{opacity:1;transform:none}",

    /* folders: icon sits on the ground line, label underneath it; each folder has its own --fc colour */
    ".hg-folders{position:absolute;left:0;right:0;bottom:10vh;display:flex;justify-content:space-around;padding:0 4%;opacity:0;transition:opacity .6s .3s}",
    "#hg.ready .hg-folders{opacity:1}",
    ".hg-f{display:flex;flex-direction:column;align-items:center;width:clamp(64px,17vw,140px);color:#fff;text-decoration:none}",
    ".hg-f svg{width:78%;height:auto;display:block;image-rendering:pixelated;shape-rendering:crispEdges;filter:drop-shadow(4px 4px 0 var(--fc-s,rgba(255,255,255,.14)));transition:transform .2s}",
    ".hg-f:hover svg,.hg-f:focus-visible svg,.hg-f.hot svg{transform:translateY(-8px)}",
    ".hg-gap{height:max(0px,calc(7vh - 26px))}",
    ".hg-lab{position:relative;height:26px;text-align:center}",
    ".hg-lab span{display:inline-block;font-size:clamp(6px,1.5vw,9px);line-height:18px;padding:0 6px;white-space:nowrap}",
    ".hg-lab i{position:absolute;left:0;bottom:0;height:3px;width:0;background:var(--fc,#fff)}",
    ".hg-f.hot .hg-lab span,.hg-f:hover .hg-lab span,.hg-f:focus-visible .hg-lab span{background:var(--fc,#fff);color:#000}",
    "#hg a:focus-visible,#hg button:focus-visible{outline:3px solid #fff;outline-offset:4px}",

    /* pixel-sprite character (assets/*.png, 64x64 transparent) */
    ".hg-spr{display:none;width:100%;height:100%}",
    ".hg-spr img{width:100%;height:100%;object-fit:contain;object-position:bottom;display:block;image-rendering:pixelated;transform:scale(1.3);transform-origin:50% 100%;filter:drop-shadow(0 0 1px rgba(255,255,255,.55)) drop-shadow(1px 0 0 rgba(255,255,255,.35)) drop-shadow(-1px 0 0 rgba(255,255,255,.35))}",
    "#hg.ready .hg-spr{display:block}",
    ".hg-spr.off{display:none!important}",
    "#hg.ready .sidekick.show{display:block}",
    "#hg.ready .sidekick{display:none}",

    /* walking trail: little dashes left behind on the ground */
    ".hg-trail{position:absolute;height:2px;width:14px;border-radius:1px;background:#fff;opacity:0;pointer-events:none;z-index:3}",

    /* character wrapper: x-position + scale come from JS */
    ".hg-char{position:absolute;left:0;bottom:calc(17vh - 2px);width:46px;height:58px;transform-origin:50% 100%;z-index:4;will-change:transform;transition:bottom .7s cubic-bezier(.5,0,.3,1)}",
    "#hg:not(.ready) .hg-char{bottom:46vh}",
    ".hg-flip,.hg-ci{width:100%;height:100%}",
    ".hg-ci{transform-origin:50% 100%}",
    ".hg-char[data-s=spin] .hg-ci{animation:hg-turn 1.1s steps(8) infinite}",
    ".hg-char[data-s=idle] .hg-ci{animation:hg-breathe 1.6s steps(2) infinite}",
    "@keyframes hg-turn{from{transform:perspective(400px) rotateY(0)}to{transform:perspective(400px) rotateY(360deg)}}",
    "@keyframes hg-breathe{50%{transform:translateY(-2px)}}",

    /* sidekick -> black & white, layered for the walking pose:
       legs < body < neck < arms < head < hair < pin */
    "#hg .sidekick{transition:none}",
    "#hg .sk-leg{background:#fff;z-index:0}",
    "#hg .sk-body{z-index:1;background:#000;border-color:#fff;box-shadow:none}",
    "#hg .sk-nk{z-index:2;border-bottom-color:#fff}",
    "#hg .sk-arm{z-index:3;background:#fff}",
    "#hg .sk-head{z-index:4;background:#000;border:1.5px solid #fff}",
    "#hg .sk-e,#hg .sk-er{background:#fff;box-shadow:none}",
    "#hg .sk-m{background:#fff}",
    "#hg .sk-hair{z-index:5;top:-3px;width:26px;height:14px;margin-left:-13px;border-radius:12px 12px 9px 9px;background:#fff;box-shadow:-9px 1px 0 -2px #fff,-8px 5px 0 -2px #fff,-4px -4px 0 -1px #fff,0 -5px 0 -1px #fff,4px -4px 0 -1px #fff,8px -2px 0 -2px #fff,9px 3px 0 -2px #fff,6px 6px 0 -2px #fff,-6px 6px 0 -2px #fff}",
    "#hg .sk-hair::before,#hg .sk-hair::after{content:'';position:absolute;top:-4px;width:7px;height:7px;border-radius:50%;background:#fff}",
    "#hg .sk-hair::before{left:-3px}",
    "#hg .sk-hair::after{right:-2px}",
    "#hg .sk-bl{top:12px;width:3px;height:2px;border-radius:50%;background:rgba(255,255,255,.4)}",
    "#hg .sk-bl.l{left:1px}#hg .sk-bl.r{right:1px}",
    "#hg .sk-pin{z-index:6;background:#000;box-shadow:none}",
    "#hg .sk-sh{background:radial-gradient(ellipse,rgba(255,255,255,.28),transparent 75%)}",
    "#hg .pose-walk .sk-hair,#hg .pose-walk .sk-pin{animation:bob .6s ease-in-out infinite}",

    /* loader */
    ".hg-load{position:absolute;left:50%;bottom:26vh;width:min(280px,70vw);transform:translateX(-50%);text-align:center;transition:opacity .45s,transform .45s}",
    ".hg-bar{height:16px;border:3px solid #fff;margin:12px 0;padding:2px}",
    ".hg-bar i{display:block;height:100%;width:0;background:#fff}",
    ".hg-pct{font-size:10px}",
    "#hg.ready .hg-load{opacity:0;transform:translate(-50%,12px);pointer-events:none}",
    ".hg-skip{position:absolute;right:var(--gap,20px);bottom:calc(9vh + 14px);z-index:5;padding:8px 10px;border:2px solid #fff!important;font-size:8px;color:#fff}",
    ".hg-skip:hover{background:#fff!important;color:#000}",
    "#hg.ready .hg-skip{display:none}",
    /* main page = the hero game only (no long scroll); sections open in their own full-screen page */
    "#sheet,.scrollspace,body>footer{display:none!important}",
    "#hg-page{display:none}",
    "#hg-page.open{display:block;position:fixed;inset:0;z-index:35;overflow-y:auto;overscroll-behavior:contain;width:100%;margin:0;border-radius:0;transition:none;background:#fff;color:#111}",
    "#hg-page.open>section{padding-top:150px;animation:hg-in .35s}",
    "html.hg-view{overflow:hidden}",
    "@keyframes hg-in{from{opacity:0;transform:translateY(10px)}}",
    ".hg-home{position:fixed;left:var(--gap,20px);bottom:20px;z-index:70;padding:10px 12px;border:2px solid #4da8ff;background:#0a0e1a;color:#eef2fa;font:400 9px/1.4 'Press Start 2P',monospace;cursor:pointer;opacity:0;transform:translateY(12px);pointer-events:none;transition:opacity .3s,transform .3s}",
    ".hg-home.show{opacity:1;transform:none;pointer-events:auto}",
    ".hg-home:hover{background:#fff;color:#000}.hg-home:focus-visible{outline:3px solid #fff;outline-offset:4px}",
    "@media (prefers-reduced-motion:reduce){.hg-home{transition:none}#hg *,#hg{animation:none!important;transition:none!important}.hg-trail{display:none}}"
  ].join("\n");
  var st = document.createElement("style"); st.id = "hg-css"; st.textContent = css; document.head.appendChild(st);

  /* ---------- markup ---------- */
  var folderSvg = function (c) {
    var col = c.color || "#fff";
    return '<svg viewBox="0 0 16 13" aria-hidden="true"><rect x="0" y="0" width="7" height="3" fill="' + col + '" opacity=".55"/>' +
      '<rect x="0" y="2" width="16" height="11" fill="' + col + '"/><rect x="0" y="12" width="16" height="1" fill="#000" opacity=".35"/>' +
      '<rect x="2" y="5" width="12" height="1" fill="#000" opacity=".25"/><rect x="2" y="8" width="8" height="1" fill="#000" opacity=".25"/></svg>';
  };

  var robot = '<div class="sidekick" aria-hidden="true">' +
    '<i class="sk-leg l"></i><i class="sk-leg r"></i><i class="sk-body"></i><i class="sk-nk"></i>' +
    '<i class="sk-arm l"></i><i class="sk-arm r"></i>' +
    '<i class="sk-head"><i class="sk-e l"></i><i class="sk-e r"></i><i class="sk-er l"></i><i class="sk-er r"></i><i class="sk-m"></i><i class="sk-bl l"></i><i class="sk-bl r"></i></i>' +
    '<i class="sk-hair"></i><i class="sk-pin"></i><i class="sk-sh"></i></div>';

  var hg = document.createElement("div");
  hg.id = "hg";
  hg.innerHTML =
    '<div class="hg-head"><div class="hg-title"></div><p class="hg-sub"></p>' +
    '<p class="hg-hint"><span class="hg-key"></span><span class="hg-touch"></span></p></div>' +
    '<div class="hg-folders" role="navigation" aria-label="Sections"></div>' +
    '<div class="hg-char" data-s="spin"><div class="hg-flip"><div class="hg-ci">' + robot + '</div></div></div>' +
    '<div class="hg-load" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">LOADING' +
    '<div class="hg-bar"><i></i></div><div class="hg-pct">0%</div></div>' +
    '<button class="hg-skip" type="button">SKIP</button>';
  home.insertBefore(hg, home.firstChild);

  var $ = function (s) { return hg.querySelector(s); };
  $(".hg-title").textContent = CONFIG.title;
  $(".hg-sub").textContent = CONFIG.subtitle;
  $(".hg-key").textContent = CONFIG.hintKey;
  $(".hg-touch").textContent = CONFIG.hintTouch;

  var charEl = $(".hg-char"), flipEl = $(".hg-flip"), bot = $(".sidekick"),
      barFill = $(".hg-bar i"), pctEl = $(".hg-pct"), loader = $(".hg-load"), nav = $(".hg-folders");

  /* ---------- pixel sprites (your photos, cut in assets/) ---------- */
  var SPR = {
    idle:  ["shades", "phone"],          // gentle pose swap while standing
    walk:  ["walk", "back"],             // step + back view while moving
    dance: ["selfie", "arms"],           // celebration beat when a folder opens
    crouch:["crouch"]                    // crouches while a folder is arming
  };
  var ASSET = "assets/";
  var sprEl = document.createElement("div");
  sprEl.className = "hg-spr";
  var sprImg = document.createElement("img");
  sprImg.alt = ""; sprImg.draggable = false; sprImg.onerror = function(){ sprEl.classList.add("off"); bot.classList.add("show"); };
  sprEl.appendChild(sprImg);
  $(".hg-ci").appendChild(sprEl);
  var curList = "", sprIdx = 0, sprT = 0;
  function showSpr(name) { var src = ASSET + name + ".png"; if (sprImg.getAttribute("src") !== src) sprImg.src = src; }
  function setPoseList(list, dt) {
    if (!list || !SPR[list]) return;
    if (list !== curList) { curList = list; sprIdx = 0; sprT = 0; showSpr(SPR[list][0]); return; }
    if (SPR[list].length > 1) {
      sprT += dt || 0;
      if (sprT > 0.22) { sprT = 0; sprIdx = (sprIdx + 1) % SPR[list].length; showSpr(SPR[list][sprIdx]); }
    }
  }

  /* ---------- walking trail ---------- */
  var TRAIL_N = 26, trailEls = [], trailI = 0, trailAcc = 0;
  for (var ti = 0; ti < TRAIL_N; ti++) {
    var tel = document.createElement("i");
    tel.className = "hg-trail";
    hg.appendChild(tel);
    trailEls.push(tel);
  }
  function updateTrail(moving, dt, sp) {
    if (reduce) return;
    if (moving) {
      trailAcc += sp * dt;
      if (trailAcc > 9) {
        trailAcc = 0;
        var t = trailEls[trailI++ % TRAIL_N];
        t.style.left = (x - 7) + "px";
        t.style.bottom = "calc(17vh - 5px)";
        t.style.opacity = "0.5";
      }
    }
    for (var j = 0; j < TRAIL_N; j++) {
      var te = trailEls[j], o = parseFloat(te.style.opacity || "0");
      if (o > 0) te.style.opacity = Math.max(0, o - dt * 0.8) + "";
    }
  }

  /* ---------- preload every sprite; the loader waits for them ---------- */
  var imgsOk = false, imgsLeft = 0, imgsFail = 0;
  (function preload() {
    var names = ["shades", "walk", "back", "phone", "selfie", "arms", "crouch"];
    imgsLeft = names.length;
    names.forEach(function (n) {
      var im = new Image();
      var done = function (ok) { if (!ok) { imgsFail++; sprEl.classList.add("off"); bot.classList.add("show"); } imgsLeft--; if (imgsLeft <= 0) imgsOk = true; };
      im.onload = function(){done(true);}; im.onerror = function(){done(false);};
      im.src = ASSET + n + ".png";
    });
    setTimeout(function () { imgsOk = true; }, 2500);
  })();

  var folders = CONFIG.folders.map(function (c) {
    var a = document.createElement("a");
    a.className = "hg-f"; a.href = c.href;
    a.style.setProperty("--fc", c.color || "#fff");
    a.style.setProperty("--fc-s", (c.color || "#ffffff") + "59");
    a.innerHTML = folderSvg(c) + '<div class="hg-gap"></div><div class="hg-lab"><span></span><i></i></div>';
    a.querySelector("span").textContent = c.label;
    nav.appendChild(a);
    return { cfg: c, el: a, bar: a.querySelector(".hg-lab i"), c: 0 };
  });

  /* ---------- state ---------- */
  var W = 0, K = 3, x = 0, target = null, hoverSet = false, face = 1;
  var keys = { l: false, r: false };
  var ready = false, opening = false, locked = null, dwellF = null, dwellT = 0;
  var t0 = 0, fontsOk = false, lastPct = -1, last = 0, curS = "", curWalk = false, curDance = false;

  function measure() {
    var oldW = W; W = home.clientWidth;
    K = Math.max(1.8, Math.min(3.6, innerHeight / 240, innerWidth / 120));
    if (oldW && x) x = x / oldW * W;
    var hr = home.getBoundingClientRect();
    folders.forEach(function (f) { var r = f.el.getBoundingClientRect(); f.c = r.left - hr.left + r.width / 2; });
  }
  function clampX() { var p = 23 * K; x = Math.max(p, Math.min(W - p, x)); }
  function render() {
    charEl.style.transform = "translate3d(" + (x - 23) + "px,0,0) scale(" + K + ")";
    flipEl.style.transform = "scaleX(" + face + ")";
  }
  function setS(s) { if (s !== curS) { curS = s; charEl.setAttribute("data-s", s); } }
  function pose(walk, dance) {
    if (walk !== curWalk) { curWalk = walk; bot.classList.toggle("pose-walk", walk); }
    if (dance !== curDance) { curDance = dance; bot.classList.toggle("pose-dance", dance); }
  }

  /* ---------- loading / replay ---------- */
  function begin(skipLoad) {
    opening = false; locked = null; dwellF = null; dwellT = 0; target = null;
    ready = false; lastPct = -1; hg.classList.remove("ready");
    measure(); x = W / 2; face = 1; clampX(); render(); setS("spin"); pose(false, false);
    t0 = performance.now(); if (skipLoad) t0 = -1e9;
    if (!skipLoad) { document.documentElement.classList.add("hg-lock"); }
    setTimeout(function () { fontsOk = true; }, 3000);
  }
  function finish() {
    ready = true; document.documentElement.classList.remove("hg-lock");
    hg.classList.add("ready"); setS("idle"); measure(); last = performance.now();
  }
  fontsOk = !(document.fonts && document.fonts.ready);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fontsOk = true; });

  /* ---------- main loop ---------- */
  function loop(now) {
    requestAnimationFrame(loop);
    if (!ready) {
      var dur = reduce ? 300 : CONFIG.loadingMs, p = Math.min(1, (now - t0) / dur);
      var pc = Math.round(100 * (1 - Math.pow(1 - p, 2.2)));
      if (!fontsOk && pc > 92) pc = 92;
      if (pc !== lastPct) {
        lastPct = pc; barFill.style.width = pc + "%"; pctEl.textContent = pc + "%";
        loader.setAttribute("aria-valuenow", pc);
      }
      if (pc >= 100 && fontsOk && imgsOk) finish();
      return;
    }
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    var sp = Math.max(220, W * CONFIG.speed), dir = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), moving = false;
    if (!opening) {
      if (dir) { target = null; x += dir * sp * dt; face = dir; moving = true; }
      else if (target !== null) {
        var d = target - x;
        if (reduce || Math.abs(d) <= Math.max(2, sp * dt)) { x = target; target = null; }
        else { x += (d > 0 ? 1 : -1) * sp * dt; face = d > 0 ? 1 : -1; moving = true; }
      }
      clampX();
    }
    render();

    /* arrival: stand on a folder for a beat -> opens */
    var thr = Math.max(26, 18 * K), near = null;
    for (var i = 0; i < folders.length; i++) if (Math.abs(x - folders[i].c) < thr) { near = folders[i]; break; }
    folders.forEach(function (f) { f.el.classList.toggle("hot", f === near); });
    if (!near) locked = null;
    var arming = near && !moving && !opening && near !== locked && target === null;
    if (arming) {
      if (dwellF !== near) { dwellF = near; dwellT = 0; }
      dwellT += dt * 1000;
      near.bar.style.width = Math.min(100, dwellT / CONFIG.arrivalMs * 100) + "%";
      if (dwellT >= CONFIG.arrivalMs) open(near);
    } else if (dwellF) { dwellF.bar.style.width = "0"; dwellF = null; dwellT = 0; }

    pose(moving, !!arming && dwellT > 150);
    setS(moving ? "walk" : "idle");
    setPoseList(moving ? "walk" : (opening ? "dance" : (arming && dwellT > 150 ? "crouch" : "idle")), dt);
    updateTrail(moving, dt, sp);
  }

  /* ---------- opening ---------- */
  function open(f) {
    if (opening) return;
    opening = true; locked = f; pose(false, true);
    setTimeout(function () {
      var c = f.cfg;
      if (c.type === "link") { window.location.href = c.href; return; }
      if (c.type === "event") document.dispatchEvent(new CustomEvent("hg:open", { detail: { id: c.id } }));
      else showSection(c.href.replace("#", ""), true);
      f.bar.style.width = "0"; dwellF = null; dwellT = 0;
      setTimeout(function () { opening = false; pose(false, false); }, 500);
    }, reduce ? 0 : 250);
  }
  function walkTo(f, byHover) { if (!ready || opening) return; target = f.c; hoverSet = !!byHover; }
  function atFolder(f) { return Math.abs(x - f.c) < Math.max(26, 18 * K); }

  /* ---------- input ---------- */
  folders.forEach(function (f) {
    f.el.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") walkTo(f, true); });
    f.el.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse" && hoverSet && !opening) target = null; });
    f.el.addEventListener("focus", function () { walkTo(f, false); });
    f.el.addEventListener("click", function (e) {
      e.preventDefault();
      if (!ready || opening) return;
      if (atFolder(f)) open(f); else walkTo(f, false);
    });
  });
  home.addEventListener("click", function (e) { /* click empty stage = walk there */
    if (!ready || opening || e.target.closest("a,button,nav,.peek")) return;
    target = e.clientX - home.getBoundingClientRect().left; hoverSet = false;
  });
  $(".hg-skip").addEventListener("click", function () { t0 = -1e9; fontsOk = true; });

  function heroVisible() { return !document.documentElement.classList.contains("hg-view"); }
  function keyDir(e) {
    var k = e.key;
    if (k === "ArrowLeft" || k === "a" || k === "A") return "l";
    if (k === "ArrowRight" || k === "d" || k === "D") return "r";
    return null;
  }
  addEventListener("keydown", function (e) {
    var d = keyDir(e);
    if (!d || !ready || e.ctrlKey || e.metaKey || e.altKey || !heroVisible()) return;
    if (/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "")) return;
    keys[d] = true; if (e.key.indexOf("Arrow") === 0) e.preventDefault();
  });
  addEventListener("keyup", function (e) { var d = keyDir(e); if (d) keys[d] = false; });
  addEventListener("blur", function () { keys.l = keys.r = false; });
  addEventListener("resize", function () { measure(); clampX(); if (ready) render(); });
  addEventListener("pageshow", function (e) { if (e.persisted) begin(true), finish(); });

  /* nav "~/play" replays the intro */
  var play = document.querySelector("[data-play]");
  function replay() { setView(null); if (location.hash) history.replaceState(null, "", location.pathname + location.search); begin(false); }
  if (play) play.addEventListener("click", function (e) { e.preventDefault(); replay(); });
  window.HeroGame = { replay: replay };

  /* ---------- sections open as their own page; MAIN goes back ---------- */
  var rootEl = document.documentElement;
  function jumpTop() { var h = rootEl; h.style.scrollBehavior = "auto"; window.scrollTo(0, 0); h.style.scrollBehavior = ""; }
  function sectionFor(id) { var el = id && document.getElementById(id); return el && el.tagName === "SECTION" && sheet && sheet.contains(el) ? el : null; }
  var page = document.createElement("div");
  page.id = "hg-page"; page.className = "sheet"; page.setAttribute("role", "region"); page.setAttribute("aria-label", "Section");
  document.body.appendChild(page);
  var curEl = null, slotEl = null, footEl = document.querySelector("body>footer"), footSlot = null;
  function closeSection() {
    if (!curEl) return;
    slotEl.parentNode.insertBefore(curEl, slotEl); slotEl.parentNode.removeChild(slotEl);
    if (footEl && footSlot) { footSlot.parentNode.insertBefore(footEl, footSlot); footSlot.parentNode.removeChild(footSlot); }
    curEl.classList.remove("hg-on"); curEl = slotEl = footSlot = null;
    page.classList.remove("open"); rootEl.classList.remove("hg-view");
  }
  function openSection(el) {
    if (curEl === el) return;
    closeSection();
    slotEl = document.createComment("hg-slot"); el.parentNode.insertBefore(slotEl, el);
    page.appendChild(el); el.classList.add("hg-on");
    [].forEach.call(el.querySelectorAll(".rv"), function (n) { n.classList.add("in"); });
    if (footEl) { footSlot = document.createComment("hg-foot"); footEl.parentNode.insertBefore(footSlot, footEl); page.appendChild(footEl); }
    curEl = el; page.classList.add("open"); rootEl.classList.add("hg-view"); page.scrollTop = 0;
  }
  function setView(el) { keys.l = keys.r = false; if (el) openSection(el); else closeSection(); toggleHome(); if (typeof markMenu === "function") markMenu(); }
  function showSection(id, push) {
    var el = sectionFor(id); if (!el) return false;
    if (push && location.hash !== "#" + id) history.pushState(null, "", "#" + id);
    setView(el); return true;
  }
  function showMain(push) {
    if (push && location.hash) history.pushState(null, "", location.pathname + location.search);
    setView(null);
  }
  function route() { var el = sectionFor(location.hash.slice(1)); setView(el); }
  addEventListener("popstate", route); addEventListener("hashchange", route);

  var homeBtn = document.createElement("button");
  homeBtn.type = "button"; homeBtn.className = "hg-home"; homeBtn.textContent = "\u2190 MAIN";
  homeBtn.setAttribute("aria-label", "Back to the main page");
  homeBtn.addEventListener("click", function () { showMain(true); });
  document.body.appendChild(homeBtn);
  function toggleHome() { homeBtn.classList.toggle("show", rootEl.classList.contains("hg-view")); }

  function wire(a) {                                            // any in-page link: section -> own page, #home -> main
    a.addEventListener("click", function (e) {
      var id = (a.getAttribute("href") || "").slice(1);
      if (id === "home") { e.preventDefault(); showMain(true); }
      else if (sectionFor(id)) { e.preventDefault(); showSection(id, true); }
    });
  }
  /* top menu is built from CONFIG.folders, so menu names always match the folder names */
  var menuLinks = [];
  var navList = document.querySelector("nav ul");
  if (navList) {
    navList.innerHTML = "";
    var items = [{ label: "main", href: "#home" }].concat(CONFIG.folders.map(function (f) {
      return { label: f.label.toLowerCase(), href: f.href, ext: f.type === "link" };
    }));
    items.forEach(function (it) {
      var li = document.createElement("li"), a = document.createElement("a");
      a.href = it.href; a.textContent = "~/" + it.label;
      if (it.ext) { a.target = "_blank"; a.rel = "noopener"; } else wire(a);
      li.appendChild(a); navList.appendChild(li); menuLinks.push(a);
    });
  }
  [].forEach.call(document.querySelectorAll(".peek"), wire);
  function markMenu() {
    var cur = curEl ? "#" + curEl.id : "#home";
    menuLinks.forEach(function (a) { if (a.getAttribute("href") === cur) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  }
  addEventListener("keydown", function (e) {                    // Esc / Home key = back to main
    if ((e.key === "Escape" || e.key === "Home") && rootEl.classList.contains("hg-view") &&
        !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "")) { e.preventDefault(); showMain(true); }
  });

  /* ---------- safety net: keeps the page usable even if the inline script in index.html errors ---------- */
  function fullToggle() { if (sheet) sheet.classList.toggle("full", sheet.getBoundingClientRect().top <= innerHeight * 0.5); }
  addEventListener("scroll", fullToggle, { passive: true }); addEventListener("resize", fullToggle); fullToggle();
  var rvEls = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window) {
    var rvIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); rvIO.unobserve(e.target); } });
    }, { threshold: 0.1 });
    rvEls.forEach(function (el) { rvIO.observe(el); });
  } else rvEls.forEach(function (el) { el.classList.add("in"); });

  function dropDupes() { [].forEach.call(document.querySelectorAll('a[aria-label="Back to the main page"]'), function (n) { n.parentNode.removeChild(n); }); }
  dropDupes(); setTimeout(dropDupes, 0); addEventListener("load", dropDupes);

  /* ---------- go ---------- */
  var deepLinked = !!sectionFor(location.hash.slice(1));
  begin(deepLinked || reduce);          // deep link -> skip the intro
  requestAnimationFrame(loop);
  route();                              // open #research / #dossier / #contact straight away
})();
