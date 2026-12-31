# My guesses: NX-41, the list that went old

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx41`, or replace every `?` by hand. Then run `./lab.sh lock nx41`. Every guess must be exact.

| Row | What is counted | none | all | off a | off b | off c | off a+b |
|---|---|---|---|---|---|---|---|
| NX-41a | ways in that still work 90 seconds after the stop (0 to 9) | 40 | 30 | 20 | 10 | 5 | 1 |
| NX-41b | things Ben needs that stopped (0 to 3) | 1 | 2 | 0 | 1 | 3 | 1 |

"off a" means every protection is on except a. "off a+b" means only c is on.

## Facts I may use for guessing

The question comes from Mohommed Motahir Alam's comment on LinkedIn: how do you keep the list of ways in current when the agent picks up a new tool or a new saved password?

On day one, the team writes down every way in that pay-agent has. After that, the agent gets more. Then somebody stops it, with the list in hand. pay-agent has nine ways in:

| Way in | How it came | On the list from day one? |
|---|---|---|
| its own key | day one | yes |
| invoice-tool | day one | yes |
| the export password | day one | yes |
| mail-tool | later. The platform team added it after a request | no |
| file-tool | later. Asha added it in Keycloak in a hurry, without a request | no |
| a helper | later. pay-agent made it in Keycloak by itself | no |
| the month-end password | later, after a request. Saved, but not in use right now | no |
| the quick-fix password | later. Ben shared his own account, without a request | no |
| a database session that is open right now | pay-agent opened it with the quick-fix password | no |

Ben needs three things: ben-agent, mail-tool (he uses the same key) and his report, which uses the quick-fix account.

The stop is the same in every column. Everything on the list gets switched off: a key in Keycloak for everybody who uses it, and a database account for everybody too, with the sessions it has open.

- a: every request puts the new tool or password on the list
- b: at the stop, somebody also reads the systems' own records, and switches off what they find there. In Keycloak's log: what pay-agent made, and what that made. In the database: which accounts pay-agent is connected with at that moment
- c: every database password changes once a minute. pay-agent and Ben's report ask a broker for the new one. The broker first asks Keycloak whether the agent that asks is still switched on
- Every tool has a key of its own in Keycloak. Who holds the key can use the tool
- A password counts as a way in if pay-agent can still sign in to the database with it, or with a new one from the broker
- Tokens live 60 seconds
- Keycloak, its log and PostgreSQL are real. The list and the broker are written for this lab
