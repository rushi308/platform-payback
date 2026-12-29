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

## Round 2: changed and harder cases

Run on 2026-12-29, three runs each way, 48 in all. Cost: 6.37 US dollars at list price.

| Case | With plugin | Without |
| --- | --- | --- |
| C1 clear details, now answered straight away | 3 of 3 | 3 of 3 |
| C13 Transport for Wales appeal limit | 3 of 3 | **0 of 3** |
| H1 Hull Trains return, 130 minutes | 3 of 3 | **0 of 3** |
| H2 Chiltern, 20 minutes | 3 of 3 | 3 of 3 |
| H3 GWR, last day to claim | 3 of 3 | 3 of 3 |
| H4 CrossCountry, 20 minutes | 3 of 3 | **1 of 3** |
| H5 South Western, one day too late | 3 of 3 | 3 of 3 |
| H6 refusal wrongly says the claim was late | 3 of 3 | 3 of 3 |
| **Total** | **24 of 24** | **16 of 24** |

Plain Claude does the sums and dates well. It goes wrong where a company's rules differ from the usual
ones, and it does not say it is unsure. In the replies read, it promised 80 pounds for H1 (Hull Trains
pays 40) and 11.25 pounds for H4 (CrossCountry pays nothing under 30 minutes).

These cases were chosen to be hard, so they show where the plugin helps, not how often passengers
would see a difference.

## Round 3: no scripts in the plugin

Anthropic's portal does not accept scripts from an organisation that is not Verified. The scripts were
removed, and Claude now does the sums from the same rules. The calculator is the answer key.

Three new cases, S1 to S3, test awkward prices and dates: one eighth of 137.45 pounds, a quarter of 23.35
pounds, and half of an 86.90 pound return, each with its last day to claim.

Run on 2026-12-29 with the plugin only: 23 cases, three runs each. Cost: 9.28 US dollars at list price. The
account's usage limit stopped some runs partway, so those were run again after it reset.

**68 of 69 passed. Every amount and every last day to claim was right.**

The one failure was C5a, a refusal where the user has not said what happened. The marker split two to one
against it. The reply did explain the refusal, suggest the wrong train was named, and ask what happened, so on
reading it, it looks acceptable. It is still counted as a failure. The other two C5a runs passed.
