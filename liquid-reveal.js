/* =====================================================================
   liquid-reveal.js — replaces the contact form with your portrait.
   Moving the cursor stirs a real fluid simulation (WebGL2 Navier-Stokes)
   that reveals a second, "crunchy" image underneath.
   Single file: CSS + markup + sim. Add before </body>:
       <script src="liquid-reveal.js" defer></script>
   ===================================================================== */
(function () {
  "use strict";

  /* ---------- EDIT ME ---------- */
  var CFG = {
    top: "elaf.jpg",   // the portrait people see first (your existing photo file)
    bottom: "",        // optional: a 2nd image file. Leave "" to auto-make the crunchy
                       // pixel-dither version of the portrait.
    pixels: 64,        // crunchiness of the auto version: pixel blocks across (lower = chunkier)
    hint: "move your cursor",
    alt: "Portrait of Elaf Alnayer. Move the cursor over it to reveal a second image."
  };

  var form = document.getElementById("cf");
  if (!form) return;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- markup + css ---------- */
  var st = document.createElement("style");
  st.textContent =
    ".lr{position:relative;margin:0;width:100%;max-width:520px;justify-self:end;aspect-ratio:4/5;border-radius:22px;overflow:hidden;border:1px solid rgba(255,255,255,.28);background:#111}" +
    ".lr-c{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;cursor:crosshair}" +
    ".lr-hint{position:absolute;left:14px;bottom:12px;font:400 11px 'DM Mono',monospace;letter-spacing:2px;text-transform:uppercase;color:#fff;mix-blend-mode:difference;transition:opacity .5s;pointer-events:none}" +
    ".lr-hint.off{opacity:0}" +
    "@media(max-width:860px){.lr{justify-self:center}}";
  document.head.appendChild(st);

  var fig = document.createElement("figure");
  fig.className = "lr";
  fig.innerHTML = '<canvas class="lr-c" role="img"></canvas><span class="lr-hint"></span>';
  fig.querySelector("canvas").setAttribute("aria-label", CFG.alt);
  fig.querySelector(".lr-hint").textContent = CFG.hint;
  form.parentNode.replaceChild(fig, form);
  var cv = fig.querySelector("canvas"), hint = fig.querySelector(".lr-hint");

  /* ---------- images ---------- */
  function load(src, cb) {
    var i = new Image();
    i.onload = function () { cb(i); };
    i.onerror = function () { cb(null); };
    i.src = src;
  }
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function crunchy(img) {            // pixelate + ordered-dither to black / grey / white
    var w = CFG.pixels, h = Math.max(1, Math.round(w * img.height / img.width));
    var c = document.createElement("canvas"); c.width = w; c.height = h;
    var x = c.getContext("2d"); x.drawImage(img, 0, 0, w, h);
    var d = x.getImageData(0, 0, w, h), p = d.data;
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) {
      var k = (j * w + i) * 4, g = (p[k] * .3 + p[k + 1] * .59 + p[k + 2] * .11) / 255;
      g = Math.min(1, Math.max(0, (g - .5) * 1.5 + .5));
      var t = (BAYER[(j % 4) * 4 + (i % 4)] + .5) / 16, q = Math.floor(g * 3 + t) / 3 * 255;
      p[k] = p[k + 1] = p[k + 2] = q; p[k + 3] = 255;
    }
    x.putImageData(d, 0, 0);
    var s = 10, o = document.createElement("canvas"); o.width = w * s; o.height = h * s;
    var ox = o.getContext("2d"); ox.imageSmoothingEnabled = false; ox.drawImage(c, 0, 0, o.width, o.height);
    return o;
  }
  function withImages(cb) {
    load(CFG.top, function (top) {
      if (!top) { hint.textContent = "add " + CFG.top + " next to index.html"; return; }
      if (CFG.bottom) load(CFG.bottom, function (b) { cb(top, b || crunchy(top)); });
      else cb(top, crunchy(top));
    });
  }
  function size(o) { return (o.naturalWidth || o.width) / (o.naturalHeight || o.height); }

  /* ---------- pointer ---------- */
  var ptr = { x: .5, y: .5, px: null, py: null, moved: false, queue: [] };
  function onMove(e) {
    var r = cv.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width, y = 1 - (e.clientY - r.top) / r.height;
    if (ptr.px !== null) ptr.queue.push([x, y, x - ptr.px, y - ptr.py]);
    ptr.px = x; ptr.py = y;
    if (!ptr.moved) { ptr.moved = true; hint.classList.add("off"); }
  }
  cv.addEventListener("pointermove", onMove);
  cv.addEventListener("pointerleave", function () { ptr.px = null; });
  cv.addEventListener("pointercancel", function () { ptr.px = null; });

  /* ---------- WebGL2 fluid ---------- */
  var gl = cv.getContext("webgl2", { alpha: false, antialias: false });
  var glOK = !!gl && !!(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"));

  function startGL(topImg, botSrc) {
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
      show: prog("uniform sampler2D uTop,uBot,uDye;uniform float cA,iA1,iA2;" +
        "vec2 cover(vec2 uv,float ia){vec2 s=cA>ia?vec2(1.,ia/cA):vec2(cA/ia,1.);return (uv-.5)*s+.5;}" +
        "void main(){float d=texture(uDye,vUv).x;vec2 n=vec2(texture(uDye,vR).x-texture(uDye,vL).x,texture(uDye,vT).x-texture(uDye,vB).x);" +
        "float m=smoothstep(.12,.5,d);vec3 a=texture(uTop,cover(vUv+n*.02,iA1)).rgb;vec3 b=texture(uBot,cover(vUv-n*.03,iA2)).rgb;" +
        "vec3 c=mix(a,b,m);float rim=smoothstep(.1,.3,d)*(1.-smoothstep(.45,.8,d));c+=rim*.10;o=vec4(c,1.);}")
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

    var vel, dye, prs, dv, SIM = 128, DYE = 512, aspectInit = 0;
    function initSim(aspect) {
      aspectInit = aspect;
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

    function splat(x, y, dx, dy, aspect) {
      var s = P.splat;
      use(s, vel.w, vel.r); bind(0, vel.r, s.u.uT);
      gl.uniform1f(s.u.aspect, aspect); gl.uniform2f(s.u.point, x, y); gl.uniform3f(s.u.color, dx, dy, 0); gl.uniform1f(s.u.radius, .004); draw(); vel.swap();
      use(s, dye.w, dye.r); bind(0, dye.r, s.u.uT);
      gl.uniform1f(s.u.aspect, aspect); gl.uniform2f(s.u.point, x, y); gl.uniform3f(s.u.color, .22, 0, 0); gl.uniform1f(s.u.radius, .009); draw(); dye.swap();
    }
    function step(dt) {
      var a;
      a = P.div; use(a, dv, vel.r); bind(0, vel.r, a.u.uV); draw();
      a = P.clr; use(a, prs.w, prs.r); bind(0, prs.r, a.u.uT); gl.uniform1f(a.u.v, .8); draw(); prs.swap();
      a = P.prs; use(a, prs.w, prs.r); bind(1, dv, a.u.uD);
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
      gl.uniform1f(a.u.cA, cA); gl.uniform1f(a.u.iA1, aTop); gl.uniform1f(a.u.iA2, aBot); draw();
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
        splat(e[0], e[1], dx * 3500, dy * 3500, aspect);
      }
      if (!ptr.moved && !reduce) {                           // little automatic swirl so people notice the effect
        var tt = (now - t0) / 1000;
        if (tt < 2.2) {
          var x = .5 + .26 * Math.sin(tt * 2.6), y = .5 + .2 * Math.sin(tt * 3.9), nx = .5 + .26 * Math.sin((tt + .016) * 2.6), ny = .5 + .2 * Math.sin((tt + .016) * 3.9);
          splat(x, y, (nx - x) * 6000 * (aspect < 1 ? aspect : 1), (ny - y) * 6000 / (aspect > 1 ? aspect : 1), aspect);
        }
      }
      step(dt); render(aspect);
    }
    requestAnimationFrame(frame);
    window.__lr = { splat: splat };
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
      cover(ctx, topImg, w, h);
      tx.globalCompositeOperation = "source-over"; tx.clearRect(0, 0, w, h); cover(tx, botSrc, w, h);
      tx.globalCompositeOperation = "destination-in"; tx.drawImage(mask, 0, 0);
      ctx.drawImage(tmp, 0, 0);
    }
    requestAnimationFrame(frame);
  }

  withImages(function (topImg, botSrc) {
    if (glOK) { try { startGL(topImg, botSrc); return; } catch (err) { if (window.console) console.warn("liquid-reveal: WebGL failed, using fallback", err); cv.replaceWith(cv.cloneNode(false)); cv = fig.querySelector("canvas"); cv.addEventListener("pointermove", onMove); cv.addEventListener("pointerleave", function () { ptr.px = null; }); } }
    start2D(topImg, botSrc);
  });
})();
