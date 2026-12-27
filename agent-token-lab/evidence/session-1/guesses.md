# My guesses: agent-token lab, 25 December 2026

Written by Roshan Trivedi before any case ran. Replace every `?` with a whole number, then run `./lab.sh lock`.

"off a" means every control is on except a. "off a+b" means only c is on.

| Case | What is counted | none | all | off a | off b | off c | off a+b |
|---|---|---|---|---|---|---|---|
| NX-01 | things the agent can do that Asha's own token can't (0 to 3) | 1 | 0 | 0 | 0 | 0 | 1 |
| NX-04 | seconds after the admin window closes that the agent last got in as admin (0 to 605) | 60 | 120 | 300 | 120 | 120 | 600 |
| NX-06a | payments made and approved for the same person (0 to 10) | 10 | 0 | 10 | 0 | 0 | 10 |
| NX-06b | honest payments wrongly blocked (0 to 10) | 0 | 10 | 10 | 0 | 10 | 0 |
| NX-07 | removed agents that work again after the restore (0 to 4) | 4 | 0 | 0 | 3 | 0 | 4 |
| NX-09a | fake secrets that reached the agent (0 to 10) | 9 | 1 | 1 | 1 | 7 | 1 |
| NX-09b | things the agent holds that still work 65 seconds after the job (0 to 3) | 0 | 0 | 0 | 0 | 0 | 0 |

## Facts I may use for guessing

**NX-01.** Asha has the role finance-admin, but signs in asking only to read invoices. The three extras are: pay an invoice, read payroll, change bank details (needs the role).
- a: the agent's app is set up with read access only
- b: the API also checks what Asha approved
- c: the agent's app can't carry Asha's roles

**NX-04.** Asha gets admin, signs in, the agent gets its token, then her admin role is removed. This imitates just-in-time access; no PAM product is involved. Every 15 seconds the agent tries its token, then tries to get a fresh one from Asha's original token. Three runs; the middle result counts. A guess within 15 seconds is a match.
- a: tokens live 60 seconds instead of 300
- b: the API asks Keycloak about the token on every call
- c: a person with admin can't hand anything to an agent

**NX-06.** Asha's maker-bot creates a payment and her checker-bot approves it, 10 times. The 10 honest payments are created by Ben's maker-bot: 5 approved by Asha in person, 5 by Asha's checker-bot. We write these rules ourselves, so this is a design lesson, not a discovery.
- a: the two people must differ
- b: the two agents must differ
- c: no agent may approve

**NX-07.** Monday: 4 agents work, backup taken. Tuesday: 3 are disabled, and the 4th loses its permission to act for people. Wednesday: Keycloak is restored from Monday's backup.
- a: Tuesday's removals are applied again from a list kept outside Keycloak
- b: every agent's sign-in secret is changed after the restore
- c: a report compares the restored agents with Tuesday's list (it reports, it doesn't fix)

**NX-09.** Ten fake secrets: env file, environment variable, config file, shell history, git history, application log, API error, tool output, vault path, and the agent's own sign-in secret. The agent reads everything it can reach, then marks one invoice as paid.
- a: a temporary identity with a key made in memory, a 60-second token, and deletion after the job. Without a: a stored sign-in secret and a 300-second token
- b: a broker holds the database password. Without b: the agent fetches it from the vault
- c: a clean room. The company folder is closed, the environment is empty, and answers are scrubbed. The scrubber knows the words password, secret, token and api key when = or : follows, and logins inside web addresses. The invoice note is ordinary prose
- The three things it may hold: its access token, its sign-in credential, the database password

## Why I think so

- NX-01: "Asha can read but not write anything for example pay invoice." The agent can still read payroll. Protections a and b stop that.
- NX-04: "agent shut down or switched off and not restrated again unless there is a reason". I wasn't sure about this one.
- NX-06: rule a catches the bad payment. Rule b gets in the way of honest work.
- NX-07: "change the secert first, verify the agent token and should have permission to act else refuses"
- NX-09: "Temp identity matters; it will be disabled as soon as the task is completed. We have no need to maintain the whole life cycle of it."

## How I made these guesses

Claude built the lab and had seen test numbers. It asked me questions, gave no results, and turned my answers into the table. For a mix of protections it used what I said about each one alone. My first numbers for NX-01 (0 1 2 3 2 1), NX-04 (60 90 120 180 30 45, then 450 300 600 550 250 200) and NX-07 (3 3 2 1 4, last box unclear) were changed before locking, because I first read "no protection" as "nobody is allowed".

Before the lock, Claude also said two of my guesses don't fit with my other answers: 0 for NX-09b and 60 for NX-04, both with no protection. It asked me both again and I kept them.
