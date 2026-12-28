# My guesses: NX-22, Asha leaves the company

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx22`, or replace every `?` by hand. Then run `./lab.sh lock nx22`. Every guess must be exact.

| Row | What is counted | none | all | off a | off b | off c | off a+b |
|---|---|---|---|---|---|---|---|
| NX-22a | things of hers that still work after 90 seconds and have no owner now (0 to 6) | 0 | 0 | 0 | 0 | 0 | 0 |
| NX-22b | things her colleagues need that stopped (0 to 3) | 1 | 1 | 2 | 3 | 3 | 0 |

"off a" means every protection is on except a. "off a+b" means only c is on.

## Facts I may use for guessing

HR switches Asha's account off in Keycloak. That always happens, in every column. Six things are hers:

| Thing | Who made it | What the register says |
|---|---|---|
| pay-agent, works with Asha's own yes | the platform team | owner: Asha |
| report-agent, has its own key | Asha | owner: Asha |
| night-agent, has its own key | report-agent made it by itself | nothing. Nobody wrote it down |
| a database account for a nightly export | Asha | owner: Asha |
| a database account for a quick fix | Asha | nothing. Nobody wrote it down |
| shared-agent, Ben's team uses it every day | the platform team | owner: Asha |

Her colleagues need three things: shared-agent, ben-agent (Asha made it, the register says Ben) and a database account for Finance (Asha made it, the register says Finance).

- a: everything the register says is Asha's gets switched off
- b: somebody follows Keycloak's own log. Every agent Asha made gets switched off, and every agent that one of those made. Database accounts aren't in Keycloak's log
- c: before anything is switched off, the things colleagues use every day get a new owner and are left alone
- A thing counts for NX-22a if it still works and its owner is Asha or nobody
- Tokens live 60 seconds
- Keycloak, its log and PostgreSQL are real. The register is a list written for this lab
