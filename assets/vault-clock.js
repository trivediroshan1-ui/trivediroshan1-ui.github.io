/* The vault clock on the home page. It shows the visitor's own time and date, and it lets them ask the vault for
 * access: pick a task, get the minutes that task needs, and the door in the 3D city (world.js) opens for that long.
 *
 * The end time is kept in this browser tab only (sessionStorage), so the door stays open on the next page and shuts
 * there when the time is up. Nothing is sent anywhere. The pictures come from scripts/build-clock.py. The page
 * makes sense without this file: the card then has its heading and its one sentence. */
(function () {
  "use strict";
  var card = document.getElementById("vault-clock"), root = document.documentElement;
  if (!card) return;
  var ink = root.classList.contains("eink"), still = window.matchMedia("(prefers-reduced-motion: reduce)"), DAY = "1,440";
  function calm() { return still.matches || root.classList.contains("motion-off"); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function pic(name, cls) { var i = el("img", cls); i.src = "/assets/clock/" + name + ".webp"; i.alt = ""; i.width = i.height = 480; i.loading = "lazy"; i.decoding = "async"; i.draggable = false; return i; }
  function wrap(cls, child) { var s = el("span", cls); s.appendChild(child); return s; }
  function hhmm(d) { return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); }
  function two(n) { return ("0" + n).slice(-2); }
  function keep(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---- the clock ---- */
  var face = el("div", "vc"), dial, tilt, hour, minute, month, number, slice, NS = "http://www.w3.org/2000/svg";
  if (!ink) {
    dial = el("div", "vc-dial"); dial.setAttribute("aria-hidden", "true"); tilt = el("div", "vc-tilt"); dial.appendChild(tilt);
    month = pic("month"); hour = pic("hour"); minute = pic("minute"); number = el("span", "vc-num");
    var svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "-146 -146 292 292"); svg.setAttribute("class", "vc-slice"); slice = document.createElementNS(NS, "path"); svg.appendChild(slice);
    [pic("ring", "vc-ring"), wrap("vc-month", month), pic("door", "vc-door"), svg, number, wrap("vc-hour", hour), wrap("vc-minute", minute), pic("hub", "vc-hub")].forEach(function (n) { tilt.appendChild(n); });
    face.appendChild(dial);
  }
  var plate = el("p", "vc-plate"), time = el("time", "vc-t"), date = el("time", "vc-d"), day = el("b"), dmy = el("span");
  date.appendChild(day); date.appendChild(document.createTextNode(" ")); date.appendChild(dmy); plate.appendChild(time); plate.appendChild(document.createTextNode(" ")); plate.appendChild(date); face.appendChild(plate);
  card.insertBefore(face, card.firstChild);

  var lastH = null, lastM = null, beat = 0;
  function onward(to, was) { if (was === null) return to; while (to < was - 180) to += 360; while (to > was + 180) to -= 360; return to; }   // past 12 the hand goes on, not back
  function tick() {
    var n = new Date(), m = n.getMinutes();
    if (!ink) {
      lastM = onward(m * 6, lastM); lastH = onward((n.getHours() % 12) * 30 + m / 2, lastH);
      minute.style.transform = "rotate(" + lastM + "deg)"; hour.style.transform = "rotate(" + lastH + "deg)"; month.style.transform = "rotate(" + ((n.getMonth() + 1) % 12) * 30 + "deg)"; number.textContent = n.getDate();
    }
    time.textContent = hhmm(n); time.dateTime = two(n.getHours()) + ":" + two(m); date.dateTime = n.getFullYear() + "-" + two(n.getMonth() + 1) + "-" + two(n.getDate());
    day.textContent = n.toLocaleDateString("en-GB", { weekday: "long" }); dmy.textContent = n.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    clearTimeout(beat); beat = setTimeout(tick, 60040 - n.getSeconds() * 1000 - n.getMilliseconds());
  }

  /* ---- asking for access ---- */
  var TASKS = [["Patch a server", 15], ["Rotate a key", 5], ["Just looking", 0]];
  var ask = el("p", "vc-ask", "What do you need to do?"), row = el("div", "vc-keys"), done = el("button", "vc-key vc-done", "I am done, shut the door"), say = el("p", "vc-say"), timer = 0;
  ask.id = "vc-ask"; row.setAttribute("role", "group"); row.setAttribute("aria-labelledby", "vc-ask"); say.setAttribute("role", "status"); done.type = "button";
  TASKS.forEach(function (t) {
    var b = el("button", "vc-key"); b.type = "button"; b.appendChild(el("b", "", t[0])); b.appendChild(document.createTextNode(" ")); b.appendChild(el("span", "", t[1] ? t[1] + " min" : "no end time"));
    b.addEventListener("click", function () { if (t[1]) open(t[1]); else refuse(); }); row.appendChild(b);
  });
  row.appendChild(done); [ask, row, say].forEach(function (n) { card.appendChild(n); });

  function tell(strong, rest) { say.textContent = ""; if (strong) say.appendChild(el("b", "", strong)); say.appendChild(document.createTextNode((strong ? " " : "") + rest)); }
  function city() { document.dispatchEvent(new Event("rt-vault")); }
  function point(a, r) { a *= Math.PI / 180; return (Math.sin(a) * r).toFixed(1) + " " + (-Math.cos(a) * r).toFixed(1); }
  function show(isOpen) {                                    // the three tasks, or the one way out
    var had = row.contains(document.activeElement); card.classList.toggle("vc-open", isOpen); root.classList.toggle("vault-open", isOpen);
    if (had) (isOpen ? done : row.firstChild).focus({ preventScroll: true });
  }
  function begin(end, mins) {
    if (slice) { var s = new Date(end - mins * 60000), a = s.getMinutes() * 6 + s.getSeconds() / 10, z = a + mins * 6; slice.setAttribute("d", "M" + point(a, 44) + "L" + point(a, 79) + "A79 79 0 0 1 " + point(z, 79) + "L" + point(z, 44) + "A44 44 0 0 0 " + point(a, 44) + "Z"); }
    show(true); tell("Open until " + hhmm(new Date(end)) + ".", "An admin account that is always on is open " + DAY + " minutes a day. You got " + mins + ".");
    clearTimeout(timer); timer = setTimeout(expire, end - Date.now() + 30);
  }
  function open(mins) { var end = Date.now() + mins * 60000; keep("rt-vault", end); keep("rt-vault-min", mins); root.setAttribute("data-vault", end); begin(end, mins); city(); }
  function close() { clearTimeout(timer); keep("rt-vault", null); keep("rt-vault-min", null); root.removeAttribute("data-vault"); show(false); city(); }
  function expire() {
    var end = parseFloat(root.getAttribute("data-vault") || keep("rt-vault")) || 0, mins = keep("rt-vault-min");
    if (Date.now() < end) { timer = setTimeout(expire, end - Date.now() + 30); return; }
    close(); tell("Time is up.", (mins ? "Your " + mins + " minutes ended at " : "It ended at ") + hhmm(new Date(end)) + ", and the door shut by itself.");
  }
  function refuse() {
    tell("Refused.", "Looking around is not a task, and access with no end time is how trouble starts.");
    card.classList.remove("vc-no"); void card.offsetWidth; card.classList.add("vc-no"); root.setAttribute("data-vault-no", Date.now()); city();
  }
  done.addEventListener("click", function () { close(); tell("Shut.", "You finished early and gave the access back. That is the best habit of all."); });

  var end0 = parseFloat(keep("rt-vault")) || 0, min0 = parseInt(keep("rt-vault-min"), 10) || 15;
  if (end0 > Date.now()) begin(end0, min0); else if (end0) expire(); else tell("The vault is locked.", "This is a demo. Nothing you press here leaves your browser.");

  /* ---- the clock leans towards a finger or a pointer, then settles ---- */
  if (dial) {
    var lean = function (e) {
      if (calm()) return; var r = dial.getBoundingClientRect();
      tilt.classList.add("vc-live"); tilt.style.setProperty("--ry", (((e.clientX - r.left) / r.width - .5) * 44).toFixed(1) + "deg"); tilt.style.setProperty("--rx", ((.5 - (e.clientY - r.top) / r.height) * 34).toFixed(1) + "deg");
    }, rest = function () { tilt.classList.remove("vc-live"); tilt.style.removeProperty("--rx"); tilt.style.removeProperty("--ry"); };
    dial.addEventListener("pointermove", lean); dial.addEventListener("pointerdown", lean);
    ["pointerleave", "pointerup", "pointercancel"].forEach(function (k) { dial.addEventListener(k, rest); });
  }
  function back() { if (document.hidden) return; tick(); if (root.hasAttribute("data-vault") || keep("rt-vault")) expire(); }
  document.addEventListener("visibilitychange", back); window.addEventListener("pageshow", function (e) { if (e.persisted) back(); });
  tick();
})();
