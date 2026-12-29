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
| File types and sizes | Text and PNG only. 23 files, largest 288 KB (an image). Largest other file 20 KB |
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
| Evals C2 to C12 | Passed earlier, but not run again since the last skill changes. C1, C13 and H1 to H6 were |
| Real ticket photos | Never tested. Evals can only use text |
| Portal validation, name availability, security scan, policy review | Only happen in Anthropic's portal |
| Policy 1G, on uploaded files | Unclear whether it covers a ticket someone chooses to share. Ask Anthropic |
| Privacy policy link | None. The README explains data use. The portal asks data-handling questions |
| Install line in the README | Advice from the validator. Needs a marketplace file, which this repository does not have |

## Picture against real replies

The first picture did not show the train company or travel date, so Claude asked for them. The author
updated it on 29 December 2026, and the ticket now shows Avanti West Coast and 5 Jan 2027.

- **Amount and date:** the calculator gives 31.00 pounds and claim by 2 February 2027 for this ticket.
- **Claim link, wording, proof and "you press submit":** match the saved C1 replies.
- **"Let me check that for you" and "Refused? Ask for help":** Claude does both, but its reply does not use
  these words.
- **Not checked:** a live conversation with this exact ticket, because its travel date is still in the future.

## Upkeep

Rules go stale after 29 March 2027. Check them again before then and release a new version.
