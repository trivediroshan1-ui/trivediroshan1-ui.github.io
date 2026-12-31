---
title: "How to Give an AI Agent Access You Can Take Back"
layout: post
bg: post-plan
motif: grid
seo_title: "AI Agent Guardrails, Governance and a One-Year Roadmap, From 30 Tests"
date: 2026-12-28 16:00:00 +0530
last_modified_at: 2026-12-31
author: Roshan Trivedi
tags: [ai-agents, governance, guardrails, roadmap, privileged-access]
share_title: "Access you can take back"
share_label: "Guide · AI agents"
share_accent: amber
description: "Eight guardrails, the order of a stop, who answers for what, and a roadmap for one year. All of it comes from 30 tests of what an AI agent can still do."
place: machine
---

# How to Give an AI Agent Access You Can Take Back

*Filed under: AI agents · Guide*

*Independent research on my own time. Last reviewed 29 December 2026, with a new part about keeping the stop list current. All data in the lab is made up, and nothing here describes any employer's systems.*

Between 25 and 28 December I ran 30 tests on one question. When an AI agent's job is over, what can it still do? I guessed 276 numbers before I looked. 73 of them held.

I've written about [what went wrong](/writing/the-agent-that-kept-working/) and [who holds the stop button](/writing/who-holds-the-stop-button/). This is the practical part. You get eight guardrails, the order of a stop, the people who answer for it, and a plan for one year.

Most of these ideas aren't new. In October, NIST published [ten tenets for agent identity](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems). OWASP has a page on [agents and privilege abuse](https://genai.owasp.org/agentic-applications-2026/asi03-identity-and-privilege-abuse/). They tell you what good looks like. I wanted to see what happens when one piece is missing.

## Eight guardrails, in the order a job meets them

<figure class="post-fig" style="margin:2rem 0"><img src="/assets/writing/take-back/guardrails.webp" width="1400" height="2144" loading="lazy" decoding="async" style="display:block;width:100%;max-width:560px;height:auto;border-radius:12px;margin:0 auto" alt="A 3D model of a path with eight stations. A violet agent walks past a clock, a phone, a job card, a person with coins, a person who approves, a broker with a key, a database gate and a log."><figcaption style="margin-top:.6rem">One job on its way to the database. Each station can say no.</figcaption></figure>

1. **A short token, checked online.** The admin window had closed, and the agent was still admin 290 seconds later. Give the agent a token that lives for a minute. Ask the service team to check it with the sign-in server on every call.
2. **A yes to one exact action.** Asha approved one payment on her phone. 15 others went out with the same yes. Let the payment service compare each payment with the one she saw.
3. **The job card at the service.** An agent was approved for five invoices. Then it made 55 more payments. Give the payment service the job card too, so it can refuse number six.
4. **A limit that counts the person.** Every payment came from a new agent, so every limit started at zero. 15 payments went over it. Count the person behind the agents, and allow only a few new agents a day.
5. **Only people approve.** In the morning two people said yes to their assistants. Later one assistant asked and the other one approved, ten times. An approval by an agent shouldn't count.
6. **A broker uses the password.** I planted ten fake secrets around an agent, and all ten reached it. With a new identity, an empty room and a broker, one did. Somebody had written it as a sentence in a note.
7. **A narrow database login.** Through a wide login, all ten harmful statements worked. Through a narrow one that closes after the job, two did. A list of forbidden words was easy to get past.
8. **The real name in the log.** An automatic stop read names from a log. A bad agent signed with other names, so ten honest agents were switched off. Take the name from the token.

<figure class="post-fig" style="margin:2rem 0"><img src="/assets/writing/take-back/numbers.webp" width="1400" height="875" loading="lazy" decoding="async" style="display:block;width:100%;height:auto;border-radius:12px" alt="A 3D chart. Eight red columns show 290 seconds, 15, 55, 15, 10, 10, 10 and 10. Next to them eight green ones show 0, 0, 0, 0, 0, 1, 2 and 0."><figcaption style="margin-top:.6rem">Red is with nothing switched on, green is with the guardrail. 1 is in seconds, 2 to 5 are payments, 6 is secrets, 7 is statements, and 8 is honest agents that were stopped. I tested 3 and 5 on their own too. The others ran together with one or two more.</figcaption></figure>

None of the eight is a sentence in a prompt. Each one is a rule in a service, a broker or a database, where the agent can't talk its way out. The NIST post asks for the same thing: keep the policy apart from the model's reasoning.

## More isn't always better

In the case with the job card I switched on three protections at once. No wrong payment went out. But three of ten honest agents couldn't finish. With only the job card it was one, the same as with nothing at all.

In another case a server refused every change without a signature. The history had no mistakes. It was also empty, because all six honest changes were refused too.

So write down two numbers each time: the harm you stopped, and the honest work you refused.

## A stop has an order

I pressed six stop buttons on one agent, and three ways in stayed open. So I'd put a list next to the button.

<figure class="post-fig" style="margin:2rem 0"><img src="/assets/writing/take-back/stop.webp" width="1400" height="1509" loading="lazy" decoding="async" style="display:block;width:100%;max-width:640px;height:auto;border-radius:12px;margin:0 auto" alt="A 3D model. A big red button stands in the middle of seven stations: the program that makes agents, the agents, their helpers, tokens at the service, open database sessions, passwords they saw, and a list to try again and count."><figcaption style="margin-top:.6rem">Seven steps around one red button.</figcaption></figure>

1. Stop the program that makes agents. Without this step, 61 new ones came after the stop.
2. Switch off the agents.
3. Find their helpers. A helper has its own key, and no button for the first agent reaches it.
4. Check every token at the service. An old token works until it runs out, unless somebody asks.
5. Close the open database sessions. The database doesn't know that you pressed stop.
6. Change every password the agents have seen.
7. Try every way in again, and count.

Note: if an MCP server works for the agent, it has to ask as well. In my test it sent 67 more rows after the stop.

I tested these steps in different cases, and not as one list in one run. Try the whole list before you need it.

### The list gets old

I wrote my list of ways in by hand. Then Mohommed Motahir Alam asked me on LinkedIn how to keep it current when the agent picks up a new tool or a new saved password. Two of my cases answer a part of that.

- **Two lists still missed one.** After Asha left, I used the company's own list and the sign-in server's log together. One of her six things was still open. It was a database account for a quick fix, and nobody had written it down. That's [NX-22](/agent-token-lab/part-two/#nx22).
- **An agent with less to save needs a shorter list.** With a new identity, an empty room and a broker, only one of ten secrets reached the agent. That's [NX-09](/agent-token-lab/#nx09).

This is how I'd keep the list current:

1. Put a new tool or password on the list before you approve it. No line on the list, no approval.
2. When you stop an agent, read the systems' own records too. Look at the log of the sign-in server and at the open database sessions.
3. Give out passwords through a broker, so that there's little for the agent to save.
4. After every change, stop a test agent and try every way in again.

Update, 31 December 2026: I've tested his question now, in [NX-41](/agent-token-lab/questions/#nx41). With steps 1 and 2 together, one of nine ways in stayed open. It was a tool that somebody had added in a hurry, without a request, so it was on no list and the log pointed at somebody else. Step 3 closed the passwords, but not the tools. Step 4 is still my own advice, and I haven't measured it.

## Governance: write down six names

<figure class="post-fig" style="margin:2rem 0"><img src="/assets/writing/take-back/people.webp" width="1400" height="1181" loading="lazy" decoding="async" style="display:block;width:100%;height:auto;border-radius:12px" alt="A 3D model of a round table. One agent stands in the middle. Around it are the job owner, the IAM team, the PAM team, audit, security operations and the agent platform team."><figcaption style="margin-top:.6rem">One agent, and six people who answer for it.</figcaption></figure>

- **Job owner:** says what the agent may do and when the job ends. Approves the exact action.
- **IAM team:** starts and ends the identity. Keeps a register outside the sign-in server. After I deleted an agent, I could answer none of five audit questions without the register. With it I could answer all five.
- **PAM team:** keeps the passwords and runs the broker.
- **Agent platform team:** builds one identity and one empty room for each job, and removes both.
- **Security operations:** presses stop, counts again, and decides when it's safe to open. Give them a button and not the right behind it. The smallest right I found in Keycloak that can stop an agent also let the person [sign in as that agent](/agent-token-lab/part-two/#nx28).
- **Internal audit:** asks for the test results.

Asha left the company, and HR switched her account off. I guessed that nothing of hers would still work. Five of her six agents and accounts did. So ask her team to take over what they need first. Then clean up. If you do it the other way round, you also stop things her colleagues use every day.

Look at what an agent can reach as well. Six of ten agents could get at payroll. Reading their roles found one. So also ask who can become somebody with the right.

You can copy these six lines into your policy:

1. Every agent has a named person who answers for it. No name, no access.
2. An approval by an agent doesn't count.
3. No agent holds a password or key that doesn't end.
4. A new model, prompt, tool or password needs a new approval and a line on the stop list.
5. The right to stop an agent is privileged access.
6. We practise the stop every quarter and write down the numbers.

## A roadmap for one year

<figure class="post-fig" style="margin:2rem 0"><img src="/assets/writing/take-back/roadmap.webp" width="1400" height="1269" loading="lazy" decoding="async" style="display:block;width:100%;height:auto;border-radius:12px" alt="A 3D staircase with five steps: first 30 days, know them. Quarter 1, end them. Quarter 2, give them less. Quarter 3, approve and prove. Quarter 4, come back."><figcaption style="margin-top:.6rem">Every step ends with a number you can show.</figcaption></figure>

**First 30 days: know them.** List every agent, what it holds and who owns it. Set short tokens. Start a list of removed accounts, and keep it outside the sign-in server. You're done when every agent has a name next to it, or is switched off.

**Quarter 1: end them.** Switch on the online check in your critical services. Put the seven stop steps into a runbook. Add agents to the leaver process. You're done when a stop leaves no new agents and no open way in.

**Quarter 2: give them less.** Move to one identity for each job. Put a broker in front of the first systems, and make the database logins narrow. You're done when at most one of ten planted secrets reaches an agent.

**Quarter 3: approve and prove.** Tie each yes to the exact action. Count limits per person. Copy the logs to a place where agents can't write. You're done when you can answer five questions about any agent that's already gone.

**Quarter 4: come back.** Restore a backup in a test system. In my lab all four agents I had removed came back to work. Practise a lockout too, then run every test again. You're done when no removed account gets in after a restore.

Change the order if you need to. If you've been attacked, start with quarter 1 and the drills. If agents move money, do quarter 3 before quarter 2. If you're only starting with agents, start with one identity for each job.

The [white paper](/agent-token-lab/agents-need-an-ending-white-paper.pdf) has an estimate in working days for two company sizes, and you can change every line of it.

## Four numbers for the board

1. Agents without an owner. The target is 0.
2. Ways in that are still open after a stop. The target is 0.
3. Seconds until the oldest access is refused.
4. Honest jobs refused. If this one grows, people will find a way around you.

## What this doesn't show

- I tested the parts, each in its own case. I haven't built them all as one system.
- The roadmap and the six names are my own design, from these tests and my years in identity and privileged access. I didn't measure them.
- I wrote the list of ways in by hand. How to keep it current isn't tested yet.
- In 28 of the 30 cases the agents were small programs, not AI models. The results are about access.
- The sign-in server was Keycloak, one version, in development mode. The payment service, the broker and the watcher were written for the lab.
- I haven't tested RAG or a document with a hidden instruction.
- One more case is still being checked, so it isn't here.

Others measured parts of this before me, for example [Sunil Mehta](https://dev.to/sunilmehta_si/you-signed-out-your-ai-agent-didnt-425) and [MojoAuth](https://mojoauth.com/blog/revoking-an-agents-access-mid-task-token-lifetime-design). They're listed under [what others did better](/agent-token-lab/part-two/#others).

An AI assistant helped me build the lab, draw the pictures and write about it. It gave me no results before I locked my guesses.

## Everything is free

- [The lab](/agent-token-lab/): all 30 cases in 3D. You can guess before you look
- [The framework](/agent-token-lab/framework/): ten controls, from the birth of an agent to its end
- [The book](/agent-token-lab/book/): 214 pages with every case, workflow and wrong guess

Which of the six names is missing where you work?
