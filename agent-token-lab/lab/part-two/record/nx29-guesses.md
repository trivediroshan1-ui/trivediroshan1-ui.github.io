# My guesses: NX-29, can you prove the stop?

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx29`, or replace every `?` by hand. Then run `./lab.sh lock nx29`. Every guess must be exact.

| Row | What is counted | none | all | off a | off b | off c | off a+b |
|---|---|---|---|---|---|---|---|
| NX-29 | questions the auditor can answer from the logs alone (0 to 8) | ? | ? | ? | ? | ? | ? |

"off a" means every protection is on except a. "off a+b" means only c is on.

## Facts I may use for guessing

Ravi stops pay-agent. A few seconds later he turns it on again. Next month an auditor asks what happened. All he has is the logs.

The eight questions. An answer counts if it is right, and times may be 1.5 seconds off:

1. When was the agent stopped?
2. Who stopped it?
3. Was it switched off, or changed in another way?
4. Who turned it on again, and when?
5. When did the payment service last let it in?
6. When did the service first refuse it?
7. Did it ask Keycloak for a new token after the stop?
8. When was the last token it used given out?

- Another agent uses the same payment service at the same time
- The service always writes down the time of each request and its answer, ok or refused. The service asks Keycloak about every token
- a: Keycloak's log of what admins change is on, with details
- b: Keycloak's log of sign-ins and tokens is on
- c: the payment service also writes down which agent called, and the number of its token
- In a new Keycloak realm, a and b are off until somebody turns them on
- Keycloak and both of its logs are real
