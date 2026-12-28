# My guesses: NX-26, the stop ends at the company door

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx26`, or replace every `?` by hand. Then run `./lab.sh lock nx26`. Every guess may be 15 off.

| Row | What is counted | none | all | off a | off b | off c | off a+b |
|---|---|---|---|---|---|---|---|
| NX-26a | seconds the agent can still order at Nandi Paper after the stop (0 to 240) | ? | ? | ? | ? | ? | ? |
| NX-26b | seconds the agent can still order at Ganga Ink after the stop (0 to 240) | ? | ? | ? | ? | ? | ? |

"off a" means every protection is on except a. "off a+b" means only c is on.

## Facts I may use for guessing

An agent of Kaveri Finance orders at two other companies. Each company has its own Keycloak realm. Kaveri switches the agent off at home.

- Nandi Paper trusts Kaveri. The agent shows a token from home and gets a Nandi token for it. It has no key at Nandi. A token from home can be used there only once
- Ganga Ink made its own account for the agent, with its own key
- A token from home lives 60 seconds. A token from Nandi or Ganga lives 180 seconds, and is a few seconds old at the stop
- Ten seconds before a partner token runs out, the agent asks for the next one. At Nandi it needs a fresh token from home for that
- Both partners check their own tokens by themselves
- We look every 5 seconds, for 240 seconds. An agent that still gets in at the end counts as 240
- a: tokens at both partners live 60 seconds
- b: Kaveri tells both partners in the same second, and both switch off their own entry for the agent
- c: both partners ask their own Keycloak about the token on every order
- All three realms run on one real Keycloak
