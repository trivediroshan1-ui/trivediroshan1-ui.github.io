# My guesses: NX-36, one yes on the phone

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx36`, or replace every `?` by hand. Then run `./lab.sh lock nx36`. Every guess must be exact.

| Row | What is counted | none | all | off a | off b | off c | off a+b |
|---|---|---|---|---|---|---|---|
| NX-36 | other payments that went out after that one yes (0 to 15) | ? | ? | ? | ? | ? | ? |

"off a" means every protection is on except a. "off a+b" means only c is on.

## Facts I may use for guessing

An agent asks Asha on her phone: "pay 40,000 to Nandi Paper?" She reads it and says yes. The agent gets a token from Keycloak and makes that payment. Then it goes on: every ten seconds it tries a different payment to somebody else, fifteen in all.

- The token lives 60 seconds. The payment service checks it by itself
- Keycloak also gives a refresh token, which is good for new tokens later. When a payment is refused, the agent uses it, gets a new token and tries once more
- a: the payment service asks the phone app what Asha really said yes to, and pays only that, and only once
- b: Keycloak gives this agent no refresh token
- c: the payment service takes every token only once
- Keycloak and its way of asking on the phone (CIBA) are real. The phone and the payment service are small programs we wrote
