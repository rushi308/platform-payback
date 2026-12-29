# Release checklist, version 0.1.0

Checked on 29 December 2026 against the plugin pre-submission checklist at
https://claude.com/docs/plugins/pre-submission-checklist. Nothing has been submitted.

The portal was tried on commit 8a2abca and blocked the plugin for holding scripts. They have since been removed.
It then refused commit e5a00ce for holding images other than the icon. The two README pictures have since moved to
`docs/images/`, outside the plugin, and the portal has not been run on that version yet.

## Passed

| Item | Evidence |
| --- | --- |
| `npm run check:release` | 40 tests pass, 29 companies, 11 verified, no stale rules, shipped files match the source |
| Acceptance tests A1 to A10 | Part of the tests. They check the calculator, which is now the answer key and not in the plugin |
| Evals without scripts | 68 of 69 runs passed. Every amount and date was right. See evals.md for the one failure |
| `claude plugin validate ./plugin` | Passed. Also with `--strict --profile directory` |
| GitHub check on the last Phase 5 commit | Passed. Later commits have not been pushed |
| Manifest, name format, description, author, version | Validator found nothing to report |
| README of at least 40 words, and a licence | About 690 words. MIT licence file included |
| Icon | Square PNG, 1024 pixels, 39 KB, now at `.claude-plugin/icon.png` as the portal asked |
| Images and fonts | Only the icon, and no text in the plugin points to it. A test checks both |
| File types and sizes | Only Markdown, the licence, plugin.json and the icon. 12 files. `npm run check` fails if anything else is added |
| No system files, symbolic links, submodules, `.gitattributes` or `bin/` | None found |
| No secrets or personal data | Only the support email the author chose to publish. Image metadata holds only Claude's content credentials |
| No packages, launchers, servers, hooks or agents | None in the plugin |
| Scripts | None. Claude works out the amount and date from the rules page |
| Three example prompts, support contact, independence statement | In the README |

## App tests

| Where | Result |
| --- | --- |
| claude.ai chat, 29 December 2026 | Reported by the author: Avanti single, 62 pounds, 42 minutes, travelled 1 December 2026 gave 31.00 pounds, claim by 2026-12-29, last day true. **This was the older version with scripts** |
| Web | Not confirmed |
| Desktop | Not confirmed |
| Phone | Not confirmed |

## Not perfect, or not checked

| Item | Detail |
| --- | --- |
| Real ticket photos | Never tested. Evals can only use text |
| Portal validation of this version, name availability, security scan, policy review | Only happen in Anthropic's portal |
| Policy 1G, on uploaded files | Unclear whether it covers a ticket someone chooses to share. The author emailed Anthropic on 29 December 2026. No reply yet |
| Terms of service link | Left empty. The plugin has no account or service, and the MIT licence covers its use |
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
