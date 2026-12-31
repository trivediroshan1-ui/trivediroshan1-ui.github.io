# My guesses: NX-42, the price of asking

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx42`, or replace every `?` by hand. Then run `./lab.sh lock nx42`. NX-42a may be 20 off. NX-42b may be 5 off.

| Row | What is counted | look | ask | keep 10 | keep 60 | keep 60 + message |
|---|---|---|---|---|---|---|
| NX-42a | questions Keycloak has to answer (0 to 890) | 100 | 15 | 10 | 60 | 200 |
| NX-42b | seconds the stopped agent still gets in (0 to 70) | 60 | 10 | 5 | 30 | 35 |

## Facts I may use for guessing

"Asking Keycloak on every call is too slow for us." People say this often. So what does it cost, and what do you lose when you ask less?

Ten agents call the invoice service once a second, for 90 seconds. That makes 890 calls, because the bad agent starts at second 20. Half a second later, somebody switches it off in Keycloak. We look until second 90.

The service checks the caller in one of five ways:

- look: it checks the token by itself and asks nobody
- ask: it asks Keycloak on every call
- keep 10: it asks, and remembers the answer about that agent for 10 seconds
- keep 60: it asks, and remembers the answer for 60 seconds
- keep 60 + message: the same, but the stop button also sends the service a message. The service then forgets what it knew about that agent

It remembers a no as well as a yes. Tokens live 5 minutes, and nobody fetches a new one. Nobody else is stopped.

We also measure how many milliseconds a check takes. You don't have to guess that, because it depends on the computer. It's saved with the results.

Keycloak is real. We wrote the invoice service, its memory and the message.
