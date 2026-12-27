# Session 1: endings, limits and secrets

| Case | Question | Command | Time |
|---|---|---|---|
| NX-01 | How much more can the agent do than the person asked for? | `./lab.sh run nx01` | under a minute |
| NX-04 | The admin window closes. How long does the agent stay admin? | `./lab.sh run nx04` | about 11 minutes |
| NX-06 | One person, two agents. Does the two-person rule hold? | `./lab.sh run nx06` | under a minute |
| NX-09 | How many of ten fake secrets reach the agent? | `./lab.sh run nx09` | about 7 minutes |
| NX-07 | How many removed agents come back after a restore? | `./nx07.sh` | about 8 minutes |

Run NX-07 last. It replaces the lab's own database.

`./lab.sh hand` lets you do one sign-in yourself and read both tokens. It needs a browser on the same computer, so it doesn't work in a codespace that you open in the browser.

If something breaks, `./lab.sh logs` shows the last lines. A failed case saves nothing, so you can run it again. If you change anything in `lab/` after you lock, write down what and why in `record/CHANGES.md`. Never change a guess.

All steps and the safety rules are in the [main README](../README.md).
