/* YOWA New Year. Switched on between CFG.on and CFG.until and off by itself after.
   Preview any time with ?newyear=on, or look at the normal page with ?newyear=off.
   To remove it for good: delete this file, newyear.css, and the two NEW YEAR lines in
   index.html (the link and the script). The three window.giftNote hooks in index.html
   do nothing without this file. Everything is drawn here; there are no images. */
(function () {
  'use strict';
  var CFG = { on: '2026-12-31T00:00:00+01:00', until: '2027-01-04T00:00:00+01:00', year: '2027' };
  var q = ''; try { q = new URLSearchParams(location.search).get('newyear') || ''; } catch (e) {}
  var live = Date.now() >= Date.parse(CFG.on) && Date.now() < Date.parse(CFG.until);
  if (q === 'off') live = false; else if (q === 'on') live = true;
  if (!live) return;

  var doc = document, root = doc.documentElement, TAU = Math.PI * 2;
  root.classList.add('newyear');
  var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var isLight = function () { return root.dataset.theme === 'light'; };
  var el = function (tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var rng = function (seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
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
    var me = { host: host, cv: cv, seen: false }, g, W, H, shells = [], next = .2, turn = 0, clock = 0;
    var shell = function (x, y, kind, size, wait) {
      var k = KINDS[kind], sp = [], n = Math.round(k.n * (W < 700 ? .8 : 1));
      for (var i = 0; i < n; i++) { var a = i / n * TAU + rnd() * .09, r = i % 3 ? .82 + rnd() * .18 : .35 + rnd() * .4; sp.push([Math.cos(a) * r, Math.sin(a) * r, rnd() * 9]); }
      return { x: x, y: y, k: k, name: kind, R: size * k.size, sp: sp, t: -(wait == null ? .9 + rnd() * .3 : wait), rise: wait == null ? .9 : wait, dx: (rnd() - .5) * 40 };
    };
    var place = function () { var z = pick(opt.zones(W, H)); return [z[0] + rnd() * (z[2] - z[0]), z[1] + rnd() * (z[3] - z[1])]; };
    var ease = function (t) { return (1 - Math.exp(-2.1 * t)) * 1.02; };
    var draw = function (s) {
      var day = isLight() && !opt.night, k = s.k, col = day ? DAY[s.name] : k.col, hot = day ? DAY[s.name] : k.hot, i, p, A;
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
      if (!isLight() || opt.night) g.globalCompositeOperation = 'lighter';
      if (opt.under) opt.under(g, W, H, clock);
      shells.forEach(draw);
    };
    me.size = function () {
      W = host.clientWidth; H = opt.height ? opt.height() : host.clientHeight; cv.style.height = H + 'px'; g = fit(cv, W, H); shells = []; next = .1;
      if (still) { opt.zones(W, H).forEach(function (z, i) { var s = shell((z[0] + z[2]) / 2, (z[1] + z[3]) / 2, MIX[i % MIX.length], opt.size(W), 0); s.t = .75; shells.push(s); }); paint(); }
    };
    me.step = function (dt) {
      clock += dt; next -= dt;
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

  /* ── 2. the waterfront: skyline, lasers, the glass numerals and the crowd ── */
  var GOLD = '#FFD792';
  // The numerals are drawn as thick strokes in a 1 x 1.6 box and trimmed to it, so they need no font.
  var T = .29;
  var trace = function (g, c) {
    g.beginPath();
    if (c === '2') { g.moveTo(.145, .57); g.lineTo(.145, .5); g.bezierCurveTo(.145, .27, .29, .145, .5, .145); g.bezierCurveTo(.72, .145, .855, .28, .855, .49); g.bezierCurveTo(.855, .66, .78, .78, .64, .92); g.lineTo(.12, 1.455); g.lineTo(1.1, 1.455); }
    else if (c === '0') g.ellipse(.5, .8, .355, .655, 0, 0, TAU);
    else if (c === '7') { g.moveTo(-.1, .145); g.lineTo(.8, .145); g.lineTo(.3, 1.75); }
  };
  var digit = function (c, S, seed) {   // one lit glass numeral, S pixels wide
    var R = rng(seed), pad = S * .3, w = S + pad * 2, h = S * 1.6 + pad * 2, e = Math.max(1.6, S * .026);
    var layer = function (fn) { var k = doc.createElement('canvas'), g = fit(k, w, h); fn(g); return k; };
    var shape = function (inset, fill) { return layer(function (g) { g.translate(pad, pad); g.save(); g.beginPath(); g.rect(inset, inset, S - inset * 2, S * 1.6 - inset * 2); g.clip(); g.scale(S, S); g.lineWidth = T - inset * 2 / S; g.miterLimit = 12; trace(g, c); g.strokeStyle = fill; g.stroke(); g.restore(); }); };
    var put = function (g, k, x, y) { g.drawImage(k, x || 0, y || 0, w, h); };
    var edge = layer(function (g) { put(g, shape(0, GOLD)); g.globalCompositeOperation = 'destination-out'; put(g, shape(e, '#000')); });
    var hot = layer(function (g) { put(g, shape(e * .32, '#FFF9EA')); g.globalCompositeOperation = 'destination-out'; put(g, shape(e * .72, '#000')); });
    var glass = layer(function (g) {
      put(g, shape(0, '#1a1038')); g.globalCompositeOperation = 'source-atop'; g.translate(pad, pad);
      var cols = 4, rows = 7, P = [], i, j; for (j = 0; j <= rows; j++) { P[j] = []; for (i = 0; i <= cols; i++) P[j][i] = [(i + (R() - .5) * .8) * S / cols, (j + (R() - .5) * .8) * S * 1.6 / rows]; }
      var HOLO = ['120,235,255', '255,120,210', '176,105,255', '255,205,120', '110,150,255', '140,255,214', '255,226,170'];
      var tri = function (a, b, d) { var gr = g.createLinearGradient(a[0], a[1], d[0], d[1]), k = pick(HOLO, R); gr.addColorStop(0, 'rgba(' + k + ',' + (.18 + R() * .42).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(' + pick(HOLO, R) + ',' + (.04 + R() * .16).toFixed(2) + ')'); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(255,255,255,' + (.16 + R() * .4).toFixed(2) + ')'; g.lineWidth = .7; g.stroke(); };
      for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) { var a = P[j][i], b = P[j][i + 1], d = P[j + 1][i], f = P[j + 1][i + 1]; if (R() < .5) { tri(a, b, d); tri(f, b, d); } else { tri(b, a, f); tri(d, a, f); } }
      for (i = 0; i < 46; i++) { g.fillStyle = 'rgba(255,' + (225 + R() * 30 | 0) + ',190,' + (.4 + R() * .6).toFixed(2) + ')'; g.beginPath(); g.arc(R() * S, R() * S * 1.6, .4 + R() * S * .009, 0, TAU); g.fill(); }
      var sh = g.createLinearGradient(0, 0, 0, S * 1.6); sh.addColorStop(0, 'rgba(255,214,140,.05)'); sh.addColorStop(1, 'rgba(255,196,110,.42)'); g.fillStyle = sh; g.fillRect(0, 0, S, S * 1.6);
    });
    return layer(function (g) {
      var D = Math.round(S * .085), i, back = shape(0, '#4a2a62'), rim = layer(function (k) { put(k, edge); });
      g.save(); g.shadowColor = 'rgba(255,180,80,.9)'; g.shadowBlur = S * .16 * DPR; put(g, edge); g.restore();
      put(g, rim, D, -D * .35); for (i = D; i > 0; i--) { g.globalAlpha = 1; put(g, back, i, -i * .35); } g.globalAlpha = .75; put(g, rim, D, -D * .35); g.globalAlpha = 1;
      put(g, glass); g.save(); g.shadowColor = '#FFB347'; g.shadowBlur = S * .06 * DPR; put(g, edge); put(g, edge); g.restore(); put(g, hot);
    });
  };
  var skyline = function (g, W, base, hgt, seed) {
    var R = rng(seed), mob = W < 700, unit = mob ? 17 : 30, x;
    var tower = function (x, w, h, tone, top) {
      var y = base - h, gr = g.createLinearGradient(x, y, x + w, base); gr.addColorStop(0, tone[0]); gr.addColorStop(1, tone[1]); g.fillStyle = gr;
      g.beginPath();
      if (top === 'round') { g.moveTo(x, base); g.lineTo(x, y + w * .55); g.quadraticCurveTo(x + w * .08, y, x + w / 2, y - w * .12); g.quadraticCurveTo(x + w * .92, y, x + w, y + w * .55); g.lineTo(x + w, base); }
      else if (top === 'spire') { g.moveTo(x, base); g.lineTo(x, y + w * .7); g.lineTo(x + w * .2, y + w * .7); g.lineTo(x + w * .46, y); g.lineTo(x + w * .5, y - w * .9); g.lineTo(x + w * .54, y); g.lineTo(x + w * .8, y + w * .7); g.lineTo(x + w, y + w * .7); g.lineTo(x + w, base); }
      else if (top === 'slant') { g.moveTo(x, base); g.lineTo(x, y + w * .45); g.lineTo(x + w, y); g.lineTo(x + w, base); }
      else g.rect(x, y, w, h);
      g.fill();
      var warm = R() < .6, sx = mob ? 3 : 4, sy = mob ? 3.6 : 5, y0 = y + (top && top !== 'flat' ? w * .8 : 5), lit = .3 + R() * .35;
      for (var yy = y0; yy < base - 4; yy += sy) for (var xx = x + 2.5; xx < x + w - 2.5; xx += sx) if (R() < lit) { g.fillStyle = 'rgba(' + (warm ? '255,' + (196 + R() * 40 | 0) + ',130' : pick(['150,190,255', '190,160,255', '140,235,240'], R)) + ',' + (.25 + R() * .65).toFixed(2) + ')'; g.fillRect(xx, yy, mob ? 1.2 : 1.8, mob ? 1.5 : 2.2); }
      return y;
    };
    for (x = -10; x < W + 10;) { var w0 = unit * (.7 + R()); tower(x, w0, hgt * (.2 + R() * .24), ['#1d1740', '#120d2a'], 'flat'); x += w0 * .9; }
    for (x = -6; x < W;) {
      var w1 = unit * (.8 + R() * .8), h1 = hgt * (.24 + R() * .3), kind = pick(['flat', 'flat', 'slant', 'round'], R), top = tower(x, w1, h1, ['#2b2157', '#150f33'], kind);
      if (kind === 'flat' && R() < .7) { var c = pick(['#FF4FB8', '#A65BFF', '#5CC8FF', '#FFC66B'], R); g.save(); g.shadowColor = c; g.shadowBlur = 9 * DPR; g.fillStyle = c; g.fillRect(x + 2, top - 2, w1 - 4, mob ? 2 : 3); g.restore(); }
      x += w1 + unit * R() * .45;
    }
    // the three landmarks that give the picture its outline
    var L = function (fx, w, h, top, glow) { var y = tower(W * fx - w / 2, w, h, ['#3b2c72', '#1a1240'], top); g.save(); g.globalCompositeOperation = 'lighter'; var rg = g.createRadialGradient(W * fx, y, 0, W * fx, y, w * 1.8); rg.addColorStop(0, 'rgba(' + glow + ',.4)'); rg.addColorStop(1, 'rgba(' + glow + ',0)'); g.fillStyle = rg; g.fillRect(W * fx - w * 2, y - w * 2, w * 4, w * 4); g.restore(); };
    L(.07, unit * 1.5, hgt * .8, 'spire', '255,196,100'); L(.86, unit * 1.75, hgt, 'round', '255,226,170'); L(.965, unit * 1.3, hgt * .66, 'spire', '255,80,190');
  };
  var crowd = function (g, W, top, bottom, seed) {
    var R = rng(seed), rows = 4, r, phones = [], u0 = W < 700 ? 7 : 9.5;
    var person = function (x, y, u, body, arms) {   // y is the shoulder line, u the head's width
      g.fillStyle = body; g.strokeStyle = body; g.lineCap = 'round'; g.lineJoin = 'round';
      var hx = x + (R() - .5) * u * .25, hy = y - u * .72;
      g.beginPath(); g.moveTo(x - u * 1.02, y + u * .55); g.quadraticCurveTo(x - u * .95, y, x - u * .3, y - u * .1); g.lineTo(x + u * .3, y - u * .1); g.quadraticCurveTo(x + u * .95, y, x + u * 1.02, y + u * .55); g.lineTo(x + u * .8, bottom + 20); g.lineTo(x - u * .8, bottom + 20); g.fill();
      g.beginPath(); g.ellipse(hx, hy, u * .47, u * .58, 0, 0, TAU); g.fill();
      if (R() < .3) { g.beginPath(); g.ellipse(hx, hy - u * .2, u * .6, u * .55, 0, 0, TAU); g.fill(); }            // fuller hair
      else if (R() < .25) { g.fillRect(hx - u * .5, hy - u * .3, u * 1.25, u * .15); g.beginPath(); g.arc(hx, hy - u * .22, u * .5, Math.PI, 0); g.fill(); }   // a cap, of course
      if (arms) {
        var s = R() < .5 ? -1 : 1, px = x + s * u * (.15 + R() * .5), py = y - u * (1.75 + R() * .7);
        g.lineWidth = u * .36; g.beginPath(); g.moveTo(x + s * u * .82, y + u * .35); g.lineTo(x + s * u * 1.05, y - u * .55); g.lineTo(px, py + u * .2); g.stroke();
        if (arms > 1) { g.beginPath(); g.moveTo(x - s * u * .82, y + u * .35); g.lineTo(x - s * u * 1.0, y - u * .5); g.lineTo(px - s * u * .5, py + u * .3); g.stroke(); }
        phones.push([px, py, u]);
      }
      g.lineWidth = Math.max(.6, u * .07); g.strokeStyle = 'rgba(255,200,130,.2)'; g.beginPath(); g.ellipse(hx, hy, u * .47, u * .58, 0, -Math.PI * .72, -Math.PI * .28); g.stroke();   // rim light from the numerals
    };
    for (r = 0; r < rows; r++) {
      var f = r / (rows - 1), u = u0 * (1 + f * 1.35), y = top + (bottom - top) * (.12 + f * .62), x, start = phones.length;
      for (x = -u + R() * u; x < W + u; x += u * (1.75 + R() * 1.15)) person(x, y + (R() - .5) * u * .8, u * (.9 + R() * .22), pick([['#2c1d45', '#33203f', '#241a48'], ['#21163a', '#2a1735', '#1b1438'], ['#160e2a', '#1d1029', '#120d28'], ['#0c0819', '#100a1f', '#0a0716']][r], R), R() < .32 ? (R() < .5 ? 2 : 1) : 0);
      for (var i = start; i < phones.length; i++) { var p = phones[i], w = p[2] * .36, h = p[2] * .6; g.save(); g.shadowColor = 'rgba(190,215,255,.95)'; g.shadowBlur = p[2] * .9 * DPR; g.fillStyle = pick(['#EAF3FF', '#FFE9C2', '#D9C9FF', '#FFFFFF'], R); g.fillRect(p[0] - w / 2, p[1] - h / 2, w, h); g.restore(); }
    }
    return phones;
  };
  var beams = function (list) {
    return function (g, W, H, t) {
      list(W, H).forEach(function (b, i) {
        var a = b[2] + Math.sin(t * .35 + i * 1.3) * .13, len = b[3], x2 = b[0] + Math.sin(a) * len, y2 = b[1] - Math.cos(a) * len, gr = g.createLinearGradient(b[0], b[1], x2, y2);
        gr.addColorStop(0, 'rgba(' + b[4] + ',.5)'); gr.addColorStop(1, 'rgba(' + b[4] + ',0)'); g.fillStyle = gr; var w = b[5]; g.beginPath(); g.moveTo(b[0] - .6, b[1]); g.lineTo(x2 - Math.cos(a) * w, y2 - Math.sin(a) * w); g.lineTo(x2 + Math.cos(a) * w, y2 + Math.sin(a) * w); g.lineTo(b[0] + .6, b[1]); g.fill();
      });
    };
  };
  var Waterfront = function (cls, numerals, seed) {
    var box = el('div', 'ny-scene ' + cls); box.setAttribute('aria-hidden', 'true');
    var front = el('canvas', 'ny-front'), glints = el('div', 'ny-glints'), sky = null;
    var lay = function (W, H) {   // where everything stands
      var S = numerals ? Math.min(W * .205, H * .235, 178) : 0, gap = S * .09, nh = S * 1.6, foot = H * (numerals ? .79 : .7), hor = numerals ? foot - nh * .36 : H * .62;
      return { S: S, gap: gap, nh: nh, foot: foot, hor: hor, tall: numerals ? Math.min(nh * 1.22, H * .44) : H * .42 };
    };
    var draw = function () {
      var W = box.clientWidth, H = box.clientHeight, m = lay(W, H), g = fit(front, W, H), R = rng(seed), i; g.clearRect(0, 0, W, H);
      var haze = g.createLinearGradient(0, m.hor - m.tall * .7, 0, m.hor); haze.addColorStop(0, 'rgba(150,80,220,0)'); haze.addColorStop(1, 'rgba(190,90,200,.35)'); g.fillStyle = haze; g.fillRect(0, m.hor - m.tall * .7, W, m.tall * .7);
      skyline(g, W, m.hor, m.tall, seed);
      var wb = m.foot + 4, wt = g.createLinearGradient(0, m.hor, 0, wb); wt.addColorStop(0, '#2a1a5e'); wt.addColorStop(.35, '#1a1145'); wt.addColorStop(1, '#0d0826'); g.fillStyle = wt; g.fillRect(0, m.hor, W, wb - m.hor);
      g.save(); g.globalCompositeOperation = 'lighter';   // city light broken up on the water
      for (i = 0; i < W / 3.2; i++) { var x = R() * W, c = pick(['255,190,110', '255,90,190', '130,120,255', '110,220,255', '255,214,150'], R), n = 4 + R() * 9, k; for (k = 0; k < n; k++) { var yy = m.hor + 1 + Math.pow(k / n, 1.2) * (wb - m.hor) * .95, ww = (2 + R() * 7) * (1 + k / n); g.fillStyle = 'rgba(' + c + ',' + ((1 - k / n) * .3).toFixed(2) + ')'; g.fillRect(x - ww / 2 + (R() - .5) * 3, yy, ww, 1); } }
      g.restore();
      var fl = g.createLinearGradient(0, wb, 0, H); fl.addColorStop(0, numerals ? '#4a2c4e' : '#2a1a48'); fl.addColorStop(.3, '#241540'); fl.addColorStop(1, '#0a0716'); g.fillStyle = fl; g.fillRect(0, wb, W, H - wb);
      if (numerals) {
        var tw = m.S * 4 + m.gap * 3, x0 = (W - tw) / 2 - m.S * .03, pad = m.S * .3;
        var sp = g.createRadialGradient(W / 2, wb, 0, W / 2, wb, tw * .62); sp.addColorStop(0, 'rgba(255,190,100,.6)'); sp.addColorStop(1, 'rgba(255,170,80,0)'); g.save(); g.globalCompositeOperation = 'lighter'; g.translate(0, wb); g.scale(1, .34); g.translate(0, -wb); g.fillStyle = sp; g.fillRect(0, wb - tw, W, tw * 2); g.restore();
        var pw = tw + m.S * .5, px = (W - pw) / 2, ph = Math.max(4, m.S * .07), steps; for (steps = 1; steps >= 0; steps--) { var ex = steps * m.S * .14, pg = g.createLinearGradient(0, m.foot + steps * ph, 0, m.foot + (steps + 1) * ph); pg.addColorStop(0, '#c9a27a'); pg.addColorStop(.25, '#6a4a6a'); pg.addColorStop(1, '#2c1b45'); g.fillStyle = pg; g.fillRect(px - ex, m.foot + steps * ph, pw + ex * 2, ph); }
        CFG.year.split('').forEach(function (c, i) { g.drawImage(digit(c, m.S, 31 + i * 17), x0 + i * (m.S + m.gap) - pad, m.foot - m.nh - pad, m.S + pad * 2, m.nh + pad * 2); });
      }
      var ph2 = crowd(g, W, m.foot + (numerals ? m.S * .2 : H * .05), H, seed + 3);
      glints.innerHTML = ph2.filter(function (p, i) { return i % 4 === 0 && p[0] > 4 && p[0] < W - 4; }).slice(0, 16).map(function (p) { return '<i style="left:' + p[0].toFixed(0) + 'px;top:' + p[1].toFixed(0) + 'px;animation-delay:-' + (R() * 7).toFixed(1) + 's"></i>'; }).join('');
      if (numerals) for (i = 0; i < 9; i++) glints.innerHTML += '<i class="s" style="left:' + ((W - m.S * 4.2) / 2 + R() * m.S * 4.2).toFixed(0) + 'px;top:' + (m.foot - m.nh * (.06 + R() * .9)).toFixed(0) + 'px;animation-delay:-' + (R() * 5).toFixed(1) + 's"></i>';
    };
    return { box: box, start: function () {
      var beamSet = beams(function (W, H) { var m = lay(W, H), y = m.hor - 6, l = H * .5, w = W < 700 ? 3 : 5; return [[W * .2, y, -.5, l, '60,235,175', w], [W * .2, y, -.12, l, '60,235,200', w], [W * .22, y, .22, l, '80,220,235', w], [W * .24, y, .5, l, '80,200,255', w], [W * .66, y, -.42, l, '150,110,255', w], [W * .66, y, .1, l, '120,130,255', w], [W * .68, y, .52, l, '190,120,255', w]]; });
      sky = Sky(box, 'ny-sky', {
        night: true, under: beamSet, ground: function (H) { return lay(box.clientWidth, H).hor; }, max: numerals ? 9 : 5, every: numerals ? [.22, .42] : [.5, .7],
        zones: function (W, H) { var y = numerals ? H * .46 : H * .3; return [[W * .32, y * .3, W * .5, y * .46], [W * .56, y * .32, W * .72, y * .5], [W * .14, y * .5, W * .3, y * .8], [W * .72, y * .55, W * .88, y * .85], [W * .4, y * .7, W * .62, y * .95]]; },
        size: function (W) { return numerals ? Math.min(W * .34, 230) : Math.min(W * .2, 130); }
      });
      box.appendChild(sky.cv); box.appendChild(front); box.appendChild(glints); draw(); enlist(sky); onResize(function () { sky.size(); draw(); });
    } };
  };
  var drop = doc.getElementById('drop'), foot = doc.querySelector('.foot');
  if (drop) { var a = Waterfront('ny-main', true, 11); drop.parentNode.insertBefore(a.box, drop); a.start(); }
  if (foot) { var b = Waterfront('ny-end', false, 29); foot.parentNode.insertBefore(b.box, foot.nextSibling); b.start(); }

  /* ── 3. gold sparks drifting down the page, where the snow was ── */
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

  /* ── 4. gift note, used by the checkout through window.giftNote ── */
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
