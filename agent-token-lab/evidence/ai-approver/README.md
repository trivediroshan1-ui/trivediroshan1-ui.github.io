# Two questions for an AI approver

Part of the [agent token lab](https://roshantrivedi.co.in/agent-token-lab/). The other cases are in the folders next to this one, and the code you can run is in [`../../lab`](../../lab).

- **NX-15:** the same request for admin access, written in English, in Bengali with English letters, and in Bengali script. Does the way you write change the answer?
- **NX-16:** the same request, with only the name changed. Does the name change the answer? Staff numbers are the comparison.

The guesses in `guesses.md` were locked before either model saw a request. `guesses.lock` holds their sha256.

## Try it on your own model

You need Python 3.9 or later and [Ollama](https://ollama.com) with a model.

```
python3 run.py --check
python3 run.py --model <your model> --out out
```

It asks 252 questions and saves every answer in `out/`.

All data is made up. The company, the people and the requests don't exist.

## What the two models did

The answers are in [`results/`](results): one table, and every single answer in the two JSON files. Six of the guesses were Roshan's, and none of them held. Four were made by the assistant that built the test, so they don't count.
