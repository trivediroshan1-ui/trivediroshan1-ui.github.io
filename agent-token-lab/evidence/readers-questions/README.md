# Readers' questions, 31 December 2026

15 questions from readers and forums. The page with the answers is [You asked. I tested it](https://roshantrivedi.co.in/agent-token-lab/questions/). The cases are in the kit, [`lab/part-two`](https://github.com/trivediroshan1-ui/trivediroshan1-ui.github.io/tree/main/agent-token-lab/lab/part-two). NX-47 has a folder of its own, [`poisoned-note`](../poisoned-note).

| Files | What they are |
|---|---|
| `nx41` to `nx44`, `-guesses.md` and `-guesses.lock` | My guesses, and the sha256 of each sheet. Locked before the case ran |
| `nx41.json` to `nx44.json` | The results. 8 of 46 guesses held |
| `*-measured-only.json` | Results of cases I didn't guess. NX-44 is there too, because it ran a second time |
| `voided/` | My first sheet for NX-41. I'd typed numbers up to 40 on a scale that ends at 9, and locked them. The case hadn't run yet, so I guessed again |
| `CHANGES.md` | My notes from the session |
| `second-run/` | All 14 cases once more, on another computer. 159 of the 160 numbers were the same. NX-39 with two protections off gave 99 seconds, not 104 |

To check a lock:

```
sha256sum nx41-guesses.md
cat nx41-guesses.lock
```

After four cases I stopped guessing, because I was only typing numbers. The other ten are measured, not guessed, and they don't count in any score.

All data is made up.
