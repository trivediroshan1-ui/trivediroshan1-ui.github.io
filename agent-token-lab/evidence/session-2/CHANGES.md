# Changes after the lock

26 Dec 2026, NX-03 only: the script now waits 2 seconds between giving the agent its token and signing Asha out.
Why: in the first run both happened in the same second. "End all sessions" refuses tokens issued before that second, so the agent's token slipped through. That was the lab's timing. The two runs even disagreed (25 is the middle of 0 and 50).
No guess was changed. The first result is kept in the file that ends in .earlier.json.
