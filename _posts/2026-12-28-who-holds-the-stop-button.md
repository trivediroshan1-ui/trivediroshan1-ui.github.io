---
title: "Who Holds the Stop Button for Your AI Agent?"
layout: post
bg: post-plan
motif: grid
seo_title: "Who Holds the Stop Button for Your AI Agent? I Tested It"
date: 2026-12-28 15:00:00 +0530
last_modified_at: 2026-12-29
author: Roshan Trivedi
tags: [ai-agents, privileged-access, keycloak, kill-switch, security-testing]
share_title: "Who holds the stop button?"
share_label: "Article · AI agents"
share_accent: amber
description: "I pressed six stop buttons on one AI agent, and three ways in stayed open. Then I gave somebody the right to stop it, and he could sign in as the agent."
place: machine
---

# Who Holds the Stop Button for Your AI Agent?

*Filed under: AI agents · Lab write-up*

*Independent research on my own time. Last reviewed 29 December 2026. All data in the lab is made up, and nothing here describes any employer's systems. You can watch both cases in 3D in [part two of the lab](/agent-token-lab/part-two/).*

On 27 December I wrote about [an agent that kept working](/writing/the-agent-that-kept-working/) after its job was over. Mohammed Alamri commented that an agent needs to be contained automatically when it goes past its approved task.

That made me think about the stop button itself. What does it close? And who is allowed to press it?

So on 28 December I ran 14 more cases. I locked 138 guesses first, and 28 held. In part one it was 45, so I'm not getting better at this. Here are two of the cases.

## Six buttons, seven ways in

One agent works for Asha. I counted seven ways it can get in:

- the token it holds, at a service that only reads the token
- the same token, at a service that asks the sign-in server
- a new token of its own
- a new token to act for Asha
- a helper agent it made this morning
- a database session it has open
- a database password it saved

Keycloak, the sign-in server in my lab, gave me six ways to stop it. I could switch the agent off, delete it, change its key, sign Asha out, revoke the token, or say that nothing issued before now counts. I pressed them one at a time, waited 90 seconds and tried all seven ways again. Then I pressed all six.

<figure class="post-fig" style="margin:2rem 0"><img src="/assets/writing/stop-button/fig1-all-six.webp" width="1400" height="708" loading="lazy" decoding="async" style="display:block;width:100%;height:auto;border-radius:12px" alt="A 3D model. A red stop button and seven gates. Four gates are closed. The gates of the helper, the database session and the saved password are open."><figcaption style="margin-top:.6rem">Case NX-20, after all six buttons. Three gates are still open. <a href="/agent-token-lab/part-two/#nx20">Watch it move</a>.</figcaption></figure>

Three ways in stayed open whatever I pressed. The helper has a key of its own. The database session was already open. The password was already saved. Keycloak doesn't know about the database, so its buttons can't reach it.

I had guessed that revoking the token would leave one way open. It left five. It ends that one token, and the agent asks for the next one.

And one thing looks better than it is. At the service that only reads the token, the old token was dead after 90 seconds. No button did that. It lives for 60 seconds and ran out.

## He could stop the agent. He could also be the agent

Ravi is on duty tonight. He must be able to stop this one agent. What do I have to give him?

I gave him the smallest right I found in Keycloak that can do it: manage this one agent, and nothing else. Then he tried ten other things with his own login. Six of them worked. He could:

- read the agent's key
- set a new key and sign in as the agent
- give the agent a permission it never had
- make its tokens live for a day
- turn it on again after a stop
- delete it

<figure class="post-fig" style="margin:2rem 0"><img src="/assets/writing/stop-button/fig2-becomes-the-agent.webp" width="1400" height="640" loading="lazy" decoding="async" style="display:block;width:100%;height:auto;border-radius:12px" alt="A 3D model. Ravi stands on the left. In the middle is the agent, and next to it a second one in Ravi's colour. A board shows six of ten other things ticked."><figcaption style="margin-top:.6rem">Case NX-28. Ravi signs in as the agent. <a href="/agent-token-lab/part-two/#nx28">Watch it move</a>.</figcaption></figure>

This isn't a flaw in Keycloak. "Manage" means manage. But if I give that right to everybody on the night shift, then everybody on the night shift can be the agent.

I tried another way too. I wrote a small program that knows one order: stop this agent. Ravi can call it, and he gets no right in Keycloak. All ten other things failed.

<figure class="post-fig" style="margin:2rem 0"><img src="/assets/writing/stop-button/fig3-stop-service.webp" width="1400" height="640" loading="lazy" decoding="async" style="display:block;width:100%;height:auto;border-radius:12px" alt="A 3D model. Ravi stands next to a red button and a small stop service. The agent is grey and off. A board shows none of ten other things ticked."><figcaption style="margin-top:.6rem">The same case with a stop service. None of the ten other things worked.</figcaption></figure>

It has a price. My program takes any agent's name, so Ravi could stop the five others as well. And the program itself holds a strong right, so now I have to protect the program.

For people we have a way to do this. A strong right goes to a named person, for a reason, for a short time, with a record. We call it privileged access. The stop button for an agent belongs there too.

## If you do one thing on Monday

1. Take one agent in a test system and write down every way it can get in. Ask about helpers, open database sessions and saved passwords.
2. Press your stop button. Try every way again after ten seconds, and once more when its token should have run out.
3. Write down who can press it. Then find out what else that right can do.

## Others tested this before me

Sunil Mehta tested [nine ways to stop an agent](https://dev.to/sunilmehta_si/you-signed-out-your-ai-agent-didnt-425) on the same version of Keycloak and published it on 23 December. He looked at tokens. I added the helper, the database session and the saved password. The others I found are listed under [what others did better](/agent-token-lab/part-two/#others). If you know a test I should name, write to me.

## What this doesn't show

- One sign-in server, one version, in development mode. Yours may have a smaller right for this. Please check.
- The agent was a small program, not an AI model. The results are about access.
- I wrote the list of seven ways in by hand, and it gets old when the agent gets a new tool or password. A reader asked how to keep it current. I've written down [what I know so far](/writing/access-you-can-take-back/#the-list-gets-old), and it's case NX-41 in the lab files. I haven't run that one yet.
- I wrote the stop service for the lab. It isn't a product.
- One more case is still being checked, so it isn't here.

An AI assistant helped me build the lab and write about it. It gave me no results before I locked my guesses.

## Everything is free

- [Part two of the lab](/agent-token-lab/part-two/): all 14 cases in 3D. You can guess before you look
- [The book](/agent-token-lab/book/): the second edition has all 30 cases, on 214 pages
- [The code, the guesses and the results](https://github.com/trivediroshan1-ui/trivediroshan1-ui.github.io/tree/main/agent-token-lab) on GitHub

Who can stop your agent at three in the morning, and what else can that person do?
