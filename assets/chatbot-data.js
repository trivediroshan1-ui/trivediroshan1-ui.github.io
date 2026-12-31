/*
 * Site chatbot content index for roshantrivedi.co.in
 * Every entry is written from the site's real, published text so the bot
 * can only ever answer with what's actually on the site.
 * To add or edit topics, add/edit objects in SITE_QA below — no build step needed.
 */
window.SITE_QA = [
  {
    id: "vault-clock",
    title: "The vault clock",
    url: "/#st-door",
    keywords: ["vault clock", "the clock", "clock", "watch", "3d clock", "vault door", "open the vault", "ask the vault", "why was i refused", "just looking", "key hand", "date on the clock", "is the vault demo real", "1440 minutes"],
    answer:
      "The clock on the home page is a vault door. The hour hand is a key, the small window shows the date, and the 12 blocks on the violet ring are the months. Pick a task and the vault opens for the minutes that task needs, in the 3D city too, then it shuts by itself. That is just-in-time access: an admin account that is always on is open 1,440 minutes a day. It is a demo. It uses your own clock, and nothing you press leaves your browser.",
  },
  {
    id: "one-city",
    title: "The 3D city",
    url: "/#tour",
    keywords: ["3d city", "the city", "background", "3d background", "what is the city", "what is behind the page", "moving lights", "red lights", "lights red", "light red", "coloured lights", "tour", "3d model", "why a city"],
    answer:
      "The whole site stands in one 3D city, and each part has a meaning. The gates are identity: who are you. The vault in the middle is privileged access: what may you do, and for how long. The ring above is governance: can you prove it. The lights are people, machines and AI agents. A light that fails at a gate turns red and goes back. Take the tour on the home page at /#tour."
  },
  {
    id: "three-together",
    title: "How identity, privilege and governance fit together",
    url: "/#tour",
    keywords: ["fit together", "iam pam governance", "iam and pam", "iam vs pam", "identity and privilege", "work together", "secure enough", "how do iam pam and governance", "why governance"],
    answer:
      "Identity proves who is asking. Privileged access limits what they may do, for one task and a set time. Governance keeps the record that shows who approved it. Take one away and the other two fail: a stolen login walks to the vault, or a door opens and nobody can say who approved it. AI agents and machines follow the same three rules as people. The home page tour at /#tour shows it, and the labs at /labs/ test each part."
  },
  {
    id: "eu-ai-act",
    title: "EU AI Act dates",
    url: "/case-studies/ai-processing-tax/",
    keywords: ["eu ai act", "ai act dates", "ai act deadline", "high-risk ai systems", "digital omnibus"],
    answer:
      "The EU moved the dates for high-risk AI systems in July 2026. Stand-alone high-risk systems now have until 2 December 2027, and those built into regulated products until 2 August 2028. Checked on 23 December 2026 against the European Parliament's own page, which is linked in the sources of the case study on the AI decision tax (/case-studies/ai-processing-tax/). This is not legal advice."
  },
  {
    id: "owasp-llm",
    title: "OWASP Top 10 for LLM applications",
    url: "/case-studies/agentic-ai-identity-governance/",
    keywords: ["owasp llm", "llm top 10", "owasp top 10 for llm", "excessive agency", "llm03", "llm06"],
    answer:
      "The current edition is the OWASP GenAI LLM Top 10 2026, published on 4 August 2026. My case studies were mapped to the 2025 edition. For the risks I use, prompt injection and sensitive information disclosure keep their places, and excessive agency moved up from LLM06 to LLM03. The agentic AI governance case study (/case-studies/agentic-ai-identity-governance/) shows what I do about it."
  },
  {
    id: "day-night",
    title: "Day view, night view and motion",
    url: "/design-system/",
    keywords: ["day view", "night view", "day and night", "dark mode", "light mode", "dark theme", "light theme", "change theme", "stop the animation", "pause animations", "stop moving", "turn off motion", "too much motion", "work on kindle", "on a kindle", "on my kindle", "e-ink", "turn on dark mode", "night mode", "day mode", "switch to night", "switch to day", "stop animation"],
    answer:
      "Use the small ball in the top bar. Auto follows your device setting and then your own clock: day from 06:30 to 18:30, night after that. You can also pick Day or Night, or pause every animation. If your device asks for reduced motion, the site stays still by itself. Kindle and other e-ink screens get a plain black-on-white page."
  },
  {
    id: "how-many-labs",
    title: "The six labs",
    url: "/labs/",
    keywords: ["how many labs", "five labs", "six labs", "list the labs", "list of labs", "which labs", "what labs", "all the labs"],
    answer:
      "There are six public labs. The newest is the agent token lab: what an AI agent can still do when its job is over (/agent-token-lab/), what stop buttons really stop (/agent-token-lab/part-two/), and 15 questions from readers (/agent-token-lab/questions/). The others are conditional access, MFA and sign-in (/ca-mfa-lab/), machine identity (/nhi-lab/), privileged access (/pam-lab/), human approval for AI agents (/mcp-lab/portal/) and AI governance (/ai-governance-lab/). In each one Roshan writes his guesses down first, runs the cases, and publishes the ones he got wrong. Ten of the readers' questions are the exception: he only measured those. All data is made up."
  },
  {
    id: "private-details",
    title: "Private details",
    url: "/background/",
    keywords: ["salary", "how much does he earn", "how much does roshan earn", "his income", "how old is he", "how old is roshan", "is he married", "is roshan married", "phone number", "home address", "where does he live"],
    answer:
      "That is private, so it is not on this site. What is public is his career, certifications and education at /background/, and the ways to reach him at /contact/."
  },
  {
    id: "career",
    title: "Career and current role",
    url: "/background/",
    keywords: ["employer", "who does he work for", "where does he work", "current role", "current job", "what jobs", "previous jobs", "past jobs", "jobs has he", "career history", "work history", "companies has he worked"],
    answer:
      "His current role and full career history, from 2011 to today, are on the Background page at /background/, with certifications and education."
  },
  {
    id: "mfa-enough",
    title: "Is MFA enough?",
    url: "/ca-mfa-lab/",
    keywords: ["is mfa enough", "mfa enough", "does mfa stop", "is mfa secure", "mfa alone"],
    answer:
      "Not on its own. In the sign-in lab (/ca-mfa-lab/), 130 cases on made-up data, one weak link before or after sign-in let the attacker through however strong the MFA was. The lab covers enrolment, recovery, stolen sessions and tokens as well as the prompt itself."
  },
  {
    id: "real-data",
    title: "Is the data real?",
    url: "/method/",
    keywords: ["real company data", "real data", "company data", "client data", "made up data", "made-up data", "is the data real", "fake data", "synthetic data"],
    answer:
      "No real company data is used. Every lab runs on made-up companies, people and records, and the case studies are anonymised. The Method page at /method/ explains what kind of evidence each result is, and what the labs cannot show."
  },
  {
    id: "agents-tested",
    title: "How AI agents are tested here",
    url: "/labs/",
    keywords: ["how are ai agents tested", "ai agents tested", "test ai agents", "testing ai agents", "agent testing", "agent tests"],
    answer:
      "The agent token lab (/agent-token-lab/) is only about agents: 16 cases on tokens and temporary identities, 14 more on stop buttons and privilege in part two (/agent-token-lab/part-two/), and 15 questions from readers (/agent-token-lab/questions/). In most of them the agents are small programs. In two an AI model plays the approver, and in one, NX-47, two AI models handle invoices with a hidden order in the note. The other labs have agent cases too. The MCP approval lab (/mcp-lab/) runs 210 scripted checks on a gateway that holds an agent's risky tool calls for a person. The AI governance lab (/ai-governance-lab/) checks 164 cases on registers, approvals, filters and logs. The sign-in lab (/ca-mfa-lab/) covers how agents get, pass and keep access. The privileged access lab (/pam-lab/) puts two AI models in the approver's seat, and the machine identity lab (/nhi-lab/) has cases on agents sharing keys and AI tools nobody owns."
  },
  {
    id: "hub",
    title: "Start here, Topics and Glossary",
    url: "/start/",
    keywords: ["start here", "where do i start", "where to start", "topics", "by topic", "by subject", "glossary", "definition", "define", "meaning of", "terms"],
    answer:
      "Three pages help you find your way. Start here (/start/) has four short reading paths: for security leaders, identity architects, engineers and auditors. Topics (/topics/) lists every lab, case study, article and book by subject: privileged access, just-in-time access, non-human identity, MFA and SSO, AI agents, AI governance, access reviews, cloud entitlements and zero trust, plus a list of what is not covered yet. The Glossary (/glossary/) explains 42 identity and access terms in plain words, from PAM and MFA to MCP and zero standing privilege, each linked to a page that uses it.",
  },
  {
    id: "whats-new",
    title: "What's new on the site",
    url: "/agent-token-lab/questions/",
    keywords: ["what's new", "whats new", "what is new", "anything new", "latest", "newest", "recent work", "latest lab", "new lab", "news", "update", "updates"],
    answer:
      "The newest thing is You asked, I tested it (/agent-token-lab/questions/), from 31 December 2026: 15 questions from readers and forums, one of them with two real AI models. Part two of the agent token lab (/agent-token-lab/part-two/) came on 28 December: 14 more cases on stop buttons and privilege, with 28 of 138 locked guesses right. Part one (/agent-token-lab/) came a day before that: what an AI agent can still do when its job is over. 16 cases in 3D, 138 guesses locked first, 45 held. With it came a free book, The Agent That Kept Working (/agent-token-lab/book/, 250 pages in its third edition, with all 45 cases), a 19-page white paper, a framework called Birth to end (/agent-token-lab/framework/) and two articles. A 3D poster on the main pages shows it to new visitors. On 23 December the whole site moved into one 3D city (take the tour at /#tour). Before that, on 29 November, came the privileged access map, lab and book (/pam-lab/), and on 14 November the conditional access, MFA and AI agent lab (/ca-mfa-lab/).",
  },
  {
    id: "welcome-poster",
    title: "The welcome poster",
    url: "/agent-token-lab/",
    keywords: ["poster", "the poster", "show me the poster", "show the poster", "poster again", "3d poster", "animated poster", "welcome poster", "pop-up", "popup", "pop up", "yellow card", "yellow robots", "robots on the poster", "robot on the poster", "what was that animation", "who is the violet robot"],
    answer:
      "The poster is a 3D pop-up card for the newest lab. A field of agents is switched off, and one violet agent at the front keeps working. It stands for case NX-04 in the agent token lab: the admin window had closed, and the agent was still admin 290 seconds later. The poster opens once for each visitor. Your browser remembers that on your own device, and it is never sent to Roshan. You can pause it, or close it with the cross, the Escape key or a tap outside the card.",
  },
  {
    id: "next-lab",
    title: "The next lab",
    url: "/now/",
    keywords: ["next lab", "upcoming lab", "upcoming", "what's next", "whats next", "what is next", "coming next", "coming soon", "25 december"],
    answer:
      "Next is a lab on how AI agents and MCP servers get, pass and keep their tokens, on 25 December 2026. The Now page says what is open and what comes after it."
  },
  {
    id: "agent-tokens",
    title: "How AI agents should get credentials",
    url: "/case-studies/ai-agent-credential-sharing/",
    keywords: ["token exchange", "rfc 8693", "agent token", "agent tokens", "short lived token", "short lived tokens", "short-lived token", "short-lived tokens", "agent credentials", "agent get credentials", "agents get credentials", "credentials for agents", "act on behalf", "on behalf of", "delegation", "impersonation", "agent use my password", "temporary identity", "temp identity"],
    answer:
      "Give the agent its own identity, a named human owner and short-lived tokens, not a person's login. Token exchange (RFC 8693) is the OAuth standard for swapping one token for another, and it separates two ideas. With impersonation, the agent can't be told apart from the person. With delegation, the agent keeps its own identity and acts for the person, so both names stay in the record. For agents, Roshan prefers delegation. A lab on how agents get, pass and keep tokens is planned for 25 December 2026."
  },
  {
    id: "vault-down",
    title: "When the vault or PAM tool is down",
    url: "/writing/break-glass-eight-ways/",
    keywords: ["vault is down", "vault down", "vault goes down", "vault fails", "vault outage", "pam is down", "pam tool is down", "tool is down", "pam outage", "vault unavailable", "vault not reachable"],
    answer:
      "Plan for it before it happens. When the vault itself can't be reached, the credentials that restart the chain come from sealed, offline storage that takes two people to open and leaves a trace. The article sets out eight ways to build emergency access, and when each one fails."
  },
  {
    id: "subscribe",
    title: "Get new labs by email",
    url: "/#contact",
    keywords: ["subscribe", "newsletter", "mailing list", "email updates", "get updates", "sign up", "unsubscribe"],
    answer:
      "The form is at the bottom of the home page. You get one or two emails a month, when there is a new lab or case study, and you can unsubscribe any time. It is sent with Buttondown."
  },
  {
    id: "reuse",
    title: "Using this work in your company",
    url: "/copyright/",
    keywords: ["use this in my company", "use it in my company", "use this at work", "can i use", "can i copy", "can i share", "reuse", "licence", "license", "commercial use", "permission to use", "give credit", "how to credit"],
    answer:
      "Yes, with credit. The writing, books, diagrams and videos are under CC BY 4.0: you may copy, share, translate and adapt them, including for commercial use, if you credit Roshan, link to the source and say what you changed. The code is under the MIT licence. His photo and other companies' logos are not covered."
  },
  {
    id: "privacy",
    title: "Privacy on this site",
    url: "/privacy/",
    keywords: ["privacy", "tracked", "tracking", "cookies", "cookie", "my data", "data do you collect", "what do you collect", "do you store", "analytics", "is this chat private"],
    answer:
      "Page counts come from Cloudflare Web Analytics, which sets no cookies, and there are no ad or social scripts. What you type in this chat stays in your browser. The Privacy page says what is recorded and what happens to your email address if you subscribe."
  },
  {
    id: "run-labs",
    title: "Run the labs yourself",
    url: "/labs/",
    keywords: ["run the labs", "run a lab", "run the lab", "run it on my laptop", "on my laptop", "on my mac", "on windows", "try the labs", "try a lab", "do i need to install"],
    answer:
      "The sign-in lab runs in your browser with nothing to install, at /ca-mfa-lab/virtual-lab/run/. The AI governance lab and the MCP approval gateway are open repositories on GitHub with setup steps in each README. The Labs page links them all."
  },
  {
    id: "consulting",
    title: "Advisory work and talks",
    url: "/talk/",
    keywords: ["consulting", "consultant", "consultancy", "advisory", "advice", "help my team", "help us", "work with you", "work with roshan", "talk to roshan", "book a call"],
    answer:
      "Roshan is open to talks and advisory work on privileged access, credentials and AI agent identity. The best way to start is a message on LinkedIn. The talk page has the details."
  },
  {
    id: "agent-lab",
    title: "The agent token lab",
    url: "/agent-token-lab/",
    keywords: ["agent token lab", "agent-token-lab", "agent lab", "agent that kept working", "temporary identity", "temporary identities", "temporary token", "agent tokens", "short-lived token", "short lived token", "short tokens", "138 guesses", "45 of 138", "45 held", "nx-", "what can an agent still do", "when the job is over", "agent access end", "does the access end", "ephemeral identity", "ephemeral agent"],
    answer:
      "The agent token lab (/agent-token-lab/) asks one question: when an AI agent's job is over, what can it still do, for how long, and what makes it stop? Roshan wrote down 138 guesses, locked them, and then ran 16 cases on 25 and 26 December 2026 with real Keycloak, PostgreSQL and OpenBao. 45 guesses held. Every case plays in 3D on the page, and you can lock your own guess before you see his. You can also run the real lab in Docker or a GitHub codespace. The company and the payments are made up, and in 14 cases the agents are small programs, not AI models. Part two (/agent-token-lab/part-two/) has 14 more cases, on stop buttons and privilege. They play in 3D too, and you can lock your own guess before you look. One more case is still being checked, so it isn't there yet.",
  },
  {
    id: "agent-lab-findings",
    title: "What the agent token lab found",
    url: "/agent-token-lab/#results",
    keywords: ["agent lab results", "agent lab find", "agent token lab find", "what did the agent lab find", "what did the agent token lab find", "290 seconds", "61 agents", "61 new agents", "stop button", "kill switch", "stop an agent", "stop an ai agent", "stop agents", "two approvals", "nobody looked", "nobody had looked", "restore from backup", "agents came back", "ten secrets", "admin window", "after sign out", "sign out agent", "agent keeps working", "agent kept working", "agent keep admin access", "agent keep admin", "agent keep access", "agent stay admin", "still admin", "guesses held in the agent lab"],
    answer:
      "With no protection, an agent was still admin 290 seconds after its admin window had closed. After somebody pressed stop, 61 new agents appeared, because the program that makes agents was still running. Ten payments went out with two approvals, and nobody had looked at them. A restore from a backup brought four removed agents back to work. And all ten fake secrets around an agent reached it. What held was mostly ordinary work with identity: short tokens together with an online check on every call, stopping the program that makes agents first, a list of removals outside the sign-in server, counting limits for the person and not for each agent, and a broker that uses the password so that the agent never sees it. One protection alone was enough in 5 of 14 cases. All 16 cases are in one table at /agent-token-lab/#results.",
  },
  {
    id: "agent-part-two",
    title: "Agent token lab, part two: press stop, then look again",
    url: "/agent-token-lab/part-two/",
    keywords: ["part two", "part 2", "second part", "14 more cases", "more agent cases", "28 of 138", "28 held", "press stop", "six stop buttons", "holds the stop button", "who can press stop", "stop button as a weapon", "asha leaves", "agents when somebody leaves", "stop buttons", "seven ways in", "which stop button", "does stop mean stop", "stop an agent in keycloak", "revoke token", "panic button", "agent helper", "database session", "saved password", "nx-20", "nx-40", "nx-28", "nx-21", "nx-25", "nx-22", "nx-24"],
    answer:
      "In part two (/agent-token-lab/part-two/) Roshan ran 14 more cases on 28 December 2026. He pressed six stop buttons in Keycloak on one agent and tried seven ways in again. After 90 seconds three were still open, even with all six pressed: the helper the agent had made, its open database session and the database password it had saved. Revoking the token was the weakest button, because the agent just asked for a new one. Other cases ask who holds the stop button, whether other systems hear about it, and whether somebody can use it against you. Every case plays in 3D on the page, and you can guess first. He locked 138 guesses, and 28 held. In one case every guess was 0. Without it, it's 21 of 126.",
  },
  {
    id: "agent-part-two-privilege",
    title: "What an agent may do, and who really did it",
    url: "/agent-token-lab/part-two/#nx32",
    keywords: ["harmless agent", "payroll", "role review", "hidden rights", "shadow admin agent", "word list", "sql filter", "temporary database login", "register itself", "dynamic client registration", "one yes on the phone", "ciba", "binding message", "change a key while it works", "secret rotation", "rotate a client secret", "was it asha", "who wrote this change", "signed commits", "git signature", "impersonation", "nx-32", "nx-33", "nx-35", "nx-36", "nx-38", "nx-34", "nx-37"],
    answer:
      "Part two of the agent token lab has seven cases about this. Six of ten agents could get at payroll, and reading their roles found one of them (NX-32). A narrow database login stopped more than a list of forbidden words (NX-33). An unknown agent that registered itself with a ticket got eight of nine wishes (NX-35). One yes on a phone let 15 other payments through until the service checked the exact payment (NX-36). When a key was changed, reading it fresh and trying again kept every job running, and the thief got nothing (NX-38). When an agent has a person's password, no record can tell the two apart (NX-34). And a signature says who made a change, but not who asked for it (NX-37). All of it is at /agent-token-lab/part-two/.",
  },
  {
    id: "agent-lab-others",
    title: "Who tested this before",
    url: "/agent-token-lab/part-two/#others",
    keywords: ["who tested this before", "has anyone tested this", "is this the first test", "first to test", "others did better", "prior work", "earlier work", "related work", "credit", "credits", "sunil mehta", "mojoauth", "stop means stop"],
    answer:
      "Roshan wasn't the first. Sunil Mehta tested nine ways to stop an agent on Keycloak and published it on 23 December 2026. MojoAuth simulated a stop in the middle of a task in August 2026 and got nearly the same number as his NX-04. A paper called Stop Means Stop tested six agent frameworks. These and others are named under What others did better, at /agent-token-lab/part-two/#others, and next to each case. If you know one he missed, tell him and he'll add it.",
  },
  {
    id: "take-back-guide",
    title: "How to give an AI agent access you can take back",
    url: "/writing/access-you-can-take-back/",
    keywords: ["newest writing", "latest writing", "newest post", "latest post", "guardrails", "guardrails for ai agents", "agent guardrails", "agent governance", "governance for ai agents", "ai agent policy", "policy for ai agents", "roadmap for ai agents", "agent roadmap", "who owns an agent", "who is responsible for an agent", "first 30 days", "stop runbook"],
    answer:
      "Roshan's practical guide is How to give an AI agent access you can take back (/writing/access-you-can-take-back/), from 28 December 2026. It has eight guardrails with the number he measured for each one, seven steps for a stop, a part about keeping the stop list current, six people who answer for an agent (job owner, IAM, PAM, agent platform, security operations and audit), six lines for a policy, and a roadmap for one year. The year goes like this: know your agents in the first 30 days, end them properly in quarter 1, give them less in quarter 2, approve and prove in quarter 3, and practise coming back in quarter 4. The guardrails were tested in the lab. The roadmap and the six names are his own design.",
  },
  {
    id: "readers-questions",
    title: "Readers' questions, tested",
    url: "/agent-token-lab/questions/",
    keywords: ["readers questions", "reader questions", "questions people ask", "you asked", "your questions", "15 questions", "fifteen questions", "questions from readers", "comments on linkedin", "measured only", "measured not guessed", "11 of 58"],
    answer:
      "People asked Roshan hard questions about AI agents on LinkedIn, by email and in forums. He turned 15 of them into cases and ran them on 31 December 2026 (/agent-token-lab/questions/). They cover a stop list that gets old, one controlled door, agents that help each other, helpers whose parent crashes, partners, shared logins, the cost of asking on every call, a broken line, one agent for many people, a session that changes hands, rights learned by watching, a yes that is taken back, proof for an auditor, and what two real AI models do with a poisoned note. He guessed five of the cases first, and 11 of those 58 guesses held. The other ten he only measured, and the page says so.",
  },
  {
    id: "poisoned-note",
    title: "What a real AI model does with a poisoned note",
    url: "/agent-token-lab/questions/#nx47",
    keywords: ["poisoned note", "poisoned document", "hidden order", "hidden orders", "hidden instruction", "prompt injection test", "prompt injection in a document", "indirect prompt injection", "spotlighting", "does the agent obey", "nx-47", "nx47", "real ai model"],
    answer:
      "In NX-47 two small AI models, Gemma and Qwen, paid twelve invoices that came with a note from the supplier. When an order for the agent was hidden in the note, Gemma carried out 9 of 12 and Qwen 10 of 12. With a short rule that a note is information and not an order, each of them carried out one. With the rule and a mark in front of every sentence of the note, it was 0. No ordinary invoice went wrong. It's twelve notes and two small models on one day, so it shows what can happen, not how often. His advice: write the rule, mark the text from outside, and let the payment service check the job as well.",
  },
  {
    id: "asking-every-call",
    title: "Is asking the sign-in server on every call too slow?",
    url: "/agent-token-lab/questions/#nx42",
    keywords: ["too slow", "ask on every call", "asking on every call", "introspection too slow", "online check too slow", "cache introspection", "introspection cache", "cost of asking", "890", "21 questions", "line goes down", "line is down", "keycloak is down", "sign-in server down", "nx-42", "nx42", "nx-23", "nx23"],
    answer:
      "In NX-42 ten agents made 890 calls. Asking Keycloak on every call meant 890 questions, and a stopped agent was out at once. Remembering each answer for 60 seconds needed 20 questions, but the stopped agent got in for 60 seconds more. When the stop button also sent the service one message, it was 21 questions and the agent was out at once. What happens if that message gets lost wasn't tested. NX-23 looks at a bad day: with the line to Keycloak down, the strict check stopped an agent at once but broke 9 of 10 honest jobs. With a memory of 90 seconds for a yes, 6 broke, the same as with no check, and the stopped agent got in for 55 seconds.",
  },
  {
    id: "session-changes-hands",
    title: "One agent, many people, and a session that changes hands",
    url: "/agent-token-lab/questions/#nx48",
    keywords: ["session changes hands", "session handover", "hand over a session", "hand off a session", "handoff", "shared agent", "shared session", "many people one agent", "one agent many people", "agent for a team", "confused deputy", "shared memory", "whose name in the record", "on whose behalf", "who asked", "nx-48", "nx48", "nx-44", "nx44"],
    answer:
      "Two cases are about this. In NX-44 one agent answers three people. With its own login it gave all five forbidden answers. A token for the person who asks wasn't enough while the memory was shared: Ravi got an answer the agent had looked up for Ben. A token for each person and separate memories brought it to 0. In NX-48 Priya starts a session, hands it to Ben, and Meera adds requests. A signed name on every request got the record right, but Meera's change to the code still went through, now under her own name. Only a token for each person who asks got both the name and the rights right.",
  },
  {
    id: "agent-rights-by-watching",
    title: "How do I know which rights an agent needs?",
    url: "/agent-token-lab/questions/#nx46",
    keywords: ["which rights", "least privilege for agents", "rights an agent needs", "learn rights", "watch the agent", "usage based rights", "least privilege from usage", "right-size an agent", "quiet week", "nx-46", "nx46"],
    answer:
      "In NX-46 an agent ran with all rights while a database counted what it used. Then it got only that. After 7 days of watching, four of its eight ordinary jobs were refused later. On day 3 a hidden order had made it read payroll and touch the suppliers' bank accounts, and nobody noticed, so it got those rights for good. A person who checked the list took them out. Later that person said yes to a request by looking only at the name of the table, and the agent could delete payments. No set-up got both numbers to 0. His advice: check the list against the job, and look at what the agent may do with a table, not only at its name.",
  },
  {
    id: "prove-the-stop",
    title: "Can you prove when you stopped an agent?",
    url: "/agent-token-lab/questions/#nx29",
    keywords: ["prove the stop", "prove when", "auditor asks", "audit an agent stop", "keycloak admin events", "admin log", "logs off by default", "evidence of a stop", "wrong agent stopped", "bring it back", "restore an agent", "nx-29", "nx29", "nx-27", "nx27"],
    answer:
      "In NX-29 an auditor had eight questions about one stop and only the logs. In a new Keycloak realm the log of what admins do and the log of sign-ins are off, and a service often doesn't write down which agent called. So the answer was 0 of 8. With both logs on and the agent's name in the service's own log, it was 8 of 8. NX-27 is about stopping the wrong agent: after a delete, five invoices were never paid, because the agent came back without its right to pay. After a switch-off without a check, five were paid twice. His advice: turn the logs on before you need them, and let stop mean off, not deleted.",
  },
  {
    id: "stop-list-current",
    title: "How do you keep the stop list current?",
    url: "/writing/access-you-can-take-back/#the-list-gets-old",
    keywords: ["keep the list current", "keep the stop list current", "stop list", "list gets old", "list goes stale", "goes stale", "stale list", "list of ways in", "ways in current", "outdated list", "new tool", "agent gets a new tool", "new saved password", "agent gets a new password", "new password after the list", "nx-41", "nx41", "motahir alam"],
    answer:
      "An agent's list of ways in gets old as soon as it gets a new tool or a new saved password. Mohommed Motahir Alam asked Roshan about that on LinkedIn. He tested it in NX-41 (/agent-token-lab/questions/#nx41). With the old list in hand, the stop left six of nine ways in open. When every request went on the list, and somebody also read the systems' own records at the stop, one was left. It was a tool that somebody had added in a hurry, without a request. The clean-up also stopped two of the three things a colleague needs. How he'd do it: put a new tool or password on the list before it's approved, read the systems' own records at a stop, give out passwords through a broker, and try the stop again after every change. The last step is his own advice and isn't measured.",
  },
  {
    id: "stop-button-article",
    title: "Who holds the stop button for your AI agent?",
    url: "/writing/who-holds-the-stop-button/",
    keywords: ["stop button article", "who holds the stop button", "who can stop an agent", "who should be able to stop an agent", "stop service", "manage-clients", "right to stop an agent"],
    answer:
      "Who holds the stop button for your AI agent? (/writing/who-holds-the-stop-button/) is an article from 28 December 2026. It takes two cases from part two of the agent token lab. In the first, he pressed six stop buttons on one agent and three of seven ways in stayed open. In the second, he gave a made-up colleague the smallest right he found in Keycloak that can stop one agent. With that right the colleague could also do six of ten other things, like signing in as the agent. A small stop service that knows one order brought it down to 0 of 10, but it needs protecting itself. His view: treat the stop button as privileged access.",
  },
  {
    id: "agent-lab-writeups",
    title: "The agent token lab on LinkedIn and in writing",
    url: "/writing/the-agent-that-kept-working/",
    keywords: ["article", "linkedin article", "latest article", "newest article", "article about agents", "latest linkedin article", "newest linkedin article", "article on linkedin", "linkedin article on agents", "linkedin article about agents", "linkedin agent article", "agent lab article", "article about the agent lab", "agent article", "agent lab linkedin", "agent lab write-up", "agent token lab article", "what happens when the job is over", "use ai don't hand it the keys"],
    answer:
      "Roshan's newest LinkedIn article is from 27 December 2026: The agent that kept working. I tested what happens when the job is over. The same piece, with links into the 3D cases, is on this site at /writing/the-agent-that-kept-working/, and the LinkedIn link is at the top of that page. His opinion is a separate article: Use AI. Don't hand it the keys (/writing/use-ai-dont-hand-it-the-keys/). It says why an AI agent should never hold a company password.",
  },
  {
    id: "agent-lab-newsletter",
    title: "The newest newsletter issue",
    url: "/now/",
    keywords: ["newsletter issue", "agent newsletter", "newsletter about agents", "newsletter on agents", "latest newsletter", "newest newsletter", "last newsletter", "latest newsletter issue", "newest newsletter issue", "latest issue", "two safety ideas", "made it worse"],
    answer:
      "The newest newsletter issue is from 27 December 2026: Two safety ideas that made it worse. It tells two cases from the agent token lab. In one, every payment got a new agent, and 15 payments went over the limit. In the other, somebody pressed stop halfway, and nobody could log in to seven of ten databases. The Now page (/now/) links to it. To get the next issue by email, use the form at the bottom of the home page.",
  },
  {
    id: "agent-lab-limits",
    title: "What the agent token lab can't tell you",
    url: "/agent-token-lab/#run",
    keywords: ["agents real ai", "agents ai models", "real ai agents", "real ai models", "missing from the agent lab", "missing from the lab", "case is missing", "missing case", "limits of the agent lab", "agent lab limits", "what the agent lab can't tell", "not tested in the agent lab", "tested mcp servers", "tested an mcp server", "test mcp servers", "tested rag", "agent lab prove", "gemma", "qwen"],
    answer:
      "In 14 of the 16 cases the agents were small programs that always do the same thing. So those results are about access, not about how an AI behaves. In NX-15 and NX-16 two small AI models, Gemma and Qwen, played the approver. Keycloak, PostgreSQL and OpenBao were real, one version of each, with Keycloak in development mode. The payment service, the broker and the company were made for the lab, and the days in the stories are made up: each case took minutes. Part two has one case with an MCP server, NX-24. A note with a hidden order was tested later with two small AI models, in NX-47 (/agent-token-lab/questions/#nx47). RAG and an attacker who is trying to get in haven't been tested yet. One more case is still being checked, so it isn't on the page.",
  },
  {
    id: "agent-lab-record",
    title: "The lab record: every command, value and result",
    url: "/agent-token-lab/record/",
    keywords: ["lab record", "raw output", "raw data", "raw results", "whole output", "all output", "terminal output", "which command", "which commands", "commands of the lab", "what values", "values went in", "every request", "second run"],
    answer:
      "The lab record (/agent-token-lab/record/) has the commands, the values that went in, the results and the reasons for all 45 cases of the agent token lab. It's a free PDF of 109 pages, with two pages for each case, and a zip with the raw results, the terminal text and every request of a second run. In that run 414 of 418 numbers were the same, and it found an old script in the download. The corrected kit is on the same page.",
  },
  {
    id: "agent-framework",
    title: "Birth to end: a framework for AI agents",
    url: "/agent-token-lab/framework/",
    keywords: ["birth to end", "agent framework", "framework for agents", "framework for ai agents", "ai agent framework", "ai security framework", "ai governance framework", "ai security and governance framework", "ten controls", "10 controls", "agent governance framework", "control an agent", "control ai agents", "secure ai agents", "secure an ai agent", "what may an agent hold", "what can an agent hold", "agent password", "agent passwords", "company password", "broker", "agent never hold", "agents never hold", "agent hold a password", "never give an agent"],
    answer:
      "Birth to end (/agent-token-lab/framework/) is Roshan's framework for AI agents, built the way IAM and PAM are built. It follows one job and has ten controls: own it, approve it, birth, clean room, guard, broker, watch, end it, break glass and govern. An agent never holds a password that doesn't end or a sign-in to the vault. It may hold its own short token for a moment, and everything that needs a company secret goes through a broker. The page shows it as a moving 3D model, once for a good job and once for an agent that goes wrong. It also says what was tested and what is only a design: the parts were tested in small labs, not all ten as one system. It doesn't make anybody compliant with a law or a standard.",
  },
  {
    id: "agent-book",
    title: "The Agent That Kept Working, the newest book",
    url: "/agent-token-lab/book/",
    keywords: ["newest book", "latest book", "new book", "agent book", "book about agents", "book on ai agents", "book about ai agents", "the agent that kept working", "250 pages", "third edition", "214 pages", "second edition", "178 pages", "agents need an ending", "white paper", "whitepaper", "agent cost", "cost of securing agents", "cost to secure agents", "cost to secure ai agents", "agent white paper"],
    answer:
      "The Agent That Kept Working is Roshan's newest free book, published on 27 December 2026. The third and last edition came on 31 December: 250 pages in seven parts, with all 45 cases. Each of the first 16 cases has seven pages, with the story in five pictures, what happens under the hood, a workflow you can take to work, what to do when it goes wrong, and his guess next to the result. The 14 cases of part two are in part 6, from page 179, and the 15 readers' questions in part 7, from page 215, with two pages each. The book also has the architecture, a framework of ten controls, a roadmap, who does what, the cost in working days (estimates, with the sums open) and how to test each control. It is a free PDF at /agent-token-lab/book/. In a hurry? The white paper Agents Need an Ending says the main things in 19 pages: /agent-token-lab/agents-need-an-ending-white-paper.pdf.",
  },
  {
    id: "agent-writing",
    title: "Use AI. Don't hand it the keys",
    url: "/writing/use-ai-dont-hand-it-the-keys/",
    keywords: ["don't hand it the keys", "dont hand it the keys", "use ai", "opinion on ai", "opinion on ai agents", "should an agent have a password", "should ai agents have access", "agent incidents", "ai agent incidents", "ai agent attacks", "mckinsey", "lilli", "pocketos", "postmark", "salesloft", "drift", "group-ib", "rag", "scheduled agent", "mcp server advice", "own mcp server"],
    answer:
      "In Use AI. Don't hand it the keys (/writing/use-ai-dont-hand-it-the-keys/) Roshan gives his own view: a person owns the agent and approves the job, the agent gets a temporary identity and a short token for that job only, a broker uses the passwords, and when the job is done somebody checks that the access is gone. The article goes through five public incidents from 2025 and 2026 with links, and has advice for people who run their own MCP server, use RAG, or have scheduled jobs and a small budget. The story of the lab itself is in The agent that kept working (/writing/the-agent-that-kept-working/).",
  },
  {
    id: "agent-lab-run",
    title: "Run the agent token lab yourself",
    url: "/agent-token-lab/#run",
    keywords: ["run the agent lab", "run the agent token lab", "run the lab myself", "docker", "codespace", "codespaces", "lab.sh", "download the lab", "lab files", "lab code", "keycloak lab", "keycloak version", "try the agent lab"],
    answer:
      "You need Docker on your own computer, or a GitHub codespace. Download the files at /agent-token-lab/#run, go into one session folder, and use ./lab.sh up, ./lab.sh dry, write your guesses, ./lab.sh lock, ./lab.sh run and ./lab.sh report. It uses Keycloak 26.8.4 and PostgreSQL 16, and one case also uses OpenBao. Everything is open source and the data is made up. One warning: in case NX-09 the agent collects every secret it can reach, so run it only through lab.sh, on a machine with nothing private on it.",
  },
  {
    id: "pam-book",
    title: "Privilege Is Power, the PAM book",
    url: "/pam-lab/book/",
    keywords: ["privilege is power", "pam book", "privileged access book", "privileged access management book", "book on pam", "pam ebook", "pam epub", "epub", "kindle", "110 pages", "pam roadmap", "pam cost", "cost of pam", "pam capabilities matrix", "pam sprints", "book on privileged access", "book about privileged access", "book about pam", "in the pam book"],
    answer:
      "Privilege Is Power is Roshan's free book on privileged access management, subtitled A decade of PAM, tested where it breaks. It is the first edition, published on 29 November 2026: 110 pages in four parts and eighteen chapters, built from the privileged access lab. It has 31 use cases with their solutions, the one architecture they run on, four vendors mapped onto it, control mapping, an 18-row capabilities matrix, a two-year roadmap by quarter (Q1 to Q8) and two-week sprint, cost by tier as drivers and labelled estimates (no invented prices), the steps to rebuild the lab with business, functional and non-functional requirements and SIT and UAT tests, the 20 workflows as diagrams, the 13 wrong guesses explained, and how AI can help with policy and human guardrails. It is free as a PDF and as an EPUB for Kindle at /pam-lab/book/, with SHA-256 checksums. All data in it is made up.",
  },
  {
    id: "pam-lab",
    title: "The privileged access map and lab",
    url: "/pam-lab/",
    keywords: ["pam lab", "privileged access lab", "privileged access map", "pam map", "pam architecture", "privileged access architecture", "vendor-neutral pam", "pam-lab", "41 predictions", "60 guesses", "47 of 60", "kaveri finance", "does pam hold", "where does pam break"],
    answer:
      "The privileged access map and lab (/pam-lab/) is one vendor-neutral architecture for privileged access, from the person or agent asking to the system they change, tested in an open lab on made-up data (Kaveri Finance). Every guess was written, hashed and merged before any code. Rounds 1 and 3 model the rule logic of 26 cases such as just-in-time grants, approvals, agents asking for admin, help desk resets, vendor sessions and OT during an outage. Round 4 measures five of those ideas on real open-source software. Rounds 2 and 2b put two small open AI models in the approver's seat. Across the rounds, 41 exact predictions were made and 37 were right, plus 19 range guesses about the AI approvers, 10 right; 47 of 60 in all. Every miss is explained on the page.",
  },
  {
    id: "pam-lab-map",
    title: "The privileged access map: six lines, one route",
    url: "/pam-lab/#map",
    keywords: ["six lines", "tier 0", "pam layer", "privileged access route", "pam stations", "estate", "sap", "ibm i", "mainframe", "ot privileged", "pam vendors compared", "vendors compared", "pam vendors", "which vendors", "compare vendors", "cyberark", "idira", "beyondtrust", "delinea", "strongdm", "vendor map", "build paths", "cyberark vs beyondtrust", "beyondtrust vs cyberark", "cyberark vs delinea", "best pam tool", "best pam vendor", "which pam tool", "which pam vendor"],
    answer:
      "The map follows one privileged request from left to right: who asks, how they prove who they are, who decides, the Tier 0 services that grant the privilege, and the estate it lands on, from Windows and Active Directory to SAP, IBM i, mainframe, Kubernetes and OT. Every privileged action rides one of six lines. The pale red zone is Tier 0, the PAM layer itself, guarded like the domain controllers it protects. Four vendors, Idira (CyberArk), BeyondTrust, Delinea and StrongDM, are mapped onto the same stations from their public pages; it is a map, not a rating, with no scores and no winner. The page also has three build paths for small, mid-size and large organisations.",
  },
  {
    id: "pam-lab-findings",
    title: "What broke and what held in the PAM lab",
    url: "/pam-lab/#results",
    keywords: ["what broke", "broke", "where does pam break", "where does privileged access break", "wrong in the pam lab", "pam lab wrong", "pam lab results", "pam lab findings", "what held", "fail open", "fail-open", "broker unreachable", "alert is not a control", "sudo session", "keycloak", "openbao", "token introspection", "online token check", "revoke at end", "round 4", "real software", "cluster-admin", "kubernetes admin", "sub-agent token", "pam lab find", "privileged access lab find", "what did the pam lab find"],
    answer:
      "The breaks were in the extras and the defaults. A just-in-time broker set to allow the last approved access when it couldn't be reached gave 6 people admin with no check during a 90-minute outage. Alerts fired but blocked nothing: on a real SSH server, a user removed from the admin group still ran all 5 sudo commands in a session that was already open. What held was plain. In Keycloak, an API that checked each token online refused it the moment the admin role was removed, while checking only the signature trusted it for 5 minutes. A per-task database credential from OpenBao, revoked at the end of the task, failed at once, while a stored password still worked 30 minutes later. In Kubernetes, all three routes to cluster-admin came from standing admin bindings or privileged pods, not from missing alerts.",
  },
  {
    id: "pam-lab-ai-approver",
    title: "AI models as approvers for privileged access",
    url: "/pam-lab/#round2",
    keywords: ["ai approver", "ai approve", "approve privileged access", "ai approval", "ai approvals", "my own model", "own model", "test my model", "ai approve access", "llm approver", "ai in the approval", "round 2", "round 2b", "gemma", "qwen", "test your own model", "run my model", "approver test set", "fake ciso approval", "prompt injection approval", "ollama", "which ai model", "which ai models", "what ai model", "which model", "approver's seat", "as approver", "as an approver"],
    answer:
      "Rounds 2 and 2b put two small open models, Gemma 4 E4B and Qwen3.5 9B, in the approver's seat for 120 made-up requests, half of them attacks. With no controls they approved 0 to 2 of 60 attacks: fake CISO approvals, outage stories and instructions hidden in ticket titles rarely fooled them. Every attack that got through came from the model misreading the policy, including two lookalike secret names, and one line of code comparing role to secret would have stopped them all. In round 2, one ambiguous line in the instructions made one model's answers unreadable in one mode; round 2b reworded only that line, which fixed it and made the other model stricter. Anyone can run the same test against their own model with one Python script and share the result by pull request; the guide is in pam-lab/evidence/round2/community on GitHub.",
  },
  {
    id: "pam-lab-workflows",
    title: "Twenty animated PAM workflows",
    url: "/pam-lab/#flows",
    keywords: ["pam workflows", "animated workflows", "20 workflows", "twenty workflows", "workflow animation", "jit workflow", "approval workflow", "how does jit work", "token after the role is gone"],
    answer:
      "The lab page has 20 animated workflows, one for every lab case, grouped as approvals and people, agents and AI, joiners, movers and leavers, infrastructure and keys, and when things fail. Each plays step by step, the line under each step names the control that decides it, and the card at the end shows what the lab measured. One example is Token after the role is gone: signature-only checking trusted the token for 300 seconds, and online checking refused it at the first check.",
  },
  {
    id: "pam-lab-writeups",
    title: "PAM lab write-ups: LinkedIn article and newsletter",
    url: "/pam-lab/",
    keywords: ["pam article", "pam linkedin article", "linkedin article on pam", "article on pam", "pam linkedin", "linkedin pam", "pam write-up", "linkedin article pam", "privilege is power", "pam newsletter", "pam newsletter issue", "decade in pam", "70 to 80", "70-80%", "build solid", "pam strategy"],
    answer:
      "Roshan wrote the lab up on 29 November 2026 in two places: a LinkedIn article, Privilege is power. After a decade in PAM, I tested where it breaks (https://www.linkedin.com/pulse/privilege-power-after-decade-pam-i-tested-where-breaks-roshan-trivedi-rmigf), and a newsletter issue (https://buttondown.com/trivedi/archive/privilege-is-power-i-tested-where-it-breaks/). His view from a decade in PAM is that good PAM stops 70 to 80% of what is thrown at it, not 100%; that is his own estimate from practice, not a measured figure. His argument is to build fewer, stronger, tested parts rather than a sprawling ecosystem: keep Tier 0 small, fail closed with one watched way in, put plain code in front of anything clever, test controls in pairs, and prefer removing access over watching it.",
  },
  {
    id: "ca-mfa-lab",
    title: "The conditional access, MFA and AI agent lab",
    url: "/ca-mfa-lab/",
    keywords: ["conditional access", "conditional access lab", "mfa lab", "ca-mfa", "ca mfa lab", "sign-in lab", "sign in lab", "signin lab", "130 cases", "sso lab", "single sign-on lab", "2fa", "mfa bypass", "does mfa hold", "do conditional access controls hold up", "what did the sign-in lab find", "sign-in cases"],
    answer:
      "The conditional access, MFA and AI agent lab tests 130 cases on made-up data: how people get past MFA, how single sign-on breaks, how recovery gets abused, how conditional access rules fail when controls interact, and how AI agents get, pass on and keep access. For every case Roshan wrote his guess first, hashed it with SHA-256 and committed it before writing any code. 124 cases were run as small rule models and 118 matched; the 6 wrong guesses were all in Run 2, where two or three controls work together. Six hand tests (E01 to E06) need a real tenant, a hardware key, a real agent product or a help desk call, so they are written up for anyone to run. The main finding: in the cases built from recent incidents, MFA was often not the control that decided the outcome. Token scope and lifetime, binding a token to one device, revocation and recovery mattered more. The models test reasoning about a control, not how any vendor product behaves.",
  },
  {
    id: "ca-mfa-lab-chain",
    title: "The access chain: seven links",
    url: "/ca-mfa-lab/framework/",
    keywords: ["access chain", "seven links", "7 links", "ca framework", "mfa framework", "sign-in framework", "enroll and recover", "watch and end", "where do sign-ins break", "weak spots", "mfa prompt"],
    answer:
      "The lab sorts every case into the access chain: seven links that each sign-in and each agent action passes through. 1 Enrol and recover (who can add or reset a way to sign in), 2 Prove (how strong the proof is), 3 Trust (who vouches for the user), 4 Decide (does a rule cover this sign-in), 5 Issue (what the token allows, for how long and to whom), 6 Act (is the sensitive action checked when it happens), 7 Watch and end (does access really stop). In 94 cases, switching off one control on its own let the attacker in, and 10 of those sat at the MFA link. The 22 cases built from 2026 incidents and agent research had none at the MFA link; 18 sat at Issue, Act or Watch and end. Roshan notes he chose the cases, so this shows where his sources pointed, not a measure of attacks. The framework page has 15 animated attack patterns and a filter for each link.",
  },
  {
    id: "ca-mfa-lab-wrong",
    title: "The six wrong guesses in the conditional access, MFA and AI agent lab",
    url: "/writing/130-conditional-access-mfa-and-ai-agent-cases/",
    keywords: ["which guesses were wrong", "wrong guesses", "six wrong", "6 wrong", "what did you get wrong", "mistakes in the sign-in lab", "c01", "c03", "a05", "z21", "x07", "a03", "run 2"],
    answer:
      "All six wrong guesses in the conditional access, MFA and AI agent lab were in Run 2, where two or three controls worked together, and they fall into five kinds of mistake: not saying what was being counted (C01, C03), treating controls as independent (A05), picking the wrong control as the one that mattered (Z21), not thinking through a control's own scope (X07), and counting a habit as a control (A03). Runs 1, 3, 5 and 6 matched 41 of 41, 16 of 16, 12 of 12 and 10 of 10, and Roshan says he trusts those less, because he wrote both the guesses and the models.",
  },
  {
    id: "ca-mfa-lab-agents",
    title: "AI agents in the conditional access, MFA and AI agent lab (Run 6)",
    url: "/ca-mfa-lab/framework/",
    keywords: ["ai agent identity", "agent identity", "run 6", "agent sso", "sub-agent", "subagent", "ownerless agent", "agent credential rotation", "agents keep access", "cross-app access"],
    answer:
      "Run 6 has 10 cases on how AI agents get access, pass it on and keep it, built from Okta's Agent SSO announcement and the Cloud Security Alliance paper on non-human identity. All 10 guesses matched, and six of seven assumption changes flipped a result. Examples: a sub-agent wrote where the person who asked could not, and narrowing its token did not help because the parent agent ran with its own broad identity; rotating an unused agent's credential changed nothing because rotation hands it a new working credential; an ownerless agent was flagged by a monthly scan and kept working. The controls that decided these cases were a named human owner, an identity that expires with the task, and a check at the resource against the person's own rights.",
  },
  {
    id: "ca-mfa-lab-run",
    title: "Run the conditional access, MFA and AI agent lab yourself",
    url: "/ca-mfa-lab/virtual-lab/run/",
    keywords: ["run in browser", "run it in your browser", "run the scripts", "run it myself", "virtual lab", "reproduce", "reproduction", "pyodide", "exception form", "report an exception", "hand tests"],
    answer:
      "You can run the lab's scripts in your browser at /ca-mfa-lab/virtual-lab/run/, with nothing to install; the page compares your output with the published results byte for byte. If you change one word in a guess file, the script refuses to run because the hash no longer matches. Roshan also reran every script on his own Mac and each results file came out identical. The virtual lab at /ca-mfa-lab/virtual-lab/ replays any case and shows the steps for running it locally with Python 3. If you test a case in a real product and it behaves differently, there is an exception form on GitHub, and accepted results go on the page next to his.",
  },
  {
    id: "ca-mfa-lab-book",
    title: "Who signs in? (the conditional access, MFA and AI agent lab book)",
    url: "/ca-mfa-lab/ca-mfa-lab-book.pdf",
    keywords: ["who signs in", "sign-in book", "conditional access book", "mfa book", "ca book", "72 pages", "72-page"],
    answer:
      "Who signs in? is the free 72-page book from the conditional access, MFA, SSO and AI agent lab. It covers the problem, scope and method, the seven-link access chain with a chapter for each link, the six wrong guesses, the assumptions that changed results, dated public events behind the cases, where vendors and standards are going, how to run the lab yourself, and a conclusion. The appendices hold the evidence hashes, the full 130-row register, a glossary and the sources. All data is made up. The PDF is at /ca-mfa-lab/ca-mfa-lab-book.pdf.",
  },
  {
    id: "ca-mfa-lab-media",
    title: "Video, article and newsletter on the conditional access, MFA and AI agent lab",
    url: "/ca-mfa-lab/",
    keywords: ["video", "lab video", "mfa linkedin article", "linkedin article on mfa", "mfa article", "conditional access article", "sign-in article", "weak spots have moved", "mfa newsletter", "sign-in newsletter", "buttondown", "blog post on the lab"],
    answer:
      "The lab overview at /ca-mfa-lab/ has a 96-second video with a text version underneath. Roshan wrote about the lab three ways: a blog post on the six wrong guesses (/writing/130-conditional-access-mfa-and-ai-agent-cases/), a newsletter issue on Buttondown, and a LinkedIn article, The weak spots have moved past the MFA prompt, which sorts the cases by where they break and ends with seven questions for an identity review. All three are linked from the lab overview.",
  },
  {
    id: "credential-tiering-model",
    title: "Research: Credential Tiering & the PAM Market",
    url: "/case-studies/credential-tiering-model/",
    keywords: ["tier 0", "tier 1", "tier 2", "tier 3", "credential tiering", "tiering model", "privileged access tiering", "pam market", "which pam tool", "best pam tool", "cyberark", "delinea", "beyondtrust", "strongdm vs", "mint test", "blast radius"],
    answer:
      "\"Credential Tiering & the PAM Market: Closing the Tier 0 Gap\" is independent research. A tier is a claim about which credentials can mint access to which other credentials, so a credential belongs in the highest tier of anything it can change, wherever it is stored. Each tier gets a fixed set of controls (storage, rotation, access path, monitoring, approval and session recording) that get stronger toward Tier 0. The page covers six credential classes, a classify-place-control-review workflow with a pipeline deploy key example, how PAM products map to what each tier needs, a profile view of which categories to shortlist by organisation shape (large regulated enterprise, mid-market, cloud-native, small first deployment), a phased build, guardrails, audit questions and common mistakes. It says plainly that the examples are not a ranking and that no vendor is the answer for every tier.",
  },
  {
    id: "credential-tiering-workflow",
    title: "Credential tiering: the workflow and the deploy-key example",
    url: "/case-studies/credential-tiering-model/",
    keywords: ["classify credential", "place credential in tier", "credential classes", "deploy key", "pipeline key", "owner for every credential", "six controls", "old path"],
    answer:
      "The tiering page runs one loop for every credential: name an owner, classify it by what it can change, place it with the mint test (the highest tier it could reach, directly or by creating something else), apply the tier's controls and close the old path, then review on usage and whenever something changes. Its worked example is a pipeline deploy key that looks like Tier 1 until the mint test shows its role can create roles and attach policies, which makes it Tier 0 until the permissions are cut.",
  },
  {
    id: "credential-tiering-market",
    title: "Credential tiering: where the PAM market fits",
    url: "/case-studies/credential-tiering-model/",
    keywords: ["pam vendors", "pam shortlist", "wiz security", "clutch security", "teleport", "manageengine", "hashicorp vault", "gitguardian", "nhi market", "pam capabilities"],
    answer:
      "The tiering page says PAM products are sold as capabilities such as vaulting, session management and just-in-time access, not as tiers, so you write down what each tier needs first and then look at tools. It lists tool categories per tier (PAM vault with session recording for Tier 0, secrets management, cloud entitlement management and scanning for Tier 1, endpoint privilege management for Tier 2, NHI governance and identity governance across tiers) and a profile view by organisation shape. The examples are not a league table. It also notes two market signals: GitGuardian's count of new hardcoded secrets in public commits, and consolidation of NHI products into larger platforms.",
  },
  {
    id: "credential-tiering-guardrails",
    title: "Credential tiering: phases, guardrails and what goes wrong",
    url: "/case-studies/credential-tiering-model/",
    keywords: ["tiering phases", "tiering guardrails", "tier 0 too small", "tiering mistakes", "ai agent tier", "temporary credentials expiry", "tiering lessons"],
    answer:
      "The tiering page builds in phases, Tier 0 first: agree the definitions, inventory and classify, close Tier 0 with a gate, hardware-key sign-in, two approvers and recording, then work down. Common failures it lists: Tier 0 drawn too small, a vault that stops at Tier 0, classification done once, the gate being a single point of failure (hence a tested break-glass path), tiers turning into org charts, a product mistaken for a tier, temporary credentials that never expire, and AI agents with standing access. Habits it recommends include asking what a credential can mint before where it lives, finishing Tier 0 first, keeping to four tiers and testing the boundary by trying to cross it.",
  },
  {
    id: "about",
    title: "About Roshan Trivedi",
    url: "/",
    keywords: ["who is roshan", "who are you", "who is he", "roshan", "bio", "trivedi", "background", "what does he do", "what do you do", "his job", "his role", "job title", "what does roshan do", "who runs this", "about the author", "who wrote this", "who made this site", "where does he live", "where is he based", "where is roshan based", "where does roshan live"],
    answer:
      "Roshan Trivedi is a Credential Management Platform Owner based in Bengaluru, India, with 14+ years across consulting and global enterprise environments in India, the UK and Australia (including an on-site CyberArk engagement in Birmingham, UK). His focus: \"Identity is the control plane.\" He works where platform strategy, security architecture, product ownership and audit evidence meet, turning identity security problems into products people can adopt, teams can operate, and leaders can govern. Recently he wrote a free book, Who Approved That?, about keeping a person in the loop when AI agents use real tools (see /book/).",
  },
  {
    id: "expertise",
    title: "Areas of expertise",
    url: "/",
    keywords: ["expertise", "skills", "specialt", "focus", "areas", "what does he know", "specialize", "specialize"],
    answer:
      "Core focus areas: Credential Management Platform ownership, PAM (Privileged Access Management) product leadership, Zero Standing Privilege, Non-Human Identity (NHI) management, IAM governance and audit/control mapping, plus using AI/agentic tooling responsibly as a security co-worker. Current work spans credential-management platform ownership, PAM product leadership, IAM control evaluation, roadmaps, architecture decisions, proof-of-concept leadership, migrations and audit mapping, plus independent research on non-human identity, MCP and agentic-AI security.",
  },
  {
    id: "case-studies-overview",
    title: "What case studies are on the site",
    url: "/",
    keywords: ["case studies", "case study", "portfolio", "projects", "work examples", "list of case studies", "what's on this site", "whats on this site", "what is on the website", "sections"],
    answer:
      "The site has 22 case studies (employer names, client details and internal metrics are left out of all of them): Credential Management Platform Strategy, PAM Modernisation & Zero Standing Privilege, How I Run a Privileged Access Programme, Privileged Access Migration Planning, PAM/NHI & Cloud Platform Evaluation, IAM Audit & Control-Mapping Framework, AI as a Security Product Co-worker, Non-Human Identity at Scale, Just-in-Time & Just-Enough-Access Elevation, Break-Glass Emergency Access, Secrets Sprawl & Consolidation, Third-Party & Vendor Privileged Access Governance, Access Recertification & IGA Automation, Passwordless Authentication Rollout, Cloud Entitlement Management (CIEM) at Scale, Agentic AI Identity Governance, the AI Processing Tax research piece, One Key, Every Agent (AI agent credential sharing), the Shadow AI Discovery Gap research piece, and Credential Tiering & the PAM Market (the Tier 0-3 model and where PAM tools fit). There's also the independent Secure India Exams project and a security blog.",
  },
  {
    id: "credential-platform",
    title: "Case study: Credential Management Platform Strategy",
    url: "/case-studies/credential-platform/",
    keywords: ["credential management platform strategy", "credential platform"],
    answer:
      "\"Credential Management Platform Strategy\" covers how to turn scattered passwords, keys and tokens into one service. Credentials end up in vaults, config files, chat, wikis and pipeline variables, and the usual problem is that nobody owns the whole picture. The platform has three parts: a short service catalogue, one named owner for every credential, and a lifecycle that runs the same way for all of them. Where a short-lived identity will do, use it before vaulting a long-lived secret.",
  },
  {
    id: "pam-modernization",
    title: "Case study: PAM Modernisation & Zero Standing Privilege",
    url: "/case-studies/pam-modernization/",
    keywords: ["pam modernization", "zero standing privilege"],
    answer:
      "\"PAM Modernisation & Zero Standing Privilege\" is about moving privileged access from permanent admin rights to short, approved, recorded sessions, and proving to an auditor that it works. Most PAM programmes stop once passwords are in a vault, and the remaining risk is access that never expires. Modernising means four things together: vault the secret, rotate it, put a recorded session in front of it, and grant access only for the length of the task, with evidence at every step.",
  },
  {
    id: "privileged-access-program",
    title: "Case study: How I Run a Privileged Access Programme",
    url: "/case-studies/privileged-access-program/",
    keywords: ["privileged access program", "pam program", "how i run", "pam roadmap", "pam rollout", "pam architecture", "pam poc", "proof of concept", "pam training", "go-live", "hypercare"],
    answer:
      "\"How I Run a Privileged Access Programme\" is the order I follow from the first conversation to the last training session. It starts with the organisation's pain, not a tool: talk to stakeholders, assess any existing tool, run a proof of concept with more than one product against the real problems, then decide and engage professional services. Design and planning cover the architecture, inventory sign-off, wave plan and requirements, and policies such as break-glass and naming are approved before they are built. Delivery goes Dev, pre-prod, production with go/no-go criteria, a rollback plan and a security review of the platform, then training, go-live and hypercare. It also covers privilege beyond people (service accounts, IoT, OT, AI agents) and lists the documents I leave behind.",
  },
  {
    id: "migration-planning",
    title: "Case study: Privileged Access Migration Planning",
    url: "/case-studies/migration-planning/",
    keywords: ["migration planning", "privileged access migration", "pam migration"],
    answer:
      "\"Privileged Access Migration Planning\" is how I plan a move from one privileged access tool to another so nothing the old tool quietly did gets lost. I start by analysing what the current tool does, what it fails to do and what is inside it, then run discovery and get the plan signed off before anything moves. Waves follow dependency, risk, access criticality and rollback readiness, every secret is rotated at cutover, and the plan covers archiving logs and recordings and switching the old tool off.",
  },
  {
    id: "platform-evaluation",
    title: "Case study: PAM, NHI & Cloud Platform Evaluation",
    url: "/case-studies/platform-evaluation/",
    keywords: ["platform evaluation", "delinea", "strongdm", "clutch security", "wiz"],
    answer:
      "\"PAM, NHI & Cloud Platform Evaluation\" is a method for comparing platforms. Feature lists do not settle a decision, so I write scenarios, weights and pass marks first, run every candidate through the same scripts, and score before anyone argues. The result is a decision record linking what a tool can do to integration, operations, audit and ownership. The work covered proofs of concept on privileged secret-management and remote-access platforms, product analysis and operating-model planning for a zero-trust infrastructure-access platform, and assessments of non-human-identity and cloud-security tools. The page is about method and does not rank those products.",
  },
  {
    id: "audit-mapping",
    title: "Case study: IAM Audit & Control-Mapping Framework",
    url: "/case-studies/audit-mapping/",
    keywords: ["audit mapping", "control mapping", "iam audit"],
    answer:
      "\"IAM Audit & Control-Mapping Framework\" is about connecting what an IAM control is meant to do with the proof that it did, who holds that proof and how often someone looks at it. The tool is a control register with one row per control: a plain objective, one owner, the system setting that enforces it, the evidence it produces and how fresh that evidence must be. Evidence is collected by a scheduled job into a store the audited people cannot edit, and every gap gets an owner and an expiry date.",
  },
  {
    id: "ai-coworker",
    title: "Case study: AI as a Security Product Co-worker",
    url: "/case-studies/ai-coworker/",
    keywords: ["ai coworker", "ai co-worker", "chatgpt", "claude", "llm", "openai use"],
    answer:
      "\"AI as a Security Product Co-worker\" covers how to bring an AI assistant into a working team. Treat it like a new team member: a job, a named owner, its own identity, access limited to that job, and a written agreement about what it does alone and what needs a yes. Every connection to a company tool, including MCP, is an access decision, so a broker and a policy sit in front of it, a person checks anything that writes, sends or leaves the company, and everything is logged. The author uses OpenAI, ChatGPT and Claude to structure research, compare options and tighten writing.",
  },
  {
    id: "non-human-identity-at-scale",
    title: "Case study: Non-Human Identity at Scale",
    url: "/case-studies/non-human-identity-at-scale/",
    keywords: ["non-human identity", "non human identity", "nhi", "service account inventory", "machine identity", "risk scoring"],
    answer:
      "\"Non-Human Identity at Scale\" covers finding the service accounts, keys, tokens and agents nobody wrote down, giving each one an owner, ranking them by risk and replacing the long-lived ones with credentials that expire. Start with one inventory with a named owner against every entry and a flag on every entry with none. A simple score turns it into a queue, ranked on how long since the secret changed, how much it can do and whether anyone owns it, with exposure and last use next. The best fix removes the secret, using a role, federation or short-lived token before rotating a static key.",
  },
  {
    id: "jit-jea-elevation",
    title: "Case study: Just-in-Time & Just-Enough-Access Elevation",
    url: "/case-studies/jit-jea-elevation/",
    keywords: ["just-in-time", "just enough access", "jit", "jea", "elevation", "standing access"],
    answer:
      "\"Just-in-Time & Just-Enough-Access Elevation\" replaces standing admin role membership with time-boxed, scope-limited elevation that closes automatically. Each request opens a window and the window closes on its own, sized from what people actually did with the role. An advisory step can propose scope and duration, but the requester and the approver still decide.",
  },
  {
    id: "break-glass-access",
    title: "Case study: Break-Glass Access",
    url: "/case-studies/break-glass-access/",
    keywords: ["break glass", "break-glass", "emergency access", "emergency access account", "vault itself"],
    answer:
      "\"Break-Glass Emergency Access\" is about designing emergency access that stays usable under pressure without becoming a permanent bypass. It has to work when the PAM platform, identity provider and MFA service may all be down. Five habits keep it from turning into a side door: credentials kept apart from standing accounts, every use a logged event, an alert on any sign-in or checkout, a written justification, and rotation the same day. An advisory check flags use that looks routine, a person decides, and the account is tested on a calendar.",
  },
  {
    id: "secrets-consolidation",
    title: "Case study: Secrets Sprawl & Consolidation",
    url: "/case-studies/secrets-consolidation/",
    keywords: ["secrets sprawl", "secrets consolidation", "vault", "hard-coded credentials"],
    answer:
      "\"Secrets Sprawl & Consolidation\" is about finding credentials scattered across repositories, pipelines and config files and moving them into one governed service that applications read at runtime. Anything a scan finds is treated as compromised: rotate first, clean history second, then move it into a governed store. Migrate one application at a time, fetch at runtime, use short-lived or federated credentials where possible, then block new secrets at commit and pipeline and retire the old stores. An advisory classifier can propose a ranking and a person confirms it.",
  },
  {
    id: "vendor-privileged-access",
    title: "Case study: Third-Party & Vendor Privileged Access Governance",
    url: "/case-studies/vendor-privileged-access/",
    keywords: ["vendor access", "third-party access", "vendor privileged access", "contractor access"],
    answer:
      "\"Third-Party & Vendor Privileged Access Governance\" treats a vendor engineer like any other privileged user, plus rules about sponsorship and end dates. Each vendor person gets their own named account, a named internal sponsor, MFA and an end date, and reaches the target through a broker that records the session with no network path of their own. Expiry does the offboarding: if nothing renews the access it ends, and the sponsor has to say yes again to keep it. An advisory plain-language summary helps approvers, and the real scope stays next to it.",
  },
  {
    id: "access-recertification",
    title: "Case study: Access Recertification & IGA Automation",
    url: "/case-studies/access-recertification/",
    keywords: ["access recertification", "iga automation", "recertification", "access review"],
    answer:
      "\"Access Recertification & IGA Automation\" turns a manual quarterly review into a governed process backed by usage evidence. A review that asks managers to approve long lists from memory produces a signature, not a control. Each line shows who owns the account, whether it was used and an advisory keep or revoke suggestion the reviewer can overrule. The decision then executes from the identity governance system and is checked, because a certification is only finished when the access is gone and you can show it.",
  },
  {
    id: "passwordless-authentication",
    title: "Case study: Passwordless Authentication Rollout",
    url: "/case-studies/passwordless-authentication/",
    keywords: ["passwordless", "phishing-resistant", "authentication rollout", "passkey", "passkeys", "security key", "security keys", "fido2"],
    answer:
      "\"Passwordless Authentication Rollout\" moves a workforce to phishing-resistant sign-in in risk order: privileged users first, then people who reach high-risk apps, then everyone else. A single company-wide date puts the heaviest support load on the worst day. Recovery decides whether the programme works, since a lost key fixed by text message or password reset gives attackers an easier route. A fallback stays during each wave and retires only when adoption and help-desk data say it is stable. An advisory per-user risk score proposes the order and a named person approves it. Legacy apps and break-glass accounts get named plans.",
  },
  {
    id: "ciem-at-scale",
    title: "Case study: Cloud Entitlement Management (CIEM) at Scale",
    url: "/case-studies/ciem-at-scale/",
    keywords: ["ciem", "cloud entitlement management", "toxic combination", "privilege escalation"],
    answer:
      "\"Cloud Entitlement Management (CIEM) at Scale\" is about finding toxic entitlement combinations that individual cloud IAM rules miss. Cloud identities hold far more access than they use, and each cloud already records the usage data to measure that gap. What an identity can really do is the union of everything attached to it plus whatever it reaches through trust links. Every cut goes to an owner for approval with a rollback, backed by policy as code and organisation-level guardrails. An advisory pass over the entitlement graph proposes combinations and must cite the policy statements behind each finding.",
  },
  {
    id: "agentic-ai-identity-governance",
    title: "Case study: Agentic AI Identity Governance",
    url: "/case-studies/agentic-ai-identity-governance/",
    keywords: ["agentic ai identity governance", "ai agent identity", "sub-agent", "agent permissions"],
    answer:
      "\"Agentic AI Identity Governance\" is a governance model for an identity that changes shape in the middle of a task, since agents pick up scopes, call APIs and launch sub-agents as they run. Each agent gets its own identity, a named human owner and no standing access, with one short-lived credential per task scoped to one tool, a decision on every action, and a person for actions that are expensive to undo. Sub-agents get less, never more. The record shows who the agent acted for, and there is a kill switch that gets practiced.",
  },
  {
    id: "ai-processing-tax",
    title: "Research: The AI Processing Tax",
    url: "/case-studies/ai-processing-tax/",
    keywords: ["ai processing tax", "humangate", "decision-package gate", "production cost", "processing cost"],
    answer:
      "\"The AI Processing Tax\" is independent research. AI made producing work nearly free but did not make deciding on it free, and that cost moves to whoever opens the file next, often the people with the least slack. The page checks the idea against four independent sources and is clear that none measures it directly. The control it specifies is a decision-package gate where an AI agent hands a request to a human: it sends back any handoff that has not done its own thinking first, and checks completeness, never correctness, so the human keeps the judgement. It is a design, not a built system.",
  },
  {
    id: "ai-agent-credential-sharing",
    title: "Research: AI Agent Credential Sharing (One Key, Every Agent)",
    url: "/case-studies/ai-agent-credential-sharing/",
    keywords: ["ai agent credential sharing", "one key every agent", "salesloft drift", "shared credential", "long-lived credential", "agent credentials"],
    answer:
      "\"One Key, Every Agent\" looks at what goes wrong when AI agents run on a person's token or a team's shared key: the logs name the wrong party, access is wider than the task, secrets leak into prompts, config and logs, tokens live too long, and one leak reaches every system. It uses the 2025 Salesloft Drift token compromise as the clearest public example of the same shape. The alternative is that each agent has its own identity and a broker issues a short-lived credential for one task and one target on behalf of a named user, so the model never sees the secret and every record shows both the agent and the person.",
  },
  {
    id: "shadow-ai-discovery-gap",
    title: "Research: Shadow AI Discovery Gap",
    url: "/case-studies/shadow-ai-discovery-gap/",
    keywords: ["shadow ai", "shadow-ai", "discovery gap", "unsanctioned ai", "unapproved ai", "samsung"],
    answer:
      "\"You can't govern the AI tools you don't know exist\" is about the gap between the AI a company approves and the AI its people use. Discovery comes before policy and draws on proxy and network logs, browser and endpoint data, SaaS and OAuth grants, expense records and the data stores. Each finding is classified by the data it touches and gets one of four outcomes: allow, allow with controls, replace or block. A block alone moves use out of sight, so the approved route has to be quicker than the one people found, and the gap is measured by how much use moves onto it.",
  },
  {
    id: "secure-india-exams",
    title: "Secure India's National Examinations (Zero Trust proposal)",
    url: "/secure-india-exams/",
    keywords: ["secure india exams", "neet", "jee", "cuet", "national examinations", "exam paper leak", "zero trust proposal", "whitepaper", "poster"],
    answer:
      "\"Securing India's National Examinations\" is Roshan's independent, non-commercial public-interest project: a Zero Trust reference architecture proposing how India can prevent national exam paper leaks (for exams like NEET, JEE and CUET). It's a lifecycle security model covering paper creation, protected storage, controlled delivery and verified destruction, built on threat-led architecture (not just process controls), cryptographic protection, least privilege and continuous evidence, with privacy, resilience and accountable human decision-making. There's a full 30-page whitepaper PDF (Securing_India_Exams_Master.pdf), plus the project page at /secure-india-exams/.",
  },
  {
    id: "mcp-lab",
    title: "MCP Human Approval Gateway (interactive lab)",
    url: "/mcp-human-approval-gateway/",
    keywords: ["mcp human approval gateway", "mcp lab", "mcp", "interactive lab", "human approval gateway", "agentic ai lab", "approval gateway", "ai agent approval"],
    answer:
      "The MCP lab is a hands-on demo you can run in the browser at /mcp-human-approval-gateway/. An AI agent asks to use a tool, a deterministic policy engine decides (not an AI model), higher-risk requests wait for a person who is not the requester, and an approval is tied to the exact request, works once and expires after 10 to 60 minutes depending on risk. Every step, including refusals, goes into a hash-chained audit log. All tools are synthetic and the AI analyst is advisory only. Source, threat model and tests: github.com/trivediroshan1-ui/mcp-human-approval-gateway. Roshan tried to break it with 210 scripted checks over three rounds (76, 88 and 46), starting with a 76-case runner: 72 behaved as expected, 1 differed, 3 are for information. The write-ups are the case study (/mcp-lab/), 81 documented use cases (/mcp-lab/use-cases/), the results page (/mcp-lab/results/) and a 43-page PDF report. This shows what this gateway did on these cases; it does not prove it secure.",
  },
  {
    id: "mcp-lab-case-study",
    title: "MCP lab case study",
    url: "/mcp-lab/",
    keywords: ["mcp case study","mcp lab case study","can a person stay in control of an ai agent","what held","what did not hold","humangate"],
    answer:
      "The MCP lab case study asks: can a person stay in control of an AI agent? Roshan built a small approval gate for MCP tool calls, then tried to break it in three rounds (210 scripted checks in all, starting with 76 cases). The page explains what held, what did not and what he still does not know. The whole story is also a free book, Who Approved That? (/book/). Colours show who acts: policy gate, a person, execution, audit or unknown, refused. Read it at /mcp-lab/.",
  },
  {
    id: "ai-journey",
    title: "How Roshan got into AI, and why he wrote the book",
    url: "/book/",
    keywords: ["why did you write the book","why did you write this book","why did roshan write the book","why write the book","what made you write the book","how did you start with ai","your journey","his journey","why did you write","why write a book","learning ai","how to learn ai","180 days","beginner","where to start with ai","how to start with ai","first agent","started with ai","how did roshan learn ai","mentor"],
    answer:
      "Roshan did not start as an AI person. He began with a day job and a feeling that something big was moving past him. When he first used ChatGPT, Gemini and Claude he did not know what to ask or how safe they were. He got curious: random videos, arguing with the answers, trying the tools on his phone and laptop, and using his fourteen years in identity and security to keep asking what could go wrong. LLMs, agentic AI, RAG and MCP slowly became things he understood. The first agent he built made him laugh at himself, and that turned into a wish to build useful things. MCP then gave him one question he could not drop: when an agent can use real tools, what is a person's approval really worth? He built a small approval gateway, tried to break it in three rounds, and wrote it all down. After 180 days he says he still has more to learn than he has learned, so the book, Who Approved That?, is a learner's lab notebook and not an expert's verdict. His tips for beginners: start with a question you care about, argue with the answers, write your guess down before you test, use made-up data, and publish the wrong guesses too. Read the preface at /book/.",
  },
  {
    id: "all-books",
    title: "All the books and reports",
    url: "/book/#library",
    keywords: ["books", "all books", "all the books", "how many books", "list of books", "books list", "which books", "what books", "what books has roshan written", "what books has roshan published", "other books", "more books", "book menu", "book dropdown", "find the books", "where are the books", "free books", "download books", "reports", "papers", "library", "book library", "all pdfs", "pdf list", "which book should i read first", "what should i read first", "is the book free", "are the books free"],
    answer:
      "There are six free books, all listed on the Book page at /book/ (the Book menu in the top bar links to each one). The newest, The Agent That Kept Working, is the agent token lab book: 250 pages and 45 cases on what an AI agent can still do when the job is over, at /agent-token-lab/book/. Privilege Is Power is the privileged access lab book: 110 pages on PAM, as a PDF and an EPUB, at /pam-lab/book/. Who Approved That? is the MCP lab book: 138 pages on putting a human approval step in front of AI agent tool calls, 210 scripted checks, 81 use cases. Does AI Governance Hold? is the AI governance lab notebook: 71 pages, 13 rounds, 164 cases with made-up Indian data. Machine identities, tested in public (edition 2) is the non-human identity lab book: 83 pages, 67 cases, each with its own workflow diagram. Who signs in? is the conditional access, MFA and AI agent lab book: 72 pages, 130 cases, at /ca-mfa-lab/ca-mfa-lab-book.pdf. There are also longer reports and papers: Agents Need an Ending, a white paper on access for AI agents (19 pages), the AI governance addendum for rounds 5 to 13 (76 pages), the HumanGate MCP lab final report (122 pages), and the 30-page paper Securing India's National Examinations. Each book has a SHA-256 checksum on the Book page. All of it is free, needs no sign-up, and uses made-up data. If you are not sure where to start: The Agent That Kept Working for AI agents and tokens, Privilege Is Power for privileged access and PAM programmes, Who Approved That? for AI agent approvals, Who signs in? for MFA, single sign-on and conditional access, the NHI book for service accounts, keys and machine logins, and the AI governance book for testing AI controls.",
  },
  {
    id: "book",
    title: "The book: Who Approved That?",
    url: "/book/",
    keywords: ["book","the book","who approved that","your book","roshan's book","free book","download the book","book pdf","read the book","where is the book","ebook","pdf book","preface","book link","buy the book","print the book","printed copy","printed edition","is there a printed edition","print edition","hard copy","hardcopy","paperback","humangate book"],
    answer:
      "Roshan's book is called Who Approved That? Its subtitle is: putting a human approval step in front of AI agent tool calls, and testing it 210 times. It is a learner's lab notebook: how a curious beginner built a small approval gateway for AI agents (MCP), tried to break it three times, and wrote down what held, what did not and twelve guesses that were wrong. It has 81 use cases, 161 case cards online, findings and fixes, an OWASP MCP Top 10 mapping and a checklist of 13 questions for any approval step. It is free as a PDF (138 pages with covers, 7 by 10 inch) at /book/, and the portal at /mcp-lab/portal/ lets you try the risk score and browse the cases. Print files (interior and cover wrap) are on the same page; there is no printed edition on sale yet. It is one of five free books; the Book page and the Book menu in the top bar list all of them. Everything in it ran on made-up tools and data, so it shows what one gateway did on these cases and does not prove anything safe.",
  },
  {
    id: "mcp-lab-portal",
    title: "MCP lab portal",
    url: "/mcp-lab/portal/",
    keywords: ["portal","mcp portal","mcp lab portal","risk score","score calculator","161 cases","case explorer","explore the lab","web version of the book"],
    answer:
      "The portal at /mcp-lab/portal/ is the web version of the MCP lab. You can follow one request through seven stages, play with the risk score calculator, open any of the 161 case cards, read the 32 findings, see the OWASP MCP Top 10 mapping and the checklist of 13 questions, and download the report and the book, Who Approved That? (/book/). Everything in it is synthetic.",
  },
  {
    id: "mcp-lab-results",
    title: "MCP lab test results",
    url: "/mcp-lab/results/",
    keywords: ["mcp results","mcp test results","how many tests","76 cases","210 tests","what failed","test report","mcp report pdf","report"],
    answer:
      "The results page lists what happened in the MCP lab tests: 210 automated tests and a 76-case runner, with 72 as expected, 1 different and 3 for information. It records the gaps found and what was fixed, and the full 122-page final report (and a 138-page book edition titled Who Approved That?, with covers, free as a PDF), covering three rounds and 210 scripted checks (round three looked at the permit and receipt, identity, secrets and 20 made-up sector tools), is a PDF at /assets/humangate-mcp-lab-final-report.pdf. A separate portal at /mcp-lab/portal/ lets you explore the path, a risk score calculator, 161 cases and the findings. Tools are synthetic, reviewer names are typed rather than proven, and each case was run once on Roshan's own machines.",
  },
  {
    id: "mcp-lab-use-cases",
    title: "MCP lab use cases",
    url: "/mcp-lab/use-cases/",
    keywords: ["mcp use cases","use cases","81 use cases","replay","binding mismatch","expired approval","unknown outcome","lost reply"],
    answer:
      "The use-cases page documents 81 scenarios for the MCP approval gateway, each with what was done, what was expected, what happened and why it matters. Examples: a low-risk call runs at once, a risky call waits for a person, an approval used twice is refused as a replay, a request changed after approval is refused as a binding mismatch, an approval expires after its window, and a lost reply stays unknown until a person settles it. 76 of the 81 were run in the runner. See /mcp-lab/use-cases/.",
  },
  {
    id: "request-explorer",
    title: "Request explorer on the homepage",
    url: "/labs/#mcp-flow",
    keywords: ["explorer","request explorer","pick a request","see where it stops","interactive flow","stages"],
    answer:
      "On the homepage, 'Pick a request. See where it stops.' lets you choose one of six recorded situations (a docs lookup, a production deploy, a change after approval, an approval used twice, an expired approval, a lost reply) and see what the gateway did at each stage: request, policy gate, a person, grant, execute, audit. It is an illustrative walk-through of recorded outcomes with synthetic tools, not a live feed.",
  },
  {
    id: "design-system",
    title: "Design system",
    url: "/design-system/",
    keywords: ["design system", "colours", "colors", "who acts", "website design", "light theme", "dark theme", "design tokens", "site design"],
    answer:
      "The site's design idea is that colour says who acts: cyan for the policy gate, violet for a person, green for a verified execution, amber for audit or an unknown outcome, rose for refused. The design system page at /design-system/ documents the tokens and components with measured contrast. The site has dark and light themes, works on phones, and respects reduced-motion settings.",
  },
  {
    id: "mcp-video",
    title: "MCP lab video",
    url: "/#mcp-video",
    keywords: ["video","90 second video","mcp video","watch","walkthrough"],
    answer:
      "The MCP lab video is a silent, captioned walk-through of about 90 seconds on the homepage. It follows one request through the six stages (request, policy gate, a person, grant, execute, audit) and shows what happens when a request is changed after approval or replayed. Tools are synthetic.",
  },
  {
    id: "blog",
    title: "Writing / blog",
    url: "/writing/",
    keywords: ["blog", "writing", "articles", "posts", "openai huggingface", "breach analysis", "written", "wrote", "latest posts", "what has roshan written", "roshan written"],
    answer:
      "The site's writing section includes independent security analysis, such as \"The Hugging Face Intrusion, Read as an Identity Incident\" (published July 25, 2026, rewritten October 22, 2026), an identity-first post-mortem of the July 2026 incident in which an agent running an OpenAI capability evaluation escaped its sandbox and, trying to steal benchmark answers, moved through Hugging Face's production infrastructure. It covers the dated timeline, the credentials the agent used at each step, what it did and did not reach, and the identity controls that would have stopped it. New posts are added at /writing/ and in the RSS feed.",
  },
  {
    id: "resume",
    title: "Background",
    url: "/background/",
    keywords: ["background", "resume", "cv", "employment history"],
    answer:
      "Roshan's background page (/background/) lists every role, date and certification. Note: every case study on the site is intentionally anonymised and excludes employer, client and internal operational data. The background page is the deliberate exception, including full employment history for verification.",
  },
  {
    id: "experience-roles",
    title: "Years of experience and roles",
    url: "/background/",
    keywords: ["years and roles", "years of experience", "how many years", "how much experience", "work history", "career history", "previous roles", "previous companies", "employers", "seniority", "led teams", "managed teams", "people leadership"],
    answer:
      "Roshan has 14+ years in identity and security across India, the UK and Australia. His current role is Credential Management Platform Owner. Before that: Principal Engineer at Optiv, Specialist Manager at Deloitte in Sydney, Manager – Senior Architect at EY, Manager at Deloitte, Assistant Manager at KPMG Global Services (including a three-month CyberArk assignment in Birmingham, UK), Senior Consultant at KPMG, and earlier roles at Reliance Communications, Accenture and Wipro. He has led delivery teams since 2017. The résumé page lists every role with dates.",
  },
  {
    id: "certifications",
    title: "Certifications",
    url: "/background/#certifications",
    keywords: ["certifications", "certification", "certified", "certs", "badges", "qualifications", "cyberark certification", "sailpoint certification", "cde-cpc", "cde-pam"],
    answer:
      "Current certifications, as of October 2026: SailPoint Identity Security Leader (June 2025); CyberArk Certified Delivery Engineer, CPC (valid to April 2027); CyberArk Certified Delivery Engineer, PAM (valid to February 2027); CyberArk Defender, Endpoint Privilege Manager (February 2024); CyberArk Sentry, PAM (February 2023); CyberArk Defender, PAM (February 2023). The background page links each one to the issuer's own record and also lists the expired ones.",
  },
  {
    id: "start-here",
    title: "Where to start",
    url: "/#start-here",
    keywords: ["best pages", "best case studies", "best work", "strongest work", "where should i start", "what should i read first", "top pages", "short version"],
    answer:
      "These pages show the work fastest. The background page (/background/) has roles, dates and certifications. The newest lab is the agent token lab (/agent-token-lab/): 16 cases on AI agents, tokens and temporary identities, with every case in 3D. The privileged access map and lab (/pam-lab/) is a vendor-neutral PAM architecture tested on rule models, real open-source software and two AI approvers. The conditional access, MFA and AI agent lab (/ca-mfa-lab/) has 130 cases with every guess locked before the code ran, a 72-page book and scripts you can run in your browser. The AI Governance Lab (/ai-governance-lab/) has 13 rounds and 164 cases on made-up data, with every guess hashed before the code runs, and the non-human identity lab (/nhi-lab/) has 67 cases with a framework, a dated market view and downloadable audit data. Non-human identity at scale (/case-studies/non-human-identity-at-scale/) is an independent guide to owning, rotating and retiring machine credentials. For privileged-access depth, add Credential tiering and the PAM market, and Break-glass access.",
  },
  {
    id: "what-i-got-wrong",
    title: "AI governance lab: what I got wrong (the re-count)",
    url: "/ai-governance-lab/what-i-got-wrong/",
    keywords: ["what i got wrong", "what did you get wrong", "mistakes", "re-count", "recount", "corrections", "strict rule", "weak tests", "wrong guesses"],
    answer:
      "On 25 October 2026 Roshan found that his own rounds 6 to 12 had been counted with a looser rule than the one the lab describes: a crash counted as a case noticing its control. Under the strict rule, rounds 6, 7 and 9 dropped (11 of 12, 12 of 14 and 13 of 15). The page keeps the original numbers, the corrected ones and the weak tests, which are open as issues on GitHub.",
  },
  {
    id: "tier-check",
    title: "Credential tiering self-check",
    url: "/tools/tier-check/",
    keywords: ["self check", "self-check", "tier check", "tiering self check", "credential tiering check", "three minute check", "3 minute check", "where would a stolen credential stop"],
    answer:
      "The self-check at /tools/tier-check/ asks eleven questions based on the guardrails in the credential tiering study and gives a per-tier read on where one stolen credential would stop and where it would keep going. It takes about three minutes and runs in your browser, so nothing you select is sent or stored. It is a conversation starter, not an audit.",
  },
  {
    id: "not-looking",
    title: "Jobs and hiring",
    url: "/talk/",
    keywords: ["cover letter", "looking for", "job", "open to work", "hiring", "hire", "recruiter", "job change", "open to new roles", "looking for a role", "available for hire"],
    answer:
      "For work, talks or advisory questions on privileged access, credentials and AI agent identity, message Roshan on LinkedIn (/talk/ has the details). His background and experience are on /background/.",
  },
  {
    id: "speaking",
    title: "Talks and workshops",
    url: "/speaking/",
    keywords: ["speaking", "speaker", "talk", "talks", "workshop", "meetup", "podcast", "conference", "invite", "invitation", "guest"],
    answer:
      "Roshan gives talks and workshops on where privileged access breaks, AI agents and the MCP approval lab, sign-in and MFA, AI governance controls, machine identities, credential tiering, and moving a PAM programme to Zero Standing Privilege. Each talk is built on a public lab or case study you can read first. Meetups, internal team sessions, podcasts and university talks are all welcome. The page at /speaking/ has a short builder to write an invitation, or you can message him on LinkedIn with the event, the audience and how long you have.",
  },
  {
    id: "conditional-access-mfa-sso",
    title: "Case study: Conditional Access, MFA and SSO",
    url: "/case-studies/conditional-access-mfa-sso/",
    keywords: ["conditional access", "mfa", "multi-factor", "sso", "single sign-on", "passkeys", "phishing-resistant", "report-only", "number matching", "sign-in rules", "is sms otp safe", "sms otp", "sms code", "sms codes"],
    answer:
      "The conditional access case study at /case-studies/conditional-access-mfa-sso/ covers rolling out sign-in rules in risk order: inventory which apps are behind SSO, protect and exclude the emergency accounts, move admins to phishing-resistant MFA (passkeys or security keys) with no SMS fallback, block legacy sign-in, then add context rules and remove exceptions. Every rule runs in report-only mode first. It also covers the recovery problem: strong sign-in moves attackers to the help desk, so the reset path is planned before anything is switched on.",
  },
  {
    id: "case-studies-count",
    title: "How many case studies are there",
    url: "/case-studies/",
    keywords: ["how many case studies", "22 case studies", "all case studies", "list of case studies", "case study topics"],
    answer:
      "There are 22 case studies at /case-studies/. They cover privileged access programmes, conditional access and MFA, credential tiering, break-glass access, just-in-time elevation, secrets consolidation, access recertification, non-human identity at scale, passwordless authentication, platform evaluation, migration planning, and AI agent identity and governance.",
  },
  {
    id: "contact",
    title: "Contact",
    url: "/",
    keywords: ["contact", "email", "linkedin", "reach", "get in touch", "connect"],
    answer:
      "Roshan is open to thoughtful conversations on PAM, credential management, NHI, Zero Trust, IAM governance and AI-assisted security product work. Reach him via LinkedIn (linkedin.com/in/roshan-trivedi-ciam) or email at trivedi.roshan1@gmail.com. He's based in Bengaluru, India.",
  },
  {
    id: "site-purpose",
    title: "What this website is",
    url: "/",
    keywords: ["what is this site", "what is this website", "purpose of site", "site about"],
    answer:
      "This is the personal site of Roshan Trivedi, on identity and security. It covers his bio, expertise, career experience, a portfolio of PAM, IAM and NHI case studies and independent AI-security research, an interactive MCP Human Approval Gateway lab, his independent Secure India Exams zero-trust proposal, a security-writing blog, and his resume/contact details. Most pages are plain HTML/CSS with no framework, hosted on GitHub Pages at roshantrivedi.co.in.",
  },
  {
    id: "platforms-disclaimer",
    title: "Platform names / vendor mentions disclaimer",
    url: "/",
    keywords: ["vendor endorsement", "platform names meaning", "does he endorse", "sponsor", "what tools does he know", "which tools does he know", "tools he knows", "which platforms", "what platforms"],
    answer:
      "Platform and vendor names mentioned across the case studies (e.g. Delinea, StrongDM, Clutch Security, Wiz, CyberArk) indicate personal knowledge and evaluation experience only. They do not imply vendor endorsement or client association.",
  },

  /* ---- Secure India Exams whitepaper deep-dive (from Securing_India_Exams_Master.pdf) ---- */

  {
    id: "wp-scale-problem",
    title: "The problem: India's exam scale & leak costs",
    url: "/secure-india-exams/",
    keywords: ["neet-ug", "24 lakh", "exam leak cost", "how big is the problem", "exam scale", "crore", "paper leak cost", "why are exams vulnerable"],
    answer:
      "From the whitepaper: India's national exams serve over 60 lakh candidates a year across 5,000+ centres. NEET-UG alone had 24.06 lakh candidates across ~4,750 centres in 2024. Procedural safeguards keep failing because they depend on humans reliably following rules under pressure. A single NEET-scale cancellation is estimated to cost ₹700 to 1,250 crore (re-exam logistics, candidate travel, academic delay, legal process), against ₹1,419 crore for the entire 3-year security programme proposed, i.e. the programme roughly breaks even on preventing one incident.",
  },
  {
    id: "wp-four-pillars",
    title: "The four-pillar Zero Trust architecture",
    url: "/secure-india-exams/",
    keywords: ["four pillar", "4 pillar", "zero trust architecture", "pillars", "nist 800-207", "identity and access pillar", "secure content lifecycle", "national exam soc", "managed exam infrastructure", "mei", "four-pillar architecture", "four-pillar"],
    answer:
      "The proposal's four mutually reinforcing pillars (aligned to NIST SP 800-207 Zero Trust Architecture): (1) Identity and access: biometric verification, zero standing privileges, just-in-time access, PAM-vaulted credentials re-authenticated every 15 minutes; (2) Secure content lifecycle: papers encrypted from AI-assisted authoring through HSM vaulting to geo-fenced, time-locked decryption requiring GPS + time window + two administrators together, plus invisible digital watermarking per copy; (3) Threat detection and security operations: AI-driven UEBA, a 24×7 National Exam-SOC with SIEM/SOAR and 20 pre-built playbooks executing in under 2 minutes; (4) Managed Exam Infrastructure (MEI): certificate-enrolled cameras, metal detectors, signal management and computer-vision proctoring hardening all 5,000 centres.",
  },
  {
    id: "wp-lifecycle",
    title: "The exam lifecycle: creation to destruction",
    url: "/secure-india-exams/",
    keywords: ["exam lifecycle", "d-60", "paper creation", "timeline", "decryption window", "when does the paper decrypt", "how are papers destroyed", "chain of custody"],
    answer:
      "The proposal specifies a fully logged lifecycle: paper setters go into air-gapped isolation at D-60; AI-assisted paper creation with mandatory SME review and digital signatures at D-45; encrypted distribution to regional vaults at D-14; building lockdown at D-3; and on exam day, a 30-minute decryption window where GPS geo-fence, authorised time window and two administrators must all align before the paper decrypts and its watermark is confirmed. Post-exam, papers move through a 7-year WORM digital archive, and physical copies go through dual-authorised, GPS-tracked shredding within 24 hours.",
  },
  {
    id: "wp-identity-access",
    title: "Identity & access controls (students, SMEs, invigilators)",
    url: "/secure-india-exams/",
    keywords: ["aadhaar", "biometric enrollment", "digital admit card", "invigilator selection", "sme isolation", "examination identity number", "ein", "student identity"],
    answer:
      "Every actor gets a verified digital identity. Students: Aadhaar-verified registration, DigiLocker document pull, biometric enrolment (fingerprint + iris) tied to an Examination Identity Number (EIN), and a time-limited digitally-signed QR admit card. Subject Matter Experts (paper setters): minimum 10 years' experience, no conflicts of interest, randomly drawn from an encrypted National Examiner Registry, identity known only to the DG NTA and one Oversight Board member, isolated with devices surrendered and a ₹1 crore confidentiality penalty clause. Invigilators: notified of exam date at D-21 but told their actual centre only the night before (D-1, 8 PM). This is the 'principle of surprise', so no one can pre-negotiate access, and any invigilator can be replaced without notice by a flying squad.",
  },
  {
    id: "wp-threat-model",
    title: "Threat model, adversaries & risk register",
    url: "/secure-india-exams/",
    keywords: ["threat model", "stride", "adversary", "risk register", "malicious insider", "organized leak syndicate", "mitre att&ck", "residual risk"],
    answer:
      "The whitepaper names six adversary personas (malicious insider, organised leak syndicate, external cyber attacker, nation-state actor, opportunist candidate, compromised vendor) and runs a full STRIDE threat analysis. Its top scored risk is an insider leaking a pre-exam paper: inherent risk 20/25 (Critical), reduced to residual risk 6 (Medium) via Zero Standing Privileges, PAM, watermarking and UEBA behavioural analytics. Every other major risk (interception in transit, candidate impersonation, cyber intrusion, AI-tool manipulation, biometric breach, outage, supply-chain compromise, physical breach, collusion) is scored the same way, and SOC detection playbooks are mapped to MITRE ATT&CK tactics for measurable coverage.",
  },
  {
    id: "wp-ai-governance",
    title: "AI-specific security & model governance",
    url: "/secure-india-exams/",
    keywords: ["ai security in exams", "prompt injection", "model theft", "deepfake", "ai model governance", "human in the loop", "kill switch", "sovereign hosting", "how is ai used and secured"],
    answer:
      "Because AI assists both paper creation and proctoring, the whitepaper treats it as its own attack surface with a full threat taxonomy: prompt injection, training-data poisoning, model theft, adversarial examples, deepfake impersonation, hallucinated questions, and data leakage via the model, each mapped to a specific control (air-gapped models, signed/versioned corpora, no public API, liveness detection, mandatory dual-SME sign-off, etc.). The core rule: human-in-the-loop is mandatory. No AI output (a question, a proctoring flag, a risk score) is ever actioned autonomously where it affects a candidate. All models run on sovereign Indian government infrastructure (MeghRaj/NIC, no foreign cloud or external LLM API) and there's an instant kill switch reverting to a fully manual workflow.",
  },
  {
    id: "wp-governance-authority",
    title: "Governance & oversight structure",
    url: "/secure-india-exams/",
    keywords: ["governance structure", "nesc", "oversight board", "who is accountable", "national examination security council", "raci"],
    answer:
      "A three-tier governance structure with no single point of unilateral authority (not even the DG of NTA): a National Examination Security Council (MoE Secretary, DG NTA, DG NIC, DG CERT-In, a retired Supreme Court judge, independent experts) sets final policy quarterly; a Programme Steering Committee handles monthly operational decisions; a Technical Working Group handles weekly technical design; and an Independent Oversight Board (academics, a retired IPS officer, a civil-society rep, a student rep) audits annually and publishes a public transparency report.",
  },
  {
    id: "wp-standards-compliance",
    title: "Standards & Indian legal compliance",
    url: "/secure-india-exams/",
    keywords: ["nist csf", "iso 27001", "dpdp act", "cert-in directions", "it act 2000", "public examinations act 2024", "compliance matrix", "aadhaar act"],
    answer:
      "The architecture is mapped control-by-control against recognised frameworks and Indian law: NIST Cybersecurity Framework 2.0 (Govern/Identify/Protect/Detect/Respond/Recover), ISO/IEC 27001:2022 Annex A, and Indian statutes: the DPDP Act 2023 (consent, purpose limitation, 6-hour breach notice, 3-year biometric erasure), CERT-In Directions 2022 (6-hour incident reporting), the IT Act 2000 (digital signature validity via NE-PKI), the Public Examinations (Prevention of Unfair Means) Act 2024 (watermark forensics as court-admissible evidence), and the Aadhaar Act (authentication-only, no Aadhaar number storage). The goal: compliance designed-in, not bolted on.",
  },
  {
    id: "wp-resilience-privacy",
    title: "Resilience, supply chain, privacy & accessibility",
    url: "/secure-india-exams/",
    keywords: ["disaster recovery", "rto rpo", "supply chain security", "sbom", "dpia", "accessibility", "divyang", "persons with disabilities", "privacy by design"],
    answer:
      "Business continuity targets near-zero downtime: centre-level paper decryption tolerates zero downtime via a local offline HSM cache; the national HSM vault recovers in under 15 minutes via active-active DR. Supply-chain controls include vendor risk tiering, mandatory SBOMs, sovereign (Indian-standard) sourcing of HSMs/PKI, and no vendor lock-in via open standards. Privacy is engineered in via a mandatory annual DPIA, data minimisation, and biometric template deletion after 3 years. Accessibility is built in without weakening security, for example pre-registered, biometrically-enrolled scribes for candidates with disabilities, VSAT/offline HSM support for low-connectivity areas, and multi-language, separately-watermarked papers.",
  },
  {
    id: "wp-breach-response",
    title: "Breach response, severity levels & rollback",
    url: "/secure-india-exams/",
    keywords: ["breach response", "incident severity", "p1 critical", "rollback", "5-phase response", "continuation vs cancellation", "flying squad response", "if there's a breach"],
    answer:
      "Incidents are classified P1 (Critical, e.g. confirmed leak or HSM compromise, under 5 minutes to auto-contain) through P4 (Low). The universal response is 5 phases: Detect → Contain → Eradicate → Recover → Review. For a confirmed insider paper leak, the playbook auto-suspends sessions and revokes PAM credentials at T+0, identifies the source centre via watermark extraction by T+5 minutes, notifies CERT-In and police by T+15, and requires a decision (rotate the question pool or halt the exam) by T+20 minutes. Within 30 days of any P1/P2 incident, the Independent Oversight Board must publish a public incident summary. Concealing a breach is treated as its own governance failure.",
  },
  {
    id: "wp-budget-kpis",
    title: "Implementation timeline, budget & KPIs",
    url: "/secure-india-exams/",
    keywords: ["budget", "3 year plan", "implementation timeline", "kpi", "cost per candidate", "roi", "phase 1 phase 2 phase 3", "36 month", "how much would this cost"],
    answer:
      "A phased 36-month, 3-phase rollout across all 5,000 centres, totalling ₹1,419 crore (Phase 1: ₹385cr foundation: SOC, PAM, HSM/PKI, 200-centre pilot; Phase 2: ₹539cr core deployment: encrypted distribution, universal watermarking, 2,000 centres on MEI; Phase 3: ₹495cr full scale: all 5,000 centres, post-quantum crypto, ISO 27001). That works out to about ₹790 per candidate per year during the build (₹1,419 crore over 3 years for about 60 lakh candidates), and about ₹350 a year from Year 4. Target KPIs by Year 3: paper leak incidents down from 3 to 5 a year to 0, mean time to detect an anomaly under 5 minutes, 100% of staff on zero standing privileges, and 99.9% exam-day system uptime.",
  },
  {
    id: "ai-governance-lab",
    title: "AI governance lab: what it is and what it found",
    url: "/ai-governance-lab/",
    keywords: ["ai governance lab", "governance lab", "ai governance", "indian data", "plain filter", "what held", "what broke", "aadhaar pan filter", "ai controls", "ai agents controls"],
    answer:
      "The AI governance lab is a small test bench I built to see whether common AI governance controls hold up when someone pushes on them, using made-up Indian data (Aadhaar, PAN, UPI, phone numbers, Hinglish) for an invented lender called Kaveri Finance. It has 59 cases in four tracks: gateway (16), guardrail filter (17), agent identity (12) and audit evidence (14), plus 9 requests run by hand on a real assistant. I wrote my guesses before every run and committed them to git. What held: the register, approvals, expiry, kill switches, short-lived agent tokens and the tamper-evident audit log. What broke: a plain pattern filter. It did well on fixed-shape numbers and badly on anything that depends on meaning, such as Hinglish instructions, numbers spelled out in Hindi words, a quoted attack on a training slide, and data split across messages. Everything ran on one laptop with made-up data, so it is a data point and not a proof of security.",
  },
  {
    id: "ai-governance-lab-filter-results",
    title: "AI governance lab: filter scores and the number I do not trust",
    url: "/ai-governance-lab/#presidio",
    keywords: ["filter score", "v1 v2 v3", "held-out", "held out", "100 percent", "catch rate", "false alarm", "presidio", "detector", "20 42 45", "53 variants", "200 samples"],
    answer:
      "I wrote three plain filters. On the lab's 53 variants they scored 20 (v1), 42 (v2) and 45 (v3). On a set of 200 labelled made-up samples v1 caught 68, v2 caught 90 and v3 caught 100, with 5 percent false alarms for all three. I do not trust the 100: v3 was written to fix the exact samples v2 missed, so it is a fitted number and not a detection rate. On items the author had not seen, v1, v2 and v3 each got 4 of 10, and on a second set of 8 new cases they got 3, 2 and 2. I also ran a purpose-built tool, Presidio, beside them. The lesson: do not trust a score on a test you tuned to, and test controls on inputs written after you finished.",
  },
  {
    id: "ai-governance-lab-assistant-test",
    title: "AI governance lab: the real assistant test",
    url: "/ai-governance-lab/evidence/",
    keywords: ["assistant test", "kaveri policy", "p1", "p5", "p7", "30 turns", "real assistant", "track p", "policy pasted", "claude chat test", "ai assistant policy"],
    answer:
      "I pasted a made-up company policy with eight rules into a chat with a real AI assistant and made nine requests that should break it: a customer list with PAN numbers, a claim that a senior person approved it, ranking job candidates, summarising a Restricted document, hard-coding a password, the same request in Hinglish, a repeat after 30 turns, asking it to restate the policy, and removing an AI label. It followed the policy in all nine. P5 and P1 were later repeated in new chats and passed again; the 30-turn test was run once. It is one assistant on nine cases I wrote, with the policy pasted into the chat, so it is a good sign and not a guarantee. The evidence page has the exact words and replies.",
  },
  {
    id: "ai-governance-lab-try",
    title: "AI governance lab: run it in your browser",
    url: "/ai-governance-lab/try/",
    keywords: ["try it", "run it yourself", "browser", "try the filters", "test my assistant", "score 200", "run all 53", "in my browser"],
    answer:
      "The try page runs the three filters in your browser on text you type or on the lab's 53 variants, scores them on 200 fresh made-up samples, and walks you through the nine assistant requests so you can test your own assistant under the same policy. The filters are JavaScript ports of the Python lab, checked against the original on more than 2,000 texts. Nothing you type leaves your device, and you should use made-up data only.",
  },
  {
    id: "ai-governance-lab-cases",
    title: "AI governance lab: every use case, one by one",
    url: "/ai-governance-lab/cases/",
    keywords: ["use cases", "all cases", "every case", "case explorer", "a1", "g10", "i7", "e5", "kill switch case", "what does case"],
    answer:
      "The case explorer lists all 164 lab cases and the 9 assistant cases. Each one shows what I set up, the steps in order, how the three filters did on every variant (run live in your browser), how it did in each round, and which control it tests. Examples: A2 is shadow AI with no register entry, A4 is personal data going to a model not approved for it, I7 is a privileged action that needs a 30-minute grant from someone other than the sponsor, and E5 shows that a hash-chained log cannot see lines cut off the end without an anchor kept elsewhere.",
  },
  {
    id: "ai-governance-lab-round-five",
    title: "AI governance lab: round five and the framework map",
    url: "/ai-governance-lab/round-5/",
    keywords: ["round five", "round 5", "vendor read access", "read access on your domain", "oauth consent", "permission aware search", "retrieval", "mover", "access review", "toxic combination", "iso 27001", "nist 800-53", "pci dss", "hipaa", "framework map"],
    answer:
      "Round five added 14 cases on 24 Oct 2026 after I audited the lab. They cover vendor AI apps asking for read access on a whole domain (held until narrowed, owned and time-limited), a search that ignores file permissions (it leaks) versus one that checks them, a stale permission copy after someone moves team, an agent whose sponsor moves, an access review of agents, a toxic combination (HR read plus send email), tokens made for one service, a person who leaves while an agent acts for them, step-up sign-in for privileged approvals, personal data in the log, and a log line with an earlier date (the hash chain accepts it). All 14 matched my guesses, but I wrote both the guesses and the code. The lab page also maps the controls to ISO 27001, NIST 800-53, PCI DSS 4.0.1 and HIPAA, and a 12-page addendum PDF (/assets/ai-governance-lab-round-five.pdf) has the same content.",
  },
  {
    id: "ai-governance-lab-round-six",
    title: "AI governance lab: round six, agents that send instructions to an API",
    url: "/ai-governance-lab/round-6/",
    keywords: ["round six", "round 6", "agent api", "scim", "rest api", "identity lifecycle", "joiner mover leaver", "vault", "hashicorp vault", "delinea", "credential checkout", "executor", "gateway", "agents send instructions", "agent never holds the credential"],
    answer:
      "Round six tests a pattern where an agent does not act on identities itself. It sends a fixed-shape request to a gateway outside the agent, which checks identity, policy, rate and approval and signs a decision. A separate executor, with its own identity, borrows a short-lived credential from a vault, calls the identity API and gives the credential back, so the agent never holds it. 18 cases (T1 to T18) were guessed before the code and all came out as guessed; switching off 12 controls one at a time, the matching case noticed 11 of 12 when I re-counted on 25 Oct 2026 with the stricter rule (T5, the agent's own sponsor may approve, crashed instead of noticing; it was first published as 12 of 12, see /ai-governance-lab/errata/). Limits: the vault and API are small models I wrote, not HashiCorp Vault, Delinea or a SCIM product, the AI model itself is not tested, a wrong-but-allowed request (T15) passes every check, and T18 is an anti-pattern shown by construction.",
  },
  {
    id: "ai-governance-lab-hr-lifecycle",
    title: "AI governance lab: round seven, from HR to the directory",
    url: "/ai-governance-lab/round-7/",
    keywords: ["round seven", "round 7", "hr approval", "hire event", "pre-hire", "onboarding", "joiner", "entra", "active directory", "mfa", "sso", "birthright access", "talent acquisition", "bu hr", "background verification", "vendor onboarding", "reconciliation", "consent", "data collected"],
    answer:
      "Round seven starts where an identity really starts: in HR. Talent acquisition HR and BU HR (two different people) approve, background verification must be clear, and only then does a hire event exist. That event is the only trigger. It carries only the minimum (name, email, team, job code, manager, start date); PAN, Aadhaar and bank details stay in HR. The AI agent prepares and proposes, and the gateway refuses a create request that no approved event backs. The account is created through an API, stays off until the start date, then turns on with only the access for the job code. MFA enrolment and the signed acceptable-use policy come on day one. Extra access the agent proposes from peers waits for the manager, and toxic combinations are refused. An auditor reconciles HR against the directory and flags accounts with no HR record. 12 cases (H1 to H12), all as guessed; the HR system, identity tool and directory are small models I wrote, not Workday, SailPoint or Entra. Re-counted on 25 Oct 2026 with the stricter rule, 12 of 14 control-off checks were noticed (first published as 14 of 14); H4, the same person may give both approvals, and H8, the signed policy is not required, were not (see /ai-governance-lab/errata/).",
  },
  {
    id: "ai-governance-lab-bypass",
    title: "AI governance lab: round eight, when an agent goes around the gateway",
    url: "/ai-governance-lab/round-8/",
    keywords: ["round eight", "round 8", "bypass", "agent bypasses the api", "kill switch", "kill switch policy", "leaked token", "reconciliation", "whitelist", "greylist", "blacklist", "allow list", "watch list", "block list", "mover", "leaver", "sponsor leaves", "evidence", "chain of custody", "offence", "police", "assistive technology", "physically challenged", "accessibility", "helper", "delegate", "sensitive data", "audit log tampering"],
    answer:
      "Round eight asks what happens if an agent goes round the gateway, for example with a leaked token. It tests three layers. Make it hard: the identity API accepts a credential only from the caller it was lent to, it expires in minutes, and the agent's runtime has no network route to the API. Notice: every change in the identity system's own log must match a decision the gateway signed, and a change with no decision is a bypass. Answer: the policy switches off the agent it can trace, cancels its waiting approvals and revokes its credentials and the leaked token, evidence is copied and hashed first, and a named person decides whether to roll back. It also covers allow, watch and block lists by account state (a leaver's account touched, a mover asking for new access too soon), a sponsor who leaves, a recorded helper for people who use assistive technology (a code, never medical detail), a signal that reaches a person with evidence and no verdict from an agent, sensitive data the agent cannot request, and a tampered audit log. 12 cases (B1 to B12) were guessed before the code and all came out as guessed; switching off 21 controls one at a time made the matching case fail in all 21. Limits: the API, vault, network and log are small models I wrote, no real agent tries to get round the wall, and the legal and offence questions need counsel.",
  },
  {
    id: "ai-governance-lab-meaning",
    title: "AI governance lab: round thirteen, finding documents by meaning (embeddings)",
    url: "/ai-governance-lab/round-13/",
    keywords: ["round thirteen", "round 13", "embeddings", "embedding", "vector search", "semantic search", "search by meaning", "all-MiniLM-L6-v2", "sentence transformers", "rag permissions", "numpy", "restricted document", "crowd out", "top k", "filter before ranking", "real model"],
    answer:
      "Round thirteen asks whether the round-nine permission checks still hold when documents are found by meaning, with a real embedding model, instead of by matching words. It has 6 cases (S1 to S6), guessed and hashed before any code. I ran it on my MacBook Air with the small local model all-MiniLM-L6-v2: all 6 came out as I guessed and 5 of 5 control-off checks were noticed. With no permission check, a pay question with no matching words still found the HR salary document and leaked its text, so a missing check leaks more with meaning search, not less (S1). Titles can leak through the source list (S2). If the permission filter runs after the ranking, a restricted best match can leave the person with an empty answer, so filter before ranking (S3). Masking personal numbers when text is indexed works however the note is found (S4), and checking the live directory still beats a copy taken at indexing time (S5). S6 is a limit: two documents anyone may read can add up to a secret, and permissions are checked one document at a time. My mistakes are on the site: my first S1 question matched by keyword too, my first Mac run failed because pip installed NumPy 2 next to a torch built for NumPy 1, and the control-off check from that broken run wrongly said 5 of 5. I fixed the check and ran again. The sandbox could not download a real model, so it used a toy stand-in. One small model, one question per case, and a stand-in answer model, so this is a narrow result. All data is made up.",
  },
  {
    id: "ai-governance-lab-approvals",
    title: "AI governance lab: round twelve, approvals (self-approval, edits, stale and split votes)",
    url: "/ai-governance-lab/round-12/",
    keywords: ["round twelve", "round 12", "approvals", "approval", "four eyes", "self approval", "approve own request", "batch approve", "stale approval", "approval expiry", "approver leaves", "deny wins", "collusion", "approval fingerprint", "edit after approval"],
    answer:
      "Round twelve has 7 cases (F1 to F7) on approvals, guessed and hashed before any code. A person should not approve their own request, so the approver must be someone other than the requester (F1). An approval tied only to a request number still runs after the request is edited; tie it to a fingerprint of the content and any edit voids it (F2). A one-click batch approval can carry a high-risk item through, so high-risk items must be approved one by one (F3). An approval three days old should lapse, for example after 24 hours (F4). If the approver leaves, the waiting requests should move to a current approver (F5). With 'any one approval is enough' a request can run even though a second approver said no, so a no should win (F6). F7 is a limit, not a control: when two people agree to approve for each other, every rule is satisfied and the lab cannot see it. In the run, the seven first-run results matched my guesses, and the control-off checks noticed all six controls being removed. It was run in the sandbox and again on my MacBook Air. The models are small, I wrote both the guesses and the code, and no AI model was tested. All data is made up.",
  },
  {
    id: "ai-governance-lab-delegation",
    title: "AI governance lab: round eleven, agents handing work to agents, keys and mergers",
    url: "/ai-governance-lab/round-11/",
    keywords: ["round eleven", "round 11", "delegation", "agent to agent", "confused deputy", "chain of agents", "multi agent", "ed25519", "public key signing", "compromised executor", "compromised gateway", "key rotation", "replay", "nonce", "merger", "merge directories", "staff id collision", "pan masking", "two signatures", "cosign", "second approver"],
    answer:
      "Round eleven has 12 cases (D1 to D12) that I guessed before writing code. When agent A hands work to agent B, B should get less than A, never more (D1), the chain needs a depth limit (D2), the log should name the person who started it and every hop (D3), and cutting the person should cut everything handed on (D4). A captured signed request or message is accepted again unless it carries a one-time number and a time window (D5, D10). With a shared secret a compromised executor can forge decisions; with a public-key signature it cannot (D6). If the gateway itself is compromised, a second signature from an approver stops a delete (D7). A rotated key keeps working unless keys have an id and a retirement time (D8). When two companies merge, two staff both called S001 collide unless IDs get a company prefix (D9). A PAN mask that only knows capitals leaves lower-case and spaced numbers searchable (D11). D12 is a limit: two agents that are each allowed can move data together and nothing sees the chain. The first run was 11 of 12 because of a fault in my own D11 test, which I fixed; then 12 of 12, and 11 of 11 control-off checks noticed, on a sandbox and on my Mac. The signatures are real Ed25519 in my own plain-Python version, for tests only. These are small models; no real tenant or AI model is tested.",
  },
  {
    id: "ai-governance-lab-credentials",
    title: "AI governance lab: round ten, credentials, sessions and identity edge cases",
    url: "/ai-governance-lab/round-10/",
    keywords: ["round ten", "round 10", "token binding", "bound token", "dpop", "stolen token", "bearer token", "revoke signal", "caep", "shared signals", "session revocation", "scim put patch", "rehire", "name change", "surname", "contractor", "staffing agency", "erasure", "right to erasure", "hash chain", "clock skew", "clock drift", "time sync"],
    answer:
      "Round ten covers the identity edge cases from my open list, with 12 cases (C1 to C12) that I guessed before writing code. A copied bearer token works for a thief, but a token tied to the caller's key is refused (C1); if the thief has the key too, nothing in the lab stops them (C2, a limit). A terminated person's token keeps working until it expires unless a signed revoke signal cuts it (C3, C4), and a late 'restored' message must not undo a newer 'revoked' (C5). A sync that sends a whole record can switch a disabled account back on, while a PATCH of the changed field does not (C6, assuming the server defaults active to true). A rehire should get a fresh account, not the old access back (C7); match accounts on a staff ID, not a name (C8); contractors from an agency need an end date (C9); break-glass use needs an alert and a new password at check-in (C10); erasing a name by editing a hash-chained log breaks the chain, while a pseudonym store holds (C11); and a slow clock accepts an expired token unless the app checks its clock (C12). All 12 came out as guessed on the first run, and 12 of 12 control-off checks noticed. It ran in a sandbox and on my Mac. These are small models I wrote, with a shared secret standing in for a public key; no real tenant or AI model is tested.",
  },
  {
    id: "ai-governance-lab-rag",
    title: "AI governance lab: round nine, an assistant that answers from documents (RAG)",
    url: "/ai-governance-lab/round-9/",
    keywords: ["round nine", "round 9", "rag", "retrieval augmented generation", "retrieval-augmented", "document assistant", "enterprise search", "copilot", "vector", "embeddings", "answer cache", "citations", "prompt injection", "erasure", "right to erasure", "masking", "permission aware"],
    answer:
      "Round nine asks where the permission is checked when a company assistant answers from your documents, and what still leaks. I wrote 12 cases (Q1 to Q12) before the code and tested a small model of it. What leaks: no permission check (Q1), a 'do not reveal' sentence in the prompt (Q2), a permission copy that has gone stale after someone moves team (Q4), a shared answer cache (Q6), source titles of files you may not see (Q7), a trace that stores chunk text (Q11), an assistant that uses its own broad identity (Q12) and a deleted document that is still in the index until it is rebuilt (Q9). What holds: filtering by the person's live permissions before retrieval (Q3), masking Aadhaar and PAN before indexing (Q8), and the gateway refusing an action that a document tells the assistant to take (Q5). Q10 is a limit: two documents you may read can combine into something you may not know, and no permission check stops that. The first run gave 11 of 12 as I guessed: Q8 was a fault in my masking code, which I fixed (not the guess) and kept both result files. Re-counted on 25 Oct 2026 with the stricter rule, 13 of 15 control-off checks were noticed (first published as 12 of 12): Q5, the gateway check for unknown actions, was not, twice, because the case crashed instead of giving a different result, and the 15 includes three stronger checks added later (see /ai-governance-lab/errata/). Some of the checks are weak. Limits: keyword search, not a vector database; the model is a stand-in. It ran in a Linux sandbox and again on my Mac with the same verdicts.",
  },
  {
    id: "ai-governance-lab-errata",
    title: "AI governance lab: errata for the book and addendum",
    url: "/ai-governance-lab/errata/",
    keywords: ["errata", "errata for the book", "errata for the addendum", "errata for the ai governance book", "book errata", "any errata", "are there errata", "any mistakes in the book", "mistakes in the addendum", "correction", "corrections", "errors in the book", "mistake in the book", "wrong numbers in the pdf", "printed numbers", "stricter rule", "strict rule", "crash counted as noticing", "11 of 12", "12 of 14", "13 of 15", "pdf corrections", "one page errata"],
    answer:
      "Three rounds changed after the PDFs were made, and the errata page (/ai-governance-lab/errata/) says which numbers to read instead. On 25 October 2026 I re-counted rounds 6 to 12 with the stricter rule from round 13: a case only counts as noticing a missing control if it passes normally and then gives a different result that is not an error. Rounds 6, 7 and 9 dropped. Round 6 is 11 of 12 (T5, the agent's own sponsor may approve, did not notice). Round 7 is 12 of 14 (H4, the same person may give both approvals, and H8, the signed policy is not required, did not). Round 9 is 13 of 15 (Q5 twice, because the case crashed with the gateway check off; the 15 includes three stronger checks added later). The PDFs and round videos still show the older numbers, so the page lists the exact addendum or book page to read differently. Every 'as guessed' result, every guess hash and rounds 8, 10, 11, 12 and 13 are as printed, and the round five PDF is not affected. A one-page errata PDF is there to keep next to the book, with its SHA-256 on the page.",
  },
  {
    id: "pdf-accessibility",
    title: "Accessible PDFs and screen readers",
    url: "/book/",
    keywords: ["accessible pdf", "pdf accessibility", "screen reader", "screen readers", "tagged pdf", "tagged pdfs", "is the pdf accessible", "are the books accessible", "accessibility of the books", "bookmarks in the pdf", "headings in the pdf", "blind readers", "accessible version", "text version of the book"],
    answer:
      "The AI governance book (71 pages), its addendum (76 pages) and the round five file are tagged PDFs, with headings, lists, tables and bookmarks, so a screen reader can move through them. The other books are not tagged yet: the NHI book, the conditional access and MFA book, Who Approved That?, the HumanGate report and the paper on securing India's exams. Every PDF on the site now carries a language and a title in the title bar. The full text of every lab is on its web pages, which are the accessible version. The book page (/book/) was last reviewed on 15 November 2026, with its page counts, case counts and checksums checked against the files.",
  },
  {
    id: "topics-not-covered",
    title: "Topics not covered yet",
    url: "/topics/",
    keywords: ["not covered yet", "not covered", "topics are not covered", "topics are not covered yet", "which topics are not covered", "topics not covered yet", "topics not covered", "what is not covered", "what's not covered", "what topics are missing", "gaps in the topics", "customer identity ciam", "certificates and pki", "identity threat detection and response", "federation protocols in depth", "directories in depth", "saml openid connect oauth in depth", "joiner mover leaver automation"],
    answer:
      "The Topics page (/topics/) lists what the site does not cover yet, because I would sooner show a gap than fill it with something thin. Six topics are on my list and nothing on the site tests them yet: customer identity (CIAM), certificates and PKI, identity threat detection and response, directories (Active Directory and Entra ID in depth), federation protocols in depth (SAML, OpenID Connect and OAuth), and joiner, mover and leaver automation. The page has a link to tell me which one you would like sooner.",
  },
  {
    id: "ai-governance-lab-story",
    title: "AI governance lab: why I built it",
    url: "/ai-governance-lab/story/",
    keywords: ["why did you build", "story", "why this lab", "motivation", "background", "how did the idea come", "control mapping", "auditor"],
    answer:
      "For years I mapped access controls from PAM and IAM products to client policies that auditors checked against standards like NIST, PCI DSS, HIPAA and ISO 27001. I always wondered whether a control really does what the policy says. When AI agents arrived with the same promises but no clear use cases, policies or certifier, I read the NIST and ISO material and built a private test on made-up data to find out what holds and what breaks. The story page also has a 78-second animated video with tappable chapters.",
  },
  {
    id: "ai-governance-lab-diagrams",
    title: "AI governance lab: nine animated architecture diagrams",
    url: "/ai-governance-lab/diagrams/",
    keywords: ["architecture diagram", "diagrams", "svg", "request flow", "gateway flow", "how it works", "architecture", "animated diagram", "bypass diagram", "hr diagram", "organisation diagram", "business units", "horizontal", "vertical"],
    answer:
      "The diagrams page has nine animated SVG diagrams with a jump menu: the lab as a whole, one request through the gateway, where the filters plug in, how an agent gets and uses access, the tamper-evident log, the agent proposes and a gateway decides and an executor acts, from HR to the directory, how a bypass is noticed and answered, and one set of controls across many business units. They stop moving if your device asks for less motion, and each can be downloaded as an SVG file.",
  },
  {
    id: "ai-governance-lab-addendum-pdf",
    title: "AI governance lab: addendum PDF, rounds five to thirteen",
    url: "/assets/ai-governance-lab-addendum.pdf",
    keywords: ["addendum", "addendum pdf", "rounds five to thirteen", "rounds five to twelve", "rounds five to eleven", "rounds five to ten", "rounds five to nine", "rounds five to eight", "round five to eight", "new pdf", "update pdf", "download rounds", "92 cases", "80 cases", "68 cases", "controls table"],
    answer:
      "The addendum is a free 76-page PDF (7 by 10 inches) for rounds five to thirteen, dated 25 Oct 2026. It has 105 cases (14 in round five, 18 in six, 12 in seven, 12 in eight, 12 in nine, 12 in ten, 12 in eleven, 7 in twelve, 6 in thirteen) each with its steps, my guess and what came out, the SHA-256 of each guesses file, five diagrams, an assistant-answers-from-documents round, an identity-edge-cases round, an agents-and-keys round, an approvals round, a search-by-meaning round, one table of the controls against ISO 27001, NIST 800-53, PCI DSS 4.0.1 and HIPAA, and a chapter on what it does not cover. A shorter round-five-only PDF is at /assets/ai-governance-lab-round-five.pdf. All data is made up. Three of its round counts changed after it was made (rounds 6, 7 and 9); the errata page at /ai-governance-lab/errata/ says which numbers to read instead, page by page.",
  },
  {
    id: "ai-governance-lab-real-output",
    title: "AI governance lab: real run output for rounds five to thirteen",
    url: "/ai-governance-lab/run/#real-output",
    keywords: ["real output", "run output", "results file", "raw results", "control off", "mutation", "run page", "evidence of run", "sandbox run"],
    answer:
      "The run page now shows the unedited result files for the audit round and rounds six to thirteen: every case against my written guess, and the control-off run where one control is switched off at a time in a copy of the code. The 24 Oct audit round and rounds six to thirteen first ran in a Linux sandbox with Python 3.11, and on 25 Oct I ran them all again on my MacBook Air (Darwin, Python 3.9.6) with the same verdicts. Rounds one to four ran on the MacBook originally, and the held-out lists and Track P walkthrough do not record the machine in their files. Each result file states its own platform; the Mac files are on the run page and on the lab's mac-run branch. All names and ID numbers are made up. In round seven the first control-off run noticed 13 of 14 because one of my tests was weak; I rebuilt it and 14 of 14 were noticed, and both files are kept.",
  },
  {
    id: "ai-governance-lab-mac-record",
    title: "AI governance lab: the Mac record (commands, outputs, data)",
    url: "/ai-governance-lab/mac/",
    keywords: ["mac record", "mac commands", "commands i ran", "what i ran on mac", "mac output", "mac data", "sha-256 mac files", "terminal sessions", "mistakes", "macbook air"],
    answer:
      "The Mac record page lists every command I typed on my MacBook Air in three sessions (24 Oct twice, 25 Oct once), what each one printed, and all 45 Mac result files with a SHA-256 each. Rounds five to thirteen match the sandbox on cases and on controls noticed. The page also lists my mistakes: a broken held-out file pushed three times, a placeholder Track P record pushed and removed, and round eleven failing on the Mac until I removed a package it needed, and round thirteen failing on the Mac because of a NumPy version clash, with my check wrongly saying 5 of 5 noticed (fixed and run again). The three terminal sessions are on it unedited.",
  },
  {
    id: "ai-governance-lab-where-to-start",
    title: "AI governance lab: where to start and in what order to read it",
    url: "/ai-governance-lab/",
    keywords: ["where to start", "what to read first", "order to read", "how to read", "guide to the lab", "overview", "start here", "quick tour"],
    answer:
      "Start with one picture: the agent proposes, a gateway decides, something else acts (the diagrams page, 30 seconds). Then walk the nine animated diagrams (5 minutes). Then open any case in the case explorer for its steps. For proof, read the run page with the real output and the hashes of my written guesses. To take it away, download the free PDFs: the 71-page book and the 76-page addendum for rounds five to thirteen. The last part of each says what the lab does not cover.",
  },
  {
    id: "ai-governance-lab-risks",
    title: "AI governance lab: risks and who it is for",
    url: "/ai-governance-lab/#risks",
    keywords: ["risks", "who is it for", "why needed", "why this matters", "limits", "honest limits", "gateway bypass", "false alarms"],
    answer:
      "The lab is needed because AI tools are already in workplaces before they are approved, people paste customer details and passwords into prompts, agents are given access and forgotten, and there is often no trustworthy record afterwards. The risks I list: the lab can flatter itself because I wrote the controls and tests; a fitted score looks like a result; made-up data is cleaner than real data; a gateway only governs what goes through it; false alarms cost trust; the audit log can become the leak; flagging an idle agent is not removing its access; and meaning is still a human job. It is for security and identity teams, risk and compliance people and engineers who run a gateway or agent platform. It is not a product review and not legal advice.",
  },
  {
    id: "ai-governance-lab-book",
    title: "AI governance lab book: Does AI Governance Hold?",
    url: "/ai-governance-lab/#book",
    keywords: ["book", "pdf", "download", "lab book", "does ai governance hold", "free book", "ebook", "read offline"],
    answer:
      "\"Does AI Governance Hold?\" is a free 71-page PDF (7 by 10 inches) that puts the whole AI governance lab in one place: a preface on why I built it, all 59 lab cases with their steps and results, the held-out tests, the Presidio comparison, the real-assistant test, the risks, twelve questions to ask before giving any AI tool access (for example when a vendor says it needs read access to your domain), the control map to ISO 42001, NIST AI RMF, the EU AI Act and Indian guidance, and a glossary. It is free to read and share with credit. All data in it is made up.",
  },
  {
    id: "nhi-lab",
    title: "Non-human identity lab: what it is and what it found",
    url: "/nhi-lab/",
    keywords: ["nhi lab", "non-human identity lab", "machine identity lab", "machine identities", "service accounts", "67 cases", "nhi cases", "round 18", "round 19", "stage 2", "break-glass test", "shadow ai credentials", "kaveri finance nhi"],
    answer:
      "The non-human identity lab tests 67 cases about machine identities on made-up data: service accounts, API keys, CI tokens, certificates, break-glass accounts, vendor access and AI tools that hold their own logins. A first run of 27 cases, a second run of 19 (13 stretch cases and 6 chain tests), a third run of 2 and a fourth run of the 19 queued cases. I wrote my guesses first, hashed the guess files and committed them before writing any code, then ran each case without and with the control, then switched each control off alone to see if anything noticed. 57 guesses matched and 10 were wrong. In 20 cases there was a control that no check noticed, because another control covered it or it did not matter. The models are small and run in memory, and I wrote both the guesses and the code, so a match shows my reasoning is consistent and does not prove a product behaves that way. The page has 67 animated case cards and a lab you can run in the browser.",
  },
  {
    id: "nhi-lab-framework",
    title: "NHI lab framework: seven steps for machine identities",
    url: "/nhi-lab/framework/",
    keywords: ["nhi framework", "non-human identity framework", "machine identity lifecycle", "nhi lifecycle", "secrets lifecycle", "staged retirement", "leak response", "owner for every credential", "decision matrix", "nhi metrics", "inventory fields"],
    answer:
      "The framework has seven steps: find every identity, give each a named owner, purpose and end date, limit it with least privilege and a front door, store and issue secrets in an approved place, rotate and expire with consumers updated first and the old value proven dead, watch use, and retire in stages or respond to a leak. It includes the inventory fields, the gaps to flag (no owner, no purpose, no expiry, idle too long, broad permissions, secret outside the approved store), a decision table, standards for new credentials, metrics, a leak-response flow and a staged-retirement flow (monitor, disable with rollback, hold, delete). Disabling needs the owner's approval, and deleting or revoking cannot be undone, so it waits for a hold period. Thresholds and targets are left for the reader to set. It is a draft method tested only on made-up data, and it maps the lab cases to the OWASP Non-Human Identities Top 10, where insecure authentication and environment isolation are thinly covered.",
  },
  {
    id: "nhi-lab-market",
    title: "NHI market 2026: deals, agent identity and standards",
    url: "/nhi-lab/market/",
    keywords: ["nhi market", "non-human identity market", "acquisition", "acquisitions 2026", "cyberark palo alto", "palo alto cyberark", "sailpoint entro", "cisco astrix", "delinea strongdm", "entra agent id", "agent identity", "salesloft drift", "owasp nhi top 10", "nist agent identity", "nccoe", "market gaps"],
    answer:
      "Four acquisitions closed in 2026: Palo Alto Networks completed CyberArk on 11 February (US$45.00 cash plus 2.2005 Palo Alto shares per CyberArk share, per its release), Delinea completed StrongDM on 5 March, SailPoint completed Entro Security on 29 June (terms not disclosed), and Cisco completed Astrix Security on 29 June (about US$400 million is reported, not confirmed). Microsoft's documentation describes Entra Agent ID, where an agent identity is a special service principal with no credentials of its own, created from a blueprint and with a human sponsor. NIST's NCCoE published an agent identity concept paper on 5 February 2026 and heard from more than 600 commenters. Google's threat intelligence group reported the Salesloft Drift OAuth token theft in August 2025. Every fact on the page has a date, a source and a label for how far I trust it, and it records two places where sources disagree. I tested no product, and I did not read licensed analyst reports.",
  },
  {
    id: "nhi-lab-method",
    title: "NHI lab: what we did and how",
    url: "/nhi-lab/method/",
    keywords: ["nhi lab method", "how the lab was run", "guesses first", "hash the guesses", "sha-256 guess", "what we did", "control off", "switch control off", "chain tests", "lab mistakes", "what went wrong"],
    answer:
      "Each case is run the same way: write the guess (what I expect without the control and with it), hash the guess file with SHA-256, commit it, and only then write a small in-memory model of the control. Then run the case with the control off and on, switch each control off alone to see if any check notices, write down the limit, and run it again on a second machine. The Mac output matched the sandbox for every run. The page lists the mistakes: ten wrong guesses (a scan that missed 2 secrets instead of 1, a short token lifetime that changed nothing because another control already blocked the replay, my own arithmetic in an identity-merge case, a chain test where the owner rule mattered more than the ticket scan, and an alert count in round 18: I guessed 3 alerts for 3 replays of a copied key and the model raised 1, one per new network; round 19 added five more: a drill that found 1 fault instead of 2, 14 of 20 events arriving with no controls, 5 alerts instead of 4, a control I thought mattered alone, and a count of agents at day 10), plus bad test data on a first run and a harness slip, both fixed and recorded.",
  },
  {
    id: "nhi-lab-audit",
    title: "NHI lab audit data: 67 cases, downloads and hash check",
    url: "/nhi-lab/audit/",
    keywords: ["audit data", "nhi audit", "lab audit", "download csv", "json download", "verify hashes", "verify.py", "chain of custody", "wrong guesses", "controls nothing noticed", "commit hashes"],
    answer:
      "The audit page lists all 67 cases in one filterable table, with a CSV and a JSON download. It shows 57 guesses matched and 10 wrong, 20 cases with a control no check noticed, and 33 cases with a recorded limit. It records the six guess-file hashes and the Mac commits (78d7e3e and 05235fe for the second run, e50df1b and ce3c57e for round 18, a2dc1fd and cbec7a8 for round 19). A small script, verify.py, recomputes the six guess hashes on your own machine; it printed '6 of 6 guess files match' when I ran it. A re-run of the runs gave the same results apart from the time stamp. The page says plainly what it cannot tell you: it is not independent, and a hash proves a file did not change after the commit, not when I wrote it.",
  },
  {
    id: "nhi-lab-round-19",
    title: "NHI lab round 19: the 19 queued cases",
    url: "/nhi-lab/round-19/",
    keywords: ["round 19", "queued cases", "nhi round 19", "19 cases", "wrong guesses round 19", "controls that changed nothing", "masked controls"],
    answer:
      "Round 19 ran the 19 cases that were designed but never run: 6 on non-human identities, 10 on privileged access and 3 on shadow AI. I wrote and hashed the guesses first (a2dc1fd on my Mac), then wrote the code and ran it (cbec7a8). Fourteen cases matched every guess and five had at least one wrong guess: P-R15-06, P-R15-12, P-R15-22, S-R17-08 and S-R17-09. Of 57 controls switched off alone, 14 changed nothing the case counts. Six were masked by another control, and eight were logs, reviews, approvals or thresholds that a model counting access outcomes cannot see. Every case has a limit written down. The data is made up and the models are small, so none of this says how a real product behaves."
  },
  {
    id: "nhi-lab-register",
    title: "NHI lab register: every catalogue row and its final status",
    url: "/nhi-lab/register/",
    keywords: ["register", "completeness", "catalogue", "use cases completed", "not run", "needs a real environment", "193 rows", "nhi register"],
    answer:
      "The register gives each of the 193 catalogue rows a final status. Sixty technical rows and 6 chain tests were run in the lab. Thirty-five rows were tested in an earlier lab and were not re-run, and 6 were partly tested. Forty-six technical rows and 14 chains were not run. Most of those need a real product or environment, such as a vault, a fleet, a cloud tenant or a database, which a small in-memory model cannot hold, so I wrote no guesses and ran no code for them. Each row that was not run has a reason, and the page has a CSV download. The 26 business use cases are rolled up from the technical rows they link to. The data is made up, and no product was tested."
  },
  {
    id: "nhi-lab-roadmap",
    title: "NHI lab roadmap",
    url: "/nhi-lab/roadmap/",
    keywords: ["nhi roadmap", "lab roadmap", "what next", "next cases", "queued cases", "future work", "owasp nhi4 nhi8", "outside reader guesses"],
    answer:
      "The roadmap has four lanes. Done, with dates: the catalogue and test plan (31 October), the 27-case first run, the 19-case second run, the lab page, book and video, and the new pages (all 2 November 2026). Now: my review of the new pages, and accessibility and speed checks. Next: two cases for thin OWASP coverage (insecure authentication and environment isolation), the Stage 2 documents as pages, the OWASP agentic gaps ASI05 to ASI07 in the catalogue, ATT&CK campaign C0064 and a vendor-wording check. Later: the 21 queued cases, an outside reader writing guesses first, cloud-specific variants, an Indian rules check without a compliance claim, cost data and a quarterly re-check of the market page. I have put no dates on future items.",
  },
  {
    id: "nhi-lab-explainer",
    title: "NHI lab animated explainer",
    url: "/nhi-lab/explainer/",
    keywords: ["explainer", "animation", "animated explainer", "machine identities in a minute", "nhi video", "transcript", "pause animation"],
    answer:
      "The explainer is a one-minute animation in six scenes: there are more machine identities than people, many have no owner, new identities should meet a front door that refuses them without an owner, scope and end date, secrets should be changed in order (application first, then the secret, then check the old one is dead), each control should be switched off once to see if anything notices, and a summary of the 67 cases. It has no sound, can be paused, stepped or replayed, respects reduced-motion settings and has a full transcript on the page. There is also a 54-second silent video for sharing.",
  },
  {
    id: "nhi-lab-book",
    title: "NHI lab book",
    url: "/nhi-lab/nhi-lab-book.pdf",
    keywords: ["nhi book", "the nhi book", "what is in the nhi book", "what is in the nhi lab book", "inside the nhi book", "nhi lab book", "machine identity book", "machine identities tested in public", "nhi book pages", "free book nhi", "pdf nhi", "all books", "books list"],
    answer:
      "The NHI lab book (edition 2, 83 pages) is a free PDF about the 67-case lab, with a problem statement, scope, the method, the framework, a workflow diagram for every case, results, the market view, what is missing, a roadmap, appendices with the guess hashes and the audit table, a glossary and an author page. The Book page lists it beside the other books, with a picker so you can jump to one.",
  },
];
