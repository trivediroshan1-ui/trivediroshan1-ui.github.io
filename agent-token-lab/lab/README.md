# Run the agent-token lab yourself

Keycloak can let an agent act for a person. What happens at the edges? Fourteen cases on real Keycloak 26.8.4 and PostgreSQL 16, plus OpenBao 2.6.4 in session 3b. You guess first, lock the guess, then run.

All data is made up. The agents are small programs, not AI models. The two AI model cases are in [`evidence/ai-approver`](https://github.com/trivediroshan1-ui/trivediroshan1-ui.github.io/tree/main/agent-token-lab/evidence/ai-approver). A third one, NX-47, is in [`evidence/poisoned-note`](https://github.com/trivediroshan1-ui/trivediroshan1-ui.github.io/tree/main/agent-token-lab/evidence/poisoned-note).

| Folder | Cases | Time to run |
|---|---|---|
| [`session-1`](session-1) | NX-01, 04, 06, 07, 09 | about 30 minutes |
| [`session-2`](session-2) | NX-03, 05, 08, 10, 12, 14 | about 25 minutes |
| [`session-3a`](session-3a) | NX-18, 19 | about 2 minutes |
| [`session-3b`](session-3b) | NX-17 | about 12 minutes |

Part two is a kit of its own, with other commands. Read its README first.

| Folder | Cases | Time to run |
|---|---|---|
| [`part-two`](part-two) | NX-20 to 46, 48 | 1 to 6 minutes a case |

## What you need

A computer with Docker, or a GitHub codespace. No cloud account, and no money for licences.

## The steps

Go into one folder, then:

```
./lab.sh up        # starts Keycloak and the database
./lab.sh dry       # a check. Every line must end in ok. Nothing is measured
                   # now fill in record/guesses.md
./lab.sh lock      # locks your guesses and gives you a code of 64 characters
./lab.sh run       # session 3b. In the others, name the cases: ./lab.sh run nx06
./lab.sh report    # your guesses next to the results
./lab.sh clean     # deletes the containers, the database and the passwords
```

Don't open `lab/cases.py` before you lock. It tells you too much.

## Safety

- Use a computer or codespace with nothing private in it.
- In NX-09 the agent grabs every secret it can reach. Run it only through `./lab.sh`, which keeps it in a container. Never run the files in `lab/` directly.
- Never add another folder to `compose.yml`.
- Run one session at a time. They all use port 8080. Stop the last one with `docker compose stop`.
- If you find something that looks like a real security flaw, stop and tell the maker in private first.

## What it can't tell you

- One version of each product. Keycloak runs in development mode with a preview feature, so a later version may behave differently.
- The payment service, invoice service, broker, lists and limits are small programs written for this lab. Those cases are lessons about design, not faults in a product.
- One server each, almost no load, and nobody trying to break in.

One case isn't here yet, because it's still being checked.

Every command, value and result, and what each case sends and gets back, is in the [lab record](https://roshantrivedi.co.in/agent-token-lab/record/). Guess first, then read it.

**31 December 2026:** the script of NX-03 in `session-2` has the 2-second wait now. The first version of the kit missed it. See [`session-2/record/CHANGES.md`](session-2/record/CHANGES.md).

The code is under the MIT licence.
