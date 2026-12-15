/* YOWA Christmas. Switched on between CFG.on and CFG.until and off by itself after.
   Preview any time with ?xmas=on, or look at the normal page with ?xmas=off.
   To remove it for good after the season: delete this file, christmas.css, and the
   two CHRISTMAS lines in index.html (the link and the script). The three small
   window.xmasGift hooks in index.html do nothing without this file. */
(function () {
  'use strict';
  var CFG = {
    on:    '2026-12-01T00:00:00+01:00',
    until: '2027-01-05T23:59:59+01:00',
    // The last day a Christmas order can still be promised before the 25th. Left empty
    // on purpose: until it is set, the ribbon says when in-stock and pre-order pieces
    // arrive instead of counting down to a date nobody has chosen. For example:
    // lastOrder: '2026-12-20T18:00:00+01:00'
    lastOrder: null
  };
  var q = ''; try { q = new URLSearchParams(location.search).get('xmas') || ''; } catch (e) {}
  var live = Date.now() >= Date.parse(CFG.on) && Date.now() < Date.parse(CFG.until);
  if (q === 'off') live = false; else if (q === 'on') live = true;
  if (!live) return;

  var doc = document, root = doc.documentElement;
  root.classList.add('xmas');
  var reduced = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var Y = function () { return window.YOWA || null; };
  var el = function (tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  /* 01 ── hero */
  var hi = doc.querySelector('.hero-in'), by = hi && hi.querySelector('.hero-bybd');
  if (by) {
    var FL = '<svg class="fl" viewBox="-12 -12 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path id="xm-arm" d="M0 0V-10M0 -6L-3 -9M0 -6L3 -9"/><use href="#xm-arm" transform="rotate(60)"/><use href="#xm-arm" transform="rotate(120)"/><use href="#xm-arm" transform="rotate(180)"/><use href="#xm-arm" transform="rotate(240)"/><use href="#xm-arm" transform="rotate(300)"/></g></svg>';
    var h = el('div', 'xm-hero', '<span class="eb"><i></i>The Christmas edit · Enugu<i></i></span><span class="ti" role="img" aria-label="Yowa-mas"><b>YOWA</b>' + FL + '<b>MAS</b></span><span class="ln" aria-hidden="true"></span><a class="btn solid" href="#gift-edit">Shop the gift edit</a>');
    by.insertAdjacentElement('afterend', h);
  }

  /* 06 ── decor: a canopy of warm fairy lights with hanging ornaments over the hero,
     and a pine garland with red berries over the gift edit. Drawn here, no images. */
  var NS = 'http://www.w3.org/2000/svg';
  var rng = function (seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  var DEFS = '<defs>' +
    '<radialGradient id="xm-red" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#ff8a7a"/><stop offset=".35" stop-color="#E23A2E"/><stop offset="1" stop-color="#6e0c0c"/></radialGradient>' +
    '<radialGradient id="xm-gold" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff4cf"/><stop offset=".4" stop-color="#E8C879"/><stop offset="1" stop-color="#8a5f12"/></radialGradient>' +
    '<linearGradient id="xm-bow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8443a"/><stop offset="1" stop-color="#8f1010"/></linearGradient>' +
    '</defs>';
  var ornament = function (type, x, y, s) {
    var cap = '<rect x="' + (x - s * .18) + '" y="' + (y - s * .12) + '" width="' + (s * .36) + '" height="' + (s * .2) + '" rx="1.5" fill="#d9b25c"/>';
    if (type === 'red' || type === 'gold') return cap + '<circle cx="' + x + '" cy="' + (y + s * .55) + '" r="' + (s * .55) + '" fill="url(#xm-' + type + ')"/><ellipse cx="' + (x - s * .2) + '" cy="' + (y + s * .35) + '" rx="' + (s * .12) + '" ry="' + (s * .07) + '" fill="#fff" opacity=".7"/>';
    if (type === 'star') { var p = [], r1 = s * .6, r2 = s * .25, cy = y + s * .55; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? r2 : r1; p.push((x + Math.cos(a) * r).toFixed(1) + ',' + (cy + Math.sin(a) * r).toFixed(1)); } return '<polygon points="' + p.join(' ') + '" fill="url(#xm-gold)" stroke="#fff1c4" stroke-width=".6" style="filter:drop-shadow(0 0 5px rgba(255,214,120,.8))"/>'; }
    if (type === 'bow') { var k = s / 24; return '<g transform="translate(' + x + ',' + (y + 2) + ') scale(' + k.toFixed(3) + ')"><path d="M0 6C-6 -2 -16 -4 -16 4C-16 11 -6 10 0 6Z M0 6C6 -2 16 -4 16 4C16 11 6 10 0 6Z" fill="url(#xm-bow)"/><path d="M-2 7L-8 24L-3 21L0 9Z M2 7L8 24L3 21L0 9Z" fill="#b51d1d"/><circle cx="0" cy="6" r="3" fill="#c8241f"/></g>'; }
    // snowflake
    var g = '<g transform="translate(' + x + ',' + (y + s * .55) + ')" stroke="#fff3d6" stroke-width="1.4" stroke-linecap="round" fill="none" style="filter:drop-shadow(0 0 4px rgba(255,230,180,.9))">', R = s * .55;
    for (var j = 0; j < 6; j++) { var b = j * Math.PI / 3, cx2 = Math.cos(b), sy = Math.sin(b); g += '<path d="M0 0L' + (cx2 * R).toFixed(1) + ' ' + (sy * R).toFixed(1) + 'M' + (cx2 * R * .55).toFixed(1) + ' ' + (sy * R * .55).toFixed(1) + 'L' + (Math.cos(b + .5) * R * .8).toFixed(1) + ' ' + (Math.sin(b + .5) * R * .8).toFixed(1) + 'M' + (cx2 * R * .55).toFixed(1) + ' ' + (sy * R * .55).toFixed(1) + 'L' + (Math.cos(b - .5) * R * .8).toFixed(1) + ' ' + (Math.sin(b - .5) * R * .8).toFixed(1) + '"/>'; }
    return g + '</g>';
  };
  var hero = doc.querySelector('.hero');
  if (hero) {
    var can = el('div', 'xm-canopy'); can.setAttribute('aria-hidden', 'true'); hero.insertBefore(can, hero.firstChild);
    var drawCanopy = function () {
      var W = hero.clientWidth || innerWidth, mob = W < 700, H = mob ? 170 : 230, R = rng(7), out = DEFS, bulbs = '', orn = '';
      var strands = mob ? [[6, .32], [18, .62], [30, .9]] : [[4, .28], [16, .55], [28, .8], [40, 1]];
      var y = function (st, x) { var u = (2 * x / W) - 1; return st[0] + (H - 60) * st[1] * (1 - u * u); };
      var types = ['red', 'star', 'bow', 'gold', 'flake', 'red', 'gold', 'bow', 'star', 'flake'], ti = 0;
      strands.forEach(function (st, k) {
        var d = 'M0 ' + y(st, 0).toFixed(1); for (var x = 8; x <= W + 8; x += 8) d += ' L' + x + ' ' + y(st, x).toFixed(1);
        out += '<path d="' + d + '" fill="none" stroke="#2a1f14" stroke-width="1.2" opacity=".85"/>';
        for (var bx = 6 + k * 4; bx < W; bx += mob ? 13 : 15) bulbs += '<circle cx="' + bx + '" cy="' + (y(st, bx) + 1.5).toFixed(1) + '" r="' + (1.4 + R() * .9).toFixed(1) + '"' + (R() < .22 ? ' class="tw" style="animation-delay:' + (R() * 3).toFixed(2) + 's"' : '') + '/>';
        var n = mob ? 3 : 5 - (k === 3 ? 1 : 0);
        for (var i = 0; i < n; i++) {
          var ox = W * (i + .5 + (R() - .5) * .5) / n, oy = y(st, ox), len = 8 + R() * (mob ? 22 : 34), s = (mob ? 14 : 18) + R() * (mob ? 8 : 12), t = types[ti++ % types.length];
          orn += '<g class="sw" style="transform-origin:' + ox.toFixed(1) + 'px ' + oy.toFixed(1) + 'px;animation-delay:-' + (R() * 6).toFixed(2) + 's;animation-duration:' + (4.5 + R() * 3).toFixed(2) + 's"><line x1="' + ox.toFixed(1) + '" y1="' + oy.toFixed(1) + '" x2="' + ox.toFixed(1) + '" y2="' + (oy + len).toFixed(1) + '" stroke="#c9a85a" stroke-width=".8" opacity=".8"/>' + ornament(t, ox, oy + len, s) + '</g>';
        }
      });
      can.style.height = H + 'px';
      can.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' + out + '<g class="bl">' + bulbs + '</g>' + orn + '</svg>';
    };
    drawCanopy(); var rc; addEventListener('resize', function () { clearTimeout(rc); rc = setTimeout(drawCanopy, 200); });
  }
  var garland = function (host, seed) {
    var gw = el('div', 'xm-garland'); gw.setAttribute('aria-hidden', 'true'); host.insertBefore(gw, host.firstChild);
    var draw = function () {
      var W = host.clientWidth || innerWidth, mob = W < 700, H = mob ? 64 : 84, R = rng(seed), n = mob ? 2 : 3, span = W / n, sag = H - 30, g = DEFS, needles = '', berries = '', lights = '', bows = '';
      var GR = ['#1d5c38', '#2a7a4a', '#16472b', '#3c8f57'];
      for (var sc = 0; sc < n; sc++) {
        for (var x = sc * span; x <= (sc + 1) * span; x += 2.6) {
          var u = ((x - sc * span) / span) * 2 - 1, yy = 8 + sag * (1 - u * u);
          for (var q = 0; q < 3; q++) { var a = R() * Math.PI * 2, l = 7 + R() * 9; needles += '<line x1="' + x.toFixed(1) + '" y1="' + yy.toFixed(1) + '" x2="' + (x + Math.cos(a) * l).toFixed(1) + '" y2="' + (yy + Math.sin(a) * l * .8).toFixed(1) + '" stroke="' + GR[(R() * 4) | 0] + '"/>'; }
          if (R() < .05) { for (var b = 0; b < 3; b++) berries += '<circle cx="' + (x + (R() - .5) * 10).toFixed(1) + '" cy="' + (yy + (R() - .5) * 8).toFixed(1) + '" r="' + (2.4 + R()).toFixed(1) + '" fill="url(#xm-red)"/>'; }
          if (R() < .14) lights += '<circle cx="' + (x + (R() - .5) * 12).toFixed(1) + '" cy="' + (yy + (R() - .5) * 10).toFixed(1) + '" r="1.6"' + (R() < .3 ? ' class="tw" style="animation-delay:' + (R() * 3).toFixed(2) + 's"' : '') + '/>';
        }
        bows += ornament('bow', sc * span, 2, mob ? 22 : 28);
      }
      bows += ornament('bow', W, 2, mob ? 22 : 28);
      gw.style.height = H + 'px';
      gw.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' + g + '<g stroke-width="2" stroke-linecap="round">' + needles + '</g>' + berries + '<g class="bl">' + lights + '</g>' + bows + '</svg>';
    };
    draw(); var rg; addEventListener('resize', function () { clearTimeout(rg); rg = setTimeout(draw, 200); });
  };

  /* 02 ── the gift edit */
  var GIFTS = [
    { id: 'beanie',    img: 'img/products/beanie-pink.webp',  tag: 'Stocking filler', pick: { Colour: 'Pink' } },
    { id: 'ringer-tee', img: 'img/products/ringer-front.webp', tag: 'Easy yes' },
    { id: 'cap-042',   img: 'img/products/cap-green-white.webp', tag: 'The big one', pick: { Colour: 'Green' } }
  ];
  var drop = doc.getElementById('drop');
  if (drop) {
    var sec = el('section', 'sec xm-gifts', '<div class="wrap"><div class="sec-head"><h2 class="display">The gift <em>edit</em></h2><p>Our Christmas gift, plus three easy yeses in stock now.</p></div><button type="button" class="xm-feature" data-id="swag-baby-tee"><span class="rib" aria-hidden="true"></span><img alt="" src="img/products/swag-front.webp" loading="lazy" decoding="async"><span class="tx"><span class="tg">The Christmas gift</span><span class="nm">Swag Baby Tee</span><span class="ds">#SWAG in leopard print, the red CERTIFIED stamp and the Nigerian flag on the front. Butterflies over "Be your Best Different" on the back.</span><span class="pr"></span><span class="go">See it</span></span></button><div class="xm-row"></div></div>');
    sec.id = 'gift-edit'; sec.setAttribute('aria-label', 'The gift edit');
    var row = sec.querySelector('.xm-row'), feat = sec.querySelector('.xm-feature');
    feat.addEventListener('click', function () { var y = Y(), p = y && y.products.filter(function (x) { return x.id === 'swag-baby-tee'; })[0]; if (p) y.openProduct(p, {}); });
    GIFTS.forEach(function (g) {
      var b = el('button', 'xm-tile'); b.type = 'button';
      b.innerHTML = '<span class="rib" aria-hidden="true"></span><img alt="" loading="lazy" decoding="async"><span class="nm"></span><span class="pr"></span><span class="tg"></span>';
      b.querySelector('img').src = g.img;
      b.querySelector('.tg').textContent = g.tag;
      b.dataset.id = g.id;
      b.addEventListener('click', function () { var y = Y(), p = y && y.products.filter(function (x) { return x.id === g.id; })[0]; if (p) y.openProduct(p, { choice: g.pick || {} }); });
      row.appendChild(b);
    });
    drop.parentNode.insertBefore(sec, drop);
    garland(sec, 11);
    var fill = function () {
      var y = Y(); if (!y) return;
      var sp = y.products.filter(function (x) { return x.id === 'swag-baby-tee'; })[0];
      if (!sp) feat.hidden = true;
      else { var w = ''; try { w = y.niceDate(y.deliveryWindow().pre); } catch (e) {}
        feat.querySelector('.pr').textContent = '₦' + (sp.price || 0).toLocaleString('en-NG') + ' · pre-order' + (w ? ' · lands around ' + w : '');
        feat.setAttribute('aria-label', sp.name + ', ' + feat.querySelector('.pr').textContent); }
      [].forEach.call(row.children, function (b) {
        var p = y.products.filter(function (x) { return x.id === b.dataset.id; })[0]; if (!p) { b.hidden = true; return; }
        var g = GIFTS.filter(function (x) { return x.id === p.id; })[0];
        b.querySelector('.nm').textContent = p.name;
        b.querySelector('.pr').textContent = '₦' + (p.price || 0).toLocaleString('en-NG') + (y.isPreorder(p, g.pick || {}) ? ' · pre-order' : '');
        b.setAttribute('aria-label', p.name + ', ' + b.querySelector('.pr').textContent);
      });
    };
    fill();
  }

  /* 05 ── ribbon: when it lands, or a countdown if a last-order date is set */
  var wrap = drop && drop.querySelector('.wrap'), bar = wrap && wrap.querySelector('.shop-bar');
  if (bar) {
    var rb = el('div', 'xm-ribbon');
    rb.innerHTML = '<div><span class="eb">Christmas orders</span><p class="hd"></p><p class="sb"></p></div><div class="xm-cd" hidden aria-live="off"><div><b data-u="d">00</b><i>DAYS</i></div><div><b data-u="h">00</b><i>HRS</i></div><div><b data-u="m">00</b><i>MIN</i></div></div>';
    bar.parentNode.insertBefore(rb, bar);
    var hd = rb.querySelector('.hd'), sb = rb.querySelector('.sb'), cd = rb.querySelector('.xm-cd');
    var last = CFG.lastOrder ? Date.parse(CFG.lastOrder) : NaN;
    var paint = function () {
      var y = Y(), when = '';
      try { when = y ? y.niceDate(y.deliveryWindow().pre) : ''; } catch (e) {}
      var preLine = 'Pre-order pieces are made to order and take about 12 days' + (when ? ', around ' + when : '') + '.';
      if (isFinite(last)) {
        var ms = last - Date.now();
        if (ms > 0) {
          hd.textContent = 'Order by ' + new Date(last).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) + ' for Christmas';
          sb.textContent = 'In-stock pieces only. ' + preLine;
          cd.hidden = false;
          var m = Math.floor(ms / 60000);
          cd.querySelector('[data-u="d"]').textContent = String(Math.floor(m / 1440)).padStart(2, '0');
          cd.querySelector('[data-u="h"]').textContent = String(Math.floor(m % 1440 / 60)).padStart(2, '0');
          cd.querySelector('[data-u="m"]').textContent = String(m % 60).padStart(2, '0');
          return;
        }
        hd.textContent = 'Christmas orders have closed'; sb.textContent = 'Order now and it still arrives, just after the 25th. ' + preLine; cd.hidden = true; return;
      }
      hd.textContent = 'Gifting? Know when it lands';
      sb.textContent = 'Pieces in stock now go out first. ' + preLine;
      cd.hidden = true;
    };
    paint(); setTimeout(paint, 800); if (isFinite(last)) setInterval(paint, 20000);
  }

  /* 03 ── string lights */
  var lights = el('div', 'xm-lights'); lights.setAttribute('aria-hidden', 'true'); doc.body.appendChild(lights);
  var COLS = ['#FFE2A6', '#FFD58A', '#FFF0CC', '#FFC966'];
  var drawLights = function () {
    var w = Math.max(320, innerWidth), seg = w < 700 ? 90 : 130, step = w < 700 ? 30 : 34, d = 'M0 3', bulbs = '', n = 0;
    var yAt = function (x) { return 3 + 8 * Math.sin(Math.PI * ((x % seg) / seg)); };
    for (var x = 0; x <= w; x += 6) d += ' L' + x + ' ' + yAt(x).toFixed(1);
    for (var bx = step / 2; bx < w; bx += step, n++) {
      var by2 = yAt(bx), c = COLS[n % 4];
      bulbs += '<g class="b" style="animation-delay:' + ((n * 0.37) % 2.6).toFixed(2) + 's"><line x1="' + bx + '" y1="' + by2.toFixed(1) + '" x2="' + bx + '" y2="' + (by2 + 3).toFixed(1) + '" stroke="#5a4a80" stroke-width="1.3"/><ellipse cx="' + bx + '" cy="' + (by2 + 8.5).toFixed(1) + '" rx="3.2" ry="5" fill="' + c + '" style="filter:drop-shadow(0 0 5px ' + c + ')"/></g>';
    }
    lights.innerHTML = '<svg viewBox="0 0 ' + w + ' 30" preserveAspectRatio="xMidYMin slice"><path class="w" d="' + d + '"/>' + bulbs + '</svg>';
  };
  drawLights(); var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(drawLights, 200); });

  /* 04 ── snow: three depths, soft flakes, a gentle wind that comes and goes */
  var cv = el('canvas', 'xm-snow'); cv.setAttribute('aria-hidden', 'true'); doc.body.appendChild(cv);
  var cx = cv.getContext && cv.getContext('2d');
  if (cx) {
    var flakes = [], W = 0, H = 0, dpr = 1, run = false, raf = 0, lastT = 0, clock = 0, sprites = null, spriteTheme = '';
    // Pre-drawn sprites keep a hundred flakes cheap: a soft dot, a blurred bokeh disc and a six-armed crystal.
    var makeSprites = function (light) {
      var col = light ? '110,60,210' : '255,255,255', out = {};
      var mk = function (n, fn) { var c = doc.createElement('canvas'); c.width = c.height = n; fn(c.getContext('2d'), n / 2); return c; };
      out.dot = mk(32, function (g, r) { var gr = g.createRadialGradient(r, r, 0, r, r, r); gr.addColorStop(0, 'rgba(' + col + ',1)'); gr.addColorStop(.45, 'rgba(' + col + ',.75)'); gr.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
      out.bokeh = mk(64, function (g, r) { var gr = g.createRadialGradient(r, r, 0, r, r, r); gr.addColorStop(0, 'rgba(' + col + ',.55)'); gr.addColorStop(.7, 'rgba(' + col + ',.3)'); gr.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
      out.star = mk(48, function (g, r) { g.translate(r, r); g.strokeStyle = 'rgba(' + col + ',.95)'; g.lineWidth = 2.2; g.lineCap = 'round'; for (var i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -19); g.moveTo(0, -11); g.lineTo(-5, -16); g.moveTo(0, -11); g.lineTo(5, -16); g.stroke(); g.restore(); } });
      return out;
    };
    var size = function () { dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    var seed = function () {
      flakes = []; var k = W < 700 ? .55 : 1, i, add = function (n, mk) { for (i = 0; i < n * k; i++) flakes.push(mk()); };
      var r = Math.random;
      add(70, function () { return { l: 0, x: r() * W, y: r() * H, s: 4 + r() * 5, v: 16 + r() * 16, ph: r() * 6.28, a: .35 + r() * .3, sp: 'dot' }; });        // far: small, slow, faint
      add(34, function () { return { l: 1, x: r() * W, y: r() * H, s: 8 + r() * 7, v: 34 + r() * 26, ph: r() * 6.28, a: .5 + r() * .35, sp: 'dot' }; });      // middle
      add(7,  function () { return { l: 2, x: r() * W, y: r() * H, s: 26 + r() * 26, v: 70 + r() * 40, ph: r() * 6.28, a: .22 + r() * .2, sp: 'bokeh' }; });   // near: out of focus, quick
      add(9,  function () { return { l: 1, x: r() * W, y: r() * H, s: 12 + r() * 9, v: 28 + r() * 22, ph: r() * 6.28, a: .55 + r() * .3, sp: 'star', rot: r() * 6.28, rs: (r() - .5) * 1.2 }; }); // a few crystals
    };
    var tick = function (t) {
      if (!run) return; raf = requestAnimationFrame(tick);
      var dt = Math.min(.05, (t - lastT) / 1000 || .016); lastT = t; clock += dt;
      var th = root.dataset.theme === 'light' ? 'l' : 'd'; if (th !== spriteTheme) { sprites = makeSprites(th === 'l'); spriteTheme = th; }
      var wind = Math.sin(clock * .35) * 14 + Math.sin(clock * .13) * 8;     // a slow breeze, left then right
      cx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i], depth = 0.5 + f.l * .5;
        f.y += f.v * dt; f.x += (Math.sin(clock * (.6 + f.l * .2) + f.ph) * 12 + wind * depth) * dt;
        if (f.y > H + 40) { f.y = -40; f.x = Math.random() * W; } if (f.x > W + 40) f.x = -40; else if (f.x < -40) f.x = W + 40;
        cx.globalAlpha = f.a;
        if (f.sp === 'star') { f.rot += f.rs * dt; cx.save(); cx.translate(f.x, f.y); cx.rotate(f.rot); cx.drawImage(sprites.star, -f.s / 2, -f.s / 2, f.s, f.s); cx.restore(); }
        else cx.drawImage(sprites[f.sp], f.x - f.s / 2, f.y - f.s / 2, f.s, f.s);
      }
      cx.globalAlpha = 1;
    };
    var go = function () { if (run || doc.hidden) return; run = true; lastT = performance.now(); raf = requestAnimationFrame(tick); };
    var stop = function () { run = false; cancelAnimationFrame(raf); };
    size(); seed();
    if (reduced()) {   // no motion: one still frame of snow
      var light = root.dataset.theme === 'light'; sprites = makeSprites(light);
      flakes.forEach(function (f) { cx.globalAlpha = f.a * .8; cx.drawImage(sprites[f.sp], f.x - f.s / 2, f.y - f.s / 2, f.s, f.s); });
    } else { go(); doc.addEventListener('visibilitychange', function () { doc.hidden ? stop() : go(); }); }
    var rz; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { size(); seed(); }, 150); });
  }

  /* 05 ── gift note, used by the checkout through window.xmasGift */
  var MAX_TO = 60, MAX_MSG = 140;
  var clean = function (s, n) { return String(s || '').replace(/[|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n); };
  var state = { on: false, to: '', msg: '' };
  window.xmasGift = {
    mount: function (form, data) {
      var g = data && data.gift; state = g && g.on ? { on: true, to: g.to || '', msg: g.msg || '' } : { on: false, to: '', msg: '' };
      var box = el('div', 'xm-gift');
      box.innerHTML = '<button type="button" class="tg" role="switch" aria-checked="false"><span class="bx"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-11"/></svg></span><span>This is a gift</span></button>' +
        '<div class="fl" hidden><div><label class="co-label" for="xm-to">Who is it for?</label><input class="co-input" id="xm-to" type="text" maxlength="' + MAX_TO + '" autocomplete="off" placeholder="Chioma"></div>' +
        '<div><label class="co-label" for="xm-msg">Your message</label><textarea class="co-input" id="xm-msg" rows="3" maxlength="' + MAX_MSG + '" placeholder="Merry Christmas. Love, BD" style="resize:none;font-family:inherit"></textarea><div class="ct"><span id="xm-n">0</span> / ' + MAX_MSG + '</div></div>' +
        '<p class="nt">We add this to your order so it goes in with the parcel.</p></div>';
      var tg = box.querySelector('.tg'), fl = box.querySelector('.fl'), to = box.querySelector('#xm-to'), msg = box.querySelector('#xm-msg'), n = box.querySelector('#xm-n');
      var paint = function () { tg.setAttribute('aria-checked', String(state.on)); fl.hidden = !state.on; n.textContent = msg.value.length; };
      to.value = state.to; msg.value = state.msg; paint();
      tg.addEventListener('click', function () { state.on = !state.on; paint(); if (state.on) { try { to.focus({ preventScroll: true }); } catch (e) {} } });
      to.addEventListener('input', function () { state.to = to.value; });
      msg.addEventListener('input', function () { state.msg = msg.value; paint(); });
      form.appendChild(box);
    },
    read: function () { return state.on ? { on: true, to: clean(state.to, MAX_TO), msg: clean(state.msg, MAX_MSG) } : null; },
    recap: function (g) {
      var d = el('div', 'xm-recap'); d.innerHTML = '<b>Gift note</b><p></p>';
      d.querySelector('p').textContent = (g.to ? 'For ' + g.to + '. ' : 'A gift. ') + (g.msg ? '“' + g.msg + '”' : 'No message.');
      return d;
    }
  };
})();
