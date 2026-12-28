# My guesses: NX-20, which button really stops it?

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx20`, or replace every `?` by hand. Then run `./lab.sh lock nx20`. Every guess must be exact.

| Row | What is counted | switch it off | delete it | new key | sign Asha out | revoke its token | panic button | all six |
|---|---|---|---|---|---|---|---|---|
| NX-20a | ways in still open 10 seconds after the stop (0 to 7) | 6 | 7 | 3 | 1 | 5 | 0 | 6 |
| NX-20b | ways in still open 90 seconds after the stop (0 to 7) | 5 | 6 | 7 | 7 | 1 | 0 | 7 |

## Facts I may use for guessing

One agent works for Asha. It has seven ways in, and all seven work before the stop:

1. the token it holds, at a service that checks tokens by itself (signature and time)
2. the same token, at a service that asks Keycloak every time
3. it asks Keycloak for a new token of its own
4. it asks Keycloak for a new token to act for Asha
5. a helper agent it made this morning, with the helper's own key
6. a database session it has open
7. the database password it saved

The buttons, one per column:

- switch it off: the agent is disabled in Keycloak
- delete it: the agent is deleted in Keycloak
- new key: the agent's secret is changed
- sign Asha out: all of Asha's sessions end
- revoke its token: Keycloak is told that this one token is no longer good
- panic button: "nothing issued before now counts", for the whole realm
- all six: all of them, one after the other

The agent's token lives 60 seconds and is a few seconds old at the stop. Asha's own token lives 5 minutes. Keycloak and PostgreSQL are real.
