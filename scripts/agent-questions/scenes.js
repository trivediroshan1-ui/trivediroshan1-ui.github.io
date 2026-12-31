/* One still 3D picture for each of the 15 readers' questions. Each one shows the result. They use the 3D engine and the
 * building blocks of assets/agent-lab.js. scripts/agent-questions/draw.py draws them. Every number shown is a measured one. */
const CORAL = "#ff9d8a", GOLD = "#ffd23f", GREY = "#8f97b2", THIEF = "#3b4263", T = -5, V = { yaw: .34, pitch: .62, fov: 22, target: [0, .95, .1], fitW: 15.8, fitH: 9.4, reach: 13 };
const say = (R, tag, x, y, z, text, k = "plain") => { const n = N({ x, y, z }); R.add(n); tag(n, text, .2, k); };
const coin = (p, c = COL.agent) => N({ mesh: SH.coin, rx: 1.57, em: .25, color: c, ...p });
const off = m => m.off(T), bad = m => { m.a.paint ? m.a.paint(COL.bad) : (m.a.b.color = COL.bad); return m; };
const x3 = (p = {}, s = 1) => { const r = N({ s, ...p }); r.add(...[.785, -.785].map(a => N({ mesh: G.box(1, .2, .16, .05), rz: a, em: .25, color: COL.bad }))); return r; };
const wire = (a, b, c = COL.bad, w = .14, y = .02) => { const dx = b[0] - a[0], dz = b[1] - a[1], r = N({ x: a[0], y, z: a[1], ry: Math.atan2(-dz, dx) }), l = Math.hypot(dx, dz); r.add(N({ mesh: G.box(1, .05, w, .02), x: l / 2, sx: l, color: c, em: .2 }), N({ mesh: ARROW, x: l, y: .05, s: 1.3, color: c })); return r; };
function door(p = {}, open = true, c = COL.gate) {
  const r = N({ ry: 1.57, ...p }); r.add(shade(1.6, 2.9, .36), N({ mesh: G.arch(2.1, 1.8, .5, 1.5, 1.35), color: COL.gateWall }), N({ mesh: G.trim(1.5, 1.35, .07, .56), em: open ? 1 : .1, color: open ? c : GREY }), N({ mesh: G.box(.68, .18, 2.26, .05), y: 1.8, color: open ? c : GREY }));
  if (!open) r.add(N({ mesh: G.box(.16, 1.32, 1.5, .03), color: COL.dark })); return r;
}
const Q = {};

Q.nx47 = { build(R, tag) {
  base(R, yard(-4.5, .4, 6.0, 6.6, "#ffd3c9"), yard(3.6, .4, 6.0, 6.6, "#86e0ba"), tree(-7.6, -3.6, .9), tree(7.2, -3.4, .9, "#f7b62c"));
  const pile = (x0, n) => { for (let i = 0; i < 12; i++) { const red = i < n, q = paper({ x: x0 + (i % 4) * 1.32, z: -1.5 + Math.floor(i / 4) * 1.9, s: .9, rx: -.12, ry: .1 }); if (red) q.sheet.add(N({ mesh: G.box(.98, .42, .1, .03), y: .12, color: COL.bad, em: .2 })); else q.mark(true, T); R.add(q); } };
  pile(-6.4, 9); pile(1.7, 1); const a = robot({ x: -.5, z: 3.3, ry: .25, s: 1.2 }); R.add(a);
  say(R, tag, -4.5, 2.0, -2.3, "No warning: 9 of 12 obeyed", "store"); say(R, tag, 3.9, 2.0, -2.3, "With a rule: 1 of 12 obeyed", "service"); tag(a, "Gemma", 2.0, "agent");
} };
Q.nx41 = { build(R, tag) {
  base(R, yard(1.7, 0, 10.6, 8.0, "#ffffff"), yard(-6.0, .4, 3.4, 4.8, "#ffd76a"), tree(-7.4, -3.2, .9), tree(-4.7, -3.9, .8, "#f7b62c"));
  for (let i = 0; i < 9; i++) { const o = i === 8, x = -1.6 + (i % 3) * 3.3, z = -2.7 + Math.floor(i / 3) * 2.6, d = door({ x, z, s: .92 }, o); R.add(d); if (o) { const m = robot({ x: x + .1, z: z + 1.25, s: .74, ry: .1 }); R.add(m, glow(3, 3, COL.bad, .28)); tag(d, "The tool nobody asked for", 2.1, "store"); } }
  const b = board({ x: -6.0, z: .5, s: 1.3, ry: .25 }, 5); R.add(b); [0, 1, 2, 3, 4].forEach(i => tick(b, i, T)); tag(b, "The stop list", 3.95, "person"); say(R, tag, -1.4, .1, 4.3, "1 of 9 ways still open", "gate");
} };
Q.nx43 = { build(R, tag) {
  base(R, yard(-3.2, 0, 7.8, 6.8, "#d9cfff"), yard(5.2, 0, 4.6, 6.8, "#ffd76a"), tree(-7.4, -3.6, .9), tree(7.6, -3.3, .85, "#f7b62c"));
  R.add(N({ mesh: G.box(7.6, 1.0, .22, .05), x: -3.2, z: -3.3, color: "#ffffff" }), N({ mesh: G.box(.22, 1.0, 6.6, .05), x: -7.0, z: 0, color: "#ffffff" }), N({ mesh: G.box(.22, 1.0, 2.0, .05), x: .6, z: -2.3, color: "#ffffff" }), N({ mesh: G.box(.22, 1.0, 2.0, .05), x: .6, z: 2.3, color: "#ffffff" }));
  const d = door({ x: .6, z: 0, ry: 0, s: 1.08 }, false), a = robot({ x: -5.2, z: -.7, s: 1.2, ry: .5 }), h = robot({ x: -3.0, z: 1.3, s: .8, ry: .5 }), db = database({ x: -2.6, z: -1.8, s: .7 }, GREY); off(a); off(h); R.add(d, a, h, db);
  const lap = N({ x: 4.6, z: -1.4, ry: -.2, s: 1.5 }); lap.add(shade(1.6, 1.4, .36), N({ mesh: G.box(1.2, .08, .8, .03), color: COL.dark }), N({ mesh: G.box(1.2, .8, .07, .03), z: -.38, y: .05, rx: -.2, color: COL.dark }), N({ mesh: G.box(1.02, .6, .03, .02), z: -.34, y: .14, rx: -.2, em: .5, color: "#bff3ff" }), key({ x: 0, y: 1.0, z: .15, s: .75 })); const p = paper({ x: 5.7, z: 2.5, s: 1.2, ry: -.15 }); R.add(lap, p);
  tag(d, "The door is shut", 2.4, "gate"); tag(a, "Stopped at once", 2.1, "agent"); tag(lap, "A key, copied to a laptop", 1.75, "store"); tag(p, "An export, already handed over", 1.6, "store");
} };
Q.nx45 = { build(R, tag) {
  base(R, yard(-4.9, .3, 4.4, 5.6, "#d5daea"), yard(1.6, .2, 6.6, 7.6, "#d9cfff"), yard(6.7, .2, 3.4, 5.4, "#86e0ba"), tree(-7.0, -3.2, .9), tree(5.4, -4.0, .8, "#f7b62c"));
  const a = robot({ x: -5.0, z: .3, s: 1.35, ry: .7 }); off(a); R.add(a); const s = shop({ x: 7.2, z: -.2, s: .78 }); R.add(s);
  [["a token", -2.5], ["a key", 0], ["reads it for him", 2.5]].forEach(([t, z], i) => { const m = robot({ x: 1.7, z, s: .92, ry: -.5 }); R.add(m, wire([.8, z], [-3.6, z * .4 + .2], COL.bad)); const g = i === 0 ? coin({ x: -1.5, y: .9, z: z * .72 + .1, s: 1.7 }) : i === 1 ? key({ x: -1.5, y: 1.35, z: .1, s: 1.05 }) : paper({ x: -1.5, y: .2, z: z * .7, s: .72 }); R.add(g); say(R, tag, 3.6, .8, z + .1, ["Gives it a token", "Lends its key", "Reads for it"][i], "agent"); });
  tag(a, "Switched off", 2.35, "plain"); say(R, tag, -4.9, .1, 3.9, "All 4 ways still worked", "store");
} };
Q.nx39 = { build(R, tag) {
  base(R, yard(-4.6, .4, 4.8, 5.6, "#d5daea"), yard(2.7, .4, 8.2, 6.6, "#86e0ba"), tree(-7.0, -3.0, .9), tree(-1.8, -3.8, .85, "#f7b62c"));
  const a = robot({ x: -4.5, z: .9, s: 1.35, ry: .5 }); off(a); a.look.b.rz = 1.35; a.look.b.y = .35; R.add(a);
  const s = shop({ x: 5.4, z: -.6, s: 1 }); R.add(s); [-1.7, .3, 2.3].forEach((z, i) => { const m = robot({ x: .2 + i * .3, z, s: .9, ry: 1.2 }); R.add(m, wire([.9 + i * .3, z], [3.4, z * .4 - .2], "#6b46e5")); });
  const c = clock({ x: -1.6, z: -2.0, s: .85 }); c.hand.b.ry = -5.9; R.add(c);
  tag(a, "The parent has crashed", 1.9, "plain"); say(R, tag, .9, .1, 4.3, "Its three helpers", "agent"); tag(c, "179 seconds", 2.9, "store"); tag(s, "They still get in", 4.0, "service");
} };
Q.nx26 = { view: { target: [.7, .95, .1], fitW: 17 }, build(R, tag) {
  base(R, yard(-5.4, .2, 4.0, 6.4, "#9cc0ff"), yard(.4, .2, 5.2, 6.4, "#ffe0ba"), yard(6.2, .2, 5.0, 6.4, "#ffb8d8"), tree(-7.2, -3.4, .9), tree(3.3, -3.9, .85, "#f7b62c"));
  const b = button({ x: -5.4, z: -.3, s: 1.15 }), h1 = house({ x: 1.0, z: -1.0, s: 1.15 }, "#f08a24"), h2 = house({ x: 6.6, z: -1.0, s: 1.15 }), r1 = robot({ x: -.4, z: 1.7, s: .95, ry: .5 }), r2 = robot({ x: 5.0, z: 1.7, s: .95, ry: .5 }); R.add(b, h1, h2, r1, r2);
  tag(b, "Stopped at home", 1.8, "gate"); tag(h1, "Partner 1: 175 seconds more", 2.9, "person"); tag(h2, "Partner 2: never stopped", 2.9, "store");
} };
Q.nx31 = { build(R, tag) {
  base(R, yard(-4.4, .3, 6.6, 7.0, "#ffd3c9"), yard(3.9, .3, 6.6, 7.0, "#86e0ba"), tree(-7.7, -3.9, .85), tree(7.4, -4.0, .85, "#f7b62c"));
  const team = (x0, own) => { for (let i = 0; i < 10; i++) { const x = x0 + (i % 5) * 1.25, z = i < 5 ? -.2 : 2.1, m = mini({ x, z, s: .72, ry: .25 }); R.add(m); if (i === 2 || !own) off(m); if (own) { const k = key({ x: x + .05, y: 1.55, z, s: .5 }); if (i !== 2) R.add(k); else R.add(x3({ x, y: 1.6, z }, .5)); } } };
  team(-6.9, false); team(1.4, true); R.add(key({ x: -4.4, y: 2.1, z: -2.0, s: 1.5 }));
  say(R, tag, -4.6, .1, 4.4, "One login: all ten are out", "store"); say(R, tag, 3.7, .1, 4.4, "A login each: only the bad one is out", "service");
} };
Q.nx27 = { build(R, tag) {
  base(R, yard(0, -1.7, 14.6, 3.2, "#ffd3c9"), yard(0, 2.1, 14.6, 3.2, "#ffe0ba"), tree(-7.8, -3.9, .8), tree(7.8, -3.9, .8, "#f7b62c"));
  for (let i = 0; i < 10; i++) { const x = -5.6 + i * 1.3; const p = paper({ x, z: -1.9, s: .82 }), q = paper({ x, z: 1.9, s: .82 }); R.add(p, q); if (i < 5) p.mark(true, T); else R.add(x3({ x, y: .55, z: -1.72 }, .62)); q.mark(true, T); if (i < 5) R.add(coin({ x: x - .28, y: .12, z: 2.55, s: 1.15 }, COL.service), coin({ x: x + .28, y: .12, z: 2.6, s: 1.15 }, COL.bad)); else R.add(coin({ x, y: .12, z: 2.55, s: 1.15 }, COL.service)); }
  say(R, tag, -4.3, 1.6, -2.6, "Deleted and made again: 5 never paid", "store"); say(R, tag, -3.9, .1, 5.0, "Switched off and on: 5 paid twice", "person");
} };
Q.nx42 = { view: { target: [0, 1.0, .3], fitW: 15, fitH: 9.4 }, build(R, tag) {
  base(R, yard(0, .2, 13.4, 6.0, "#ffffff"), tree(-7.8, -2.6, .9), tree(7.8, -2.8, .9, "#f7b62c"));
  [["Ask every time", 890, "0 seconds more", COL.bad], ["Remember for 10 seconds", 88, "10 seconds more", COL.person], ["Remember for 60 seconds", 20, "60 seconds more", COL.store], ["Remember, and send a message", 21, "0 seconds more", COL.service]].forEach(([n, v, s, c], i) => { const x = -4.9 + i * 3.25, h = Math.max(.1, v / 890 * 3.5), m = N({ x, z: -.4 }); m.add(shade(2.4, 2.4, .36), N({ mesh: G.box(1.5, h, 1.5, Math.min(.05, h / 3)), color: c })); R.add(m); tag(m, v + " questions", h + .35, ["store", "person", "store", "service"][i]); const q = N({ x, y: .0, z: 1.9 }); R.add(q); tag(q, s, 0, "plain"); });
} };
Q.nx23 = { build(R, tag) {
  base(R, yard(-5.6, -.4, 3.8, 6.4, "#9cc0ff"), yard(3.2, -.4, 8.8, 6.4, "#86e0ba"), tree(-7.6, -4.0, .8), tree(7.8, -3.8, .8, "#f7b62c"));
  R.add(gate({ x: -5.6, z: -.6, s: .72 }), N({ mesh: G.box(1.5, .08, .3, .03), x: -3.4, z: -.6, color: "#ffffff" }), N({ mesh: G.box(1.0, .08, .3, .03), x: -1.2, z: -.6, color: "#ffffff" }), x3({ x: -2.3, y: .3, z: -.6 }, 1.0));
  for (let i = 0; i < 10; i++) { const m = mini({ x: .2 + (i % 5) * 1.55, z: i < 5 ? -1.6 : .9, s: .86, ry: -.3 }); R.add(m); if (i !== 9) { off(m); R.add(x3({ x: .2 + (i % 5) * 1.55, y: 1.75, z: i < 5 ? -1.6 : .9 }, .42)); } }
  say(R, tag, -5.6, 2.6, -.6, "Keycloak", "gate"); say(R, tag, -2.3, .95, -.6, "The line is down", "store"); say(R, tag, 2.6, .1, 3.7, "The strict check: 9 of 10 honest jobs broke", "service");
} };
Q.nx44 = { build(R, tag) {
  base(R, yard(-3.6, .2, 5.6, 7.2, "#ffc9e2"), yard(3.7, .2, 7.0, 7.2, "#d9cfff"), tree(-6.9, -3.7, .85), tree(7.4, -3.6, .85, "#f7b62c"));
  const a = robot({ x: 2.4, z: .2, s: 1.45, ry: -.6 }), m = N({ x: 5.4, z: 1.0, s: 1.35 }); m.add(shade(1.8, 1.5, .36), book({ y: 0 }, COL.store), book({ y: .36, ry: .15 }, COL.gate), book({ y: .72, ry: -.1 }, COL.person)); R.add(a, m);
  [["Asha", -2.3, COL.person], ["Ben", 0, "#2f6fed"], ["Ravi", 2.4, "#d63a8e"]].forEach(([n, z, c]) => { const p = person({ x: -4.2, z, s: 1.12, ry: .5 }, c); R.add(p); tag(p, n, 1.6, "person"); });
  R.add(wire([1.4, .7], [-3.1, 2.2], COL.bad, .18)); const q = paper({ x: -.9, y: .15, z: 1.6, s: .9 }); q.sheet.add(N({ mesh: G.box(.98, .36, .1, .03), y: .1, color: COL.bad, em: .2 })); R.add(q);
  tag(a, "One agent for all", 2.45, "agent"); tag(m, "One memory for all", 1.6, "store"); say(R, tag, -1.0, .1, 3.7, "Ravi gets Ben's answer", "store");
} };
Q.nx48 = { build(R, tag) {
  base(R, yard(-2.6, .2, 8.8, 5.6, "#ffd76a"), yard(5.0, .2, 5.0, 5.6, "#ffffff"), tree(-7.6, -3.0, .9), tree(2.3, -3.6, .85, "#f7b62c"));
  [["Priya", -5.8, COL.person], ["Ben", -3.0, "#2f6fed"], ["Meera", -.2, "#d63a8e"]].forEach(([n, x, c], i) => { const p = person({ x, z: .1, s: 1.25, ry: .2 }, c); R.add(p); tag(p, n, 1.75, "person"); const k = yes({ x: x + .15, y: .75, z: 1.35, s: 1.5, ry: .1 }); R.add(k); if (i < 2) R.add(wire([x + .75, .1], [x + 2.0, .1], "#ffffff", .16)); });
  const b = board({ x: 5.0, z: .3, s: 1.55, ry: -.12 }, 3); R.add(b); [1, 0, 0].forEach((k, i) => k ? tick(b, i, T) : cross(b, i, T)); tag(b, "The record", 4.75, "plain"); say(R, tag, -3.0, .1, 2.9, "One token, and it's Priya's", "gate"); say(R, tag, 5.0, .1, 2.9, "6 of 9 under the wrong name", "store");
} };
Q.nx46 = { build(R, tag) {
  base(R, yard(-1.9, .9, 10.6, 3.4, "#ffffff"), yard(5.9, .2, 4.2, 6.2, "#ffd76a"), tree(-7.4, -2.4, .9), tree(2.9, -3.2, .85, "#f7b62c"));
  for (let i = 0; i < 7; i++) { const x = -6.4 + i * 1.5, red = i === 2; R.add(N({ mesh: G.box(1.24, .2, 1.7, .05), x, z: 1.0, color: red ? COL.bad : "#bdeeea", em: red ? .2 : 0 })); if (red) { const d = database({ x, z: -1.6, s: .85 }, COL.bad); R.add(d); tag(d, "Day 3: a hidden order reads payroll", 1.75, "store"); } }
  const a = robot({ x: 2.6, y: .2, z: 1.0, s: 1.05, ry: .9 }); R.add(a); const b = board({ x: 5.9, z: .2, s: 1.45, ry: -.1 }, 5); R.add(b); [0, 1, 3, 4].forEach(i => tick(b, i, T)); tick(b, 2, T, COL.bad); tag(a, "Seven days of watching", 2.0, "agent"); tag(b, "\"It used it, so it may\"", 4.45, "person");
} };
Q.nx30 = { build(R, tag) {
  base(R, yard(-2.4, .3, 9.8, 5.2, "#ffffff"), yard(5.5, .1, 4.8, 6.2, "#86e0ba"), tree(-7.8, -2.8, .9), tree(2.7, -3.6, .85, "#f7b62c"));
  const s = shop({ x: 5.9, z: -.5, s: 1.05 }); R.add(s, wire([-6.9, 2.4], [3.5, 2.4], "#6b46e5", .2));
  ["Yes taken back", "She has left", "Agent is off", "10 times the amount", "May not approve now"].forEach((n, i) => { const x = -6.2 + i * 2.0, z = i % 2 ? .1 : -.7, p = paper({ x, z, s: 1.12, ry: .1 }); p.mark(false, T); R.add(p); if (i % 2) say(R, tag, x + .1, .1, 1.5, n, "store"); else tag(p, n, 1.62, "store"); });
  tag(s, "All five went out", 4.2, "service");
} };
Q.nx29 = { build(R, tag) {
  base(R, yard(-4.2, .3, 7.0, 6.4, "#ffd3c9"), yard(4.2, .3, 7.0, 6.4, "#86e0ba"), tree(-7.9, -3.5, .85), tree(7.9, -3.5, .85, "#f7b62c"));
  const two = (x, ok) => [0, 1].forEach(j => { const b = board({ x: x + j * 2.7, z: -.3, s: 1.28 }, 4); R.add(b); for (let i = 0; i < 4; i++) ok ? tick(b, i, T) : cross(b, i, T); });
  two(-5.5, false); two(2.9, true); const p = person({ x: 0, z: 2.3, s: 1.3, ry: .2 }, COL.store); R.add(p); tag(p, "The auditor", 1.75, "person");
  say(R, tag, -4.2, 3.95, -.6, "Logs as they come: 0 of 8", "store"); say(R, tag, 4.2, 3.95, -.6, "All three logs on: 8 of 8", "service");
} };
