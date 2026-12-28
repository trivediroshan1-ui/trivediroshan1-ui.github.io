# My guesses: NX-24, the work goes on behind the MCP server

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx24`, or replace every `?` by hand. Then run `./lab.sh lock nx24`. Every guess may be 5 off.

| Row | What is counted | none | all | off a | off b | off c | off a+b |
|---|---|---|---|---|---|---|---|
| NX-24 | rows that left the database after the stop (0 to 118) | 0 | 59 | 59 | 59 | 59 | 65 |

"off a" means every protection is on except a. "off a+b" means only c is on.

## Facts I may use for guessing

- An agent asks an MCP server to export invoices. The server starts the export and answers at once. The rows follow in the background, one a second, 40 rows for each export. The MCP server uses its own database account
- When an export is over, for whatever reason, the agent asks for the next one straight away. It keeps trying until second 130
- At second 12 somebody switches the agent off in Keycloak
- Tokens live 60 seconds. The MCP server checks the token on every request by itself, without asking Keycloak
- a: the MCP server asks Keycloak about the token on every request
- b: a running export asks Keycloak every 5 rows if the agent is still allowed
- c: the stop button also tells the MCP server, once, and the server cancels everything this agent has running
- The MCP server is built with the official Python toolkit, version 2.3.0. Keycloak and PostgreSQL are real
