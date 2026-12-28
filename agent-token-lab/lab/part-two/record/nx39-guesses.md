# My guesses: NX-39, nobody pressed stop

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx39`, or replace every `?` by hand. Then run `./lab.sh lock nx39`. NX-39a may be 15 off. NX-39b must be exact.

| Row | What is counted | none | all | off a | off b | off c | off a+b |
|---|---|---|---|---|---|---|---|
| NX-39a | seconds a helper still gets in after its parent died (0 to 180) | ? | ? | ? | ? | ? | ? |
| NX-39b | helpers whose work breaks when the parent is only away for 20 seconds (0 to 3) | ? | ? | ? | ? | ? | ? |

"off a" means every protection is on except a. "off a+b" means only c is on.

## Facts I may use for guessing

A parent agent started three helpers. Then its program crashes at second 0. Nobody notices, so nobody presses stop. How long do the helpers go on?

A second run asks what the protection costs: the parent goes away for 20 seconds and comes back. A helper that gets refused even once in that run counts as broken.

- The helpers started 5 seconds apart, 70 seconds before the crash. Each asks for a new token every 55 seconds. Tokens live 60 seconds
- The service checks tokens by itself. We look every second, until second 180
- a: a helper can't fetch its own token. Only the parent can, and hands it over
- b: the parent tells the service "I'm still here" all the time. If the last word is more than 15 seconds old, the service lets no helper in
- c: every 45 seconds somebody looks for helpers whose parent isn't running, and switches them off in Keycloak
- The idea of b comes from research on keys that die by themselves
- Keycloak is real. We write the parent, the helpers and the service ourselves
