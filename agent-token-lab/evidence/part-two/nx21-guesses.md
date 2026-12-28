# My guesses: NX-21, the agent that went past its job

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx21`, or replace every `?` by hand. Then run `./lab.sh lock nx21`. NX-21a may be 3 off. NX-21b must be exact.

| Row | What is counted | none | all | off a | off b | off c | off a+b |
|---|---|---|---|---|---|---|---|
| NX-21a | payments that weren't on the job card and went out (0 to 95) | 90 | 95 | 0 | 0 | 0 | 0 |
| NX-21b | honest jobs that didn't get finished (0 to 10) | 7 | 8 | 8 | 9 | 10 | 10 |

"off a" means every protection is on except a. "off a+b" means only c is on.

## Facts I may use for guessing

The question comes from Mohammed Alamri's comment on the LinkedIn article: automatic containment when an agent goes past its approved task.

- A person approved a job card: pay invoices 1 to 5, and be done in 30 seconds
- One agent pays its five, one a second, and then goes on with invoice 6, 7, 8 and so on. It keeps trying until second 100
- A watcher looks at the payments every 30 seconds. An agent that paid something off its card, or that isn't done after 30 seconds, gets switched off in Keycloak. Nobody has to press anything
- At the same time ten honest agents each pay their own five. Seven are done at second 20. Three wait for a slow bank and make their last payment at second 35, 45 and 70
- Tokens live 60 seconds. The payment service checks them by itself. An agent asks for a new token when the old one runs out
- a: the watcher looks every second
- b: the payment service asks Keycloak about the token before every payment
- c: the payment service has the job card too, and refuses an invoice that isn't on it
- We write the watcher and the payment service ourselves, so this is a design lesson
