# My guesses: NX-23, the line goes down

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx23`, or replace every `?` by hand. Then run `./lab.sh lock nx23`. NX-23a may be 15 off. NX-23b must be exact.

| Row | What is counted | none | all | off a | off b | off c | off a+b |
|---|---|---|---|---|---|---|---|
| NX-23a | seconds the stopped agent still gets in (0 to 320) | ? | ? | ? | ? | ? | ? |
| NX-23b | honest jobs that break because the line is down (0 to 10) | ? | ? | ? | ? | ? | ? |

"off a" means every protection is on except a. "off a+b" means only c is on.

## Facts I may use for guessing

Everybody says: use short tokens and ask the sign-in server every time. This case asks what that costs on a bad day.

**NX-23a.** Somebody switches the agent off. In the same second the line between the company and Keycloak goes down, for 60 seconds. For how many seconds does the invoice service still let the agent in? We look every 5 seconds.

**NX-23b.** Another day, and nobody stops anybody. Ten honest agents start 10 seconds apart, at second 0, 10, 20 and so on. Each works for 40 seconds and calls the invoice service every 4 seconds. The line is down from second 30 to 90. One refused call breaks the job.

- Normal tokens live 5 minutes, and the invoice service checks them by itself
- An agent asks for a new token 3 seconds before the old one runs out. If the line is down, it goes on with the old one. An agent that starts while the line is down can't get a token at all
- a: tokens live 15 seconds
- b: the invoice service asks Keycloak on every call. If the line is down, it says no
- c: the invoice service remembers. When it can't check, because the line is down, a yes from the last 90 seconds still counts. A clear no from Keycloak ends the memory
- The memory also covers a token that ran out while the line was down, because the agent had no way to get a new one
- Keycloak is real. The lab cuts the line in its own code
