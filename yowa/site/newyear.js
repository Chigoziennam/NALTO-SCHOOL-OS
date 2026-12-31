/* YOWA New Year. Switched on between CFG.on and CFG.until and off by itself after.
   Preview any time with ?newyear=on, or look at the normal page with ?newyear=off.
   To remove it for good: delete this file, newyear.css, and the two NEW YEAR lines in
   index.html (the link and the script). The three window.giftNote hooks in index.html
   do nothing without this file. Everything is drawn here; there are no images. */
(function () {
  'use strict';
  var CFG = { on: '2026-12-31T00:00:00+01:00', until: '2027-01-04T00:00:00+01:00' };
  var q = ''; try { q = new URLSearchParams(location.search).get('newyear') || ''; } catch (e) {}
  var live = Date.now() >= Date.parse(CFG.on) && Date.now() < Date.parse(CFG.until);
  if (q === 'off') live = false; else if (q === 'on') live = true;
  if (!live) return;

  var doc = document, root = doc.documentElement, TAU = Math.PI * 2;
  root.classList.add('newyear');
  var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var isLight = function () { return root.dataset.theme === 'light'; };
  var el = function (tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var rnd = Math.random, pick = function (a, r) { return a[((r || rnd)() * a.length) | 0]; };
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var fit = function (c, w, h) { c.width = Math.round(w * DPR); c.height = Math.round(h * DPR); var g = c.getContext('2d'); g.setTransform(DPR, 0, 0, DPR, 0, 0); return g; };
  var onResize = function (fn) { var t, w = innerWidth; addEventListener('resize', function () { if (innerWidth === w) return; w = innerWidth; clearTimeout(t); t = setTimeout(fn, 200); }); };   // width only: phones fire resize whenever the address bar moves

  /* ── one clock for every canvas; each one only draws while it is on screen ── */
  var actors = [], raf = 0, last = 0;
  var frame = function (t) {
    raf = 0; var dt = Math.min(.05, (t - last) / 1000 || .016), any = false; last = t;
    actors.forEach(function (a) { if (a.seen) { a.step(dt); any = true; } });
    if (any && !doc.hidden) raf = requestAnimationFrame(frame);
  };
  var wake = function () { if (!raf && !doc.hidden && !still) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  doc.addEventListener('visibilitychange', wake);
  var io = window.IntersectionObserver ? new IntersectionObserver(function (es) { es.forEach(function (e) { actors.forEach(function (a) { if (a.host === e.target) a.seen = e.isIntersecting; }); }); wake(); }) : null;
  var enlist = function (a) { actors.push(a); if (io && a.host) io.observe(a.host); else a.seen = true; wake(); };

  /* ── fireworks ── a spark's place is worked out from its age, so trails are true
     lines from the shell's heart outwards and the canvas stays clear underneath. */
  var KINDS = {
    gold:    { n: 74, col: '255,200,120', hot: '255,244,214', heart: '255,120,90', trail: 1.5, life: 2.3, size: 1.1 },
    blue:    { n: 88, col: '120,140,255', hot: '214,222,255', heart: '150,110,255', trail: .9, life: 2, size: 1 },
    magenta: { n: 58, col: '255,70,170', hot: '255,190,230', heart: '255,90,170', trail: .16, life: 2.3, size: .85, dots: 1 },
    rose:    { n: 70, col: '255,95,130', hot: '255,214,190', heart: '255,170,120', trail: 1, life: 2, size: .85 },
    green:   { n: 46, col: '70,235,165', hot: '205,255,232', heart: '90,240,180', trail: .3, life: 2, size: .55, dots: 1 },
    violet:  { n: 80, col: '176,105,255', hot: '236,214,255', heart: '200,120,255', trail: 1, life: 2.1, size: 1 }
  };
  var DAY = { gold: '176,112,10', blue: '60,70,210', magenta: '205,20,120', rose: '205,40,70', green: '0,130,85', violet: '110,40,205' };   // on the light theme sparks have to be darker than the page
  var MIX = ['gold', 'blue', 'gold', 'magenta', 'rose', 'gold', 'green', 'violet'];
  var Sky = function (host, cls, opt) {
    var cv = el('canvas', cls); cv.setAttribute('aria-hidden', 'true');
    var me = { host: host, cv: cv, seen: false }, g, W, H, shells = [], next = .2, turn = 0;
    var shell = function (x, y, kind, size, wait) {
      var k = KINDS[kind], sp = [], n = Math.round(k.n * (W < 700 ? .8 : 1));
      for (var i = 0; i < n; i++) { var a = i / n * TAU + rnd() * .09, r = i % 3 ? .82 + rnd() * .18 : .35 + rnd() * .4; sp.push([Math.cos(a) * r, Math.sin(a) * r, rnd() * 9]); }
      return { x: x, y: y, k: k, name: kind, R: size * k.size, sp: sp, t: -(wait == null ? .9 + rnd() * .3 : wait), rise: wait == null ? .9 : wait, dx: (rnd() - .5) * 40 };
    };
    var place = function () { var z = pick(opt.zones(W, H)); return [z[0] + rnd() * (z[2] - z[0]), z[1] + rnd() * (z[3] - z[1])]; };
    var ease = function (t) { return (1 - Math.exp(-2.1 * t)) * 1.02; };
    var draw = function (s) {
      var day = isLight(), k = s.k, col = day ? DAY[s.name] : k.col, hot = day ? DAY[s.name] : k.hot, i, p, A;
      if (s.t < 0) {   // the rocket on its way up
        var u = 1 + s.t / s.rise; if (u < 0) return; var from = opt.ground(H), e = 1 - Math.pow(1 - u, 2), e0 = 1 - Math.pow(1 - Math.max(0, u - .16), 2);
        var X = function (v) { return s.x + s.dx * (1 - v); }, Yy = function (v) { return from + (s.y - from) * v; };
        var gr = g.createLinearGradient(X(e0), Yy(e0), X(e), Yy(e)); gr.addColorStop(0, 'rgba(' + col + ',0)'); gr.addColorStop(1, 'rgba(' + hot + ',.95)');
        g.strokeStyle = gr; g.lineWidth = 2; g.beginPath(); g.moveTo(X(e0), Yy(e0)); g.lineTo(X(e), Yy(e)); g.stroke(); return;
      }
      A = Math.min(1, (k.life - s.t) / (k.life * .62)); if (A <= 0) return; A = A * A * (opt.alpha || 1);
      var t0 = Math.max(0, s.t - k.trail), tm = (t0 + s.t) / 2, r0 = ease(t0) * s.R, rm = ease(tm) * s.R, r1 = ease(s.t) * s.R, f = s.R * .04, d0 = f * t0 * t0, dm = f * tm * tm, d1 = f * s.t * s.t;
      if (s.t < 1 && !day) {   // the flash, and the smoke it lights
        var fl = Math.pow(1 - s.t, 2) * A, rg = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.R * .9);
        rg.addColorStop(0, 'rgba(' + k.hot + ',' + (.65 * fl).toFixed(3) + ')'); rg.addColorStop(.12, 'rgba(' + k.heart + ',' + (.34 * fl).toFixed(3) + ')'); rg.addColorStop(1, 'rgba(' + k.heart + ',0)');
        g.fillStyle = rg; g.fillRect(s.x - s.R, s.y - s.R, s.R * 2, s.R * 2);
      }
      var path = function (ra, da, rb, db) { g.beginPath(); for (i = 0; i < s.sp.length; i++) { p = s.sp[i]; g.moveTo(s.x + p[0] * ra, s.y + p[1] * ra + da); g.lineTo(s.x + p[0] * rb, s.y + p[1] * rb + db); } g.stroke(); };
      g.lineCap = 'round';
      if (!k.dots) {
        g.strokeStyle = 'rgba(' + col + ',' + (.13 * A).toFixed(3) + ')'; g.lineWidth = 5; path(rm, dm, r1, d1);
        g.strokeStyle = 'rgba(' + col + ',' + (.42 * A).toFixed(3) + ')'; g.lineWidth = 1; path(r0, d0, rm, dm);
        g.strokeStyle = 'rgba(' + hot + ',' + (.9 * A).toFixed(3) + ')'; g.lineWidth = 1.35; path(rm, dm, r1, d1);
      } else {
        g.strokeStyle = 'rgba(' + col + ',' + (.3 * A).toFixed(3) + ')'; g.lineWidth = 6; path(r1, d1, r1 + .1, d1);
        g.strokeStyle = 'rgba(' + col + ',' + (.45 * A).toFixed(3) + ')'; g.lineWidth = 1; path(r0, d0, r1, d1);
      }
      g.fillStyle = 'rgba(' + hot + ',' + A.toFixed(3) + ')';   // sparkling heads
      for (i = 0; i < s.sp.length; i++) { p = s.sp[i]; if (s.t > .7 && Math.sin(s.t * 22 + p[2] * 7) < -.1) continue; var z = k.dots ? 1.7 : 1.15; g.beginPath(); g.arc(s.x + p[0] * r1, s.y + p[1] * r1 + d1, z, 0, TAU); g.fill(); }
    };
    var paint = function () {
      g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
      if (!isLight()) g.globalCompositeOperation = 'lighter';
      shells.forEach(draw);
    };
    me.size = function () {
      W = host.clientWidth; H = opt.height(); cv.style.height = H + 'px'; g = fit(cv, W, H); shells = []; next = .1;
      if (still) { opt.zones(W, H).forEach(function (z, i) { var s = shell((z[0] + z[2]) / 2, (z[1] + z[3]) / 2, MIX[i % MIX.length], opt.size(W), 0); s.t = .75; shells.push(s); }); paint(); }
    };
    me.step = function (dt) {
      next -= dt;
      if (next <= 0 && shells.length < opt.max) { var p = place(); shells.push(shell(p[0], p[1], MIX[turn++ % MIX.length], opt.size(W) * (.75 + rnd() * .4))); next = opt.every[0] + rnd() * opt.every[1]; }
      shells.forEach(function (s) { s.t += dt; }); shells = shells.filter(function (s) { return s.t < s.k.life; }); paint();
    };
    me.size(); return me;
  };

  /* ── 1. the hero: a show in the sky, aimed to the sides so it never covers a face ── */
  var hero = doc.querySelector('.hero');
  if (hero) {
    var hs = Sky(hero, 'ny-hero', {
      height: function () { return Math.round(hero.clientHeight * (innerWidth < 960 ? .62 : .8)); }, ground: function (H) { return H; }, max: 5, every: [.55, .8], alpha: .95,
      zones: function (W, H) { return W < 960 ? [[W * .01, H * .2, W * .09, H * .34], [W * .87, H * .18, W * .98, H * .5], [W * .01, H * .62, W * .12, H * .84], [W * .87, H * .62, W * .98, H * .84]] : [[W * .07, H * .2, W * .22, H * .4], [W * .26, H * .22, W * .42, H * .5], [W * .44, H * .2, W * .54, H * .4]]; },
      size: function (W) { return W < 960 ? W * .23 : Math.min(260, W * .16); }
    });
    hero.insertBefore(hs.cv, hero.firstChild); enlist(hs); onResize(hs.size);
  }

  /* ── 2. gold sparks drifting down the page, where the snow was ── */
  var cv = el('canvas', 'ny-sparks'); cv.setAttribute('aria-hidden', 'true'); doc.body.appendChild(cv);
  var sg, sw, sh, bits, clk = 0;
  var sSize = function () {
    sw = innerWidth; sh = innerHeight; sg = fit(cv, sw, sh); bits = []; var n = sw < 700 ? 22 : 40;
    for (var i = 0; i < n; i++) bits.push({ x: rnd() * sw, y: rnd() * sh, r: .5 + rnd() * 1, v: 9 + rnd() * 20, ph: rnd() * 6.28, f: 1.5 + rnd() * 3, c: rnd() < .72 ? 0 : 1 });
    if (still) sPaint();
  };
  var sPaint = function () {
    sg.clearRect(0, 0, sw, sh); var day = isLight();
    bits.forEach(function (p) {
      var tw = .25 + .75 * Math.pow(.5 + .5 * Math.sin(clk * p.f + p.ph), 2), col = p.c ? (day ? '122,47,224' : '196,150,255') : (day ? '176,112,10' : '255,214,140');
      var hg = sg.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5); hg.addColorStop(0, 'rgba(' + col + ',' + (.45 * tw).toFixed(3) + ')'); hg.addColorStop(1, 'rgba(' + col + ',0)'); sg.fillStyle = hg; sg.fillRect(p.x - p.r * 5, p.y - p.r * 5, p.r * 10, p.r * 10);
      sg.fillStyle = 'rgba(' + col + ',' + (.9 * tw).toFixed(3) + ')'; sg.beginPath(); sg.arc(p.x, p.y, p.r, 0, TAU); sg.fill();
    });
  };
  sSize(); onResize(sSize);
  enlist({ host: null, step: function (dt) { clk += dt; bits.forEach(function (p) { p.y += p.v * dt; p.x += Math.sin(clk * .7 + p.ph) * 9 * dt; if (p.y > sh + 8) { p.y = -8; p.x = rnd() * sw; } }); sPaint(); } });

  /* ── 3. gift note, used by the checkout through window.giftNote ── */
  var MAX_TO = 60, MAX_MSG = 140;
  var clean = function (s, n) { return String(s || '').replace(/[|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n); };
  var state = { on: false, to: '', msg: '' };
  window.giftNote = {
    mount: function (form, data) {
      var g = data && data.gift; state = g && g.on ? { on: true, to: g.to || '', msg: g.msg || '' } : { on: false, to: '', msg: '' };
      var box = el('div', 'ny-gift');
      box.innerHTML = '<button type="button" class="tg" role="switch" aria-checked="false"><span class="bx"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-11"/></svg></span><span>This is a gift</span></button>' +
        '<div class="fl" hidden><div><label class="co-label" for="ny-to">Who is it for?</label><input class="co-input" id="ny-to" type="text" maxlength="' + MAX_TO + '" autocomplete="off" placeholder="Chioma"></div>' +
        '<div><label class="co-label" for="ny-msg">Your message</label><textarea class="co-input" id="ny-msg" rows="3" maxlength="' + MAX_MSG + '" placeholder="Happy New Year. Love, BD" style="resize:none;font-family:inherit"></textarea><div class="ct"><span id="ny-n">0</span> / ' + MAX_MSG + '</div></div>' +
        '<p class="nt">We add this to your order so it goes in with the parcel.</p></div>';
      var tg = box.querySelector('.tg'), fl = box.querySelector('.fl'), to = box.querySelector('#ny-to'), msg = box.querySelector('#ny-msg'), n = box.querySelector('#ny-n');
      var paint = function () { tg.setAttribute('aria-checked', String(state.on)); fl.hidden = !state.on; n.textContent = msg.value.length; };
      to.value = state.to; msg.value = state.msg; paint();
      tg.addEventListener('click', function () { state.on = !state.on; paint(); if (state.on) { try { to.focus({ preventScroll: true }); } catch (e) {} } });
      to.addEventListener('input', function () { state.to = to.value; });
      msg.addEventListener('input', function () { state.msg = msg.value; paint(); });
      form.appendChild(box);
    },
    read: function () { return state.on ? { on: true, to: clean(state.to, MAX_TO), msg: clean(state.msg, MAX_MSG) } : null; },
    recap: function (g) {
      var d = el('div', 'ny-recap'); d.innerHTML = '<b>Gift note</b><p></p>';
      d.querySelector('p').textContent = (g.to ? 'For ' + g.to + '. ' : 'A gift. ') + (g.msg ? '“' + g.msg + '”' : 'No message.');
      return d;
    }
  };
})();
