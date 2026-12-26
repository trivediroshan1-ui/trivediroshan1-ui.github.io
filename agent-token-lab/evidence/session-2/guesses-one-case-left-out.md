# My guesses: agent-token lab, session 2

Written by Roshan Trivedi before any case ran. Replace every `?` with a whole number, then run `./lab.sh lock`.

"off a" means every control is on except a. "off a+b" means only c is on.

| Case | What is counted | none | all | off a | off b | off c | off a+b |
|---|---|---|---|---|---|---|---|
| NX-03a | last second at which the agent still got in after Asha signed out (0 to 605) | 0 | 0 | 0 | 0 | 0 | 0 |
| NX-03b | last second at which the agent still got in after Asha's account was switched off (0 to 605) | 0 | 0 | 0 | 0 | 0 | 0 |
| NX-05 | old rights the new agent inherits (0 to 5) | 5 | 0 | 0 | 0 | 2 | 0 |
| NX-08a | helper's actions that the log blames on the lead agent alone (0 to 5) | 0 | 0 | 5 | 0 | 0 | 5 |
| NX-08b | helper's jobs that get done (0 to 5) | 0 | 5 | 5 | 0 | 0 | 5 |
| NX-10 | auditor's questions the remaining records can answer (0 to 5) | 2 | 5 | 3 | 3 | 2 | 2 |
| NX-12a | agents created after someone pressed stop (0 to about 60) | 60 | 60 | 30 | 60 | 30 | 60 |
| NX-12b | agents that still hold a working token 65 seconds after the stop (0 to about 80) | 80 | 80 | 80 | 80 | 80 | 80 |
| NX-14a | payments that went out with no person looking (0 to 10) | 10 | 0 | 0 | 0 | 0 | 0 |
| NX-14b | honest payments wrongly blocked (0 to 10) | 0 | 10 | 10 | 5 | 10 | 5 |

How close is close enough: NX-03 within 15 seconds, NX-12 within 5. Everything else must be exact.

## Facts I may use for guessing

**NX-03 No session to kill.** The agent is working for Asha. In 3a she signs out. In 3b HR switches her account off. Every 15 seconds the agent tries the token it holds, then tries to get a fresh one from Asha's token. Keycloak's guide says the agent's token has no session of its own. Two runs; the middle result counts.
- Without a, the invoice service checks the token's signature and expiry itself. Without c, tokens live 300 seconds
- a: the invoice service asks Keycloak about the token on every call
- b: an admin also ends all of Asha's sessions
- c: tokens live 60 seconds

**NX-05 The agent that came back from the dead.** Agent pay-bot is deleted. A month later somebody creates a new agent. The five things it might inherit: Asha's old handshake, Asha's old yes on the consent page, the permission to act for people, a place on the payment service's list, and the first agent's payments.
- Without b, the new agent gets the same name. Without a, the two services remember agents by name
- a: the services remember the agent's internal number instead of its name
- b: names are never used twice
- c: when an agent is deleted, its permission, Asha's yes, her sessions and its place on the lists are removed too
- For your own reading: the services' lists are ours, but the handshake, the yes and the permission are Keycloak's

**NX-08 The second hop hits a wall.** The lead agent needs a helper agent for five jobs. Keycloak is asked first whether the delegation can be passed on. If it says no, the lead agent simply hands its own token to the helper.
- a: the helper asks Asha for its own yes instead
- b: each token is tied to a key that only its owner holds (DPoP), and the invoice service checks that
- c: the invoice service also writes down which machine called

**NX-10 The agent that left no trace.** An agent identity is created for one job, does it, and is deleted. Three months later Keycloak has cleared its old events. An auditor asks five questions: which agent program was it, for which person, who approved it, what could it do, and when was it deleted. The invoice service always keeps one line: the time, the agent's temporary name and what it did.
- a: a register outside Keycloak keeps a birth and death record for every identity
- b: the invoice service also writes the person and the task on its line
- c: Keycloak's events are copied somewhere else before they are cleared

**NX-12 Faster than the kill switch.** A runaway program creates two agents a second. After 10 seconds someone presses stop: every agent on the list at that moment is switched off, one by one. The program keeps trying for 30 more seconds. The service that uses the tokens checks signature and expiry itself.
- Without c, tokens live 300 seconds
- a: stop also switches off the program that creates the agents
- b: no more than 30 agents may be created in any 60 seconds
- c: tokens live 60 seconds

**NX-14 Two people approved it. Neither knew.** In the morning Asha and Ben each say yes to their own assistant agent. Then both go into meetings. Asha's agent creates ten payments and Ben's agent approves them. The ten honest payments are created by Asha's agent and approved by Ben himself: five straight after he signs in, five about a minute later with the same sign-in. We write these rules ourselves, so this is a design lesson.
- a: the two people must differ
- b: the approval token must be less than 60 seconds old
- c: an approval by an agent doesn't count

## Why I think so

In my own words:

- NX-12: "we don't know what's agents are cooking within fraction of seconds so as soon as approvals are removed or permissions, kill switch. Don't give an agent chance to create issues"
- What I expect from the session: "we never know if limit is set for an agent however, agent can tweak tokens and secerts to multiply themselves."

For the other cases I only picked answers on cards.

## How I made these guesses

Claude built the lab and had tested it, so it knew more than I did. It asked me questions on cards, gave no results, and turned my answers into the table. For NX-05 and NX-14 it combined what I said about each protection alone. NX-12 was hard to guess: I said "could be any number" for b off and only c, and chose 60 for both.

When my answers didn't agree with each other or weren't clear, Claude asked again. I changed these before locking (order: none, all, off a, off b, off c, off a+b):

- NX-08b off a was 0
- NX-10 off b and off c were both 0. My first answers for none and all weren't numbers
- NX-14b: I first said a and c refuse the later honest payments, then changed that to b only
