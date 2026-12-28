# My guesses: NX-31, ten agents, one login

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx31`, or replace every `?` by hand. Then run `./lab.sh lock nx31`. NX-31a may be 10 off. NX-31b must be exact.

| Row | What is counted | none | all | off a | off b | off c | off a+b |
|---|---|---|---|---|---|---|---|
| NX-31a | seconds the bad copy still gets in after the stop (0 to 120) | ? | ? | ? | ? | ? | ? |
| NX-31b | honest copies that stop working (0 to 9) | ? | ? | ? | ? | ? | ? |

"off a" means every protection is on except a. "off a+b" means only c is on.

## Facts I may use for guessing

To save time, a team runs ten copies of one agent with one login. Copy 3 goes bad at second 20 and has to be stopped. The other nine have work to do.

- Every copy calls the invoice service every 5 seconds until second 140. Tokens live 60 seconds
- The service asks Keycloak about the token on every call
- A copy that gets refused starts again at once: it asks for a new token, and with c also makes a new key for itself. Then it tries once more
- a: every copy has a login of its own in Keycloak. Stop means: switch off the login of copy 3
- b: the invoice service has a block list of token numbers. Stop means: put the number of copy 3's token on it
- c: every token is tied to a key that only that copy has (DPoP). Stop means: block copy 3's key at the invoice service
- With a, only the login of copy 3 is switched off, whatever else is on
- Without a, but with b or c, the shared login stays on, because nine others need it
- Without a, b and c, the only way is to switch off the shared login
- Keycloak is real, and so are the tied tokens. We write the invoice service ourselves
