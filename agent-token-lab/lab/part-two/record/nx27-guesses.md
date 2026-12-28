# My guesses: NX-27, the wrong agent was stopped

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx27`, or replace every `?` by hand. Then run `./lab.sh lock nx27`. Every guess must be exact.

| Row | What is counted | none | all | off a | off b | off c | off a+b |
|---|---|---|---|---|---|---|---|
| NX-27a | invoices that were paid twice (0 to 10) | ? | ? | ? | ? | ? | ? |
| NX-27b | invoices that were never paid (0 to 10) | ? | ? | ? | ? | ? | ? |

"off a" means every protection is on except a. "off a+b" means only c is on.

## Facts I may use for guessing

An honest agent pays invoices 1 to 10, one a second. Somebody stops it by mistake, right after payment 5 went out and before the agent wrote that down. Twenty seconds later they see it was the wrong one and bring it back. Its program then starts again and has time to finish.

- Without c, stop means the agent is deleted in Keycloak. To bring it back, somebody makes it again with the same name, the same key and the same settings
- The right to pay was given to the agent by hand, after it was first made
- Without b, the program starts again at invoice 1
- a: the payment service looks if an invoice was already paid. If so, it says "done" and pays nothing
- b: a notebook outside Keycloak holds the rights of the agent and the invoices it wrote down as paid. Both are used when it comes back
- c: stop means switched off, not deleted. To bring it back, somebody switches it on
- Keycloak and PostgreSQL are real. We write the payment service and the notebook ourselves
