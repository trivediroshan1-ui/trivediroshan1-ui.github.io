/* Folded sections: a link to something inside a closed <details> opens it first, and printing opens them all. */
(function () {
  "use strict";
  function reveal() {
    var id = decodeURIComponent(location.hash.slice(1)), el = id && document.getElementById(id);
    if (!el) return;
    var d = el.closest("details") || el.querySelector("details.fold.big"), moved = false;
    while (d) { if (!d.open) { d.open = true; moved = true; } d = d.parentElement && d.parentElement.closest("details"); }
    if (moved) el.scrollIntoView();
  }
  window.addEventListener("hashchange", reveal);
  // A second click on the same menu link does not change the address, so listen for the click too.
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href^='#']");
    if (a && a.getAttribute("href") === location.hash) setTimeout(reveal, 0);
  });
  window.addEventListener("beforeprint", function () {
    document.querySelectorAll("details.fold").forEach(function (d) { d.open = true; });
  });
  reveal();

  // The page fills in its tables after it opens, which pushes a linked section down. Keep that section in view
  // until the page settles or the reader takes over.
  var target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (!target || !("ResizeObserver" in window)) return;
  var keep = new ResizeObserver(function () { target.scrollIntoView({ behavior: "instant", block: "start" }); });
  keep.observe(document.body);
  function stop() { keep.disconnect(); }
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach(function (n) { window.addEventListener(n, stop, { once: true, passive: true }); });
  setTimeout(stop, 4000);
})();
