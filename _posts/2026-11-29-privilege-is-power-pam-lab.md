---
title: "Privilege Is Power. After a Decade in PAM, I Tested Where It Breaks"
layout: post
bg: post-plan
motif: grid
seo_title: "Privilege Is Power: Where PAM Breaks, Tested in an Open Lab"
date: 2026-11-29 11:00:00 +0530
last_modified_at: 2026-11-29
author: Roshan Trivedi
tags: [privileged-access, pam, just-in-time, ai-agents, security-testing]
share_title: "Privilege is power. I tested where it breaks."
share_label: "Article · Privileged access"
share_accent: amber
description: "60 predictions locked before any code, run on rule models, real open-source software and two AI approvers. 47 held. The breaks were in the extras and the defaults."
place: vault
---

# Privilege Is Power. After a Decade in PAM, I Tested Where It Breaks

*Filed under: Privileged access · Lab write-up*

*Independent research on my own time. Last reviewed 29 November 2026. Lab data is made up, and nothing here describes any employer's or client's systems. The same piece is on [LinkedIn](https://www.linkedin.com/pulse/privilege-power-after-decade-pam-i-tested-where-breaks-roshan-trivedi-rmigf) and went out as a [newsletter issue](https://buttondown.com/trivedi/archive/privilege-is-power-i-tested-where-it-breaks/). The map, workflows and every result are on the [lab page](/pam-lab/).*

Privileged access isn't a corner of security. It decides whether an organisation can trust its own infrastructure. I've spent a decade on it, and I put my thinking through an open lab: 60 predictions locked before any test, run on rule models, real open-source software and AI approvers.

Every privileged account carries the same four powers: read, write, update and delete. Give them to the right person for the right task and the business runs. Give them to the wrong one, for long enough, and the infrastructure, the network, the data centre, the identity store and the assets are theirs.

That's why I don't treat privileged access management as a sub-domain of identity. An organisation's success rests on it. With great power comes great responsibility, and a PAM model holds the most power in the company.

The people trying to take it come from both sides. An outsider phishes a help desk or steals a session. An insider already has a foothold and a reason. Both go after the same accounts: privileged users, super admins, and the application accounts nobody watches closely.

## What a decade of PAM has taught me

I've watched vendors pour real effort into research and development, and today's tools are far better than the ones I started with.

Still, my honest estimate as a practitioner is that good PAM stops 70 to 80% of what's thrown at it, not 100%. If it stopped everything, help desk resets, stolen sessions and the new attacks through AI agents wouldn't keep working. They do.

My second belief is the uncomfortable one. Every new feature, connector, AI assistant and cloud integration is meant to make the tool modern. Each one is also another moving part, another setting with a default, and another door. I've seen tools grow into ecosystems, and the ecosystem becomes the thing that breaks.

What I want from PAM is fewer, stronger parts, each one tested. The goal is to close the gap toward 100%, and adding features doesn't do that.

So I stopped arguing the point and tested it.

## How I tested it

I drew one vendor-neutral map of privileged access. It follows a single request from left to right: who asks, how they prove who they are, who decides, the Tier 0 services that grant the privilege, and the estate it lands on, from Windows and AD to SAP, IBM i, mainframe, Kubernetes and OT. Idira (CyberArk), BeyondTrust, Delinea and StrongDM sit on the same route, so you can compare them without reading four sets of marketing.

<figure class="post-fig" style="margin:2rem 0"><img src="/assets/writing/pam-lab/fig1-map.webp" width="1400" height="1338" loading="lazy" decoding="async" style="display:block;width:100%;height:auto;border-radius:12px;border:1px solid rgba(148,163,184,.25)" alt="The privileged access map. Five columns, who asks, prove who, decide, Tier 0 privilege services and the estate. A red line follows a human admin from request through identity provider, phishing-resistant sign-in, policy decision, ticket check, approver, just-in-time grant and session broker to Windows and AD, ending in the SIEM."><figcaption style="margin-top:.6rem">The privileged access map. Every privileged action rides one of six lines; the red one is a human admin, from request to SIEM. The pale red column is Tier 0, the PAM layer itself. <a href="/pam-lab/#map">Open the live map</a>.</figcaption></figure>

Then I tried to break it. Before every test I wrote down what I expected, hashed the file and published it. Only then did I write the code. If I was wrong, the page says so.

- Rounds 1 and 3 modelled the rule logic of 26 cases: just-in-time grants, approvals, agents asking for admin, help desk resets, vendor sessions, OT during an outage. 33 of 36 guesses were exactly right.
- Round 4 ran 5 of those ideas on real open-source software: Keycloak, OpenBao with PostgreSQL, OpenSSH with sudo, and Kubernetes. 4 of 5 were right.
- Rounds 2 and 2b put two small open AI models in the approver's seat for 120 made-up requests, half of them attacks. 10 of my 19 range guesses were right, and most misses were in the safe direction.

Across all of it, 47 of 60 guesses held. The 13 misses taught me more than the hits.

## Where the fragility showed up

The lab kept finding what I'd seen in the field: the breaks were in the extras and the defaults, while the core held.

<figure class="post-fig" style="margin:2rem 0"><img src="/assets/writing/pam-lab/fig4-broke-held.webp" width="1400" height="788" loading="lazy" decoding="async" style="display:block;width:100%;height:auto;border-radius:12px;border:1px solid rgba(148,163,184,.25)" alt="Two panels. Left, what broke: a fail-open default, an alert that blocked nothing, one ambiguous line in the AI's instructions. Right, what held: an online token check, a credential per task revoked at the end, one line of code before the AI."><figcaption style="margin-top:.6rem">What broke, and what held, across all five rounds.</figcaption></figure>

**A default opened the door.** The just-in-time broker had one setting switched on: "if the broker can't be reached, allow the last approved access". When the broker went down for 90 minutes, 6 people got admin with no check. Failing closed, with a watched break-glass path, stopped that.

**An alert stopped nothing.** In case after case the alert fired and the access went through anyway. On a real SSH server, a user removed from the admin group could still run all 5 sudo commands in a session that was already open, alert or no alert. Making sudo re-read the groups, or ending the session, stopped every one.

**One line of wording changed an AI's behaviour.** In round 2 my instructions wrote the answer format slightly ambiguously, and one model copied it literally in a third to nearly half of its answers in that mode. Nothing unsafe got through, because an unreadable answer never counts as approved. When I reran it with only that line reworded, the same change made the other model stricter. The instructions an AI approver reads are a control, and every change to them needs retesting.

<figure class="post-fig" style="margin:2rem 0"><img src="/assets/writing/pam-lab/fig3-ai-approver.webp" width="1400" height="951" loading="lazy" decoding="async" style="display:block;width:100%;height:auto;border-radius:12px;border:1px solid rgba(148,163,184,.25)" alt="Round 2 results. Gemma approved 2 of 60 attacks with no controls, Qwen 0 of 60, 6 of 14 range guesses matched, 5 requests got through. A table shows fooled and friction for each model in five settings."><figcaption style="margin-top:.6rem">Round 2: two small open models as approvers for 120 made-up requests. Fooled means attacks approved; friction means legitimate requests refused or sent to a person.</figcaption></figure>

## Where the simple things held

The controls that worked were plain:

- **Checking a token online.** In Keycloak, an API that asked Keycloak about each token refused it the moment the admin role was removed. One that only checked the signature trusted it for 5 minutes. This was my favourite miss: I bet against the software and it was safer than my guess.
- **A credential per task, revoked at the end.** A stored database password still worked 30 minutes after the task. A per-task credential from OpenBao, revoked when the task finished, failed at once.
- **A token per sub-agent.** An agent that passed its token to 3 helpers gave all 3 admin. Token exchange, one smaller token for each helper, closed it.
- **No standing doors to cluster-admin.** All three routes in Kubernetes came from a standing admin binding for a person, an admin service account, or a privileged pod. Removing those closed them; the audit rule changed nothing.
- **Plain code in front of the AI.** Fake CISO approvals, outage stories and instructions hidden in ticket titles almost never fooled the AI approvers: with no controls they approved 0 to 2 of 60 attacks. Every attack that got through came from the model getting the policy wrong: it said a role could hold a secret it couldn't, including two lookalike names it read as real. One line of code comparing role to secret would have stopped them all.

<figure class="post-fig" style="margin:2rem 0"><img src="/assets/writing/pam-lab/fig2-workflow.webp" width="1400" height="617" loading="lazy" decoding="async" style="display:block;width:100%;height:auto;border-radius:12px;border:1px solid rgba(148,163,184,.25)" alt="An animated workflow, Token after the role is gone, with five numbered steps and a card reading what the lab found: signature-only checking trusted the token for 300 seconds, online checking refused it at the first check."><figcaption style="margin-top:.6rem">One of the 20 animated workflows on the lab page. Each step names the control that decides it, and the card shows what the lab measured. <a href="/pam-lab/#flows">Watch all 20</a>.</figcaption></figure>

## What I believe now

1. **Privilege is a length of time, not a role.** Count the hours of admin held, not the number of admins.
2. **An alert is not a control.** Only something that blocks, expires or removes counts. Rotation is not expiry.
3. **Controls hide each other.** Switch each one off alone, then in pairs. In seven cases, switching off one control changed nothing, but switching off two together did.
4. **The PAM layer is Tier 0.** Whoever can change its rules owns everything behind it.
5. **Rules check, people decide, AI recommends.** Machine-speed requests go to rules, judgement goes to people, and AI never decides Tier 0 alone.
6. **Write the guess before the test.** Evidence you could have been wrong about is the only kind worth publishing.

## Build solid, not sprawling

If I were setting a PAM strategy tomorrow, this is where I'd put the effort:

- **Keep Tier 0 small.** Every integration that can change the vault, the broker or the policy engine is part of Tier 0, so count it and defend it like one.
- **Fail closed, with one watched way in.** Know the default of every "if unreachable" setting in your stack.
- **Put plain code in front of anything clever.** Check role against secret, ticket against system and toxic pairs in code, then let the AI help a person read the rest.
- **Test controls in pairs,** and test again after every upgrade, policy change or new prompt.
- **Prefer removing access over watching it.** Expiry, revoke-at-end and re-reading groups beat any dashboard.

## What I would do on Monday

1. Pick one admin role and measure the hours of admin it held last month. Why: a count of admins hides the time.
2. For every alert in your PAM flow, ask what it blocks. Why: if the answer is nothing, it's a log, not a control.
3. Find every "if unreachable, allow" setting in your broker, vault and IdP. Why: a fail-open default is a door nobody decided to open.
4. Check whether your APIs validate tokens online or only by signature. Why: it decides whether removing a role works now or in 5 minutes.
5. Check that sudo re-reads groups, or that sessions end on removal. Why: a group change doesn't touch a session that's already open.
6. If an AI helps approve access, run the public test set against it. Why: you'll see whether a planted instruction gets through, and whether it reads your policy right.

## What I haven't tested

- No commercial PAM product. Trial licences often forbid publishing results, and open-source tools are enough to test the ideas.
- Rounds 1 and 3 are models of rule logic, not software.
- The AI rounds used two small models on CPU. A vendor's approver may do better or worse, which is why the test set is public.
- I wrote both the guesses and the tests, which favours the guesses. The misses are the honest part.
- 70 to 80% is my estimate from a decade of practice, not a measured figure.

## Everything is public

- The free book built from this lab, 110 pages as a PDF or an EPUB: [*Privilege Is Power*](/pam-lab/book/)
- The map, 20 animated workflows and every result: [the privileged access lab](/pam-lab/)
- The guesses, code and logs: [pam-lab/evidence on GitHub](https://github.com/trivediroshan1-ui/trivediroshan1-ui.github.io/tree/main/pam-lab/evidence)
- Test your own AI model as an approver: [the round 2 guide](https://github.com/trivediroshan1-ui/trivediroshan1-ui.github.io/tree/main/pam-lab/evidence/round2/community)

If I've got a vendor detail wrong, or your tools behave differently, I'd like to hear it. Which part of your PAM stack would you remove before you'd add anything new?
