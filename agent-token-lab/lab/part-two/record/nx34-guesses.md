# My guesses: NX-34, was it Asha or her agent?

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx34`, or replace every `?` by hand. Then run `./lab.sh lock nx34`. Every guess must be exact.

| Row | What is counted | none | all | off a | off b | off c | off a+b |
|---|---|---|---|---|---|---|---|
| NX-34a | payments by the agent that go into the book as Asha's own (0 to 6) | ? | ? | ? | ? | ? | ? |
| NX-34b | Asha's own payments that go into the book as an agent's (0 to 6) | ? | ? | ? | ? | ? | ? |

"off a" means every protection is on except a. "off a+b" means only c is on.

## Facts I may use for guessing

Twelve payments arrive. Six come from Asha herself: three from the portal, two from her phone app and one from the new desktop app. Six come from her agent, each in another way:

1. with a token copied from her browser
2. it signed in at the portal itself, with her password
3. with an ordinary token exchange
4. with a delegated token, the kind that names the agent
5. with a token it got after she said yes on her phone
6. as itself, with its own login

The payment service has to write down who paid.

- Without protection, the service writes down the user name in the token
- a: the service also looks for the field that names an agent ("act")
- b: the service has a list of apps for people: portal and phone app. The list was made before the desktop app came. A token from anything else counts as an agent's
- c: Asha's three apps tie every token to a key in the device (DPoP). A token from one of her apps without the right key counts as an agent's. The portal gives a key to whoever signs in there
- Keycloak and all twelve tokens are real. We write the payment service ourselves
