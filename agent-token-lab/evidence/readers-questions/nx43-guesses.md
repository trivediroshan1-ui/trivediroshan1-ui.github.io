# My guesses: NX-43, one door out

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx43`, or replace every `?` by hand. Then run `./lab.sh lock nx43`. Every guess must be exact.

| Row | What is counted | none | all | off a | off b | off c | off a+b |
|---|---|---|---|---|---|---|---|
| NX-43a | ways in that still work 6 seconds after the stop (0 to 7) | 0 | 2 | 3 | 3 | 3 | 3 |
| NX-43b | ways in that still work 90 seconds after the stop (0 to 7) | 1 | 2 | 3 | 3 | 3 | 3 |

"off a" means every protection is on except a. "off a+b" means only c is on.

## Facts I may use for guessing

The idea comes from Marcin Marzec's comment on LinkedIn: each agent has its own identity, its connections leave through one controlled exit, and when a run hits its time limit, everything it started is stopped with it.

pay-agent runs in a room of its own. The stop is the same in every column: pay-agent is switched off in Keycloak. There are seven ways in:

| Way in | Where |
|---|---|
| pay-agent's own key | in the room |
| a helper it made, with a key of its own | in the room |
| an open database session | in the room |
| the saved database password | in the room |
| the helper's key, copied to a laptop | outside |
| the saved password, copied to a laptop | outside |
| an export that pay-agent handed to another service before the stop | outside |

- a: everything in the room goes out through one door. The stop also closes that door, and cuts the lines that are open
- b: nothing in the room ever sees a key or a password. A broker outside keeps them and signs in for the programs in the room. So there's nothing to copy to a laptop, and those two ways don't exist. Nobody tells the broker about the stop
- c: the run has a time limit. It's reached 60 seconds after the stop, and then every program in the room is ended
- Without a, the programs in the room connect straight to the systems. The laptop never goes through the door
- The invoice service checks tokens by itself. Tokens live 60 seconds
- Keycloak, PostgreSQL, the programs and their connections are real. We wrote the door, the broker, the invoice service and the export
