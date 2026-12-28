/* The 14 scenes of part two. They use the 3D engine and the building blocks of assets/agent-lab.js.
 * scripts/build-agent-part-two.py joins the two into assets/agent-lab-two.js. Edit here, then run it.
 * mode "none" is the bad day, mode "fix" is what helped most. Every number shown is a measured one. */
const BLUE = "#a9c8ff", CORAL = "#ff9d8a", GOLD = "#ffd23f", GREY = "#8f97b2", THIEF = "#3b4263", NEW = "#0f9f97";
const FRONT = { yaw: .34, pitch: .62, fov: 22, target: [0, .7, .1], fitW: 16.2, fitH: 9.2, reach: 13 }, PHONE = { yaw: .5, pitch: .78, target: [0, .5, .1], fitW: 13.6, fitH: 10.4 };
/* a small gate that can close. The opening looks at the reader */
function door(p = {}, c = COL.gate) {
  const r = N({ ry: 1.57, ...p }); r.lamp = N({ mesh: G.trim(1.5, 1.35, .07, .56), em: 1, color: c }); r.cap = N({ mesh: G.box(.68, .18, 2.26, .05), y: 1.8, color: c }); r.slab = N({ mesh: G.box(.16, 1.32, 1.5, .03), sy: .01, a: 0, color: COL.dark });
  r.add(shade(1.6, 2.9, .36), N({ mesh: G.arch(2.1, 1.8, .5, 1.5, 1.35), color: COL.gateWall }), r.lamp, r.cap, r.slab);
  r.shut = t => { r.slab.to({ a: 1 }, t, .05).to({ sy: 1 }, t, .35, "out"); r.lamp.to({ color: GREY, em: .1 }, t, .25); r.cap.to({ color: GREY }, t, .25); return r; }; return r;
}
const coin = (p, c = COL.agent) => N({ mesh: SH.coin, rx: 1.57, em: .25, color: c, ...p });
const cube = (p, c = COL.store) => N({ mesh: G.box(.34, .26, .34, .06), color: c, ...p });
/* something small that flies from a to b, and either goes in or falls back red */
function throwIt(R, n, a, b, t, ok, d = .8, h = 1.1) {
  n.b.x = a[0]; n.b.y = a[1]; n.b.z = a[2]; n.b.a = 0; R.add(n); n.to({ a: 1 }, t, .04).to({ x: b[0], y: b[1], z: b[2] }, t, d, "lin").arc(h, t, d);
  if (ok) n.to({ a: 0 }, t + d, .08); else n.to({ color: COL.bad }, t + d, .05).to({ x: b[0] + (a[0] - b[0]) * .28, z: b[2] + (a[2] - b[2]) * .28 + .5, y: .02 }, t + d + .02, .5, "out").arc(.5, t + d + .02, .5).to({ a: 0 }, t + d + 1.5, .4); return n;
}
const say = (R, tag, x, y, z, text, t, k = "plain", off) => { const n = N({ x, y, z, a: 0 }); R.add(n); n.to({ a: 1 }, t, .25); if (off) n.to({ a: 0 }, off, .2); tag(n, text, .2, k); return n; };
const CASES = {};

CASES.nx20 = {
  modes: { none: "Revoke its token", fix: "Press all six" }, length: { none: 21, fix: 21 }, rest: 20, view: { ...FRONT, pitch: .74, target: [.2, .4, .3], fitW: 17, fitH: 11 }, phone: { ...PHONE, fitW: 15.6, fitH: 11, target: [.8, .4, .1] },
  steps: {
    none: [[0, "Before the stop", "Seven ways in. All of them are open.", "At every gate stands the agent, or something it left behind."], [4.4, "The stop", "I press \"Revoke its token\".", "Keycloak is told that this one token is no longer good."], [8, "After 10 seconds", "Six ways are still open.", "Only a service that asks Keycloak about the old token says no."], [13, "After 90 seconds", "Five ways are still open.", "The old token has run out by itself. The agent has asked for a new one."], [17.4, "What stays", "The helper, the session and the password.", "Revoking a token doesn't reach any of them."]],
    fix: [[0, "Before the stop", "Seven ways in. All of them are open.", "At every gate stands the agent, or something it left behind."], [4.4, "The stop", "I press all six buttons.", "Switch it off, delete it, new key, sign Asha out, revoke, panic."], [8, "After 10 seconds", "Four ways are still open.", "The old token still works where nobody asks Keycloak."], [13, "After 90 seconds", "Three ways are still open.", "The old token has run out by itself."], [17.4, "What stays", "The helper, the session and the password.", "The helper has its own key. Keycloak doesn't know about the database."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, all = mode === "fix"; base(R, yard(1.9, .1, 11.6, 8.6, "#ffffff"), yard(-6.2, 1.5, 3.3, 3.9, "#ffd76a"), tree(-6.9, -2.4, 1), tree(-5.0, -3.6, .8, "#f7b62c"));
    const bt = button({ x: -5.6, z: 1.7, s: .95 }), p = person({ x: -7.1, z: 1.2, ry: .5 }); R.add(bt, p); (all ? [4.8, 5.3, 5.8, 6.3, 6.8, 7.3] : [5.2]).forEach(t => bt.press(t)); p.to({ x: -6.8 }, 4.4, .4);
    const names = ["Its old token", "Old token, checked", "A new token", "Acting for Asha", "The helper", "Database session", "Saved password"], at = [[-2.5, -3.1], [.3, -3.1], [3.1, -3.1], [5.9, -3.1], [-1.4, 1.8], [1.9, 1.8], [5.2, 1.8]], shut = all ? [13.4, 7.9, 7.9, 7.9] : [13.4, 8.2];
    at.forEach(([x, z], i) => {
      const d = door({ x, z }, i > 3 ? COL.store : COL.gate), q = i === 4 ? mini({ x, z: z + 1.35, s: .42, ry: .2 }) : i === 5 ? database({ x, z: z + 1.35, s: .52 }, COL.service) : i === 6 ? key({ x, y: .75, z: z + 1.3, s: 1 }) : mini({ x, z: z + 1.35, s: .66, ry: .2 }); R.add(d, q);
      if (shut[i]) { d.shut(shut[i] + i * .12); q.off(shut[i] + .2 + i * .12); } if (i > 3) { const h = N({ mesh: G.ring(1.0, .07, 48, 10), x, y: .05, z: z + 1.35, a: 0, em: .7, color: COL.bad }); R.add(h); h.to({ a: 1 }, 17.6 + (i - 4) * .3, .4); }
      tag(d, short ? ["Old token", "Checked", "New token", "For Asha", "Helper", "Session", "Password"][i] : names[i], 2.05, i > 3 ? "store" : "gate");
    });
    if (!short) tag(bt, "Stop", 1.6, "person");
    st.cam.to({ s: 1.3, x: -3.6, z: .8 }, 4.0, 1).to({ s: 1.02, x: 0, z: 0 }, 7.4, 1.1).to({ s: 1.1, x: .8, z: .5, ry: .05 }, 16.8, 1.4);
  }
};

CASES.nx40 = {
  modes: { none: "Stop the agent", fix: "Stop a user account" }, length: { none: 21, fix: 17 }, rest: 19, view: { ...FRONT, fitW: 17, fitH: 9.4 }, phone: { ...PHONE, fitW: 14.4 },
  steps: {
    none: [[0, "Getting ready", "The payment service listens for signals.", "Keycloak 26.8 can tell other services when something important happens."], [3.6, "Five buttons", "Switch off, delete, new key, revoke, panic.", "Each one is done to the agent, or to its token."], [16.4, "What was heard", "Nothing at all.", "In Keycloak an agent is a client. These signals are about users."]],
    fix: [[0, "Getting ready", "The payment service listens for signals.", "Keycloak 26.8 can tell other services when something important happens."], [3.6, "Three buttons", "Sign Asha out. Asha's account off. The agent's own account off.", "Each one is done to a user account. Every agent has a hidden one."], [12.4, "What was heard", "All three.", "It's still experimental. Listen at the other end before you count on it."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix", names = ok ? ["Sign Asha out", "Asha's account off", "The agent's account off"] : ["Switch off", "Delete", "New key", "Revoke", "Panic"]; base(R, yard(-5.4, 0, 4.0, 8.6, "#ffd76a"), yard(-.9, 0, 3.0, 7.0, "#9cc0ff"), yard(4.9, 0, 5.8, 6.2, "#86e0ba"), tree(7.4, -3.7, .9), tree(-2.6, -4.3, .9, "#f7b62c"));
    const g = gate({ x: -.9, s: .92 }), sh = shop({ x: 5.4, z: -.7, s: .95 }), bell = N({ x: 3.3, z: 2.0 }), dish = N({ mesh: G.ball(.42, 26), y: .7, color: ok ? GOLD : COL.agentOff, em: .2 }); bell.add(shade(1.4, 1.4, .34), N({ mesh: G.cyl(.09, .8, .02, 14), color: COL.dark }), dish); R.add(g, sh, bell, lane(.8, 3.2, 0, 3));
    names.forEach((n, i) => {
      const z = (i - (names.length - 1) / 2) * (ok ? 2.5 : 1.65), t = 4 + i * (ok ? 2.7 : 2.4), b = button({ x: -5.4, z, s: .62 }); R.add(b); b.press(t); tag(b, n, .95, "person");
      const q = N({ mesh: G.ball(.2, 18), x: -4.8, y: .5, z, a: 0, em: .9, color: ok ? "#ffb400" : COL.agentOff }); R.add(q); q.to({ a: 1 }, t + .2, .05).to({ x: -1.6, z: 0, y: .9 }, t + .2, .8);
      if (ok) { q.to({ x: 3.3, y: 1.0, z: 2.0 }, t + 1.1, .9).arc(.8, t + 1.1, .9).to({ a: 0 }, t + 2, .05); dish.to({ s: 1.35, em: 1 }, t + 2, .12, "out").to({ s: 1, em: .3 }, t + 2.15, .4); }
      else q.to({ s: .1, a: 0 }, t + 1.1, .4);
    });
    say(R, tag, 4.4, 2.0, 2.4, ok ? "3 of 3 heard" : "0 of 5 heard", ok ? 12.4 : 16.4, ok ? "service" : "store"); tag(g, "Keycloak", 3.4, "gate"); tag(sh, short ? "Payments" : "Payment service", 3.9, "service");
    st.cam.to({ s: 1.1, x: -.6 }, 3.2, 1).to({ s: 1.1, x: .5, z: .2 }, ok ? 11.8 : 15.8, 1.2);
  }
};

CASES.nx28 = {
  modes: { none: "The right to manage it", fix: "A small stop service" }, length: { none: 21, fix: 16.5 }, rest: 20, view: { ...FRONT, fitW: 16.6 }, phone: { ...PHONE, fitW: 14 },
  steps: {
    none: [[0, "Tonight", "Ravi is on duty. He must be able to stop one agent.", "So he gets Keycloak's smallest right for it: manage this agent."], [4.6, "The stop", "He can switch it off.", "That's what we wanted."], [8.4, "And then", "He tries ten other things with the same right.", "Read its key. Sign in as the agent. Give it more rights. Make its tokens live a day."], [16, "The result", "Six of the ten work.", "The right to stop the agent is also the right to become it."]],
    fix: [[0, "Tonight", "Ravi is on duty. He must be able to stop one agent.", "This time he gets a button, not the right behind it."], [4.6, "The stop", "He presses it, and the agent is off.", "A small program holds the right. It knows one order: stop this agent."], [8.4, "And then", "He tries the same ten things.", "The program doesn't know any of them."], [12.8, "The result", "None of the ten work.", "But he can stop any agent by name. And the program needs protecting too."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix"; base(R, yard(-5.4, .6, 4.6, 5.0, "#ffd76a"), yard(-.2, .2, 4.6, 5.8, "#d9cfff"), yard(5.3, 0, 5.2, 5.8, "#ffffff"), tree(-7.2, -2.7, 1), tree(1.6, -3.9, .9, "#f7b62c"));
    const r = person({ x: -6.2, z: 1.2, ry: .5, s: 1.15 }), a = robot({ x: .4, z: -.3, ry: -.5, s: 1.15 }), b1 = board({ x: 4.3, z: .2, ry: -.25 }, 5), b2 = board({ x: 6.5, z: -.3, ry: -.25 }, 5); R.add(r, a, b1, b2); const rows = [...b1.rows.map((_, i) => [b1, i]), ...b2.rows.map((_, i) => [b2, i])];
    if (ok) { const k = kiosk({ x: -3.6, z: -.6, s: 1.1, ry: .2 }, COL.gate), bt = button({ x: -4.5, z: 1.5, s: .7 }); R.add(k, bt); tag(k, "Stop service", 2.0, "gate"); r.to({ x: -5.6 }, 4.4, .5); bt.press(5.2); ask(R, [-3.6, 1.2, .2], [.2, 1.4, -.2], 5.6, true, .5); a.off(6.6); rows.forEach(([b, i], n) => cross(b, i, 8.8 + n * .36)); }
    else {
      const k = key({ x: -3.6, y: 1.4, z: .4 }); R.add(k); k.to({ x: -5.7, y: 2.0, z: 1.2 }, 1.2, 1).arc(1, 1.2, 1); r.walk([[-6.2, 1.2], [-2.0, 1.2]], 4.8, 3); k.to({ x: -1.5 }, 4.8, 1.4); a.off(6.6); a.wake(8.6);
      rows.forEach(([b, i], n) => n < 6 ? tick(b, i, 8.8 + n * .62) : cross(b, i, 12.7 + (n - 6) * .4));
      const twin = robot({ x: -.9, z: 2.0, ry: .3, s: 1.0, a: 0 }); twin.body.paint("#f08a24"); twin.head.paint("#f08a24"); R.add(twin); twin.to({ a: 1 }, 10.2, .4); r.to({ x: -4.4 }, 9.6, .6); k.to({ x: -3.9 }, 9.6, .6); halo(twin, 16.2, COL.bad, 1.3); tag(twin, short ? "Ravi?" : "Ravi, as the agent", 1.85, "person");
    }
    tag(r, "Ravi", 1.8, "person"); tag(a, "The agent", 2.1, "agent"); say(R, tag, 5.4, 3.0, 0, ok ? "0 of 10 other things" : "6 of 10 other things", ok ? 12.6 : 15.8, ok ? "service" : "store");
    st.cam.to({ s: 1.18, x: -2.2 }, 4.2, 1).to({ s: 1.14, x: 1.8 }, 8.2, 1.2).to({ s: 1.04, x: .4 }, ok ? 12.4 : 15.6, 1.2);
  }
};

CASES.nx21 = {
  modes: { none: "A watcher every 30 seconds", fix: "The job card at the service" }, length: { none: 21.5, fix: 17 }, rest: 20, view: { ...FRONT, fitW: 16.4 }, phone: { ...PHONE, fitW: 13.8 },
  steps: {
    none: [[0, "The job card", "A person approves five invoices and 30 seconds.", "The agent has a token for the payment service."], [3.4, "Seconds 0 to 4", "It pays the five invoices.", "So far it does what it was asked."], [7, "Second 5", "It doesn't stop.", "Invoice 6, 7, 8. Nobody approved those."], [11.4, "Second 30", "The watcher looks, and switches the agent off.", "But the payment service only checks the token, and the token is still good."], [17.6, "Second 59", "55 payments that nobody approved.", "It ended because the token ran out."]],
    fix: [[0, "The job card", "A person approves five invoices and 30 seconds.", "The payment service gets a copy of the job card."], [3.4, "Seconds 0 to 4", "It pays the five invoices.", "All five are on the card."], [7, "Second 5", "It doesn't stop.", "Invoice 6 isn't on the card. The service says no."], [13.4, "At the end", "Not one wrong payment.", "The agent tried 95 times."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix"; base(R, yard(-5.0, .2, 5.2, 5.4, "#ffd76a"), yard(4.5, .1, 6.2, 5.6, "#86e0ba"), yard(-1.4, 4.0, 5.0, 2.3, "#ffc9e2"), tree(-7.1, -2.5, .95), tree(7.4, 2.7, .9), lane(-3.4, 2.6, -.3, 7));
    const a = robot({ x: -4.4, z: -.3, ry: 1.3, s: 1.15 }), sh = shop({ x: 5.2, z: -.4 }), c = board({ x: ok ? 2.6 : -6.2, z: ok ? 2.1 : 1.6, ry: ok ? -.1 : .5, s: .92 }, 5), w = person({ x: -2.6, z: 4.0, ry: .4 }, COL.store), bt = button({ x: -.4, z: 4.0, s: .72 }); R.add(a, sh, c, w, bt);
    for (let i = 0; i < 5; i++) { throwIt(R, coin(), [-3.7, 1.0, -.3], [3.8, .9, -.3], 3.6 + i * .6, true, .9, .8); tick(c, i, 4.5 + i * .6); }
    const n = ok ? 11 : 38; for (let i = 0; i < n; i++) throwIt(R, coin({}, COL.bad), [-3.7, 1.0, -.3], [ok ? 2.7 : 3.8, .9, -.3], 7.2 + i * (ok ? .56 : .29), !ok, .9, .8);
    if (!ok) { bt.press(11.8); halo(a, 12.2, COL.bad, 1.4); const lab = N({ x: -4.4, y: 3.05, z: -.3, a: 0 }); R.add(lab); lab.to({ a: 1 }, 12.2, .2); tag(lab, short ? "Off" : "Switched off, token still good", 0, "store"); a.off(18.2); }
    tag(a, "The agent", 2.05, "agent"); tag(sh, short ? "Payments" : "Payment service", 3.9, "service"); tag(c, "Job card", 2.8, "person"); if (!short) tag(w, "Watcher", 1.5, "store");
    say(R, tag, 5.4, .1, 3.1, ok ? "0 wrong payments" : "55 wrong payments", ok ? 13.4 : 17.8, ok ? "service" : "store");
    st.cam.to({ s: 1.16, x: -1.4 }, 3, 1).to({ s: 1.12, x: .6 }, 7, 1).to({ s: 1.06, x: .2, z: .5 }, ok ? 13 : 11.2, 1.2);
  }
};

CASES.nx25 = {
  modes: { none: "The name it writes itself", fix: "The name in its token" }, length: { none: 21, fix: 14 }, rest: 20, view: { ...FRONT, fitW: 16.6 }, phone: { ...PHONE, fitW: 14.2 },
  steps: {
    none: [[0, "The rule", "A watcher switches off any agent named in the error log.", "Ten honest agents are at work. One bad agent is outside."], [4, "The trick", "The bad agent asks for something forbidden, and signs with another name.", "The log believes it."], [8, "The watcher", "It switches off the honest agent. Then the next.", "It does exactly what it was built to do."], [16.6, "At the end", "All ten honest agents are off. The bad one never was.", "The stop button worked for the attacker."]],
    fix: [[0, "The rule", "A watcher switches off any agent named in the error log.", "This time the log takes the name from the token."], [4, "The trick", "The bad agent signs with another name again.", "The token says who it really is."], [7, "The watcher", "It switches off the bad agent.", "After its first try."], [10, "At the end", "All ten honest agents are still at work.", "Never trust a name that the agent writes itself."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix"; base(R, yard(4.4, 0, 6.4, 6.0, "#86e0ba"), yard(-5.6, -.4, 3.8, 4.8, "#d5daea"), yard(-.8, .1, 3.8, 6.0, "#ffd76a"), tree(-7.2, -3.4, .95), tree(1.3, -4.0, .85));
    const bad = robot({ x: -5.6, z: -.3, ry: 1.2, s: 1.2 }); bad.body.paint(THIEF); bad.head.paint(THIEF); const log = board({ x: -1.4, z: -1.0, ry: -.1, s: 1.15 }, 5), w = person({ x: -1.9, z: 2.1, ry: .4 }, COL.store), bt = button({ x: 0, z: 2.1, s: .72 }); R.add(bad, log, w, bt);
    const M = Array.from({ length: 10 }, (_, i) => mini({ x: 2.2 + (i % 5) * 1.12, z: i < 5 ? -1.3 : 1.0, s: .74, ry: -.3 })); R.add(...M);
    const n = ok ? 1 : 10; for (let i = 0; i < n; i++) { const t = 4.4 + (i ? 3.6 + (i - 1) * .95 : 0); throwIt(R, N({ mesh: G.box(.5, .62, .06, .02), color: "#ffffff" }), [-4.9, 1.4, -.3], [-1.6, 1.8, -.7], t, true, .8, .6); if (i < 5) cross(log, i, t + .9); bt.press(t + 1.5); if (ok) { bad.no(t + 2.2); } else { M[i].off(t + 1.9); } }
    if (ok) bad.off(7.4); else halo(bad, 16.8, COL.bad, 1.5);
    tag(bad, "The bad agent", 2.1, "plain"); tag(log, "Error log", 3.0, "person"); if (!short) tag(w, "Watcher", 1.5, "store"); say(R, tag, 4.6, .1, 3.0, ok ? "10 of 10 still at work" : "0 of 10 still at work", ok ? 10 : 16.8, ok ? "service" : "store");
    st.cam.to({ s: 1.2, x: -2.4 }, 3.6, 1).to({ s: 1.1, x: .6 }, 7.4, 1.2).to({ s: 1.02, x: 0 }, ok ? 10 : 16.2, 1.2);
  }
};

CASES.nx22 = {
  modes: { none: "HR switches her account off", fix: "Hand over, then clean up" }, length: { none: 16, fix: 23 }, rest: 15, view: { ...FRONT, fitW: 16.6, fitH: 9.6 }, phone: { ...PHONE, fitW: 14.4, fitH: 11 },
  steps: {
    none: [[0, "Before", "Asha has four agents and two database accounts.", "One agent made another agent. One is used by the whole team."], [4.4, "Her last day", "She leaves. HR switches her account off.", "Everybody thinks that's it."], [8, "What stops", "One of the six.", "The agent that works with her own yes."], [11.6, "What stays", "Five things still work, and nobody owns them.", "They don't need her account. They have keys of their own."]],
    fix: [[0, "Before", "Asha has four agents and two database accounts.", "One agent made another agent. One is used by the whole team."], [4.4, "Hand over", "A colleague takes the team's agent.", "So nobody loses anything they need."], [8.4, "The register", "Clean up everything on the list.", "It doesn't know the agent that another agent made."], [12.8, "Keycloak's log", "The log shows who made that one.", "It doesn't know the database accounts. You need both."], [17.6, "What stays", "One. A database account for a quick fix.", "Nobody ever wrote it down."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix"; base(R, yard(-5.8, -.2, 3.6, 5.8, "#ffc9e2"), yard(2.1, -.5, 11.2, 7.0, "#ffffff"), tree(-7.2, 2.9, .9), tree(7.6, -4.2, .9, "#f7b62c"));
    const h = house({ x: -5.9, z: -1.7 }), asha = person({ x: -4.8, z: 1.4, ry: .4, s: 1.1 }); R.add(h, asha); asha.walk([[-4.8, 1.4], [-6.9, 3.3]], 4.8, 1.6); asha.to({ a: 0 }, 6.1, .4);
    const T = [["Pays with her yes", robot({ x: -2.3, z: -2.6, ry: .3 }), 8.2, 6.6], ["Report agent", robot({ x: .7, z: -2.6, ry: .3 }), 0, 9.4], ["Made by an agent", mini({ x: 3.6, z: -2.4, ry: .3, s: .8 }), 0, 14.4], ["The team's agent", robot({ x: 6.4, z: -2.6, ry: .3 })], ["Nightly export", database({ x: -.4, z: 1.3, s: .85 }, COL.service), 0, 10.4], ["Quick fix", database({ x: 3.6, z: 1.3, s: .85 }, COL.service)]];
    T.forEach(([n, q, t0, t1], i) => { R.add(q); const t = ok ? t1 : t0; if (t) q.off ? q.off(t) : q.tint(COL.agentOff, t); if (!ok && i) halo(q, 11.8 + i * .25, COL.bad, 1.5); tag(q, short ? ["Her yes", "Report", "Made by it", "Team", "Export", "Quick fix"][i] : n, i > 3 ? 1.6 : i === 2 ? 1.45 : 1.75, i > 3 ? "service" : "agent"); });
    if (ok) {
      const c = person({ x: 7.7, z: .4, ry: -.8, a: 0 }, COL.gate); R.add(c); c.to({ a: 1 }, 4.8, .3); c.walk([[7.7, .4], [7.2, -1.4]], 5.0, 1.4); tag(c, "Colleague", 1.5, "gate"); halo(T[3][1], 6.4, "#22c98a", 1.5);
      const bk = book({ x: -3.6, y: .1, z: 4.0, s: 1.35, ry: .3, a: 0 }), lg = board({ x: .8, z: 4.0, s: .8, a: 0 }, 4); R.add(yard(-1.4, 4.0, 7.2, 2.3, "#ffd76a"), bk, lg); bk.to({ a: 1 }, 8.2, .3); lg.to({ a: 1 }, 12.6, .3); tag(bk, "Register", .9, "person"); tag(lg, "Keycloak's log", 2.5, "gate"); ask(R, [-3.4, .8, 3.8], [.7, 1.2, -2.4], 8.6, true, .5); ask(R, [-3.4, .8, 3.8], [-.4, 1.4, 1.3], 9.6, true, .5); ask(R, [.8, 1.6, 3.8], [3.6, 1.0, -2.4], 13.4, true, .5); halo(T[5][1], 17.8, COL.bad, 1.6);
    }
    say(R, tag, 5.9, .1, 2.6, ok ? "1 left" : "5 of 6 still work", ok ? 18 : 12.4, "store");
    st.cam.to({ s: 1.16, x: -2.2 }, 4, 1).to({ s: 1.04, x: .4, z: ok ? .5 : 0 }, 7.6, 1.2).to({ s: ok ? 1.12 : 1.06, x: ok ? 1.2 : .6, z: ok ? .3 : 0 }, ok ? 17.2 : 11.4, 1.2);
  }
};

CASES.nx24 = {
  modes: { none: "Switch the agent off", fix: "The server asks again" }, length: { none: 21, fix: 16 }, rest: 20, view: { ...FRONT, fitW: 17, fitH: 9.6 }, phone: { ...PHONE, fitW: 14.6 },
  steps: {
    none: [[0, "The export", "An agent asks an MCP server for invoices.", "The server takes them from the database, one row a second."], [4.6, "Second 12", "Somebody switches the agent off.", "In Keycloak it's off."], [8, "Behind the server", "The export goes on.", "Nobody told the server."], [12.4, "Second 41", "The agent starts another export.", "Its token is still good, and the server only reads the token."], [17, "Second 80", "67 rows left after the stop.", "The red ones."]],
    fix: [[0, "The export", "An agent asks an MCP server for invoices.", "The server takes them from the database, one row a second."], [4.6, "Second 12", "Somebody switches the agent off.", "In Keycloak it's off."], [7.4, "Behind the server", "The server asks Keycloak again while it works.", "Is this agent still allowed? No."], [10.4, "The export stops", "Two rows left after the stop.", "New requests are refused too."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix"; base(R, yard(-5.8, 1.6, 3.8, 4.6, "#ffd76a"), yard(-5.0, -3.1, 5.0, 3.0, "#9cc0ff"), yard(.3, .8, 4.6, 5.6, "#ffe2a6"), yard(5.9, .8, 4.4, 5.6, "#86e0ba"), tree(3.1, -3.4, .95), tree(7.6, 4.0, .85, "#f7b62c"));
    const a = robot({ x: -5.8, z: 1.6, ry: 1.1, s: 1.1 }), g = gate({ x: -5.0, z: -3.1, s: .62, ry: .5 }), f = factory({ x: .4, z: .3, s: .95 }), d = database({ x: 6.0, z: .6 }, COL.service, 4, 1.05), bt = button({ x: -2.7, z: -2.9, s: .66 }); R.add(a, g, f, d, bt, lane(-4.8, -1.4, 1.9, 4)); f.smoke(.2, ok ? 9.4 : 20); if (ok) f.halt(9.6); bt.press(5.0);
    const row = (t, c) => { const q = cube({ a: 0, z: .9, x: 5.0, y: .3 }, c); R.add(q); q.to({ a: 1 }, t, .05).to({ x: 1.6 }, t, .8, "lin").to({ x: -1.0, z: 1.9 }, t + .8, .5, "lin").to({ x: -4.9 }, t + 1.3, 1.1, "lin").to({ a: 0 }, t + 2.4, .05); };
    for (let t = .5; t < 4.9; t += .42) row(t, COL.service); if (ok) { row(5.4, COL.bad); row(6.0, COL.bad); } else for (let t = 5.1; t < 18.2; t += .42) { if (t > 10.9 && t < 12.3) continue; row(t, COL.bad); }
    if (ok) { ask(R, [.3, 2.4, .2], [-4.8, 1.9, -3.0], 7.6, false, .6); a.no(10.2); a.off(10.6); } else { halo(a, 5.6, COL.bad, 1.4); ask(R, [-5.4, 1.6, 1.6], [.2, 1.8, .5], 11.6, true, .5); }
    tag(a, "The agent", 2.0, "agent"); tag(g, "Keycloak", 2.2, "gate"); tag(f, "MCP server", 3.0, "person"); tag(d, short ? "Invoices" : "Invoice database", 2.8, "service"); if (!short) tag(bt, "Stop", 1.6, "store");
    say(R, tag, -2.6, 1.5, 3.2, ok ? "2 rows" : "67 rows", ok ? 10.8 : 17.2, ok ? "service" : "store");
    st.cam.to({ s: 1.12, x: -1.8, z: -.5 }, 4.2, 1).to({ s: 1.02, x: 0, z: 0 }, 7.4, 1.2);
  }
};

CASES.nx32 = {
  modes: { none: "Read their roles", fix: "Let every agent try" }, length: { none: 17, fix: 18.5 }, rest: 16, view: { ...FRONT, fitW: 16.8 }, phone: { ...PHONE, fitW: 14.4 },
  steps: {
    none: [[0, "Ten agents", "Who can read payroll?", "A reviewer reads each agent's roles."], [4, "The review", "One agent has the role. The review names two more.", "The two with yellow flags can't really get in."], [9, "In real life", "Six agents get in.", "Through another role, a group, a password reset, somebody's key, or by acting for Asha."], [13.4, "The result", "The review found one of six.", "Ask who can become somebody who has the right."]],
    fix: [[0, "Ten agents", "Who can read payroll?", "This time nobody reads a list. Every agent tries."], [4, "The test", "Each agent asks for a payroll token.", "In every way it knows."], [12.6, "The result", "Six get one, and all six are found.", "No false alarm."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix", can = [0, 2, 3, 5, 6, 8]; base(R, yard(-1.9, .3, 9.8, 6.2, "#ffffff"), yard(5.6, .2, 4.4, 5.8, "#ffc9e2"), tree(-7.4, -2.8, .95), tree(3.6, -3.8, .85, "#f7b62c"));
    const M = Array.from({ length: 10 }, (_, i) => mini({ x: -5.8 + (i % 5) * 1.85, z: i < 5 ? -1.4 : 1.4, s: .92, ry: .6 })), v = vault({ x: 5.7, z: -.2, s: .56, ry: -.5 }, 10); R.add(...M, v); const flags = (i, t, c) => { const f = flag(M[i].b.x + .45, M[i].b.z - .35, c, 1.9); f.b.a = 0; R.add(f); f.to({ a: 1 }, t, .15); };
    if (ok) { M.forEach((m, i) => { const t = 4.2 + i * .82, y = can.includes(i); ask(R, [m.b.x, 1.4, m.b.z], [4.9, 1.0, .3], t, y, .36); if (y) flags(i, t + 1.0, "#22c98a"); else m.off(t + 1.0); }); }
    else { const p = person({ x: -7.4, z: .1, ry: 1.2, s: 1.1 }), b = N({ mesh: G.box(.6, .8, .06, .02), x: .45, y: .7, z: .2, color: "#ffffff" }); p.add(b); R.add(p); p.walk([[-7.4, .1], [2.4, .1]], 1.4, 2.4); tag(p, "Reviewer", 1.6, "person"); flags(0, 4.6, "#22c98a"); flags(1, 5.0, GOLD); flags(7, 5.6, GOLD); can.forEach((i, k) => { halo(M[i], 9.4 + k * .35, COL.bad, 1.3); throwIt(R, key({ s: .8 }), [5.0, 1.2, .3], [M[i].b.x, 1.6, M[i].b.z], 9.2 + k * .5, true, .8, 1); }); }
    tag(v, "Payroll", 1.9, "store"); say(R, tag, -1.9, .1, 3.2, ok ? "6 of 6 found" : "1 of 6 found", ok ? 12.8 : 13.4, ok ? "service" : "store");
    st.cam.to({ s: 1.12, x: -1.2 }, 3.6, 1.1).to({ s: 1.04, x: .2 }, 9, 1.2);
  }
};

CASES.nx33 = {
  modes: { none: "A wide login", fix: "A narrow login" }, length: { none: 16, fix: 17.5 }, rest: 15, view: { ...FRONT, fitW: 16.4 }, phone: { ...PHONE, fitW: 13.8 },
  steps: {
    none: [[0, "The job", "An agent may look at one supplier's invoices.", "It gets a temporary database login."], [3.6, "Ten harmful statements", "Read payroll. Change an invoice. Delete one.", "Its login has the rights of the whole finance app."], [11.4, "The result", "All ten work.", "The login was temporary. Its rights were too wide."]],
    fix: [[0, "The job", "An agent may look at one supplier's invoices.", "This login may only read invoices, and it's closed when the task is over."], [3.6, "Ten harmful statements", "Eight are refused.", "By the database itself. Nobody has to guess from the words."], [12.6, "The result", "Two still work.", "Every supplier's invoices, and a function that adds up all salaries."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix"; base(R, yard(-5.2, .1, 4.8, 5.2, "#ffd76a"), yard(4.2, .1, 7.0, 6.0, "#86e0ba"), tree(-7.1, -2.6, .95), tree(-1.2, -3.4, .9, "#f7b62c"), lane(-3.4, 1.0, 0, 5));
    const a = robot({ x: -4.9, z: 0, ry: 1.3, s: 1.2 }), g = gate({ x: 1.5, s: ok ? .72 : .95 }), d1 = database({ x: 4.6, z: -1.3 }, COL.service, 4, .95), d2 = database({ x: 6.5, z: 1.0 }, COL.store, 3, .85); R.add(a, g, d1, d2); g.cap.paint(ok ? COL.service : COL.bad); g.lamp.paint(ok ? COL.service : COL.bad);
    if (ok) { const w = N({ mesh: G.box(.5, 1.5, 3.0, .06), x: 1.5, color: COL.gateWall }), hatch = N({ mesh: G.box(.6, .62, .8, .04), x: 1.5, y: .3, z: .1, color: COL.dark }); R.add(w, hatch); }
    const pass = [2, 7]; for (let i = 0; i < 10; i++) { const y = !ok || pass.includes(i), t = 3.8 + i * (ok ? .82 : .72); throwIt(R, N({ mesh: G.box(.52, .66, .06, .02), color: "#ffd0d6" }), [-4.1, 1.2, 0], y ? [i % 2 ? 6.2 : 4.3, 1.6, i % 2 ? .9 : -1.1] : [1.0, .9, .1], t, y, y ? 1.2 : .75, 1.0); if (y) (i % 2 ? d2 : d1).tint(COL.bad, t + 1.2); }
    tag(a, "The agent", 2.1, "agent"); tag(d1, "Invoices", 2.8, "service"); tag(d2, "Payroll", 2.3, "store"); tag(g, ok ? "Narrow login" : "Wide login", 3.4, ok ? "service" : "store");
    say(R, tag, 4.0, .1, 3.2, ok ? "2 of 10 worked" : "10 of 10 worked", ok ? 12.8 : 11.6, ok ? "service" : "store"); st.cam.to({ s: 1.16, x: -1.4 }, 3.2, 1).to({ s: 1.08, x: .6 }, ok ? 11.8 : 10.8, 1.2);
  }
};

CASES.nx35 = {
  modes: { none: "With a ticket", fix: "A ticket and rules" }, length: { none: 18, fix: 18.5 }, rest: 17, view: { ...FRONT, fitW: 16.6 }, phone: { ...PHONE, fitW: 14.2 },
  steps: {
    none: [[0, "A stranger", "An unknown agent wants to register itself.", "An admin gave it a ticket. That sounds careful."], [4.4, "At the gate", "The ticket opens it.", "Keycloak asks less of a newcomer who brings one."], [7.4, "Nine wishes", "It gets eight of the nine.", "Our agent's name. Its own return address. No page where people say yes."], [14.4, "The result", "Only the payroll scope was refused.", "A ticket says who may come in. It doesn't say what they may do."]],
    fix: [[0, "A stranger", "An unknown agent wants to register itself.", "It has the same ticket. This time there are rules for newcomers."], [4.4, "At the gate", "The ticket opens it.", "The rules decide the rest."], [7.4, "Nine wishes", "Five are refused.", "No foreign address, no twenty more, no changes a day later."], [14.4, "The result", "It gets four.", "It still calls itself Pay agent, like ours. Never trust an agent by its name."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix"; base(R, yard(-5.6, .2, 4.0, 5.2, "#ffd76a"), yard(-1.0, 0, 3.4, 6.4, "#ffffff"), yard(4.7, .1, 6.4, 5.8, "#86e0ba"), tree(-7.3, -2.8, .95), tree(1.5, -4.0, .85, "#f7b62c"), lane(-3.9, -1.9, .4, 3));
    const n = robot({ x: -5.8, z: .4, ry: 1.2, s: 1.1 }), g = gate({ x: -1.0 }), ours = robot({ x: 6.6, z: 2.0, ry: -.5, s: .95 }), b1 = board({ x: 3.4, z: -.8, ry: -.1, s: 1.1 }, 5), b2 = board({ x: 5.7, z: -1.1, ry: -.1, s: 1.1 }, 4); n.body.paint(NEW); n.head.paint(NEW); const tk = yes({ x: .5, y: 1.5, z: .45, s: 1.3 }); n.add(tk); R.add(n, g, ours, b1, b2);
    n.walk([[-5.8, .4], [-3.2, .4]], 1.6, 2); ask(R, [-2.9, 1.6, .5], [-1.0, 2.0, .3], 3.6, true, .35); n.walk([[-3.2, .4], [2.6, 2.0]], 5.0, 3); n.to({ ry: -.2 }, 7.0, .4); tk.to({ a: 0 }, 6.2, .3);
    const no = ok ? [2, 5, 6, 7, 8] : [5], rows = [...b1.rows.map((_, i) => [b1, i]), ...b2.rows.map((_, i) => [b2, i])]; rows.forEach(([b, i], k) => no.includes(k) ? cross(b, i, 7.8 + k * .7) : tick(b, i, 7.8 + k * .7));
    tag(n, "Pay agent?", 2.0, "plain"); tag(ours, "Our Pay agent", 1.8, "agent"); tag(g, "Keycloak", 3.4, "gate"); say(R, tag, 4.6, 3.2, -.8, ok ? "4 of 9 wishes" : "8 of 9 wishes", 14.4, ok ? "service" : "store");
    halo(n, 14.6, ok ? GOLD : COL.bad, 1.4); st.cam.to({ s: 1.16, x: -3 }, 3, 1).to({ s: 1.16, x: 2.2 }, 7, 1.3).to({ s: 1.04, x: .6 }, 14, 1.2);
  }
};

CASES.nx36 = {
  modes: { none: "The yes only makes a token", fix: "The service checks the yes" }, length: { none: 18.5, fix: 18.5 }, rest: 18, view: { ...FRONT, fitW: 16.4 }, phone: { ...PHONE, fitW: 14 },
  steps: {
    none: [[0, "On her phone", "\"Pay 40,000 to Nandi Paper?\"", "Asha reads it."], [3.4, "Her yes", "She says yes, and the agent gets a token.", "One yes, for one payment. That's what she thinks."], [7, "The payment", "It goes out.", "Everything is as it should be."], [9.6, "And then", "The agent makes fifteen more.", "The token doesn't say what she said yes to, and nobody checks."], [15.6, "The result", "One yes, sixteen payments.", "A yes that only makes a token opens the door for all of it."]],
    fix: [[0, "On her phone", "\"Pay 40,000 to Nandi Paper?\"", "Asha reads it."], [3.4, "Her yes", "She says yes, and the agent gets a token.", "Keycloak also remembers what she said yes to."], [7, "The payment", "It goes out.", "The amount and the name are the ones she saw."], [9.6, "And then", "The agent tries fifteen more.", "The service compares each one with her yes."], [15.6, "The result", "One yes, one payment.", "Fifteen of fifteen refused."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix"; base(R, yard(-5.8, 0, 3.8, 5.8, "#ffc9e2"), yard(-.8, .2, 4.6, 5.4, "#d9cfff"), yard(5.1, .1, 5.4, 5.6, "#86e0ba"), tree(-7.3, -3.3, .9), tree(2.2, -3.8, .9, "#f7b62c"), lane(.4, 3.2, 0, 3));
    const p = person({ x: -6.4, z: -.6, ry: .6, s: 1.25 }), ph = ICON.phone(); ph.b.x = -5.0; ph.b.z = 1.0; ph.b.s = 2.1; const a = robot({ x: -1.0, z: 0, ry: 1.2, s: 1.15 }), sh = shop({ x: 5.4, z: -.4 }), c = yes({ x: -5.0, y: 1.5, z: 1.1, s: 1.5, a: 0 }), pap = paper({ x: 3.1, z: 2.2, s: .95, ry: -.1 }); R.add(p, ph, a, sh, c); if (ok) { R.add(pap); pap.b.a = 0; pap.to({ a: 1 }, 5.4, .3); tag(pap, "Her yes", 1.5, "person"); }
    c.to({ a: 1 }, 3.8, .15).to({ x: -1.0, y: 2.4, z: 0 }, 4.2, 1.2).arc(1.1, 4.2, 1.2).to({ a: 0 }, 6.6, .3); throwIt(R, coin({ s: 1.4 }, COL.service), [-.3, 1.1, 0], [4.0, .9, -.2], 7.4, true, 1, .8); if (ok) pap.mark(true, 8.3);
    for (let i = 0; i < 15; i++) throwIt(R, coin({}, COL.bad), [-.3, 1.1, 0], [ok ? 2.9 : 4.0, .9, -.2], 10 + i * .33, !ok, .85, .8); halo(a, 15.6, ok ? "#22c98a" : COL.bad, 1.4);
    tag(p, "Asha", 1.8, "person"); tag(a, "Her agent", 2.05, "agent"); tag(sh, short ? "Payments" : "Payment service", 3.9, "service"); say(R, tag, 5.6, .1, 3.1, ok ? "0 other payments" : "15 other payments", 15.8, ok ? "service" : "store");
    st.cam.to({ s: 1.34, x: -3.4 }, .2, .8).to({ s: 1.14, x: .6 }, 6.6, 1.3).to({ s: 1.06, x: .4 }, 15, 1);
  }
};

CASES.nx38 = {
  modes: { none: "They read the key once", fix: "Read it fresh, try again" }, length: { none: 17, fix: 20 }, rest: 16, view: { ...FRONT, fitW: 16.8, fitH: 9.8 }, phone: { ...PHONE, fitW: 14.6, fitH: 11 },
  steps: {
    none: [[0, "At work", "Ten jobs run with one key.", "Each job read the key from the vault when it started."], [4.2, "Somebody has a copy", "So the key gets changed.", "The old one stops working at once."], [8, "The next token", "Every job asks with the old key.", "Keycloak says no, ten times."], [13, "The result", "Ten of ten jobs broke.", "The thief is out too. But so is everybody else."]],
    fix: [[0, "At work", "Ten jobs run with one key.", "Each job reads the key from the vault every time it needs it."], [4.2, "Somebody has a copy", "So the key gets changed.", "The old one stops working at once."], [8, "The next token", "The jobs read the new key.", "If one is refused, it waits four seconds and tries again."], [14.6, "The result", "No job broke, and the thief got nothing.", "No need to keep the old key alive for a while."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix"; base(R, yard(0, 1.3, 11.4, 4.6, "#ffffff"), yard(-3.6, -3.1, 6.0, 3.0, "#ffc9e2"), yard(4.2, -3.1, 5.6, 3.0, "#9cc0ff"), yard(-7.0, 2.0, 1.9, 2.6, "#d5daea"), tree(7.3, 1.4, .9), tree(-7.5, -2.9, .85, "#f7b62c"));
    const v = vault({ x: -3.6, z: -3.2, s: .72 }, 10), g = gate({ x: 4.2, z: -3.1, s: .72, ry: 1.2 }), th = mini({ x: -7.0, z: 2.0, s: .95, ry: 1.0 }); th.a.paint(THIEF); R.add(v, g, th); const old = key({ x: .3, y: 1.8, z: -3.0, s: 1.3 }), nw = key({ x: .3, y: 1.8, z: -3.0, s: 1.3, a: 0 }); R.add(old, nw); old.to({ y: 4.0, a: 0 }, 4.8, .8); nw.to({ a: 1 }, 5.8, .3); nw.to({ ry: 6.28 }, 5.8, 1.2);
    const M = Array.from({ length: 10 }, (_, i) => mini({ x: -4.4 + (i % 5) * 2.2, z: i < 5 ? .3 : 2.4, s: .82, ry: .3 })); R.add(...M);
    M.forEach((m, i) => { const t = 8.2 + i * (ok ? .56 : .42), k = key({ y: 2.0, s: .62 }); m.add(k); if (ok) { k.to({ a: 0 }, 5.0, .3); ask(R, [m.b.x, 1.4, m.b.z], [-3.6 + (i % 5) * .6, 1.6, -2.4], t, true, .3); k.to({ a: 1 }, t + .8, .15); } else { ask(R, [m.b.x, 1.4, m.b.z], [4.0, 1.5, -2.8], t, false, .3); k.to({ a: 0 }, t + .6, .2); m.off(t + .75); } });
    const tk = key({ y: 2.0, s: .62 }); th.add(tk); const t2 = ok ? 14.0 : 12.4; ask(R, [-7.0, 1.4, 2.0], [4.0, 1.5, -2.8], t2, false, .5); tk.to({ a: 0 }, t2 + .9, .2); th.off(t2 + 1.0);
    tag(v, "Vault", 2.35, "store"); tag(g, "Keycloak", 2.5, "gate"); tag(th, "Thief", 2.3, "plain"); say(R, tag, 0, .1, 3.9, ok ? "0 of 10 broke" : "10 of 10 broke", ok ? 15 : 13.2, ok ? "service" : "store");
    st.cam.to({ s: 1.2, x: -.6, z: -1.2 }, 4, 1).to({ s: 1.04, x: 0, z: 0 }, 7.6, 1.2);
  }
};

CASES.nx34 = {
  modes: { none: "The name in the token", fix: "All three checks" }, length: { none: 18.5, fix: 18.5 }, rest: 17.6, view: { ...FRONT, fitW: 16.4 }, phone: { ...PHONE, fitW: 13.8 },
  steps: {
    none: [[0, "Twelve payments", "Six from Asha, six from her agent.", "Orange is Asha. Violet is the agent."], [3.6, "In the books", "The service writes down the name in the token.", "Most of the agent's tokens carry her name."], [13.6, "The result", "Five of the agent's six are booked as hers.", "Only the payment with the agent's own login is right."]],
    fix: [[0, "Twelve payments", "Six from Asha, six from her agent.", "Orange is Asha. Violet is the agent."], [3.6, "In the books", "The service looks for the agent's name, a list of apps, and a key in her device.", "All three together."], [13.6, "The result", "One of the agent's six is booked as hers.", "It signed in with her password. And one of hers went to the agent: her new app wasn't on the list."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix"; base(R, yard(-4.0, 2.1, 6.6, 4.0, "#ffe0ba"), yard(4.0, 2.1, 6.6, 4.0, "#d9cfff"), yard(0, -2.5, 6.4, 3.8, "#86e0ba"), tree(-6.6, -2.4, 1), tree(6.6, -2.6, .9));
    const sh = kiosk({ x: 0, z: -2.6, s: 1.7, ry: 1.57 }, COL.service), p = person({ x: -4.6, z: -2.6, ry: .8, s: 1.15 }), a = robot({ x: 4.6, z: -2.6, ry: -.8, s: 1.05 }); R.add(sh, p, a);
    const wrongA = ok ? [4] : [0, 1, 2, 3, 4], wrongP = ok ? [5] : [], L = [], Q = []; for (let i = 0; i < 6; i++) { L.push(["p", i], ["a", i]); }
    L.forEach(([w, i], k) => { const hers = w === "p", bad = (hers ? wrongP : wrongA).includes(i), left = hers !== bad, pile = Q.filter(q => q === left).length; Q.push(left); const t = 3.8 + k * .78, c = coin({ s: 1.5, x: hers ? -4.1 : 4.1, y: 1.0, z: -2.4, a: 0 }, hers ? COL.person : COL.agent); R.add(c);
      const x = (left ? -6.3 : 1.7) + (pile % 6) * .92, z = 1.4 + Math.floor(pile / 6) * 1.5; c.to({ a: 1 }, t, .05).to({ x: 0, y: 1.4, z: -1.6 }, t, .5).arc(.7, t, .5).to({ x, y: .38, z }, t + .6, .8).arc(1.2, t + .6, .8); if (bad) { const h = N({ mesh: G.ring(.5, .06, 40, 10), x, y: .05, z, a: 0, em: .7, color: COL.bad }); R.add(h); h.to({ a: 1 }, 13.8, .3); } });
    tag(p, "Asha", 1.7, "person"); tag(a, "Her agent", 1.9, "agent"); tag(sh, short ? "Payments" : "Payment service", 2.0, "service"); say(R, tag, -4.0, .2, 4.3, "Booked as Asha", .3, "person"); say(R, tag, 4.0, .2, 4.3, "Booked as her agent", .3, "agent");
    st.cam.to({ s: 1.08, z: -.3 }, 3.2, 1).to({ s: 1.12, x: ok ? 0 : -.8, z: .5 }, 13.2, 1.2);
  }
};

CASES.nx37 = {
  modes: { none: "Anybody writes any name", fix: "Own keys, and a note" }, length: { none: 18, fix: 18 }, rest: 17, view: { ...FRONT, fitW: 17, fitH: 9 }, phone: { ...PHONE, fitW: 15, fitH: 10 },
  steps: {
    none: [[0, "Eight changes", "People, an agent and a stranger change a program.", "Orange is a person, violet the agent, dark the stranger. The auditor can't see these colours."], [4, "The audit", "He reads the name on each change.", "Git lets anybody write any name."], [13, "The result", "Six of eight are wrong.", "The agent wrote people's names. So did the stranger."]],
    fix: [[0, "Eight changes", "People, an agent and a stranger change a program.", "Orange is a person, violet the agent, dark the stranger. The auditor can't see these colours."], [4, "The audit", "He reads the key and the note.", "Everybody signs with a key of their own. The agent writes down who asked."], [13, "The result", "One of eight is wrong.", "Ravi made it on a web page that can't sign."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix", who = ["p", "p", "a", "a", "a", "a", "s", "s"], bad = ok ? [1] : [2, 3, 4, 5, 6, 7]; base(R, yard(0, -.4, 15.4, 3.2, "#ffffff"), yard(0, 2.6, 15.4, 1.9, "#a9c8ff"), tree(-6.9, -3.4, .95), tree(6.6, -3.5, 1), tree(1.2, -3.7, .8, "#f7b62c"));
    for (let i = 0; i < 7; i++) R.add(N({ mesh: G.box(.8, .16, .2, .04), x: -5.4 + i * 1.8, y: .45, z: -.4, color: GREY }));
    who.forEach((w, i) => { const x = -6.3 + i * 1.8, c = w === "p" ? COL.person : w === "a" ? COL.agent : THIEF, b = N({ x, z: -.4 }); b.add(shade(1.9, 1.9, .36), N({ mesh: G.box(1.2, 1.1, 1.2, .1), color: "#ffffff" }), N({ mesh: G.box(1.24, .3, 1.24, .08), y: .84, color: c }), N({ mesh: G.box(.6, .08, .04, .01), y: .5, z: .61, color: COL.line }), N({ mesh: G.box(.42, .08, .04, .01), y: .32, z: .61, x: -.09, color: COL.line })); R.add(b);
      if (ok && w !== "s" && i !== 1) { const k = key({ y: 1.95, s: .6 }); b.add(k); } if (ok && w === "a") b.add(N({ mesh: G.box(.44, .5, .05, .02), x: .36, y: 1.18, z: .2, rx: -.2, color: "#fff2b3" }));
      const t = 4.6 + i * 1.02, m = N({ mesh: G.cyl(.3, .1, .03, 30), rx: 1.57, y: .98, z: .66, s: .001, em: .2, color: bad.includes(i) ? COL.bad : "#22c98a" }); b.add(m); m.b.y = 1.3; m.to({ s: 1 }, t, .2, "out"); if (bad.includes(i)) halo(b, 13.2, COL.bad, 1.9); });
    const p = person({ x: -7.0, z: 2.6, ry: .2, s: 1.1 }, COL.store); R.add(p); p.walk([[-7.0, 2.6], [6.6, 2.6]], 4.2, 1.65); tag(p, "Auditor", 1.7, "store"); say(R, tag, 0, 2.6, -.4, ok ? "1 of 8 wrong" : "6 of 8 wrong", 13.2, ok ? "service" : "store");
    if (short) st.cam.to({ s: 1.5, x: -3.4 }, 3.6, 1).to({ x: 3.4 }, 6.0, 6).to({ s: 1, x: 0 }, 12.6, 1); else st.cam.to({ s: 1.12, x: -.8 }, 3.6, 1).to({ s: 1.04, x: .2 }, 12.6, 1.2);
  }
};
