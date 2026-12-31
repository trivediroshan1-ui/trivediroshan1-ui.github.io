# Part two: does stop mean stop, and what else is missing?

One kit, 28 cases. I ran 14 of them on 28 December 2026: nx20, 21, 22, 24, 25, 28, 32 to 38 and 40. My guesses and results are in [`evidence/part-two`](https://github.com/trivediroshan1-ui/trivediroshan1-ui.github.io/tree/main/agent-token-lab/evidence/part-two). I ran the other 14 on 31 December 2026. I guessed nx41 to nx44 and only measured the rest. Those are in [`evidence/readers-questions`](https://github.com/trivediroshan1-ui/trivediroshan1-ui.github.io/tree/main/agent-token-lab/evidence/readers-questions), and the answers are on [the page](https://roshantrivedi.co.in/agent-token-lab/questions/). Don't read either before you guess.

You need Docker, or a GitHub codespace with nothing private in it. All data is made up.

Every case has its own guess sheet and its own lock, so you can stop after any of them and go on another day.

```
./lab.sh up           # starts Keycloak and the database
./lab.sh dry          # a check. Seven lines, and every one must say ok
./lab.sh guess nx20   # shows the facts and asks for your numbers
./lab.sh lock nx20    # locks the guesses of one case
./lab.sh run nx20
./lab.sh measure nx21 # runs a case without a guess. You can't guess it blind after that
./lab.sh report       # your guesses next to the results
./lab.sh clean        # deletes the containers, the database and the passwords
```

| Block | Case | Question | Minutes |
|---|---|---|---|
| 1. Stop | nx20 | Six stop buttons, seven ways in. Which button closes what? | 2 |
| | nx21 | An agent goes past its job. How much gets out, and which honest agents get hit? | 2 |
| | nx22 | Asha leaves the company. Which of her agents are still at work? | 2 |
| | nx28 | Who holds the stop button, and what else can that person do? | 1 |
| | nx40 | Which button makes a noise that other systems can hear? (experimental feature) | 1 |
| | nx41 | The agent got new tools and passwords after you wrote the stop list. What does the stop miss? | 2 |
| | nx43 | One door out and a time limit. What do they close, and what not? | 2 |
| | nx45 | The stopped agent has friends. What do they do for it? | 2 |
| 2. Privilege | nx32 | Ten agents look harmless. Which can read payroll? | 1 |
| | nx33 | Checked at the door. What happens inside the session? | 1 |
| | nx34 | Was it Asha or her agent? | 1 |
| | nx35 | An unknown agent signs itself up. What does it get? | 1 |
| | nx36 | One yes on the phone. How many payments? | 3 |
| | nx37 | Who wrote this change? | 1 |
| | nx38 | The key changes while ten jobs run | 3 |
| 3. Wider | nx24 | The agent is off. Does its work behind the MCP server stop? | 3 |
| | nx25 | Can somebody use your stop button against you? | 2 |
| | nx26 | You stop an agent at home. Do your partners stop it too? | 5 |
| | nx29 | Can you prove when you pressed stop? | 1 |
| | nx39 | The parent agent dies. How long do its helpers go on? (research idea) | 5 |
| 4. More | nx23 | Short tokens and online checks, on the day the line goes down | 6 |
| | nx27 | It was the wrong agent. What does it cost to bring it back? | 1 |
| | nx30 | A yes is taken back while the payment waits | 1 |
| | nx31 | Ten agents share one login. Can you stop just one? | 3 |
| 5. Every day | nx42 | What does it cost to ask Keycloak on every call, and what do you lose if you ask less? | 2 |
| | nx44 | One help agent, three people. Who gets whose answers? | 1 |
| | nx46 | You watch an agent for a week and give it what it used. What did you miss? | 1 |
| | nx48 | Priya hands her session with the agent to Ben, and Meera adds to it. Whose name is in the record, and whose rights does the agent use? | 1 |

nx47 uses two real AI models, so it isn't in this kit. It runs on GitHub: [`evidence/poisoned-note`](https://github.com/trivediroshan1-ui/trivediroshan1-ui.github.io/tree/main/agent-token-lab/evidence/poisoned-note).

Don't open the files in `lab/` before you lock. They tell you too much.

It uses port 8080, so stop the older labs first. Run `./lab.sh clean` before you delete this folder. Otherwise the old database stays, and a new download can't open it. If something breaks, `./lab.sh logs` shows the last lines. A failed case saves nothing, so you can run it again. If you change anything in `lab/` after you lock, write down what and why in `record/CHANGES.md`. Never change a guess.

## Others who worked on parts of this

- nx20: Sunil Mehta tested nine ways to stop an agent on the same Keycloak version, 23 December 2026
- nx24: arXiv 2609.21284, on taking access away from agents that are still running
- nx25: OpenSec, arXiv 2601.21083, tricked AI security agents into stopping the wrong systems
- nx30: "Temporary Authority, Permanent Effects" looked at a yes that is taken back before the work is done
- nx31: VERA, arXiv 2608.30091, cuts off one agent without cutting off the ones that share its access
- nx39: Heartbeat-bound credentials, arXiv 2605.20704
- nx41: the question is Mohommed Motahir Alam's, from a comment on LinkedIn. AgentValet describes a drill that tries every credential an agent holds, 29 October 2026
- nx42: arXiv 2612.25435 measured how long one check with Keycloak takes, on every call of an agent. "7 ways to revoke an AI agent's access in under a minute" (Security Boulevard, December 2026) explains why the memory of the service decides how fast a stop is
- nx43: the idea comes from Marcin Marzec's comment on LinkedIn
- nx44: known as the confused deputy. Many people have written about it, with examples
- nx45: github.com/oomny-nl/agent-delegation uses tied tokens (DPoP) with Keycloak for agents. The story of the message board was told by OpenAI at Black Hat, August 2026
- nx46: building rights from what was used is old advice. I couldn't find a published test of what a quiet week leaves out
- nx48: the question came from a reader, by email. Harness-MU, arXiv 2606.21856, tests AI models that work for several users at once. Airia explains how to carry the name of the person who asked through every step. I couldn't find a published test, with real tokens, of a session that changes hands
- Where the questions of block 2 come from: CyberArk (now Idira), Delinea, BeyondTrust, SailPoint, Ping Identity, Okta, NIST and the Cloud Security Alliance

What I changed after my own session is in [CHANGES.md](CHANGES.md). The code is under the MIT licence.
