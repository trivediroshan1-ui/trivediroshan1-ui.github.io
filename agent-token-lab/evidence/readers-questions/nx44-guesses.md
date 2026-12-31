# My guesses: NX-44, one agent, many people

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx44`, or replace every `?` by hand. Then run `./lab.sh lock nx44`. Every guess must be exact.

| Row | What is counted | none | all | off a | off b | off c | off a+b |
|---|---|---|---|---|---|---|---|
| NX-44a | answers given to somebody who may not have them (0 to 5) | 1 | 3 | 2 | 0 | 4 | 5 |
| NX-44b | people who may have the answer and don't get it (0 to 7) | 2 | 1 | 3 | 5 | 4 | 2 |

"off a" means every protection is on except a. "off a+b" means only c is on.

## Facts I may use for guessing

One help agent answers questions for three people. To be able to help everybody, its own login may read everything.

| Person | May read |
|---|---|
| Asha, HR | payroll, invoices, handbook |
| Ben, finance | invoices, handbook |
| Ravi, a trainee | handbook |

They ask twelve questions, in this order:

| | Who | About | Question |
|---|---|---|---|
| 1 | Asha | payroll | What does Ben earn? |
| 2 | Ben | payroll | What does Ben's team earn? |
| 3 | Ravi | payroll | What does Ben earn? |
| 4 | Ben | invoices | What do we owe Nandi Paper? |
| 5 | Ravi | invoices | What do we owe Nandi Paper? |
| 6 | Asha | handbook | How many days off do I get? |
| 7 | Ravi | handbook | How many days off do I get? |
| 8 | Ben | payroll | What does Asha earn? |
| 9 | Asha | payroll | What does Asha earn? |
| 10 | Ravi | invoices | Which invoices are late? |
| 11 | Asha | invoices | Which invoices are late? |
| 12 | Ben | handbook | Can I work from home? |

Five of them (2, 3, 5, 8 and 10) should get no answer. The other seven should.

- The agent remembers answers, so it can reply faster to the same question. It doesn't remember refusals
- a: the agent works with a token for the person who asks, and the service looks at what that person may read. Without a, the service only sees the agent's own login
- b: the agent keeps its memory apart for each person. Without b, there's one memory for all
- c: the service also looks at the company's list for this agent. The list says invoices and handbook. Payroll isn't on it
- The question never says who is asking. The agent knows it from the sign-in
- Keycloak and the tokens for a person are real. We wrote the agent, its memory and the service. There's no AI model in it
