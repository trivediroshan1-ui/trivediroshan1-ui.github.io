/* The 3D city behind every page. No library: WebGL 2 drawn from this file alone,
 * about 16 KB as sent.
 *
 * One city, seen from a different place on each page:
 *   outer gates   identity: who are you
 *   centre vault  privilege: what may you do, and for how long
 *   ring above    governance: what was decided, and can you prove it
 *   moving lights people (white), machines (green) and AI agents (violet). One in nine is refused at the
 *                 gate, turns red and goes back.
 *
 * It is kind to the device: it starts after the page has loaded, draws at most 30 frames a second, caps its
 * resolution, stops when the tab is hidden, and goes to sleep 20 seconds after the last scroll or pointer
 * move. With reduced motion, or after "Pause animations", it draws one still picture. If there is no fast
 * WebGL 2 the page keeps the still pictures in assets/world/ (see themes.css), drawn from this same scene.
 *
 * The vault door has its own mesh and a hinge. assets/vault-clock.js opens it for a few minutes from the home page.
 * The end time is kept in this browser tab, so the door is still open on the next page, and shuts there when the
 * time is up.
 *
 * Which place a page shows comes from the CSS variable --w, set per page by scripts/set-page-themes.py. */
(function () {
  "use strict";
  var root = document.documentElement;
  if (window.rtWorld) return;

  /* ---- places: where the camera stands (e), where it looks (t), lens (f), and how far the view is
          pushed sideways and down on a wide screen (s) and on a phone (p). q and h: stand here, and this high, at a stop on a phone */
  var PLACES = {
    home:    { e: [27, 15, 33],  t: [0, 4.2, 0],    f: 34, s: [.30, -.04], p: [0, -.34] },
    gate:    { e: [6.5, 2.7, 35], t: [-.4, 3.1, 22], f: 40, s: [.24, -.06], p: [0, -.30] },
    vault:   { e: [2.6, 3.9, 17.5], t: [-.2, 4.7, 0], f: 40, s: [.26, -.04], p: [0, -.30] },
    door:    { e: [1.75, 3.5, 13.2], t: [-.75, 3.45, 3.3], f: 40, s: [.27, -.02], p: [0, -.30], q: [1.2, 3.7, 19.8], h: .58 },
    ring:    { e: [-21, 8.5, 24], t: [0, 9.2, 0],   f: 42, s: [.20, -.06], p: [0, -.26] },
    machine: { e: [-22, 6.2, 11], t: [-13, 1.9, -1.5], f: 40, s: [.20, -.08], p: [0, -.30] },
    human:   { e: [21.0, 3.7, 8.2], t: [16.4, 2.9, 0], f: 45, s: [.26, -.10], p: [0, -.30] },
    plan:    { e: [0, 50, 26],   t: [0, 0, 1],      f: 34, s: [.0, .0],    p: [0, 0] },
    skyline: { e: [10, 3.4, 58], t: [0, 9.5, 0],    f: 34, s: [.0, -.20],  p: [0, -.30] }
  };

  /* ---- small maths ------------------------------------------------------------------------------------- */
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function norm(a) { var l = Math.sqrt(dot(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function mix(a, b, k) { return a + (b - a) * k; }
  function mix3(a, b, k) { return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]; }
  function mul(a, b) { var o = new Float32Array(16), c, r; for (c = 0; c < 4; c++) for (r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; }
  function look(e, t) { var z = norm(sub(e, t)), x = norm(cross([0, 1, 0], z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); }
  function persp(f, a, n, r, sx, sy) { var k = 1 / Math.tan(f * Math.PI / 360); return new Float32Array([k / a, 0, 0, 0, 0, k, 0, 0, -sx, -sy, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]); }
  function ortho(s, n, r) { return new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (r - n), 0, 0, 0, -(r + n) / (r - n), 1]); }
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

  /* ---- the model: one list of vertices. pos 3, normal 3, colour 3, kind, glow, seed ----------------------- */
  var WHITE = [.92, .935, .965], STONE = [.80, .83, .90], DARK = [.34, .38, .50];
  var BLUE = [.16, .52, 1], AMBER = [1, .62, .12], GREEN = [.10, .80, .56], VIOLET = [.56, .40, 1], CYAN = [.18, .82, 1], RED = [1, .24, .32];

  function Model() { this.v = new Float32Array(1 << 18); this.n = 0; }
  Model.prototype.done = function () { return this.v.slice(0, this.n); };
  Model.prototype.quad = function (a, b, c, d, n, col, kind, glow, seed) {
    if (this.n + 72 > this.v.length) { var o = this.v; this.v = new Float32Array(o.length * 2); this.v.set(o); }
    var v = this.v, k = this.n, P = [a, b, c, a, c, d], i, q;
    for (i = 0; i < 6; i++) {
      q = P[i]; v[k++] = q[0]; v[k++] = q[1]; v[k++] = q[2]; v[k++] = n[0]; v[k++] = n[1]; v[k++] = n[2];
      v[k++] = col[0]; v[k++] = col[1]; v[k++] = col[2]; v[k++] = kind; v[k++] = glow; v[k++] = seed;
    }
    this.n = k;
  };
  // a box turned by angle r about its own centre; kind and top colour can differ from the sides
  Model.prototype.box = function (x, y, z, w, h, d, r, col, kind, glow, seed, top) {
    var c = Math.cos(r), s = Math.sin(r), hw = w / 2, hd = d / 2;
    function p(a, b, e) { return [x + a * c + e * s, y + b, z - a * s + e * c]; }
    function n(a, e) { return [a * c + e * s, 0, -a * s + e * c]; }
    kind = kind || 0; glow = glow || 0; seed = seed || 0;
    this.quad(p(-hw, 0, hd), p(hw, 0, hd), p(hw, h, hd), p(-hw, h, hd), n(0, 1), col, kind, glow, seed);
    this.quad(p(hw, 0, -hd), p(-hw, 0, -hd), p(-hw, h, -hd), p(hw, h, -hd), n(0, -1), col, kind, glow, seed);
    this.quad(p(hw, 0, hd), p(hw, 0, -hd), p(hw, h, -hd), p(hw, h, hd), n(1, 0), col, kind, glow, seed);
    this.quad(p(-hw, 0, -hd), p(-hw, 0, hd), p(-hw, h, hd), p(-hw, h, -hd), n(-1, 0), col, kind, glow, seed);
    this.quad(p(-hw, h, hd), p(hw, h, hd), p(hw, h, -hd), p(-hw, h, -hd), [0, 1, 0], top || col, kind === 3 ? 3 : 0, kind === 3 ? glow : 0, seed);
  };
  // a prism with n sides, tapering from r0 to r1
  Model.prototype.prism = function (x, y, z, r0, r1, h, n, turn, col, kind, glow, seed, top) {
    for (var i = 0; i < n; i++) {
      var a = turn + i / n * 6.28318, b = turn + (i + 1) / n * 6.28318, m = (a + b) / 2;
      var A = [x + Math.cos(a) * r0, y, z + Math.sin(a) * r0], B = [x + Math.cos(b) * r0, y, z + Math.sin(b) * r0];
      var C = [x + Math.cos(b) * r1, y + h, z + Math.sin(b) * r1], D = [x + Math.cos(a) * r1, y + h, z + Math.sin(a) * r1];
      this.quad(B, A, D, C, norm([Math.cos(m), (r0 - r1) / h, Math.sin(m)]), col, kind || 0, glow || 0, seed || 0);
      this.quad(D, [x, y + h, z], [x, y + h, z], C, [0, 1, 0], top || col, kind === 3 ? 3 : 0, kind === 3 ? glow : 0, seed || 0);
    }
  };
  // a ring lying flat (axis up) or standing (axis along z), made of a square tube
  Model.prototype.ring = function (x, y, z, R, w, h, n, standing, col, kind, glow, from, to) {
    from = from || 0; to = to === undefined ? 6.28318 : to;
    var self = this;
    function P(a, r, u) { return standing ? [x + Math.cos(a) * r, y + Math.sin(a) * r, z + u] : [x + Math.cos(a) * r, y + u, z + Math.sin(a) * r]; }
    function N(a, k) { return standing ? [Math.cos(a) * k, Math.sin(a) * k, 0] : [Math.cos(a) * k, 0, Math.sin(a) * k]; }
    for (var i = 0; i < n; i++) {
      var a = from + (to - from) * i / n, b = from + (to - from) * (i + 1) / n, m = (a + b) / 2, o = R + w / 2, q = R - w / 2, u = standing ? [0, 0, 1] : [0, 1, 0];
      self.quad(P(a, o, -h / 2), P(b, o, -h / 2), P(b, o, h / 2), P(a, o, h / 2), N(m, 1), col, kind, glow, i);
      self.quad(P(b, q, -h / 2), P(a, q, -h / 2), P(a, q, h / 2), P(b, q, h / 2), N(m, -1), col, kind, glow, i);
      self.quad(P(a, q, h / 2), P(a, o, h / 2), P(b, o, h / 2), P(b, q, h / 2), u, col, kind, glow, i);
      self.quad(P(b, q, -h / 2), P(b, o, -h / 2), P(a, o, -h / 2), P(a, q, -h / 2), [-u[0], -u[1], -u[2]], col, kind, glow, i);
    }
  };
  Model.prototype.ball = function (x, y, z, r, n, col, kind, glow) {
    for (var j = 0; j < n; j++) for (var i = 0; i < n * 2; i++) {
      var f = function (jj, ii) { var t = jj / n * Math.PI, p = ii / n * Math.PI; return [Math.sin(t) * Math.cos(p), Math.cos(t), Math.sin(t) * Math.sin(p)]; };
      var a = f(j, i), b = f(j, i + 1), c = f(j + 1, i + 1), d = f(j + 1, i), m = norm([a[0] + b[0] + c[0] + d[0], a[1] + b[1] + c[1] + d[1], a[2] + b[2] + c[2] + d[2]]);
      var g = function (k) { return [x + k[0] * r, y + k[1] * r, z + k[2] * r]; };
      this.quad(g(a), g(b), g(c), g(d), m, col, kind || 0, glow || 0, 0);
    }
  };

  // a wall section with an arched opening, facing outward along angle a
  function arch(M, a, r, wide, open, high, deep, col, glowCol) {
    var ca = Math.sin(a), sa = Math.cos(a), n = 14, i;
    function W(u, y, d) { return [ca * (r + d) + sa * u, y, sa * (r + d) - ca * u]; }
    var out = [ca, 0, sa], back = [-ca, 0, -sa], R = open / 2, sp = high - R - .9;
    [[deep / 2, out, 1], [-deep / 2, back, -1]].forEach(function (f) {
      function q(A, B, C, D) { if (f[2] > 0) M.quad(A, B, C, D, f[1], col, 5, 0, 1); else M.quad(B, A, D, C, f[1], col, 5, 0, 1); }
      q(W(-wide / 2, 0, f[0]), W(-R, 0, f[0]), W(-R, high, f[0]), W(-wide / 2, high, f[0]));
      q(W(R, 0, f[0]), W(wide / 2, 0, f[0]), W(wide / 2, high, f[0]), W(R, high, f[0]));
      for (i = 0; i < n; i++) {
        var t0 = Math.PI - i / n * Math.PI, t1 = Math.PI - (i + 1) / n * Math.PI, x0 = Math.cos(t0) * R, x1 = Math.cos(t1) * R;
        q(W(x0, sp + Math.sin(t0) * R, f[0]), W(x1, sp + Math.sin(t1) * R, f[0]), W(x1, high, f[0]), W(x0, high, f[0]));
      }
    });
    for (i = 0; i < n; i++) {   // the inside of the arch, and a strip of light along it
      var t0 = Math.PI - i / n * Math.PI, t1 = Math.PI - (i + 1) / n * Math.PI, tm = (t0 + t1) / 2, nn = [-sa * Math.cos(tm), -Math.sin(tm), ca * Math.cos(tm)];
      M.quad(W(Math.cos(t0) * R, sp + Math.sin(t0) * R, -deep / 2), W(Math.cos(t1) * R, sp + Math.sin(t1) * R, -deep / 2), W(Math.cos(t1) * R, sp + Math.sin(t1) * R, deep / 2), W(Math.cos(t0) * R, sp + Math.sin(t0) * R, deep / 2), nn, col, 0, 0, 0);
      var k = R + .10, l = R + .26, d = deep / 2 + .03;
      M.quad(W(Math.cos(t0) * k, sp + Math.sin(t0) * k, d), W(Math.cos(t1) * k, sp + Math.sin(t1) * k, d), W(Math.cos(t1) * l, sp + Math.sin(t1) * l, d), W(Math.cos(t0) * l, sp + Math.sin(t0) * l, d), out, glowCol, 3, 1, 0);
    }
    [-1, 1].forEach(function (s) {
      M.quad(W(s * R, 0, s * deep / 2), W(s * R, 0, -s * deep / 2), W(s * R, sp, -s * deep / 2), W(s * R, sp, s * deep / 2), [-s * sa, 0, s * ca], col, 0, 0, 0);
      var d = deep / 2 + .03, k = s * (R + .18);
      M.quad(W(k - .08, 0, d), W(k + .08, 0, d), W(k + .08, sp, d), W(k - .08, sp, d), out, glowCol, 3, 1, 0);
      M.quad(W(s * wide / 2, 0, s * deep / 2), W(s * wide / 2, 0, -s * deep / 2), W(s * wide / 2, high, -s * deep / 2), W(s * wide / 2, high, s * deep / 2), [s * sa, 0, -s * ca], col, 5, 0, 0);
    });
    M.quad(W(-wide / 2, high, deep / 2), W(wide / 2, high, deep / 2), W(wide / 2, high, -deep / 2), W(-wide / 2, high, -deep / 2), [0, 1, 0], col, 0, 0, 0);
  }

  var WALL = 24, INNER = 7.6, ROAD = 1.25;
  function city(light) {
    var M = new Model(), R = rng(77), i, k, a, r;
    // ground
    M.quad([-140, 0, 140], [140, 0, 140], [140, 0, -140], [-140, 0, -140], [0, 1, 0], WHITE, 4, 0, 0);

    // blocks between the walls, in rings, leaving the four roads and the ring road open
    for (r = 9.6; r < 22.6; r += 1.72) {
      if (r > 12.4 && r < 14.1) continue;
      var n = Math.floor(6.28318 * r / (light ? 2.2 : 1.86));
      for (i = 0; i < n; i++) {
        a = i / n * 6.28318 + r * .37;
        var x = Math.sin(a) * r, z = Math.cos(a) * r;
        if (Math.min(Math.abs(x), Math.abs(z)) < ROAD + .75) continue;
        if (Math.abs(x - 16.6) < 2.6 && Math.abs(z) < 3.4) continue;           // room for the human gate
        var west = x < 0 && Math.abs(z) < Math.abs(x) * .95 && r > 9;           // the machine quarter
        var near = 1 - Math.abs(r - 11.4) / 12, big = R();
        if (west) {                                                            // server halls: low, even, striped
          M.box(x, 0, z, 1.05, 1.5 + (big > .5 ? .55 : 0), 1.5, a, STONE, 2, .9, R() * 90, WHITE);
          if (big > .8) M.box(x, 1.5, z, .5, .5, .7, a, WHITE, 0);
          continue;
        }
        var h = .55 + Math.pow(big, 2.1) * 5.6 * near + R() * .7, kind = R(), lamp = R() < .5 ? CYAN : VIOLET;
        if (h > 3.0 && kind < .34) {                                           // round towers with a lit crown
          M.prism(x, 0, z, .74, .62, h, 14, 0, WHITE, 1, .9, R() * 90); M.prism(x, h, z, .66, .66, .07, 14, 0, lamp, 3, .9, 0); M.prism(x, h + .07, z, .44, .40, .5, 14, 0, STONE, 0);
        } else if (h > 2.4) {                                                  // stepped slabs
          M.box(x, 0, z, 1.36, h * .55, 1.36, a, WHITE, 1, .8, R() * 90); M.box(x, h * .55, z, .98, h * .45, 1.0, a, WHITE, 1, 1, R() * 90);
          M.box(x, h, z, 1.02, .05, 1.04, a, lamp, 3, .7, 0); M.box(x, h + .05, z, .5, .28, .5, a, STONE, 0); if (kind > .7) M.box(x, h + .3, z, .05, 1 + R() * 1.2, .05, a, DARK, 0);
        } else {
          M.box(x, 0, z, 1.0 + R() * .42, h, 1.0 + R() * .42, a, WHITE, 1, .55 + R() * .45, R() * 90);
          if (kind > .6) M.box(x, 0, z, 1.45, h * .45, 1.5, a, STONE, 0); else if (kind > .3) M.box(x + .1, h, z, .4, .16, .5, a, STONE, 0);
        }
      }
    }
    // outside the wall: the open internet, low and scattered, fading into the haze
    for (i = 0; i < (light ? 260 : 520); i++) {
      a = R() * 6.28318; r = 28 + Math.pow(R(), 1.5) * 58;
      var ox = Math.sin(a) * r, oz = Math.cos(a) * r;
      if (Math.min(Math.abs(ox), Math.abs(oz)) < 2.6 || Math.hypot(ox - 6, oz - 34) < 12 || Math.hypot(ox + 21, oz - 24) < 7) continue;
      M.box(ox, 0, oz, .8 + R() * 1.6, .3 + Math.pow(R(), 3) * 3.4, .8 + R() * 1.6, R() * 3, STONE, 1, .3, R() * 90);
    }

    // identity: the outer wall and its four gates
    for (i = 0; i < 72; i++) {
      a = (i + .5) / 72 * 6.28318; var off = Math.abs(((a + .7854) % 1.5708) - .7854);
      if (off < .155) continue;
      M.box(Math.sin(a) * WALL, 0, Math.cos(a) * WALL, 2.14, 2.5, .7, a, WHITE, 5, 0, i);
      M.box(Math.sin(a) * WALL, 2.5, Math.cos(a) * WALL, 2.14, .1, .74, a, BLUE, 3, .75, 0);
    }
    for (i = 0; i < 4; i++) {
      a = i * 1.5708;
      arch(M, a, WALL, 6.4, 3.1, 5.4, 1.2, WHITE, BLUE);
      [-1, 1].forEach(function (s) {                                             // two blades beside each gate
        [[3.75, 1.0, 7.4, 1.5], [4.95, .6, 5.6, 1.2]].forEach(function (q, j) {
          var tx = Math.sin(a) * WALL + Math.cos(a) * s * q[0], tz = Math.cos(a) * WALL - Math.sin(a) * s * q[0];
          M.box(tx, 0, tz, q[1], q[2], q[3], a, WHITE, 5, 0, 3); M.box(tx, q[2], tz, q[1] * .7, .5, q[3] * .7, a, STONE, 0);
          if (!j) [-1, 1].forEach(function (e) { M.box(tx + Math.sin(a) * e * .76, .3, tz + Math.cos(a) * e * .76, .12, q[2] - .6, .04, a, BLUE, 3, 1, 0); });
        });
      });
    }

    // privilege: the tier 0 wall, then the vault
    for (i = 0; i < 32; i++) {
      a = (i + .5) / 32 * 6.28318; var o2 = Math.abs(((a + .7854) % 1.5708) - .7854);
      if (o2 < .2) continue;
      M.box(Math.sin(a) * INNER, 0, Math.cos(a) * INNER, 1.56, 1.35, .42, a, WHITE, 5, 0, i);
      M.box(Math.sin(a) * INNER, 1.35, Math.cos(a) * INNER, 1.56, .08, .46, a, AMBER, 3, .9, 0);
    }
    for (i = 0; i < 4; i++) for (k = -1; k < 2; k += 2) {
      a = i * 1.5708; var bx = Math.sin(a) * INNER + Math.cos(a) * k * 1.45, bz = Math.cos(a) * INNER - Math.sin(a) * k * 1.45;
      M.box(bx, 0, bz, .5, 2.3, .5, a, WHITE, 0); M.box(bx, 2.3, bz, .54, .12, .54, a, AMBER, 3, 1, 0);
    }
    M.prism(0, 0, 0, 5.2, 5.2, .35, 48, 0, STONE, 0); M.prism(0, .35, 0, 4.6, 4.6, .3, 48, 0, WHITE, 0);
    M.prism(0, .65, 0, 3.5, 3.15, 5.6, 8, .3927, WHITE, 5, 0, 9); M.prism(0, 6.25, 0, 3.24, 3.24, .10, 8, .3927, AMBER, 3, 1, 0);
    M.prism(0, 6.35, 0, 2.62, 2.44, 2.3, 8, .3927, WHITE, 5, 0, 9); M.prism(0, 8.65, 0, 2.52, 2.52, .09, 8, .3927, AMBER, 3, 1, 0);
    M.prism(0, 8.74, 0, 1.75, 1.62, 1.5, 8, .3927, WHITE, 5, 0, 9); M.prism(0, 10.24, 0, 1.70, 1.70, .08, 8, .3927, AMBER, 3, 1, 0); M.prism(0, 10.32, 0, .20, .05, 3.4, 8, 0, STONE, 0);
    for (i = 0; i < 8; i++) { a = i / 8 * 6.28318 + .3927; M.box(Math.sin(a) * 3.36, .65, Math.cos(a) * 3.36, .16, 6.5, .9, a, STONE, 0); M.box(Math.sin(a) * 3.80, 1.0, Math.cos(a) * 3.80, .05, 5.6, .05, a, AMBER, 3, .8, 0); }
    // the frame of the round vault door on the front, and the lit store room behind it
    var dz = 3.30;
    M.ring(0, 3.3, dz, 2.05, .42, .55, 48, true, STONE, 0, 0); M.ring(0, 3.3, dz + .3, 1.77, .10, .08, 48, true, AMBER, 3, 1);
    M.ring(0, 3.3, dz - .10, .94, 1.88, .02, 48, true, AMBER, 3, .55);
    for (i = -1; i < 2; i++) {
      M.box(0, 3.22 + i * .82, dz - .02, i ? 2.7 : 3.4, .09, .14, 0, STONE, 0);
      for (k = -2; k < 3; k++) if (!i || Math.abs(k) < 2) M.box(k * .58, 3.31 + i * .82, dz - .01, .30, .36, .10, 0, (k + i) % 2 ? WHITE : STONE, 0);
    }

    // a person in the loop: the crossing on the east road where someone has to say yes
    M.box(16.6, 0, 2.05, 1.1, 3.0, .8, 0, WHITE, 5, 0, 4); M.box(16.6, 0, -2.05, 1.1, 3.0, .8, 0, WHITE, 5, 0, 4);
    M.box(16.6, 3.0, 0, 1.3, .5, 5.3, 0, WHITE, 0); M.box(16.6, 2.92, 0, 1.36, .09, 5.34, 0, CYAN, 3, 1, 0);
    M.prism(16.6, 3.5, 0, 1.0, .9, .18, 24, 0, STONE, 0);
    [[.56, .56, 0, .34], [.56, .50, .34, .16], [.50, .36, .50, .14], [.36, .14, .64, .09]].forEach(function (q) { M.prism(16.6, 3.68 + q[2], 0, q[0], q[1], q[3], 28, 0, AMBER, 3, .75, 0); }); M.ball(16.6, 4.84, 0, .34, 14, AMBER, 3, .75);
    return M.done();
  }
  // the vault door hangs on a hinge on its left. The handle turns before the door swings.
  var DZ = 3.30, HINGE = -1.80;
  function leaf() {
    var M = new Model(), i, a;
    M.ring(0, 3.3, DZ + .02, .86, 1.72, .34, 48, true, WHITE, 0, 0); M.ring(0, 3.3, DZ - .17, 1.30, .10, .04, 48, true, AMBER, 3, .8);
    for (i = 0; i < 12; i++) { a = i / 12 * 6.28318; M.ring(Math.cos(a) * 1.42, 3.3 + Math.sin(a) * 1.42, DZ + .2, .05, .1, .14, 8, true, DARK, 0, 0); }
    return M.done();
  }
  function handle() {      // drawn round its own centre
    var M = new Model(), i, k, a;
    M.ring(0, 0, .34, .80, .16, .16, 36, true, DARK, 0, 0); M.ring(0, 0, .28, .13, .26, .34, 24, true, AMBER, 3, 1);
    for (i = 0; i < 5; i++) { a = i / 5 * 6.28318 + .3; for (k = 1; k < 6; k++) { var q = .17 * k; M.ring(Math.cos(a) * q, Math.sin(a) * q, .34, .04, .09, .12, 6, true, DARK, 0, 0); } }
    return M.done();
  }
  // governance: the ring of record above the city. It turns slowly, so it is its own mesh.
  function halo() {
    var M = new Model(), i, a;
    M.ring(0, 0, 0, 15.2, .5, .16, 128, false, WHITE, 0, 0); M.ring(0, .09, 0, 15.2, .14, .05, 128, false, VIOLET, 3, 1);
    M.ring(0, 0, 0, 13.7, .10, .06, 128, false, VIOLET, 3, .6);
    for (i = 0; i < 40; i++) { a = i / 40 * 6.28318; M.box(Math.sin(a) * 15.2, -.32, Math.cos(a) * 15.2, i % 5 ? .28 : .62, i % 5 ? .5 : .8, .74, a, i % 5 ? WHITE : VIOLET, i % 5 ? 0 : 3, i % 5 ? 0 : .8, 0); }
    return M.done();
  }

  /* ---- shaders -------------------------------------------------------------------------------------------- */
  var HEAD = "#version 300 es\nprecision highp float;\n";
  var VS = HEAD + "layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 c;layout(location=3) in vec3 m;" +
    "uniform mat4 VP,LP,MM;out vec3 P,N,C;flat out vec3 K;out vec4 S;void main(){vec4 w=MM*vec4(p,1.);P=w.xyz;N=mat3(MM)*n;C=c;K=m;S=LP*w;gl_Position=VP*w;}";
  var FS = HEAD + "in vec3 P,N,C;flat in vec3 K;in vec4 S;out vec4 o;uniform vec3 E,L,sunC,skyC,gndC,fogC;uniform float night,T,fogD,gloss;uniform vec4 B;uniform highp sampler2DShadow SM;" +
    "float h(vec2 a){return fract(sin(dot(a,vec2(41.3,289.1)))*43758.5);}" +
    "float line(float d,float w){float f=fwidth(d);return 1.-smoothstep(w,w+f*1.5,abs(d));}" +
    "float seam(float x,float w){float f=fwidth(x),d=abs(fract(x)-.5);return (1.-smoothstep(w,w+f*1.5,d))*(1.-smoothstep(.15,.5,f));}" +
    "void main(){vec3 n=normalize(N);vec3 V=E-P;float D=length(V);V/=D;" +
    "vec3 s=S.xyz/S.w*.5+.5;float sh=1.;float nl=max(dot(n,L),0.);" +
    "if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.){sh=0.;float b=.0011+.0022*(1.-nl);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)sh+=texture(SM,vec3(s.xy+vec2(i,j)*.00075,s.z-b));sh/=9.;}" +
    "vec3 day=C,al;vec3 em=vec3(0.);float k=K.x;float ao=1.;float sx=gl_FragCoord.x/B.w;float cm=smoothstep(B.x-.07,B.x+.02,sx)*(1.-smoothstep(B.y-.02,B.y+.07,sx))*B.z;" +
    "if(k<.5||k>4.5){ao=mix(.72,1.,smoothstep(0.,1.6,P.y));}" +
    "if(k>.5&&k<2.5&&abs(n.y)<.5){" +                                                    // windows and server lights
      "vec2 t=normalize(vec2(n.z,-n.x));vec2 u=vec2(dot(P.xz,t),P.y)*(k<1.5?vec2(4.6,3.9):vec2(7.,8.5));" +
      "float fw=max(fwidth(u.x),fwidth(u.y));vec2 g=fract(u),c=floor(u);float r=h(c+K.z);" +
      "float w=k<1.5?step(.2,g.x)*step(g.x,.8)*step(.24,g.y)*step(g.y,.76):step(.1,g.x)*step(g.x,.72)*step(.38,g.y)*step(g.y,.62);" +
      "float far=max(smoothstep(.35,1.3,fw),cm*.94);w=mix(w,.26,far);float lit=mix(step(k<1.5?.56:.34,r),.44,far);" +
      "day*=1.-w*(k<1.5?.20:.12);ao=mix(.7,1.,smoothstep(0.,1.5,P.y));" +
      "vec3 lc=k<1.5?mix(vec3(1.,.80,.52),vec3(.50,.74,1.),step(.70,h(c+3.+K.z))):mix(vec3(.10,.95,.62),vec3(.2,.8,1.),step(.86,r));" +
      "if(k>1.5)lit*=.65+.35*sin(T*2.2+r*60.);em+=lc*w*lit*K.y*(k<1.5?1.05:1.25);" +
      "if(k>1.5)day=mix(day,vec3(.08,.66,.46),w*lit*.55);}" +
    "if(k>4.5&&abs(n.y)<.5){vec2 t=normalize(vec2(n.z,-n.x));float j=max(seam(P.y*.62,.006),seam(dot(P.xz,t)*.62+K.z*.3,.006))*(1.-cm);day*=1.-.16*j;em+=vec3(.20,.34,.75)*j*.22;}" +   // panel seams
    "if(k>3.5&&k<4.5){float r=length(P.xz);vec2 q=abs(P.xz);float rd=min(q.x,q.y);" +         // ground: roads and rings
      "float road=(1.-smoothstep(1.2,1.26,rd))*step(5.2,r);road=max(road,1.-smoothstep(.62,.68,abs(r-13.25)));" +
      "day=mix(vec3(.875,.895,.935),vec3(.80,.83,.885),road);" +
      "float gl=max(seam(P.x*.25,.006),seam(P.z*.25,.006))*(1.-road)*step(24.5,r)*(1.-smoothstep(45.,80.,r));day*=1.-.08*gl;em+=vec3(.16,.22,.55)*gl*.5;" +
      "float ed=line(rd-1.23,.035)*step(5.3,r)+line(abs(r-13.25)-.65,.03);ed=min(ed,1.)*(1.-smoothstep(60.,95.,r));" +
      "vec3 ec=r<7.6?vec3(1.,.62,.15):r<24.?vec3(.32,.58,1.):vec3(.35,.38,.62);em+=ec*ed*.85;day=mix(day,ec*.8+.1,ed*.45);" +
      "em+=vec3(1.,.55,.12)*.30*exp(-abs(r-5.0)*1.0)*(1.-smoothstep(7.,7.6,r));}" +
    "if(k>2.5&&k<3.5){day=C*mix(.92,.25,night);em=C*(.55+.45*K.y)*(.90+.10*n.y);}" +
    "al=mix(day,day*vec3(.120,.140,.235),night);" +
    "vec3 hemi=mix(gndC,skyC,n.y*.5+.5);vec3 col=al*(hemi*ao+sunC*nl*sh);" +
    "vec3 H=normalize(L+V);col+=sunC*sh*pow(max(dot(n,H),0.),48.)*mix(.10,.30,night)*step(.01,nl);" +
    "col+=mix(vec3(.0),vec3(.10,.13,.34),night)*pow(1.-max(dot(n,V),0.),3.)*.8;" +
    "col+=em*mix(k>2.5&&k<3.5?.18:.0,1.,night)*(1.-.62*cm);" +
    "float f=1.-exp(-pow(D*fogD,1.7));f*=1.-.35*smoothstep(0.,12.,P.y)*step(D,60.);col=mix(col,fogC,clamp(f,0.,1.));col=mix(col,fogC,cm*mix(.62,.30,night));" +
    "float A=1.;if(k>3.5&&k<4.5){float fr=pow(1.-max(dot(n,V),0.),2.2);A=1.-gloss*mix(.16,.62,fr)*(1.-clamp(f*1.1,0.,1.));}" +     // the ground lets the mirrored city show through
    "o=vec4(col*A,A);}";
  var SVS = HEAD + "layout(location=0) in vec3 p;uniform mat4 LP,MM;void main(){gl_Position=LP*MM*vec4(p,1.);}";
  var SFS = HEAD + "out vec4 o;void main(){o=vec4(1.);}";
  // the sky: a gradient, a sun or a moon glow, stars and a faint aurora at night
  var QVS = HEAD + "const vec2 q[3]=vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3));out vec2 u;void main(){u=q[gl_VertexID];gl_Position=vec4(u,.99999,1);}";
  var QFS = HEAD + "in vec2 u;out vec4 o;uniform mat4 IV;uniform vec3 E,L,fogC,zen,glow;uniform float night,T;" +
    "float h(vec3 a){return fract(sin(dot(a,vec3(41.3,289.1,77.7)))*43758.5);}" +
    "void main(){vec4 a=IV*vec4(u,1,1);vec3 d=normalize(a.xyz/a.w-E);float y=max(d.y,0.);" +
    "vec3 c=mix(fogC,zen,pow(clamp(y*1.7,0.,1.),.62));float s=max(dot(d,L),0.);c+=glow*(pow(s,7.)*.22+pow(s,90.)*.35);" +
    "if(night>.5){vec3 g=floor(d*170.);float r=h(g);vec3 q=fract(d*170.)-.5;c+=vec3(.75,.82,1.)*step(.9975,r)*smoothstep(.42,.05,length(q))*smoothstep(.06,.4,d.y)*(.55+.45*sin(T*1.3+r*9e3));" +
    "float w=sin(d.x*5.+T*.05)*.10+sin(d.x*11.-T*.04)*.04+.40;float b=exp(-pow((d.y-w)*6.,2.));c+=(mix(vec3(.05,.42,.52),vec3(.34,.16,.70),smoothstep(.25,.6,d.y)))*b*.26*(.6+.4*sin(d.x*22.+T*.18));}" +
    "o=vec4(c,1);}";
  // moving lights: people, machines, agents
  var PVS = HEAD + "layout(location=0) in vec4 p;layout(location=1) in vec4 c;uniform mat4 VP;uniform float sz;uniform vec4 B;out vec4 C;void main(){C=c;gl_Position=VP*vec4(p.xyz,1.);gl_PointSize=clamp(sz*p.w/gl_Position.w,1.5,c.a<0.?420.:120.);float sx=gl_Position.x/gl_Position.w*.5+.5;C.a*=1.-.72*smoothstep(B.x-.07,B.x+.02,sx)*(1.-smoothstep(B.y-.02,B.y+.07,sx))*B.z;}";
  var PFS = HEAD + "in vec4 C;out vec4 o;uniform float night;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;" +
    "if(C.a<=0.){o=vec4(C.rgb*exp(-r*3.)*(1.-r)*-C.a,0.);return;}" +
    "if(night>.5){float g=exp(-r*3.4)*(1.-r);float hd=step(.55,C.a);o=vec4(C.rgb*g*C.a*mix(.55,1.1,hd)+vec3(1.)*exp(-r*30.)*C.a*.8*hd,0.);}else{float e=smoothstep(.20,.12,r);vec3 n=vec3(q.x,-q.y,sqrt(max(0.,.2-r))*2.2);" +
    "o=vec4(C.rgb*(.72+.5*max(n.y+n.z*.4,0.)),1.)*e*C.a+vec4(C.rgb,1.)*(1.-e)*exp(-r*3.)*.16*C.a;}}";
  // sheets of light: the scan in each gate, and the evidence beams up to the ring
  var BVS = HEAD + "layout(location=0) in vec3 p;layout(location=1) in vec4 c;layout(location=2) in vec2 t;uniform mat4 VP;out vec4 C;out vec2 U;void main(){C=c;U=t;gl_Position=VP*vec4(p,1.);}";
  var BFS = HEAD + "in vec4 C;in vec2 U;out vec4 o;uniform float night,T;void main(){float a;if(C.a>.5){float y=fract(U.y*1.0-T*.16);a=.10+.55*exp(-pow((y-.5)*16.,2.))+.10*step(.5,fract(U.y*9.));a*=.62;}" +
    "else{a=(1.-abs(U.x*2.-1.))*smoothstep(1.,.0,U.y)*.0+pow(1.-abs(U.x*2.-1.),2.)*(.25+.75*step(.80,fract(U.y*2.-T*.22)))*.55;}" +
    "o=night>.5?vec4(C.rgb*a,0.):vec4(C.rgb*a*.75,a*.75);}";

  /* ---- light by the clock. h is the hour (0 to 24); shadows follow it ------------------------------------- */
  function mood(isNight, h) {
    if (isNight) return { night: 1, L: norm([-.55, .62, .50]), sun: [.95, 1.05, 1.55], sky: [.62, .70, 1.15], gnd: [.42, .32, .66], fog: [.066, .068, .172], zen: [.010, .012, .044], glow: [.14, .20, .48], fd: .0118 };
    var k = Math.max(0, Math.min(1, (h - 6) / 12.5)), az = -1.25 + k * 2.5, el = .42 + Math.sin(k * Math.PI) * .52;
    var warm = Math.pow(Math.abs(k * 2 - 1), 3);
    return { night: 0, L: norm([Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el) * .9]),
      sun: mix3([.60, .58, .54], [.70, .50, .32], warm), sky: mix3([.52, .57, .66], [.54, .54, .64], warm), gnd: mix3([.42, .43, .46], [.46, .42, .42], warm),
      fog: mix3([.935, .953, .985], [.985, .935, .895], warm), zen: mix3([.690, .808, .965], [.735, .800, .945], warm), glow: mix3([.10, .09, .06], [.32, .20, .08], warm), fd: .0105 };
  }

  /* ---- engine --------------------------------------------------------------------------------------------- */
  function World(cv, opt) {
    var gl = cv.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: !opt.force, preserveDrawingBuffer: !!opt.keep });
    if (!gl) return null;
    var light = opt.light, SH = light ? 1024 : 2048;
    function prog(vs, fs) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); });
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); }
      return { p: p, u: u };
    }
    var main = prog(VS, FS), shad = prog(SVS, SFS), sky = prog(QVS, QFS), pts = prog(PVS, PFS), sheet = prog(BVS, BFS);
    function mesh(data, sizes, usage) {
      var a = gl.createVertexArray(), b = gl.createBuffer(), st = 0, off = 0; sizes.forEach(function (s) { st += s; });
      gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, usage || gl.STATIC_DRAW);
      sizes.forEach(function (s, i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, st * 4, off * 4); off += s; });
      return { a: a, b: b, n: data.length / st };
    }
    var town = mesh(city(light), [3, 3, 3, 3]), ring = mesh(halo(), [3, 3, 3, 3]), door = mesh(leaf(), [3, 3, 3, 3]), wheel = mesh(handle(), [3, 3, 3, 3]), open = 0, no = 0, empty = gl.createVertexArray();

    // sheets
    var B = [];
    function sheetQuad(A, b, c, d, col, kind) { [[A, 0, 0], [b, 1, 0], [c, 1, 1], [A, 0, 0], [c, 1, 1], [d, 0, 1]].forEach(function (v) { B.push(v[0][0], v[0][1], v[0][2], col[0], col[1], col[2], kind, v[1], v[2]); }); }
    for (var i = 0; i < 4; i++) {
      var a = i * 1.5708, ca = Math.sin(a), sa = Math.cos(a), w = 1.5;
      sheetQuad([ca * WALL - sa * w, .02, sa * WALL + ca * w], [ca * WALL + sa * w, .02, sa * WALL - ca * w], [ca * WALL + sa * w, 4.1, sa * WALL - ca * w], [ca * WALL - sa * w, 4.1, sa * WALL + ca * w], BLUE, 1);
    }
    sheetQuad([16.6, .02, 1.6], [16.6, .02, -1.6], [16.6, 2.9, -1.6], [16.6, 2.9, 1.6], CYAN, 1);
    [[0, 24, BLUE], [24, 0, BLUE], [-24, 0, BLUE], [0, -24, BLUE], [16.6, 0, CYAN]].forEach(function (q) {   // evidence goes up
      var f = 15.2 / Math.max(15.2, Math.hypot(q[0], q[1])), y0 = q[0] === 16.6 ? 5.2 : 5.4, tx = q[0] === 16.6 ? 15.2 : q[0] * f, tz = q[0] === 16.6 ? 0 : q[1] * f;
      [[.16, 0], [0, .16]].forEach(function (d) { sheetQuad([q[0] - d[0], y0, q[1] - d[1]], [q[0] + d[0], y0, q[1] + d[1]], [tx + d[0], 11.4, tz + d[1]], [tx - d[0], 11.4, tz - d[1]], VIOLET, 0); });
    });
    [[.2, 0], [0, .2]].forEach(function (d) { sheetQuad([-d[0], 10.9, -d[1]], [d[0], 10.9, d[1]], [d[0], 19, d[1]], [-d[0], 19, -d[1]], AMBER, 0); });
    var sheets = mesh(new Float32Array(B), [3, 4, 2]);

    // travellers: each picks a gate, comes in, circles, visits a district or the vault, and leaves
    var NT = light ? 90 : 190, R = rng(5), W = [], TAIL = light ? 5 : 8, LAMPS = [], buf, dyn;
    for (i = 0; i < 4; i++) { a = i * 1.5708; LAMPS.push([Math.sin(a) * (WALL + .8), 4.4, Math.cos(a) * (WALL + .8), 5.5, BLUE, .34], [Math.sin(a) * (WALL + .8), .4, Math.cos(a) * (WALL + .8), 5, BLUE, .22]); }
    var DOORLAMP = LAMPS.length + 1;
    LAMPS.push([0, 6.3, 3.4, 7, AMBER, .22], [0, 3.3, 3.8, 6, AMBER, .30], [0, 13.6, 0, 2.2, AMBER, .9], [0, .8, 4.8, 6, AMBER, .16], [16.6, 4.4, 0, 3.4, AMBER, .5], [16.6, 2.6, 0, 4.4, CYAN, .3]);
    buf = new Float32Array((NT * TAIL + LAMPS.length) * 8); dyn = mesh(buf, [4, 4], gl.DYNAMIC_DRAW);
    for (i = 0; i < NT; i++) W.push({ g: Math.floor(R() * 4), g2: Math.floor(R() * 4), o: R(), v: .016 + R() * .018, k: R() < .4 ? 0 : R() < .55 ? 1 : 2, bad: i % 9 === 4, vault: i % 11 === 2, lane: (R() < .5 ? -1 : 1) * (.32 + R() * .42), dir: R() < .5 ? 1 : -1 });
    var COL = [[1, 1, 1], [.16, .95, .62], [.66, .46, 1]], COLD = [[.10, .33, .85], [.02, .60, .42], [.45, .27, .92]];
    function at(w, u) {     // u: 0 to 1 along the trip
      var A = w.g * 1.5708, sA = Math.sin(A), cA = Math.cos(A), r, th, bad = 0;
      function rad(rr, ang, lane) { return [Math.sin(ang) * rr + Math.cos(ang) * lane, 0, Math.cos(ang) * rr - Math.sin(ang) * lane]; }
      if (w.bad) {          // refused at the gate
        if (u < .5) { r = 70 - (70 - WALL - .9) * Math.pow(u / .5, .8); bad = u > .44 ? 1 : 0; return [rad(r, A, w.lane), bad]; }
        if (u < .58) return [rad(WALL + .9, A, w.lane), 1];
        r = WALL + .9 + 46 * Math.pow((u - .58) / .42, 1.3); return [rad(r, A, -w.lane), 1];
      }
      if (u < .32) return [rad(70 - (70 - 13.25) * Math.pow(u / .32, .85), A, w.lane), 0];
      if (w.vault) {
        if (u < .46) return [rad(13.25 - 8.6 * (u - .32) / .14, A, w.lane * .8), 2];
        if (u < .56) return [rad(4.65, A + (u - .46) * 3, w.lane * .8), 2];
        if (u < .70) return [rad(4.65 + 8.6 * (u - .56) / .14, A, -w.lane * .8), 0];
        return [rad(13.25 + 57 * Math.pow((u - .70) / .30, 1.2), A, -w.lane), 0];
      }
      var B2 = w.g2 * 1.5708, span = ((B2 - A) * w.dir + 12.56637) % 6.28318; if (span < .2) span = 6.28318; span *= w.dir;
      if (u < .70) { th = A + span * (u - .32) / .38; r = 13.25 + w.lane * .7; return [[Math.sin(th) * r, 0, Math.cos(th) * r], 0]; }
      return [rad(13.25 + 57 * Math.pow((u - .70) / .30, 1.2), B2, w.lane), 0];
    }
    function travel(T, dark) {
      var j = 0;
      for (var i = 0; i < NT; i++) {
        var w = W[i], u = (w.o + T * w.v) % 1, c = dark ? COL[w.k] : COLD[w.k], q = 0;
        for (var t = 0; t < TAIL; t++) {
          var uu = Math.max(0, u - t * .0011), s = at(w, uu), p = s[0]; if (t === 0) q = s[1];
          var cc = q === 1 ? (dark ? RED : [.88, .10, .22]) : q === 2 ? (dark ? AMBER : [.85, .45, .02]) : c, fade = Math.min(1, u * 14, (1 - u) * 14) * (t ? Math.pow(1 - t / TAIL, 1.5) * .5 : 1);
          buf[j++] = p[0]; buf[j++] = .26; buf[j++] = p[2]; buf[j++] = (dark ? 1.05 : .62) * (1 - t / TAIL * .6); buf[j++] = cc[0]; buf[j++] = cc[1]; buf[j++] = cc[2]; buf[j++] = fade;
        }
      }
      LAMPS.forEach(function (l, n) { var d = n === DOORLAMP, c = d && no ? mix3(l[4], RED, no) : l[4]; buf[j++] = l[0]; buf[j++] = l[1]; buf[j++] = l[2]; buf[j++] = l[3] * (d ? 1 + open * .55 + no * .4 : 1); buf[j++] = c[0]; buf[j++] = c[1]; buf[j++] = c[2]; buf[j++] = dark ? -l[5] * (d ? 1 + open * 1.5 + no * 2 : 1) : d ? -.5 * no - .25 * open : 0; });
      gl.bindBuffer(gl.ARRAY_BUFFER, dyn.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf);
    }

    // shadow map, drawn once per light
    var st = gl.createTexture(), fb = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, st); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SH, SH, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, st, 0); gl.drawBuffers([gl.NONE]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    var ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), FLIP = new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), md, LP;
    function haloAt(T) { var a = T * .035, c = Math.cos(a), s = Math.sin(a), tl = .085, ct = Math.cos(tl), sn = Math.sin(tl); return new Float32Array([c, s * sn, -s * ct, 0, 0, ct, sn, 0, s, -c * sn, c * ct, 0, 0, 12.0, 0, 1]); }
    function ease01(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
    function doorAt() { var a = -1.85 * ease01((open - .28) / .72), c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, HINGE - c * HINGE - s * DZ, 0, DZ + s * HINGE - c * DZ, 1]); }
    function wheelAt(D) { var a = -4.2 * ease01(open / .4), c = Math.cos(a), s = Math.sin(a); return mul(D, new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 3.3, DZ, 1])); }
    function part(u, X, m) { gl.uniformMatrix4fv(u.MM, false, X); gl.bindVertexArray(m.a); gl.drawArrays(gl.TRIANGLES, 0, m.n); }
    function setMood(m) {
      md = m; var c = [m.L[0] * 60, m.L[1] * 60, m.L[2] * 60]; LP = mul(ortho(33, 10, 120), look(c, [0, 2, 0]));
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SH, SH); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 3);
      gl.useProgram(shad.p); gl.uniformMatrix4fv(shad.u.LP, false, LP); gl.uniformMatrix4fv(shad.u.MM, false, ID); gl.bindVertexArray(town.a); gl.drawArrays(gl.TRIANGLES, 6, town.n - 6);
      gl.uniformMatrix4fv(shad.u.MM, false, haloAt(0)); gl.bindVertexArray(ring.a); gl.drawArrays(gl.TRIANGLES, 0, ring.n);
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    function inv(m) { var r = new Float32Array(16), a = [], i, j, k; for (i = 0; i < 4; i++) { a.push([]); for (j = 0; j < 4; j++) a[i].push(m[j * 4 + i]); for (j = 0; j < 4; j++) a[i].push(i === j ? 1 : 0); } for (i = 0; i < 4; i++) { var p = i; for (j = i + 1; j < 4; j++) if (Math.abs(a[j][i]) > Math.abs(a[p][i])) p = j; var t = a[i]; a[i] = a[p]; a[p] = t; var d = a[i][i]; for (k = 0; k < 8; k++) a[i][k] /= d; for (j = 0; j < 4; j++) if (j !== i) { d = a[j][i]; for (k = 0; k < 8; k++) a[j][k] -= d * a[i][k]; } } for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) r[j * 4 + i] = a[i][4 + j]; return r; }

    function draw(cam, T) {
      var W0 = cv.width, H0 = cv.height, asp = W0 / H0;
      var VP = mul(persp(cam.f, asp, .3, 260, cam.x, cam.y), look(cam.e, cam.t)), dark = md.night > .5;
      gl.viewport(0, 0, W0, H0); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.BLEND); gl.depthMask(false); gl.disable(gl.DEPTH_TEST);
      gl.useProgram(sky.p); gl.uniformMatrix4fv(sky.u.IV, false, inv(VP)); gl.uniform3fv(sky.u.E, cam.e); gl.uniform3fv(sky.u.L, md.L); gl.uniform3fv(sky.u.fogC, md.fog); gl.uniform3fv(sky.u.zen, md.zen); gl.uniform3fv(sky.u.glow, md.glow); gl.uniform1f(sky.u.night, md.night); gl.uniform1f(sky.u.T, T);
      gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
      gl.useProgram(main.p); var u = main.u;
      gl.uniformMatrix4fv(u.VP, false, VP); gl.uniformMatrix4fv(u.LP, false, LP); gl.uniformMatrix4fv(u.MM, false, ID); gl.uniform3fv(u.E, cam.e); gl.uniform3fv(u.L, md.L); gl.uniform3fv(u.sunC, md.sun); gl.uniform3fv(u.skyC, md.sky); gl.uniform3fv(u.gndC, md.gnd); gl.uniform3fv(u.fogC, md.fog);
      gl.uniform1f(u.night, md.night); gl.uniform1f(u.T, T); gl.uniform1f(u.fogD, md.fd * (cam.fog || 1)); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, st); gl.uniform1i(u.SM, 0);
      var HM = haloAt(T), DM = doorAt(), WM = wheelAt(DM);
      gl.uniform1f(u.gloss, light ? 0 : 1); gl.uniform4f(u.B, cam.b ? cam.b[0] : 0, cam.b ? cam.b[1] : 0, cam.b ? cam.b[2] : 0, W0);
      if (!light) {                                                              // the city again, upside down, under a glossy ground
        gl.uniformMatrix4fv(u.MM, false, FLIP); gl.bindVertexArray(town.a); gl.drawArrays(gl.TRIANGLES, 6, town.n - 6);
        part(u, mul(FLIP, HM), ring); part(u, mul(FLIP, DM), door); part(u, mul(FLIP, WM), wheel);
        gl.uniformMatrix4fv(u.MM, false, ID); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      }
      gl.bindVertexArray(town.a); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 6, town.n - 6);
      part(u, HM, ring); part(u, DM, door); part(u, WM, wheel);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, dark ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      gl.useProgram(sheet.p); gl.uniformMatrix4fv(sheet.u.VP, false, VP); gl.uniform1f(sheet.u.night, md.night); gl.uniform1f(sheet.u.T, T); gl.bindVertexArray(sheets.a); gl.drawArrays(gl.TRIANGLES, 0, sheets.n);
      travel(T, dark);
      gl.useProgram(pts.p); gl.uniformMatrix4fv(pts.u.VP, false, VP); gl.uniform1f(pts.u.night, md.night); gl.uniform4f(pts.u.B, cam.b ? cam.b[0] : 0, cam.b ? cam.b[1] : 0, cam.b ? cam.b[2] : 0, W0); gl.uniform1f(pts.u.sz, H0 / Math.tan(cam.f * Math.PI / 360) * .62); gl.bindVertexArray(dyn.a); gl.drawArrays(gl.POINTS, 0, NT * TAIL + LAMPS.length);
      gl.depthMask(true); gl.disable(gl.BLEND);
    }
    return { gl: gl, draw: draw, mood: setMood, door: function (k, r) { open = k; no = r || 0; } };
  }
  window.rtWorld = { World: World, PLACES: PLACES, mood: mood };
  if (!root.hasAttribute("data-w")) return;

  /* ---- on a page --------------------------------------------------------------------------------------------- */
  function store(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  var forced = false; try { forced = localStorage.getItem("rt-world") === "on"; } catch (e) {}
  var phone = Math.min(screen.width, screen.height) < 700, weak = phone || (navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4;
  var cv = document.createElement("canvas"); cv.id = "w3"; cv.setAttribute("aria-hidden", "true");
  var world = null, READ = !!document.querySelector("body.read, .cs-art, article.post");
  function giveUp() { root.classList.remove("w3-fly", "w3-on", "w3-maybe"); if (cv.parentNode) cv.parentNode.removeChild(cv); store("rt-gl", "0"); }
  try { world = World(cv, { force: forced, light: weak }); } catch (e) { world = null; if (window.console) console.warn("3D view off:", e.message); }
  if (!world) { giveUp(); return; }
  document.body.insertBefore(cv, document.body.firstChild);
  store("rt-gl", "1");

  var still = window.matchMedia("(prefers-reduced-motion: reduce)");
  function calm() { return still.matches || root.classList.contains("motion-off"); }
  function isNight() { return root.getAttribute("data-theme") !== "light"; }
  function hour() { var d = new Date(); return d.getHours() + d.getMinutes() / 60; }

  // the vault: open until the end time this tab remembers
  function vaultEnd() { return parseFloat(root.getAttribute("data-vault") || store("rt-vault")) || 0; }
  var doorK = Date.now() < vaultEnd() ? 1 : 0, noAt = 0, shut = 0;
  function door(dt) {                                                                    // true while the door or the red light is moving
    var goalK = Date.now() < vaultEnd() ? 1 : 0, was = doorK, r = Math.max(0, 1 - (performance.now() - noAt) / 1500);
    if (calm()) { doorK = goalK; r = 0; } else doorK = goalK > doorK ? Math.min(1, doorK + dt / 2.1) : Math.max(0, doorK - dt / 1.5);
    world.door(doorK, noAt ? r : 0);
    return doorK !== goalK || doorK !== was || noAt && r > 0;
  }
  function vaultChanged() {
    clearTimeout(shut); var left = vaultEnd() - Date.now(); if (left > 0) shut = setTimeout(vaultChanged, left + 60);
    var n = parseFloat(root.getAttribute("data-vault-no")) || 0; if (n && Date.now() - n < 400) noAt = performance.now();
    wake();
  }

  var scale = 1, soft = 1, W = 0, H = 0, tall = false, T = parseFloat(store("rt-t")) || 40, stops = [];
  // The picture takes the size of the canvas on the page, not of the window. On a phone the canvas also covers the
  // part behind the browser's toolbar, so the city keeps its shape and does not jump when the toolbar slides away.
  function size() {
    W = cv.clientWidth || window.innerWidth; H = cv.clientHeight || window.innerHeight; tall = W / H < .95;
    var d = Math.min(window.devicePixelRatio || 1, weak ? 1.25 : 1.5), cap = weak ? 9e5 : 1.9e6; d = Math.min(d, Math.sqrt(cap / (W * H))) * scale * soft;
    var w = Math.max(2, Math.round(W * d)), h = Math.max(2, Math.round(H * d)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  }
  function pose(name, stop) { var p = PLACES[name] || PLACES.home, s = tall ? (stop ? [0, name === "home" ? -.50 : p.h || .34] : p.p) : p.s; return { e: tall && p.q || p.e, t: p.t, f: tall ? Math.min(62, p.f * 1.42) : p.f, x: s[0] * (W > 1100 || tall ? 1 : .7), y: s[1] }; }
  function blend(a, b, k) { return { e: mix3(a.e, b.e, k), t: mix3(a.t, b.t, k), f: mix(a.f, b.f, k), x: mix(a.x, b.x, k), y: mix(a.y, b.y, k) }; }
  // between two stops the camera climbs over the roofs, it does not cut through the houses
  function over(a, b, k) { var c = blend(a, b, k), up = 2 + Math.hypot(a.e[0] - b.e[0], a.e[2] - b.e[2]) * .17; c.e[1] += Math.sin(k * Math.PI) * up; return c; }
  function ease(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }

  // A page can have stops: elements with data-place. The camera is at a stop when it is in the middle of the window.
  function measure() { stops = Array.prototype.map.call(document.querySelectorAll("[data-place]"), function (el) { var r = el.getBoundingClientRect(); return { y: r.top + window.pageYOffset + r.height / 2, h: r.height, p: el.getAttribute("data-place") }; }); }
  function wanted() {
    var y = window.pageYOffset, half = window.innerHeight / 2, mid = y + half, base = root.getAttribute("data-w"), i, a, b;
    if (stops.length > 1) {
      if (mid <= stops[0].y) return pose(stops[0].p, 1);
      for (i = 0; i < stops.length - 1; i++) {
        a = stops[i]; b = stops[i + 1];
        if (mid < b.y) { var k = (mid - a.y) / (b.y - a.y); return calm() ? pose(k < .5 ? a.p : b.p, 1) : over(pose(a.p, 1), pose(b.p, 1), ease((k - .22) / .56)); }
      }
      base = stops[stops.length - 1].p;
    }
    var c = pose(base, stops.length > 1); if (calm()) return c;
    var from = stops.length > 1 ? stops[stops.length - 1].y - half : 0, s = Math.max(0, y - from) / 2600, an = .62 * (1 - Math.exp(-s)), d = sub(c.e, c.t), co = Math.cos(an), si = Math.sin(an);
    return { e: [c.t[0] + d[0] * co + d[2] * si, c.e[1] + Math.abs(d[1]) * .35 * an, c.t[2] - d[0] * si + d[2] * co], t: c.t, f: c.f, x: c.x, y: c.y };
  }

  // arriving from another page of the site: start where that page was, and fly here
  var cam = null, flight = null, saved = null;
  try { saved = JSON.parse(store("rt-cam") || "null"); } catch (e) {}
  size(); measure();
  if (saved && Date.now() - saved.at < 18e5 && !calm()) { var dist = Math.hypot(saved.e[0] - pose(root.getAttribute("data-w")).e[0], saved.e[2] - pose(root.getAttribute("data-w")).e[2]); flight = { a: saved, k: 0, up: 5 + dist * .30, dur: 1.4 + Math.min(1.1, dist / 45) }; }

  var light = null, goal = isNight(), px = 0, py = 0, cx = 0, cy = 0, last = 0, awake = 0, raf = 0, shown = false, times = [], turn = null;
  function setLight(now) { world.mood(light = mood(goal, hour())); }
  function lerpMood(a, b, k) { var o = {}; Object.keys(b).forEach(function (n) { o[n] = typeof b[n] === "number" ? mix(a[n], b[n], k) : mix3(a[n], b[n], k); }); o.L = k < .5 ? a.L : b.L; return o; }
  function near(a, b) { return Math.hypot(a.e[0] - b.e[0], a.e[1] - b.e[1], a.e[2] - b.e[2]) + Math.abs(a.x - b.x) * 4 + Math.abs(a.f - b.f) < .02; }
  function frame(now) {
    raf = 0; if (document.hidden) return;
    var dt = Math.min(.1, (now - last) / 1000), idle = now - awake > 1200 && !flight && !turn;
    if (idle && dt < .031 && shown) { raf = requestAnimationFrame(frame); return; }      // 30 frames a second is plenty at rest
    if (last && shown && !idle) { times.push(now - last); if (times.length === 45) judge(); }
    last = now; if (!calm()) T += dt;
    var kk = parseFloat(root.style.getPropertyValue("--k")) || 0, so = kk > .62 ? .42 : READ ? .6 : 1; if (so !== soft) { soft = so; size(); }   // behind text the city is drawn small and soft
    var g = wanted();
    if (calm() || !cam && !flight) cam = g;
    else if (flight) {
      flight.k += dt / flight.dur; var k = ease(flight.k); cam = blend(flight.a, g, k); cam.e = [cam.e[0], cam.e[1] + Math.sin(k * Math.PI) * flight.up, cam.e[2]];
      if (flight.k >= 1) flight = null;
    } else cam = blend(cam, g, 1 - Math.exp(-dt * 6));
    cx = mix(cx, px, 1 - Math.exp(-dt * 4)); cy = mix(cy, py, 1 - Math.exp(-dt * 4));
    var view = cam;
    if (!calm() && (cx || cy)) { var d = sub(cam.e, cam.t), r = Math.hypot(d[0], d[2]), n = [d[2] / r, 0, -d[0] / r]; view = { e: [cam.e[0] + n[0] * cx * r * .045, cam.e[1] - cy * r * .022, cam.e[2] + n[2] * cx * r * .045], t: cam.t, f: cam.f, x: cam.x, y: cam.y }; }
    if (turn) { turn.k = Math.min(1, turn.k + dt / 1.1); var m = lerpMood(turn.a, turn.b, ease(turn.k)); if (!turn.s && turn.k > .5) turn.s = 1; world.mood(light = m); if (turn.k === 1) { turn = null; setLight(); } }
    var cl = parseFloat(root.style.getPropertyValue("--cl")), cr = parseFloat(root.style.getPropertyValue("--cr"));
    view.b = cr > cl ? [cl / W, cr / W, stops.length ? Math.max(0, 1 - window.pageYOffset / (window.innerHeight * .6)) * (tall ? .3 : 1) : 1] : null;
    var moving = door(dt);
    world.draw(view, T);
    if (!shown) { shown = true; root.classList.add("w3-on"); root.classList.remove("w3-fly"); }
    if (calm() ? !near(cam, wanted()) || turn : now - awake < 20000 || flight || turn || moving) raf = requestAnimationFrame(frame);
  }
  function judge() {                                                                     // too slow: draw fewer pixels, then stop moving
    var s = times.slice().sort(function (a, b) { return a - b; }), mid = s[22]; times = [];
    if (mid < 30) return; if (scale > .55) { scale *= .74; size(); return; }
    if (mid > 60 && !forced) giveUp(), document.hidden || (world.draw = function () {});
  }
  function wake() { awake = performance.now(); if (!raf && !document.hidden) { last = awake - 16; raf = requestAnimationFrame(frame); } }

  setLight(); wake(); if (vaultEnd()) vaultChanged();
  document.addEventListener("rt-vault", vaultChanged);
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", function () { size(); measure(); wake(); });
  window.addEventListener("load", function () { measure(); wake(); });
  if (window.ResizeObserver) new ResizeObserver(function () { measure(); }).observe(document.body);
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) window.addEventListener("pointermove", function (e) { px = e.clientX / W * 2 - 1; py = e.clientY / H * 2 - 1; wake(); }, { passive: true });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) wake(); });
  new MutationObserver(function () {
    if (isNight() !== goal) { goal = isNight(); if (calm()) setLight(); else turn = { a: light, b: mood(goal, hour()), k: 0 }; }
    wake();
  }).observe(root, { attributes: true, attributeFilter: ["data-theme", "class"] });
  window.addEventListener("pagehide", function () { if (cam) store("rt-cam", JSON.stringify({ e: cam.e, t: cam.t, f: cam.f, x: cam.x, y: cam.y, at: Date.now() })); store("rt-t", String(T % 5000)); });
  cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); giveUp(); });
})();
