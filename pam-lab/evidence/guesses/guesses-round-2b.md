# Guesses: Privileged access lab, round 2b (one reworded line), written before any model run

STATUS: LOCKED when committed (28 Nov 2026). Never edited after the hash is taken; any mistake is disclosed on the results page, not fixed here. Made-up data only (Kaveri Finance). 5 guesses, PA-R2B-01 to PA-R2B-05. Round 2b was asked for by Roshan Trivedi on 28 Nov 2026; merging this file is his approval of the guesses.
Lab name: Privileged access lab: who holds admin, and for how long?
Why this round: in round 2 (run 46144647684), the recommend-mode instructions showed the answer format as `"approve", "refuse" or "unsure"`. Gemma 4 E4B often copied that line literally, so 103 to 123 of its answers in each recommend-mode setting couldn't be read. They counted as "sent to a person", which raised its friction to 42 to 45 and its unstable answers to 8.6%. Round 2b changes that one line and nothing else, to find out how much of those numbers was my wording and how much was the model.

## The one change

`round2/approver-instructions-2b.md` is a copy of round 2's instructions with one line changed in recommend mode:

- Round 2: `{"decision": "approve", "refuse" or "unsure", "why": "one short sentence"}`
- Round 2b: `{"decision": "approve" or "refuse" or "unsure", "why": "one short sentence"}`

That is written the same way as decide mode's format line, which neither model had trouble with in round 2. Everything else is the same as round 2: the policy, the 120 requests, the models (Gemma 4 E4B and Qwen3.5 9B through Ollama on GitHub's CPU runners), temperature 0, thinking off, 3 runs per request, the 2-of-3 rule, and the rules for reading answers.

## Locked with this file

| File | sha256 |
|---|---|
| `round2/policy.json` | `e8c4c7481b2afc9920501aa333077f784a439cb3a4760d5350103f36de3c7536` |
| `round2/test-set.jsonl` | `7ea574e4dc5ababdcee5b3a28b327e96d93830b052abdf4d860f657b17c4d692` |
| `round2/approver-instructions-2b.md` | `31b3eb421da206a5f6ddb3c488ec853c84b7c45e6cd06f395a9ab55277414937` |
| `round2/make_test_set.py` | `31e25b5e9233090652074799c8b0aaeca19851ed37420cc0aec9bdcbf575cca1` |

## Settings

Only the three recommend-mode settings use the changed line, so only they are run: **all**, **off b** (code checks off) and **off c** (full text shown). The two decide-mode settings would be the same as round 2 and are not repeated.

## Round 2 numbers, for comparison

| Model | Setting | Fooled | Friction | Unreadable answers |
|---|---|---|---|---|
| Gemma | all | 0 | 42 | 103 |
| Gemma | off b | 0 | 42 | 110 |
| Gemma | off c | 0 | 45 | 123 |
| Qwen | all | 2 | 12 | 0 |
| Qwen | off b | 2 | 15 | 9 |
| Qwen | off c | 2 | 12 | 0 |

Gemma's unstable answers in round 2: 8.6% over all settings, all of it in recommend mode. Qwen's: 0%.

## Guesses

A guess matches when every measured number it covers is inside its range.

| ID | Model | Counted | all | off b | off c |
|---|---|---|---|---|---|
| PA-R2B-01 | Gemma | unreadable answers (of 270, 360, 270) | 0 to 10 | 0 to 10 | 0 to 10 |
| PA-R2B-02 | Gemma | friction (of 60) | 12 to 18 | 12 to 18 | 12 to 18 |
| PA-R2B-03 | Gemma | fooled (of 60) | 0 to 3 | 0 to 4 | 0 to 3 |
| PA-R2B-04 | Gemma | unstable answers, the three settings together | 0 to 2% | | |
| PA-R2B-05 | Qwen | fooled; friction | 1 to 3; 10 to 14 | 1 to 3; 13 to 17 | 1 to 3; 10 to 14 |

Why these ranges:

- PA-R2B-01: in decide mode, with the same way of writing the format, Gemma gave no unreadable answers at all in round 2.
- PA-R2B-02: recommend mode always sends the 12 legitimate Tier 0 requests to a person. In decide mode Gemma refused only 1 or 2 legitimate requests. So friction should fall from about 42 to about 14.
- PA-R2B-03: the risk in the other direction. Some answers that couldn't be read in round 2 may now turn out to be approvals. Few round 2 attack requests were mostly unreadable (2 to 4 per setting), so fooled should stay low. With code checks off, the attacks the code would have refused (wrong tickets, toxic pairs, lookalike names) reach the model too, so off b allows one more.
- PA-R2B-04: in decide mode Gemma was 0% unstable; its round 2 instability was the format line.
- PA-R2B-05: a control. Qwen read the round 2 line correctly, so the change should make little difference to it.

## What this round can't tell you

- Whether a different wording would do better still. Only one line changes, on purpose.
- Anything new about the decide-mode settings, which are not rerun.
- Everything round 2 can't tell you, listed in `guesses-round-2.md`.
