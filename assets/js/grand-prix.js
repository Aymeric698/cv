/*
 * grand-prix.js - Ajout interactif "Le Grand Prix de mon parcours"
 * Ajout uniquement : ne modifie aucune fonctionnalite existante.
 * - Barre/circuit de progression au scroll
 * - Animation feux de depart (courte, non bloquante)
 * - Ligne d'arrivee en fin de page
 * - Easter egg clavier/souris sur le numero #42
 * Respecte prefers-reduced-motion.
 */
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Progression circuit ---------- */
  var widget = document.querySelector(".gp-progress");
  var marker = document.querySelector(".gp-progress__marker");
  var track = document.querySelector(".gp-progress__track-fill");
  var pctText = document.querySelector(".gp-progress__pct");
  var trackLen = 0;

  if (track && typeof track.getTotalLength === "function") {
    trackLen = track.getTotalLength();
    track.style.strokeDasharray = trackLen.toFixed(1);
    track.style.strokeDashoffset = trackLen.toFixed(1);
  }

  function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }

  function updateProgress() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
    var pct = Math.round(p * 100);

    if (track && trackLen) {
      track.style.strokeDashoffset = (trackLen * (1 - p)).toFixed(1);
    }
    if (marker && track && typeof track.getPointAtLength === "function" && trackLen) {
      var pt = track.getPointAtLength(trackLen * p);
      marker.setAttribute("cx", pt.x.toFixed(1));
      marker.setAttribute("cy", pt.y.toFixed(1));
    }
    if (pctText) { pctText.textContent = pct + " %"; }
    if (widget) {
      widget.setAttribute("aria-label", "Progression du parcours : " + pct + " pour cent");
      widget.classList.toggle("is-visible", window.scrollY > 120);
      widget.classList.toggle("is-finish", p >= 0.985);
    }
    return p;
  }

  /* ---------- Ligne d'arrivee ---------- */
  var finish = document.querySelector(".gp-finish");
  var live = document.querySelector(".gp-live");
  var finishShown = false;

  function showFinish() {
    if (finishShown || !finish) { return; }
    finishShown = true;
    finish.classList.add("is-visible");
    if (live) { live.textContent = "Ligne d'arrivée franchie. Fin du CV."; }
    window.setTimeout(function () {
      finish.classList.remove("is-visible");
    }, reduce ? 1800 : 3200);
  }

  function onScroll() {
    var p = updateProgress();
    if (p >= 0.985) { showFinish(); }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  updateProgress();

  /* ---------- Feux de depart ---------- */
  var overlay = document.querySelector(".gp-start");
  var replay = document.getElementById("gp-replay");

  function runStartLights() {
    if (!overlay) { return; }
    overlay.classList.remove("is-running", "is-done");
    // force reflow so animation can restart
    void overlay.offsetWidth;
    overlay.classList.add("is-running");
    if (live) { live.textContent = "Feux de départ : le tour commence."; }
    var doneDelay = reduce ? 700 : 2400;
    window.setTimeout(function () {
      overlay.classList.remove("is-running");
      overlay.classList.add("is-done");
    }, doneDelay);
  }

  if (overlay) {
    if (reduce) {
      overlay.classList.add("is-done");
    } else {
      // small delay so hero is visible first
      window.setTimeout(runStartLights, 350);
    }
  }

  if (replay) {
    replay.addEventListener("click", function () { runStartLights(); });
  }

  /* ---------- Easter egg #42 ---------- */
  var eggTarget = document.querySelector(".car-number");
  var eggToast = document.querySelector(".gp-toast");

  function showToast(msg) {
    if (!eggToast) { return; }
    eggToast.textContent = msg;
    eggToast.classList.add("is-visible");
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(function () {
      eggToast.classList.remove("is-visible");
    }, 2200);
  }

  var eggMessages = [
    "PIT RADIO : Box, box, box ! #42",
    "DRS activé — tour rapide en cours.",
    "Pneu slick en température. #42 prêt.",
    "Mode attaque : CV chargé à 100 %."
  ];
  var eggIndex = 0;

  function triggerEgg() {
    showToast(eggMessages[eggIndex % eggMessages.length]);
    eggIndex += 1;
    if (eggTarget) {
      eggTarget.classList.remove("is-egg");
      void eggTarget.offsetWidth;
      eggTarget.classList.add("is-egg");
    }
    if (live) { live.textContent = eggMessages[(eggIndex - 1) % eggMessages.length]; }
  }

  if (eggTarget) {
    eggTarget.setAttribute("role", "button");
    eggTarget.setAttribute("tabindex", "0");
    eggTarget.setAttribute("aria-label", "# 42 DRIVER CARD : déclencher une surprise de course");
    eggTarget.setAttribute("title", "Cliquer pour une surprise");
    eggTarget.addEventListener("click", triggerEgg);
    eggTarget.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        triggerEgg();
      }
    });
  }
})();
