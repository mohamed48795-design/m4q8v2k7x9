(function () {
  'use strict';

  /* Cairo midnight, 1 Jan 2027 (EET, UTC+2) */
  var MIDNIGHT = new Date('2027-01-01T00:00:00+02:00').getTime();
  var MESSAGE = 'كل سنه وانتي معايا وكل سنه وانتي مبسوطه وفرحانه وعقبال اول سنه لينا واحنا سوا وف بيتنا';

  function pad2(n) {
    var s = String(n);
    return s.length < 2 ? '0' + s : s;
  }

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------ *
   *  sky: stars, shooting stars, fireworks
   * ------------------------------------------------------------------ */

  var cvs = document.getElementById('sky');
  var ctx = cvs.getContext('2d');
  var W = 0, H = 0, DPR = 1;
  var stars = [], parts = [], flashes = [], shooters = [];

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    cvs.width = Math.round(W * DPR);
    cvs.height = Math.round(H * DPR);
    cvs.style.width = W + 'px';
    cvs.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.lineCap = 'round';
    buildStars();
  }

  function buildStars() {
    stars = [];
    var n = Math.round((W * H) / 8200);
    n = Math.max(60, Math.min(reduceMotion ? 55 : 170, n));
    for (var i = 0; i < n; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H * 0.94,
        r: Math.random() * 1.15 + 0.3,
        a: Math.random() * 0.5 + 0.15,
        ph: Math.random() * Math.PI * 2,
        sp: Math.random() * 0.8 + 0.3,
        warm: Math.random() < 0.24
      });
    }
  }

  var PALETTE = ['#f8dfb4', '#f4c9a8', '#fff2da', '#e9b3ad', '#d9c6f4', '#f0c882'];

  var fireMode = 0;          // 0 off, 1 soft, 2 celebration
  var nextBurst = 0;
  var celebrateUntil = 0;

  function burst(x, y) {
    if (parts.length > 700) return;
    var n = reduceMotion ? 26 : 58 + Math.floor(Math.random() * 26);
    var base = Math.random() * Math.PI * 2;
    var col = PALETTE[(Math.random() * PALETTE.length) | 0];
    var col2 = PALETTE[(Math.random() * PALETTE.length) | 0];
    var spread = 78 + Math.random() * 132;
    var i;
    for (i = 0; i < n; i++) {
      var ang = base + (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.24;
      var sp = spread * (0.34 + Math.pow(Math.random(), 1.7) * 1.15);
      parts.push({
        x: x, y: y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp,
        life: 0,
        max: 760 + Math.random() * 700,
        c: Math.random() < 0.22 ? col2 : col,
        w: 0.9 + Math.random() * 1.2,
        seed: Math.random() * 6.28,
        glow: false
      });
    }
    /* a slow inner cluster so the burst has a core, not an empty ring */
    for (i = 0; i < 9; i++) {
      var a3 = Math.random() * Math.PI * 2;
      var s3 = spread * (0.05 + Math.random() * 0.16);
      parts.push({
        x: x, y: y,
        vx: Math.cos(a3) * s3, vy: Math.sin(a3) * s3,
        life: 0, max: 600 + Math.random() * 500,
        c: '#fff1d6', w: 1 + Math.random() * 0.6, seed: Math.random() * 6.28, glow: true
      });
    }
    /* a few bright cores that carry a halo */
    for (i = 0; i < 7; i++) {
      var a2 = Math.random() * Math.PI * 2;
      var s2 = spread * (0.35 + Math.random() * 0.4);
      parts.push({
        x: x, y: y,
        vx: Math.cos(a2) * s2,
        vy: Math.sin(a2) * s2,
        life: 0, max: 700 + Math.random() * 500,
        c: '#fff4de', w: 1.5 + Math.random(), seed: Math.random() * 6.28, glow: true
      });
    }
    flashes.push({ x: x, y: y, life: 0, max: 330 });
  }

  /* keep bursts above and below the message so the words stay clean */
  function spawnBurst() {
    var upper = Math.random() < 0.84;
    var x = W * (0.12 + Math.random() * 0.76);
    /* mostly high in the sky, now and then a distant one just below the horizon */
    var y = upper ? H * (0.04 + Math.random() * 0.22) : H * 0.97;
    burst(x, y);
  }

  function spawnShooter() {
    var fromLeft = Math.random() < 0.5;
    shooters.push({
      x: fromLeft ? -30 : W + 30,
      y: H * (0.06 + Math.random() * 0.3),
      vx: (fromLeft ? 1 : -1) * (340 + Math.random() * 160),
      vy: 110 + Math.random() * 90,
      life: 0,
      max: 900
    });
  }

  var shooterTimer = 4 + Math.random() * 5;

  function step(dt, now) {
    if (fireMode > 0) {
      if (now > celebrateUntil && fireMode === 2) fireMode = 1;
      nextBurst -= dt;
      if (nextBurst <= 0) {
        spawnBurst();
        nextBurst = fireMode === 2 ? 0.32 + Math.random() * 0.75 : 2.2 + Math.random() * 2.6;
      }
    }

    shooterTimer -= dt;
    if (shooterTimer <= 0) {
      shooterTimer = 7 + Math.random() * 9;
      if (!reduceMotion) spawnShooter();
    }

    var i, p;
    for (i = parts.length - 1; i >= 0; i--) {
      p = parts[i];
      p.life += dt * 1000;
      if (p.life >= p.max) { parts.splice(i, 1); continue; }
      p.vy += 46 * dt;
      p.vx *= (1 - 1.15 * dt);
      p.vy *= (1 - 1.15 * dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    for (i = flashes.length - 1; i >= 0; i--) {
      flashes[i].life += dt * 1000;
      if (flashes[i].life >= flashes[i].max) flashes.splice(i, 1);
    }
    for (i = shooters.length - 1; i >= 0; i--) {
      var s = shooters[i];
      s.life += dt * 1000;
      if (s.life >= s.max) { shooters.splice(i, 1); continue; }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);

    var i, s;
    for (i = 0; i < stars.length; i++) {
      s = stars[i];
      var a = s.a * (0.5 + 0.5 * Math.sin(t * s.sp + s.ph));
      if (a <= 0.02) continue;
      ctx.globalAlpha = a;
      ctx.fillStyle = s.warm ? '#f8dfb4' : '#ffffff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, 6.2832);
      ctx.fill();
    }

    for (i = 0; i < flashes.length; i++) {
      var f = flashes[i];
      var k = 1 - f.life / f.max;
      var r = 22 + 104 * (1 - k);
      var g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
      g.addColorStop(0, 'rgba(255,242,218,' + (0.26 * k) + ')');
      g.addColorStop(0.45, 'rgba(246,205,150,' + (0.09 * k) + ')');
      g.addColorStop(1, 'rgba(246,205,150,0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(f.x, f.y, r, 0, 6.2832);
      ctx.fill();
    }

    for (i = 0; i < parts.length; i++) {
      var p = parts[i];
      var k2 = 1 - p.life / p.max;
      var al = Math.max(0, Math.pow(k2, 1.25)) * (0.8 + 0.2 * Math.sin(p.life * 0.021 + p.seed));
      var tx = p.x - p.vx * 0.15;
      var ty = p.y - p.vy * 0.15;
      if (p.glow) {
        ctx.globalAlpha = al * 0.16;
        ctx.strokeStyle = p.c;
        ctx.lineWidth = p.w * 5;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(p.x, p.y); ctx.stroke();
      }
      /* soft tail, then a bright head: reads as a spark, not a dash */
      ctx.globalAlpha = al * 0.42;
      ctx.strokeStyle = p.c;
      ctx.lineWidth = p.w * 0.9;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(p.x, p.y); ctx.stroke();

      ctx.globalAlpha = al;
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.w * 0.8, 0, 6.2832);
      ctx.fill();
    }

    for (i = 0; i < shooters.length; i++) {
      var sh = shooters[i];
      var k3 = 1 - sh.life / sh.max;
      ctx.globalAlpha = 0.55 * k3;
      ctx.strokeStyle = '#fff2da';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sh.x - sh.vx * 0.09, sh.y - sh.vy * 0.09);
      ctx.lineTo(sh.x, sh.y);
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
  }

  var lastT = 0;
  var tickAcc = 0;

  function frame(t) {
    if (!lastT) lastT = t;
    var dt = Math.min(0.05, (t - lastT) / 1000);
    lastT = t;

    tickAcc += dt;
    if (tickAcc > 0.18) { tickAcc = 0; tick(); }

    step(dt, t / 1000);
    draw(t / 1000);
    window.requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------------ *
   *  scenes
   * ------------------------------------------------------------------ */

  var scenes = {
    count: document.getElementById('scene-count'),
    wish: document.getElementById('scene-wish'),
    msg: document.getElementById('scene-msg')
  };
  var stage = 'count';

  function show(name) {
    stage = name;
    for (var k in scenes) {
      var on = (k === name);
      scenes[k].classList.toggle('is-on', on);
      scenes[k].setAttribute('aria-hidden', on ? 'false' : 'true');
    }
  }

  /* ---------------- countdown ---------------- */

  var elD = document.getElementById('n-d');
  var elH = document.getElementById('n-h');
  var elM = document.getElementById('n-m');
  var elS = document.getElementById('n-s');
  var uD = document.getElementById('u-d');

  function setNum(el, v) {
    var s = pad2(v);
    if (el.textContent === s) return;
    el.textContent = s;
    if (reduceMotion) return;
    el.classList.remove('tick');
    void el.offsetWidth;
    el.classList.add('tick');
  }

  function tick() {
    var left = MIDNIGHT - Date.now();
    if (left <= 0) {
      if (stage === 'count') startWish(true);
      return;
    }
    if (stage !== 'count') return;
    var total = Math.floor(left / 1000);
    var d = Math.floor(total / 86400);
    var h = Math.floor((total % 86400) / 3600);
    var m = Math.floor((total % 3600) / 60);
    var sec = total % 60;
    if (d > 0) { uD.hidden = false; setNum(elD, d); }
    setNum(elH, h);
    setNum(elM, m);
    setNum(elS, sec);
  }

  /* ---------------- wish / candle ---------------- */

  var candleWrap = document.getElementById('candleWrap');
  var candleBtn = document.getElementById('candleBtn');
  var micBtn = document.getElementById('micBtn');
  var wishSub = document.getElementById('wishSub');
  var blown = false;
  var autoRevealTimer = null;
  var micTimer = null;

  function startWish(atMidnight) {
    show('wish');
    fireMode = 2;
    celebrateUntil = performance.now() / 1000 + (atMidnight ? 11 : 5);
    nextBurst = 0.15;
    clearTimeout(autoRevealTimer);
    autoRevealTimer = setTimeout(function () {
      if (stage === 'wish' && !blown) extinguish('auto');
    }, 24000);
  }

  function extinguish() {
    if (blown) return;
    blown = true;
    clearTimeout(autoRevealTimer);
    stopMic();
    candleWrap.classList.add('out');
    fireMode = 2;
    celebrateUntil = performance.now() / 1000 + 9;
    nextBurst = 0;
    setTimeout(reveal, 950);
  }

  candleBtn.addEventListener('click', function () { extinguish(); });

  /* ---------------- microphone ---------------- */

  var audioCtx = null, stream = null, micOn = false;

  function stopMic() {
    micOn = false;
    clearTimeout(micTimer);
    micBtn.classList.remove('listening');
    micBtn.textContent = 'انفخي في المايك';
    if (stream) {
      stream.getTracks().forEach(function (tr) { try { tr.stop(); } catch (e) {} });
      stream = null;
    }
    if (audioCtx) {
      try { audioCtx.close(); } catch (e) {}
      audioCtx = null;
    }
  }

  function micProblem(text) {
    micOn = false;
    micBtn.classList.remove('listening');
    micBtn.textContent = 'انفخي في المايك';
    wishSub.textContent = text;
  }

  micBtn.addEventListener('click', function () {
    if (blown) return;
    if (micOn) { stopMic(); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      micProblem('مفيش مايك هنا. دوسي على الشمعة');
      return;
    }
    var guard = setTimeout(function () {
      if (!micOn && !blown) micProblem('لو المايك مش راضي يشتغل، دوسي على الشمعة');
    }, 9000);

    navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
    }).then(function (st) {
      clearTimeout(guard);
      stream = st;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { micProblem('دوسي على الشمعة'); return; }
      audioCtx = new AC();
      var src = audioCtx.createMediaStreamSource(st);
      var an = audioCtx.createAnalyser();
      an.fftSize = 1024;
      an.smoothingTimeConstant = 0.55;
      src.connect(an);
      var data = new Uint8Array(an.frequencyBinCount);
      if (audioCtx.state === 'suspended') { try { audioCtx.resume(); } catch (e) {} }

      micOn = true;
      micBtn.classList.add('listening');
      micBtn.textContent = 'انفخي دلوقتي';
      wishSub.textContent = 'قرّبي الموبايل وانفخي';

      var hist = [];
      (function listen() {
        if (!micOn) return;
        an.getByteFrequencyData(data);
        var lo = 0, k;
        for (k = 1; k < 26; k++) lo += data[k];
        lo = lo / 25;
        hist.push(lo);
        if (hist.length > 9) hist.shift();
        var avg = 0;
        for (k = 0; k < hist.length; k++) avg += hist[k];
        avg = avg / hist.length;
        if (avg > 58 && hist.length >= 5) { extinguish(); return; }
        window.requestAnimationFrame(listen);
      })();

      micTimer = setTimeout(function () {
        if (micOn && !blown) wishSub.textContent = 'لسه مش سامعك… دوسي على الشمعة لو حبيتي';
      }, 9000);
    }).catch(function () {
      clearTimeout(guard);
      micProblem('مش عارف أوصل للمايك. دوسي على الشمعة');
    });
  });

  /* ---------------- message ---------------- */

  var msgEl = document.getElementById('msg');
  var embersEl = document.getElementById('embers');
  var revealed = false;

  function buildMessage() {
    var words = MESSAGE.split(' ');
    var html = '';
    for (var i = 0; i < words.length; i++) {
      var delay = reduceMotion ? 0 : (0.18 + i * 0.075);
      html += '<span class="w" style="animation-delay:' + delay.toFixed(3) + 's">' + words[i] + '</span>' + (i < words.length - 1 ? ' ' : '');
    }
    msgEl.innerHTML = html;
  }

  function spawnEmbers() {
    if (reduceMotion) return;
    embersEl.innerHTML = '';
    var i, el;
    for (i = 0; i < 8; i++) {
      el = document.createElement('i');
      el.className = 'dot';
      el.style.left = (6 + Math.random() * 88).toFixed(1) + '%';
      el.style.animationDuration = (11 + Math.random() * 8).toFixed(1) + 's';
      el.style.animationDelay = (Math.random() * 9).toFixed(1) + 's';
      el.style.setProperty('--dx', (Math.random() * 90 - 45).toFixed(0) + 'px');
      embersEl.appendChild(el);
    }
    for (i = 0; i < 7; i++) {
      el = document.createElement('i');
      el.textContent = '♡';
      el.style.left = (5 + Math.random() * 90).toFixed(1) + '%';
      el.style.fontSize = (9 + Math.random() * 7).toFixed(0) + 'px';
      el.style.color = Math.random() < 0.5 ? 'rgba(233,192,138,.9)' : 'rgba(229,164,159,.85)';
      el.style.animationDuration = (13 + Math.random() * 9).toFixed(1) + 's';
      el.style.animationDelay = (Math.random() * 11).toFixed(1) + 's';
      el.style.setProperty('--dx', (Math.random() * 110 - 55).toFixed(0) + 'px');
      embersEl.appendChild(el);
    }
  }

  function reveal() {
    if (revealed) return;
    revealed = true;
    show('msg');
    buildMessage();
    spawnEmbers();
    fireMode = 2;
    celebrateUntil = performance.now() / 1000 + 10;
    nextBurst = 0;
    burst(W * 0.5, H * 0.16);
    burst(W * 0.24, H * 0.1);
  }

  document.getElementById('again').addEventListener('click', function () {
    buildMessage();
    fireMode = 2;
    celebrateUntil = performance.now() / 1000 + 8;
    nextBurst = 0;
    burst(W * 0.5, H * 0.15);
    burst(W * 0.76, H * 0.1);
  });

  document.getElementById('peek').addEventListener('click', function () {
    clearTimeout(autoRevealTimer);
    stopMic();
    if (stage === 'wish') { extinguish(); return; }
    show('wish');
    fireMode = 1;
    nextBurst = 1.2;
    autoRevealTimer = setTimeout(function () {
      if (stage === 'wish' && !blown) extinguish();
    }, 24000);
  });

  /* ---------------- boot ---------------- */

  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', function () { setTimeout(resize, 220); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });

  resize();
  window.requestAnimationFrame(frame);

  /* a few slow embers from the first second, so the page is alive before the reveal */
  if (!reduceMotion) {
    for (var e = 0; e < 5; e++) {
      var em = document.createElement('i');
      em.className = 'dot';
      em.style.left = (8 + Math.random() * 84).toFixed(1) + '%';
      em.style.opacity = '.0';
      em.style.animationDuration = (16 + Math.random() * 10).toFixed(1) + 's';
      em.style.animationDelay = (Math.random() * 14).toFixed(1) + 's';
      em.style.setProperty('--dx', (Math.random() * 70 - 35).toFixed(0) + 'px');
      em.style.filter = 'blur(.4px)';
      em.style.transform = 'scale(.8)';
      embersEl.appendChild(em);
    }
  }

  if (Date.now() >= MIDNIGHT) {
    startWish(false);
  } else {
    show('count');
    tick();
  }
})();
