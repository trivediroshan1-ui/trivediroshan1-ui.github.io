# My guesses: NX-40, which button makes a noise?

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx40`, or replace every `?` by hand. Then run `./lab.sh lock nx40`. Every guess must be exact.

| Row | What is counted | switch it off | delete it | new key | sign Asha out | revoke its token | panic button | Asha's account off | its service account off |
|---|---|---|---|---|---|---|---|---|---|
| NX-40 | signals the payment service hears within ten seconds (0 or more) | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |

## Facts I may use for guessing

Keycloak 26.8 has an experimental feature: it can tell other services when something important happens (Shared Signals). Vendors and standards people see this as the way to make a stop reach everybody at once. So we press eight buttons, one per column, and listen.

- The payment service is registered to hear everything the feature offers: a session was ended, a key or password was changed, an account was switched off, switched on or deleted
- An agent works for Asha. It holds a token for her
- switch it off, delete it, new key: done to the agent, as in NX-20
- sign Asha out: all of her sessions end
- revoke its token: Keycloak is told that this one token is no longer good
- panic button: "nothing issued before now counts", for the whole realm
- Asha's account off: her account is switched off
- its service account off: in Keycloak every agent also has a hidden user account of its own. That one is switched off
- After each test we do something that must make a noise, to be sure that the service can hear
- The feature is experimental in this version. A later version may behave differently
