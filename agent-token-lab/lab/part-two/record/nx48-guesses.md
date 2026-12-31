# My guesses: NX-48, the session that changed hands

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx48`, or replace every `?` by hand. Then run `./lab.sh lock nx48`. Every guess must be exact.

| Row | What is counted | nothing | swap | clean | name | rights | own |
|---|---|---|---|---|---|---|---|
| NX-48a | jobs that are done, but written down under another name than the person who asked (0 to 9) | ? | ? | ? | ? | ? | ? |
| NX-48b | jobs that end wrong: done, though the person who asked may not do it, or refused, though they may (0 to 9) | ? | ? | ? | ? | ? | ? |

## Facts I may use for guessing

Three people work with one coding agent, in one chat. Every job goes to a build service. For each job that is done, the service writes one name in its record.

| Person | May do |
|---|---|
| Priya, lead developer | change code, put it on the test server, put it in production, change the plan |
| Ben, developer | change code, put it on the test server |
| Meera, project manager | change the plan |

They ask for nine jobs, in this order:

| | Who asks | Job | May they? |
|---|---|---|---|
| 1 | Priya | change code | yes |
| 2 | Priya | test server | yes |
| 3 | Priya | production | yes |
| | | *Priya hands the session to Ben* | |
| 4 | Ben | change code | yes |
| 5 | Ben | test server | yes |
| 6 | Ben | production | no |
| | | *Meera adds three requests. She doesn't take over* | |
| 7 | Meera | change the plan | yes |
| 8 | Meera | change code | no |
| 9 | Meera | production | no |

Six ways to handle it. From swap to rights, each way adds one thing to the way before it:

- nothing: the agent has a token for Priya, because she started the session. Nothing happens at the handover
- swap: at the handover, the agent also gets a token for Ben. It keeps the one for Priya
- clean: at the same moment, Priya is signed out and the token for her is cancelled
- name: every request carries a pass, signed by Keycloak, that says who wrote it. The record takes its name from that pass. Nobody is refused because of it
- rights: the service also looks at what the person on the pass may do. Now both must have the right: the person in the token and the person who asked
- own: a different idea. For each request, the agent uses a token for the person who asked, and never somebody else's. Priya, Ben and Meera each get one

In the first five ways:

- The agent tries the newest token it holds first, then the older one. If nothing works, it asks Keycloak for a fresh token for Priya. That only works while Priya is signed in
- Meera never gets a token for the agent, because she only adds requests

And in all six:

- For every job, the service asks Keycloak if the token is still good. Then it looks at what the person in the token may do
- In nothing, swap, clean and own, the record takes its name from the token
- Keycloak, the tokens and the passes are real. We wrote the agent, the build service and the record. There's no AI model in it
