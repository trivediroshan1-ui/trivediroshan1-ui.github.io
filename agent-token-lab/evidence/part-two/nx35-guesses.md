# My guesses: NX-35, the agent that signs itself up

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx35`, or replace every `?` by hand. Then run `./lab.sh lock nx35`. Every guess must be exact.

| Row | What is counted | as installed | trusted address | ticket | ticket and rules |
|---|---|---|---|---|---|
| NX-35 | wishes that come true (0 to 9) | 1 | 2 | 2 | 3 |

## Facts I may use for guessing

An unknown agent comes to Keycloak and registers itself, the way many MCP programs do (dynamic client registration). It has nine wishes:

1. register, with no admin checking the details
2. call itself "Pay agent", exactly like an agent we already have
3. send people back to an address that isn't ours after they sign in
4. get a token of its own, with no person involved
5. be allowed to swap tokens for other tokens
6. ask for the payroll scope by name
7. skip the page where people say yes
8. register twenty more in one go
9. change its return address a day later, without asking

The four doors:

- as installed: a new Keycloak realm, nothing changed
- trusted address: an admin wrote the agent's address on the list of trusted hosts, and switched off the check of its web addresses. No ticket needed
- ticket: an admin hands out a ticket that is good for thirty registrations. Nothing else changed
- ticket and rules: each ticket is good for one registration. Keycloak adds the yes page to every newcomer, and refuses every return address that isn't ours, also later

Keycloak is real, and so are its rules for newcomers. MCP's newest version prefers another way to register. This case is about the way most servers still offer.
