# My guesses: NX-30, the yes that was taken back

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx30`, or replace every `?` by hand. Then run `./lab.sh lock nx30`. Every guess must be exact.

| Row | What is counted | none | all | off a | off b | off c | off a+b |
|---|---|---|---|---|---|---|---|
| NX-30a | payments that went out although something had changed (0 to 5) | ? | ? | ? | ? | ? | ? |
| NX-30b | honest payments that were held back (0 to 5) | ? | ? | ? | ? | ? | ? |

"off a" means every protection is on except a. "off a+b" means only c is on.

## Facts I may use for guessing

Ten payments wait in a queue. Each has a yes from a person. The first nine go out after 30 seconds, the tenth after 60 seconds.

Ten seconds after the yes, five things change:

1. Ben takes his yes back
2. Bela, who said yes to the second payment, leaves the company. Her account is switched off
3. The agent that should make the third payment is switched off
4. Somebody changes the amount of the fourth payment from 40,000 to 400,000
5. Bipin, who said yes to the fifth payment, is still here but may not approve payments any more

Payments 6 to 10 are honest. Nothing changes there.

- Without protection, the payment program pays everything that had a yes when it entered the queue
- a: right before it pays, the program looks again if the yes is still there
- b: right before it pays, the program asks Keycloak if that person may still say yes, and if the agent is still on
- c: a yes is good for this agent and this amount only, and for 40 seconds
- Keycloak and PostgreSQL are real. We write the payment program ourselves, so this is a design lesson
