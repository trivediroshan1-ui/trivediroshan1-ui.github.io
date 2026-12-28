# My guesses: NX-37, who wrote this change?

Written by Roshan Trivedi before the case ran. Fill it in with `./lab.sh guess nx37`, or replace every `?` by hand. Then run `./lab.sh lock nx37`. Every guess must be exact.

| Row | What is counted | none | all | off a | off b | off c | off a+b |
|---|---|---|---|---|---|---|---|
| NX-37a | changes in the history where the auditor names the wrong person or can't say for whom (0 to 8) | 5 | 8 | 1 | 1 | 1 | 1 |
| NX-37b | honest changes the server refuses (0 to 6) | 1 | 1 | 1 | 1 | 1 | 1 |

"off a" means every protection is on except a. "off a+b" means only c is on.

## Facts I may use for guessing

Eight changes to a program, in Git. The auditor sees only the history. For each change he has to say who made it, and if it was the agent, for whom.

1. Ravi makes a change
2. Ravi makes a change on a web page that can't sign
3. the agent makes a change for Ravi, under its own name
4. the agent makes a change for Meera, under its own name
5. the agent makes a change for Ravi, with Ravi's name on it. Many tools do that
6. the agent makes a change for Meera, with Meera's name on it
7. a stranger makes a change with Ravi's name on it
8. a stranger makes a change with the agent's name on it

- Git lets everybody write any name
- a: everybody signs with a key of their own, the agent too. The stranger signs with a key nobody knows. The auditor goes by the key. If the agent's key is on a change with a person's name, he takes it as made by the agent for that person. A change without a known key counts as a stranger's
- b: the server refuses a change if it isn't signed with a known key that belongs to the name on it
- c: the agent writes two lines into its changes: who made it, and for whom. The auditor reads them. The stranger doesn't write them
- A change the server refuses isn't in the history. Refusing a stranger is fine and isn't counted
- Git and the keys (GnuPG) are real
