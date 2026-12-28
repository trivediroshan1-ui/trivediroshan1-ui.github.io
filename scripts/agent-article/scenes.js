/* The 3D pictures of the article "How to give an AI agent access you can take back".
 * They use the engine of assets/agent-lab.js. Every number shown is a measured one. Draw them with draw.py. */
const F = {};
const disc = (x, z, c, r = 1.45, p = {}) => { const n = N({ x, z, ...p }); n.add(shade(r * 3, r * 3, .3), N({ mesh: G.cyl(r, .22, .06, 56), color: "#ffffff" }), N({ mesh: G.cyl(r * .93, .05, .02, 56), y: .22, color: c })); return n; };
const on = (d, ...k) => { const g = N({ y: .27 }); g.add(...k); d.add(g); return g; };
/* a path on the floor through these points, with arrows */
function road(R, P, c = "#ffffff", w = .62, ink = "#17203f", step = 1.15) {
  P.forEach(([x, z], i) => { R.add(N({ mesh: G.cyl(w / 2, .06, .02, 24), x, y: .005, z, color: c })); if (!i) return; const [a, b] = P[i - 1], L = Math.hypot(x - a, z - b), ry = Math.atan2(-(z - b), x - a); R.add(N({ mesh: G.box(L, .06, w, .02), x: (x + a) / 2, y: .005, z: (z + b) / 2, ry, color: c })); for (let q = step * .7; q < L - .3; q += step) R.add(N({ mesh: ARROW, x: a + (x - a) * q / L, y: .075, z: b + (z - b) * q / L, ry, s: 1.25, color: ink })); });
}
const num = (t, n) => `<b>${n}</b>${t}`;
const phone = (p = {}) => { const r = N(p); r.add(N({ mesh: G.box(.92, 1.62, .16, .08), rx: -.2, color: COL.dark }), N({ mesh: G.box(.76, 1.24, .05, .03), rx: -.2, y: .2, z: .06, em: .7, color: "#ffffff" })); return r; };
const coins = (n, p = {}, c = "#ffc21a") => { const r = N(p); for (let i = 0; i < n; i++) r.add(N({ mesh: SH.coin, y: i * .1, s: 1.5, color: c })); return r; };

/* 1. eight guardrails on the way of one job */
F.guardrails = { size: [640, 980], bg: "#86e0ba", view: { yaw: .07, pitch: .92, fov: 14, target: [.15, .3, -.2], fitW: 11.9, fitH: 20.4, reach: 15 }, build(R, tag) {
  const X = 2.7, Z = [-8.1, -2.7, 2.7, 8.1], at = [[-X, 0], [X, 0], [X, 1], [-X, 1], [-X, 2], [X, 2], [X, 3], [-X, 3]].map(([x, i]) => [x, Z[i]]);
  base(R, yard(0, -.2, 10.4, 23.2, "#c4f1dc")); road(R, [[X, -11.0], [-X, -11.0], ...at], "#ffffff", .8, "#5b38d4");
  const C = ["#a9c8ff", "#ffd23f", "#ffd23f", "#ff9d8a", "#ffd23f", "#86e0ba", "#86e0ba", "#d9cfff"], D = at.map(([x, z], i) => { const d = disc(x, z, C[i], 1.5); R.add(d); return d; });
  const c = clock({ s: .82, ry: .15 }); c.turn(.17, -2, .1); on(D[0], c);
  const p2 = phone({ x: -.35, s: 1.1, ry: .25 }), y2 = yes({ x: .62, y: .62, z: .35, s: 1.6, ry: .1 }); on(D[1], p2, y2);
  const b3 = board({ s: .8, ry: .1 }, 4); on(D[2], b3); [0, 1, 2].forEach(i => tick(b3, i, -2)); cross(b3, 3, -2);
  on(D[3], person({ x: -.42, s: 1.35 }), coins(4, { x: .62, z: .35 }));
  on(D[4], person({ x: -.4, s: 1.35 }, COL.store), robot({ x: .62, z: .1, s: .62 }).off(-2, .1), yes({ x: -.3, y: .55, z: .72, s: 1.25 }));
  on(D[5], kiosk({ s: 1.05, ry: .3 }, COL.service), key({ x: .25, y: 1.0, z: 1.0, s: 1.25, ry: .2 }));
  const n7 = door({ x: -.35, z: -.1, s: .82, ry: 1.7 }, COL.gate); on(D[6], n7, database({ x: .72, z: .3, s: .6 }, COL.service));
  const p8 = paper({ x: .1, s: 1.15, ry: .1 }, 4); on(D[7], p8, mini({ x: .82, z: .45, s: .62 }));
  const a = robot({ x: X, z: -11.0, s: 1.25, ry: -.2 }), g0 = N({ x: X, z: -11.0 }); R.add(g0); tag(g0, "The agent", 2.25, "agent"); R.add(a);
  ["Short token,<br>checked online", "Yes to one<br>exact action", "Job card at<br>the service", "Limit counts<br>the person", "Only people<br>approve", "Broker uses<br>the password", "Narrow<br>database login", "Real name<br>in the log"].forEach((t, i) => { const n = N({ x: at[i][0], z: at[i][1] + 1.75 }); R.add(n); tag(n, num(t, i + 1), -1.05, "n"); });
} };

/* 2. what each guardrail changed */
F.numbers = { size: [640, 400], bg: "#a9c8ff", view: { yaw: 0, pitch: .42, fov: 14, target: [0, 2.0, .3], fitW: 17.6, fitH: 8, reach: 13 }, build(R, tag) {
  base(R, yard(0, .5, 17.4, 5.2, "#dbe7ff"));
  const V = [["290 s", "0", 1, 0], ["15", "0", 1, 0], ["55", "0", 1, 0], ["15", "0", 1, 0], ["10", "0", 1, 0], ["10", "1", 1, .1], ["10", "2", 1, .2], ["10", "0", 1, 0]];
  V.forEach(([a, b, h, g], i) => { const x = -7.35 + i * 2.1, H = 4.2; const r = N({ mesh: G.box(.78, H * h, .78, .08), x: x - .44, z: 0, color: COL.bad }), q = N({ mesh: G.box(.78, Math.max(.16, H * g), .78, .06), x: x + .44, z: .1, color: "#0f9f6e" }); R.add(shade(1, 1), r, q); const s1 = shade(2.0, 1.5, .3); s1.b.x = x; R.add(s1); const t1 = N({ x: x - .44 }), t2 = N({ x: x + .44, z: .1 }), t3 = N({ x, z: 2.5 }); R.add(t1, t2, t3); tag(t1, a, H * h + .12, "red"); tag(t2, b, Math.max(.16, H * g) + .12, "green"); tag(t3, i + 1, 0, "dot"); });
} };

/* 3. a stop has an order */
F.stop = { size: [640, 690], bg: "#ff9d8a", view: { yaw: 0, pitch: .9, fov: 16, target: [0, .4, .35], fitW: 13.8, fitH: 15, reach: 14 }, build(R, tag) {
  base(R, yard(0, .3, 13.4, 15.0, "#ffd9d0")); const n = 7, P = [...Array(n)].map((_, i) => { const a = -2.1 + i / n * 6.2832; return [Math.cos(a) * 4.75, Math.sin(a) * 5.0 + .1]; });
  road(R, P, "#ffffff", .7, "#d3304b", 1.05); const C = ["#ffd23f", "#d9cfff", "#d9cfff", "#a9c8ff", "#86e0ba", "#ffd23f", "#ffffff"], D = P.map(([x, z], i) => { const d = disc(x, z, C[i], 1.38); R.add(d); return d; });
  const bt = button({ z: .5, s: 1.8 }); R.add(bt);
  const f = factory({ s: .5, ry: -.2 }); f.halt(-2); on(D[0], f); on(D[1], ...[[-.55, -.25], [.5, -.35], [-.05, .5]].map(([x, z]) => mini({ x, z, s: .72 }).off(-2)));
  on(D[2], mini({ x: -.35, s: .86 }).off(-2), mini({ x: .6, z: .45, s: .52 }).off(-2)); const g = gate({ s: .4, ry: -1.2 }); on(D[3], g, coin({ x: .55, y: .35, z: .75, s: 1.5 }, "#ffc21a"));
  on(D[4], database({ s: .92 }, COL.service)); on(D[5], key({ y: 1.0, s: 1.7, ry: .2 })); const b = board({ s: .85, ry: .1 }, 4); on(D[6], b); [0, 1, 2, 3].forEach(i => tick(b, i, -2));
  ["The program that<br>makes agents", "The agents", "Their helpers", "Tokens, at<br>the service", "Open database<br>sessions", "Passwords<br>they saw", "Try again<br>and count"].forEach((t, i) => { const top = i < 2, m = N({ x: P[i][0] + (i === 1 ? .35 : i ? 0 : -.6), z: P[i][1] + (top ? 0 : 1.5) }); R.add(m); tag(m, num(t, i + 1), top ? 2.15 : -1.0, "n"); });
} };

/* 4. who answers for what */
F.people = { size: [640, 540], bg: "#ffd23f", view: { yaw: .06, pitch: .74, fov: 16, target: [0, .7, .3], fitW: 13.4, fitH: 11, reach: 13 }, build(R, tag) {
  const top = N({ mesh: G.cyl(5.7, .2, .08, 96), y: -.2, color: "#fff0b3" }); base(R, shade(15, 15, .25), top); const c = disc(0, .2, "#d9cfff", 1.75); R.add(c); on(c, robot({ s: 1.55, ry: .15 })); const mid = N({ z: .2 }); R.add(mid); tag(mid, "One agent,<br>one job", 3.1, "agent");
  const roles = [["Job owner", "says what it may do", COL.person], ["IAM team", "starts and ends it", "#2f6fed"], ["PAM team", "keeps the passwords", "#0f9f97"], ["Audit", "tests if it works", "#17203f"], ["Security operations", "stops it, opens it again", COL.bad], ["Agent platform", "builds and removes it", "#5b38d4"]];
  roles.forEach(([a, b, col], i) => { const w = -2.25 + i * 1.0472, x = Math.cos(w) * 4.35, z = Math.sin(w) * 4.1 + .3; const p = person({ x, z, s: 1.65 }, col); road(R, [[x * .78, .3 + (z - .3) * .78], [x * .46, .3 + (z - .3) * .46]], "#ffffff", .4, "#8a6a00", .8); R.add(p); const m = N({ x, z }); R.add(m); tag(m, `<b>${a}</b><i>${b}</i>`, z > 1 ? -1.75 : 2.6, "role"); });
} };

/* 5. one year */
F.roadmap = { size: [640, 580], bg: "#d9cfff", view: { yaw: .1, pitch: .32, fov: 14, target: [-.05, 4.6, .3], fitW: 13.9, fitH: 14, reach: 15 }, build(R, tag) {
  base(R); const S = [["#ffd23f", "First 30 days", "Know them"], ["#ff9d8a", "Quarter 1", "End them"], ["#86e0ba", "Quarter 2", "Give them less"], ["#a9c8ff", "Quarter 3", "Approve and prove"], ["#ffffff", "Quarter 4", "Come back"]];
  const put = []; S.forEach(([c, q, t], i) => { const x = -4.9 + i * 2.5, h = .9 + i * 1.62, z = 0; const g = N({ x, z }); g.add(shade(3.6, 4.2, .34), N({ mesh: G.box(2.46, h, 3.0, .09), color: c }), N({ mesh: G.box(2.5, .1, 3.04, .04), y: h, color: "#ffffff" })); R.add(g); const o = N({ y: h + .1 }); g.add(o); put.push(o); const m = N({ x: i ? .12 : -.36, y: h, z: 1.6 }); g.add(m); tag(m, `<b>${q}</b><i>${t}</i>`, i ? -1.95 : -1.5, "role"); });
  const b = board({ x: .1, z: -.3, s: .85, ry: .3 }, 4); [0, 1, 2, 3].forEach(i => tick(b, i, -2)); put[0].add(b); put[1].add(button({ z: -.2, s: .95 })); put[2].add(kiosk({ x: -.2, z: -.5, s: .95, ry: .4 }, COL.service), key({ x: .55, y: .95, z: .7, s: 1.2 })); put[3].add(person({ x: -.5, z: -.3, s: 1.3 }), person({ x: .5, z: .1, s: 1.3 }, COL.store)); const c = clock({ z: -.4, s: .95, ry: .35 }); c.turn(.8, -2, .1); put[4].add(c, flag(.85, .6, COL.bad, 2.2));
  const a = robot({ x: -4.9, z: 2.9, s: 1.0, ry: .7 }); a.b.a = 0; R.add(a);
} };

/* cover, no words */
F.cover = { size: [960, 540], bg: "#5b38d4", view: { yaw: .36, pitch: .5, fov: 20, target: [.4, .9, .2], fitW: 17.4, fitH: 8, reach: 14 }, build(R, tag) {
  base(R, yard(0, .3, 18.4, 7.4, "#6d4be0")); road(R, [[-8.2, 1.4], [-4.4, 1.4], [-4.4, -.6], [.2, -.6], [.2, 1.6], [4.6, 1.6], [4.6, -.2], [8.0, -.2]], "#ffffff", .8, "#5b38d4");
  const a = robot({ x: -6.9, z: 1.4, s: 1.35, ry: .9 }); R.add(a); const g = gate({ x: -3.1, z: -.6, s: .78 }); R.add(g); R.add(person({ x: -1.3, z: 1.9, s: 1.7, ry: .2 }), yes({ x: -.5, y: 1.0, z: 2.3, s: 1.7 })); const k = kiosk({ x: 2.3, z: -.9, s: 1.45, ry: .2 }, COL.service, "#ffffff"); R.add(k, key({ x: 3.5, y: 1.5, z: .1, s: 1.8 })); R.add(database({ x: 7.4, z: -.4, s: 1.05 }, COL.service)); const bt = button({ x: 6.1, z: 2.3, s: 1.35 }); R.add(bt); const c = clock({ x: -6.0, z: -1.6, s: 1.0, ry: .3 }); c.turn(.17, -2, .1); R.add(c);
} };
