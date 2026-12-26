/* Zero Tales 3D layer: extruded tilting mark, depth particle field, tilt poster, parallax ghosts.
   No libraries. Everything is skipped or frozen under prefers-reduced-motion. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* pointer, shared */
  var px = 0, py = 0, spx = 0, spy = 0;
  addEventListener('pointermove', function (e) {
    px = (e.clientX / innerWidth - 0.5) * 2;
    py = (e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });

  /* ---------- 1. the mark as a solid object ---------- */
  var mark = document.getElementById('mark');
  var stage = null;
  if (mark && mark.querySelector('svg')) {
    var front = mark.querySelector('svg');
    var grp = document.createElementNS(NS, 'g');
    grp.id = 'hAll';
    while (front.firstChild) grp.appendChild(front.firstChild);
    front.appendChild(grp);

    stage = document.createElement('div');
    stage.className = 'st';
    var floor = document.createElement('div'); floor.className = 'floor';
    var r1 = document.createElement('div'); r1.className = 'ring r1';
    var r2 = document.createElement('div'); r2.className = 'ring r2';
    stage.appendChild(floor); stage.appendChild(r1);

    var LAYERS = window.innerWidth < 820 ? 7 : 11, STEP = window.innerWidth < 820 ? 4 : 5;
    for (var i = LAYERS; i >= 1; i--) {
      var s = document.createElementNS(NS, 'svg');
      s.setAttribute('viewBox', '0 0 700 700');
      s.setAttribute('aria-hidden', 'true');
      s.setAttribute('focusable', 'false');
      s.setAttribute('class', 'ex ' + (i > LAYERS * 0.66 ? 'e1' : i > LAYERS * 0.33 ? 'e2' : 'e3'));
      s.style.transform = 'translateZ(' + (-i * STEP) + 'px)';
      var u = document.createElementNS(NS, 'use');
      u.setAttribute('href', '#hAll');
      s.appendChild(u);
      stage.appendChild(s);
    }
    front.style.transform = 'translateZ(6px)';
    mark.insertBefore(stage, front);
    stage.appendChild(front);
    stage.appendChild(r2);

    var rx = 8, ry = -14, vis = true, raf = 0;
    var apply = function (t) {
      var sc = clamp(scrollY / (innerHeight * 0.9), 0, 1);
      var idle = reduce ? 0 : 1;
      var tY = spx * 24 + Math.sin(t / 2300) * 7 * idle - 14 + sc * 34;
      var tX = -spy * 16 + Math.cos(t / 2700) * 4 * idle + 8 - sc * 6;
      ry += (tY - ry) * 0.08; rx += (tX - rx) * 0.08;
      stage.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { vis = en[0].isIntersecting; }, { threshold: 0 }).observe(mark);
    }
    if (reduce) { apply(0); ry = -14; rx = 8; stage.style.transform = 'rotateX(8deg) rotateY(-14deg)'; }
  }

  /* ---------- 2. depth particle field in the hero ---------- */
  var hero = document.querySelector('.hero');
  var cv = null, cx2 = null, W = 0, H = 0, dpr = 1, P = [], heroVis = true, lastY = scrollY, boost = 0;
  if (hero && !reduce) {
    cv = document.createElement('canvas');
    cv.className = 'field';
    cv.setAttribute('aria-hidden', 'true');
    hero.insertBefore(cv, hero.firstChild);
    cx2 = cv.getContext('2d');
    var N = innerWidth < 820 ? 55 : 120;
    var COL = ['217,86,58', '238,143,120', '248,249,250', '248,249,250'];
    for (var k = 0; k < N; k++) P.push({ x: (Math.random() * 2 - 1) * 1.6, y: (Math.random() * 2 - 1) * 1.2, z: Math.random() * 0.98 + 0.02, c: COL[(Math.random() * COL.length) | 0], r: 1.2 + Math.random() * 2.6 });
    var size = function () {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      var b = hero.getBoundingClientRect();
      W = b.width; H = b.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cx2.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size(); addEventListener('resize', size);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { heroVis = en[0].isIntersecting; }, { threshold: 0 }).observe(hero);
    }
  }
  var lastT = 0;
  var drawField = function (t) {
    if (!cx2 || !heroVis) return;
    var dt = Math.min(0.05, (t - lastT) / 1000 || 0.016);
    var dy = Math.abs(scrollY - lastY); lastY = scrollY;
    boost += (Math.min(dy * 0.02, 1.2) - boost) * 0.1;
    var speed = 0.045 + boost * 0.5;
    cx2.clearRect(0, 0, W, H);
    var f = Math.min(W, H) * 0.62;
    var ox = W * 0.62 + spx * 36, oy = H * 0.5 + spy * 22;
    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      p.z -= speed * dt;
      if (p.z < 0.02) { p.z = 1; p.x = (Math.random() * 2 - 1) * 1.6; p.y = (Math.random() * 2 - 1) * 1.2; }
      var sx = ox + (p.x / p.z) * f * 0.5, sy = oy + (p.y / p.z) * f * 0.5;
      if (sx < -20 || sx > W + 20 || sy < -20 || sy > H + 20) continue;
      var a = Math.min(1, (1 - p.z) * 1.6) * (p.z < 0.12 ? p.z / 0.12 : 1) * 0.8;
      cx2.fillStyle = 'rgba(' + p.c + ',' + a.toFixed(3) + ')';
      cx2.beginPath(); cx2.arc(sx, sy, p.r * (0.35 + (1 - p.z) * 2.2), 0, 6.2832); cx2.fill();
    }
  };

  /* ---------- 3. tilt + glare on the live brief poster ---------- */
  var poster = document.getElementById('poster');
  if (poster && fine && !reduce) {
    poster.setAttribute('data-tilt', '');
    if (getComputedStyle(poster).position === 'static') poster.style.position = 'relative';
    poster.addEventListener('pointermove', function (e) {
      var b = poster.getBoundingClientRect();
      var x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
      poster.classList.add('on');
      poster.style.setProperty('--gx', (x * 100) + '%'); poster.style.setProperty('--gy', (y * 100) + '%');
      poster.style.transform = 'perspective(900px) rotateY(' + ((x - 0.5) * 14).toFixed(2) + 'deg) rotateX(' + ((0.5 - y) * 12).toFixed(2) + 'deg) translateZ(10px)';
    });
    poster.addEventListener('pointerleave', function () { poster.classList.remove('on'); poster.style.transform = ''; });
  }

  /* ---------- 4. ghost marks drifting in depth behind dark sections ---------- */
  var ghosts = [];
  if (!reduce) {
    [['answer', 'left'], ['handover', 'right'], ['legacy', 'left']].forEach(function (d) {
      var sec = document.getElementById(d[0]);
      if (!sec || !document.getElementById('zt')) return;
      if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
      sec.style.isolation = 'isolate';
      sec.style.overflowX = 'clip';
      var g = document.createElement('div');
      g.className = 'd3g'; g.setAttribute('aria-hidden', 'true');
      g.style[d[1]] = '2%'; g.style.top = '8%';
      g.innerHTML = '<svg viewBox="0 0 700 700"><use href="#zt"/></svg>';
      g.style.zIndex = '-1';
      sec.appendChild(g);
      ghosts.push({ sec: sec, g: g, dir: d[1] === 'left' ? 1 : -1 });
    });
  }
  var driftGhosts = function () {
    for (var i = 0; i < ghosts.length; i++) {
      var o = ghosts[i], b = o.sec.getBoundingClientRect();
      if (b.bottom < -200 || b.top > innerHeight + 200) continue;
      var p = clamp((innerHeight - b.top) / (innerHeight + b.height), 0, 1) - 0.5;
      o.g.style.transform = 'perspective(900px) translate3d(0,' + (p * -120).toFixed(1) + 'px,' + (p * 80).toFixed(1) + 'px) rotateY(' + (o.dir * p * 38).toFixed(1) + 'deg) rotateX(' + (p * 14).toFixed(1) + 'deg)';
    }
  };

  /* ---------- one loop for all of it ---------- */
  var running = true;
  var loop = function (t) {
    spx += (px - spx) * 0.07; spy += (py - spy) * 0.07;
    if (stage && !reduce && vis) apply(t);
    drawField(t); lastT = t;
    if (ghosts.length) driftGhosts();
    if (running) requestAnimationFrame(loop);
  };
  if (!reduce) {
    requestAnimationFrame(loop);
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running) requestAnimationFrame(loop);
    });
  }
})();
