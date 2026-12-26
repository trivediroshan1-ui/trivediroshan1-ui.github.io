# Session 2: names, stops and approvals

| Case | Question | Command | Time |
|---|---|---|---|
| NX-03 | She signs out. How long does her agent get in? | `./lab.sh run nx03` | about 11 minutes |
| NX-05 | Same name, new agent. What does it get from the old one? | `./lab.sh run nx05` | under a minute |
| NX-08 | One agent asks another for help. Whose name is in the log? | `./lab.sh run nx08` | under a minute |
| NX-10 | The agent is gone. How many of five questions can you answer? | `./lab.sh run nx10` | under a minute |
| NX-12 | Somebody presses stop. How many new agents appear? | `./lab.sh run nx12` | about 8 minutes |
| NX-14 | Two approvals. Did anybody look? | `./lab.sh run nx14` | about 2 minutes |

Run them one after another, never at the same time.

If something breaks, `./lab.sh logs` shows the last lines. A failed case saves nothing, so you can run it again. If you change anything in `lab/` after you lock, write down what and why in `record/CHANGES.md`. Never change a guess.

All steps and the safety rules are in the [main README](../README.md).
