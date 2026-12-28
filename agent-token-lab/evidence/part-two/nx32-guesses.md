# My guesses: NX-32, the harmless agent

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx32`, or replace every `?` by hand. Then run `./lab.sh lock nx32`. Every guess must be exact.

| Row | What is counted | direct | roles and groups | acting | try it |
|---|---|---|---|---|---|
| NX-32a | agents that can really read payroll and that the review finds (0 to 10) | 2 | 2 | 3 | 3 |
| NX-32b | agents the review names although they can't read payroll (0 to 10) | 2 | 2 | 4 | 4 |

## Facts I may use for guessing

Ten agents. Which of them can read payroll? Each column is one way to look.

- payroll-agent: has the role payroll.read
- hr-agent: has the role hr-team. That role contains payroll.read
- report-agent: is a member of the group finance. The group has payroll.read
- help-agent: may manage people, for example set a new password. Asha may read payroll
- ops-agent: may manage other agents, for example read their keys
- asha-agent: may act for Asha, and Asha said yes to it
- old-agent: has the role payroll.read, but the agent is switched off
- narrow-agent: has the role payroll.read, but its tokens are set up to leave the role out
- mail-agent: has nothing
- invoice-agent: has the role invoice.read

The four ways to look:

- direct: read the roles that were given to the agent itself
- roles and groups: also follow roles inside roles, and roles that come from a group
- acting: also name every agent that may manage people, manage agents or act for somebody
- try it: every agent uses everything it has, and really tries to get a payroll token

Keycloak is real. All reviews read Keycloak's own data.
