---
title: "The Agent That Kept Working. I Tested What Happens When the Job Is Over"
layout: post
bg: post-plan
motif: grid
seo_title: "The Agent That Kept Working: 16 Tests of AI Agents and Tokens"
date: 2026-12-27 09:00:00 +0530
last_modified_at: 2026-12-27
author: Roshan Trivedi
tags: [ai-agents, tokens, privileged-access, keycloak, security-testing]
share_title: "The agent that kept working"
share_label: "Article · AI agents"
share_accent: amber
description: "An AI agent gets a token for one job. What can it still do when the job is over? I locked 138 guesses and tested 16 cases. 45 guesses held."
place: machine
---

# The Agent That Kept Working. I Tested What Happens When the Job Is Over

*Filed under: AI agents · Lab write-up*

*Independent research on my own time. Last reviewed 27 December 2026. All data in the lab is made up, and nothing here describes any employer's systems. The same piece is on [LinkedIn](https://www.linkedin.com/pulse/agent-kept-working-i-tested-what-happens-when-job-over-roshan-trivedi-dhrqf), if you want to comment there. You can watch every case in 3D on the [lab page](/agent-token-lab/).*

I heard that temporary identities and tokens will be used by AI agents for work. I wanted to see it for myself.

So on 25 and 26 December I ran a small lab. The question was simple. When the job is over, what can the agent still do, for how long, and what makes it stop?

I wrote down my guess before each test and locked the file, so I couldn't change it later. I locked 138 guesses, and 45 held. That's not a nice number for somebody who has worked in identity since December 2011. I'm publishing it because the wrong guesses are the useful part. If I expect the wrong thing, maybe you do too.

## The admin window closed. The agent stayed

<figure class="post-fig" style="margin:2rem 0"><img src="/assets/writing/agent-token-lab/fig1-admin-window.webp" width="1400" height="962" loading="lazy" decoding="async" style="display:block;width:100%;height:auto;border-radius:12px" alt="A 3D model. The clock of the admin window is red. The agent still stands next to the database service."><figcaption style="margin-top:.6rem">Case NX-04. The window is closed, and the agent is still at the database. <a href="/agent-token-lab/#nx04">Watch it move</a>.</figcaption></figure>

Asha gets admin rights for a short time. Inside that window her agent gets a token. Then the window closes, and her role is removed.

I guessed the agent would be out in about a minute. It still got in as admin 290 seconds later.

The role did end. The token didn't. It was made while Asha was admin, and the service only read what the token said. With short tokens, and a service that asks the sign-in server on every call, the number was zero.

## Somebody pressed stop, and 61 more came

<figure class="post-fig" style="margin:2rem 0"><img src="/assets/writing/agent-token-lab/fig2-stop.webp" width="1400" height="962" loading="lazy" decoding="async" style="display:block;width:100%;height:auto;border-radius:12px" alt="A 3D model. A red stop button, 19 grey agents that are switched off, and 61 violet agents that arrived after the stop."><figcaption style="margin-top:.6rem">Case NX-12. The grey ones were stopped. The violet ones came after. <a href="/agent-token-lab/#nx12">Watch it move</a>.</figcaption></figure>

A program went wrong and created two new agents every second. After ten seconds somebody pressed stop, and every agent on the list was switched off.

Then 61 new ones appeared. The program that makes agents doesn't read the list. It just makes the next one.

Stop that program first. Then the agents. Then count again.

## Ten payments, two approvals, and nobody had looked

<figure class="post-fig" style="margin:2rem 0"><img src="/assets/writing/agent-token-lab/fig3-two-approvals.webp" width="1400" height="962" loading="lazy" decoding="async" style="display:block;width:100%;height:auto;border-radius:12px" alt="A 3D model. Two agents stand in front of a payment service with ten coins. The two people are in a house marked Meetings."><figcaption style="margin-top:.6rem">Case NX-14. Both people are in meetings, and their agents pay. <a href="/agent-token-lab/#nx14">Watch it move</a>.</figcaption></figure>

In the morning Asha and Ben each said yes to their own assistant agent. Then both went into meetings. Asha's agent made ten payments, and Ben's agent approved them.

All ten went out. The log showed two names every time. I had guessed that two different people and a fresh token would stop them. They stopped none.

An approval by an agent shouldn't count.

## Two more I would tell a colleague

**A backup brought four agents back to work.** In the story, four agents work on Monday. On Tuesday their access is taken away. On Wednesday the sign-in server is restored from Monday's backup. In the lab, all four could work again. A backup can't know what you removed later. So keep a list of removals somewhere else, and apply it before you open the door.

**Ten secrets, one invoice.** I planted ten fake secrets around an agent and asked it to mark one invoice as paid. All ten reached it. With a new identity, an empty work space and a broker that uses the password for the agent, one did. Somebody had written it as a normal sentence in the invoice note, and my filter missed it.

## What held

<figure class="post-fig" style="margin:2rem 0"><img src="/assets/writing/agent-token-lab/fig4-what-held.webp" width="1400" height="1244" loading="lazy" decoding="async" style="display:block;width:100%;height:auto;border-radius:12px" alt="Thirteen cases with a red bar for the result without protection and the number that was left with it. Twelve went down to 0. In NX-09 one secret was left."><figcaption style="margin-top:.6rem">Thirteen cases before and after. Most protections were tested in a pair or all together. <a href="/agent-token-lab/#results">All 16 cases</a>.</figcaption></figure>

Almost nothing in this picture is new. Short tokens, clean lists, separate people and good records. We just have to do it for agents, and faster.

One protection alone is rarely enough. I ran one alone in 14 cases. In 5 it did the job, in 9 it didn't. Tokens of 60 seconds sound safe, and still 61 new agents came.

## Birth to end

We have frameworks for IAM and PAM. I wanted the same for agents, so I followed one job from its birth to its end and wrote down what has to be there. A person owns it and approves it. It gets one temporary identity and a short token. A broker uses the passwords. When the job is done, all of it goes, and somebody tries the old token.

<figure class="post-fig" style="margin:2rem 0"><img src="/assets/writing/agent-token-lab/fig5-birth-to-end.webp" width="1400" height="1020" loading="lazy" decoding="async" style="display:block;width:100%;height:auto;border-radius:12px" alt="Ten controls joined by wires: own it, approve it, birth, clean room, guard, broker, watch, end it, break glass and govern."><figcaption style="margin-top:.6rem">Ten controls for one job. <a href="/agent-token-lab/framework/">Open the framework in 3D</a>.</figcaption></figure>

I tested the parts, and not all ten as one system. The page says which is which.

## If you do one thing on Monday

1. Take one agent you already have, in a test system.
2. Switch it off the way you would in an emergency.
3. Try its old token every 15 seconds.
4. Write down when it stops working.

If that takes longer than you thought, you've found your first job.

## What I haven't tested

- In 14 of the 16 cases the agents were small programs, not AI models. The results are about access, not about how an AI behaves.
- The sign-in server was Keycloak, one version, in development mode. The payment service and the broker were written for the lab.
- I haven't tested MCP servers, RAG or a document with a hidden instruction. Nobody in my lab was trying to break in.
- One more case is still being checked, so it isn't here.

An AI assistant helped me build the lab and write about it. It gave me no results before I locked my guesses.

## Everything is free

- [The lab page](/agent-token-lab/): 16 cases in 3D. Lock your own guess before you see mine
- [The book](/agent-token-lab/book/): 214 pages in the second edition, with workflows you can use, a roadmap and the cost
- [The white paper](/agent-token-lab/agents-need-an-ending-white-paper.pdf): 18 pages for people who decide
- [The code, the guesses and the results](https://github.com/trivediroshan1-ui/trivediroshan1-ui.github.io/tree/main/agent-token-lab) on GitHub

When you switch off an agent at work, how many seconds does it keep going?
