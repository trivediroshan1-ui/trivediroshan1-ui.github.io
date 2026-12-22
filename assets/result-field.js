/* Home page: touch or hover the results field to see the case behind a dot. The picture and one case are in the
   page already, so nothing is lost without this script. The case list (about 45 KB) loads on first use. */
(function () {
  "use strict";
  var box = document.getElementById("rfield");
  if (!box) return;
  var svg = box.querySelector("svg"), ring = box.querySelector(".rf-on"), bar = box.querySelector(".rf-b");
  var lab = box.querySelector(".rf-lab"), state = box.querySelector(".rf-s"), title = box.querySelector(".rf-c"), link = box.querySelector(".rf-a");
  var data = null, asked = false, waiting = [], now = -1, bad = [], turn = 0;
  bar.hidden = false;

  function load(cb) {
    if (data) { cb(); return; }
    waiting.push(cb);
    if (asked) return;
    asked = true;
    fetch("/assets/result-field.json?v=20261223a").then(function (r) { if (!r.ok) throw r.status; return r.json(); }).then(function (d) {
      data = d;
      d.cases.forEach(function (c, i) { if (c[1]) bad.push(i); });
      // Start somewhere different each visit, then go through all of them in order.
      turn = Math.floor(Math.random() * bad.length);
      waiting.forEach(function (f) { f(); });
      waiting = [];
    }).catch(function () { asked = false; waiting = []; });
  }
  function show(i) {
    if (!data || !data.cases[i] || i === now) return;
    now = i;
    var c = data.cases[i];
    ring.setAttribute("cx", i % data.cols * 20 + 10);
    ring.setAttribute("cy", Math.floor(i / data.cols) * 20 + 10);
    lab.textContent = data.labs[c[0]];
    state.textContent = c[1] ? "My guess was wrong" : "As I guessed";
    state.className = "rf-s" + (c[1] ? " bad" : "");
    title.textContent = c[2];
    link.href = c[3];
  }
  function pick(e) {
    var r = svg.getBoundingClientRect(), s = data.cols * 20 / r.width, x = (e.clientX - r.left) * s, y = (e.clientY - r.top) * s;
    var i = Math.floor(y / 20) * data.cols + Math.min(data.cols - 1, Math.max(0, Math.floor(x / 20)));
    // Fingers are wide: a red dot next to the touch wins.
    var best = i, d = e.pointerType === "mouse" ? 14 : 26;
    bad.forEach(function (b) {
      var dist = Math.hypot(b % data.cols * 20 + 10 - x, Math.floor(b / data.cols) * 20 + 10 - y);
      if (dist < d) { d = dist; best = b; }
    });
    show(best);
  }
  svg.addEventListener("pointerenter", function () { load(function () {}); });
  svg.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse" && data) pick(e); });
  svg.addEventListener("click", function (e) { load(function () { pick(e); }); });
  bar.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-rf]");
    if (!b) return;
    load(function () {
      if (b.getAttribute("data-rf") === "wrong") { if (bad[turn % bad.length] === now) turn++; show(bad[turn++ % bad.length]); }
      else show(Math.floor(Math.random() * data.cases.length));
    });
  });
})();
