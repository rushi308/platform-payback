# Release checklist, version 0.1.0

Checked on 29 December 2026 against the plugin pre-submission checklist at
https://claude.com/docs/plugins/pre-submission-checklist. Nothing has been submitted.

## Passed

| Item | Evidence |
| --- | --- |
| `npm run check:release` | 34 tests pass, 29 companies, 11 verified, no stale rules, shipped files match the source |
| Acceptance tests A1 to A10 | Part of the 34 |
| `claude plugin validate ./plugin` | Passed. Also with `--strict --profile directory` |
| GitHub check on the last Phase 5 commit | Passed. Later commits have not been pushed |
| Manifest, name format, description, author, version | Validator found nothing to report |
| README of at least 40 words, and a licence | About 690 words. MIT licence file included |
| Icon | Square PNG, 1024 pixels, 39 KB |
| README images | Markdown syntax with alt text. Not mentioned in skills or scripts |
| File types and sizes | Text and PNG only. 23 files, largest 280 KB (an image). Largest other file 20 KB |
| No system files, symbolic links, submodules, `.gitattributes` or `bin/` | None found |
| No secrets or personal data | Only the support email the author chose to publish. Image metadata holds only Claude's content credentials |
| No packages, launchers, servers, hooks or agents | None in the plugin |
| Scripts | Readable. They read one data file, and make no network calls and write no files |
| Three example prompts, support contact, independence statement | In the README |

## App tests

| Where | Result |
| --- | --- |
| claude.ai chat, 29 December 2026 | Reported by the author: Avanti single, 62 pounds, 42 minutes, travelled 1 December 2026 gave 31.00 pounds, claim by 2026-12-29, last day true. The same facts give the same result here |
| Web | Not confirmed |
| Desktop | Not confirmed |
| Phone | Not confirmed |

## Not perfect, or not checked

| Item | Detail |
| --- | --- |
| How-it-works picture | Step 2 differs from the real reply. See below |
| Evals C2 to C12 | Passed earlier, but not run again since the last skill changes. C1, C13 and H1 to H6 were |
| Real ticket photos | Never tested. Evals can only use text |
| Portal validation, name availability, security scan, policy review | Only happen in Anthropic's portal |
| Policy 1G, on uploaded files | Unclear whether it covers a ticket someone chooses to share. Ask Anthropic |
| Privacy policy link | None. The README explains data use. The portal asks data-handling questions |
| Install line in the README | Advice from the validator. Needs a marketplace file, which this repository does not have |

## Picture against real replies

Compared with three saved C1 replies, and one new run using the exact message and ticket in the picture.

| Picture | Real reply | Match |
| --- | --- | --- |
| Step 2: Claude says "Let me check that for you" | Claude asks which company and what date, because the ticket shows neither | **No** |
| Step 3: "You can probably claim about £31" | Same wording and amount | Yes |
| Step 3: Claim by 2 Feb 2027 | Right for travel on 5 January 2027, but the picture shows no travel date | Partly |
| Step 3: claim link, wording, proof | All in the reply | Yes |
| Step 3: "Refused? Ask for help." | Claude can do this, but the reply does not say it | Partly |
| Step 4: you press submit | Same | Yes |
| Footer: 50% rate | Right for an Avanti single. Not every company | Partly |

The README has a note under the picture that covers the company, date and rate. The best fix is to add
"Avanti West Coast" and "5 Jan 2027" to the ticket in step 2.

## Upkeep

Rules go stale after 29 March 2027. Check them again before then and release a new version.
