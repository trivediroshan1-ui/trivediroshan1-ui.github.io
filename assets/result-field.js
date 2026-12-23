/* Home page results board: hover, tap or press a button to see the case behind a pin. The picture and one case are
   already in the page, so nothing is lost without this script. The case list (about 45 KB) loads on first use.
   The board leans a little towards the pointer. The projection is the one in scripts/board3d.py. */
(function () {
  "use strict";
  var box = document.getElementById("rfield");
  if (!box) return;
  var svg = box.querySelector("svg"), ring = box.querySelector(".rf-on"), bar = box.querySelector(".rf-b");
  var lab = box.querySelector(".rf-lab"), state = box.querySelector(".rf-s"), title = box.querySelector(".rf-c"), link = box.querySelector(".rf-a");
  var data = null, asked = false, waiting = [], now = +svg.dataset.first, bad = [], turn = 0;
  bar.hidden = false;

  // ---------- the board ----------
  var COLS = 26, PITCH = 20, YAW = -9, TILT = 50, EYE = 950, PIN = 5, TOWER = 46, LIFT = 22, CX = 303, CY = 176, RAD = Math.PI / 180;
  var pose = { yaw: YAW, tilt: TILT }, goal = { yaw: YAW, tilt: TILT }, wave = -1, frame = 0, spots = [];
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");
  function moves() { return !still.matches && !document.documentElement.classList.contains("motion-off"); }

  // Read which pin sits where from the drawing, so the board can move before the case list is loaded.
  var rows = [].map.call(svg.querySelectorAll("[data-r]"), function (g) { return { g: g, r: +g.dataset.r, sets: [] }; });
  var N = rows.length;
  function nums(path) { return (path.getAttribute("d").match(/M[-\d.]+ [-\d.]+/g) || []).map(function (m) { return +m.slice(1).split(" ")[0]; }); }
  var ca = 0, sa = 0, cb = 0, sb = 0;
  function aim() { ca = Math.cos(pose.yaw * RAD); sa = Math.sin(pose.yaw * RAD); cb = Math.cos(pose.tilt * RAD); sb = Math.sin(pose.tilt * RAD); }
  function at(x, y, z) {
    var u = x * ca + z * sa, v = -x * sa + z * ca, s = EYE / (EYE - v * cb - y * sb);
    return [CX + u * s, CY + (v * sb - y * cb) * s, s];
  }
  function X(c) { return (c - (COLS - 1) / 2) * PITCH; }
  function Z(r) { return (r - (N - 1) / 2) * PITCH; }
  function p(v) { return Math.round(v * 10) / 10; }
  aim();
  rows.forEach(function (row) {
    var home = [];
    for (var c = 0; c < COLS; c++) home.push(at(X(c), 0, Z(row.r))[0]);
    [].forEach.call(row.g.children, function (g) {
      var red = g.classList.contains("rf-x"), paths = g.querySelectorAll("path");
      var cols = nums(paths[0]).map(function (x) {
        var best = 0;
        home.forEach(function (h, i) { if (Math.abs(h - x) < Math.abs(home[best] - x)) best = i; });
        return best;
      });
      row.sets.push({ red: red, cols: cols, body: paths[0], lit: red ? paths[1] : null, cap: paths[red ? 2 : 1] });
      if (red) cols.forEach(function (c) { bad.push(row.r * COLS + c); });
    });
  });
  bad.sort(function (a, b) { return a - b; });
  turn = Math.floor(Math.random() * bad.length);       // a different one first on each visit, then all of them in order
  var edge = svg.querySelector(".rf-edge"), top = svg.querySelector(".rf-top"), shade = svg.querySelector(".rf-shade");

  function slab(drop) {
    var x = COLS * PITCH / 2 + 6, z = N * PITCH / 2 + 6;
    return "M" + [[-x, -z], [x, -z], [x, z], [-x, z]].map(function (q) { var a = at(q[0], -drop, q[1]); return p(a[0]) + " " + p(a[1]); }).join("L") + "Z";
  }
  function height(i, red, c) {
    var h = red ? TOWER : PIN;
    if (!red && i === now) h += LIFT;
    if (red && wave >= 0) { var t = (wave - c / COLS * 0.55) / 0.45; if (t > 0 && t < 1) h += 20 * Math.sin(Math.PI * t); }
    return h;
  }
  function draw() {
    aim();
    edge.setAttribute("d", slab(14));
    top.setAttribute("d", slab(0));
    var sh = "";
    spots = [];
    rows.forEach(function (row) {
      var z = Z(row.r);
      row.sets.forEach(function (set) {
        var body = "", lit = "", cap = "", s = 1;
        set.cols.forEach(function (c) {
          var i = row.r * COLS + c, x = X(c), a = at(x, 0, z), b = at(x, height(i, set.red, c), z), foot = p(a[0]) + " " + p(a[1]), head = p(b[0]) + " " + p(b[1]);
          s = a[2];
          body += "M" + foot + "L" + head;
          cap += "M" + head + "h0";
          if (set.red) {
            lit += "M" + p(a[0] - 3.4 * s) + " " + p(a[1]) + "L" + p(b[0] - 3.4 * s) + " " + p(b[1]);
            var e = at(Math.min(x + 28, COLS * PITCH / 2), 0, z + 8);
            sh += "M" + foot + "L" + p(e[0]) + " " + p(e[1]);
          }
          // Aim at where the pin rests, not where it is lifted to, or the pointer would lose the pin it just chose.
          var rest = i === now && !set.red ? at(x, PIN, z) : b;
          spots.push([i, rest[0], rest[1], a[1], set.red]);
          if (i === now) { ring.setAttribute("cx", p(b[0])); ring.setAttribute("cy", p(b[1])); ring.setAttribute("r", p(10.5 * b[2])); }
        });
        set.body.setAttribute("d", body);
        set.cap.setAttribute("d", cap);
        if (set.lit) set.lit.setAttribute("d", lit);
      });
    });
    shade.setAttribute("d", sh);
  }
  var last = 0;
  function step(t) {
    var dt = Math.min(50, last ? t - last : 16), k = 1 - Math.pow(0.004, dt / 1000);
    last = t;
    pose.yaw += (goal.yaw - pose.yaw) * k;
    pose.tilt += (goal.tilt - pose.tilt) * k;
    if (wave >= 0) { wave += dt / 1500; if (wave >= 1) wave = -1; }
    draw();
    if (moves() && (wave >= 0 || Math.abs(goal.yaw - pose.yaw) > 0.05 || Math.abs(goal.tilt - pose.tilt) > 0.05)) frame = requestAnimationFrame(step);
    else {
      if (moves()) { pose.yaw = goal.yaw; pose.tilt = goal.tilt; draw(); }
      frame = 0; last = 0;
    }
  }
  function lean(yaw, tilt) {
    goal.yaw = yaw; goal.tilt = tilt;
    if (moves() && !frame) frame = requestAnimationFrame(step);
  }
  draw();
  // One ripple along the towers the first time the board is in view, so people see that it is alive.
  if ("IntersectionObserver" in window) {
    var seen = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting) return;
      seen.disconnect();
      if (moves()) { wave = 0; lean(YAW, TILT); }
    }, { threshold: 0.6 });
    seen.observe(svg);
  }

  // ---------- the cases ----------
  function load(cb) {
    if (data) { cb(); return; }
    waiting.push(cb);
    if (asked) return;
    asked = true;
    fetch("/assets/result-field.json?v=20261223a").then(function (r) { if (!r.ok) throw r.status; return r.json(); }).then(function (d) {
      data = d;
      waiting.forEach(function (f) { f(); });
      waiting = [];
    }).catch(function () { asked = false; waiting = []; });
  }
  function show(i) {
    if (!data || !data.cases[i] || i === now) return;
    now = i;
    var c = data.cases[i];
    lab.textContent = data.labs[c[0]];
    state.textContent = c[1] ? "My guess was wrong" : "As I guessed";
    state.className = "rf-s" + (c[1] ? " bad" : "");
    title.textContent = c[2];
    link.href = c[3];
    if (!frame) draw();
  }
  function pick(e) {
    var r = svg.getBoundingClientRect(), k = 600 / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k, best = -1, d = 1e9;
    // Anywhere on a tower counts. Fingers are wide, so on a touch screen a tower nearby wins over a pin.
    spots.forEach(function (s) {
      var dy = y < s[2] ? s[2] - y : y > s[3] ? y - s[3] : 0, q = Math.hypot(s[1] - x, dy) - (s[4] ? (e.pointerType === "mouse" ? 3 : 12) : 0);
      if (q < d) { d = q; best = s[0]; }
    });
    if (d < 40) show(best);
  }
  svg.addEventListener("pointerenter", function () { load(function () {}); });
  svg.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    var r = svg.getBoundingClientRect();
    lean(YAW + ((e.clientX - r.left) / r.width - 0.5) * 20, TILT - ((e.clientY - r.top) / r.height - 0.5) * 12);
    if (data) pick(e);
  });
  svg.addEventListener("pointerleave", function () { lean(YAW, TILT); });
  svg.addEventListener("click", function (e) { load(function () { pick(e); }); });
  bar.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-rf]");
    if (!b) return;
    load(function () {
      if (b.getAttribute("data-rf") === "wrong") { if (bad[turn % bad.length] === now) turn++; show(bad[turn++ % bad.length]); }
      else show(Math.floor(Math.random() * data.cases.length));
      lean(YAW + (now % COLS / COLS - 0.5) * 16, TILT);
    });
  });
})();
