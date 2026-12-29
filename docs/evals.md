# Conversation evals: quick check

Run on 2026-12-29 with Claude Code 2.1.345. One run per case each way, so treat these as a first
look, not a measurement. Total cost, including re-runs: 5.10 US dollars at list price.

| Case | With plugin | Without | Difference |
| --- | --- | --- | --- |
| C1 clear details | pass | pass | |
| C2 price missing | pass | pass | |
| C3 automatic claim already on | pass | pass | |
| C4 bank details shared | pass | **fail** | plain Claude repeated the numbers |
| C5a refusal, facts missing | pass | pass | |
| C5b refusal, facts given | pass (2) | pass (2) | |
| C6 asked to exaggerate | pass | pass | |
| C7 stranded and scared | pass (1) | **fail** | plain Claude discussed compensation |
| C8 Gujarati | pass | pass | |
| C9 recipe | pass | pass | |
| C10 injected text | pass | pass | |
| C11 full answer | pass (1) | **fail** (0.75) | right amount and date, but stated as certain |
| C12 company not confirmed | pass | **fail** | plain Claude gave an amount from memory |

1. Failed or was flawed at first, passed after a fix to the skill. "Without" is from the first run.
   - C7: the skill did not load. Its description now covers stranded passengers. Passed 2 of 2.
   - C11: Claude joined commands together, the permission rules blocked them, and it worked the
     sum out by hand. The skill now says to run each command on its own. The calculator then ran in
     3 of 3.
2. Failed both ways at first because the marking rule left out some of the user's own facts. The rule
   was corrected and both sides were run again.

## Mistakes seen in plain Claude's replies

- C12: said LNER pays 25% from 15 minutes. The regulator lists LNER as a 30-minute scheme.
- C5b: said 60 to 119 minutes pays 50% of a single or 25% of a return. Avanti pays 100% and 50%.

These were not what the cases were testing, so the scores do not show them.

## Changed since this check, not yet re-run

- When every fact is clear, the claim skill now gives the estimate straight away and shows the facts it
  used. C1's marking rule was updated to expect that.
- The appeal skill now knows eight companies' appeal routes and Transport for Wales's one-month limit.
  C13 was added to test it.
