# My guesses: NX-38, a new key while it works

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx38`, or replace every `?` by hand. Then run `./lab.sh lock nx38`. NX-38a must be exact. NX-38b may be 10 off.

| Row | What is counted | none | all | off a | off b | off c | off a+b |
|---|---|---|---|---|---|---|---|
| NX-38a | jobs that break (0 to 10) | 1 | 2 | 1 | 2 | 3 | 4 |
| NX-38b | seconds a thief with the old key can still get new tokens (0 to 120) | 65 | 90 | 1 | 1 | 1 | 1 |

"off a" means every protection is on except a. "off a+b" means only c is on.

## Facts I may use for guessing

Ten jobs run with the same agent login. The key gets changed while they work, because somebody may have a copy.

- The jobs start four seconds apart, at second 0, 4, 8 and so on up to 36. Each needs a valid token for 100 seconds
- Tokens live 60 seconds. A job asks for the next one 5 seconds before the old one runs out. If it doesn't get one, the job breaks
- At second 45 the key changes in Keycloak. The vault hears about the new key ten seconds later
- Without b, a job reads the key from the vault once, when it starts
- a: Keycloak lets the old key work next to the new one for 60 more seconds. This is a built-in feature
- b: a job reads the key from the vault every time it needs a token
- c: a job that gets refused waits 4 seconds and tries again, up to four times
- The thief asks for a new token with the old key every two seconds
- Keycloak is real. The vault is a small stand-in
