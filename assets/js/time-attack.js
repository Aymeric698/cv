/*
 * time-attack.js - Mini-jeu "F1 TIME ATTACK" (ajout isole, facultatif)
 * - Ne modifie aucune fonctionnalite existante du CV.
 * - Canvas 2D natif, sans dependance, boucle active uniquement pendant la course.
 * - Clavier (fleches / ZQSD / WASD) + commandes tactiles.
 * - Record personnel conserve en localStorage (avec repli si indisponible).
 * - Respecte prefers-reduced-motion et la visibilite de l'onglet.
 * - Enrichit aussi le widget de suivi .gp-progress sans toucher a grand-prix.js.
 */
(function () {
  "use strict";

  var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* =====================================================================
   * 1. Enrichissement du suivi de circuit existant (ajouts uniquement)
   * ===================================================================== */
  (function enhanceTracking() {
    var widget = document.querySelector(".gp-progress");
    var svg = document.querySelector(".gp-progress__svg");
    if (!widget || !svg) { return; }

    var NS = "http://www.w3.org/2000/svg";
    var fill = svg.querySelector(".gp-progress__track-fill");
    var halo = svg.querySelector(".gp-progress__halo");

    // Le halo est deja present dans le HTML ; on le cree seulement si besoin.
    if (fill && !halo) {
      halo = document.createElementNS(NS, "path");
      halo.setAttribute("class", "gp-progress__halo");
      halo.setAttribute("d", fill.getAttribute("d") || "");
      svg.insertBefore(halo, fill);
    }

    // Pastilles d'etapes : 6 points repartis sur le tracé.
    var checkpoints = [];
    if (fill && typeof fill.getTotalLength === "function") {
      var len = fill.getTotalLength();
      for (var i = 0; i < 6; i += 1) {
        var pt = fill.getPointAtLength(len * (i / 6));
        var dot = document.createElementNS(NS, "circle");
        dot.setAttribute("class", "gp-progress__cp");
        dot.setAttribute("cx", pt.x.toFixed(1));
        dot.setAttribute("cy", pt.y.toFixed(1));
        dot.setAttribute("r", "2.1");
        svg.appendChild(dot);
        checkpoints.push(dot);
      }
    }

    var stepLabel = document.querySelector(".gp-progress__step");
    var lastStep = -1;

    function refresh() {
      var text = (document.querySelector(".gp-progress__pct") || {}).textContent || "0 %";
      var pct = parseInt(text, 10);
      if (isNaN(pct)) { pct = 0; }
      var step = Math.min(6, Math.floor(pct / 100 * 6) + (pct >= 100 ? 0 : 1));

      for (var i = 0; i < checkpoints.length; i += 1) {
        checkpoints[i].classList.toggle("is-done", pct >= (i / 6) * 100 - 1);
      }
      if (stepLabel) { stepLabel.textContent = "S" + Math.max(1, step); }

      // Flash discret a chaque nouvelle etape.
      if (step !== lastStep) {
        if (lastStep !== -1 && !reduce) {
          widget.classList.remove("is-step");
          void widget.offsetWidth;
          widget.classList.add("is-step");
          window.setTimeout(function () { widget.classList.remove("is-step"); }, 420);
        }
        lastStep = step;
      }
    }

    window.addEventListener("scroll", refresh, { passive: true });
    window.addEventListener("resize", refresh);
    refresh();
  })();

  /* =====================================================================
   * 2. Mini-jeu F1 TIME ATTACK
   * ===================================================================== */
  var launch = document.getElementById("ta-launch");
  var modal = document.getElementById("ta-modal");
  if (!launch || !modal) { return; }

  var panel = modal.querySelector(".ta-modal__panel");
  var canvas = document.getElementById("ta-canvas");
  var ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;
  var closeBtn = document.getElementById("ta-close");
  var screens = {
    start: document.getElementById("ta-screen-start"),
    pause: document.getElementById("ta-screen-pause"),
    result: document.getElementById("ta-screen-result")
  };
  var hud = {
    time: document.getElementById("ta-time"),
    cp: document.getElementById("ta-cp"),
    pen: document.getElementById("ta-pen"),
    best: document.getElementById("ta-best")
  };
  var resultTime = document.getElementById("ta-result-time");
  var resultBest = document.getElementById("ta-result-best");
  var resultNote = document.getElementById("ta-result-note");
  var startBest = document.getElementById("ta-start-best");
  var live = document.getElementById("ta-live");
  var pauseBtn = document.getElementById("ta-pause");
  var padButtons = Array.prototype.slice.call(modal.querySelectorAll(".ta-pad button"));
  var startBtn = document.getElementById("ta-start");
  var restartBtn = document.getElementById("ta-restart");
  var resumeBtn = document.getElementById("ta-resume");
  var againBtn = document.getElementById("ta-again");
  var startAgainBtn = document.getElementById("ta-start-again");

  if (!ctx || !panel) { return; }

  var W = canvas.width;   // 640
  var H = canvas.height;  // 400

  /* ---------- Circuit ---------- */
  var nodes = [
    [118, 296], [78, 238], [86, 152], [146, 92], [246, 70], [344, 92],
    [424, 62], [536, 92], [556, 172], [506, 244], [418, 250],
    [356, 322], [248, 342], [168, 330]
  ];
  var TRACK_W = 44;
  var segs = [];
  var totalLen = 0;
  for (var n = 0; n < nodes.length; n += 1) {
    var a = nodes[n];
    var b = nodes[(n + 1) % nodes.length];
    var dx = b[0] - a[0];
    var dy = b[1] - a[1];
    var l = Math.sqrt(dx * dx + dy * dy);
    segs.push({ ax: a[0], ay: a[1], bx: b[0], by: b[1], dx: dx, dy: dy, len: l, at: totalLen });
    totalLen += l;
  }

  function pointAt(fraction) {
    var f = ((fraction % 1) + 1) % 1;
    var d = f * totalLen;
    for (var i = 0; i < segs.length; i += 1) {
      var s = segs[i];
      if (d <= s.at + s.len || i === segs.length - 1) {
        var t = s.len ? (d - s.at) / s.len : 0;
        var nx = -s.dy / s.len;
        var ny = s.dx / s.len;
        return { x: s.ax + s.dx * t, y: s.ay + s.dy * t, nx: nx, ny: ny, angle: Math.atan2(s.dy, s.dx) };
      }
    }
    return { x: nodes[0][0], y: nodes[0][1], nx: 0, ny: -1, angle: 0 };
  }

  var CP_COUNT = 8;
  var checkpoints = [];
  for (var c = 0; c < CP_COUNT; c += 1) {
    checkpoints.push(pointAt(c / CP_COUNT));
  }

  var obstacles = [];
  var obstaclesDef = [
    [0.16, 12], [0.30, -13], [0.47, 10], [0.62, -11], [0.79, 12], [0.91, -9]
  ];
  for (var o = 0; o < obstaclesDef.length; o += 1) {
    var p = pointAt(obstaclesDef[o][0]);
    var off = obstaclesDef[o][1];
    obstacles.push({ x: p.x + p.nx * off, y: p.y + p.ny * off, r: 8, cool: 0 });
  }

  /* ---------- Piste pre-rendue (performances) ---------- */
  var trackLayer = document.createElement("canvas");
  trackLayer.width = W;
  trackLayer.height = H;
  var tctx = trackLayer.getContext("2d");

  function strokeCircuit(c, width, color) {
    c.beginPath();
    c.moveTo(nodes[0][0], nodes[0][1]);
    for (var i = 1; i < nodes.length; i += 1) { c.lineTo(nodes[i][0], nodes[i][1]); }
    c.closePath();
    c.lineJoin = "round";
    c.lineCap = "round";
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke();
  }
  strokeCircuit(tctx, TRACK_W + 10, "#101216");
  strokeCircuit(tctx, TRACK_W + 4, "#3a3d44");
  strokeCircuit(tctx, TRACK_W, "#22252b");
  tctx.setLineDash([9, 13]);
  strokeCircuit(tctx, 1.5, "rgba(255,255,255,0.16)");
  tctx.setLineDash([]);

  // Kerbs (damier discret) sur deux virages.
  function drawKerbs(fraction, count) {
    for (var k = 0; k < count; k += 1) {
      var q = pointAt(fraction + k * 0.012);
      tctx.save();
      tctx.translate(q.x + q.nx * (TRACK_W / 2 - 3), q.y + q.ny * (TRACK_W / 2 - 3));
      tctx.rotate(q.angle);
      tctx.fillStyle = k % 2 ? "#e10600" : "#e9e9e9";
      tctx.fillRect(-4, -3, 8, 6);
      tctx.restore();
    }
  }
  drawKerbs(0.20, 6);
  drawKerbs(0.68, 6);

  // Ligne de depart/arrivee en damier.
  var start = pointAt(0);
  tctx.save();
  tctx.translate(start.x, start.y);
  tctx.rotate(start.angle);
  for (var gx = -TRACK_W / 2; gx < TRACK_W / 2; gx += 6) {
    for (var gy = -4; gy < 4; gy += 4) {
      tctx.fillStyle = ((Math.round(gx / 6) + Math.round(gy / 4)) % 2) ? "#f2f2f2" : "#141414";
      tctx.fillRect(gx, gy, 6, 4);
    }
  }
  tctx.restore();

  /* ---------- Etat du jeu ---------- */
  var state = "start"; // start | countdown | playing | paused | finished
  var car = { x: start.x, y: start.y, angle: start.angle + Math.PI, speed: 0 };
  var keys = Object.create(null);
  var cpIndex = 1;
  var elapsed = 0;
  var penalties = 0;
  var raceStart = 0;
  var lastFrame = 0;
  var countdownEnd = 0;
  var rafId = 0;
  var flash = 0;
  var storedBest = loadBest();

  function loadBest() {
    try {
      var v = window.localStorage.getItem("ta-best-time");
      var n = parseInt(v, 10);
      return isNaN(n) || n <= 0 ? null : n;
    } catch (e) { return null; }
  }
  function saveBest(ms) {
    try { window.localStorage.setItem("ta-best-time", String(Math.round(ms))); } catch (e) { /* mode prive */ }
  }
  function formatTime(ms) {
    var total = Math.max(0, Math.round(ms));
    var m = Math.floor(total / 60000);
    var s = Math.floor((total % 60000) / 1000);
    var milli = total % 1000;
    return (m ? m + ":" + (s < 10 ? "0" : "") + s : String(s)) + "." + String(milli).padStart(3, "0");
  }
  function say(msg) { if (live) { live.textContent = msg; } }

  function showScreen(name) {
    Object.keys(screens).forEach(function (k) {
      if (screens[k]) { screens[k].classList.toggle("is-active", k === name); }
    });
  }
  function updateHud() {
    if (hud.time) { hud.time.textContent = formatTime(elapsed + penalties * 1000); }
    if (hud.cp) { hud.cp.textContent = Math.min(cpIndex, CP_COUNT) + "/" + CP_COUNT; }
    if (hud.pen) { hud.pen.textContent = penalties ? "+" + penalties + " s" : "0"; }
    if (hud.best) { hud.best.textContent = storedBest ? formatTime(storedBest) : "—"; }
    if (startBest) { startBest.textContent = storedBest ? formatTime(storedBest) : "—"; }
    if (pauseBtn) { pauseBtn.textContent = state === "paused" ? "Reprendre" : "Pause"; }
  }

  /* ---------- Rendu ---------- */
  function drawCar(c, x, y, angle, alpha) {
    c.save();
    c.globalAlpha = alpha === undefined ? 1 : alpha;
    c.translate(x, y);
    c.rotate(angle);
    // roues
    c.fillStyle = "#0b0c0e";
    c.fillRect(-8, -12, 10, 5);
    c.fillRect(-8, 7, 10, 5);
    c.fillRect(4, -11, 8, 4);
    c.fillRect(4, 7, 8, 4);
    // monoplace
    c.fillStyle = "#e10600";
    c.beginPath();
    c.moveTo(15, 0); c.lineTo(4, -5); c.lineTo(-8, -6);
    c.lineTo(-10, 0); c.lineTo(-8, 6); c.lineTo(4, 5);
    c.closePath(); c.fill();
    c.fillStyle = "#ffb400";
    c.fillRect(-4, -4, 5, 8);
    c.fillStyle = "#111318";
    c.fillRect(-3, -3, 3, 6);
    c.restore();
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#0d0f12";
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(trackLayer, 0, 0);

    // Prochain point de contrôle.
    var target = checkpoints[cpIndex % CP_COUNT];
    ctx.save();
    ctx.strokeStyle = "#ffb400";
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(target.x, target.y, 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Points de contrôle deja passes.
    for (var i = 0; i < cpIndex; i += 1) {
      var cc = checkpoints[i % CP_COUNT];
      ctx.fillStyle = "rgba(109,255,138,0.55)";
      ctx.beginPath();
      ctx.arc(cc.x, cc.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Obstacles (cônes).
    for (var o = 0; o < obstacles.length; o += 1) {
      var ob = obstacles[o];
      ctx.fillStyle = ob.cool > 0 ? "#ffd27a" : "#ff7a18";
      ctx.beginPath();
      ctx.moveTo(ob.x, ob.y - ob.r);
      ctx.lineTo(ob.x + ob.r, ob.y + ob.r);
      ctx.lineTo(ob.x - ob.r, ob.y + ob.r);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#f2f2f2";
      ctx.fillRect(ob.x - 5, ob.y + 1, 10, 2);
    }

    if (flash > 0) {
      ctx.fillStyle = "rgba(225,6,0," + Math.min(0.35, flash * 0.05) + ")";
      ctx.fillRect(0, 0, W, H);
    }

    drawCar(ctx, car.x, car.y, car.angle, 1);

    if (state === "countdown") {
      var remain = countdownEnd - performance.now();
      var label = remain > 2000 ? "3" : remain > 1000 ? "2" : remain > 0 ? "1" : "GO";
      ctx.save();
      ctx.fillStyle = "rgba(6,7,9,0.55)";
      ctx.fillRect(0, H / 2 - 40, W, 80);
      ctx.fillStyle = label === "GO" ? "#6dff8a" : "#ffb400";
      ctx.font = "800 56px 'Titillium Web', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, W / 2, H / 2);
      ctx.restore();
    }
  }

  /* ---------- Physique et boucle ---------- */
  function distToTrack(x, y) {
    var best = Infinity;
    for (var i = 0; i < segs.length; i += 1) {
      var s = segs[i];
      var t = s.len ? ((x - s.ax) * s.dx + (y - s.ay) * s.dy) / (s.len * s.len) : 0;
      t = Math.max(0, Math.min(1, t));
      var px = s.ax + s.dx * t;
      var py = s.ay + s.dy * t;
      var d = Math.sqrt((x - px) * (x - px) + (y - py) * (y - py));
      if (d < best) { best = d; }
    }
    return best;
  }

  function step(dt) {
    var accel = 0;
    var steer = 0;
    if (keys.up) { accel += 1; }
    if (keys.down) { accel -= 1; }
    if (keys.left) { steer -= 1; }
    if (keys.right) { steer += 1; }

    var off = distToTrack(car.x, car.y) > (TRACK_W / 2 - 5);
    var maxSpeed = off ? 1.7 : 4.4;

    if (accel > 0) { car.speed += 0.09 * dt; }
    else if (accel < 0) { car.speed -= 0.13 * dt; }
    else { car.speed *= Math.pow(0.986, dt); }
    if (off) { car.speed *= Math.pow(0.94, dt); }
    car.speed = Math.max(-1.4, Math.min(maxSpeed, car.speed));

    if (steer) {
      var grip = Math.min(1, Math.abs(car.speed) / 1.6);
      car.angle += steer * 0.055 * grip * (car.speed < 0 ? -1 : 1) * dt;
    }
    car.x += Math.cos(car.angle) * car.speed * dt;
    car.y += Math.sin(car.angle) * car.speed * dt;

    // Limites du canvas.
    if (car.x < 12 || car.x > W - 12) { car.x = Math.max(12, Math.min(W - 12, car.x)); car.speed *= 0.4; }
    if (car.y < 12 || car.y > H - 12) { car.y = Math.max(12, Math.min(H - 12, car.y)); car.speed *= 0.4; }

    // Obstacles.
    for (var i = 0; i < obstacles.length; i += 1) {
      var ob = obstacles[i];
      if (ob.cool > 0) { ob.cool -= dt; }
      var d = Math.sqrt((car.x - ob.x) * (car.x - ob.x) + (car.y - ob.y) * (car.y - ob.y));
      if (d < ob.r + 9 && ob.cool <= 0) {
        penalties += 1;
        ob.cool = 90;
        car.speed = -0.6;
        flash = 8;
        say("Collision : +1 seconde de pénalité.");
      }
    }
    if (flash > 0) { flash -= dt; }

    // Points de contrôle.
    var target = checkpoints[cpIndex % CP_COUNT];
    var dc = Math.sqrt((car.x - target.x) * (car.x - target.x) + (car.y - target.y) * (car.y - target.y));
    if (dc < 20) {
      cpIndex += 1;
      if (cpIndex > CP_COUNT) {
        finishRace();
        return;
      }
      say("Point de contrôle " + (cpIndex - 1) + " sur " + CP_COUNT + ".");
    }
  }

  function loop(now) {
    if (state !== "playing" && state !== "countdown") { return; }
    var dt = lastFrame ? Math.min(50, now - lastFrame) / 16.6667 : 1;
    lastFrame = now;

    if (state === "countdown") {
      if (now >= countdownEnd) {
        state = "playing";
        raceStart = now;
        elapsed = 0;
        say("Feu vert ! Chronomètre lancé.");
      }
      // Compte a rebours : rendu seul, pas de physique.
    } else {
      // Chrono horloge : exact même si les images sont limitées.
      elapsed = Math.max(0, now - raceStart);
      step(dt);
    }
    updateHud();
    render();
    if (state === "playing" || state === "countdown") {
      rafId = window.requestAnimationFrame(loop);
    }
  }

  function startLoop() {
    lastFrame = 0;
    window.cancelAnimationFrame(rafId);
    rafId = window.requestAnimationFrame(loop);
  }

  /* ---------- Controle de la partie ---------- */
  function resetRace() {
    car.x = start.x;
    car.y = start.y;
    car.angle = start.angle + Math.PI;
    car.speed = 0;
    cpIndex = 1;
    elapsed = 0;
    raceStart = 0;
    penalties = 0;
    flash = 0;
    for (var i = 0; i < obstacles.length; i += 1) { obstacles[i].cool = 0; }
    for (var k in keys) { keys[k] = false; }
    padButtons.forEach(function (b) { b.classList.remove("is-pressed"); });
    updateHud();
  }

  function beginRace() {
    resetRace();
    showScreen(null);
    state = "countdown";
    countdownEnd = performance.now() + (reduce ? 350 : 3000);
    say("Feux de départ : la course commence.");
    startLoop();
    if (pauseBtn) { pauseBtn.focus(); }
  }

  function finishRace() {
    state = "finished";
    window.cancelAnimationFrame(rafId);
    var final = elapsed + penalties * 1000;
    var isRecord = !storedBest || final < storedBest;
    if (isRecord) { storedBest = final; saveBest(final); }
    if (resultTime) { resultTime.textContent = formatTime(final); }
    if (resultBest) { resultBest.textContent = formatTime(storedBest); }
    if (resultNote) {
      resultNote.textContent = isRecord
        ? "Nouveau record personnel !"
        : "Record à battre : " + formatTime(storedBest) + ".";
    }
    say("Course terminée en " + formatTime(final) + (isRecord ? ", nouveau record." : "."));
    updateHud();
    render();
    showScreen("result");
    if (againBtn) { againBtn.focus(); }
  }

  function pauseRace() {
    if (state !== "playing" && state !== "countdown") { return; }
    state = "paused";
    window.cancelAnimationFrame(rafId);
    for (var k in keys) { keys[k] = false; }
    padButtons.forEach(function (b) { b.classList.remove("is-pressed"); });
    updateHud();
    showScreen("pause");
    say("Course en pause.");
    if (resumeBtn) { resumeBtn.focus(); }
  }

  function resumeRace() {
    if (state !== "paused") { return; }
    showScreen(null);
    state = "playing";
    raceStart = performance.now() - elapsed;
    say("Course reprise.");
    startLoop();
    if (pauseBtn) { pauseBtn.focus(); }
  }

  /* ---------- Ouverture / fermeture de la modale ---------- */
  var focusBefore = null;
  var blocked = [];

  function blockBackground(on) {
    var children = Array.prototype.slice.call(document.body.children);
    children.forEach(function (el) {
      if (el === modal) { return; }
      if (on) {
        if (!el.hasAttribute("data-ta-blocked")) {
          el.setAttribute("data-ta-blocked", "");
          el.setAttribute("aria-hidden", "true");
        }
        if ("inert" in el) { el.inert = true; }
      } else {
        if (el.hasAttribute("data-ta-blocked")) {
          el.removeAttribute("data-ta-blocked");
          el.removeAttribute("aria-hidden");
        }
        if ("inert" in el) { el.inert = false; }
      }
    });
    blocked = on ? children.filter(function (el) { return el !== modal; }) : [];
  }

  function openModal() {
    focusBefore = document.activeElement;
    modal.hidden = false;
    blockBackground(true);
    // Volontairement aucun verrou du scroll : la position du CV est préservée à l'identique.
    showScreen("start");
    updateHud();
    state = "start";
    render();
    if (startBtn) { startBtn.focus(); }
    say("Mini-jeu F1 Time Attack ouvert. Consultation du CV toujours possible après fermeture.");
  }

  function closeModal() {
    if (state === "playing" || state === "countdown") { pauseRace(); return; }
    window.cancelAnimationFrame(rafId);
    state = "start";
    for (var k in keys) { keys[k] = false; }
    padButtons.forEach(function (b) { b.classList.remove("is-pressed"); });
    modal.hidden = true;
    blockBackground(false);
    if (focusBefore && typeof focusBefore.focus === "function") { focusBefore.focus(); }
    say("Mini-jeu fermé. Vous êtes de retour sur le CV.");
  }

  launch.addEventListener("click", openModal);
  if (closeBtn) { closeBtn.addEventListener("click", closeModal); }
  ["ta-close-pause", "ta-close-result"].forEach(function (id) {
    var b = document.getElementById(id);
    if (b) { b.addEventListener("click", closeModal); }
  });
  if (startBtn) { startBtn.addEventListener("click", beginRace); }
  if (startAgainBtn) { startAgainBtn.addEventListener("click", beginRace); }
  if (restartBtn) { restartBtn.addEventListener("click", beginRace); }
  if (againBtn) { againBtn.addEventListener("click", beginRace); }
  if (resumeBtn) { resumeBtn.addEventListener("click", resumeRace); }
  if (pauseBtn) {
    pauseBtn.addEventListener("click", function () {
      if (state === "playing" || state === "countdown") { pauseRace(); }
      else if (state === "paused") { resumeRace(); }
    });
  }

  /* ---------- Clavier ---------- */
  var KEYMAP = {
    ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
    KeyW: "up", KeyZ: "up", KeyS: "down", KeyA: "left", KeyQ: "left", KeyD: "right"
  };

  document.addEventListener("keydown", function (e) {
    if (modal.hidden) { return; }
    if (e.key === "Escape") {
      e.preventDefault();
      closeModal();
      return;
    }
    var action = KEYMAP[e.code] || KEYMAP[e.key];
    if (action && (state === "playing" || state === "countdown")) {
      e.preventDefault();
      keys[action] = true;
      return;
    }
    // Piège de focus simple (secours si inert n'est pas pris en charge).
    if (e.key === "Tab") {
      var focusables = Array.prototype.slice.call(
        panel.querySelectorAll("button:not([disabled])")
      ).filter(function (b) { return b.offsetWidth > 0 || b.offsetHeight > 0; });
      if (!focusables.length) { return; }
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  document.addEventListener("keyup", function (e) {
    if (modal.hidden) { return; }
    var action = KEYMAP[e.code] || KEYMAP[e.key];
    if (action) { keys[action] = false; }
  });

  /* ---------- Commandes tactiles ---------- */
  padButtons.forEach(function (btn) {
    var action = btn.getAttribute("data-key");
    if (!action) { return; }
    function press(e) {
      if (e.cancelable) { e.preventDefault(); }
      if (state !== "playing" && state !== "countdown") { return; }
      keys[action] = true;
      btn.classList.add("is-pressed");
    }
    function release(e) {
      if (e && e.cancelable) { e.preventDefault(); }
      keys[action] = false;
      btn.classList.remove("is-pressed");
    }
    btn.addEventListener("pointerdown", press);
    btn.addEventListener("pointerup", release);
    btn.addEventListener("pointercancel", release);
    btn.addEventListener("pointerleave", release);
  });

  /* ---------- Robustesse ---------- */
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && (state === "playing" || state === "countdown")) { pauseRace(); }
  });
  window.addEventListener("resize", function () {
    if (!modal.hidden && state !== "playing" && state !== "countdown") { render(); }
  });
})();
