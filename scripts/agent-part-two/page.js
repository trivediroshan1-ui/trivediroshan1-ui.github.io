/* ---- the page: one stage at a time, and "guess first" ---- */
let P = [];
const main = document.getElementById("main"), mem = {};
const load = k => { try { return JSON.parse(localStorage.getItem("agent-lab-" + k)) || mem[k]; } catch (e) { return mem[k]; } }, save = (k, v) => { mem[k] = v; try { v ? localStorage.setItem("agent-lab-" + k, JSON.stringify(v)) : localStorage.removeItem("agent-lab-" + k); } catch (e) { } };
main.classList.add("js");

function shut() { P.forEach(p => { p.end(); p.host.innerHTML = p.was; p.host.classList.remove("on"); wire3(p.host); }); P = []; }
function play(host) {
  shut(); const k = host.dataset.case, Q = CASES[k], was = host.innerHTML; host.classList.add("on");
  host.innerHTML = `<div class="atl"><section class="story"><div class="wrap"><div class="pick" id="p1" role="group" aria-label="Choose what happens"></div></div><div class="stage wide" id="s1"></div><div class="wrap"><div class="now"><button class="play" id="b1"></button><div class="cap" id="c1" aria-live="polite"></div></div><div class="rail" id="r1"></div><p class="hint">Drag the model to turn it. Press a step to go straight there.</p></div></section></div>`;
  const p = new Player(1, { modes: Q.modes, rest: Q.rest, alt: "A 3D model. " + Q.steps.none.map(s => s[2]).join(" "), view: { ...Q.view, ...(small ? Q.phone : {}) }, make(m, tag) { Q.build(this.st, m, tag, small); this.beats = Q.steps[m]; this.len = Q.length[m]; } });
  p.host = host; p.was = was; P = [p]; if (!still) { p.once = true; p.run = true; p.wake(); } document.getElementById("b1").focus({ preventScroll: true });
  window.__seek = (m, x) => { if (m !== p.mode) p.set(m, 0, false); p.once = true; p.t = x < 0 ? p.len + x : x; p.run = false; p.show(); };
}
function wire3(host) { const b = host.querySelector(".go3"); if (b) b.onclick = () => play(host); }
document.querySelectorAll(".pt3").forEach(wire3);
document.addEventListener("visibilitychange", () => P.forEach(p => p.wake()));

/* guess first: my numbers and the results stay hidden until yours are locked */
async function code(k, g) { try { return [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(k + " " + JSON.stringify(g))))].map(b => b.toString(16).padStart(2, "0")).join(""); } catch (e) { return ""; } }
const arts = [...document.querySelectorAll(".ptc")], num = c => +c.textContent, box = document.getElementById("gf");
function draw(a) {
  const k = a.id, on = main.classList.contains("gf"), me = load(k), wait = on && !me, T = [...a.querySelectorAll(".ptb")], end = a.querySelector(".pth"), old = a.querySelector(".ptme");
  a.classList.toggle("hid", wait); a.querySelector(".ptf").open = wait; if (old) old.remove(); T.forEach(t => t.querySelectorAll(".u").forEach(e => e.remove()));
  if (!wait && !me) return;
  T.forEach((t, m) => { t.tHead.rows[0].insertAdjacentHTML("beforeend", `<th scope="col" class="u">${wait ? "Your guess" : "You"}</th>`); [...t.tBodies[0].rows].forEach((r, i) => r.insertAdjacentHTML("beforeend", `<td class="u">${wait ? `<input type="number" inputmode="numeric" min="0" max="999" value="0" aria-label="Your guess: ${r.cells[0].textContent}">` : me.g[m][i]}</td>`)); });
  const d = document.createElement("div"); d.className = "ptme"; end.before(d);
  if (wait) {
    d.innerHTML = `<button class="lock">Lock my guesses</button><button class="skip">Just show me</button>`;
    d.querySelector(".lock").onclick = async () => { const g = T.map(t => [...t.querySelectorAll("input")].map(i => Math.max(0, Math.round(+i.value || 0)))); save(k, { g, c: await code(k, g) }); draw(a); a.scrollIntoView({ block: "start" }); };
    d.querySelector(".skip").onclick = () => { a.classList.remove("hid"); a.querySelector(".ptf").open = false; T.forEach(t => t.querySelectorAll(".u").forEach(e => e.remove())); d.remove(); };
  } else {
    let y = 0, r = 0, n = 0; T.forEach((t, m) => { const near = +t.dataset.near || 0; [...t.tBodies[0].rows].forEach((x, i) => { const got = num(x.querySelector(".got b")); n++; y += Math.abs(me.g[m][i] - got) <= near; r += Math.abs(num(x.cells[1]) - got) <= near; }); });
    d.innerHTML = `<p><b>You: ${y} of ${n}. Me: ${r} of ${n}.</b> Your lock code: <code>${me.c}</code></p><button class="again">Guess again</button>`; d.querySelector(".again").onclick = () => { save(k, null); draw(a); };
  }
}
function mode(on) { main.classList.toggle("gf", on); box.setAttribute("aria-pressed", on); box.textContent = on ? "Show me everything" : "Hide the results, I want to guess"; save("two", on ? 1 : null); if (on) shut(); arts.forEach(draw); }
if (box) { box.onclick = () => { mode(!main.classList.contains("gf")); }; mode(!!load("two")); }
