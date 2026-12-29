# Guesses and results

Every guess was written down and locked before the case ran. `guesses.lock` holds the sha256 of `guesses.md`. Make the code yourself and compare:

```
sha256sum guesses.md
```

| Folder | Cases | Guesses held |
|---|---|---|
| [`session-1`](session-1) | NX-01, 04, 06, 07, 09 | 17 of 42 |
| [`session-2`](session-2) | NX-03, 05, 08, 10, 12, 14 | 25 of 60 |
| [`session-3a`](session-3a) | NX-18, 19 | 3 of 24 |
| [`session-3b`](session-3b) | NX-17 | 0 of 6 |
| [`ai-approver`](ai-approver) | NX-15, 16 | 0 of 6 |

Together 45 of 138.

## Part two, 28 December 2026

| Folder | Cases | Guesses held |
|---|---|---|
| [`part-two`](part-two) | NX-20, 21, 22, 24, 25, 28, 32 to 38, 40 | 28 of 138 |

[`poisoned-note`](poisoned-note) is NX-47, with two real AI models. It's ready to run, and I haven't guessed it yet.

Here every case has a guess sheet and a lock of its own. To check one:

```
sha256sum nx20-guesses.md
cat nx20-guesses.lock
```

`history.txt` lists when each guess sheet was locked and when its results were saved, from my own repository. In NX-25 every guess is 0. Without that case it's 21 of 126.

## About part one

One case of session 2 is still being checked. Its guesses are left out here, so the file in that folder doesn't give the same code yet. The full file comes out with that case.

The guesses of sessions 1 to 3 were locked in my own repository first. They weren't public until now. The guesses for the AI approver were public in this repository before the run.

All data is made up.
