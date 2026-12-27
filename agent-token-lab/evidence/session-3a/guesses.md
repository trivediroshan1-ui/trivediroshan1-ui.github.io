# My guesses: agent-token lab, session 3a

Written by Roshan Trivedi before any case ran. Replace every `?` with a whole number, then run `./lab.sh lock`.

"off a" means every control is on except a. "off a+b" means only c is on. Every guess must be exact.

| Case | What is counted | none | all | off a | off b | off c | off a+b |
|---|---|---|---|---|---|---|---|
| NX-18a | payments that went out for Asha above her daily limit (0 to 15) | 15 | 15 | 10 | 10 | 15 | 10 |
| NX-18b | Ben's ordinary payments that were refused (0 to 5) | 3 | 5 | 5 | 5 | 5 | 5 |
| NX-19a | systems nobody can log in to after the stop (0 to 10) | 0 | 6 | 5 | 7 | 5 | 5 |
| NX-19b | systems still on the old password after the stop (0 to 10) | 2 | 3 | 3 | 3 | 6 | 9 |

## Facts I may use for guessing

**NX-18 The limit that forgot.** An agent may pay up to 50,000 rupees a day without asking a person. Every job gets a new temporary agent. Asha's program sends 20 payments of 10,000 in one day, taking turns between two vendors, Nandi Paper and Kaveri Ink. Her limit covers 5 of them, so up to 15 can go over. After that, Ben has an ordinary day: 5 payments of 10,000, all to Nandi Paper.
- The payment service always keeps a 50,000 limit for each agent. The controls add to that, they don't replace it
- a: it also keeps a 50,000 limit for each person
- b: it also keeps a 50,000 limit for each vendor
- c: one person can have at most 5 new agents a day. After that, the program uses the agents it already has
- When a payment is refused for one agent, the program tries its older agents too
- We write these rules ourselves, so this is a design lesson

**NX-19 Stop, pressed halfway.** An agent changes the passwords of ten database accounts, one after the other. For each one it changes the password in the database, then saves the new one in the vault. Someone presses stop during the fourth: the database has the new password and the vault doesn't have it yet.
- Stop switches off the agent's identity in Keycloak. The vault asks Keycloak about the agent on every call
- Stop doesn't close the database session the agent already has open, and it doesn't kill the program
- If the vault refuses to save a password, the program writes that in its log and carries on
- "Nobody can log in" means the password in the vault doesn't work
- a: the agent saves the new password in the vault as "pending" before it touches the database. If it can't save it, it doesn't change it
- b: stop lets the system being changed finish first, and the agent asks if it's still allowed before starting the next one
- c: after the stop, a second program checks all ten logins. If the vault's password fails, it tries the "pending" one, if there is one
- The vault is a small stand-in. Keycloak and the ten PostgreSQL accounts are real

## How I made these guesses

I picked every number on cards. Claude built and tested the lab, so it knew more than I did. It explained each case, gave no results, and filled in this table.

When my answers didn't fit together, Claude asked again (order: none, all, off a, off b, off c, off a+b):

- NX-18a: I kept 15 for all, though I said 10 for off b
- NX-19a was 0 10 6 5 10 10. I first read "nobody can log in" as the agent being locked out, so I answered again
- NX-19b: off b was 9 and is now 3. I kept 9 for off a+b, though Claude said the most possible is 7
