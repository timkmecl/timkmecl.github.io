/* kmecl.eu: the page's behaviour in plain JavaScript (no framework).
   The static HTML in index.html is the page; this file adds the moving parts.
   Hooks: data-ref="name" (elements this file needs), data-click="handler", data-nli="i", data-play. */
(function () {
'use strict';
class Site {
  constructor() {
    var rm = false;
    try { this.mq = window.matchMedia('(prefers-reduced-motion: reduce)'); rm = this.mq.matches; } catch (e) {}
    // a visitor's own Still choice is remembered between visits (reduced-motion users are always still)
    try { var kept = window.localStorage.getItem('kmecl-still'); if (!rm && kept != null) rm = kept === '1'; } catch (e) {}
    this.state = { nli: 0, still: rm, outside: false, flags: 26, loading: !rm && !!window.playIntro, // decided in index.html, in the head
      loaderUp: false };
    var self = this;
    this.cv = {}; this.dims = {}; this.vis = {};
    this.refFns = {};
    this.KEYS = ['hero', 'moire', 'opart', 'vortex', 'phyllo', 'skolem', 'mirror', 'chladni', 'spiral'];
    this.attached = {};
    this.KEYS.forEach(function (k) {
      self.refFns[k] = function (el) { self.cv[k] = el; };
    });
    this.rootRef = function (el) { self.root = el; };
    this.retRef = function (el) { self.ret = el; };
    this.toggleMenu = function () { self.setState({ menuOpen: !self.state.menuOpen }); };
    this.tlNext = function () { var e = self.refs.tls; e.scrollBy({ left: e.clientWidth * 0.75, behavior: self.state.still ? 'auto' : 'smooth' }); };
    this.closeMenu = function () { self.setState({ menuOpen: false }); };
    this.toggleStill = function () { var v = !self.state.still; try { window.localStorage.setItem('kmecl-still', v ? '1' : '0'); } catch (e) {} self.setState({ still: v }); };
    this.toggleOutside = function () { var o = !self.state.outside; if (o) self.buildPlain(); self.setState({ outside: o }); if (!o) self.fitNli(); try { window.scrollTo(0, 0); } catch (e) {} };
    this.heroRef = function (el) { self.heroEl = el; };
    this.voidRef = function (el) { self.voidEl = el; };
    this.pageRef = function (el) { self.pageEl = el; };
    this.rcRef = function (el) {
      if (el && el !== self.rcEl && !self.rcDone && !self.state.still) el.style.transform = 'translateY(-100%)';
      self.rcEl = el;
    };
    this.loopNow = function () { self.doLoop(); };
    this.lossRef = function (el) { self.lossEl = el; };
    this.fallRef = function (el) { self.fallEl = el; };
    this.NLI = [
      { label: 'Entails', col: '#1a3de6', fg: '#f7f4ec', h: 'Moški igra na glasbilo.', hEn: 'A man is playing an instrument.', e: 'Kitara je glasbilo.', eEn: 'A guitar is an instrument.' },
      { label: 'Neutral', col: '#d6d2c6', fg: '#0d0e11', h: 'Moški igra za denar.', hEn: 'The man is playing for money.', e: 'Iz opisa ne vemo, ali igra za denar.', eEn: 'The premise doesn’t say why he plays.' },
      { label: 'Contradicts', col: '#f25422', fg: '#0d0e11', h: 'Moški spi doma.', hEn: 'The man is asleep at home.', e: 'Ne more hkrati igrati na ulici in spati doma.', eEn: 'He can’t be playing in the street and asleep at home.' }
    ];
    this.nliPick = this.NLI.map(function (x, i) { return function () { self.nliUser = true; self.setState({ nli: i }); }; });
    this.skipLoader = function () { self.endLoader(true); };
    this.schRef = function (el) { self.schEl = el; };
    this.wfRef = function (el) { self.wfEl = el; };
    this.puffs = []; this.lastPx = null;
    // Chladni plate: sand particles on a square plate
    var r3 = this.rng(5), S = [];
    for (var si = 0; si < 2600; si++) S.push([r3(), r3()]);
    this.sand = S; this.r3 = r3;
    this.MODES = [[1, 4], [2, 3], [3, 5], [1, 3], [2, 5], [3, 4], [1, 5], [4, 5]];
    this.mode = 0; this.calm = 0; this.energy = 0;
    this.sandLeft = 260; // steps still to run before the pattern has settled: done a few per frame after the intro (preSettle)
    // ---- Skolem collapse: reports per drug, largest first (Suresh et al. 2026, Table 1, n_reports; sum 4,496, Kish N 10.81) ----
    this.COUNTS = [638, 636, 619, 477, 346, 320, 258, 255, 177, 125, 112, 97, 92, 68, 59, 47, 41, 38, 35, 29, 27];
    this.DRUGS = ['psilocin', 'MDMA', 'DMT', 'LSD', '2C-E', '5-MeO-DMT', '5-MeO-DiPT', '2C-B', 'DPT', '5-MeO-MiPT', '2C-T-2', 'MDA', 'DOM', 'mescaline', 'DiPT', 'DOB', 'DOET', 'DOI', 'TMA-2', '2C-B-fly', 'MEM'];
    var rnd = this.rng(7), D = [], g = 0;
    this.COUNTS.forEach(function (n, j) { for (var k = 0; k < n; k++) D.push({ j: j, k: k, g: g++, ax: rnd(), ay: rnd() }); });
    this.dots = D; this.sk = 0; this.skT = 0;
    this.sk0 = function () { self.setSk(0); }; this.sk1 = function () { self.setSk(1); }; this.sk2 = function () { self.setSk(2); };
    // ---- Mirror-image detector: illustrative stations ----
    var r2 = this.rng(11), P = [];
    for (var i = 0; i < 640; i++) {
      var x = 0.12 + 0.76 * (r2() + r2() + r2()) / 3;
      var n = (r2() + r2() + r2() + r2() - 2) * 0.03;
      var yt = Math.min(0.98, Math.max(0.02, x + n));
      P.push({ x: x, yt: yt, sw: false, sw0: false, y: yt, flash: 0 });
    }
    var picked = 0;
    for (var q = 0; picked < 26 && q < P.length; q += 11) { if (Math.abs(P[q].x - 0.5) > 0.1) { P[q].sw = P[q].sw0 = true; P[q].y = 1 - P[q].yt; picked++; } }
    this.pts = P;
    // the 26 swaps in the order they get corrected: 9 on 16 Oct, 16 after contact, 1 never
    var ro = this.rng(29); this.swO = P.filter(function (p) { return p.sw0; }).map(function (p) { return [ro(), p]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (a) { return a[1]; });
    this.mk = 0; this.mkT = 0; this.rtv = 546;
    this.mirrorClick = function (e) { self.onMirrorClick(e); };
    this.mirrorFix = function () { self.mirrorTo(25, true); };
    this.mirrorReset = function () { self.mirrorTo(0, true); };
    this.LT = 2; // seconds of training before the loss drops (intro)
    this.t = 0; this.vel = 0; this.mx = -9999; this.my = -9999; this.rx = 0; this.ry = 0;
    this.tick = this.tick.bind(this);
    // tesseract
    this.tv = []; this.te = [];
    for (var i = 0; i < 16; i++) this.tv.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1]);
    for (var a = 0; a < 16; a++) for (var b = a + 1; b < 16; b++) { var x = a ^ b; if (x && !(x & (x - 1))) this.te.push([a, b]); }
  }
  componentDidMount() {
    var self = this;
    this.lastY = window.scrollY || 0;
    this.onMove = function (e) {
      if (self.ptrId !== e.pointerId) { self.ptrId = e.pointerId; self.ptrN = (self.ptrN || 0) + 1; } // a new touch, or the mouse is back: see d_vortex
      self.mx = e.clientX; self.my = e.clientY;
      var bx = self.rcEl && self.rcEl.isConnected ? self.rcEl.closest('article') : null, br = bx ? bx.getBoundingClientRect() : null;
      if (!self.state.still && br && e.clientX >= br.left && e.clientX <= br.right && e.clientY >= br.top && e.clientY <= br.bottom) {
        var lp = self.lastPx, dx = lp ? e.clientX - lp[0] : 99, dy = lp ? e.clientY - lp[1] : 99;
        if (dx * dx + dy * dy > 64) { self.puffs.push({ x: e.clientX, y: e.clientY, a: 0, s: Math.random() * 6.28, dir: lp ? Math.atan2(dy, dx) : 0 }); self.lastPx = [e.clientX, e.clientY]; if (self.puffs.length > 90) self.puffs.shift(); }
      }
      if (self.ret) self.ret.style.opacity = '1';
      if (self.state.still && self.ret) self.ret.style.transform = 'translate(' + (e.clientX - 9) + 'px,' + (e.clientY - 9) + 'px)';
    };
    this.onOver = function (e) {
      if (!self.ret) return;
      var hot = e.target && e.target.closest && e.target.closest('a,button');
      self.ret.style.width = self.ret.style.height = hot ? '46px' : '18px';
      self.ret.style.marginLeft = self.ret.style.marginTop = hot ? '-14px' : '0px';
      self.ret.style.background = hot ? 'rgba(255,255,255,.92)' : 'transparent';
    };
    window.addEventListener('pointermove', this.onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', function () { self.ptrId = null; });
    document.addEventListener('pointerover', this.onOver, { passive: true });
    this.onMQ = function () { self.setState({ still: self.mq.matches }); };
    if (this.mq && this.mq.addEventListener) this.mq.addEventListener('change', this.onMQ);
    try {
      this.io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { self.vis[e.target.dataset.k] = e.isIntersecting; });
      }, { rootMargin: '120px 0px' });
      this.ro = new ResizeObserver(function () { self.size(); self.drawAll(); });
    } catch (e) {}
    this.onScroll = function () { self.loopJump(); self.scrollSk(); self.scrollMirror(); self.checkReceipt(); };
    this.onWheel = function (e) { var n = performance.now(); if (e.deltaY > 0) self.tryOpenVoid(); self.prevInput = n; };
    this.onTouchS = function (e) { self.touchY = e.touches[0].clientY; self.prevInput = 0; };
    this.onTouchM = function (e) { if (self.touchY != null && self.touchY - e.touches[0].clientY > 30) self.tryOpenVoid(); };
    this.onKey = function (e) { if (e.key === 'Escape' && self.state.menuOpen) { self.closeMenu(); if (self.refs.menuBtn) self.refs.menuBtn.focus(); return; } if (['ArrowDown', 'PageDown', 'End', ' '].indexOf(e.key) >= 0) { self.prevInput = 0; self.tryOpenVoid(); } };
    window.addEventListener('wheel', this.onWheel, { passive: true });
    window.addEventListener('touchstart', this.onTouchS, { passive: true });
    window.addEventListener('touchmove', this.onTouchM, { passive: true });
    window.addEventListener('keydown', this.onKey);
    // type 404 anywhere: a page that does not exist, so GitHub Pages serves 404.html
    let typed = '', typedAt = 0;
    this.onEgg = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || !e.key || e.key.length !== 1 || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName || '')) return;
      const now = Date.now(); typed = ((now - typedAt < 1500 ? typed : '') + e.key).slice(-3); typedAt = now;
      if (typed === '404') { typed = ''; window.location.href = 'https://kmecl.eu/you-typed-404'; }
    };
    window.addEventListener('keydown', this.onEgg);
    window.addEventListener('scroll', this.onScroll, { passive: true });
    // phone browser chrome follows the colour block at the top of the screen
    this.tcMeta = document.querySelector('meta[name="theme-color"]');
    this.onTheme = function () {
      if (self.tcRaf) return;
      self.tcRaf = requestAnimationFrame(function () {
        self.tcRaf = 0; var m = self.tcMeta; if (!m) return;
        var col = '#06070a';
        if (self.state.outside) col = '#f7f4ec';
        else {
          var el = document.elementFromPoint((window.innerWidth || 400) / 2, 2);
          while (el && el !== document.documentElement) {
            var bg = getComputedStyle(el).backgroundColor;
            // only solid, page-wide blocks count (skip buttons, tags, translucent panels)
            if (bg && /^rgb\(/.test(bg) && el.offsetWidth >= (window.innerWidth || 400) * 0.6) { col = bg; break; }
            el = el.parentElement;
          }
        }
        if (col !== self.tcLast) { m.setAttribute('content', col); self.tcLast = col; }
      });
    };
    window.addEventListener('scroll', this.onTheme, { passive: true });
    setTimeout(this.onTheme, 50); this.tcInt = setInterval(this.onTheme, 1200);
    try { if (/[?&]view=(plain|countable)\b/.test(window.location.search)) { this.ldDone = true; this.setState({ outside: true, loading: false }); setTimeout(function () { self.buildPlain(); self.forceUpdate(); }, 0); } } catch (e) {}
    this.t = 0.4; this.attach();
    document.documentElement.classList.remove('blue');
    // for the next reload: was the visitor below the hero? (read in the head of index.html)
    window.addEventListener('pagehide', function () { try { window.sessionStorage.setItem('kmecl-low', window.scrollY > (window.innerHeight || 800) / 2 ? '1' : '0'); } catch (e) {} });
    this.sync();
    if (this.state.loading && !this.ldDone) this.startLoader();
    this.rcIv = setInterval(function () { self.checkReceipt(); if (self.rcDone) clearInterval(self.rcIv); }, 500);
    this.nliIv = setInterval(function () { if (!self.nliUser && !self.state.still && !self.state.outside) self.setState({ nli: (self.state.nli + 1) % 3 }); }, 3400);
  }
  startLoader() {
    var self = this, sec = 0; this.ld0 = performance.now(); this.ldPrev = this.ld0;
    var r = this.rng(3); this.streaks = [];
    for (var i = 0; i < 110; i++) this.streaks.push({ x: r(), y: r() * 1.6 - 0.6, w: 0.6 + r() * 1.6, c: r() < 0.25 ? 1 : 0 });
    function step(now) {
      if (!self.state.loading) return;
      var el = self.lossEl, dt = Math.max(0, Math.min(0.05, (now - self.ldPrev) / 1000)); self.ldPrev = now;
      sec += dt; // a stalled frame pauses the intro instead of skipping part of it
      if (el && el.isConnected) self.drawLoss(el, sec, dt);
      if (!self.ldDone && (self.ldCam > (el ? el.offsetHeight : 800) * 0.9 || now - self.ld0 > 7000)) self.endLoader();
      self.ldRaf = requestAnimationFrame(step);
    }
    if (this.pageEl && !this.state.still) this.pageEl.style.willChange = 'transform'; // own layer from the start, ready for the fall
    this.ldRaf = requestAnimationFrame(step);
  }
  endLoader(skip) {
    var self = this; if (this.ldDone) return; this.ldDone = true;
    try { window.localStorage.setItem('kmecl-intro-seen', String(Date.now())); } catch (e) {}
    if (skip) { // Skip: straight to the page, with only a short fade
      var ld = this.refs.loader; if (this.pageEl) this.pageEl.style.willChange = '';
      window.scrollTo(0, 0); ld.style.pointerEvents = 'none'; ld.style.transition = 'opacity .18s linear'; ld.style.opacity = '0';
      this.ldTO = setTimeout(function () { if (self.ldRaf) cancelAnimationFrame(self.ldRaf); self.setState({ loading: false }); }, 190);
      return;
    }
    if (this.state.still) {
      if (this.pageEl) this.pageEl.style.willChange = '';
      this.setState({ loaderUp: true });
      this.ldTO = setTimeout(function () { if (self.ldRaf) cancelAnimationFrame(self.ldRaf); self.setState({ loading: false }); }, 640);
      return;
    }
    var el = this.lossEl; this.singRect = el && el.isConnected ? el.getBoundingClientRect() : null;
    window.scrollTo(0, 0);
    this.startFall(true);
    // hand over on the next frame, once the overlay canvas is up
    this.ldTO = setTimeout(function () { if (self.ldRaf) cancelAnimationFrame(self.ldRaf); self.setState({ loading: false }); }, 60);
  }
  drawSing(ctx, w, h, l, W) {
    ctx.fillStyle = '#cef02c';
      if (w < 700) {
      ctx.textAlign = 'center'; ctx.font = '700 expanded 100px Archivo, sans-serif';
      var fs = Math.floor(100 * (w * 0.92) / ctx.measureText('SINGULARITY').width);
      ctx.font = '700 expanded ' + fs + 'px Archivo, sans-serif';
      ctx.fillText('SINGULARITY', w / 2, h * 0.36); ctx.fillText('ACHIEVED', w / 2, h * 0.36 + fs * 0.95);
      ctx.font = 'italic 300 ' + Math.round(fs * 0.42) + 'px Newsreader, Georgia, serif'; ctx.fillStyle = '#f7f4ec';
      ctx.fillText('(well — it generalized)', w / 2, h * 0.36 + fs * 0.95 + fs * 0.7);
    } else {
      ctx.textAlign = 'right';
      ctx.font = '700 expanded 72px Archivo, sans-serif'; var fw = Math.floor(72 * Math.min(1, W * 0.86 / ctx.measureText('SINGULARITY ACHIEVED').width)); ctx.font = '700 expanded ' + fw + 'px Archivo, sans-serif';
      ctx.fillText('SINGULARITY ACHIEVED', l + W, h * 0.42);
      ctx.font = 'italic 300 ' + Math.round(Math.min(30, w / 28)) + 'px Newsreader, Georgia, serif'; ctx.fillStyle = '#f7f4ec';
      ctx.fillText('(well — it generalized)', l + W, h * 0.42 + 44);
    }
  }
  softTop(ctx, x, y, w, a) {
    if (a <= 0) return;
    var g = ctx.createLinearGradient(0, y, 0, y + 110); g.addColorStop(0, 'rgba(6,7,10,' + a + ')'); g.addColorStop(1, 'rgba(6,7,10,0)');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, 110);
  }
  drawStreaks(ctx, w, h, speed, dt, arr) {
    var vis = Math.min(1, (speed - 300) / 1800); if (vis <= 0) return;
    var len = Math.min(h * 0.6, speed * 0.09);
    arr.forEach(function (st) {
      st.y -= (speed * dt) / h * (0.6 + st.w * 0.4); if (st.y < -0.6) st.y += 1.6;
      var sx = st.x * w, sy = st.y * h, gr = ctx.createLinearGradient(sx, sy, sx, sy + len), c = st.c ? '206,240,44' : '247,244,236';
      gr.addColorStop(0, 'rgba(' + c + ',0)'); gr.addColorStop(1, 'rgba(' + c + ',' + (0.55 * vis) + ')');
      ctx.strokeStyle = gr; ctx.lineWidth = st.w; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy + len); ctx.stroke();
    });
  }
  // ---- Loop fall: reaching the copy of §0 drops you through to the real one ----
  // ---- Loop fall: the page accelerates up and away, then §0 rises in from below ----
  startFall(entry) {
    if (this.fallOn) return; this.fallOn = true;
    var self = this, r = this.rng(9), t = 0, prev = performance.now(), jumped = !!entry;
    var T1 = entry ? 0 : 1.2, TH = entry ? 1.35 : 1.6, T2 = 1.3, vh = Math.min(window.innerHeight || 800, 1400), D = vh * 1.25, pg = this.pageEl, vmax = 3 * D / (T1 || 1.2);
    this.lnIn = null; this.fallStreaks = []; for (var i = 0; i < 110; i++) this.fallStreaks.push({ x: r(), y: r() * 1.6 - 0.6, w: 0.6 + r() * 1.6, c: r() < 0.25 ? 1 : 0 });
    // while it waits, the page sits just below the screen, so in-app browsers (Android WebView) paint it before it has to move
    var yHold = Math.min(D, (window.innerHeight || 800) + 8);
    if (pg) pg.style.willChange = 'transform';
    this.setState({ falling: true });
    function step(now) {
      // time moves at most 50 ms per frame: if the phone freezes while it first paints the blue page, the rise waits instead of being skipped
      var dt = Math.max(0, Math.min(0.05, (now - prev) / 1000)), y, sp, txt; prev = now; t += dt;
      if (t < T1) { var a = t / T1; y = -D * a * a * a; sp = vmax * a * a; txt = 0; }
      else if (t < T1 + TH) {
        if (!jumped) { jumped = true; self.closeVoid(); window.scrollTo(0, 0); self.lastY = 0; self.vel = 0; }
        var h = (t - T1) / TH; y = yHold; sp = vmax * (1 + 0.6 * Math.sin(h * Math.PI));
        txt = entry ? 0 : Math.min(1, h / 0.2, (1 - h) / 0.2);
        self.hSpinV = 3.5; // §0 arrives with the tesseract whirling
      } else {
        var b = Math.min(1, (t - T1 - TH) / T2), q = 1 - b; y = D * q * q * q; sp = vmax * q * q; txt = 0;
        self.hSpinV = 3.5 * (0.15 + 0.85 * q);
      }
      if (pg) pg.style.transform = 'translateY(' + y.toFixed(1) + 'px)';
      var el = self.fallEl;
      // entry: begin exactly where the loader stopped (streaks, speed, line) and ease into the fall
      self.fallIn = null;
      if (entry && self.singRect && self.ldTip) {
        if (self.state.loading && el) {
          var R = self.singRect, fw = el.offsetWidth || 1, fh = el.offsetHeight || 1;
          var yA = (R.top - 0.2 * R.height) / fh; // the ones already out of sight are spread out to fill the longer cycle, or an empty band would follow
          self.fallStreaks = self.streaks.map(function (s) { return { x: (R.left + s.x * R.width) / fw, y: s.y >= -0.2 ? (R.top + s.y * R.height) / fh : yA + (s.y + 0.2) / 0.4 * (yA + 0.6), w: s.w, c: s.c }; }); dt = 0;
        }
        var e = Math.min(1, Math.max(0, (t - 0.07) / 0.6)); e = e * e * (3 - 2 * e);
        sp = self.ldSpeed + (sp - self.ldSpeed) * e; self.fallIn = e;
      }
      if (el && el.isConnected) self.drawFall(el, t, dt, sp, txt, entry ? Math.max(0, Math.min(1, 1 - (t - TH * 0.5) / (TH * 0.5 + T2 * 0.7))) : 0, entry ? Math.max(0, Math.min(1, (t - T1 - TH) / T2)) : -1, y);
      if (t >= T1 + TH + T2) {
        if (pg) { pg.style.transform = ''; pg.style.willChange = ''; }
        self.fallOn = false; self.singRect = null; self.setState({ falling: false }); return;
      }
      self.fallRaf = requestAnimationFrame(step);
    }
    this.fallRaf = requestAnimationFrame(step);
  }
  drawFall(el, t, dt, speed, alpha, sing, lineQ, pgY) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2), w = el.offsetWidth, h = el.offsetHeight;
    if (el.width !== Math.floor(w * dpr)) { el.width = Math.floor(w * dpr); el.height = Math.floor(h * dpr); }
    var ctx = el.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    // the loader's plain background gives way to the page's (which has a faint grain) gradually too
    if (this.fallIn != null && this.fallIn < 1) { ctx.fillStyle = 'rgba(6,7,10,' + (1 - this.fallIn) + ')'; ctx.fillRect(0, 0, w, h); }
    this.drawStreaks(ctx, w, h, speed, dt, this.fallStreaks);
    // the loss keeps falling: the line from the loader stays, streaking down past the camera
    if (lineQ >= 0 && lineQ < 1 && this.singRect && this.ldTip) {
      var lb = this.singRect.top + this.ldTip[1], lx = this.singRect.left + this.ldTip[0], ly = lb + lineQ * lineQ * (h + 60 - lb), wob = Math.min(9, speed / 400), fi = this.fallIn == null ? 1 : this.fallIn;
      // the loader's line, continued to the top of the screen, then upright
      var topY = -10, bn = this.ldBend;
      // it goes on turning upright just as it did in the loader (same drift, same acceleration), so nothing halts at the handover
      if (this.state.loading || !this.bendT) { this.bendT = 1e-6; this.bendF = 0; } else if (dt) { this.bendF += (this.ldV + 700 * this.bendT) * dt; this.bendT += dt; }
      var bk = bn ? bn.b * Math.exp(-this.bendF / bn.L) : 0; if (bn) lx += bn.b - bk;
      function bx(y) { return bn ? lx - bk * (Math.exp((ly - y) / bn.L) - 1) : lx; }
      var sg = (1 - this.ldSplit) * (1 - fi) / (ly - this.singRect.top || 1);
      function sx(y) { return Math.max(0, 1 - sg * (ly - y)); }
      var fa = Math.min(1, (1 - lineQ) / 0.15);
      // once its tip enters the rising blue page, the line thins out and turns from lime to white
      if (this.lnIn == null && pgY != null && ly > pgY) this.lnIn = lineQ;
      var sh = this.lnIn == null ? 0 : Math.min(1, (lineQ - this.lnIn) / Math.max(0.05, 1 - this.lnIn)), wk = 1 - sh, cw = Math.min(1, sh * 4);
      var col = 'rgb(' + Math.round(206 + 41 * cw) + ',' + Math.round(240 + 4 * cw) + ',' + Math.round(44 + 192 * cw) + ')';
      wob *= fa * wk;
      ctx.save(); ctx.lineWidth = 2.5 * fa * wk; ctx.globalAlpha = fa;
      [['rgba(242,84,34,' + (0.8 * (1 - cw)) + ')', -wob], ['rgba(26,61,230,' + (0.9 * (1 - cw)) + ')', wob], [col, 0]].forEach(function (cs) {
        ctx.strokeStyle = cs[0]; ctx.beginPath();
        for (var n = 0; n <= 24; n++) { var yy = topY + (ly - topY) * n / 24; ctx.lineTo(bx(yy) + cs[1] * sx(yy), yy); } ctx.stroke();
      });
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(lx, ly, 4 * fa * Math.max(0.35, wk), 0, 6.283); ctx.fill(); ctx.restore();
    }
    if (this.fallIn != null && this.fallIn < 1 && this.singRect) { // line and streaks spread from the loader's frame to the whole screen, with a soft top edge
      var B = this.singRect, ca = 1 - this.fallIn, bg = 'rgba(6,7,10,' + ca + ')'; ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, B.top); ctx.fillRect(0, B.bottom, w, h - B.bottom); ctx.fillRect(0, B.top, B.left, B.height); ctx.fillRect(B.right, B.top, w - B.right, B.height);
      this.softTop(ctx, B.left, B.top, B.width, ca);
    }
    var sr = this.singRect;
    if (sing > 0 && sr) {
      // SINGULARITY ACHIEVED carries over from the loader and is left behind as the page rises
      var e = 1 - sing, lift = -e * e * h * 0.9;
      ctx.save(); ctx.translate(sr.left, sr.top + lift); ctx.globalAlpha = sing;
      var sm = this.ldSide(sr.width); this.drawSing(ctx, sr.width, sr.height, 64 + sm, sr.width - 88 - 2 * sm);
      ctx.restore(); ctx.globalAlpha = 1;
    }
    if (alpha <= 0) return;
    ctx.globalAlpha = alpha;
    // one line on wide windows, two on phones, always scaled to fit
    var sp = Math.min(8, speed / 450), LN = w < 700 ? ['↺ LOOPING BACK', 'TO THE START'] : ['↺ LOOPING BACK TO THE START'], fs = 56, tw;
    function wide() { ctx.font = '700 expanded ' + fs + 'px Archivo, sans-serif'; return Math.max.apply(null, LN.map(function (s) { return ctx.measureText(s).width; })); }
    ctx.textAlign = 'center'; tw = wide(); fs = Math.floor(Math.min(56, fs * (w - (w < 700 ? 72 : 160)) / tw)); tw = wide();
    var top = h * 0.48 - fs * 1.05 * (LN.length - 1);
    ctx.fillStyle = 'rgba(6,7,10,0.82)'; ctx.fillRect(w / 2 - tw / 2 - 20, top - fs - 18, tw + 40, h * 0.48 - top + fs + 74);
    [['rgba(242,84,34,0.85)', -sp], ['rgba(26,61,230,0.95)', sp], ['#f7f4ec', 0]].forEach(function (c) { ctx.fillStyle = c[0]; LN.forEach(function (s, n) { ctx.fillText(s, w / 2 + c[1], top + n * fs * 1.05); }); });
    ctx.font = '500 12px "IBM Plex Mono", monospace'; ctx.fillStyle = '#cef02c';
    ctx.fillText('LOOP №' + (this.loopN || 1) + ' · §∞ → §0 · v = ' + Math.round(speed).toLocaleString('en') + ' px/s', w / 2, h * 0.48 + 38);
    ctx.globalAlpha = 1;
  }
  ldSide(w) { return Math.max(0, (w - 1200) / 2); } // wide screens: the loader's plot is as wide as the page's content
  drawLoss(el, sec, dt) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2), w = el.offsetWidth, h = el.offsetHeight;
    if (el.width !== Math.floor(w * dpr)) { el.width = Math.floor(w * dpr); el.height = Math.floor(h * dpr); }
    var ctx = el.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    var T = this.LT, XD = 0.78, SW = 0.011, P0 = T * XD, u = Math.min(1, sec / T), sm = this.ldSide(w), l = 64 + sm, r = 24 + sm, tp = 96, bt = 48, W = w - l - r, H = h - tp - bt, Y = 5;
    if (!this.trnW) {
      var rr = this.rng(21), W = new Float32Array(601), J = new Float32Array(601), wv = 0;
      function gauss() { return (rr() + rr() + rr() + rr() - 2) * 1.2; }
      for (var wi = 0; wi <= 600; wi++) { wv = wv * 0.97 + gauss() * 0.07; W[wi] = wv; J[wi] = gauss() * 0.06; }
      this.trnW = W; this.trnJ = J;
    }
    var TW = this.trnW, TJ = this.trnJ;
    // wide screens stretch the slow part until it looks flat, so there the loss sinks further and steepens towards the drop
    var SG = Math.min(1, Math.max(0, (w - 500) / 700));
    function slow(x) { return 4.7 - 1.1 * x - SG * x * x / (XD * XD); }
    function val(x) { var base = slow(x), s = 1 / (1 + Math.exp(-(x - XD) / SW)); 
      // the noise dies away before the drop; on the steep part every wiggle would show as a small ledge
      var n = Math.min(1, Math.max(0, (XD - 0.03 - x) / 0.09)); n = n * n * (3 - 2 * n);
      return base - (base - 0.02) * s + (TW[Math.round(x * 600)] * 0.42 + TJ[Math.round(x * 600)] * 0.55) * n; }
    function trn(x) { return 0.05 + 4.6 * Math.exp(-x * 16); }
    function X(x) { return l + x * W; } function Yp(v) { return tp + (1 - v / Y) * H; }
    // free fall: it takes over at the steepest point of the drop, at the same speed, eases to the falling speed and accelerates
    // straight through zero, so the line never stops or jumps
    var tau = Math.max(0, sec - P0), g = 700, v0 = 280, K = 0.028, x0 = Math.min(u, XD), y0 = Yp(val(x0));
    var b0 = slow(XD), vD = ((b0 - 0.02) / (4 * SW) + 0.55 + SG / XD) / T / Y * H; // speed of the drop at that point, px/s
    // the streaks build up from the moment the drop begins
    var sq = Math.min(1, Math.max(0, (sec - P0 + 0.07) / 0.5)), speed = 300 + 1000 * sq * (2 - sq);
    function ease(q) { return 2 * K - (2 * K + q) * Math.exp(-q / K); }
    // sideways it follows from the depth, so the line keeps getting steeper: it leaves the drop at the drop's own angle and turns upright over DL px
    var DL = h * 0.6, dx = W / T / vD * DL;
    function fx(q) { return X(x0) + dx * (1 - Math.exp((y0 - fy(q)) / DL)); }
    function fy(q) { return y0 + v0 * q + 0.5 * g * q * q + (vD - v0) * ease(q); }
    var tipX = tau > 0 ? fx(tau) : X(x0), tipY = tau > 0 ? fy(tau) : y0, loss = (1 - (tipY - tp) / H) * Y, under = tau > 0 && loss < 0;
    // the camera picks the tip up gradually instead of all at once
    var cs = h * 0.06, cam = cs * Math.log(1 + Math.exp((tipY - h * 0.62) / cs)); this.ldCam = cam; this.ldTip = [tipX, tipY - cam];
    // whatever the falling scene does not carry over (header, readouts, chart) fades out before it takes over
    var hud = 1 - Math.min(1, Math.max(0, (cam / h - 0.62) / 0.26)), hd = this.refs.loader && this.refs.loader.firstElementChild; if (hd) hd.style.opacity = hud < 1 ? hud.toFixed(3) : '';
    // state for the falling scene to start from: speed, the line's bend, how far apart its colours are at the top
    this.ldSpeed = speed; this.ldV = v0 + g * tau; this.ldBend = tau > 0 ? { L: DL, b: dx * Math.exp((y0 - tipY) / DL) } : null; this.ldSplit = tau > 0 ? Math.min(1, Math.max(0, (cam - y0) / (tipY - y0))) : 0;
    ctx.save(); ctx.translate(0, -cam); ctx.globalAlpha = hud;
    ctx.font = '11px "IBM Plex Mono", monospace'; ctx.fillStyle = 'rgba(236,233,224,0.75)'; ctx.strokeStyle = 'rgba(247,244,236,0.1)'; ctx.lineWidth = 1;
    for (var gi = 0; gi <= 5; gi++) { var gy = Yp(gi); if (gi) { ctx.beginPath(); ctx.moveTo(l, gy); ctx.lineTo(l + W, gy); ctx.stroke(); } ctx.textAlign = 'right'; ctx.fillText(gi.toFixed(1), l - 10, gy + 4); }
    // the floor is there from the start, so there is time to read it before the line falls through
    ctx.strokeStyle = 'rgba(242,84,34,0.6)'; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(l, Yp(0)); ctx.lineTo(l + W, Yp(0)); ctx.stroke(); ctx.setLineDash([]);
    ctx.textAlign = 'left'; ctx.fillStyle = '#f25422'; if (w >= 700) ctx.font = '500 13px "IBM Plex Mono", monospace'; ctx.fillText('LOSS = 0  ·  THIS SHOULD BE A FLOOR', l, Yp(0) + 17);
    ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(236,233,224,0.75)'; ctx.fillText('STEPS →', l, tp + H + 36);
    function line(f, upto, col, lw) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); for (var i = 0; i <= 600 * upto; i++) { var x = i / 600; i ? ctx.lineTo(X(x), Yp(f(x))) : ctx.moveTo(X(x), Yp(f(x))); } return ctx; }
    line(trn, u, 'rgba(247,244,236,0.45)', 1.25).stroke();
    ctx.globalAlpha = 1;
    line(val, x0, '#cef02c', 2.5);
    if (tau > 0) {
      for (var k = 1; k <= 60; k++) ctx.lineTo(fx(tau * k / 60), fy(tau * k / 60)); // the path the tip has taken
    }
    ctx.stroke();
    if (tau > 0) {
      var sp = Math.min(9, speed / 400);
      ctx.lineWidth = 2.5;
      [['rgba(242,84,34,0.8)', -sp], ['rgba(26,61,230,0.9)', sp], ['#cef02c', 0]].forEach(function (cs) {
        ctx.strokeStyle = cs[0]; ctx.beginPath();
        for (var k = 0; k <= 40; k++) { var q = tau * k / 40, qy = fy(q); ctx.lineTo(fx(q) + cs[1] * (qy - y0) / (tipY - y0), qy); } // the colours open out of the line gradually
        ctx.stroke();
      });
      ctx.fillStyle = '#cef02c'; ctx.beginPath(); ctx.arc(tipX, tipY, 1.25 + 2.75 * Math.min(1, tau / 0.12), 0, 6.283); ctx.fill();
    }
    ctx.restore();
    // speed streaks: the world rushing up past a falling camera
    if (sq > 0) this.drawStreaks(ctx, w, h, speed, dt, this.streaks);
    this.softTop(ctx, 0, 0, w, 1 - hud); // the frame's top edge softens as the header fades
    var k2 = Math.min(1, Math.max(0, (sec - P0 - 0.16) / 0.35));
    if (k2 > 0) {
      ctx.globalAlpha = k2; this.drawSing(ctx, w, h, l, W);
      ctx.globalAlpha = 1;
    }
    // readout (fixed to the screen); stacked on phones
    var nr = w < 700; ctx.globalAlpha = hud;
    var v = tau > 0 ? loss : val(u), tr = trn(u), stepN = Math.round(Math.min(1, sec / T) * 100000);
    ctx.textAlign = 'left'; ctx.font = '500 13px "IBM Plex Mono", monospace'; ctx.fillStyle = '#f7f4ec';
    ctx.fillText('STEP ' + String(stepN).replace(/\B(?=(\d{3})+(?!\d))/g, ',').padStart(7, '0'), l, 28);
    ctx.fillStyle = under ? '#f25422' : '#cef02c'; ctx.fillText('VALIDATION LOSS ' + (v < 0 ? '−' : '') + Math.abs(v).toFixed(3), nr ? l : l + 200, nr ? 48 : 28);
    ctx.fillStyle = 'rgba(247,244,236,0.7)'; if (!nr) ctx.fillText(under ? 'd²L/dt² < 0 · ACCELERATING' : 'TRAIN LOSS ' + tr.toFixed(3), l + 460, 28);
    ctx.fillStyle = 'rgba(247,244,236,0.55)'; ctx.font = '11px "IBM Plex Mono", monospace';
    ctx.fillText(u < 0.74 ? 'memorizing…' : under ? 'falling through the floor' : 'something is happening', l, nr ? 68 : 52);
    ctx.globalAlpha = 1;
  }
  attach() {
    var self = this, changed = false;
    this.KEYS.forEach(function (k) {
      var c = self.cv[k];
      if (c && c !== self.attached[k]) {
        c.dataset.k = k; self.vis[k] = true; self.attached[k] = c; changed = true;
        if (self.io) self.io.observe(c); if (self.ro) self.ro.observe(c);
      }
    });
    if (changed) { this.size(); this.drawAll(); }
  }
  rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  checkReceipt() {
    var el = this.rcEl, self = this; if (this.rcDone || !el || !el.isConnected) return;
    var r = el.parentNode.getBoundingClientRect(), vh = window.innerHeight || 800;
    if (!(r.top < vh * 0.97 && r.bottom > 0)) return;
    this.rcDone = true;
    if (this.state.still) { el.style.transform = ''; return; }
    var n = 0, N = 18;
    var iv = setInterval(function () { n++; el.style.transform = n >= N ? '' : 'translateY(-' + (100 - n * 100 / N).toFixed(1) + '%)'; if (n >= N) clearInterval(iv); }, 140);
  }
  loopJump() {
    var vd = this.voidEl; if (!vd || !vd.isConnected || this.fallOn) return;
    var vh = window.innerHeight || 800, y = window.scrollY || 0, now = performance.now();
    var atEnd = y + vh >= document.documentElement.scrollHeight - 3;
    if (!this.voidOpen) {
      if (atEnd) { if (!this.endAt) this.endAt = now; } else this.endAt = 0;
      return;
    }
    if (vd.getBoundingClientRect().top <= -vh * 0.05) this.doLoop();
  }
  tryOpenVoid() {
    if (this.voidOpen || this.fallOn || !this.endAt || !this.voidEl) return;
    var now = performance.now();
    // a fresh gesture: we've rested at the end, and this isn't the tail of the scroll that got us here
    if (now - this.endAt < 450 || now - (this.prevInput || 0) < 220) return;
    this.voidOpen = true;
    this.voidEl.style.height = Math.round(Math.min(window.innerHeight || 800, 1400) * 1.7) + 'px';
  }
  closeVoid() { this.voidOpen = false; this.endAt = 0; if (this.voidEl) this.voidEl.style.height = '0px'; }
  doLoop() {
    if (this.fallOn) return;
    this.loopN = (this.loopN || 0) + 1;
    if (!this.state.still) { this.startFall(); return; }
    window.scrollTo(0, 0); this.lastY = 0; this.vel = 0; this.closeVoid();
  }
  // ---- Schlieren cursor: rising heat plume drawn as knife-edge light/dark gradients ----
  // ---- §V: contour map of the 21 cm hydrogen line, bending with Doppler shift (MEF radio-astronomy project) ----
  // real HI 21 cm drift-scan spectra (50 time steps x 160 frequency bins), baseline mostly removed; plays forward then back
  wfData() {
    if (!this.wfD) { var s = atob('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'), d = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) d[i] = s.charCodeAt(i); this.wfD = d; }
    return this.wfD;
  }
  // the scan as a contour map: 50 spectra (down) x 160 frequency bins (across), lightly smoothed, no noise added
  wfContours() {
    if (this.wfC) return this.wfC;
    function mt(v) { return v < 0 ? -v : v > 49 ? 98 - v : v; } // time is mirrored at both ends, so the forward and backward passes join smoothly
    var D = this.wfData(), F = 160, T = 50, A = new Float32Array(F * T), B = new Float32Array(F * T), i, f, t, n;
    for (i = 0; i < F * T; i++) A[i] = D[i];
    for (n = 0; n < 2; n++) { // 1-2-1 smoothing in frequency, then in time
      for (t = 0; t < T; t++) for (f = 0; f < F; f++) B[t * F + f] = (A[t * F + Math.max(0, f - 1)] + 2 * A[t * F + f] + A[t * F + Math.min(F - 1, f + 1)]) / 4;
      for (t = 0; t < T; t++) for (f = 0; f < F; f++) A[t * F + f] = (B[mt(t - 1) * F + f] + 2 * B[t * F + f] + B[mt(t + 1) * F + f]) / 4;
    }
    // cubic (B-spline) interpolation to a finer grid, so the contours are curves
    var UX = 2, UY = 6, W = (F - 1) * UX + 1, H = (T - 1) * UY + 1, M = new Float32Array(W * H), G = new Float32Array(W * T);
    function w4(u) { return [(1 - u) * (1 - u) * (1 - u) / 6, (3 * u * u * u - 6 * u * u + 4) / 6, (-3 * u * u * u + 3 * u * u + 3 * u + 1) / 6, u * u * u / 6]; }
    function cl(v, hi) { return v < 0 ? 0 : v > hi ? hi : v; }
    for (var x = 0; x < W; x++) { var k = Math.floor(x / UX), w = w4(x / UX - k); for (t = 0; t < T; t++) { var s = 0; for (i = 0; i < 4; i++) s += w[i] * A[t * F + cl(k + i - 1, F - 1)]; G[t * W + x] = s; } }
    for (var y = 0; y < H; y++) { var k2 = Math.floor(y / UY), v = w4(y / UY - k2); for (x = 0; x < W; x++) { var s2 = 0; for (i = 0; i < 4; i++) s2 += v[i] * G[mt(k2 + i - 1) * W + x]; M[y * W + x] = s2; } }
    // marching squares: line pieces per level, in 0..1 coordinates
    this.wfC = [18, 36, 58, 82, 108, 136, 166].map(function (L) {
      var S = [];
      for (var y = 0; y < H - 1; y++) for (var x = 0; x < W - 1; x++) {
        var a = M[y * W + x] - L, b = M[y * W + x + 1] - L, c = M[(y + 1) * W + x + 1] - L, d = M[(y + 1) * W + x] - L, p = [];
        if (a > 0 !== b > 0) p.push(x + a / (a - b), y);
        if (b > 0 !== c > 0) p.push(x + 1, y + b / (b - c));
        if (d > 0 !== c > 0) p.push(x + d / (d - c), y + 1);
        if (a > 0 !== d > 0) p.push(x, y + a / (a - d));
        for (var q = 0; q + 3 < p.length; q += 4) S.push(p[q] / (W - 1), p[q + 1] / (H - 1), p[q + 2] / (W - 1), p[q + 3] / (H - 1));
      }
      return S;
    });
    return this.wfC;
  }
  // drawn once per size; the drift only moves the finished picture, always downwards: the scan forward, then mirrored
  // (a few identical canvases take turns, every other one upside down). Paused, the whole scan fits the window
  tickWaterfall() {
    var c = this.wfEl; if (!c || !c.isConnected) return;
    var box = c.parentNode, w = box.offsetWidth, vh = box.offsetHeight, still = this.state.still; if (!w || !vh) return;
    // phones zoom in on the signal and crop the empty sides, so the map is not squeezed; more tiles then fill the height
    var mw = w < 700 ? w * 1.55 : w, h = Math.round(still ? vh : mw * (w < 700 ? 1.4 : 1.06)), N = still ? 1 : Math.ceil(vh / h) + 1, ox = w / 2 - 0.46 * mw, key = w + 'x' + h + 'x' + N;
    if (this.wfKey !== key) {
      this.wfKey = key;
      var dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(5e6 / (w * h)));
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.height = h + 'px';
      var ctx = c.getContext('2d'); ctx.scale(dpr, dpr); ctx.lineCap = 'round';
      var col = ['rgba(108,73,255,0.42)', 'rgba(108,73,255,0.5)', 'rgba(108,73,255,0.58)', 'rgba(108,73,255,0.66)', 'rgba(128,98,255,0.7)', w < 700 ? 'rgba(206,240,44,0.2)' : 'rgba(206,240,44,0.24)', w < 700 ? 'rgba(206,240,44,0.26)' : 'rgba(206,240,44,0.34)'];
      this.wfContours().forEach(function (S, n) {
        if (w < 700 && n % 2) return; // phones: every second level, so text stays easy to read
        ctx.strokeStyle = col[n]; ctx.lineWidth = 1.1; ctx.beginPath();
        for (var i = 0; i < S.length; i += 4) { ctx.moveTo(ox + S[i] * mw, S[i + 1] * h); ctx.lineTo(ox + S[i + 2] * mw, S[i + 3] * h); }
        ctx.stroke();
      });
      // a faint dotted line where the scan turns around: each tile draws half of every dot, its mirrored neighbour the other half
      if (!still) {
        ctx.fillStyle = 'rgba(247,244,236,0.22)'; ctx.beginPath();
        for (var dx = (w / 2) % 14; dx < w; dx += 14) [0, h].forEach(function (y) { ctx.moveTo(dx + 1.2, y); ctx.arc(dx, y, 1.2, 0, 6.2832); });
        ctx.fill();
      }
      (this.wfP || []).slice(1).forEach(function (x) { x.remove(); });
      this.wfP = [c];
      for (var q = 1; q < N; q++) { var x = c.cloneNode(false); x.removeAttribute('data-ref'); x.getContext('2d').drawImage(c, 0, 0); box.appendChild(x); this.wfP.push(x); }
    }
    if (still) { c.style.transform = ''; this.wfLast = 0; return; }
    var r = box.getBoundingClientRect();
    if (r.bottom < 0 || r.top > (window.innerHeight || 800)) { this.wfLast = 0; return; }
    var now = performance.now(), dt = this.wfLast ? Math.min(0.1, (now - this.wfLast) / 1000) : 0; this.wfLast = now;
    this.wfAcc = (this.wfAcc || 0) + dt * 40; // px per second
    var k = Math.floor(-this.wfAcc / h);
    for (var n = k; n < k + N; n++) this.wfP[((n % N) + N) % N].style.transform = 'translateY(' + (n * h + this.wfAcc).toFixed(2) + 'px)' + (n % 2 ? ' scaleY(-1)' : '');
  }
  tickSchlieren() {
    var c = this.schEl; if (!c || !c.isConnected) return;
    var w = window.innerWidth, h = Math.min(window.innerHeight || 800, 1400);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    var P = this.puffs, t = this.t;
    // touch screens have no hover: heat rises from the receipt printer by itself while the card is on screen
    if (this.coarse == null) { try { this.coarse = window.matchMedia('(hover: none)').matches; } catch (e) { this.coarse = false; } }
    if (this.coarse && !this.state.still && this.rcEl && this.rcEl.isConnected) {
      var nowS = performance.now();
      if (!this.rcT || nowS - this.rcT > 250) { this.rcR = this.rcEl.getBoundingClientRect(); this.rcT = nowS; }
      var rr = this.rcR;
      if (rr && rr.bottom > 0 && rr.top < h && (this.schN = (this.schN || 0) + 1) % 5 === 0 && P.length < 70) {
        P.push({ x: rr.left + rr.width * (0.2 + Math.random() * 0.6), y: rr.top - 6 + Math.random() * 10, a: Math.random() * 0.15, s: Math.random() * 6.28, dir: -1.57 });
      }
    }
    if (!P.length) { if (!this.schClear) { c.getContext('2d').clearRect(0, 0, w, h); this.schClear = true; } return; }
    this.schClear = false;
    var ctx = c.getContext('2d'); ctx.clearRect(0, 0, w, h);
    for (var i = P.length - 1; i >= 0; i--) {
      var p = P[i]; p.a += 0.018;
      if (p.a >= 1) { P.splice(i, 1); continue; }
      p.y -= 0.55 + p.a * 0.9; p.x += Math.sin(t * 3 + p.s + p.a * 6) * 0.7;
      var r = 10 + p.a * 46, al = (1 - p.a) * 0.38, off = r * 0.32;
      var gl = ctx.createRadialGradient(p.x - off, p.y, 0, p.x - off, p.y, r);
      gl.addColorStop(0, 'rgba(255,255,255,' + al + ')'); gl.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(p.x - off, p.y, r, 0, 6.283); ctx.fill();
      var gd = ctx.createRadialGradient(p.x + off, p.y, 0, p.x + off, p.y, r);
      gd.addColorStop(0, 'rgba(0,0,0,' + al + ')'); gd.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gd; ctx.beginPath(); ctx.arc(p.x + off, p.y, r, 0, 6.283); ctx.fill();
    }
  }
  // ---- Chladni plate ----
  sandForce(x, y, n, m) {
    var P = Math.PI, a = Math.cos(n * P * x), b = Math.cos(m * P * y), c = Math.cos(m * P * x), d = Math.cos(n * P * y);
    var f = a * b - c * d;
    var fx = -n * P * Math.sin(n * P * x) * b + m * P * Math.sin(m * P * x) * d;
    var fy = -m * P * a * Math.sin(m * P * y) + n * P * c * Math.sin(n * P * y);
    return [f, fx, fy];
  }
  settle(steps) { for (var i = 0; i < steps; i++) this.moveSand(0.003); }
  moveSand(jit) {
    var md = this.MODES[this.mode], n = md[0], m = md[1], r = this.r3, S = this.sand;
    for (var i = 0; i < S.length; i++) {
      var q = S[i], g = this.sandForce(q[0], q[1], n, m);
      q[0] -= 0.00045 * g[0] * g[1] + (r() - 0.5) * jit;
      q[1] -= 0.00045 * g[0] * g[2] + (r() - 0.5) * jit;
      if (q[0] < 0) q[0] = -q[0]; if (q[0] > 1) q[0] = 2 - q[0];
      if (q[1] < 0) q[1] = -q[1]; if (q[1] > 1) q[1] = 2 - q[1];
    }
  }
  preSettle(n) {
    if (!this.sandLeft) return;
    n = Math.min(n, this.sandLeft); this.settle(n); this.sandLeft -= n;
    if (!this.sandLeft && !this.state.still && this.dims.chladni) this.d_chladni(); // so the plate is right even if motion is paused before it is seen
  }
  stepSand() {
    if (this.sandLeft && !this.state.loading && !this.fallOn) this.preSettle(3);
    var sp = Math.abs(this.vel);
    if (sp > 1.2) { if (this.calm > 25) this.mode = (this.mode + 1) % this.MODES.length; this.calm = 0; }
    else this.calm++;
    this.energy += ((sp > 1.2 ? Math.min(1, sp * 0.06) : 0) - this.energy) * 0.12;
    if (this.vis.chladni) this.moveSand(0.002 + this.energy * 0.05);
  }
  d_chladni() {
    var d = this.dims.chladni; if (!d) return;
    if (this.state.still) { this.preSettle(this.sandLeft); this.settle(120); }
    var ctx = d.ctx, w = d.w, h = d.h, S = this.sand, md = this.MODES[this.mode];
    ctx.fillStyle = '#06070a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(247,244,236,0.85)';
    for (var i = 0; i < S.length; i++) ctx.fillRect(S[i][0] * (w - 8) + 3, S[i][1] * (h - 8) + 3, 1.6, 1.6);
    var lab = 'MODE (' + md[0] + ', ' + md[1] + ')' + (this.energy > 0.08 ? ' · AGITATED' : ' · SETTLED');
    ctx.font = '10px "IBM Plex Mono", monospace'; ctx.fillStyle = '#06070a'; var ly = h - 10;
    if (window.innerWidth <= 700) { // phones: the list's top edge cuts through the text, with a bit more than half of it showing
      var nw = performance.now();
      if (!this.chT || nw - this.chT > 1000) { var tl = document.querySelector('.tlist'); this.chT = nw; this.chY = tl ? tl.getBoundingClientRect().top - d.c.getBoundingClientRect().top : h; }
      if (this.chY > 30 && this.chY < h) ly = this.chY + 2.5;
    }
    ctx.fillRect(4, ly - 12, ctx.measureText(lab).width + 12, 18);
    ctx.fillStyle = '#cef02c'; ctx.fillText(lab, 10, ly);
  }
  // ---- Plain view: built from the page's own text (same words, same order), skipping visuals and widgets ----
  buildPlain() {
    var root = this.pageEl; if (!root) return;
    var self = this, B = [];
    var INL = { A: 1, SPAN: 1, B: 1, I: 1, EM: 1, STRONG: 1, SUP: 1, SUB: 1, BR: 1, CODE: 1, SMALL: 1, ABBR: 1 };
    function cs(el) { return getComputedStyle(el); }
    function skip(el) {
      var t = el.tagName.toUpperCase();
      if (t === 'SVG' || t === 'CANVAS' || t === 'BUTTON' || t === 'NAV' || t === 'SCRIPT' || t === 'STYLE' || t === 'IMG') return true;
      if (el.getAttribute('aria-hidden') === 'true' || el.getAttribute('role') === 'img') return true;
      if (el.classList.contains('mq') || el.classList.contains('noplain')) return true;
      return cs(el).display === 'none';
    }
    function rowish(el) { if (el.classList.contains('plainrow')) return true; var c = cs(el); return /flex/.test(c.display) && !/column/.test(c.flexDirection); }
    function leaf(el) {
      var row = rowish(el);
      for (var i = 0; i < el.children.length; i++) {
        var c = el.children[i]; if (skip(c)) continue;
        if (!INL[c.tagName.toUpperCase()]) return false;
        if (!row && !/inline/.test(cs(c).display)) return false;
        if (!leaf(c)) return false;
      }
      return true;
    }
    function inl(el, f, out) {
      var row = rowish(el);
      el.childNodes.forEach(function (n) {
        if (n.nodeType === 3) { var t = n.nodeValue.replace(/\s+/g, ' '); if (t) out.push({ t: t, f: f }); return; }
        if (n.nodeType !== 1 || skip(n)) return;
        var g = Object.assign({}, f), tg = n.tagName.toUpperCase();
        if (tg === 'BR') { out.push({ t: ' ', f: f }); return; }
        if (tg === 'A' && n.getAttribute('href')) g.href = n.getAttribute('href').charAt(0) === '#' ? n.getAttribute('href') : n.href;
        if (tg === 'I' || tg === 'EM' || (tg !== 'A' && cs(n).fontStyle === 'italic')) g.i = true;
        if (tg === 'B' || tg === 'STRONG') g.b = true;
        var sep = row || !/inline/.test(cs(n).display);
        if (sep) out.push({ sep: 1 });
        inl(n, g, out);
        if (sep) out.push({ sep: 1 });
      });
      return out;
    }
    function segs(el, joiner) {
      var raw = inl(el, {}, []), out = [], pend = false;
      raw.forEach(function (x) {
        if (x.sep) { pend = true; return; }
        if (pend && !x.t.trim()) return;
        if (pend && out.length) {
          var prev = out[out.length - 1].t;
          if (!/[·—:(\s]\s*$/.test(prev) && !/^\s*[·—,.)]/.test(x.t)) out.push({ t: joiner || ' · ', f: {} });
          else if (!/\s$/.test(prev) && !/^\s/.test(x.t)) out.push({ t: ' ', f: {} });
        }
        pend = false; out.push(x);
      });
      if (out.length) { out[0].t = out[0].t.replace(/^\s+/, ''); out[out.length - 1].t = out[out.length - 1].t.replace(/\s+$/, ''); }
      var m = [];
      out.forEach(function (x) {
        if (!x.t) return;
        var l = m[m.length - 1];
        if (l && l.f.href === x.f.href && !!l.f.i === !!x.f.i && !!l.f.b === !!x.f.b) l.t += x.t; else m.push({ t: x.t, f: x.f });
      });
      return m.map(function (x) { return self.seg(x.t.replace(/ {2,}/g, ' '), x.f); });
    }
    function text(sg) { return sg.map(function (x) { return x.t; }).join(''); }
    function add(kind, el, extra, joiner) {
      var sg = segs(el, joiner); if (!text(sg).trim()) return;
      if (kind === 'P' && el.classList.contains('m') || kind === 'P' && el.classList.contains('k')) kind = 'Meta';
      var o = { segs: sg, key: '', el: el }; if (extra) Object.assign(o, extra);
      if (el.classList.contains('trow')) o.proj = true;
      if (el.closest && el.closest('.plaingap')) o.gapAfter = true;
      ['Sec', 'Sub', 'H', 'P', 'Meta', 'Li', 'Kv'].forEach(function (k) { o['is' + k] = k === kind; });
      B.push(o);
    }
    var itemN = 0;
    function walk(el) {
      if (skip(el)) return;
      var t = el.tagName.toUpperCase();
      if (el.classList.contains('band')) {
        var num = el.querySelector('.bnum'), h = el.querySelector('h2');
        B.push({ segs: [self.seg((num ? num.textContent.trim() + ' — ' : '') + (h ? h.textContent.trim() : ''), {})], key: '', isSec: true });
        el.querySelectorAll('p').forEach(function (p) { if (!skip(p) && !/^§/.test(p.textContent.trim())) add('Sub', p); });
        return;
      }
      if (el.classList.contains('plainjoin')) {
        var acc = [];
        for (var q = 0; q < el.children.length; q++) { var ch = el.children[q]; if (skip(ch)) continue; if (ch.tagName === 'P') add('P', ch); else { if (acc.length) acc.push(self.seg(' ', {})); acc = acc.concat(segs(ch)); } }
        if (acc.length) B.push({ segs: acc, key: '', isP: true });
        return;
      }
      if (el.classList.contains('plainh')) return add('H', el, { subH: true });
      if (t === 'H1' || t === 'H2' || t === 'H3' || t === 'H4') return add('H', el);
      // entries under a plainh subheading (Education, Honours): keep each entry's lines together
      if (t === 'DIV' && el.parentNode && el.parentNode.querySelector(':scope > .plainh')) {
        var s0 = B.length; for (var e = 0; e < el.children.length; e++) walk(el.children[e]);
        itemN++; for (var bi = s0; bi < B.length; bi++) { B[bi].item = itemN; B[bi].itemFirst = bi === s0; }
        return;
      }
      if (t === 'P') return add('P', el);
      if (t === 'LI') { add('Li', el, null, ' '); var lb = B[B.length - 1]; if (lb && lb.isLi && lb.segs[0]) lb.segs[0].t = lb.segs[0].t.replace(/^✓\s*/, ''); return; }
      if (t === 'DL') {
        var dts = el.querySelectorAll('dt'), dds = el.querySelectorAll('dd');
        for (var i = 0; i < dds.length; i++) {
          if (skip(dds[i])) continue;
          if (el.classList.contains('stats')) { var sg = segs(dds[i]); sg.push(self.seg(' ' + (dts[i] ? dts[i].textContent.trim() : ''), {})); B.push({ segs: sg, key: '', isP: true }); }
          else add('Kv', dds[i], { key: dts[i] ? dts[i].textContent.trim() : '' });
        }
        return;
      }
      if (leaf(el)) return add('P', el);
      // data-plain-defer: this child's blocks come after its siblings' (its leading tag line stays in place)
      var later = [];
      for (var j = 0; j < el.children.length; j++) {
        var cj = el.children[j];
        if (!cj.hasAttribute('data-plain-defer')) { walk(cj); continue; }
        var st = B.length; walk(cj); var got = B.splice(st);
        if (got.length && got[0].isMeta) B.push(got.shift());
        later = later.concat(got);
      }
      later.forEach(function (b) { B.push(b); });
    }
    walk(root);
    function lca(a, b) { while (a && !a.contains(b)) a = a.parentNode; return a; }
    B.forEach(function (b, i) {
      if (!b.isH || b.subH || !b.el) return;
      var j = i - 1, top = null;
      while (j >= 0 && B[j].isMeta && !B[j].item && B[j].el) {
        var a = lca(B[j].el, b.el);
        if (top && a !== top) break;
        top = a; B[j].tag = true; j--;
      }
      if (j < i - 1) { B[j + 1].tagFirst = true; b.tagged = true; }
    });
    this.plainBlocks = B;
  }
  seg(t, f) {
    var safe = f.href && /^(https?:|mailto:|#)/i.test(f.href);
    return { t: t, isLink: !!safe, isText: !safe, href: safe ? f.href : '', fw: f.b ? '700' : 'inherit', fs: f.i ? 'italic' : 'normal',
      ff: f.code ? "'IBM Plex Mono', monospace" : 'inherit', fz: f.code ? '0.86em' : 'inherit', bg: f.code ? '#e4e0d4' : 'transparent' };
  }
  setSk(v) { this.skT = v; this.skUser = true; if (!this.raf) { this.sk = v; if (this.dims.skolem) this.d_skolem(); } }
  scrollSk() {
    var d = this.dims.skolem; if (!d || !d.c.isConnected) return;
    var r = d.c.getBoundingClientRect(), vh = window.innerHeight || 800;
    if (r.bottom < 0 || r.top > vh) return;
    var p = (vh * 0.56 - r.top) / vh; // screens scrolled since the chart's top passed 56% of the window, when all of it is in view
    function seg(x, a, b) { return Math.min(1, Math.max(0, (x - a) / (b - a))); }
    this.skT = seg(p, 0, 0.12) + seg(p, 0.43, 0.54); // the 21 drugs stay for a third of a screen
    if (!this.raf) { this.sk = this.skT; this.d_skolem(); }
  }
  // k = how many of the 26 swaps are corrected (0 to 25); a button press takes over from the scroll
  mirrorTo(k, user) {
    if (user) { this.mirUser = true; var O = this.swO; this.pts.forEach(function (p) { if (!p.sw0) p.sw = false; }); if (this.mk === k) O.forEach(function (p, i) { p.sw = i >= k; }); }
    this.mkT = k;
    if (!this.raf) { this.mk = k; this.applyMirror(); }
    else if (user && this.mk === k) this.applyMirror();
  }
  stepMirror() {
    // the first 9 come in slowly, the other 16 quickly
    var now = performance.now(), T = this.mkT;
    if (this.mk !== T && now - (this.mkL || 0) >= (T > this.mk ? (this.mk < 9 ? 95 : 35) : 45)) { this.mkL = now; this.mk += T > this.mk ? 1 : -1; this.applyMirror(); }
    var to = 546 + 808 * Math.min(9, this.mk) / 9;
    if (this.rtv !== to) { this.rtv += (to - this.rtv) * 0.1; if (Math.abs(to - this.rtv) < 1) this.rtv = to; this.showRtv(); }
  }
  applyMirror() {
    var k = this.mk, R = this.refs;
    this.swO.forEach(function (p, i) { var s = i >= k; if (p.sw && !s) p.flash = 1; p.sw = s; });
    if (R.mirStage) R.mirStage.textContent = k < 9 ? '13 Oct · preliminary count' : k < 25 ? '16 Oct · first 9 corrected' : 'Final · 25 corrected';
    if (R.mirStrip) Array.prototype.forEach.call(R.mirStrip.children, function (c, i) { if (c._bg == null) c._bg = c.style.background; c.style.background = i < k ? c._bg : 'transparent'; });
    if (!this.raf) { this.rtv = 546 + 808 * Math.min(9, k) / 9; this.showRtv(); }
    this.afterMirror();
  }
  showRtv() {
    var R = this.refs, v = Math.round(this.rtv);
    if (R.rtvNum) R.rtvNum.textContent = v.toLocaleString('en');
    if (R.rtvFill) R.rtvFill.style.width = (v / 17.5).toFixed(2) + '%';
  }
  // the corrections follow the scroll while the chart crosses the middle of the window
  scrollMirror() {
    var d = this.dims.mirror; if (this.mirUser || !this.raf || !d || !d.c.isConnected) return;
    var r = d.c.getBoundingClientRect(), vh = window.innerHeight || 800; if (r.bottom < -vh || r.top > vh * 2) return;
    var p = (vh * 0.6 - (r.top + r.bottom) / 2) / (vh * 0.26);
    function seg(a, b) { return Math.min(1, Math.max(0, (p - a) / (b - a))); }
    this.mkT = Math.round(9 * seg(0, 0.65) + 16 * seg(0.78, 1));
  }
  afterMirror() {
    var n = this.pts.filter(function (p) { return p.sw; }).length;
    this.setState({ flags: n });
    if (!this.raf) { this.pts.forEach(function (p) { p.y = p.sw ? 1 - p.yt : p.yt; p.flash = 0; }); if (this.dims.mirror) this.d_mirror(); }
  }
  mFrame(d) { var l = 52, b = 44, t = 18, r = 18; return { l: l, t: t, W: d.w - l - r, H: d.h - t - b }; }
  onMirrorClick(e) {
    var d = this.dims.mirror; if (!d) return;
    var rc = d.c.getBoundingClientRect(), mx = e.clientX - rc.left, my = e.clientY - rc.top, F = this.mFrame(d), best = null, bd = 18 * 18;
    this.pts.forEach(function (p) {
      var dx = F.l + p.x * F.W - mx, dy = F.t + (1 - p.y) * F.H - my, dd = dx * dx + dy * dy;
      if (dd < bd) { bd = dd; best = p; }
    });
    if (best) { this.mirUser = true; best.sw = !best.sw; best.flash = 1; this.afterMirror(); }
  }
  // ---- state → DOM (what the framework's re-render used to do) ----
  setState(patch) { Object.assign(this.state, patch); this.render(); this.didUpdate(); }
  forceUpdate() { this.render(); this.didUpdate(); }
  didUpdate() { this.attach(); this.sync(); if (this.onTheme) this.onTheme(); }
  ref(name) { return document.querySelector('[data-ref="' + name + '"]'); }
  render() {
    var st = this.state, R = this.refs, nl = this.NLI[st.nli];
    function show(el, on) { if (el) el.classList.toggle('off', !on); }
    function attr(el, k, v) { if (el && el.getAttribute(k) !== v) el.setAttribute(k, v); }
    function txt(el, v) { if (el && el.textContent !== v) el.textContent = v; }
    // loader and fall overlay
    show(R.loader, !!st.loading);
    if (R.loader) R.loader.style.transform = st.loaderUp ? 'translateY(-100%)' : 'translateY(0)';
    show(R.fallWrap, !!st.falling);
    // phone menu
    show(R.menu, !!st.menuOpen);
    if (R.menu && R.menu.parentNode) R.menu.parentNode.classList.toggle('mopen', !!st.menuOpen);
    attr(R.menuBtn, 'aria-expanded', st.menuOpen ? 'true' : 'false');
    txt(R.menuBtn, st.menuOpen ? '✕ §' : '§ Menu');
    // Still
    attr(R.stillBtn, 'aria-label', st.still ? 'Play motion' : 'Pause motion');
    attr(R.stillBtn, 'title', st.still ? 'Play motion' : 'Pause motion');
    if (R.stillBtn) R.stillBtn.classList.toggle('paused', !!st.still);
    txt(R.stillTxt, st.still ? 'Play' : 'Pause');
    this.playEls.forEach(function (el) { el.style.animationPlayState = st.still ? 'paused' : 'running'; });
    if (R.twf) { R.twf.style.animationName = st.still ? 'none' : 'twf'; var tw = R.twf.previousElementSibling; if (tw) { tw.style.animationName = st.still ? 'none' : 'tw'; tw.classList.toggle('stop', !!st.still); } } // both restart together
    // Plain / Fun
    if (R.inside) R.inside.style.display = st.outside ? 'none' : 'contents';
    // the cursor ring belongs to the fun view only
    if (this.ret) this.ret.style.display = st.outside ? 'none' : '';
    show(R.plainView, !!st.outside);
    if (st.outside && this.plainShown !== this.plainBlocks) this.renderPlain();
    // NLI tabs
    this.nliTabs.forEach(function (b, i) {
      var on = i === st.nli, x = this.NLI[i];
      attr(b, 'aria-selected', on ? 'true' : 'false');
      b.style.background = on ? x.col : 'transparent'; b.style.color = on ? x.fg : '#0d0e11';
    }, this);
    if (R.nliPanel) R.nliPanel.style.borderTopColor = nl.col;
    txt(R.nliH, nl.h); txt(R.nliHEn, nl.hEn); txt(R.nliEEn, '(' + nl.eEn + ')');
    if (R.nliE && R.nliE.firstChild && R.nliE.firstChild.nodeType === 3) { var t0 = nl.e + ' '; if (R.nliE.firstChild.nodeValue !== t0) R.nliE.firstChild.nodeValue = t0; }
    // mirror plot
    txt(R.flagLabel, st.flags ? 'On the mirror line: ' + st.flags : 'All on the diagonal');
  }
  renderPlain() {
    var list = this.refs.plainList; if (!list) return;
    this.plainShown = this.plainBlocks;
    function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    function segs(sg) {
      return (sg || []).map(function (g) {
        var f = 'font-weight: ' + g.fw + '; font-style: ' + g.fs;
        return g.isLink
          ? '<a href="' + esc(g.href) + '" style="color: #1a3de6; text-decoration: underline; text-underline-offset: 3px; text-decoration-thickness: 1px; ' + f + '">' + esc(g.t) + '</a>'
          : '<span style="' + f + '">' + esc(g.t) + '</span>';
      }).join('');
    }
    var PB = this.plainBlocks || [];
    // a tag is a run of meta lines directly before a title: more space above it, little between it and the title
    var html = PB.map(function (b, i) {
      var prev = PB[i - 1];
      if (b.isMeta && b.tag) {
        var top = b.tagFirst && prev && !prev.isSub && !prev.isSec ? '34px' : '0';
        return '<p class="m" style="margin: ' + top + ' 0 -8px; max-width: 80ch; font-size: 13px; color: #44464c">' + segs(b.segs) + '</p>';
      }
      if (b.isH && b.tagged) return '<h3 style="margin: 0; font-size: 22px; font-weight: 600; line-height: 1.25; letter-spacing: -0.01em">' + segs(b.segs) + '</h3>';
      if (b.isSec) return '<h2 style="margin: 40px 0 0; font-family: Newsreader, Georgia, serif; font-style: italic; font-weight: 400; font-size: 40px; line-height: 1.05; letter-spacing: -0.02em; border-bottom: 1.5px solid #0d0e11; padding-bottom: 10px">' + segs(b.segs) + '</h2>';
      if (b.isSub) return '<p class="m" style="margin: 0 0 8px; font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: #44464c">' + segs(b.segs) + '</p>';
      if (b.isH) return '<h3 style="margin: 22px 0 0; font-size: 22px; font-weight: 600; line-height: 1.25; letter-spacing: -0.01em">' + segs(b.segs) + '</h3>';
      if (b.isP && b.gapAfter) return '<p style="margin: 0 0 30px; max-width: 72ch">' + segs(b.segs) + '</p>';
      if (b.isP && b.proj) return '<p style="margin: 22px 0 0; max-width: 72ch">' + segs(b.segs) + '</p>';
      if (b.isP) return '<p style="margin: 0; max-width: 72ch">' + segs(b.segs) + '</p>';
      if (b.isMeta) return '<p class="m" style="margin: 0; max-width: 80ch; font-size: 13px; color: #44464c">' + segs(b.segs) + '</p>';
      if (b.isLi) return '<p style="margin: 0; max-width: 72ch; padding-left: 18px; border-left: 2px solid #cef02c">' + segs(b.segs) + '</p>';
      if (b.isKv) return '<p style="margin: 0; max-width: 72ch"><span class="m" style="font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #1a3de6">' + esc(b.key) + '</span> · ' + segs(b.segs) + '</p>';
      return '';
    });
    // group entry lines (name, details, description) into one tight block; the name is set a little heavier
    var out = '', open = 0;
    PB.forEach(function (b, i) {
      var h = html[i];
      if (open && (!b.item || b.item !== open)) { out += '</div>'; open = 0; }
      if (b.item && b.item !== open) { out += '<div style="display: flex; flex-direction: column; gap: 4px">'; open = b.item; }
      if (b.item && b.itemFirst) h = h.replace('<p style="', '<p style="font-weight: 600; ');
      out += h;
    });
    if (open) out += '</div>';
    list.innerHTML = out;
  }
  // ---- wiring: find the hooks in the static HTML, then start (what mounting used to do) ----
  // the NLI answer card is always as tall as its tallest example, so rotating never moves the page
  fitNli() {
    var p = this.refs.nliPanel, self = this; if (!p || !p.offsetWidth) return;
    var g = p.cloneNode(true), q = function (n) { return g.querySelector('[data-ref="' + n + '"]'); }, max = 0;
    g.style.cssText += ';position:absolute;visibility:hidden;min-height:0;left:0;top:0;box-sizing:border-box;width:' + p.offsetWidth + 'px';
    g.setAttribute('aria-hidden', 'true'); g.removeAttribute('role');
    p.parentNode.appendChild(g);
    this.NLI.forEach(function (x) {
      q('nliH').textContent = x.h; q('nliHEn').textContent = x.hEn;
      q('nliE').firstChild.nodeValue = x.e + ' '; q('nliEEn').textContent = '(' + x.eEn + ')';
      max = Math.max(max, g.offsetHeight);
    });
    p.parentNode.removeChild(g);
    p.style.boxSizing = 'border-box'; p.style.minHeight = max + 'px';
  }
  // ---- §III: small live drawings beside the tools (104 x 60 units, ink lines, cream paper, violet accent) ----
  // stripes of the strip of 26 and its key: whole screen pixels (2 black : 1 gap) and a height that fits them exactly,
  // or they come out uneven on screens with fractional scaling
  fitZebra() {
    var R = this.refs, d = window.devicePixelRatio || 1;
    function fit(els, unit, h) {
      if (!els.length) return;
      var u = Math.max(1, Math.round(unit * d)) / d, n = Math.max(1, Math.round((h / u - 2) / 3)), H = (3 * n + 2) * u + 'px'; // black at both ends, the border included
      els.forEach(function (e) { e.style.setProperty('--u', u + 'px'); e.style.height = H; });
    }
    if (R.mirStrip && R.mirStrip.offsetWidth) { var c = Array.prototype.slice.call(R.mirStrip.children); c.forEach(function (e) { e.style.width = '100%'; }); fit(c, 1.5, c[0].getBoundingClientRect().width * 2); }
    if (R.zebraKey) fit([R.zebraKey], 1, 10);
  }
  initMinis() {
    var self = this; this.minis = [];
    document.querySelectorAll('canvas.mini').forEach(function (c, i) {
      var m = { c: c, k: c.getAttribute('data-mini'), on: false, t0: i * 0.7 }; self.minis.push(m);
      if (window.IntersectionObserver) new IntersectionObserver(function (e) { m.on = e[e.length - 1].isIntersecting; }, { rootMargin: '60px' }).observe(c); else m.on = true;
    });
    this.drawMinis();
  }
  drawMinis() {
    var self = this, now = performance.now() / 1000, still = this.state.still, AT = { testi: 2.9, clip: 4.9, plane: 1.7, wayback: 2.6, frog: 0.62, wrap: 3, roc: 3.6, gem: 1.25, moon: 1.35, logic: 4.6 };
    (this.minis || []).forEach(function (m) {
      if (!still && !m.on) return;
      var hon = m.k in { roc: 1, gem: 1, moon: 1, logic: 1 }, c = m.c, w = c.offsetWidth, dpr = Math.min(window.devicePixelRatio || 1, 3), W = Math.round(w * dpr), H = hon ? W : Math.round(w * dpr * 60 / 104); if (!w) return;
      if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
      var x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
      if (hon) x.setTransform(W / 62, 0, 0, W / 62, -42 * W / 62, W / 62); else x.setTransform(W / 104, 0, 0, W / 104, 0, 0); // Honours: a square crop, shown very small
      x.lineCap = x.lineJoin = 'round'; x.lineWidth = 1.5; x.strokeStyle = hon ? '#ece9e0' : '#0d0e11'; x.globalAlpha = 1;
      self['m_' + m.k](x, still ? AT[m.k] : now + m.t0);
    });
  }
  // an archive of old tests: one is taken off the shelf, turned to face us, read line by line, and put back
  m_testi(x, t) {
    var P = 6.4, n = Math.floor(t / P), u = t / P - n, Q = [3, 1, 5, 2, 6, 0, 4], pick = Q[((n % 7) + 7) % 7], S0 = 48, SW = 7.7, B = 56, HH = [44, 40, 46, 42, 45, 39, 43], i;
    function s(a, b) { var v = Math.min(1, Math.max(0, (u - a) / (b - a))); return v * v * (3 - 2 * v); }
    var up = s(0.02, 0.1) - s(0.92, 0.99), go = s(0.08, 0.22) - s(0.8, 0.94), H = HH[pick], K = ['#f7f4ec', '#3f22c9', '#f7f4ec', '#f7f4ec', '#0d0e11', '#f7f4ec', '#f7f4ec'];
    function spine(i, px, py, w, a) {
      x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = K[i]; x.lineWidth = 1.4; x.strokeStyle = '#0d0e11'; x.beginPath(); x.rect(0, -HH[i], w, HH[i]); x.fill(); x.stroke();
      if (w > 5) { x.fillStyle = K[i] === '#f7f4ec' ? '#0d0e11' : '#f7f4ec'; x.fillRect(w / 2 - 1.3, -HH[i] + 6, 2.6, 9); } x.restore();
    }
    for (i = 0; i < 7; i++) if (i !== pick) spine(i, S0 + i * SW, B, SW, 0);
    x.lineWidth = 2; x.beginPath(); x.moveTo(S0 - 3, B + 1); x.lineTo(103, B + 1); x.stroke();
    var px = S0 + pick * SW + (5 - S0 - pick * SW) * go, py = B - 6 * up + 6 * go;
    if (go < 0.45) { spine(pick, px, Math.min(py, B), SW * (1 - go * 1.6), 0); return; } // still edge-on
    var f = (go - 0.45) / 0.55, W = SW * 0.28 + (37 - SW * 0.28) * f, top = 4, hh = 52, h0 = H + (hh - H) * f, y0 = (Math.min(py, B) - H) * (1 - f) + top * f, // the page opens out of the book where it is, and grows on its way
      turn = s(0.48, 0.58), R = Math.max(0, s(0.24, 0.47)), R2 = s(0.58, 0.8);
    function page(w, read) { // question lines, with the reader's place marked
      x.fillStyle = '#f7f4ec'; x.lineWidth = 1.5; x.strokeStyle = '#0d0e11'; x.beginPath(); x.rect(0, 0, w, hh); x.fill(); x.stroke(); var k = w / 37; if (k < 0.15) return;
      for (var q = 0; q < 5; q++) {
        var y = 8 + q * 9, v = Math.min(1, Math.max(0, read * 5 - q));
        if (v > 0 && v < 1) { x.fillStyle = '#cef02c'; x.fillRect(4 * k, y - 3.4, 29 * k, 6.8); x.fillStyle = '#3f22c9'; x.fillRect((5 + 26 * v) * k, y - 3.4, 2 * k, 6.8); }
        x.strokeStyle = v >= 1 ? '#3f22c9' : '#0d0e11'; x.lineWidth = q ? 1.4 : 2.4; x.beginPath(); x.moveTo(6 * k, y); x.lineTo((q === 0 ? 20 : q % 2 ? 31 : 26) * k, y); x.stroke();
      }
    }
    x.save(); x.translate(px, y0); x.scale(1, h0 / hh);
    if (turn > 0 && turn < 1) { page(W, 0); page(W * Math.max(0.02, 1 - turn), 1); } else page(W, turn >= 1 ? R2 : R);
    x.restore();
  }
  // one long page is cut into articles, each is filed under its theme
  m_clip(x, t) {
    var P = 6, u = (t / P) % 1, C = ['#3f22c9', '#f25422', '#0d0e11'], Y = [5, 22, 38, 55], T = [3, 22, 41];
    function s(a, b) { var v = Math.min(1, Math.max(0, (u - a) / (b - a))); return v * v * (3 - 2 * v); }
    function piece(i, m, ox, al) {
      var y0 = Y[i], hh = Y[i + 1] - y0, px = 8 + (62 - 8) * m + ox, py = y0 + (T[i] - y0) * m, h2 = hh + (16 - hh) * m, w = 34 + 2 * m;
      x.save(); x.globalAlpha = al; x.translate(px + w / 2, py + h2 / 2); x.rotate(Math.sin(m * Math.PI) * (i - 1) * 0.22); x.translate(-w / 2, -h2 / 2);
      x.fillStyle = '#f7f4ec'; x.fillRect(0, 0, w, h2); x.lineWidth = 1.5; x.beginPath();
      if (m > 0) x.rect(0, 0, w, h2); else { x.moveTo(0, 0); x.lineTo(0, h2); x.moveTo(w, 0); x.lineTo(w, h2); if (i === 0) { x.moveTo(0, 0); x.lineTo(w, 0); } if (i === 2) { x.moveTo(0, h2); x.lineTo(w, h2); } }
      x.stroke(); var k = Math.max(0, m * 2 - 1), tx = 5 + 9 * k;
      if (k > 0) { x.fillStyle = C[i]; x.fillRect(4, 4, 8 * k, 8); }
      x.lineWidth = 2; x.beginPath(); x.moveTo(tx, 5); x.lineTo(tx + 15, 5); x.stroke(); x.lineWidth = 1;
      x.beginPath(); x.moveTo(tx, 9.5); x.lineTo(w - 5, 9.5); x.stroke();
      if (k < 1) { x.globalAlpha = al * (1 - k); x.beginPath(); x.moveTo(5, 13); x.lineTo(w - 9, 13); x.stroke(); }
      x.restore();
    }
    var out = s(0.88, 0.99);
    for (var i = 0; i < 3; i++) piece(i, s(0.46 + i * 0.05, 0.62 + i * 0.05), out * 14, 1 - out);
    if (u > 0.86) for (i = 0; i < 3; i++) piece(i, 0, -8 * (1 - s(0.88, 1)), s(0.88, 1));
    [[22, 0.08, 0.25], [38, 0.27, 0.44]].forEach(function (q, n) {
      if (u < q[1] || u > 0.52) return;
      var v = s(q[1], q[2]), cx = 4 + 42 * v;
      if (u < 0.46) { x.save(); x.strokeStyle = '#cef02c'; x.lineWidth = 2; x.lineCap = 'butt'; x.beginPath(); x.moveTo(6, q[0]); x.lineTo(Math.max(6, cx), q[0]); x.stroke(); x.restore(); }
      if (v < 1 && !(n === 0 && u > 0.26)) {
        var o = 0.12 + 0.34 * Math.abs(Math.sin(u * P * 9));
        x.save(); x.translate(cx, q[0]); x.strokeStyle = '#3f22c9'; x.lineWidth = 1.8;
        [1, -1].forEach(function (g) { x.save(); x.rotate(g * o); x.beginPath(); x.moveTo(8, 0); x.lineTo(-5, 0); x.stroke(); x.beginPath(); x.arc(-8, 0, 2.7, 0, 6.3); x.stroke(); x.restore(); }); x.restore();
      }
    });
  }
  // a grid of the complex plane, bent by z², e^z and 1/z-like maps in turn
  m_plane(x, t) {
    var P = 4, n = Math.floor(t / P) % 3, u = (t / P) % 1, a = 0.5 - 0.5 * Math.cos(u * 6.2832); a = a * a * (3 - 2 * a);
    function f(p, q) {
      var r, i;
      if (n === 0) { r = p * p - q * q; i = 2 * p * q; } else if (n === 1) { var e = Math.exp(p * 0.9); r = e * Math.cos(q * 1.3) - 1; i = e * Math.sin(q * 1.3); } else { var d = p * p + q * q + 0.28; r = p * 1.25 / d; i = -q * 1.25 / d; }
      return [52 + 27 * (p + (r - p) * a), 30 - 27 * (q + (i - q) * a)];
    }
    x.save(); x.beginPath(); x.rect(2, 2, 100, 56); x.fillStyle = '#f7f4ec'; x.fill(); x.clip();
    function line(v, k) { x.beginPath(); for (var s = -1; s <= 1.0001; s += 0.05) { var z = v ? f(k, s) : f(s * 1.7, k); s === -1 ? x.moveTo(z[0], z[1]) : x.lineTo(z[0], z[1]); } x.stroke(); }
    var k; x.lineWidth = 1.1; x.strokeStyle = '#0d0e11'; for (k = -4; k <= 4; k++) if (k) line(false, k / 4);
    x.strokeStyle = '#3f22c9'; for (k = -6; k <= 6; k++) if (k) line(true, k * 1.7 / 6);
    x.lineWidth = 2.2; x.strokeStyle = '#0d0e11'; line(false, 0); x.strokeStyle = '#3f22c9'; line(true, 0);
    var w = f(0.85 * Math.cos(t * 1.3), 0.6 * Math.sin(t * 1.3)); x.fillStyle = '#f25422'; x.beginPath(); x.arc(w[0], w[1], 3.2, 0, 6.3); x.fill();
    x.restore(); x.lineWidth = 1.5; x.strokeStyle = '#0d0e11'; x.strokeRect(2, 2, 100, 56);
  }
  // the clock runs backwards and old pages stream out of it in parallel
  m_wayback(x, t) {
    var P = 4.4, u = (t / P) % 1, N = 9, i, got = 0;
    var L = [12, 30, 48];
    for (i = 0; i < N; i++) {
      var p = (u - 0.04 - i * 0.07) / 0.2; if (p >= 1) got++; if (p <= 0 || p >= 1) continue;
      var e = p * p * (3 - 2 * p), ly = L[(i * 2) % 3], px = 30 + 46 * e, py = 30 + (ly - 30) * Math.sin(e * Math.PI);
      x.fillStyle = '#f7f4ec'; x.lineWidth = 1.3; x.strokeStyle = '#0d0e11'; x.beginPath(); x.rect(px - 5, py - 6.5, 10, 13); x.fill(); x.stroke();
      x.lineWidth = 1; x.beginPath(); x.moveTo(px - 2.5, py - 2.5); x.lineTo(px + 2.5, py - 2.5); x.moveTo(px - 2.5, py + 0.8); x.lineTo(px + 2.5, py + 0.8); x.stroke();
    }
    // the archive box on the right fills up, then empties for the next run
    var drop = Math.max(0, (u - 0.9) / 0.1); drop = drop * drop;
    x.save(); x.beginPath(); x.rect(76, 0, 28, 54); x.clip(); x.lineWidth = 1.2;
    for (i = 0; i < got; i++) { x.fillStyle = i === got - 1 && u < 0.88 ? '#3f22c9' : '#f7f4ec'; x.beginPath(); x.rect(81, 49 - i * 4.4 + drop * 50, 17, 4.4); x.fill(); x.stroke(); }
    x.restore(); x.lineWidth = 1.5; x.beginPath(); x.moveTo(77.5, 6); x.lineTo(77.5, 54.5); x.lineTo(101.5, 54.5); x.lineTo(101.5, 6); x.stroke();
    // clock
    x.fillStyle = '#f7f4ec'; x.beginPath(); x.arc(23, 30, 20, 0, 6.3); x.fill(); x.stroke();
    for (i = 0; i < 12; i++) { var g = i * Math.PI / 6, r1 = i % 3 ? 17.4 : 15.4; x.lineWidth = i % 3 ? 1 : 1.7; x.beginPath(); x.moveTo(23 + r1 * Math.cos(g), 30 + r1 * Math.sin(g)); x.lineTo(23 + 18 * Math.cos(g), 30 + 18 * Math.sin(g)); x.stroke(); }
    var m = -(t / P) * 6.2832 * 3; // whole turns per loop
    x.strokeStyle = '#0d0e11'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(23, 30); x.lineTo(23 + 8.5 * Math.cos(m / 12 - 0.6), 30 + 8.5 * Math.sin(m / 12 - 0.6)); x.stroke();
    x.strokeStyle = '#3f22c9'; x.lineWidth = 2; x.beginPath(); x.moveTo(23, 30); x.lineTo(23 + 13.5 * Math.cos(m), 30 + 13.5 * Math.sin(m)); x.stroke();
    x.fillStyle = '#0d0e11'; x.beginPath(); x.arc(23, 30, 2, 0, 6.3); x.fill(); x.strokeStyle = '#0d0e11';
  }
  // a chat bubble gets wrapped: curly brackets close in, press, and the talk inside becomes structured lines
  m_wrap(x, t) {
    var P = 4.8, u = (t / P) % 1;
    function s(a, b) { var v = Math.min(1, Math.max(0, (u - a) / (b - a))); return v * v * (3 - 2 * v); }
    var inn = s(0.26, 0.4), out = s(0.84, 0.97), g = inn - out, hit = u > 0.38 && u < 0.56 ? Math.sin((u - 0.38) * 62) * Math.exp(-(u - 0.38) * 26) : 0, k = s(0.4, 0.48) - s(0.8, 0.86), i;
    var w = 46 - 6 * hit - 4 * g, hh = 32 + 5 * hit;
    x.save(); x.translate(52, 27); x.fillStyle = '#f7f4ec'; x.lineWidth = 1.5; x.beginPath();
    var a = w / 2, b = hh / 2; x.moveTo(-a, -b); x.lineTo(a, -b); x.lineTo(a, b); x.lineTo(-a + 19, b); x.lineTo(-a + 9, b + 9); x.lineTo(-a + 9, b); x.lineTo(-a, b); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#0d0e11'; x.globalAlpha = 1 - k; // typing
    for (i = 0; i < 3; i++) { x.beginPath(); x.arc(-10 + i * 10, -Math.max(0, Math.sin(t * 7 - i * 0.9)) * 4 + 1, 2.7, 0, 6.3); x.fill(); }
    x.globalAlpha = 1; x.lineWidth = 2.2; // key: value
    [[-13, -8, 8, 13], [-13, 0, 11, 8], [-13, 8, 6, 14]].forEach(function (q, n) {
      var v = Math.min(1, Math.max(0, k * 2.2 - n * 0.6)); if (!v) return;
      x.strokeStyle = '#3f22c9'; x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q[0] + q[2] * Math.min(1, v * 2), q[1]); x.stroke();
      if (v > 0.5) { x.strokeStyle = '#0d0e11'; x.beginPath(); x.moveTo(q[0] + q[2] + 5, q[1]); x.lineTo(q[0] + q[2] + 5 + (q[3] - 4) * (v - 0.5) * 2, q[1]); x.stroke(); }
    });
    x.restore();
    [-1, 1].forEach(function (d) {
      var bx = 52 + d * (44 - 11 * g - 2 * hit); x.save(); x.translate(bx, 30); x.scale(d, 1); x.strokeStyle = '#3f22c9'; x.lineWidth = 3;
      x.beginPath(); x.moveTo(-5, -24); x.bezierCurveTo(1, -24, 0, -18, 0, -12); x.bezierCurveTo(0, -5, 0, -1, 5, 0); x.bezierCurveTo(0, 1, 0, 5, 0, 12); x.bezierCurveTo(0, 18, 1, 24, -5, 24); x.stroke(); x.restore();
    });
    x.strokeStyle = '#0d0e11'; x.lineWidth = 1.5;
  }
  // ---- §V Honours: the same small drawings in cream and lime on black, slower ----
  // RIS 2023: a ROC curve is traced step by step and the area under it fills (entries were ranked by AUC)
  m_roc(x, t) {
    var u = (t / 7) % 1, L = 44, R = 100, T = 5, B = 54, S = [[0, 0], [0, .3], [.03, .3], [.03, .48], [.07, .48], [.07, .6], [.13, .6], [.13, .7], [.21, .7], [.21, .79], [.32, .79], [.32, .87], [.46, .87], [.46, .93], [.64, .93], [.64, .97], [.85, .97], [.85, 1], [1, 1]];
    var p = Math.min(1, u / 0.45), al = u > 0.9 ? (1 - u) * 10 : 1, tot = 2, go = p * tot, i, d, P = [[0, 0]];
    for (i = 1; i < S.length && go > 0; i++) { d = S[i][0] - S[i - 1][0] + S[i][1] - S[i - 1][1]; var f = Math.min(1, go / d); P.push([S[i - 1][0] + (S[i][0] - S[i - 1][0]) * f, S[i - 1][1] + (S[i][1] - S[i - 1][1]) * f]); go -= d; }
    function X(v) { return L + v * (R - L); } function Y(v) { return B - v * (B - T); }
    x.globalAlpha = 0.55; x.lineWidth = 1.54; x.setLineDash([2.5, 3.5]); x.beginPath(); x.moveTo(L, B); x.lineTo(R, T); x.stroke(); x.setLineDash([]);
    x.globalAlpha = al; var e = P[P.length - 1];
    x.beginPath(); P.forEach(function (q, n) { n ? x.lineTo(X(q[0]), Y(q[1])) : x.moveTo(X(0), Y(0)); }); x.lineTo(X(e[0]), B); x.closePath(); x.fillStyle = 'rgba(206,240,44,0.24)'; x.fill();
    x.strokeStyle = '#cef02c'; x.lineWidth = 2.8; x.beginPath(); P.forEach(function (q, n) { n ? x.lineTo(X(q[0]), Y(q[1])) : x.moveTo(X(0), Y(0)); }); x.stroke();
    if (p < 1) { x.fillStyle = '#cef02c'; x.beginPath(); x.arc(X(e[0]), Y(e[1]), 2.8, 0, 6.3); x.fill(); }
    x.globalAlpha = 1; x.strokeStyle = '#ece9e0'; x.lineWidth = 2.24; x.beginPath(); x.moveTo(L, T - 2); x.lineTo(L, B); x.lineTo(R + 2, B); x.stroke();
  }
  // Diamond Maturant: a cut diamond turns, its facets catching the light
  m_gem(x, t) {
    var a = t * 0.45, N = 8, C = 73, i, G = [], T = [], tip = [C, 56];
    for (i = 0; i < N; i++) { var g = a + i * Math.PI / 4, h2 = g + Math.PI / 8; G.push([C + 27 * Math.cos(g), 21 + 4.5 * Math.sin(g), Math.sin(g)]); T.push([C + 16 * Math.cos(h2), 7 + 2.7 * Math.sin(h2), Math.sin(h2)]); }
    function lit(g) { return Math.pow(Math.max(0, Math.cos(g - 1.05)), 7); }
    function tri(p, q, r, v) { if (v < 0.03) return; x.fillStyle = 'rgba(206,240,44,' + (0.75 * v).toFixed(3) + ')'; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.lineTo(r[0], r[1]); x.closePath(); x.fill(); }
    for (i = 0; i < N; i++) { var n = (i + 1) % N, m = a + (i + 0.5) * Math.PI / 4; if (Math.sin(m) > 0) { tri(G[i], G[n], tip, lit(m)); tri(G[i], G[n], T[i], lit(m + 0.5)); } if (Math.sin(m + Math.PI / 8) > 0) tri(T[i], T[n], G[n], lit(m + 0.1)); }
    function edge(p, q, f) { x.globalAlpha = f ? 1 : 0.22; x.lineWidth = 1.7; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke(); }
    [1].forEach(function (front) {
      for (var i = 0; i < N; i++) {
        var n = (i + 1) % N;
        if ((G[i][2] > -0.02) === !!front) edge(G[i], tip, front);
        if ((G[i][2] + G[n][2] > 0) === !!front) { edge(G[i], G[n], front); }
        if ((T[i][2] > 0) === !!front) { edge(T[i], G[i], front); edge(T[i], G[n], front); }
        edge(T[i], T[n], true);
      }
    });
    x.globalAlpha = 1; x.beginPath(); var l = C - 27.3, r = C + 27.3; x.lineWidth = 2.1; x.moveTo(l + 0.4, 21.5); x.lineTo(C, 56); x.lineTo(r - 0.4, 21.5); x.stroke();
    var s = (t / 3.5) % 1; if (s < 0.22) { var z = Math.sin(s / 0.22 * Math.PI) * 6.5; x.strokeStyle = '#f7f4ec'; x.lineWidth = 2.1; x.beginPath(); x.moveTo(93 - z, 9); x.lineTo(93 + z, 9); x.moveTo(93, 9 - z); x.lineTo(93, 9 + z); x.stroke(); }
  }
  // MEF, physics: a pulse goes to the Moon and its fainter echo comes back
  m_moon(x, t) {
    var u = (t / 6) % 1, D = [59, 40], M = [90, 14], dx = M[0] - D[0], dy = M[1] - D[1], an = Math.atan2(dy, dx), i;
    x.lineWidth = 1.7; x.beginPath(); x.arc(M[0], M[1], 11, 0, 6.3); x.stroke();
    x.globalAlpha = 0.6; x.lineWidth = 1.3; [[-3.5, -3, 2.6], [3.4, 2.4, 3.2]].forEach(function (c) { x.beginPath(); x.arc(M[0] + c[0], M[1] + c[1], c[2], 0, 6.3); x.stroke(); }); x.globalAlpha = 1;
    x.save(); x.translate(54, 43); x.lineWidth = 1.8; x.beginPath(); x.moveTo(0, 0); x.lineTo(-5, 14); x.moveTo(0, 0); x.lineTo(6, 14); x.moveTo(-9, 14); x.lineTo(10, 14); x.stroke();
    x.rotate(an); x.fillStyle = '#06070a'; x.beginPath(); x.moveTo(8, -15); x.quadraticCurveTo(-11, 0, 8, 15); x.closePath(); x.fill(); x.stroke(); x.restore();
    function wave(p, dir, al) { for (i = 0; i < 2; i++) { var q = p - i * 0.17 * dir; if (q < 0.2 || q > 0.72) continue; x.save(); x.translate(D[0] + dx * q, D[1] + dy * q); x.rotate(an + (dir < 0 ? Math.PI : 0)); x.globalAlpha = al; x.strokeStyle = '#cef02c'; x.lineWidth = 2; x.beginPath(); x.arc(-7, 0, 9, -0.7, 0.7); x.stroke(); x.restore(); } x.globalAlpha = 1; x.strokeStyle = '#ece9e0'; }
    if (u < 0.42) wave(u / 0.4, 1, 1);
    if (u > 0.36 && u < 0.5) { var g = (u - 0.36) / 0.14; x.strokeStyle = 'rgba(206,240,44,' + (1 - g) + ')'; x.lineWidth = 1.8; x.beginPath(); x.arc(M[0], M[1], 11 + g * 4, 0, 6.3); x.stroke(); x.strokeStyle = '#ece9e0'; }
    if (u > 0.44) wave(1 - (u - 0.44) / 0.4, -1, 0.55);
  }
  // earlier competitions: a small nonogram solves itself, and the answer is pi
  m_logic(x, t) {
    var u = (t / 8) % 1, Z = 9.4, X = 52, Y = 10, A = ['11111', '01010', '01010', '01010', '01011'], O = [0, 1, 2, 3, 4, 6, 8, 11, 13, 5, 7, 9, 16, 18, 10, 12, 14, 21, 23, 24, 15, 17, 19, 20, 22], i;
    x.globalAlpha = 0.6; x.lineWidth = 1.4; x.beginPath(); for (i = 0; i <= 5; i++) { x.moveTo(X + i * Z, Y); x.lineTo(X + i * Z, Y + 5 * Z); x.moveTo(X, Y + i * Z); x.lineTo(X + 5 * Z, Y + i * Z); } x.stroke();
    x.globalAlpha = 0.85; x.fillStyle = '#ece9e0'; // clues: one bar per run
    for (i = 0; i < 5; i++) {
      var rr = A[i].match(/1+/g) || [], cc = A.map(function (r) { return r.charAt(i); }).join('').match(/1+/g) || [];
      rr.forEach(function (s, n) { var l = s.length * 1.2; var off = rr.slice(n + 1).reduce(function (a, b) { return a + b.length * 1.2 + 1.8; }, 0); x.fillRect(X - 4 - off - l, Y + (i + 0.5) * Z - 0.9, l, 1.8); });
      cc.forEach(function (s, n) { var l = s.length * 1.3; var off = cc.slice(n + 1).reduce(function (a, b) { return a + b.length * 1.3 + 1.6; }, 0); x.fillRect(X + (i + 0.5) * Z - 0.9, Y - 2.5 - off - l, 1.8, l); });
    }
    O.forEach(function (c, n) {
      var r = Math.floor(c / 5), q = c % 5, on = A[r].charAt(q) === '1', v = Math.min(1, Math.max(0, (u - 0.05 - n * 0.02) / 0.035)), g = Math.min(1, Math.max(0, (u - 0.88 - (r + q) * 0.008) / 0.04)), s = v * (1 - g); if (!s) return;
      var cx = X + (q + 0.5) * Z, cy = Y + (r + 0.5) * Z, w = (Z - 2) * s * (on && v < 1 ? 1.15 : 1);
      if (on) { x.globalAlpha = 1; x.fillStyle = '#cef02c'; x.fillRect(cx - w / 2, cy - w / 2, w, w); }
      else { x.globalAlpha = 0.45 * s * (1 - Math.min(1, Math.max(0, (u - 0.62) / 0.06))); x.beginPath(); x.moveTo(cx - 1.8, cy - 1.8); x.lineTo(cx + 1.8, cy + 1.8); x.moveTo(cx + 1.8, cy - 1.8); x.lineTo(cx - 1.8, cy + 1.8); x.stroke(); }
    });
    x.globalAlpha = 1;
  }
  // two lanes of lily pads, one frog
  m_frog(x, t) {
    var P = 1.05, n = Math.floor(t / P), u = t / P - n, G = 36, X = 40, Y = [30, 49], K = [0, 1, 1, 0, 1, 0, 0, 1], self = this;
    function lane(k) { return K[((k % 8) + 8) % 8]; }
    var j = Math.min(1, Math.max(0, (u - 0.24) / 0.56)), e = j * j * (3 - 2 * j), cam = (n + e) * G, k;
    x.lineWidth = 1.1; x.strokeStyle = 'rgba(63,34,201,0.55)'; // water
    for (k = 0; k < 7; k++) { var wx = 112 - (((cam * (0.85 + 0.06 * (k % 3)) + k * 47) % 124) + 124) % 124, wy = 22 + (k * 17) % 36; x.beginPath(); x.moveTo(wx, wy); x.lineTo(wx + 7, wy); x.stroke(); }
    [0, 1].forEach(function (ln) {
      for (var k = n - 2; k < n + 4; k++) {
        if (lane(k) !== ln) continue;
        var px = X + k * G - cam, py = Y[ln], age = k === n ? u * P + 0.21 : 9, dip = k === n && u < 0.24 ? 1.6 * Math.cos(u * 14) * (1 - u * 4) : 0, sc = ln ? 1.08 : 0.88;
        if (k === n + 1 && u > 0.8) { dip = 2 * Math.sin((u - 0.8) * 15.7); age = (u - 0.8) * P; }
        if (age < 0.7) { x.strokeStyle = 'rgba(63,34,201,' + 0.7 * (1 - age / 0.7) + ')'; x.lineWidth = 1.2; x.beginPath(); x.ellipse(px, py + 1, (15 + age * 14) * sc, (4.6 + age * 5) * sc, 0, 0, 6.3); x.stroke(); }
        x.save(); x.translate(px, py + dip); x.scale(sc, sc); x.fillStyle = '#2f8f3e'; x.strokeStyle = '#0d0e11'; x.lineWidth = 1.4;
        x.beginPath(); x.ellipse(0, 0, 14.5, 4.6, 0, -0.35, 5.55); x.lineTo(0, 0); x.closePath(); x.fill(); x.stroke(); x.restore();
      }
    });
    // frog: crouch, leap, stretch, land
    var ya = Y[lane(n)], yb = Y[lane(n + 1)], base = ya + (yb - ya) * e, lift = Math.sin(j * Math.PI), sa = lane(n) ? 1.08 : 0.88, sb = lane(n + 1) ? 1.08 : 0.88, sz = sa + (sb - sa) * e;
    var sq = u < 0.24 ? Math.sin(u / 0.24 * Math.PI) * 0.24 : u > 0.8 ? Math.sin((u - 0.8) / 0.2 * Math.PI) * 0.2 : 0, L = Math.sin(Math.min(1, j * 1.15) * Math.PI); L = L > 0 ? L : 0;
    if (lift > 0) { x.fillStyle = 'rgba(13,14,17,' + 0.22 * lift + ')'; x.beginPath(); x.ellipse(X, base + 1, 8, 2.2, 0, 0, 6.3); x.fill(); }
    x.save(); x.translate(X, base - 2 - lift * 19); x.scale(sz * (1 + sq * 0.6), sz * (1 - sq)); x.rotate(-0.5 * Math.cos(j * Math.PI) * lift * 1.2);
    x.strokeStyle = '#0d0e11'; x.fillStyle = '#58b53f'; x.lineWidth = 1.4;
    function leg(ax, ay, bx, by, cx, cy, w) { x.lineWidth = w + 2.2; x.strokeStyle = '#0d0e11'; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.lineTo(cx, cy); x.stroke(); x.lineWidth = w; x.strokeStyle = '#58b53f'; x.stroke(); }
    function mix(a, b) { return a + (b - a) * L; }
    leg(-5, -4, mix(-10, -12), mix(-6, -1), mix(-4, -20), mix(0, 3), 2.4); // hind leg
    leg(5, -4, mix(6, 10), mix(-1, -2), mix(8, 14), mix(0.4, 1), 1.8); // front leg
    x.strokeStyle = '#0d0e11'; x.lineWidth = 1.4; x.fillStyle = '#58b53f';
    x.beginPath(); x.moveTo(-10, -3); x.bezierCurveTo(-10, -9, -3, -13, 3, -12); x.bezierCurveTo(9, -12, 12, -8, 11, -5.5); x.bezierCurveTo(9, -1, -6, 1.5, -10, -3); x.closePath(); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(10.6, -5.8); x.lineTo(5.5, -5.2); x.lineWidth = 1; x.stroke();
    x.fillStyle = '#f7f4ec'; x.lineWidth = 1.3; x.beginPath(); x.arc(5, -12.4, 3.1, 0, 6.3); x.fill(); x.stroke(); x.fillStyle = '#0d0e11'; x.beginPath(); x.arc(6, -12.6, 1.4, 0, 6.3); x.fill();
    x.restore();
  }
  // links within the page: jump most of the way unseen, then glide through the last screen (about half a second at any distance)
  glideTo(el) {
    var self = this, vh = window.innerHeight || 800, m = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    function goal() { return Math.max(0, Math.min(document.documentElement.scrollHeight - vh, el.getBoundingClientRect().top + window.scrollY - m)); }
    var y0 = window.scrollY, d = goal() - y0, run = Math.min(Math.abs(d), vh * 0.9) * (d < 0 ? -1 : 1), t0 = performance.now(), T = 550, id = this.glideId = (this.glideId || 0) + 1;
    function stop() { if (self.glideId === id) self.glideId++; }
    function off() { ['wheel', 'touchstart', 'keydown'].forEach(function (n) { window.removeEventListener(n, stop); }); }
    ['wheel', 'touchstart', 'keydown'].forEach(function (n) { window.addEventListener(n, stop, { passive: true }); });
    var fast = Math.abs(d) > vh * 1.5; // streaks only on longer jumps
    function step(now) {
      if (self.glideId !== id) { off(); self.glideStreaks(0); return; }
      var p = Math.min(1, Math.max(0, (now - t0) / T)), y = goal() - run * Math.pow(1 - p, 4);
      if (p === 0) self.lastY = y;
      window.scrollTo(0, y);
      if (fast) self.glideStreaks(p < 1 ? 4 * run * Math.pow(1 - p, 3) / T : 0, now);
      if (p < 1) requestAnimationFrame(step); else off();
    }
    step(t0);
  }
  // speed streaks over a jump, like the intro's: v in px per ms, its sign is the direction; they invert whatever is behind them
  glideStreaks(v, now) {
    var el = this.fallEl, box = el && el.parentNode; if (!box || this.fallOn) return;
    var sp = Math.abs(v), a = Math.min(1, (sp - 0.35) / 2.2);
    if (a <= 0) { if (this.gsOn) { this.gsOn = false; box.classList.add('off'); box.style.mixBlendMode = ''; el.getContext('2d').clearRect(0, 0, el.width, el.height); } return; }
    if (!this.gsOn) {
      var r = Math.random; this.gsOn = true; this.gsT = now; this.gs = [];
      for (var i = 0; i < 46; i++) this.gs.push({ x: r(), y: r() * 1.6, w: 0.7 + r() * 1.5 });
      box.style.mixBlendMode = 'difference';
    }
    box.classList.remove('off');
    var w = el.offsetWidth, h = el.offsetHeight, ctx = el.getContext('2d'), len = Math.min(h * 0.55, sp * 95), dt = now - this.gsT, up = v > 0; this.gsT = now;
    if (el.width !== w || el.height !== h) { el.width = w; el.height = h; }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h); if (!up) ctx.setTransform(1, 0, 0, -1, 0, h);
    this.gs.forEach(function (s) {
      s.y -= sp * dt / h * (0.5 + s.w * 0.35); if (s.y < -0.6) s.y += 1.7;
      var x = s.x * w, y = s.y * h, g = ctx.createLinearGradient(x, y, x, y + len);
      g.addColorStop(0, 'rgba(247,244,236,' + 0.6 * a + ')'); g.addColorStop(1, 'rgba(247,244,236,0)');
      ctx.strokeStyle = g; ctx.lineWidth = s.w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + len); ctx.stroke();
    });
  }
  onAnchor(e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || this.state.still || this.state.outside || this.fallOn) return;
    var a = e.target.closest && e.target.closest('a[href^="#"]'), h = a && a.getAttribute('href'), el = h && h.length > 1 && document.getElementById(h.slice(1));
    if (!el) return;
    e.preventDefault();
    try { if (window.location.hash !== h) window.history.pushState(null, '', h); } catch (x) {}
    el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); // keyboard and screen-reader users continue from the chapter
    this.glideTo(el);
  }
  mount() {
    var self = this, R = this.refs = {};
    var CV = { cvHero: 'hero', cvMoire: 'moire', cvOpart: 'opart', cvVortex: 'vortex', cvPhyllo: 'phyllo', cvSpiral: 'spiral', cvSkolem: 'skolem', cvMirror: 'mirror', cvChladni: 'chladni' };
    document.querySelectorAll('[data-ref]').forEach(function (el) {
      var n = el.getAttribute('data-ref'); R[n] = el;
      if (CV[n]) self.refFns[CV[n]](el); else if (typeof self[n] === 'function') self[n](el);
    });
    this.playEls = Array.prototype.slice.call(document.querySelectorAll('[data-play]'));
    this.nliTabs = Array.prototype.slice.call(document.querySelectorAll('[data-nli]'));
    document.querySelectorAll('[data-click]').forEach(function (el) {
      var fn = self[el.getAttribute('data-click')];
      if (typeof fn === 'function') el.addEventListener('click', function (e) { fn(e); });
    });
    this.nliTabs.forEach(function (b) { var i = +b.getAttribute('data-nli'); b.addEventListener('click', function () { self.nliPick[i](); }); });
    this.render();
    this.componentDidMount();
    this.fitNli();
    this.initMinis();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (self.state.still) self.drawMinis(); });
    window.addEventListener('resize', function () { if (self.state.still) self.drawMinis(); });
    document.addEventListener('click', function (e) { self.onAnchor(e); });
    window.addEventListener('resize', function () { self.fitNli(); self.fitZebra(); });
    this.fitZebra();
    // the timeline shows that it goes on: see .tlw in site.css
    if (R.tls) {
      var tl = function () { var e = R.tls, c = e.parentNode.classList; c.toggle('more', e.scrollLeft + e.clientWidth < e.scrollWidth - 8); c.toggle('less', e.scrollLeft > 8); };
      R.tls.addEventListener('scroll', tl, { passive: true }); window.addEventListener('resize', tl); tl();
    }
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(function () { self.fitNli(); }); document.fonts.addEventListener('loadingdone', function () { self.fitNli(); }); }
  }
  sync() {
    var mir = false;
    if (this.state.still) this.tickWaterfall();
    if (this.state.still && this.sandLeft && this.dims.chladni) this.d_chladni();
    // paused: the chart shows the end of the story, with hollow squares where the errors were
    if (this.mStill !== this.state.still) {
      this.mStill = this.state.still; if (!this.mirUser) this.mk = this.mkT = this.mStill ? 25 : 0;
      mir = !this.mirUser;
    }
    if (this.state.still) this.drawMinis();
    if (!this.state.still && !this.raf) this.raf = requestAnimationFrame(this.tick);
    if (this.state.still && this.raf) { cancelAnimationFrame(this.raf); this.raf = 0; if (this.root) this.root.style.setProperty('--split', '0px'); this.puffs = []; if (this.schEl) this.schEl.getContext('2d').clearRect(0, 0, this.schEl.width, this.schEl.height); }
    if (mir) { this.rtv = 546 + 808 * Math.min(9, this.mk) / 9; this.showRtv(); this.applyMirror(); this.scrollMirror(); }
  }
  size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2), self = this;
    Object.keys(this.cv).forEach(function (k) {
      var c = self.cv[k]; if (!c || !c.isConnected) return;
      var r = c.getBoundingClientRect(), w = Math.max(1, c.offsetWidth || r.width), h = Math.max(1, c.offsetHeight || r.height);
      // very tall background canvases (phones) get 1x resolution: faint lines don't need more
      var dk = w * h * dpr * dpr > 2.4e6 ? 1 : dpr;
      c.width = Math.floor(w * dk); c.height = Math.floor(h * dk);
      var ctx = c.getContext('2d'); ctx.setTransform(dk, 0, 0, dk, 0, 0);
      self.dims[k] = { ctx: ctx, w: w, h: h, c: c };
    });
    if (this.dims.skolem) this.layoutSkolem();
  }
  drawAll() { var t = this.t; this.KEYS.forEach(function (k) { if (this.dims[k] && this.dims[k].c.isConnected) this['d_' + k](t); }, this); }
  tick() {
    this.raf = requestAnimationFrame(this.tick);
    if (this.state.outside) return;
    this.t += 0.015;
    if (this.hSpinV) { this.hPh = (this.hPh || 0) + this.hSpinV / 60; if (!this.fallOn) { this.hSpinV *= 0.92; if (this.hSpinV < 0.02) this.hSpinV = 0; } }
    var sy = window.scrollY || 0;
    this.vel += (sy - this.lastY - this.vel) * 0.18; this.lastY = sy;
    var sp = Math.min(7, Math.abs(this.vel) * 0.12);
    if (this.root) this.root.style.setProperty('--split', (sp > 0.18 ? sp.toFixed(2) : 0) + 'px');
    if (this.ret) {
      this.rx += (this.mx - this.rx) * 0.22; this.ry += (this.my - this.ry) * 0.22;
      this.ret.style.transform = 'translate(' + (this.rx - 9) + 'px,' + (this.ry - 9) + 'px)';
    }
    var self = this;
    this.stepMirror(); this.drawMinis(); this.tickSchlieren(); this.stepSand(); this.tickWaterfall();
    this.sk += (this.skT - this.sk) * 0.07; if (Math.abs(this.skT - this.sk) < 0.001) this.sk = this.skT;
    this.pts.forEach(function (p) { var ty = p.sw ? 1 - p.yt : p.yt; p.y += (ty - p.y) * 0.12; if (p.flash > 0) p.flash = Math.max(0, p.flash - 0.02); });
    this.KEYS.forEach(function (k) { var d = self.dims[k]; if (self.vis[k] && d && d.c.isConnected) self['d_' + k](self.t); });
  }
  local(d) { var r = d.c.getBoundingClientRect(); return [this.mx - r.left, this.my - r.top, r]; }
  // ultramarine: 4D tesseract, stereographic projection
  d_loop(t) { this.d_hero(t, 'loop'); }
  d_hero(t, key) {
    var d = this.dims[key || 'hero'], ctx = d.ctx, w = d.w, h = d.h;
    ctx.clearRect(0, 0, w, h);
    var nar = w < 700;
    // phones: pin the tesseract beside "Tim", so hero height changes don't shift it against the text
    if (nar && (!key || key === 'hero')) {
      var nowH = performance.now();
      // the tesseract sits in the open space right of "Tim", centred on that line of the name
      if (!this.hnT || nowH - this.hnT > 1500) {
        var hn = d.c.parentNode && d.c.parentNode.querySelector('.hname'), tn = hn && hn.firstChild;
        this.hnY = null;
        if (tn && tn.nodeType === 3) { var rg = document.createRange(); rg.setStart(tn, 0); rg.setEnd(tn, Math.min(3, tn.length)); var rr = rg.getBoundingClientRect(); if (rr.height) this.hnY = (rr.top + rr.bottom) / 2 - d.c.getBoundingClientRect().top; }
        this.hnT = nowH;
      }
    }
    var cx = w > 820 ? w * 0.74 : nar ? w * 0.76 : w * 0.62, cy = nar ? (this.hnY != null && (!key || key === 'hero') ? this.hnY : h * 0.3) : h * 0.42, S = Math.min(w, h, 900) * 0.16;
    var sp = t * 0.55 + (this.hPh || 0) + this.vel * 0.004;
    var c1 = Math.cos(sp), s1 = Math.sin(sp), c2 = Math.cos(sp * 0.71), s2 = Math.sin(sp * 0.71), c3 = Math.cos(sp * 0.43), s3 = Math.sin(sp * 0.43);
    var P = this.tv.map(function (v) {
      var x1 = v[0] * c1 - v[3] * s1, u1 = v[0] * s1 + v[3] * c1;
      var y1 = v[1] * c2 - u1 * s2, u2 = v[1] * s2 + u1 * c2;
      var x2 = x1 * c3 - v[2] * s3, z1 = x1 * s3 + v[2] * c3;
      var q = 2.8 / (3.4 - u2), p3 = 2.9 / (3.5 - z1 * q);
      return [cx + x2 * q * S * p3, cy + y1 * q * S * p3, u2 + z1 * q];
    });
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(206,240,44,0.16)';
    [0.75, 1.08, 1.38, 1.8].forEach(function (r) { ctx.beginPath(); ctx.arc(cx, cy, S * r, 0, Math.PI * 2); ctx.stroke(); });
    this.te.forEach(function (e) {
      var a = P[e[0]], b = P[e[1]], dp = (a[2] + b[2]) * 0.25;
      ctx.strokeStyle = dp > 0 ? 'rgba(206,240,44,' + (0.42 + Math.min(0.5, dp * 0.35)) + ')' : 'rgba(247,244,236,' + (0.22 + Math.max(0, (dp + 1) * 0.18)) + ')';
      ctx.lineWidth = dp > 0 ? 1.55 : 0.9;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    });
    P.forEach(function (p) { ctx.fillStyle = p[2] > 0 ? '#cef02c' : '#f7f4ec'; ctx.beginPath(); ctx.arc(p[0], p[1], p[2] > 0 ? 3.2 : 2, 0, Math.PI * 2); ctx.fill(); });
  }
  // stone: dual-centre interference moiré
  d_moire(t) {
    var d = this.dims.moire, ctx = d.ctx, w = d.w, h = d.h;
    ctx.clearRect(0, 0, w, h);
    var a = [w * 0.12 + Math.sin(t * 0.35) * 32, h * 0.3 + Math.cos(t * 0.28) * 20], b = [w * 0.9 + Math.cos(t * 0.31) * 34, h * 0.72 + Math.sin(t * 0.26) * 22];
    ctx.lineWidth = 0.9;
    for (var i = 1; i <= 22; i++) {
      ctx.strokeStyle = 'rgba(26,61,230,0.09)'; ctx.beginPath(); ctx.arc(a[0], a[1], i * 38, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(242,84,34,0.10)'; ctx.beginPath(); ctx.arc(b[0], b[1], i * 38, 0, Math.PI * 2); ctx.stroke();
    }
  }
  // orange: cursor-reactive op-art square membrane
  d_opart(t) {
    var d = this.dims.opart, ctx = d.ctx, w = d.w, h = d.h, L = this.local(d);
    ctx.clearRect(0, 0, w, h);
    var cell = w < 640 ? 42 : 52, top = Math.max(0, -L[2].top - cell), bot = Math.min(h, top + window.innerHeight + cell * 3);
    for (var y = Math.floor(top / cell) * cell + cell / 2; y < bot; y += cell) {
      for (var x = cell / 2; x < w + cell; x += cell) {
        var k = x / cell, r = y / cell, dx = x - L[0], dy = y - L[1];
        var near = Math.exp(-(dx * dx + dy * dy) / (2 * 180 * 180));
        var wave = Math.sin(k * 0.45 + r * 0.35 + t * 1.1) * 0.5 + 0.5;
        var sz = cell * (0.24 + wave * 0.34 + near * 0.22), rot = near * 1.35 + Math.sin(t * 0.7 + r * 0.25 + k * 0.25) * 0.16;
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
        ctx.fillStyle = near > 0.62 ? 'rgba(247,244,236,0.45)' : 'rgba(13,14,17,0.11)';
        ctx.fillRect(-sz / 2, -sz / 2, sz, sz); ctx.restore();
      }
    }
  }
  // obsidian: recursive nested-square corridor, steered by cursor
  d_vortex(t) {
    var d = this.dims.vortex, ctx = d.ctx, w = d.w, h = d.h, L = this.local(d);
    var vt = -L[2].top, vb = vt + (window.innerHeight || 800);
    var inB = L[1] >= 0 && L[1] <= h, tx = Math.min(w * 0.88, Math.max(w * 0.18, L[0])), ty = Math.min(h * 0.85, Math.max(h * 0.15, L[1]));
    var Hh = Math.min(h, 1250), vx = inB ? w * 0.72 + (tx - w * 0.72) * 0.35 : w * 0.78, vy = inB ? Hh * 0.3 + (Math.min(ty, Hh * 0.85) - Hh * 0.3) * 0.3 : Hh * 0.3;
    // the vanishing point follows the cursor directly; only when its target jumps (the card's edge passes the cursor, a new touch,
    // the mouse coming back into the window) does the difference fade out over a moment
    var V = this.vxP; if (!V || !this.raf || V.w !== w) V = this.vxP = { w: w, x: vx, y: vy, ox: 0, oy: 0, inB: inB, p: this.ptrN };
    if (V.inB !== inB || V.p !== this.ptrN) { V.ox += V.x - vx; V.oy += V.y - vy; V.inB = inB; V.p = this.ptrN; }
    V.x = vx; V.y = vy; V.ox *= 0.92; V.oy *= 0.92; vx += V.ox; vy += V.oy;
    var hb = Math.max(w, Hh) * 0.4;
    if (vt < Hh + hb) { ctx.clearRect(0, 0, w, Math.min(h, Hh + hb)); this.tunnel(ctx, t, w, 0, Hh, vx, vy); }
    // phones: the first tunnel ends far above, so a second one sits under the recommendations
    if (w < 700 && d.c) {
      // measured rarely (layout reads every frame made scrolling janky on phones)
      var now = performance.now();
      if (!this.vxT || now - this.vxT > 2000 || this.vxW !== w) {
        var an = d.c.parentNode && d.c.parentNode.querySelector('.vxanchor');
        this.vxOff = an ? an.getBoundingClientRect().top - d.c.getBoundingClientRect().top : null; this.vxT = now; this.vxW = w;
      }
      if (this.vxOff != null) {
        var oy = this.vxOff - 60, H2 = Math.min(h - oy, 900);
        var top2 = Math.max(0, oy - 300), bot2 = Math.min(h, oy + H2 + 300);
        if (H2 > 200 && vb > top2 && vt < bot2) { ctx.clearRect(0, top2, w, bot2 - top2); this.tunnel(ctx, t + 3.7, w, oy, H2, w * 0.5, oy + H2 * 0.78, oy + H2 * 0.3); }
      }
    }
  }
  tunnel(ctx, t, w, oy, Hh, vx, vy, oc) {
    if (oc == null) oc = oy + Hh * 0.5;
    var base = Math.max(w, Hh) * 0.78, n = 22;
    for (var i = 0; i < n; i++) {
      var f = ((i + t * 0.35 + this.vel * 0.002) % n + n) % n / n, s = base * Math.pow(f, 1.85);
      var cx = w * 0.5 + (vx - w * 0.5) * (1 - f), cy = oc + (vy - oc) * (1 - f), al = Math.sin(f * Math.PI) * 0.52;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate((1 - f) * 1.45 + t * 0.12);
      ctx.strokeStyle = i % 5 === 0 ? 'rgba(242,84,34,' + al + ')' : i % 3 === 0 ? 'rgba(206,240,44,' + al * 0.85 + ')' : 'rgba(247,244,236,' + al * 0.55 + ')';
      ctx.lineWidth = 0.8 + f * 1.1; ctx.strokeRect(-s / 2, -s / 2, s, s); ctx.restore();
    }
  }
  // violet: golden-angle spiral behind the text
  d_spiral(t) {
    var d = this.dims.spiral, ctx = d.ctx, w = d.w, h = d.h;
    ctx.clearRect(0, 0, w, h);
    var G = Math.PI * (3 - Math.sqrt(5)), cx = w * 0.84, cy = 330, R = Math.min(w, h) * 0.5, N = 220;
    for (var i = 1; i <= N; i++) {
      var r = Math.sqrt(i / N) * R, a = i * G + t * 0.18, wv = Math.sin(i * 0.16 - t * 1.4) * 0.5 + 0.5;
      ctx.fillStyle = 'rgba(206,240,44,' + (0.14 + wv * 0.28) + ')';
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.5 + wv * 2.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  // violet: parish bulletins and posts pass a scanning line; the passages found drop into a field of 500 dots, one per documented case
  d_phyllo(t) {
    if (this.dims.phyllo.w < 200) return; // hidden (Plain view)
    var d = this.dims.phyllo, x = d.ctx, W = d.w, H = d.h, Z = H > 400 ? 1.75 : W > 640 ? 1.25 : 1, V = 52 * Z, G = 112 * Z, S = W * 0.56, PW = 82 * Z, PH = 108 * Z, T = 22, N = [4, 0, 3, 5, 2, 0, 6, 3], pad = 40, C = W - 2 * pad > (H > 400 ? 680 : 480) ? 100 : 50, cp = (W - 2 * pad) / C, dy = H - 58 - 500 / C * cp, q = t * 1.1 + 20, k, i;
    x.clearRect(0, 0, W, H); x.lineCap = 'round';
    function left(k) { return S + k * G - q * V; } // left edge of sheet k
    function cum(k) { var c = Math.floor(k / 8), r = k - c * 8, s = c * 23; for (var n = 0; n < r; n++) s += N[n]; return s; }
    function dot(n) { n = ((n + 210) % 500 + 500) % 500; return [pad + (n % C + 0.5) * cp, dy + (Math.floor(n / C) + 0.5) * cp]; }
    function isPost(k) { return ((k % 3) + 3) % 3 === 1; }
    function lineOf(k, n) { return isPost(k) ? (n * 5 + k) % 6 : (n * 3 + k * 2) % 7; }
    function yOf(k, i) { return isPost(k) ? (i > 2 ? 58 : 0) + 24 + (i % 3) * 9 : 34 + i * 10; } // two short posts share the place of one bulletin
    function sheet(k, X, on) {
      var post = isPost(k), y0 = T + (k % 2 ? 7 : 0), hits = N[((k % 8) + 8) % 8], ink = 'rgba(247,244,236,0.5)'; // sheets stay ghosted; after the line only the found passages are lit
      x.save(); x.translate(X, y0); x.scale(Z, Z); x.fillStyle = 'rgba(247,244,236,0.1)'; x.strokeStyle = 'rgba(247,244,236,0.45)'; x.lineWidth = 1.2;
      (post ? [[0, 50], [58, 50]] : [[0, 108]]).forEach(function (b) { x.beginPath(); x.rect(0, b[0], 82, b[1]); x.fill(); x.stroke(); });
      x.strokeStyle = x.fillStyle = ink;
      if (post) [0, 58].forEach(function (b, n) { x.beginPath(); x.arc(12, b + 11, 4.6, 0, 6.3); x.fill(); x.lineWidth = 2; x.beginPath(); x.moveTo(21, b + 9); x.lineTo(n ? 41 : 48, b + 9); x.stroke(); x.lineWidth = 1; x.beginPath(); x.moveTo(21, b + 13.6); x.lineTo(33, b + 13.6); x.stroke(); });
      else { x.font = '600 11px Archivo, sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText('OZNANILA', 8, 15.5); }
      for (var i = 0; i < (post ? 6 : 7); i++) {
        var y = yOf(k, i), ln = [66, 58, 64, 40, 62, 66, 34][(i + k * 2) % 7], hit = false; for (var n = 0; n < hits; n++) if (lineOf(k, n) === i) hit = true;
        if (on && hit) { x.fillStyle = '#cef02c'; x.fillRect(6, y - 4.2, ln + 5, 8.4); }
        x.strokeStyle = on && hit ? '#0d0e11' : ink; x.lineWidth = 1.5; x.beginPath(); x.moveTo(8, y); x.lineTo(8 + ln, y); x.stroke();
      }
      x.restore();
    }
    var k0 = Math.floor((q * V - S - PW) / G) - 1, k1 = Math.ceil((q * V + W - S) / G) + 1;
    for (k = k0; k <= k1; k++) {
      var X = left(k); if (X > W + 4 || X + PW < -4) continue;
      x.save(); x.beginPath(); x.rect(S, 0, W, H); x.clip(); sheet(k, X, false); x.restore();
      x.save(); x.beginPath(); x.rect(-4, 0, S + 4, H); x.clip(); sheet(k, X, true); x.restore();
    }
    // the scanning line
    x.fillStyle = 'rgba(247,244,236,0.09)'; x.fillRect(S, 6, 14, PH + 38); x.strokeStyle = '#cef02c'; x.lineWidth = 2; x.beginPath(); x.moveTo(S, 6); x.lineTo(S, PH + 44); x.stroke();
    // cases: 500 places, the found passages fly to theirs
    var done = 0, fly = [];
    for (k = k1; k >= k0 - 4; k--) for (i = 0; i < N[((k % 8) + 8) % 8]; i++) {
      var t0 = (k * G + PW) / V + 0.1 + i * 0.16, p = (q - t0) / 1.05; if (p > 0 && p < 1) fly.push([k, i, p]);
    }
    var kk = Math.floor((q * V - PW) / G); done = cum(kk + 1); // everything on sheets already past the line
    var open = {}; fly.forEach(function (f) { open[cum(f[0]) + f[1]] = 1; }); // cases found but not landed yet
    for (i = 0; i < N[((kk % 8) + 8) % 8]; i++) if ((q - (kk * G + PW) / V - 0.1 - i * 0.16) <= 0) open[cum(kk) + i] = 1;
    // a full field empties in a quick wave, first dot to last, while the next cases start again from the first dot
    var all = done + 210, C0 = Math.floor(all / 500) * 500, qw = 1e9;
    if (C0 > 0) { var last = C0 - 211, kl = kk + 1; while (cum(kl) > last) kl--; qw = (kl * G + PW) / V + 0.1 + (last - cum(kl)) * 0.16 + 1.3; }
    for (i = 0; i < 500; i++) {
      var a = C0 + i - 210, m = C0 + i < all && !open[a] ? 1 : 0; // lit in this round, or still lit from the last one
      if (!m && C0 > 0 && !open[a - 500]) { m = 1 - Math.min(1, Math.max(0, (q - qw - i * 0.0022) / 0.4)); m = m * m * (3 - 2 * m); }
      var ax = pad + (i % C + 0.5) * cp, ay = dy + (Math.floor(i / C) + 0.5) * cp;
      if (m < 1) { x.fillStyle = 'rgba(247,244,236,0.22)'; x.beginPath(); x.arc(ax, ay, cp * 0.2, 0, 6.3); x.fill(); }
      if (m > 0) { x.globalAlpha = m; x.fillStyle = '#cef02c'; x.beginPath(); x.arc(ax, ay, cp * (0.2 + 0.13 * m), 0, 6.3); x.fill(); x.globalAlpha = 1; }
    }
    fly.forEach(function (f) {
      var e = f[2] * f[2] * (3 - 2 * f[2]), D = dot(cum(f[0]) + f[1]), sx = left(f[0]) + 40 * Z, sy = T + (f[0] % 2 ? 7 : 0) + yOf(f[0], lineOf(f[0], f[1])) * Z, px = sx + (D[0] - sx) * e, py = sy + (D[1] - sy) * Math.pow(f[2], 1.7), w = 62 * Z * (1 - e) + cp * 0.66 * e, hh = 8.4 * Z * (1 - e) + cp * 0.66 * e;
      x.fillStyle = '#cef02c'; x.fillRect(px - w / 2, py - hh / 2, w, hh); if (w > 24) { x.strokeStyle = '#0d0e11'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(px - w / 2 + 4, py); x.lineTo(px + w / 2 - 6, py); x.stroke(); }
    });
    x.fillStyle = 'rgba(247,244,236,0.85)'; x.font = '500 12.5px "IBM Plex Mono", monospace'; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillText('One dot = one documented case', pad, H - 28);
  }
  layoutSkolem() {
    var d = this.dims.skolem, w = d.w, h = d.h, pad = 28, top = 56, base = h - 34, Hh = base - top, N = this.dots.length;
    function fit(inner, maxN) { var p = 3.4, r = 1; for (; p > 0.6; p -= 0.05) { r = Math.max(1, Math.floor(inner / p)); if (Math.ceil(maxN / r) * p <= Hh) break; } return { p: p, r: r }; }
    var colW = (w - 2 * pad) / 21, A = fit(colW - 6, this.COUNTS[0]);
    var bw = (w - 2 * pad) / 10.8, per = N / 10.8, B = fit(bw - 6, Math.ceil(per)), rLast = Math.max(1, Math.ceil(0.8 * B.r)), x0 = pad;
    // wide charts: the 10.8 bars keep the dot size of the 21 columns and stand together in the middle, about two thirds of the height;
    // the .8 bar is as wide as the others and 80% as tall
    if (w >= 700) { B = { p: A.p, r: Math.ceil(per * A.p / (Hh * 0.68)) }; rLast = B.r; bw = B.r * B.p + 24; x0 = (w - 10 * bw - B.r * B.p) / 2; }
    this.dots.forEach(function (o) {
      o.x0 = pad + o.ax * (w - 2 * pad); o.y0 = top + o.ay * Hh;
      o.x1 = pad + o.j * colW + 3 + (o.k % A.r) * A.p + A.p / 2; o.y1 = base - Math.floor(o.k / A.r) * A.p - A.p / 2;
      var b = Math.min(10, Math.floor(o.g / per)), l = Math.floor(o.g - b * per), r = b === 10 ? rLast : B.r;
      o.x2 = x0 + b * bw + (w >= 700 ? 0 : 3) + (l % r) * B.p + B.p / 2; o.y2 = base - Math.floor(l / r) * B.p - B.p / 2;
    });
    this.skL = { x0: x0, bc: w >= 700 ? B.r * B.p / 2 : 0, pad: pad, top: top, base: base, colW: colW, bw: bw, s1: Math.max(1, A.p * 0.72), s2: Math.max(1, B.p * 0.72) };
  }
  d_skolem() {
    var d = this.dims.skolem; if (!d || !this.skL) return;
    var ctx = d.ctx, w = d.w, h = d.h, L = this.skL, s = this.sk, N = this.dots.length;
    ctx.clearRect(0, 0, w, h);
    function ez(x) { x = Math.min(1, Math.max(0, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    var ph2 = Math.min(1, Math.max(0, s - 1)), lime = ez(ph2);
    var R = Math.round(247 + (206 - 247) * lime), G = Math.round(244 + (240 - 244) * lime), Bc = Math.round(236 + (44 - 236) * lime);
    ctx.fillStyle = 'rgb(' + R + ',' + G + ',' + Bc + ')';
    var sz = s <= 1 ? 1.4 + (L.s1 - 1.4) * ez(s) : L.s1 + (L.s2 - L.s1) * lime;
    for (var i = 0; i < N; i++) {
      var o = this.dots[i], x, y, f;
      if (s <= 1) { f = ez((s - 0.3 * (o.j / 20)) / 0.7); x = o.x0 + (o.x1 - o.x0) * f; y = o.y0 + (o.y1 - o.y0) * f; }
      else { f = ez((ph2 - 0.3 * (o.g / N)) / 0.7); x = o.x1 + (o.x2 - o.x1) * f; y = o.y1 + (o.y2 - o.y1) * f; }
      ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz);
    }
    ctx.strokeStyle = 'rgba(247,244,236,0.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(L.pad, L.base + 1.5); ctx.lineTo(w - L.pad, L.base + 1.5); ctx.stroke();
    ctx.font = '500 11px "IBM Plex Mono", monospace'; ctx.textBaseline = 'alphabetic';
    var labs = w < 480 ? [['4,496 REPORTS, EACH AN OBSERVATION', 0], ['21 DRUG MEANS · WHAT THE MODEL FITS', 1], ['10.8 EQUAL DRUGS · KISH EFFECTIVE N', 2]] : [['4,496 REPORTS · EACH TREATED AS AN OBSERVATION', 0], ['21 DRUG MEANS · WHAT THE MODEL ACTUALLY FITS', 1], ['10.8 EQUALLY-SIZED DRUGS · KISH EFFECTIVE N', 2]];
    labs.forEach(function (l) { var a = Math.max(0, 1 - Math.abs(s - l[1]) * 1.6); if (a > 0) { ctx.fillStyle = 'rgba(247,244,236,' + a + ')'; ctx.fillText(l[0], L.pad, 32); } });
    var ta = Math.max(0, 1 - Math.abs(s - 1) * 2), tb = lime;
    ctx.textAlign = 'center';
    if (ta > 0) {
      var named = L.colW >= 48; // wide charts: drug names, the long 5-MeO- ones on two lines; otherwise the drugs are numbered
      ctx.fillStyle = 'rgba(247,244,236,' + ta * (named ? 0.85 : 0.7) + ')'; if (named) ctx.font = '500 11px Archivo, sans-serif';
      for (var j = 0; j < 21; j++) {
        var cxj = L.pad + (j + 0.5) * L.colW, nm = this.DRUGS[j], two = /^5-MeO-/.test(nm);
        if (!named) { if (L.colW >= 18 || [0, 4, 9, 14, 20].indexOf(j) >= 0) ctx.fillText(String(j + 1), cxj, L.base + 22); } // phones: only some numbers fit
        else if (two) { ctx.fillText('5-MeO-', cxj, L.base + 16); ctx.fillText(nm.slice(6), cxj, L.base + 28); }
        else ctx.fillText(nm, cxj, L.base + 16);
      }
      ctx.font = '500 11px "IBM Plex Mono", monospace';
    }
    if (tb > 0) { ctx.fillStyle = 'rgba(206,240,44,' + tb + ')'; for (var b = 0; b < 11; b++) ctx.fillText(b === 10 ? '.8' : String(b + 1), L.x0 + (L.bc ? b * L.bw + L.bc : (b === 10 ? 10.4 : b + 0.5) * L.bw), L.base + 22); }
    ctx.textAlign = 'left';
  }
  d_mirror() {
    var d = this.dims.mirror; if (!d) return;
    var ctx = d.ctx, F = this.mFrame(d);
    ctx.clearRect(0, 0, d.w, d.h);
    ctx.font = '11px "IBM Plex Mono", monospace'; ctx.fillStyle = '#44464c'; ctx.strokeStyle = 'rgba(13,14,17,0.1)'; ctx.lineWidth = 1;
    for (var g = 0; g <= 4; g++) {
      var gx = F.l + g / 4 * F.W, gy = F.t + g / 4 * F.H;
      ctx.beginPath(); ctx.moveTo(gx, F.t); ctx.lineTo(gx, F.t + F.H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(F.l, gy); ctx.lineTo(F.l + F.W, gy); ctx.stroke();
      ctx.textAlign = 'center'; ctx.fillText(g * 25 + '%', gx, F.t + F.H + 16);
      ctx.textAlign = 'right'; ctx.fillText((100 - g * 25) + '%', F.l - 8, gy + 4);
    }
    ctx.textAlign = 'center'; ctx.fillStyle = '#0d0e11';
    ctx.fillText(d.w < 420 ? 'PREDICTED YES (OTHER 3 QUESTIONS)' : 'PREDICTED YES (FROM THE OTHER 3 QUESTIONS)', F.l + F.W / 2, F.t + F.H + 36);
    ctx.save(); ctx.translate(14, F.t + F.H / 2); ctx.rotate(-Math.PI / 2); ctx.fillText('REPORTED YES', 0, 0); ctx.restore();
    ctx.setLineDash([5, 5]); ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(13,14,17,0.55)'; ctx.beginPath(); ctx.moveTo(F.l, F.t + F.H); ctx.lineTo(F.l + F.W, F.t); ctx.stroke();
    ctx.strokeStyle = 'rgba(63,34,201,0.7)'; ctx.beginPath(); ctx.moveTo(F.l, F.t); ctx.lineTo(F.l + F.W, F.t + F.H); ctx.stroke();
    ctx.setLineDash([]);
    ctx.textAlign = 'left'; ctx.fillStyle = '#3f22c9'; ctx.fillText('MIRROR IMAGE: y = 1 − ŷ', F.l + 10, F.t + 18);
    ctx.fillStyle = '#0d0e11'; ctx.textAlign = 'right'; ctx.fillText('y = ŷ', F.l + F.W - 10, F.t + 18);
    ctx.textAlign = 'left';
    ctx.strokeStyle = 'rgba(63,34,201,0.65)'; ctx.lineWidth = 1.25;
    this.swO.forEach(function (p) { if (!p.sw) ctx.strokeRect(F.l + p.x * F.W - 3.5, F.t + p.yt * F.H - 3.5, 7, 7); });
    this.pts.forEach(function (p) {
      var x = F.l + p.x * F.W, y = F.t + (1 - p.y) * F.H, off = Math.abs(p.y - p.x) > 0.12;
      if (off) { ctx.fillStyle = '#3f22c9'; ctx.fillRect(x - 4, y - 4, 8, 8); }
      else { ctx.fillStyle = 'rgba(13,14,17,0.5)'; ctx.beginPath(); ctx.arc(x, y, 2.1, 0, Math.PI * 2); ctx.fill(); }
      if (p.flash > 0) { ctx.strokeStyle = 'rgba(242,84,34,' + p.flash + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 6 + (1 - p.flash) * 16, 0, Math.PI * 2); ctx.stroke(); }
    });
  }
}
var start = function () { new Site().mount(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
