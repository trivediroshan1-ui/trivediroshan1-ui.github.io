/* Day and night. Runs in <head>, so the page never flashes the wrong one.
 * Auto (the default): night if the device is set to dark, otherwise the visitor's own clock decides:
 * day from 06:30 to 18:30. Day and Night are remembered as the visitor's choice. The clock is read in the
 * browser; no location is asked for and nothing is sent anywhere.
 * Also here: e-ink screens (Kindle) get a plain black-on-white page, and the veil over the 3D background gets
 * thicker as you scroll into the text. */
(function () {
  "use strict";
  var root = document.documentElement, mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  var ink = /Kindle/.test(navigator.userAgent) && !/Silk/.test(navigator.userAgent) || !!(window.matchMedia && (window.matchMedia("(update: slow)").matches || window.matchMedia("(monochrome)").matches));
  if (ink) root.className += " eink";
  // "js" lets the stylesheet leave out, from the first paint, what nav.js and showcase.js are about to replace (the row of
  // links on phones, the lines under a case study's title), so nothing moves when they run. Taken off again if they did not.
  root.classList.add("js");
  window.addEventListener("load", function () { setTimeout(function () { if (document.querySelector("nav.hg-sitenav:not(.nv-m), .read .hero:not(:has(.facts)) > .meta")) root.classList.remove("js"); }, 400); });

  function mode() { var t = get("theme"); return t === "light" || t === "dark" ? t : "auto"; }
  function decide() {
    if (ink) return "light";
    var m = mode(); if (m !== "auto") return m;
    if (mq && mq.matches) return "dark";
    var d = new Date(), h = d.getHours() + d.getMinutes() / 60;
    return h >= 6.5 && h < 18.5 ? "light" : "dark";
  }
  function apply() {
    var t = decide(); if ((root.getAttribute("data-theme") === "light" ? "light" : "dark") === t) return false;
    if (t === "light") root.setAttribute("data-theme", "light"); else root.removeAttribute("data-theme");
    return true;
  }
  apply();
  // Coming from another page of the site: keep the sky empty for a moment, the 3D view flies in (world.js)
  try { if (sessionStorage.getItem("rt-cam") && sessionStorage.getItem("rt-gl") === "1" && !root.classList.contains("eink") && !(window.matchMedia("(prefers-reduced-motion: reduce)").matches) && get("rt-motion") !== "off") { root.classList.add("w3-fly"); setTimeout(function () { root.classList.remove("w3-fly"); }, 2500); } } catch (e) {}

  try { if (window.WebGL2RenderingContext && sessionStorage.getItem("rt-gl") !== "0" && !ink && !(navigator.connection || {}).saveData) root.classList.add("w3-maybe"); } catch (e) {}

  document.addEventListener("DOMContentLoaded", function () {
    var btn = document.createElement("button"), pop = document.createElement("div"), NAMES = { auto: "Auto", light: "Day", dark: "Night" };
    btn.type = "button"; btn.className = "theme-toggle orb"; btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "view-pop");
    btn.innerHTML = '<span class="ball" aria-hidden="true"></span>';
    pop.className = "view-pop"; pop.id = "view-pop"; pop.hidden = true; pop.setAttribute("role", "group"); pop.setAttribute("aria-label", "Day, night and motion");
    pop.innerHTML = '<p class="vp-t">View</p><div class="vp-row">' + ["auto", "light", "dark"].map(function (m) { return '<button type="button" class="vp-k" data-m="' + m + '"><span class="ball b-' + m + '" aria-hidden="true"></span>' + NAMES[m] + "</button>"; }).join("") +
      '</div><p class="vp-n">Auto follows your device and your clock.</p><button type="button" class="vp-mo"></button>';
    var mo = pop.querySelector(".vp-mo"), still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) mo.hidden = true;

    function paint() {
      var m = mode(), day = root.getAttribute("data-theme") === "light";
      btn.setAttribute("aria-label", "Day and night view: " + NAMES[m] + (m === "auto" ? ", now " + (day ? "day" : "night") : "")); btn.title = "Day and night view";
      Array.prototype.forEach.call(pop.querySelectorAll(".vp-k"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-m") === m ? "true" : "false"); });
      var off = root.classList.contains("motion-off"); mo.textContent = off ? "Play animations" : "Pause animations"; mo.setAttribute("aria-pressed", off ? "true" : "false");
      var meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.setAttribute("content", day ? "#eef3fc" : "#070818");
    }
    function change() {
      var run = function () { if (apply()) root.classList.add("sky-turn"); paint(); };
      if (document.startViewTransition && !still && !root.classList.contains("motion-off") && decide() !== (root.getAttribute("data-theme") === "light" ? "light" : "dark")) document.startViewTransition(run); else run();
    }
    function open(o, back) { pop.hidden = !o; btn.setAttribute("aria-expanded", o ? "true" : "false"); if (o) place(); else if (back) btn.focus(); }
    function place() { var r = btn.getBoundingClientRect(), w = Math.min(272, window.innerWidth - 24); pop.style.width = w + "px"; pop.style.left = Math.max(12, Math.min(window.innerWidth - w - 12, r.right - w + 10)) + "px"; pop.style.top = (r.bottom + 12) + "px"; }
    btn.addEventListener("click", function () { open(pop.hidden); });
    pop.addEventListener("click", function (e) {
      var k = e.target.closest ? e.target.closest(".vp-k") : null;
      if (k) { var m = k.getAttribute("data-m"); set("theme", m === "auto" ? null : m); change(); }
      if (e.target === mo) { var off = root.classList.toggle("motion-off"); set("rt-motion", off ? "off" : "on"); paint(); }
    });
    document.addEventListener("click", function (e) { if (!pop.hidden && !pop.contains(e.target) && !btn.contains(e.target)) open(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pop.hidden) open(false, true); });
    pop.addEventListener("focusout", function (e) { var n = e.relatedTarget; if (n && !pop.contains(n) && n !== btn) open(false); });
    window.addEventListener("resize", function () { if (!pop.hidden) place(); });
    if (window.MutationObserver) new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ["class"] });
    if (mq && mq.addEventListener) mq.addEventListener("change", change);
    setInterval(function () { if (mode() === "auto" && !document.hidden) change(); }, 60000);
    paint();

    // The button sits in the header bar, after search. Pages without a bar keep it floating.
    var bar = document.querySelector("nav.hg-sitenav"), homeRes = document.querySelector("header.top .wrap > .btn-res"), res = bar && bar.querySelector("li.res");
    if (res) { btn.classList.add("in-bar"); var li = document.createElement("li"); li.className = "th"; li.appendChild(btn); res.parentNode.insertBefore(li, res); }
    else if (bar) { btn.classList.add("in-bar"); bar.appendChild(btn); }
    else if (homeRes) { btn.classList.add("in-bar"); homeRes.parentNode.insertBefore(btn, homeRes); }
    else document.body.appendChild(btn);
    document.body.appendChild(pop);

    // The veil: thin at the top of the page and over the 3D tour, thick once you are reading
    var clear = document.querySelectorAll("[data-place]"), tick = 0;
    function veil() {
      tick = 0; var h = window.innerHeight, y = window.pageYOffset, end = 0;
      if (clear.length) end = clear[clear.length - 1].getBoundingClientRect().bottom + y - h * .75;
      var k = Math.max(0, Math.min(1, (y - Math.max(0, end)) / (h * .55))); root.style.setProperty("--k", (k * k * (3 - 2 * k)).toFixed(3));
    }
    window.addEventListener("scroll", function () { if (!tick) tick = requestAnimationFrame(veil); }, { passive: true });
    // Where the words are: the veil is thick behind that column and thin at the sides, where the city shows
    function column() {
      var l = 1e9, r = 0, h = window.innerHeight, w = window.innerWidth;
      Array.prototype.forEach.call(document.querySelectorAll("main h1, main h1 ~ p, main h2, main p, article p, article h1, [class*=toc]"), function (e, i) {
        if (i > 60) return; var b = e.getBoundingClientRect(); if (!b.width || b.top + window.pageYOffset > h * 2.2) return; if (b.left < l) l = b.left; if (b.right > r) r = b.right; });
      if (r > l) { if (clear.length) r = Math.min(r, l + 640); root.style.setProperty("--cl", Math.max(0, l - 24).toFixed(0) + "px"); root.style.setProperty("--cr", Math.min(w, r + 24).toFixed(0) + "px"); }
    }
    function both() { column(); veil(); }
    window.addEventListener("resize", both); window.addEventListener("load", both); both();
  });
})();
