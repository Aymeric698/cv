/*
 * race-control.js - F1 Racing Experience (ajouts isoles, facultatifs)
 * N'ajoute rien de bloquant : tableau de bord fermable, badges, mini-carte, pit stop, recap.
 * Respecte prefers-reduced-motion. Aucun stockage local.
 */
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var live = document.querySelector(".gp-live");
  var toast = document.querySelector(".gp-toast");
  var toastTimer = 0;

  function announce(msg) {
    if (live) { live.textContent = msg; }
  }
  function showToast(msg) {
    if (!toast) { return; }
    toast.textContent = msg;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove("is-visible"); }, 2600);
  }
  function celebrate(msg) {
    showToast(msg);
    announce(msg);
  }

  var sections = [
    { id: "profil", label: "Profil", short: "P1" },
    { id: "formation", label: "Formation", short: "P2" },
    { id: "experience", label: "Expérience", short: "P3" },
    { id: "competences", label: "Compétences", short: "P4" },
    { id: "langues", label: "Langues", short: "P5" },
    { id: "interets", label: "Intérêts", short: "P6" }
  ];

  var visited = {};
  sections.forEach(function (s) { visited[s.id] = false; });
  var pitDone = false;
  var finishSeen = false;
  var started = false;

  /* ---------- DOM refs ---------- */
  var toggle = document.getElementById("rc-toggle");
  var panel = document.getElementById("rc-panel");
  var closeBtn = document.getElementById("rc-close");
  var progressEl = document.getElementById("rc-progress");
  var visitedEl = document.getElementById("rc-visited");
  var badgesEl = document.getElementById("rc-badges-count");
  var badgeList = document.getElementById("rc-badge-list");
  var mapLinks = document.getElementById("rc-map-links");
  var car = document.getElementById("rc-map-car");
  var trackProgress = document.getElementById("rc-track-progress");
  var recap = document.getElementById("rc-podium");
  var recapText = document.getElementById("rc-podium-text");
  var openRecapBtn = document.getElementById("rc-open-recap");

  /* ---------- badges ---------- */
  var badges = [
    { id: "start", icon: "S", name: "Premier tour", desc: "Vous avez lancé l'exploration du CV.", test: function () { return started; } },
    { id: "paddock", icon: "P", name: "Explorateur du paddock", desc: "Vous avez visité au moins 3 sections.", test: function () { return visitedCount() >= 3; } },
    { id: "pilot", icon: "C", name: "Pilote confirmé", desc: "Vous avez visité toutes les sections.", test: function () { return visitedCount() >= sections.length; } },
    { id: "finish", icon: "F", name: "Ligne d'arrivée", desc: "Vous avez atteint la fin du CV.", test: function () { return finishSeen; } },
    { id: "pit", icon: "B", name: "Arrêt au stand", desc: "Vous avez terminé le mini pit stop.", test: function () { return pitDone; } }
  ];
  var unlocked = {};

  function visitedCount() {
    var n = 0;
    sections.forEach(function (s) { if (visited[s.id]) { n++; } });
    return n;
  }

  function renderBadges() {
    if (!badgeList) { return; }
    badgeList.innerHTML = "";
    var count = 0;
    badges.forEach(function (b) {
      var on = !!unlocked[b.id];
      if (on) { count++; }
      var li = document.createElement("li");
      li.className = "rc-badge" + (on ? " is-unlocked" : "");
      li.innerHTML = '<span class="rc-badge__icon" aria-hidden="true">' + b.icon + '</span>' +
        '<span class="rc-badge__body"><span class="rc-badge__name">' + b.name + '</span>' +
        '<span class="rc-badge__desc">' + b.desc + (on ? " (débloquée)" : " (verrouillée)") + '</span></span>';
      badgeList.appendChild(li);
    });
    if (badgesEl) { badgesEl.textContent = String(count) + "/" + String(badges.length); }
  }

  function checkBadges() {
    badges.forEach(function (b) {
      if (!unlocked[b.id] && b.test()) {
        unlocked[b.id] = true;
        renderBadges();
        celebrate("Badge débloqué : " + b.name + ".");
        updateRecap();
      }
    });
    renderBadges();
  }

  /* ---------- stats / map ---------- */
  function setCurrentSection(id) {
    sections.forEach(function (s) {
      var dot = document.getElementById("rc-stop-" + s.id);
      var link = document.querySelector('.rc-map-link[data-target="' + s.id + '"]');
      if (dot) {
        dot.classList.toggle("is-visited", !!visited[s.id]);
        dot.classList.toggle("is-current", s.id === id);
      }
      if (link) { link.classList.toggle("is-visited", !!visited[s.id]); }
    });
    if (car) {
      var point = document.getElementById("rc-stop-" + id);
      if (point) {
        car.setAttribute("cx", point.getAttribute("cx"));
        car.setAttribute("cy", point.getAttribute("cy"));
      }
    }
  }

  function updateStats() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (progressEl) { progressEl.textContent = Math.round(p * 100) + " %"; }
    if (visitedEl) { visitedEl.textContent = String(visitedCount()) + "/" + String(sections.length); }
    if (trackProgress && typeof trackProgress.getTotalLength === "function") {
      var len = trackProgress.getTotalLength();
      if (!trackProgress._len) {
        trackProgress._len = len;
        trackProgress.style.strokeDasharray = len.toFixed(1);
      }
      trackProgress.style.strokeDashoffset = (trackProgress._len * (1 - p)).toFixed(1);
    }
  }

  /* ---------- section observation ---------- */
  if ("IntersectionObserver" in window) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.id;
          if (visited.hasOwnProperty(id) && !visited[id]) {
            visited[id] = true;
            started = true;
            updateStats();
            setCurrentSection(id);
            checkBadges();
            updateRecap();
          } else if (visited.hasOwnProperty(id)) {
            setCurrentSection(id);
          }
        }
      });
    }, { rootMargin: "-20% 0px -55% 0px", threshold: 0 });

    sections.forEach(function (s) {
      var el = document.getElementById(s.id);
      if (el) { obs.observe(el); }
    });
  }

  function markStart() {
    if (!started) {
      started = true;
      checkBadges();
      updateStats();
      updateRecap();
    }
  }
  window.addEventListener("scroll", function () {
    markStart();
    updateStats();
  }, { passive: true });

  /* ---------- finish detection (complète, ne remplace pas l'existant) ---------- */
  var finishBanner = document.querySelector(".gp-finish");
  if (finishBanner && "MutationObserver" in window) {
    new MutationObserver(function () {
      if (finishBanner.classList.contains("is-visible") && !finishSeen) {
        finishSeen = true;
        checkBadges();
        updateRecap();
      }
    }).observe(finishBanner, { attributes: true, attributeFilter: ["class"] });
  }
  window.addEventListener("scroll", function () {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    if (max > 0 && (window.scrollY / max) >= 0.985 && !finishSeen) {
      finishSeen = true;
      checkBadges();
      updateRecap();
    }
  }, { passive: true });

  /* ---------- panel ---------- */
  function openPanel() {
    if (!panel) { return; }
    panel.hidden = false;
    if (toggle) { toggle.setAttribute("aria-expanded", "true"); }
    updateStats();
    renderBadges();
    updateRecap();
    if (closeBtn) { closeBtn.focus({ preventScroll: true }); }
  }
  function closePanel() {
    if (!panel) { return; }
    panel.hidden = true;
    if (toggle) { toggle.setAttribute("aria-expanded", "false"); toggle.focus({ preventScroll: true }); }
  }
  if (toggle) {
    toggle.addEventListener("click", function () {
      if (panel && panel.hidden) { openPanel(); } else { closePanel(); }
    });
  }
  if (closeBtn) { closeBtn.addEventListener("click", closePanel); }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && panel && !panel.hidden) { closePanel(); }
  });

  /* ---------- map links / keyboard ---------- */
  function goToSection(id) {
    var el = document.getElementById(id);
    if (!el) { return; }
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    // mise à jour hash sans saut brusque supplémentaire
    if (history && history.pushState) { history.pushState(null, "", "#" + id); }
    announce("Navigation vers la section " + id + ".");
  }

  if (mapLinks) {
    sections.forEach(function (s) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rc-map-link";
      btn.dataset.target = s.id;
      btn.textContent = s.label;
      btn.setAttribute("aria-label", "Aller à la section " + s.label);
      btn.addEventListener("click", function () { goToSection(s.id); });
      mapLinks.appendChild(btn);
    });
  }

  sections.forEach(function (s) {
    var dot = document.getElementById("rc-stop-" + s.id);
    if (dot) {
      dot.setAttribute("tabindex", "0");
      dot.setAttribute("role", "button");
      dot.setAttribute("aria-label", "Aller à la section " + s.label);
      dot.addEventListener("click", function () { goToSection(s.id); });
      dot.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); goToSection(s.id); }
      });
    }
  });

  /* ---------- pit stop mini-game ---------- */
  var pitStatus = document.getElementById("rc-pit-status");
  var pitLights = Array.prototype.slice.call(document.querySelectorAll(".rc-pit__light"));
  var pitSteps = Array.prototype.slice.call(document.querySelectorAll(".rc-pit-step"));
  var pitReset = document.getElementById("rc-pit-reset");
  var pitOrder = ["front", "rear", "fuel", "go"];
  var pitIndex = 0;
  var pitTimer = 0;
  var pitStart = 0;

  function setPitStatus(msg) { if (pitStatus) { pitStatus.textContent = msg; } }
  function resetPit() {
    pitIndex = 0;
    pitStart = 0;
    window.clearTimeout(pitTimer);
    pitSteps.forEach(function (b) { b.disabled = false; b.setAttribute("aria-pressed", "false"); });
    pitLights.forEach(function (l) { l.className = "rc-pit__light"; });
    setPitStatus("Prêt ? Cliquez les actions dans l'ordre : pneus avant, pneus arrière, carburant, feu vert.");
  }

  function finishPit() {
    var elapsed = pitStart ? ((Date.now() - pitStart) / 1000) : 0;
    var score = elapsed ? elapsed.toFixed(1).replace(".", ",") + " s" : "?";
    pitLights.forEach(function (l) { l.className = "rc-pit__light is-go"; });
    setPitStatus("Arrêt au stand réussi en " + score + " ! Vous pouvez repartir.");
    celebrate("Pit stop réussi en " + score + ".");
    pitDone = true;
    pitSteps.forEach(function (b) { b.disabled = true; });
    checkBadges();
    updateRecap();
  }

  pitSteps.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var step = btn.getAttribute("data-step");
      if (pitDone && pitIndex >= pitOrder.length) { return; }
      if (!pitStart) { pitStart = Date.now(); }
      if (step === pitOrder[pitIndex]) {
        btn.setAttribute("aria-pressed", "true");
        btn.disabled = true;
        if (pitLights[pitIndex]) { pitLights[pitIndex].classList.add("is-on"); }
        pitIndex += 1;
        if (pitIndex < pitOrder.length) {
          var names = { front: "Pneus avant", rear: "Pneus arrière", fuel: "Carburant", go: "Feu vert" };
          setPitStatus("OK. Étape suivante : " + (names[pitOrder[pitIndex]] || "suite") + ".");
        } else {
          setPitStatus("Feu vert... libération !");
          window.clearTimeout(pitTimer);
          pitTimer = window.setTimeout(finishPit, reduce ? 0 : 500);
        }
      } else {
        setPitStatus("Mauvais ordre. Recommencez le pit stop (indice : pneus avant d'abord).");
        btn.classList.add("is-wrong");
        window.setTimeout(function () { btn.classList.remove("is-wrong"); }, 350);
        pitIndex = 0;
        pitStart = 0;
        pitSteps.forEach(function (b) { b.disabled = false; b.setAttribute("aria-pressed", "false"); });
        pitLights.forEach(function (l) { l.className = "rc-pit__light"; });
      }
    });
  });
  if (pitReset) { pitReset.addEventListener("click", resetPit); }

  /* ---------- recap / podium ---------- */
  function recapMessage() {
    var count = visitedCount();
    var badgeCount = Object.keys(unlocked).length;
    var rank = "Départ";
    if (finishSeen && badgeCount >= 4) { rank = "Podium P1"; }
    else if (count >= sections.length) { rank = "Podium P2"; }
    else if (count >= 3) { rank = "Tour solide"; }
    return rank + " — " + count + "/" + sections.length + " sections visitées, " + badgeCount + "/" + badges.length + " badges débloqués" + (pitDone ? ", pit stop réussi." : ".");
  }
  function updateRecap() {
    if (recapText) { recapText.textContent = recapMessage(); }
  }
  function openRecap() {
    if (panel && panel.hidden) { openPanel(); }
    updateRecap();
    if (recap) {
      recap.hidden = false;
      if (!reduce) { recap.scrollIntoView({ behavior: "smooth", block: "nearest" }); }
      announce("Récapitulatif du Grand Prix affiché.");
    }
  }
  if (openRecapBtn) { openRecapBtn.addEventListener("click", openRecap); }

  // also reveal recap block once finish is seen
  var finishObserver = window.setInterval(function () {
    if (finishSeen && recap) {
      recap.hidden = false;
      updateRecap();
      window.clearInterval(finishObserver);
    }
  }, 800);

  /* ---------- init ---------- */
  updateStats();
  renderBadges();
  updateRecap();
  setCurrentSection("profil");
})();
