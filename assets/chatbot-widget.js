/*
 * Site chatbot for roshantrivedi.co.in
 * Answers visitor questions from the site's own content, entirely in the browser:
 *  1. hand-written answers in chatbot-data.js (used first when a keyword matches), then
 *  2. the glossary page, for "what is X" and "difference between X and Y", then
 *  3. passage search over chatbot-index.json, built from every page by scripts/build-chat-index.py.
 *     A search match is offered as links, never quoted as if it were the answer.
 * No server, no API key and no cost.
 *
 * If AI_ENDPOINT below is set to a deployed Cloudflare Worker URL (see
 * worker/README.md), the bot calls it for natural, conversational Claude
 * answers grounded in the site content. If AI_ENDPOINT is empty, or the
 * Worker is ever unreachable, it automatically falls back to the built-in
 * free keyword-search engine — so the chatbot never breaks either way.
 */
(function () {
  "use strict";

  // Set this to your deployed Worker URL to enable AI-powered answers, e.g.
  // "https://roshantrivedi-chatbot.yoursubdomain.workers.dev". Leave "" to
  // use only the free local keyword-search bot.
  // If you set it, also add that exact host to connect-src (scripts/set-security-meta.py, _headers and the Cloudflare header rule).
  var AI_ENDPOINT = "";
  var AI_TIMEOUT_MS = 12000;

  // Inline SVG avatar — a shield + key motif matching the site's identity/security
  // theme, so the bot has a face without depending on an external image file.
  var AVATAR_SVG =
    '<svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">' +
    '<circle cx="20" cy="20" r="20" fill="#0f1e2e"></circle>' +
    '<path d="M20 8 L30 12 V19 C30 26 26 30.5 20 33 C14 30.5 10 26 10 19 V12 Z" fill="none" stroke="#4de2ff" stroke-width="2" stroke-linejoin="round"></path>' +
    '<circle cx="20" cy="18.5" r="3.4" fill="none" stroke="#4de2ff" stroke-width="2"></circle>' +
    '<path d="M20 21.8 V26.5 M20 24 H23" fill="none" stroke="#4de2ff" stroke-width="2" stroke-linecap="round"></path>' +
    "</svg>";

  var STOPWORDS = new Set([
    "the","a","an","is","are","was","were","be","been","being","to","of","in","on","for",
    "and","or","with","this","that","it","its","what","who","how","do","does","did","can",
    "you","your","i","about","tell","me","please","there","here","site","website","page",
    "at","as","by","from","into","not","no","yes","my","his","he","him","she","her"
  ]);

  function tokenize(str) {
    return (str.toLowerCase().match(/[a-z0-9']+/g) || []).filter(function (w) {
      return w.length > 1 && !STOPWORDS.has(w);
    });
  }

  // Visitors may type British spellings; the site uses US ones.
  function usSpelling(t) {
    return t.replace(/(organ|author|minim|standard|recogn|summar|central|categor|anonym|priorit|normal|modern|synchron)is/g, "$1iz")
      .replace(/behaviour/g, "behavior").replace(/colour/g, "color").replace(/centre/g, "center")
      .replace(/licence/g, "license").replace(/programme/g, "program").replace(/enrol(?!l)/g, "enroll")
      .replace(/analys(e|ed|ing)\b/g, "analyz$1").replace(/catalogue/g, "catalog").replace(/judgement/g, "judgment");
  }

  function hasPhrase(text, phrase) {
    var p = phrase.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp("(^|[^a-z0-9])" + p + "([^a-z0-9]|$)").test(text);
  }

  function scoreEntry(entry, queryTokens, rawQuery) {
    var score = 0;
    var haystack = (entry.title + " " + entry.keywords.join(" ") + " " + entry.answer).toLowerCase();
    haystack = usSpelling(haystack); // the answers are in British spelling; a question may not be

    // phrase / keyword substring matches (strong signal)
    // A longer phrase says more about the question, so "pam book" beats "book".
    entry.keywords.concat(entry.title).forEach(function (kw) {
      if (hasPhrase(rawQuery, kw)) score = Math.max(score, 6 + 3 * (kw.trim().split(/\s+/).length - 1));
    });

    // Shared words only break ties. On their own they never make an answer strong (see answerLocally).
    var shared = 0;
    queryTokens.forEach(function (t) {
      if (hasPhrase(haystack, t)) shared += 1;
    });
    return score + (score ? Math.min(shared, 5) * 0.5 : Math.min(shared, 5));
  }

  function search(query) {
    var qTokens = tokenize(usSpelling(query.toLowerCase()));
    var rawQuery = usSpelling(query.toLowerCase());
    if (qTokens.length === 0) return [];

    var scored = (window.SITE_QA || []).map(function (entry) {
      var s = scoreEntry(entry, qTokens, rawQuery), at = (entry.url || "/").split("#")[0];
      // On a lab or project page, "how much would this cost?" means that page.
      if (s >= 6 && at !== "/" && (window.location.pathname || "/").indexOf(at) === 0) s += 4;
      return { entry: entry, score: s };
    });

    scored.sort(function (a, b) { return b.score - a.score; });
    return scored.filter(function (s) { return s.score > 0; }).slice(0, 2);
  }


  // ---------- greetings and thanks ----------
  var SMALLTALK = [
    [/^(hi|hii+|hello|hey|hey there|hi there|hello there|namaste|good (morning|afternoon|evening))$/,
      "Hello! Ask me about privileged access, machine identities, sign-in and MFA, or AI agents. I can also point you to the labs, the six free books, or a way to reach Roshan."],
    [/^(thanks|thank you|thanks a lot|thank you so much|thx|ok|okay|ok thanks|cool|great|nice)$/,
      "You're welcome. Ask me anything else, or pick a place to begin on the Start here page.", "/start/"],
    [/^(bye|goodbye|see you)$/, "Bye, and thanks for visiting."],
    [/^(who|what) are you$|^are you (a |an )?(bot|ai|human|real)( person)?$/,
      "I'm the search helper for this site. I find answers in what Roshan has published and link to the page. I'm not an AI model, and nothing you type leaves your browser."]
  ];
  function smallTalk(query) {
    var q = query.toLowerCase().replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim();
    // "what is this page about": the page's own summary
    if (/^(what is|what s|whats|explain|summari[sz]e|tell me about) this page( about)?$|^where am i$/.test(q)) {
      var d = document.querySelector('meta[name="description"]');
      if (d) return [null, d.getAttribute("content")];
    }
    for (var i = 0; i < SMALLTALK.length; i++) if (SMALLTALK[i][0].test(q)) return SMALLTALK[i];
    return null;
  }

  // ---------- "what is X": answered from the site's own glossary page, read once when first needed ----------
  var TERMS = null;
  function termKey(s) {
    return s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(" ").map(function (w) {
      return w.length > 3 ? w.replace(/ies$/, "y").replace(/([^s])s$/, "$1") : w;
    }).join(" ");
  }
  function askedTerm(query) {
    var m = query.trim().replace(/[?.!\s]+$/, "").match(/^(?:can you |could you |please )*(?:what(?:'s|\u2019s| is| are| does)|whats|define|explain|meaning of|definition of)\s+(?:an? |the )?(.+)$/i);
    if (!m) return "";
    return termKey(m[1].replace(/\s+(in (simple|plain|easy) (words|terms|english|language)|simply|mean|to me)$/i, ""));
  }
  function askedPair(query) {
    var q = query.trim().replace(/[?.!\s]+$/, "");
    var m = q.match(/^(?:what(?:'s|\u2019s| is) the |explain the )?differences? between (.+?) and (.+)$/i) || q.match(/^(.+?) (?:vs\.?|versus) (.+)$/i);
    return m ? [termKey(m[1].replace(/^(an?|the) /i, "")), termKey(m[2].replace(/^(an?|the) /i, ""))] : null;
  }
  function loadTerms(cb) {
    if (TERMS) { cb(); return; }
    fetch("/glossary/").then(function (r) { if (!r.ok) throw new Error("status " + r.status); return r.text(); }).then(function (h) {
      TERMS = {};
      new DOMParser().parseFromString(h, "text/html").querySelectorAll("dt[id]").forEach(function (dt) {
        var dd = dt.nextElementSibling, name = dt.textContent.trim();
        if (!dd) return;
        var a = dd.querySelector("a[href^='/']"), link = a ? a.getAttribute("href") : "/glossary/#" + dt.id;
        if (a) a.remove();
        var text = dd.textContent.trim(), entry = { name: name, text: text, link: link };
        var names = [name, name.replace(/\s*\([^)]*\)/, "")], inside = name.match(/\(([^)]*)\)/);
        if (inside) names.push(inside[1]);
        // Short forms are written out in the first sentence: "PAM: Privileged access management. ..."
        if (/^[A-Z]{2,6}$/.test(name)) names.push(text.split(".")[0]);
        if (/ account$/i.test(name)) names.push(name.replace(/ account$/i, ""), name.replace(/ account$/i, " access"));
        if (/ access \(/i.test(name)) names.push(name.replace(/ access \(.*$/i, ""));
        names.forEach(function (n) { var k = termKey(n); if (k && !TERMS[k]) TERMS[k] = entry; });
      });
    }).catch(function () { TERMS = {}; }).then(cb);
  }

  // ---------- passage search over the whole site (loaded on first use) ----------
  var INDEX = null, INDEX_STATE = "idle", INDEX_WAITERS = [];
  var SYN = {
    pam: ["privileged", "access", "management"], nhi: ["non-human", "identity"], nhis: ["non-human", "identity"],
    mcp: ["model", "context", "protocol"], jit: ["just-in-time"], jea: ["just-enough-access"], zsp: ["zero", "standing", "privilege"],
    ciem: ["cloud", "entitlement"], iga: ["governance", "administration"], mfa: ["multi-factor", "authentication"],
    sso: ["single", "sign-on"], ai: ["artificial", "intelligence"], agent: ["agents", "agentic"], agents: ["agent", "agentic"],
    vault: ["vaulting", "secrets"], secret: ["secrets", "credential"], password: ["credential", "passwordless"],
    breakglass: ["break-glass", "emergency"], "break-glass": ["emergency"], audit: ["auditor", "evidence"],
    hire: ["role", "leadership"], experience: ["years", "career"], exams: ["exam", "nta"], nta: ["exam", "national"],
    privileged: ["pam"], "non-human": ["nhi"], machine: ["nhi", "non-human"], standing: ["zsp"], "just-in-time": ["jit"],
    secrets: ["vault", "credential"], certification: ["certified", "cyberark", "sailpoint"], certifications: ["certified", "cyberark", "sailpoint"],
    roles: ["experience", "career"], years: ["experience", "career"]
  };
  function stem(w) {
    w = w.replace(/'s$/, "");
    return w.length > 4 ? w.replace(/(ing|ed|es|s)$/, "") : w;
  }
  function terms(str) {
    return (usSpelling(str.toLowerCase()).match(/[a-z0-9][a-z0-9-]*/g) || []).filter(function (w) {
      return w.length > 1 && !STOPWORDS.has(w);
    });
  }
  function buildIndex(raw) {
    var df = {}, total = 0;
    INDEX = raw.map(function (r) {
      var toks = terms(r.x).map(stem);
      var head = terms(r.h + " " + r.t).map(stem);
      var tf = {};
      toks.forEach(function (t) { tf[t] = (tf[t] || 0) + 1; });
      head.forEach(function (t) { tf[t] = (tf[t] || 0) + 2; });
      Object.keys(tf).forEach(function (t) { df[t] = (df[t] || 0) + 1; });
      var len = toks.length + head.length;
      total += len;
      return { r: r, tf: tf, len: len, head: head };
    });
    INDEX.df = df;
    INDEX.avg = total / Math.max(1, INDEX.length);
  }
  function loadIndex(cb) {
    if (INDEX_STATE === "ready" || INDEX_STATE === "failed") { cb(); return; }
    INDEX_WAITERS.push(cb);
    if (INDEX_STATE === "loading") return;
    INDEX_STATE = "loading";
    fetch("/assets/chatbot-index.json?v=20261231a")
      .then(function (res) { if (!res.ok) throw new Error("status " + res.status); return res.json(); })
      .then(function (raw) { buildIndex(raw); INDEX_STATE = "ready"; })
      .catch(function () { INDEX_STATE = "failed"; })
      .then(function () { var w = INDEX_WAITERS; INDEX_WAITERS = []; w.forEach(function (f) { f(); }); });
  }
  function retrieve(query) {
    if (!INDEX || !INDEX.length) return [];
    var base = terms(query), q = {};
    base.forEach(function (t) {
      var st = stem(t);
      q[st] = Math.max(q[st] || 0, 1);
      (SYN[t] || []).forEach(function (x) { var sx = stem(x); q[sx] = Math.max(q[sx] || 0, 0.5); });
    });
    var qs = Object.keys(q);
    if (!qs.length) return [];
    var N = INDEX.length, k1 = 1.4, b = 0.75, hits = [];
    INDEX.forEach(function (d) {
      var score = 0, matched = 0;
      qs.forEach(function (t) {
        var f = d.tf[t];
        if (!f) return;
        var n = INDEX.df[t] || 0;
        var idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
        score += q[t] * idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.len) / INDEX.avg)));
        if (q[t] === 1) matched++;
      });
      if (!score) return;
      var needed = Math.min(2, base.length);
      if (matched < needed) return;
      // A heading that uses the visitor's words is the best sign that the page is about the question.
      var inHead = base.filter(function (t) { return d.head.indexOf(stem(t)) > -1; }).length;
      hits.push({ d: d, score: score + matched * 0.6 + inHead * 1.5 });
    });
    hits.sort(function (a, b2) { return b2.score - a.score; });
    if (!hits.length || hits[0].score < 4.2) return [];
    var out = [hits[0]];
    for (var i = 1; i < hits.length && out.length < 3; i++) {
      var sameSpot = out.some(function (o) { return o.d.r.u === hits[i].d.r.u && o.d.r.h === hits[i].d.r.h; });
      if (!sameSpot && hits[i].score >= hits[0].score * 0.62) out.push(hits[i]);
    }
    return out;
  }
  function linkList(hits) {
    return "I don't have a ready answer for that. These parts of the site look closest:<br>" + hits.map(function (h) {
      var r = h.d.r;
      return '<a class="sc-link" href="' + r.u + (r.a ? "#" + r.a : "") + '">' +
        escapeHtml(r.h && r.h !== r.t ? r.t + " \u203a " + r.h : r.t) + " \u2192</a>";
    }).join("<br>");
  }
  var FALLBACK =
    "I couldn't find that on this site. Try a term such as PAM, break-glass or just-in-time access, ask what a lab found or which books are free, or write to Roshan at trivedi.roshan1@gmail.com.";

  var DEFAULT_SUGGESTIONS = [
    "What's new on the site?",
    "How do identity, privilege and governance fit together?",
    "What did the agent token lab find?",
    "Show me the poster",
    "Which free books are there?",
    "Who is Roshan?",
  ];

  // Page-aware suggestions: shown instead of the defaults when the visitor
  // opens the widget from a page this section matches (checked in order).
  var PAGE_SUGGESTIONS = [
    {
      test: /^\/agent-token-lab\/?/,
      suggestions: [
        "What did the agent token lab find?",
        "How do I stop an AI agent?",
        "What is Birth to end?",
        "Can I run the agent token lab?",
      ],
    },
    {
      test: /^\/pam-lab\/?/,
      suggestions: [
        "What did the privileged access lab find?",
        "Which AI models sat in the approver's seat?",
        "What is in the PAM book?",
        "What is standing privilege?",
      ],
    },
    {
      test: /^\/ca-mfa-lab\/?/,
      suggestions: [
        "What did the conditional access, MFA and AI agent lab find?",
        "What is the access chain?",
        "Which guesses were wrong?",
        "How do I run it myself?",
      ],
    },
    {
      test: /^\/book\/?/,
      suggestions: [
        "Which books are there?",
        "Which book should I read first?",
        "What is in the NHI book?",
        "Is there a printed edition?",
      ],
    },
    {
      test: /^\/background\/?$/,
      suggestions: [
        "Years and roles",
        "Certifications",
        "Where should I start?",
        "How do I contact him?",
      ],
    },
    {
      test: /^\/nhi-lab\/?/,
      suggestions: [
        "What did the NHI lab find?",
        "What is the NHI framework?",
        "Who bought whom in 2026?",
        "Where is the audit data?",
      ],
    },
    {
      test: /^\/ai-governance-lab\/?/,
      suggestions: [
        "What did the AI governance lab find?",
        "Why do you not trust the 100 percent?",
        "How do I run it myself?",
        "Which controls held up?",
      ],
    },
    {
      test: /^\/secure-india-exams\/?/,
      suggestions: [
        "What's the four-pillar architecture?",
        "How much would this cost?",
        "What happens if there's a breach?",
        "How is AI used and secured in this?",
      ],
    },
    {
      test: /^\/case-studies\/non-human-identity-at-scale\/?/,
      suggestions: [
        "How are non-human identities scored?",
        "What other case studies are here?",
        "Who is Roshan?",
      ],
    },
    {
      test: /^\/case-studies\//,
      suggestions: [
        "What case studies are here?",
        "Which free books are there?",
        "Who is Roshan?",
        "How do I contact him?",
      ],
    },
    {
      test: /^\/writing\//,
      suggestions: [
        "What is this blog post about?",
        "What has Roshan written?",
        "Who is Roshan?",
      ],
    },
  ];

  function getSuggestions() {
    var path = window.location.pathname || "/";
    for (var i = 0; i < PAGE_SUGGESTIONS.length; i++) {
      if (PAGE_SUGGESTIONS[i].test.test(path)) return PAGE_SUGGESTIONS[i].suggestions;
    }
    return DEFAULT_SUGGESTIONS;
  }

  // Entries where it's worth offering one-tap contact actions alongside the answer.
  var CONTACT_ENTRY_IDS = { contact: true, resume: true, "experience-roles": true, "start-here": true };

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function linkify(answer, url) {
    var safe = escapeHtml(answer);
    if (url && url !== "/") {
      safe += ' <a class="sc-link" href="' + url + '">Open this page →</a>';
    }
    return safe;
  }

  function contactActionsHtml() {
    return (
      '<div class="sc-actions">' +
      '<a class="sc-action" href="mailto:trivedi.roshan1@gmail.com">Email</a>' +
      '<a class="sc-action" href="https://www.linkedin.com/in/roshan-trivedi-ciam/" target="_blank" rel="noopener">LinkedIn</a>' +
      '<a class="sc-action" href="/background/">Background</a>' +
      "</div>"
    );
  }

  /* The hand-written answers (chatbot-data.js, about 47 KB) load the first time the panel opens,
     not on every page view. Pages no longer include that script tag. */
  var DATA_STATE = window.SITE_QA ? "ready" : "idle", DATA_WAITERS = [];
  function loadData(cb) {
    if (DATA_STATE === "ready") { cb(); return; }
    DATA_WAITERS.push(cb);
    if (DATA_STATE === "loading") return;
    DATA_STATE = "loading";
    var s = document.createElement("script");
    s.src = "/assets/chatbot-data.js?v=20261231a";
    s.onload = s.onerror = function () { DATA_STATE = "ready"; var w = DATA_WAITERS; DATA_WAITERS = []; w.forEach(function (f) { f(); }); };
    document.head.appendChild(s);
  }

  // "What's new" doodle next to the chat button. Change NOTICE for the next
  // piece of news; a new id shows it again to people who closed the old one.
  // It stops showing after `until`, and never on the pages it points to.
  var NOTICE = {
    id: "agent-lab-2026-12",
    until: "2027-01-31",
    // The home and lab pages have their own banner. Long reading pages (case studies, articles, books)
    // are skipped too: the card sits over the contents list and the diagrams there.
    skip: /^\/((agent-token-lab|ca-mfa-lab|pam-lab|labs|writing|case-studies|book|nhi-lab\/book|mcp-lab)\/.*|book|writing|case-studies)?$/,
    kicker: "New",
    text: "The admin window had closed. The agent was still admin 290 seconds later. 16 cases in 3D, and a free book.",
    href: "/agent-token-lab/",
    linkText: "Watch it",
    ask: "What did the agent token lab find?",
  };

  // The welcome poster (poster.js): a 3D card that opens once for each visitor. A new id shows a new
  // poster to everybody again. It opens on the main pages only, so nobody who came to read an article,
  // use a lab or write a message gets something in the way. Add ?poster to any address to see it again.
  var POSTER = {
    id: "agent-lab-2026-12",
    until: "2027-01-31",
    show: /^\/((about|ai|background|book|case-studies|labs|library|method|now|speaking|start|tools|topics|writing)\/?)?(index\.html)?$/,
    from: /\/agent-token-lab\//,
  };
  function posterSeen() { try { return window.localStorage.getItem("rt-poster") === POSTER.id; } catch (e) { return true; } }
  function posterWanted() {
    if (/[?&]poster\b/.test(window.location.search)) return true;
    if (new Date() > new Date(POSTER.until + "T23:59:59") || window.location.hash || posterSeen()) return false;
    return POSTER.show.test(window.location.pathname || "/") && !(document.referrer.indexOf(window.location.origin) === 0 && POSTER.from.test(document.referrer));
  }
  function openPoster() {
    function go() { if (!window.RTPoster) return; window.RTPoster.open(); try { window.localStorage.setItem("rt-poster", POSTER.id); } catch (e) {} }
    if (window.RTPoster) { go(); return; }
    var s = document.createElement("script");
    s.src = "/assets/poster.js?v=20261227b";
    s.onload = go;
    document.head.appendChild(s);
  }

  var DOODLE_BOX =
    '<svg class="sc-nd-box" viewBox="0 0 300 150" preserveAspectRatio="none" aria-hidden="true">' +
    '<path pathLength="1" d="M8 12 C70 4 200 9 291 7 C296 50 293 100 294 141 C200 146 90 143 9 145 C5 100 7 50 8 12 Z"></path></svg>';
  var DOODLE_ARROW =
    '<svg class="sc-nd-arrow" viewBox="0 0 60 60" aria-hidden="true">' +
    '<path pathLength="1" d="M6 4 C10 24 26 38 46 44"></path><path pathLength="1" d="M36 47 L47 44 L42 34"></path></svg>';
  var DOODLE_LINE =
    '<svg class="sc-nd-line" viewBox="0 0 120 10" preserveAspectRatio="none" aria-hidden="true">' +
    '<path pathLength="1" d="M2 6 C20 2 34 9 52 5 C70 1 86 9 118 4"></path></svg>';

  function noticeWanted() {
    if (!NOTICE || !NOTICE.id) return false;
    if (new Date() > new Date(NOTICE.until + "T23:59:59")) return false;
    if (posterWanted() || posterSeen()) return false; // the poster has the same news
    if (NOTICE.skip && NOTICE.skip.test(window.location.pathname || "/")) return false;
    try { if (window.localStorage.getItem("sc-notice-closed") === NOTICE.id) return false; } catch (e) {}
    return true;
  }

  function rememberNoticeClosed() {
    try { window.localStorage.setItem("sc-notice-closed", NOTICE.id); } catch (e) {}
  }

  function init() {
    if (document.getElementById("site-chatbot-root")) return;

    var root = el("div", "");
    root.id = "site-chatbot-root";

    var launcher = el(
      "button",
      "sc-launcher",
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>'
    );
    launcher.type = "button";
    launcher.setAttribute("aria-label", "Ask about this site");

    var panel = el("div", "sc-panel");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Site assistant");
    panel.style.display = "none";

    panel.innerHTML =
      '<div class="sc-header">' +
      '<div class="sc-avatar" aria-hidden="true">' + AVATAR_SVG + "</div>" +
      '<div class="sc-header-text"><strong>Ask about this site</strong><small>Answers pulled straight from this site’s content</small></div>' +
      '<button type="button" class="sc-close" aria-label="Close">&#215;</button>' +
      "</div>" +
      '<div class="sc-messages" id="sc-messages"></div>' +
      '<div class="sc-suggestions" id="sc-suggestions"></div>' +
      '<form class="sc-form" id="sc-form">' +
      '<input class="sc-input" id="sc-input" type="text" autocomplete="off" placeholder="e.g. What case studies are here?" aria-label="Ask a question" />' +
      '<button class="sc-send" type="submit" aria-label="Send">&#8594;</button>' +
      "</form>";

    root.appendChild(panel);
    root.appendChild(launcher);
    document.body.appendChild(root);

    // Some pages do not link the widget's stylesheet. Without it the button
    // sits at the end of the page, so load the styles here when they are missing.
    if (window.getComputedStyle(root).position !== "fixed") {
      var wcss = document.createElement("link");
      wcss.rel = "stylesheet";
      wcss.href = "/assets/chatbot-widget.css?v=20261116b";
      document.head.appendChild(wcss);
    }

    var messagesEl = panel.querySelector("#sc-messages");
    var suggestionsEl = panel.querySelector("#sc-suggestions");
    var formEl = panel.querySelector("#sc-form");
    var inputEl = panel.querySelector("#sc-input");
    var closeBtn = panel.querySelector(".sc-close");
    var greeted = false;

    var history = []; // {role: "user"|"assistant", content: string} — used for AI follow-ups

    function addMessage(text, who) {
      var row = el("div", "sc-row sc-row-" + who);
      if (who === "bot") {
        row.appendChild(el("div", "sc-avatar-sm", AVATAR_SVG));
      }
      var bubble = el("div", "sc-bubble sc-bubble-" + who, text);
      row.appendChild(bubble);
      messagesEl.appendChild(row);
      messagesEl.scrollTop = messagesEl.scrollHeight;
      return row;
    }

    function addTyping() {
      var row = el("div", "sc-row sc-row-bot");
      row.appendChild(el("div", "sc-avatar-sm", AVATAR_SVG));
      row.appendChild(
        el(
          "div",
          "sc-bubble sc-bubble-bot sc-typing",
          "<span></span><span></span><span></span>"
        )
      );
      messagesEl.appendChild(row);
      messagesEl.scrollTop = messagesEl.scrollHeight;
      return row;
    }

    function renderSuggestions() {
      suggestionsEl.innerHTML = "";
      getSuggestions().forEach(function (s) {
        var chip = el("button", "sc-chip", escapeHtml(s));
        chip.type = "button";
        chip.addEventListener("click", function () {
          handleQuery(s);
        });
        suggestionsEl.appendChild(chip);
      });
    }

    function greet() {
      if (greeted) return;
      greeted = true;
      addMessage(
        "Hi! Ask me about privileged access, machine identities, sign-in and MFA, or AI agents, or about the labs and free books. I answer from what is on this site and link to the page.",
        "bot"
      );
      renderSuggestions();
    }

    function answerLocally() {
      var lastUser = history.length ? history[history.length - 1].content : "";
      var chat = smallTalk(lastUser);
      if (chat) { addMessage(linkify(chat[1], chat[2]), "bot"); if (!chat[2]) renderSuggestions(); return; }
      var wanted = askedPair(lastUser) || (askedTerm(lastUser) ? [askedTerm(lastUser)] : []);
      if (!wanted.length) { answerFromSite(lastUser); return; }
      loadTerms(function () {
        var found = wanted.map(function (k) { return TERMS[k]; });
        if (!found.every(Boolean)) { answerFromSite(lastUser); return; }
        addMessage(found.map(function (f) {
          return "<strong>" + escapeHtml(f.name) + "</strong><br>" + linkify(f.text, f.link);
        }).join("<br><br>"), "bot");
      });
    }

    function answerFromSite(lastUser) {
      var results = search(lastUser);
      var strong = results.length && results[0].score >= 6;
      function showCurated() {
        results.filter(function (r, i) { return i === 0 || r.score >= results[0].score * 0.95; }).forEach(function (r) {
          var html = linkify(r.entry.answer, r.entry.url);
          if (CONTACT_ENTRY_IDS[r.entry.id]) html += contactActionsHtml();
          if (r.entry.id === "welcome-poster") html += '<div class="sc-actions"><button type="button" class="sc-action" style="border:0;cursor:pointer;font-family:inherit;min-height:32px" data-poster>Show the poster</button></div>';
          addMessage(html, "bot");
        });
      }
      if (strong) { showCurated(); return; }
      function viaIndex() {
        var hits = retrieve(lastUser);
        if (hits.length) { addMessage(linkList(hits), "bot"); return; }
        if (results.length && results[0].score >= 4) { showCurated(); return; }
        addMessage(FALLBACK, "bot");
      }
      if (INDEX_STATE === "ready" || INDEX_STATE === "failed") { viaIndex(); return; }
      var typingRow = addTyping();
      loadIndex(function () { typingRow.remove(); viaIndex(); });
    }

    function askAI(text) {
      var typingRow = addTyping();
      var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      var timer = setTimeout(function () {
        if (controller) controller.abort();
      }, AI_TIMEOUT_MS);

      fetch(AI_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller ? controller.signal : undefined,
        body: JSON.stringify({
          message: text,
          history: history.slice(0, -1), // everything before this turn
        }),
      })
        .then(function (res) {
          if (!res.ok) throw new Error("bad status " + res.status);
          return res.json();
        })
        .then(function (data) {
          clearTimeout(timer);
          typingRow.remove();
          if (!data || !data.reply) throw new Error("empty reply");
          addMessage(escapeHtml(data.reply), "bot");
          history.push({ role: "assistant", content: data.reply });
          if (/contact|email|linkedin|resume|reach|hire/i.test(text)) {
            addMessage(contactActionsHtml(), "bot");
          }
        })
        .catch(function () {
          clearTimeout(timer);
          typingRow.remove();
          // Silent fallback to the free local bot — visitor never sees an error.
          answerLocally();
        });
    }

    function handleQuery(text) {
      text = text.trim();
      if (!text) return;
      addMessage(escapeHtml(text), "user");
      suggestionsEl.innerHTML = "";
      history.push({ role: "user", content: text });

      loadData(function () {
        if (AI_ENDPOINT) {
          askAI(text);
        } else {
          answerLocally();
        }
      });
    }

    function openPanel() {
      loadData(function () {});
      loadIndex(function () {});
      hideNotice(false);
      panel.style.display = "flex";
      launcher.classList.add("sc-launcher-open");
      greet();
      setTimeout(function () { inputEl.focus(); }, 50);
    }

    function closePanel() {
      panel.style.display = "none";
      launcher.classList.remove("sc-launcher-open");
    }

    launcher.addEventListener("click", function () {
      if (panel.style.display === "none") openPanel();
      else closePanel();
    });
    closeBtn.addEventListener("click", closePanel);
    messagesEl.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("[data-poster]")) { closePanel(); openPoster(); }
    });

    formEl.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = inputEl.value;
      inputEl.value = "";
      handleQuery(v);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && panel.style.display !== "none") closePanel();
    });

    // The doodle notice: appears after a short pause, blinks gently, and is shown
    // once per visitor. Opening the chat also hides it for this visit.
    var notice = null;
    if (posterWanted()) {
      var showPoster = function () { setTimeout(function () { if (panel.style.display === "none" && !document.hidden) openPoster(); }, 900); };
      if (document.readyState === "complete") showPoster(); else window.addEventListener("load", showPoster);
    }
    function hideNotice(forever) {
      if (!notice) return;
      notice.classList.add("sc-nd-out");
      launcher.classList.remove("sc-launcher-news");
      var n = notice; notice = null;
      setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 300);
      if (forever) rememberNoticeClosed();
    }
    // Phones: tuck the chat button away while the reader scrolls down, bring it back on the way up or at the end.
    var narrow = window.matchMedia ? window.matchMedia("(max-width: 760px)") : null;
    if (narrow) {
      var lastY = window.scrollY;
      window.addEventListener("scroll", function () {
        var y = window.scrollY;
        if (!narrow.matches || panel.style.display !== "none" || document.activeElement === launcher) { launcher.classList.remove("sc-tucked"); lastY = y; return; }
        var atEnd = window.innerHeight + y >= document.documentElement.scrollHeight - 40;
        if (y > lastY + 12 && y > 240 && !atEnd) { launcher.classList.add("sc-tucked"); lastY = y; }
        else if (y < lastY - 12 || atEnd) { launcher.classList.remove("sc-tucked"); lastY = y; }
      }, { passive: true });
    }
    // The "what's new" card covers text on a phone, so it shows on wider screens only.
    if (noticeWanted() && !(narrow && narrow.matches)) {
      var showNotice = function () {
        if (panel.style.display !== "none") return;
        notice = el("aside", "sc-notice");
        notice.setAttribute("aria-label", "What's new on this site");
        notice.innerHTML =
          DOODLE_BOX + DOODLE_ARROW +
          '<p class="sc-nd-kicker"><span class="sc-nd-dot" aria-hidden="true"></span>' + escapeHtml(NOTICE.kicker) + "</p>" +
          '<p class="sc-nd-text">' + escapeHtml(NOTICE.text) + DOODLE_LINE + "</p>" +
          '<p class="sc-nd-actions"><a class="sc-nd-link" href="' + NOTICE.href + '">' + escapeHtml(NOTICE.linkText) + " &#8594;</a>" +
          '<button type="button" class="sc-nd-ask">Ask me about it</button></p>' +
          '<button type="button" class="sc-nd-close" aria-label="Close this notice">&#215;</button>';
        root.insertBefore(notice, launcher);
        launcher.classList.add("sc-launcher-news");
        // It sits over the text on a laptop, so it leaves once the reader starts scrolling, unless they are using it.
        var from = window.scrollY;
        window.addEventListener("scroll", function away() {
          if (notice && Math.abs(window.scrollY - from) < 260) return;
          if (notice && (notice.matches(":hover") || notice.contains(document.activeElement))) return;
          window.removeEventListener("scroll", away); hideNotice(false);
        }, { passive: true });
        rememberNoticeClosed(); // once per visitor: it does not come back on the next page or visit
        notice.querySelector(".sc-nd-close").addEventListener("click", function () { hideNotice(true); });
        notice.querySelector(".sc-nd-link").addEventListener("click", function () { rememberNoticeClosed(); });
        notice.querySelector(".sc-nd-ask").addEventListener("click", function () {
          hideNotice(true);
          openPanel();
          handleQuery(NOTICE.ask);
        });
      };
      setTimeout(function () {
        var css = document.createElement("link");
        css.rel = "stylesheet";
        css.href = "/assets/sc-notice.css?v=20261114a";
        css.onload = showNotice;
        document.head.appendChild(css);
      }, 1800);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
