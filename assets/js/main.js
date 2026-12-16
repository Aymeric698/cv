/*
 * CV_SLAM - amelioration progressive
 * - Scrollspy (sommaire)
 * - Bouton impression / PDF
 * - Reveals au scroll (respecte prefers-reduced-motion)
 */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  /* Scrollspy */
  var links = Array.prototype.slice.call(document.querySelectorAll('.toc a[href^="#"]'));
  var sections = links.map(function (link) { return document.querySelector(link.getAttribute("href")); }).filter(Boolean);

  function setCurrent(id) {
    links.forEach(function (link) {
      var on = link.getAttribute("href") === "#" + id;
      if (on) { link.setAttribute("aria-current", "location"); }
      else { link.removeAttribute("aria-current"); }
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { setCurrent(entry.target.id); }
      });
    }, { rootMargin: "-20% 0px -60% 0px", threshold: 0 });
    sections.forEach(function (section) { observer.observe(section); });
  }

  /* Impression */
  var printButton = document.getElementById("print-cv");
  if (printButton) {
    printButton.addEventListener("click", function () { window.print(); });
  }

  /* Reveals */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if (!reveals.length) { return; }
  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
    return;
  }
  var revealObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObs.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  reveals.forEach(function (el, i) {
    el.style.setProperty("--delay", Math.min(i * 0.04, 0.2) + "s");
    revealObs.observe(el);
  });
})();
