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
    var h = el('div', 'xm-hero', '<span class="eb">The Christmas edit · Enugu</span><span class="ti" role="img" aria-label="Yowa-mas">Yowa<i></i>mas</span><a class="btn solid" href="#gift-edit">Shop the gift edit</a>');
    by.insertAdjacentElement('afterend', h);
  }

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
  var COLS = ['#E23A2E', '#E8C879', '#A65BFF', '#1F8A5B'];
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

  /* 04 ── snow */
  var cv = el('canvas', 'xm-snow'); cv.setAttribute('aria-hidden', 'true'); doc.body.appendChild(cv);
  var cx = cv.getContext && cv.getContext('2d');
  if (cx) {
    var flakes = [], W = 0, H = 0, dpr = 1, run = false, raf = 0, lastT = 0;
    var size = function () { dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    var seed = function () { flakes = []; var n = W < 700 ? 26 : 52; for (var i = 0; i < n; i++) flakes.push({ x: Math.random() * W, y: Math.random() * H, r: .9 + Math.random() * 2.2, v: 14 + Math.random() * 26, s: Math.random() * 6.28, a: .4 + Math.random() * .5 }); };
    var tick = function (t) {
      if (!run) return; raf = requestAnimationFrame(tick);
      if (t - lastT < 33) return; var dt = Math.min(.1, (t - lastT) / 1000 || .033); lastT = t;
      var light = root.dataset.theme === 'light';
      cx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i]; f.y += f.v * dt; f.s += dt * .8; f.x += Math.sin(f.s) * 10 * dt;
        if (f.y > H + 6) { f.y = -6; f.x = Math.random() * W; } if (f.x > W + 6) f.x = -6; if (f.x < -6) f.x = W + 6;
        cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.2832); cx.fillStyle = light ? 'rgba(122,47,224,' + (f.a * .55) + ')' : 'rgba(255,255,255,' + f.a + ')'; cx.fill();
      }
    };
    var go = function () { if (run || doc.hidden) return; run = true; lastT = performance.now(); raf = requestAnimationFrame(tick); };
    var stop = function () { run = false; cancelAnimationFrame(raf); };
    size(); seed();
    if (reduced()) { var l = root.dataset.theme === 'light'; cx.clearRect(0, 0, W, H); flakes.forEach(function (f) { cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.2832); cx.fillStyle = l ? 'rgba(122,47,224,' + f.a * .5 + ')' : 'rgba(255,255,255,' + f.a * .8 + ')'; cx.fill(); }); }
    else { go(); doc.addEventListener('visibilitychange', function () { doc.hidden ? stop() : go(); }); }
    addEventListener('resize', function () { size(); seed(); });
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
