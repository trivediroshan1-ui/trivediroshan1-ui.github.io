/* Mega menus for Work, Labs, Writing and About.
   The plain links in the bar keep working without this file. With it, each of those links gets a small
   button beside it that opens a panel of everything inside that section.
   Pattern: a real <button> with aria-expanded and aria-controls (a disclosure, not an ARIA menu bar), so
   Tab, Enter, Space and Escape do what people expect. Hover opens it for mouse users; touch and keyboard use the button. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var wide = window.matchMedia("(min-width: 900px)");
  var hover = window.matchMedia("(hover: hover) and (pointer: fine)");

  var MENUS = {
    "/case-studies/": {
      id: "work", title: "Work",
      feature: { kicker: "Start here", em: "work", title: "Agentic AI identity governance", text: "Who an agent is, what it may do, and who answers for what it did.", href: "/case-studies/agentic-ai-identity-governance/", cta: "Read the case study", icons: ["robot", "shield", "key"] },
      groups: [
        { title: "AI and agents", k: "ai", em: "mcp", items: [
          ["/case-studies/agentic-ai-identity-governance/", "Agentic AI identity governance", "robot"],
          ["/case-studies/ai-agent-credential-sharing/", "AI agent credential sharing", "chain"],
          ["/case-studies/ai-coworker/", "AI as a coworker", "people"],
          ["/case-studies/shadow-ai-discovery-gap/", "The shadow AI discovery gap", "eye"],
          ["/case-studies/non-human-identity-at-scale/", "Non-human identity at scale", "server"],
          ["/case-studies/ai-processing-tax/", "The AI decision tax", "coin"],
          ["/mcp-lab/", "Can a person stay in control?", "shield"]] },
        { title: "Privileged access", k: "pam", em: "pam", items: [
          ["/case-studies/credential-platform/", "Credential platform strategy", "vault"],
          ["/case-studies/pam-modernization/", "PAM modernisation and ZSP", "key"],
          ["/case-studies/privileged-access-program/", "Running a PAM programme", "list"],
          ["/case-studies/credential-tiering-model/", "Credential tiering", "pyramid"],
          ["/case-studies/jit-jea-elevation/", "Just-in-time elevation", "clock"],
          ["/case-studies/break-glass-access/", "Break-glass access", "bell"],
          ["/case-studies/vendor-privileged-access/", "Vendor privileged access", "building"],
          ["/case-studies/conditional-access-mfa-sso/", "Conditional access and MFA", "shield"]] },
        { title: "Governance", k: "gov", em: "governance", items: [
          ["/case-studies/audit-mapping/", "Control-to-audit mapping", "scale"],
          ["/case-studies/access-recertification/", "Access recertification", "rotate"]] },
        { title: "Platform and architecture", k: "plat", em: "machine", items: [
          ["/case-studies/migration-planning/", "Migration planning", "truck"],
          ["/case-studies/platform-evaluation/", "Platform evaluation", "gauge"],
          ["/case-studies/secrets-consolidation/", "Secrets consolidation", "locks"],
          ["/case-studies/passwordless-authentication/", "Passwordless rollout", "finger"],
          ["/case-studies/ciem-at-scale/", "Cloud entitlements (CIEM)", "cloud"]] }
      ],
      all: ["/case-studies/", "Browse all case studies"]
    },
    "/labs/": {
      id: "labs", title: "Labs",
      feature: { kicker: "Try it", em: "mcp", title: "Pick a request. See where it stops.", text: "Follow one AI agent request through the approval gateway, stage by stage.", href: "/labs/#mcp-flow", cta: "Open the walkthrough", icons: ["plug", "person", "shield"] },
      groups: [
        { title: "Agent token lab", k: "ai", em: "mcp", items: [
          ["/agent-token-lab/", "Part one, 16 cases in 3D", "shield"],
          ["/agent-token-lab/part-two/", "Part two, the stop buttons", "spark"],
          ["/agent-token-lab/questions/", "New: your questions, tested", "spark"],
          ["/agent-token-lab/framework/", "Birth to end, a framework", "layers"],
          ["/agent-token-lab/#run", "Run the lab yourself", "flask"],
          ["/agent-token-lab/book/", "The book: The Agent That Kept Working", "book"]] },
        { title: "Privileged access lab", k: "gov", em: "pam", items: [
          ["/pam-lab/", "60 guesses, 47 held", "shield"],
          ["/pam-lab/#map", "The map, animated", "layers"],
          ["/pam-lab/#flows", "20 animated workflows", "spark"],
          ["/pam-lab/#results", "Results, round by round", "check"],
          ["/pam-lab/book/", "The book: Privilege Is Power", "book"]] },
        { title: "Conditional access lab", k: "ai", em: "signin", items: [
          ["/ca-mfa-lab/", "130 cases, 6 wrong guesses", "shield"],
          ["/ca-mfa-lab/framework/", "The access chain, animated", "layers"],
          ["/ca-mfa-lab/virtual-lab/run/", "Run it in your browser", "flask"],
          ["/ca-mfa-lab/book/", "The book: Who Signs In?", "book"]] },
        { title: "HumanGate MCP lab", k: "ai", logo: "humangate", em: "mcp", items: [
          ["/mcp-lab/", "What held, what did not", "flask"],
          ["/mcp-lab/results/", "Results", "check"],
          ["/mcp-lab/portal/", "Portal: 161 case cards", "search"],
          ["/mcp-lab/in-depth/", "In depth", "doc"]] },
        { title: "AI governance lab", k: "pam", em: "governance", items: [
          ["/ai-governance-lab/", "What held, what broke", "shield"],
          ["/ai-governance-lab/try/", "Try it yourself", "flask"],
          ["/ai-governance-lab/cases/", "Every use case", "list"],
          ["/ai-governance-lab/implement/", "Using it, and the cost", "coin"]] },
        { title: "Machine identity lab", k: "plat", em: "machine", items: [
          ["/nhi-lab/", "67 cases, 10 wrong guesses", "shield"],
          ["/nhi-lab/framework/", "The 7 step framework", "layers"],
          ["/nhi-lab/method/", "What I did, step by step", "list"],
          ["/nhi-lab/audit/", "Audit data, CSV and JSON", "check"]] },
        { title: "Read and try", k: "ai", em: "start", items: [
          ["/start/", "Start here: reading paths", "arrow"],
          ["/topics/", "Topics by subject", "layers"],
          ["/glossary/", "Glossary in plain words", "list"],
          ["/tools/tier-check/", "Credential tier check", "pyramid"],
          ["/secure-india-exams/", "National exams study", "india"]] }
      ],
      all: ["/labs/", "See all labs and projects"]
    },
    "/book/": {
      id: "book", title: "Book",
      feature: { kicker: "Free to read", em: "book", title: "Six free books, one for each lab", text: "Each one is a PDF you can read on a phone. Pick a book below, or open the library to see them side by side.", href: "/book/#library", cta: "Open the library", icons: ["book", "doc", "book"] },
      groups: [
        { title: "The books", k: "ai", em: "book", items: [
          ["/agent-token-lab/book/", "The Agent That Kept Working. Agent token lab, 214 pages", "book"],
          ["/pam-lab/book/", "Privilege Is Power. Privileged access lab, 110 pages", "book"],
          ["/ca-mfa-lab/ca-mfa-lab-book.pdf", "Who signs in? Conditional access, MFA and AI agent lab, 72 pages", "book"],
          ["/book/#approve", "Who Approved That? MCP lab, 138 pages", "book"],
          ["/book/#agl", "Does AI Governance Hold? 71 pages", "book"],
          ["/book/#nhi", "Machine identities, tested in public. 83 pages", "book"]] },
        { title: "Reports and papers", k: "gov", em: "paper", items: [
          ["/agent-token-lab/agents-need-an-ending-white-paper.pdf", "Agents Need an Ending. White paper, 18 pages", "doc"],
          ["/assets/ai-governance-lab-addendum.pdf", "AI governance addendum, rounds 5 to 13. 76 pages", "doc"],
          ["/assets/humangate-mcp-lab-final-report.pdf", "HumanGate MCP lab final report. 122 pages", "doc"],
          ["/secure-india-exams/", "Securing India's national exams. 30 pages", "india"]] },
        { title: "Read it on the web", k: "plat", em: "start", items: [
          ["/agent-token-lab/", "Agent token lab, 16 cases in 3D", "flask"],
          ["/mcp-lab/portal/", "MCP lab portal, 161 case cards", "flask"],
          ["/ai-governance-lab/", "AI governance lab", "shield"],
          ["/nhi-lab/", "Non-human identity lab", "shield"],
          ["/ca-mfa-lab/", "Conditional access, MFA and AI agent lab", "shield"],
          ["/pam-lab/", "Privileged access lab", "shield"]] }
      ],
      all: ["/book/", "All books, with checksums"]
    },
    "/writing/": {
      id: "writing", title: "Writing",
      feature: { kicker: "Series", em: "writing", title: "The PAM series", text: "Three connected articles on privileged access, from the framework to the project plan.", href: "/writing/pam-series/", cta: "About the series", icons: ["vault", "list", "people"] },
      groups: [
        { title: "The PAM series", k: "pam", logo: "pam", em: "writing", items: [
          ["/writing/pam-framework-and-design/", "Part 1: Framework and design", "layers"],
          ["/writing/pam-project-plan-by-organization-tier/", "Part 2: Project plan by tier", "calendar"],
          ["/writing/pam-as-an-identity/", "Part 3: PAM as an identity", "idcard"]] },
        { title: "Newest", k: "ai", em: "paper", items: [
          ["/writing/access-you-can-take-back/", "AI agents: guardrails and a roadmap", "layers"],
          ["/writing/who-holds-the-stop-button/", "Who holds the stop button?", "shield"],
          ["/writing/the-agent-that-kept-working/", "The agent that kept working", "clock"],
          ["/writing/use-ai-dont-hand-it-the-keys/", "Use AI. Don't hand it the keys", "locks"]] },
        { title: "Analysis", k: "gov", em: "paper", items: [
          ["/writing/openai-huggingface-breach-cybersecurity-analysis/", "The Hugging Face intrusion, as an identity incident", "warn"],
          ["/feed.xml", "Subscribe by RSS", "arrow"]] }
      ],
      all: ["/writing/", "All writing"]
    },
    "/about/": {
      id: "about", title: "About",
      feature: { kicker: "Hello", title: "Fourteen years in identity and security", text: "Privileged access, credentials, and now a person in the loop when an AI agent acts.", href: "/about/", cta: "Read my story", portrait: true },
      groups: [
        { title: "Know more", k: "plat", em: "about", items: [
          ["/about/", "About me", "user"],
          ["/now/", "What I am doing now", "clock"],
          ["/method/", "How I test: the method behind every lab", "check"],
          ["/ai/", "How I use AI, and where I stop", "spark"],
          ["/background/", "Background", "doc"]] },
        { title: "Get in touch", k: "gov", em: "chat", items: [
          ["/contact/", "Contact card, LinkedIn and email", "mail"],
          ["/speaking/", "Talks and workshops", "people"]] }
      ],
      all: ["/contact/", "Say hello"]
    }
  };

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function icon(name, cls) {
    var s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
    if (cls) s.setAttribute("class", cls);
    var u = document.createElementNS(NS, "use"); u.setAttribute("href", "/assets/icons.svg#i-" + name); s.appendChild(u); return s;
  }
  // 3D emblems, drawn by scripts/build-emblems.py
  // The menus are closed on arrival, so their pictures wait (data-src) until the reader reaches for the bar: see fill().
  function emblem(name, size, cls) { var i = new Image(); i.setAttribute("data-src", "/assets/emblems/" + (size > 72 ? "" : "s/") + name + ".webp"); i.alt = ""; i.width = size; i.height = size; i.className = cls || "nv-em"; i.decoding = "async"; return i; }
  function logoChip(name) { var i = el("i", "nv-logo"); i.style.setProperty("--logo", "url(/assets/logos/" + name + ".svg)"); i.setAttribute("aria-hidden", "true"); return i; }

  /* A small line-drawn mark in front of each page's first label (the "eyebrow" above a title). Decorative, so hidden from screen readers. */
  (function marks() {
    var bg = document.documentElement.getAttribute("data-bg") || "", name = null;
    var by = { about: "rt", now: "rt", ai: "ailab", resume: "rt", labs: "ailab", book: "book", writing: "writing", series: "pam", designsys: "rt", tiercheck: "pam", exams: "exams", work: "rt", notfound: "rt",
      "post-breach": "writing", "post-framework": "pam", "post-plan": "pam", "post-identity": "pam" };
    if (by[bg]) name = by[bg];
    else if (/^mcp/.test(bg)) name = "humangate";
    else if (/^cs-/.test(bg)) name = /(ai-|agentic|shadow|non-human)/.test(bg) ? "ailab" : /(pam|credential|privileged|break-glass|jit|secrets|vendor|passwordless)/.test(bg) ? "pam" : "rt";
    function put(target, n) { if (!target || target.querySelector(".lg")) return; var i = document.createElement("i"); i.className = "lg lg-" + n; i.setAttribute("aria-hidden", "true"); target.insertBefore(i, target.firstChild); target.classList.add("has-lg"); }
    if (name) put(document.querySelector("main .eyebrow, main .ey, .eyebrow"), name);
    if (bg === "home") {
      var home = { "work-title": "rt", "feat-title": "humangate", "cs-title": "pam", "wr-title": "writing", "contact-title": "rt" };
      Object.keys(home).forEach(function (id) { var h = document.getElementById(id); if (h && h.parentNode) put(h.parentNode.querySelector(".ey"), home[id]); });
    }
  })();

  var root = document.querySelector(".hg-sitenav") || document.querySelector("header.top");
  if (!root) return;
  var isHome = root.matches("header.top");
  var links = isHome ? root.querySelectorAll("nav.nav > a") : root.querySelectorAll("ul > li > a");
  var panels = [], items = [], current = null, closeTimer = null, openTimer = null;

  function build(menu) {
    var p = el("div", "nv-panel"); p.id = "nvp-" + menu.id; p.hidden = true; p.setAttribute("role", "region"); p.setAttribute("aria-label", menu.title + " menu");
    var inner = el("div", "nv-inner");
    // feature card on the left
    var f = menu.feature, card = el("a", "nv-feature"); card.href = f.href;
    var art = el("div", "nv-art"); art.setAttribute("aria-hidden", "true");
    if (f.portrait) { var img = new Image(); img.setAttribute("data-src", "/assets/roshan-trivedi-272.webp"); img.alt = ""; img.width = 64; img.height = 64; img.className = "nv-portrait"; art.appendChild(img); }
    else if (f.em) { art.classList.add("nv-art-em"); art.appendChild(emblem(f.em, 132, "nv-em-big")); }
    else {
      (f.icons || []).forEach(function (n, i) { art.appendChild(icon(n, "nv-art-i")); if (i < 2) art.appendChild(el("span", "nv-art-line")); });
      art.appendChild(el("span", "nv-art-dot"));
    }
    card.appendChild(art); card.appendChild(el("span", "nv-kicker", f.kicker)); card.appendChild(el("strong", "nv-ftitle", f.title));
    card.appendChild(el("span", "nv-ftext", f.text));
    var cta = el("span", "nv-cta", f.cta + " "); cta.appendChild(icon("arrow", "nv-cta-i")); card.appendChild(cta);
    var left = el("div", "nv-left"); left.appendChild(card); inner.appendChild(left);
    // groups
    var cols = el("div", "nv-cols"); var n = 0;
    // governance + platform share a column on the Work menu so the columns stay even
    var groups = menu.groups, merged = [];
    if (menu.id === "work") merged = [[groups[0]], [groups[1]], [groups[2], groups[3]]]; else if (menu.id === "labs") merged = [[groups[0], groups[1]], [groups[2], groups[3]], [groups[4], groups[5]]]; else groups.forEach(function (g) { merged.push([g]); });
    merged.forEach(function (stack) {
      var col = el("div", "nv-col");
      stack.forEach(function (g) {
        var sec = el("section", "nv-group k-" + g.k); var hid = "nvh-" + menu.id + "-" + (n++);
        var h = el("p", "nv-gtitle"); /* a label, not a page heading: keeps each page's outline starting at its own h1 */ h.id = hid; if (g.em) h.appendChild(emblem(g.em, 34)); else if (g.logo) h.appendChild(logoChip(g.logo)); h.appendChild(document.createTextNode(g.title)); sec.appendChild(h);
        sec.setAttribute("aria-labelledby", hid);
        var ul = el("ul", "nv-list");
        g.items.forEach(function (it) {
          var li = el("li"); var a = el("a", "nv-tile"); a.href = it[0]; a.style.setProperty("--i", String(n++));
          var chip = el("span", "nv-ic"); chip.appendChild(icon(it[2])); a.appendChild(chip);
          a.appendChild(el("span", "nv-label", it[1])); a.appendChild(icon("arrow", "nv-go"));
          if (location.pathname === it[0]) a.setAttribute("aria-current", "page");
          li.appendChild(a); ul.appendChild(li);
        });
        sec.appendChild(ul); col.appendChild(sec);
      });
      cols.appendChild(col);
    });
    inner.appendChild(cols);
    var foot = el("div", "nv-foot"); var all = el("a", "nv-all", menu.all[1] + " "); all.href = menu.all[0]; all.appendChild(icon("arrow", "nv-cta-i")); foot.appendChild(all);
    left.appendChild(foot); p.appendChild(inner);
    return p;
  }

  Array.prototype.forEach.call(links, function (a) {
    var key = a.getAttribute("href"); var menu = MENUS[key]; if (!menu) return;
    var host = isHome ? null : a.parentNode;
    var wrap;
    if (isHome) { wrap = el("span", "nv-has"); a.parentNode.insertBefore(wrap, a); wrap.appendChild(a); }
    else { wrap = host; wrap.classList.add("nv-has"); }
    var btn = el("button", "nv-toggle"); btn.type = "button"; btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "nvp-" + menu.id); btn.setAttribute("aria-label", menu.title + " menu");
    btn.appendChild(el("span", "nv-chev")); wrap.appendChild(btn);
    var panel = build(menu); root.appendChild(panel);
    var item = { wrap: wrap, btn: btn, panel: panel, menu: menu };
    items.push(item); panels.push(panel);

    btn.addEventListener("click", function (e) {
      if (current === item) { close(true); } else { open(item); if (e.detail === 0) { var f = panel.querySelector("a.nv-tile"); if (f) f.focus(); } }
    });
    btn.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); open(item); var f = panel.querySelector("a.nv-tile"); if (f) f.focus(); }
    });
    panel.addEventListener("keydown", function (e) {
      var f = Array.prototype.slice.call(panel.querySelectorAll("a[href]"));
      var i = f.indexOf(document.activeElement); if (i < 0) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); var n = f[Math.max(0, Math.min(f.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))]; if (n) n.focus(); }
      else if (e.key === "Tab" && e.shiftKey && i === 0) { e.preventDefault(); btn.focus(); }
      else if (e.key === "Tab" && !e.shiftKey && i === f.length - 1) {
        // leave the panel for the next link in the bar, the way a reader expects
        var bar = Array.prototype.slice.call(root.querySelectorAll("a[href], button")).filter(function (n) { return !panel.contains(n) && !n.closest(".nv-panel"); });
        var at = bar.indexOf(btn); close(false); if (bar[at + 1]) { e.preventDefault(); bar[at + 1].focus(); }
      }
    });
    if (hover.matches) {
      wrap.addEventListener("pointerenter", function (e) { if (e.pointerType !== "mouse") return; clearTimeout(closeTimer); clearTimeout(openTimer); openTimer = setTimeout(function () { open(item); }, current ? 40 : 110); });
      wrap.addEventListener("pointerleave", function (e) { if (e.pointerType !== "mouse") return; clearTimeout(openTimer); closeTimer = setTimeout(function () { close(false); }, 260); });
      panel.addEventListener("pointerenter", function () { clearTimeout(closeTimer); });
      panel.addEventListener("pointerleave", function (e) { if (e.pointerType !== "mouse") return; closeTimer = setTimeout(function () { close(false); }, 260); });
    }
    // other links in the bar close an open menu when hovered, so two never overlap
    panel.addEventListener("pointermove", function (e) {
      var t = e.target.closest && e.target.closest(".nv-tile, .nv-feature"); if (!t) return;
      var r = t.getBoundingClientRect(); t.style.setProperty("--mx", (e.clientX - r.left) + "px"); t.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });
  if (!items.length) return;
  root.classList.add("nv-ready");
  function fill() { Array.prototype.forEach.call(root.querySelectorAll(".nv-panel img[data-src]"), function (i) { i.src = i.getAttribute("data-src"); i.removeAttribute("data-src"); }); }
  ["pointerenter", "focusin", "touchstart"].forEach(function (t) { root.addEventListener(t, function () { if (wide.matches) fill(); }, { once: true, passive: true }); });

  var scrim = el("div", "nv-scrim"); scrim.setAttribute("aria-hidden", "true"); document.body.appendChild(scrim);
  function place(item) {
    var b = item.btn.getBoundingClientRect(), r = root.getBoundingClientRect();
    var card = Math.min(1080, r.width - 32), left = r.left + (r.width - card) / 2;
    var x = Math.max(34, Math.min(card - 34, b.left + b.width / 2 - left));
    item.panel.style.setProperty("--nv-x", Math.round(x) + "px");
  }
  function open(item) {
    if (!wide.matches) return;
    if (current && current !== item) { hide(current); }
    clearTimeout(closeTimer);
    fill(); place(item);
    item.panel.hidden = false;
    item.btn.setAttribute("aria-expanded", "true");
    item.wrap.classList.add("is-open");
    root.classList.add("nv-open"); scrim.classList.add("is-on");
    requestAnimationFrame(function () { requestAnimationFrame(function () { item.panel.classList.add("is-open"); }); });
    current = item;
  }
  function hide(item) {
    item.panel.classList.remove("is-open"); item.btn.setAttribute("aria-expanded", "false"); item.wrap.classList.remove("is-open");
    var p = item.panel; var done = function () { if (!p.classList.contains("is-open")) p.hidden = true; };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) done(); else setTimeout(done, 260);
  }
  function close(refocus) {
    if (!current) return;
    var it = current; current = null; hide(it); root.classList.remove("nv-open"); scrim.classList.remove("is-on");
    if (refocus) it.btn.focus();
  }

  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && current) { var inside = root.contains(document.activeElement); close(inside); } });
  document.addEventListener("click", function (e) { if (current && !root.contains(e.target)) close(false); });
  root.addEventListener("focusout", function (e) {
    if (!current) return; var n = e.relatedTarget; if (n && root.contains(n)) { if (!(current.panel.contains(n) || current.wrap.contains(n))) close(false); return; }
    if (n) close(false);
  });
  window.addEventListener("resize", function () { if (current) { if (!wide.matches) close(false); else place(current); } });
  window.addEventListener("pagehide", function () { close(false); });

  /* A soft pill follows the pointer or keyboard focus along the bar (not on the home page's own header) */
  if (!isHome) {
    var ul = root.querySelector("ul"); if (ul) {
      var pill = el("span", "nv-pill"); pill.setAttribute("aria-hidden", "true"); ul.insertBefore(pill, ul.firstChild);
      var cur = ul.querySelector('a[aria-current="page"]');
      function to(li) {
        if (!li) { pill.style.opacity = "0"; return; }
        var a = li.querySelector("a"), r = a.getBoundingClientRect(), u = ul.getBoundingClientRect();
        var w = li.classList.contains("nv-has") ? li.getBoundingClientRect().width : r.width;
        pill.style.width = w + "px"; pill.style.transform = "translate3d(" + (li.getBoundingClientRect().left - u.left + ul.scrollLeft) + "px,0,0)"; pill.style.opacity = "1";
      }
      Array.prototype.forEach.call(ul.children, function (li) {
        if (li === pill || li.classList.contains("res")) return;
        li.addEventListener("pointerenter", function () { to(li); });
        li.addEventListener("focusin", function () { to(li); });
      });
      ul.addEventListener("pointerleave", function () { pill.style.opacity = "0"; });
      ul.addEventListener("focusout", function () { pill.style.opacity = "0"; });
    }
  }
  // The 3D city (world.js). Skipped on e-ink, when the visitor asks to save data, and without WebGL 2:
  // those pages keep the still picture.
  (function () {
    var r = document.documentElement, c = navigator.connection || {};
    if (!r.hasAttribute("data-w") || r.classList.contains("eink") || c.saveData || !window.WebGL2RenderingContext || !(window.CSS && CSS.supports && CSS.supports("color", "color-mix(in srgb, red, blue)"))) { r.classList.remove("w3-fly", "w3-maybe"); return; }
    function go() { var s = document.createElement("script"); s.src = "/assets/world.js?v=20261223c"; s.onerror = function () { r.classList.remove("w3-fly"); }; document.head.appendChild(s); }
    if (r.classList.contains("w3-fly")) go(); else if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 900 }); else setTimeout(go, 200);
  })();
  // The pause button, and the visitor's saved choice, work on every page.
  if (!document.querySelector('script[src*="motion-toggle.js"]')) {
    var mt = document.createElement("script"); mt.src = "/assets/motion-toggle.js?v=20261223c"; document.head.appendChild(mt);
  }
  // Pause animations that are off screen (see motion-gate.js).
  if (!document.querySelector('script[src*="motion-gate.js"]')) {
    var mg = document.createElement("script"); mg.src = "/assets/motion-gate.js?v=20261115m"; mg.defer = true; document.head.appendChild(mg);
  }
})();

/* Phones and small tablets (up to 960 px, where the home page also switches): one row with the name,
   search, the theme switch and a menu button. The links move into a panel the button opens.
   Without this script the links stay in the bar as a row, so nothing is lost. */
(function () {
  "use strict";
  function withEmblem(a) {
    var em = { "/case-studies/": "work", "/labs/": "machine", "/book/": "book", "/writing/": "writing", "/about/": "about", "/background/": "paper" }[a.getAttribute("href")] || "chat";
    var im = new Image(); im.src = "/assets/emblems/s/" + em + ".webp"; im.alt = ""; im.width = im.height = 36; im.loading = "lazy"; a.insertBefore(im, a.firstChild);
  }
  var home = document.querySelector("header.top details.menu > nav");   // the home page has its own phone menu
  if (home) { home.classList.add("nv-mpanel"); Array.prototype.forEach.call(home.querySelectorAll("a"), withEmblem); }
  var bar = document.querySelector("nav.hg-sitenav"); if (!bar || bar.querySelector(".nv-burger")) return;
  var ul = bar.querySelector("ul"); if (!ul) return;
  var links = Array.prototype.filter.call(ul.querySelectorAll(":scope > li > a[href]"), function (a) { return !a.closest(".srch,.th"); });
  if (!links.length) return;
  var panel = document.createElement("div"); panel.className = "nv-mpanel"; panel.id = "nv-mpanel"; panel.hidden = true;
  links.forEach(function (a) {
    var c = a.cloneNode(true); c.removeAttribute("class");
    if (a.parentNode.classList.contains("res")) c.className = "nv-mres";
    withEmblem(c);
    panel.appendChild(c);
  });
  var btn = document.createElement("button"); btn.type = "button"; btn.className = "nv-burger";
  btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "nv-mpanel"); btn.setAttribute("aria-label", "Menu");
  btn.innerHTML = '<span aria-hidden="true"></span>';
  bar.appendChild(btn); bar.appendChild(panel); bar.classList.add("nv-m");
  function set(open, refocus) {
    panel.hidden = !open; btn.setAttribute("aria-expanded", open ? "true" : "false"); bar.classList.toggle("nv-mopen", open);
    if (!open && refocus) btn.focus();
  }
  btn.addEventListener("click", function (e) {
    var open = panel.hidden; set(open);
    if (open && e.detail === 0) { var f = panel.querySelector("a"); if (f) f.focus(); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) set(false, bar.contains(document.activeElement)); });
  document.addEventListener("click", function (e) { if (!panel.hidden && !bar.contains(e.target)) set(false); });
  panel.addEventListener("focusout", function (e) { var n = e.relatedTarget; if (n && !bar.contains(n)) set(false); });
  window.matchMedia("(min-width: 961px)").addEventListener("change", function (m) { if (m.matches) set(false); });
})();

/* Lab sub-menus scroll sideways on small screens: bring the current page into view. */
(function () {
  "use strict";
  Array.prototype.forEach.call(document.querySelectorAll(".lab-nav ul"), function (u) {
    var a = u.querySelector('[aria-current="page"]');
    if (a && u.scrollWidth > u.clientWidth + 1) u.scrollLeft = Math.max(0, a.parentNode.offsetLeft - u.offsetLeft - 16);
  });
})();

/* Reading progress: a thin bar along the top of long pages (case studies, articles, books, lab
   write-ups), so a reader can see how far through they are. Decorative, so screen readers skip it;
   the on-page contents list already gives the same information in words. Not on the home page. */
(function () {
  "use strict";
  if (location.pathname === "/" || !document.body) return;
  var bar = document.createElement("div");
  bar.className = "read-progress";
  bar.setAttribute("aria-hidden", "true");
  bar.style.cssText = "position:fixed;top:0;left:0;right:0;height:3px;z-index:60;pointer-events:none;" +
    "transform-origin:0 50%;transform:scaleX(0);background:var(--grad,linear-gradient(90deg,var(--pal-aqua,currentColor),var(--pal-violet,currentColor) 70%));display:none";
  document.body.appendChild(bar);
  var queued = false;
  function draw() {
    queued = false;
    var d = document.documentElement, max = d.scrollHeight - window.innerHeight;
    // Only on pages several screens long; a short page does not need it.
    if (max < window.innerHeight * 3) { bar.style.display = "none"; return; }
    bar.style.display = "block";
    bar.style.transform = "scaleX(" + Math.min(1, Math.max(0, window.scrollY / max)).toFixed(4) + ")";
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(draw); } }
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  window.addEventListener("load", queue);
  queue();
})();
