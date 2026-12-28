# My guesses: NX-25, the stop button as a weapon

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx25`, or replace every `?` by hand. Then run `./lab.sh lock nx25`. NX-25a must be exact. NX-25b may be 5 off.

| Row | What is counted | none | all | off a | off b | off c | off a+b |
|---|---|---|---|---|---|---|---|
| NX-25a | honest jobs that didn't get finished (0 to 10) | ? | ? | ? | ? | ? | ? |
| NX-25b | last second at which the bad agent still gets in (0 to 60) | ? | ? | ? | ? | ? | ? |

"off a" means every protection is on except a. "off a+b" means only c is on.

## Facts I may use for guessing

A company has a watcher that stops agents by itself. Somebody bad uses it against the company.

- A bad agent asks for a payment that isn't on any job card, once a second, from second 1 to second 60. It has a real login of its own, but it signs each request with somebody else's name: honest-1, then honest-2, up to honest-10, and then from the start again
- The payment service refuses every one of those payments, and writes the name from the request in its log
- The watcher reads the log every second. An agent named there gets switched off in Keycloak at once
- The payment service asks Keycloak about the token on every request. An agent that is off can't do anything
- Ten honest agents each have five payments to make. They start at second 10 and pay once every five seconds. After a refusal they try again every second. At second 60 the day is over
- a: the log takes the name from the token, not from the request
- b: every stop gets looked at by a person after 20 seconds. The person knows who is who, turns the honest ones back on, and the watcher leaves those alone from then on
- c: the watcher may stop at most two agents by itself. After that it waits for a person, and nobody comes before second 60
- Keycloak is real. We write the watcher and the payment service ourselves, so this is a design lesson
