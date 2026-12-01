/* =====================================================================
   liquid-reveal.js — your portrait as a sticker on the contact page.
   Hover = a colourful fluid simulation (WebGL2) that reveals a second,
   "crunchy" pixel-dither version of the picture underneath.
   Single file: CSS + markup + sim.  Add before </body>:
       <script src="liquid-reveal.js" defer></script>
   ===================================================================== */
(function () {
  "use strict";

  /* ---------- EDIT ME ---------- */
  var CFG = {
    top: "poses.png",  // your cut-out picture (transparent PNG)
    bottom: "",        // optional: your own 2nd image. "" = auto crunchy pixel version + the reveal text
    revealText: "BUSY|WORKING",   // what appears in the liquid ("|" = new line). "" = no text
    pixels: 64,        // crunchiness of the pixel version (lower = chunkier)
    width: 340,        // size in px (max)
    rotate: 0,         // tilt in degrees
    shadow: 0.34,      // 0 = no shadow, 1 = very dark shadow under the poses
    pageBg: "#ffffff", // contact-page colour, matched to the picture's white background ("" = leave page as is)
    blend: "",         // optional CSS blend mode for a JPG on a dark page
    hint: "hover me",
    alt: "Seven poses of Elaf Alnayer. Move the cursor over them to reveal that she is busy working."
  };

  var form = document.getElementById("cf");
  if (!form) return;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- markup + css ---------- */
  var st = document.createElement("style");
  st.textContent =
    ".lr{position:relative;margin:0;width:min(100%," + CFG.width + "px);justify-self:center;align-self:center;aspect-ratio:4/5;transform:rotate(" + CFG.rotate + "deg);--h:300}" +
    ".lr-in{position:absolute;inset:0}" +
    ".lr-soft .lr-in{-webkit-mask-image:linear-gradient(to right,transparent,#000 16%,#000 84%,transparent),linear-gradient(to bottom,transparent,#000 14%,#000 86%,transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(to right,transparent,#000 16%,#000 84%,transparent),linear-gradient(to bottom,transparent,#000 14%,#000 86%,transparent);mask-composite:intersect}" +
    ".lr-c{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;cursor:none}" +
    ".lr-dot{position:absolute;left:0;top:0;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;border:2px solid hsl(var(--h) 95% 62%);box-shadow:0 0 14px hsl(var(--h) 95% 60%),inset 0 0 8px hsl(var(--h) 95% 60%);pointer-events:none;opacity:0;transition:opacity .2s}" +
    ".lr-dot.on{opacity:1}" +
    ".lr-hint{position:absolute;left:0;right:0;bottom:-26px;text-align:center;font:400 11px 'DM Mono',monospace;letter-spacing:2px;text-transform:uppercase;color:#555;transition:opacity .5s;pointer-events:none}" +
    ".lr-hint.off{opacity:0}" +
    (CFG.pageBg ? "#hg-page #contact{background:" + CFG.pageBg + "!important;color:#111!important;--ink:#fff;--card:#fff;--mag:#000;--cy:#000;--lime:#000;--cream:#000;--mut:#666}" : "");
  document.head.appendChild(st);

  var fig = document.createElement("figure");
  fig.className = "lr";
  fig.innerHTML = '<div class="lr-in"><canvas class="lr-c" role="img"></canvas></div><span class="lr-dot"></span><span class="lr-hint"></span>';
  fig.querySelector("canvas").setAttribute("aria-label", CFG.alt);
  fig.querySelector(".lr-hint").textContent = CFG.hint;
  if (CFG.blend) fig.style.mixBlendMode = CFG.blend;
  form.parentNode.replaceChild(fig, form);
  var cv = fig.querySelector("canvas"), hint = fig.querySelector(".lr-hint"), dot = fig.querySelector(".lr-dot");

  /* ---------- images ---------- */
  function load(src, cb) {
    var i = new Image();
    i.onload = function () { cb(i); };
    i.onerror = function () { cb(null); };
    i.src = src;
  }
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function crunchy(img) {            // pixelate + ordered-dither to black / grey / white (keeps transparency)
    var w = CFG.pixels, h = Math.max(1, Math.round(w * (img.naturalHeight || img.height) / (img.naturalWidth || img.width)));
    var c = document.createElement("canvas"); c.width = w; c.height = h;
    var x = c.getContext("2d"); x.drawImage(img, 0, 0, w, h);
    var d = x.getImageData(0, 0, w, h), p = d.data;
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) {
      var k = (j * w + i) * 4, g = (p[k] * .3 + p[k + 1] * .59 + p[k + 2] * .11) / 255;
      g = Math.min(1, Math.max(0, (g - .5) * 1.5 + .5));
      var t = (BAYER[(j % 4) * 4 + (i % 4)] + .5) / 16, q = Math.floor(g * 3 + t) / 3 * 255;
      p[k] = p[k + 1] = p[k + 2] = q; p[k + 3] = p[k + 3] > 128 ? 255 : 0;
    }
    x.putImageData(d, 0, 0);
    if (CFG.revealText) pixelText(x, w, h);
    var s = 10, o = document.createElement("canvas"); o.width = w * s; o.height = h * s;
    var ox = o.getContext("2d"); ox.imageSmoothingEnabled = false; ox.drawImage(c, 0, 0, o.width, o.height);
    return o;
  }
  function pixelText(x, w, h) {      // chunky pixel text: black letters with a white 1px outline
    var lines = CFG.revealText.split("|"), longest = Math.max.apply(null, lines.map(function (l) { return l.length; }));
    var fs = 8 * Math.max(1, Math.floor(w * .88 / (8 * longest)));
    var t = document.createElement("canvas"); t.width = w; t.height = h;
    var tx = t.getContext("2d"); tx.font = fs + "px 'Press Start 2P', monospace"; tx.textAlign = "center"; tx.textBaseline = "middle"; tx.fillStyle = "#000";
    lines.forEach(function (l, i) { tx.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * (fs + 4)); });
    var g = tx.getImageData(0, 0, w, h).data, base = x.getImageData(0, 0, w, h), p = base.data, i, j, k, dx, dy;
    function on(i2, j2) { return i2 >= 0 && j2 >= 0 && i2 < w && j2 < h && g[(j2 * w + i2) * 4 + 3] > 110; }
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) {
      k = (j * w + i) * 4;
      if (on(i, j)) { p[k] = p[k + 1] = p[k + 2] = 0; p[k + 3] = 255; continue; }
      var near = false;
      for (dy = -1; dy <= 1 && !near; dy++) for (dx = -1; dx <= 1; dx++) if (on(i + dx, j + dy)) { near = true; break; }
      if (near) { p[k] = p[k + 1] = p[k + 2] = 255; p[k + 3] = 255; }
    }
    x.putImageData(base, 0, 0);
  }
  function fontReady(cb) {
    var done = false; function fin() { if (!done) { done = true; cb(); } }
    if (!CFG.revealText || !document.fonts || !document.fonts.load) return fin();
    document.fonts.load("16px 'Press Start 2P'", "BUSY").then(fin, fin); setTimeout(fin, 1500);
  }
  function hasAlpha(img) {
    try {
      var c = document.createElement("canvas"); c.width = c.height = 48;
      var x = c.getContext("2d"); x.drawImage(img, 0, 0, 48, 48);
      var p = x.getImageData(0, 0, 48, 48).data;
      for (var i = 3; i < p.length; i += 4) if (p[i] < 250) return true;
    } catch (e) {}
    return false;
  }
  function withImages(cb) {
    load(CFG.top, function (top) {
      if (!top) { hint.textContent = "add " + CFG.top + " next to index.html"; return; }
      var alpha = hasAlpha(top);
      fig.classList.add(alpha ? "lr-cut" : "lr-soft");
      fig.style.aspectRatio = (top.naturalWidth / top.naturalHeight).toFixed(4);
      if (CFG.bottom) load(CFG.bottom, function (b) { cb(top, b || crunchy(top), alpha); });
      else fontReady(function () { cb(top, crunchy(top), alpha); });
    });
  }
  function size(o) { return (o.naturalWidth || o.width) / (o.naturalHeight || o.height); }

  /* ---------- colour + pointer ---------- */
  function hsv(h, s, v) {
    var i = Math.floor(h * 6), f = h * 6 - i, p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
    return [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][i % 6];
  }
  var ptr = { px: null, py: null, moved: false, queue: [], hue: .88 };
  function setHue(h) { ptr.hue = h % 1; fig.style.setProperty("--h", Math.round(ptr.hue * 360)); }
  function onMove(e) {
    var r = cv.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width, y = 1 - (e.clientY - r.top) / r.height;
    dot.style.transform = "translate(" + (e.clientX - r.left) + "px," + (e.clientY - r.top) + "px)"; dot.classList.add("on");
    if (ptr.px !== null) {
      setHue(ptr.hue + Math.hypot(x - ptr.px, y - ptr.py) * 1.1);
      ptr.queue.push([x, y, x - ptr.px, y - ptr.py, hsv(ptr.hue, .85, 1)]);
    }
    ptr.px = x; ptr.py = y;
    if (!ptr.moved) { ptr.moved = true; hint.classList.add("off"); }
  }
  function onLeave() { ptr.px = null; dot.classList.remove("on"); }
  cv.addEventListener("pointermove", onMove);
  cv.addEventListener("pointerleave", onLeave);
  cv.addEventListener("pointercancel", onLeave);

  /* ---------- WebGL2 fluid ---------- */
  var gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
  var glOK = !!gl && !!(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"));

  function startGL(topImg, botSrc, alphaImg) {
    var VS = "#version 300 es\nprecision highp float;in vec2 aPos;out vec2 vUv,vL,vR,vT,vB;uniform vec2 texel;" +
      "void main(){vUv=aPos*.5+.5;vL=vUv-vec2(texel.x,0.);vR=vUv+vec2(texel.x,0.);vT=vUv+vec2(0.,texel.y);vB=vUv-vec2(0.,texel.y);gl_Position=vec4(aPos,0.,1.);}";
    var HEAD = "#version 300 es\nprecision highp float;precision highp sampler2D;in vec2 vUv,vL,vR,vT,vB;out vec4 o;\n";
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
    var vs = sh(gl.VERTEX_SHADER, VS);
    function prog(fs) {
      var p = gl.createProgram(); gl.attachShader(p, vs); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, HEAD + fs));
      gl.bindAttribLocation(p, 0, "aPos"); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
      return { p: p, u: u };
    }
    var P = {
      splat: prog("uniform sampler2D uT;uniform float aspect,radius;uniform vec3 color;uniform vec2 point;" +
        "void main(){vec2 p=vUv-point;p.x*=aspect;o=vec4(texture(uT,vUv).xyz+exp(-dot(p,p)/radius)*color,1.);}"),
      adv: prog("uniform sampler2D uV,uS;uniform vec2 uTex;uniform float dt,diss;" +
        "void main(){vec2 c=vUv-dt*texture(uV,vUv).xy*uTex;o=texture(uS,c)/(1.+diss*dt);o.a=1.;}"),
      div: prog("uniform sampler2D uV;void main(){float L=texture(uV,vL).x,R=texture(uV,vR).x,T=texture(uV,vT).y,B=texture(uV,vB).y;vec2 C=texture(uV,vUv).xy;" +
        "if(vL.x<0.)L=-C.x;if(vR.x>1.)R=-C.x;if(vT.y>1.)T=-C.y;if(vB.y<0.)B=-C.y;o=vec4(.5*(R-L+T-B),0.,0.,1.);}"),
      prs: prog("uniform sampler2D uP,uD;void main(){float L=texture(uP,vL).x,R=texture(uP,vR).x,T=texture(uP,vT).x,B=texture(uP,vB).x;" +
        "o=vec4((L+R+B+T-texture(uD,vUv).x)*.25,0.,0.,1.);}"),
      grad: prog("uniform sampler2D uP,uV;void main(){float L=texture(uP,vL).x,R=texture(uP,vR).x,T=texture(uP,vT).x,B=texture(uP,vB).x;" +
        "vec2 v=texture(uV,vUv).xy;v-=vec2(R-L,T-B);o=vec4(v,0.,1.);}"),
      clr: prog("uniform sampler2D uT;uniform float v;void main(){o=v*texture(uT,vUv);}"),
      show: prog("uniform sampler2D uTop,uBot,uDye;uniform float cA,iA1,iA2,uHas,uPad,uShA;" +
        "vec2 cv(vec2 uv,float ia){vec2 s=cA>ia?vec2(1.,ia/cA):vec2(cA/ia,1.);return ((uv-.5)*uPad)*s+.5;}" +
        "vec4 S(sampler2D t,vec2 uv,float ia){vec2 u=cv(uv,ia);vec4 c=texture(t,u);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)c.a=0.;if(uHas<.5)c.a=1.;return c;}" +
        "float dens(vec2 uv){vec3 c=texture(uDye,uv).rgb;return max(c.r,max(c.g,c.b));}" +
        "void main(){vec3 dc=texture(uDye,vUv).rgb;float d=max(dc.r,max(dc.g,dc.b));vec3 tint=dc/max(d,.001);" +
        "vec2 n=vec2(dens(vR)-dens(vL),dens(vT)-dens(vB));float m=smoothstep(.12,.5,d);" +
        "vec4 A=S(uTop,vUv+n*.02,iA1),B=S(uBot,vUv-n*.03,iA2);" +
        "vec3 bc=mix(tint*.10,tint*1.05+.12,B.r);vec3 col=mix(A.rgb,bc,m);float a=mix(A.a,B.a,m);" +
        "float rim=smoothstep(.1,.3,d)*(1.-smoothstep(.45,.8,d));col+=rim*tint*.35;" +
        "float wa=m*.30*(1.-a);float a2=a+wa;vec3 c2=(col*a+tint*wa)/max(a2,.001);" +
        "float sh=0.;if(uHas>.5&&uShA>0.){vec2 D=vec2(.012/cA,-.015);for(int i=0;i<14;i++){float t=float(i)*2.39996;float r=.02*sqrt((float(i)+.5)/14.);" +
        "vec2 off=vec2(cos(t)/cA,sin(t))*r;sh+=mix(S(uTop,vUv-D+off,iA1).a,S(uBot,vUv-D+off,iA2).a,m);}sh/=14.;}" +
        "float sa=sh*uShA*(1.-a2);o=vec4(c2*a2,a2+sa);}")
    };

    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.disable(gl.BLEND);

    function fbo(w, h) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error("fbo");
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      return { t: t, f: f, w: w, h: h };
    }
    function dbl(w, h) { var a = fbo(w, h), b = fbo(w, h); return { get r() { return a; }, get w() { return b; }, swap: function () { var x = a; a = b; b = x; } }; }
    function tex(src, nearest) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, nearest ? gl.NEAREST : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    }
    var tTop = tex(topImg, false), tBot = tex(botSrc, true), aTop = size(topImg), aBot = size(botSrc);

    var vel, dye, prs, dv, SIM = 128, DYE = 512;
    function initSim(aspect) {
      var sw = aspect >= 1 ? Math.round(SIM * aspect) : SIM, sh2 = aspect >= 1 ? SIM : Math.round(SIM / aspect);
      var dw = aspect >= 1 ? Math.round(DYE * aspect) : DYE, dh = aspect >= 1 ? DYE : Math.round(DYE / aspect);
      vel = dbl(sw, sh2); dye = dbl(dw, dh); prs = dbl(sw, sh2); dv = fbo(sw, sh2);
    }
    function use(pr, target, texel) {
      gl.useProgram(pr.p);
      if (texel) gl.uniform2f(pr.u.texel, 1 / texel.w, 1 / texel.h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.f : null);
      gl.viewport(0, 0, target ? target.w : cv.width, target ? target.h : cv.height);
    }
    function bind(unit, f, loc) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, f.t || f); gl.uniform1i(loc, unit); }
    function draw() { gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }

    function splat(x, y, dx, dy, aspect, rgb) {
      var s = P.splat;
      use(s, vel.w, vel.r); bind(0, vel.r, s.u.uT);
      gl.uniform1f(s.u.aspect, aspect); gl.uniform2f(s.u.point, x, y); gl.uniform3f(s.u.color, dx, dy, 0); gl.uniform1f(s.u.radius, .004); draw(); vel.swap();
      use(s, dye.w, dye.r); bind(0, dye.r, s.u.uT);
      gl.uniform1f(s.u.aspect, aspect); gl.uniform2f(s.u.point, x, y); gl.uniform3f(s.u.color, rgb[0] * .3, rgb[1] * .3, rgb[2] * .3); gl.uniform1f(s.u.radius, .011); draw(); dye.swap();
    }
    function step(dt) {
      var a;
      a = P.div; use(a, dv, vel.r); bind(0, vel.r, a.u.uV); draw();
      a = P.clr; use(a, prs.w, prs.r); bind(0, prs.r, a.u.uT); gl.uniform1f(a.u.v, .8); draw(); prs.swap();
      a = P.prs;
      for (var i = 0; i < 20; i++) { use(a, prs.w, prs.r); bind(0, prs.r, a.u.uP); bind(1, dv, a.u.uD); draw(); prs.swap(); }
      a = P.grad; use(a, vel.w, vel.r); bind(0, prs.r, a.u.uP); bind(1, vel.r, a.u.uV); draw(); vel.swap();
      a = P.adv; use(a, vel.w, vel.r); gl.uniform2f(a.u.uTex, 1 / vel.r.w, 1 / vel.r.h);
      bind(0, vel.r, a.u.uV); bind(1, vel.r, a.u.uS); gl.uniform1f(a.u.dt, dt); gl.uniform1f(a.u.diss, .25); draw(); vel.swap();
      a = P.adv; use(a, dye.w, dye.r); gl.uniform2f(a.u.uTex, 1 / vel.r.w, 1 / vel.r.h);
      bind(0, vel.r, a.u.uV); bind(1, dye.r, a.u.uS); gl.uniform1f(a.u.dt, dt); gl.uniform1f(a.u.diss, .7); draw(); dye.swap();
    }
    function render(cA) {
      var a = P.show; use(a, null, dye.r);
      bind(0, tTop, a.u.uTop); bind(1, tBot, a.u.uBot); bind(2, dye.r, a.u.uDye);
      gl.uniform1f(a.u.cA, cA); gl.uniform1f(a.u.iA1, aTop); gl.uniform1f(a.u.iA2, aBot);
      gl.uniform1f(a.u.uHas, alphaImg ? 1 : 0); gl.uniform1f(a.u.uPad, alphaImg ? 1.1 : 1); gl.uniform1f(a.u.uShA, CFG.shadow); draw();
    }

    var last = 0, t0 = 0;
    function frame(now) {
      requestAnimationFrame(frame);
      var w = cv.clientWidth, h = cv.clientHeight;
      if (!w || !h) { last = 0; return; }                    // hidden (section closed): idle
      var dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(w * dpr), H = Math.round(h * dpr);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      var aspect = W / H;
      if (!vel) { initSim(aspect); t0 = now; }
      var dt = Math.min(.033, last ? (now - last) / 1000 : .016); last = now;
      var q = ptr.queue.splice(0), i, e;
      for (i = 0; i < q.length; i++) {
        e = q[i]; var dx = e[2], dy = e[3];
        if (aspect < 1) dx *= aspect; else dy /= aspect;
        splat(e[0], e[1], dx * 3500, dy * 3500, aspect, e[4]);
      }
      if (!ptr.moved && !reduce) {                           // little automatic swirl so people notice the effect
        var tt = (now - t0) / 1000;
        if (tt < 2.2) {
          var x = .5 + .26 * Math.sin(tt * 2.6), y = .5 + .2 * Math.sin(tt * 3.9), nx = .5 + .26 * Math.sin((tt + .016) * 2.6), ny = .5 + .2 * Math.sin((tt + .016) * 3.9);
          splat(x, y, (nx - x) * 3500 * (aspect < 1 ? aspect : 1), (ny - y) * 3500 / (aspect > 1 ? aspect : 1), aspect, hsv((.88 + tt * .25) % 1, .85, 1));
        }
      }
      step(dt); render(aspect);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- 2D fallback (no WebGL2): soft fading trail ---------- */
  function start2D(topImg, botSrc) {
    var ctx = cv.getContext("2d"), mask = document.createElement("canvas"), mx = mask.getContext("2d"),
        tmp = document.createElement("canvas"), tx = tmp.getContext("2d");
    function cover(c, img, W, H) {
      var ia = size(img), ca = W / H, sw, sh, sx, sy, iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
      if (ca > ia) { sw = iw; sh = iw / ca; sx = 0; sy = (ih - sh) / 2; } else { sh = ih; sw = ih * ca; sy = 0; sx = (iw - sw) / 2; }
      c.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
    }
    function frame() {
      requestAnimationFrame(frame);
      var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
      if (cv.width !== w || cv.height !== h) { cv.width = tmp.width = mask.width = w; cv.height = tmp.height = mask.height = h; }
      mx.globalCompositeOperation = "destination-out"; mx.fillStyle = "rgba(0,0,0,.035)"; mx.fillRect(0, 0, w, h);
      mx.globalCompositeOperation = "source-over";
      ptr.queue.splice(0).forEach(function (e) {
        var x = e[0] * w, y = (1 - e[1]) * h, g = mx.createRadialGradient(x, y, 0, x, y, w * .16);
        g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)"); mx.fillStyle = g; mx.fillRect(x - w * .2, y - w * .2, w * .4, w * .4);
      });
      ctx.clearRect(0, 0, w, h); cover(ctx, topImg, w, h);
      tx.globalCompositeOperation = "source-over"; tx.clearRect(0, 0, w, h); cover(tx, botSrc, w, h);
      tx.globalCompositeOperation = "destination-in"; tx.drawImage(mask, 0, 0);
      ctx.drawImage(tmp, 0, 0);
    }
    requestAnimationFrame(frame);
  }

  withImages(function (topImg, botSrc, alpha) {
    if (glOK) {
      try { startGL(topImg, botSrc, alpha); return; }
      catch (err) {
        if (window.console) console.warn("liquid-reveal: WebGL failed, using fallback", err);
        var c2 = cv.cloneNode(false); cv.parentNode.replaceChild(c2, cv); cv = c2;
        cv.addEventListener("pointermove", onMove); cv.addEventListener("pointerleave", onLeave);
      }
    }
    start2D(topImg, botSrc);
  });
})();
