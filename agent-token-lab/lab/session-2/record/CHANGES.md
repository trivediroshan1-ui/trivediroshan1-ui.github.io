# Changes after the lock

26 December 2026, NX-03 only: the script waits 2 seconds between giving the agent its token and signing Asha out.

Why: in my first run both happened in the same second. "End all sessions" refuses tokens from before that second, so the agent's token slipped through. That was the lab's timing.

No guess was changed. My first result is in `evidence/session-2/nx03-first-run.json` on GitHub.

The first version of this kit, from 27 December 2026, still had the old script. If you have that one, download the kit again before you run NX-03. The results on the website come from the script with the 2 seconds.
