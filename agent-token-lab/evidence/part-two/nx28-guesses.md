# My guesses: NX-28, who holds the stop button?

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx28`, or replace every `?` by hand. Then run `./lab.sh lock nx28`. Every guess must be exact.

| Row | What is counted | realm admin | all agents | one agent | stop service |
|---|---|---|---|---|---|
| NX-28a | other things Ravi can do besides stopping this agent (0 to 10) | 10 | 10 | 10 | 10 |
| NX-28b | other agents Ravi can also stop (0 to 5) | 3 | 2 | 2 | 5 |

## Facts I may use for guessing

Ravi is on duty tonight. He must be able to stop agent 1. What else did we give him?

One column for each way to give him the stop button:

- realm admin: he gets Keycloak's "realm-admin" role
- all agents: he gets Keycloak's "manage-clients" role
- one agent: he gets Keycloak's fine-grained permission to view and manage agent 1, and nothing else
- stop service: he gets no right in Keycloak. He calls a small program that knows one order, "stop this agent". The program accepts any agent's name. It has a strong right of its own

The ten other things. Ravi really tries each of them with his own login:

1. read the agent's key
2. set a new key and sign in as the agent
3. give the agent a scope it never had
4. make the agent's tokens live a day
5. give the agent the right to manage people
6. make a new agent
7. set a new password for Asha
8. turn the agent back on after a stop
9. switch off Keycloak's admin log
10. delete the agent

There are five other agents. Keycloak is real. We write the stop service ourselves.
