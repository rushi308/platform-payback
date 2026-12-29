![Platform Payback logo: a letter P that turns into a return arrow, above a yellow platform line](plugin/images/platform-payback-logo.png)

# Platform Payback

A free Claude plugin for people in Great Britain whose train was late. It tells you what you can probably
claim, gets the claim ready, and helps if the train company says no. You always send the claim yourself.

![Four steps. 1: your train is late. 2: tell Claude and add your ticket, here an Avanti West Coast single for £62 on 5 January 2027, 42 minutes late. 3: see what you could get, about £31, with the claim-by date, claim link, wording and proof needed. 4: send the claim yourself on the train company's website. The train company makes the final decision.](plugin/images/platform-payback-how-it-works.png)

## Try saying

- "My Avanti train was 42 minutes late yesterday. I paid £62 for a single. Can I get anything back?"
- "My train was cancelled and I got home over an hour late. What can I claim?"
- "Transport for Wales refused my claim. Here is their email. Is it worth appealing?"

It gives likely amounts for 11 train companies, and links to the claim or help page for 18 more. The
[plugin guide](plugin/README.md) lists them all, what the plugin can't do, and how your information is used.

## Try it

It is not in Anthropic's plugin directory yet. Until then, download this repository and choose one:

- **Claude on the web:** zip the `plugin` folder. Go to
  [your plugins](https://claude.ai/customize/plugins/yours), choose **Add > Upload plugin**, and select the zip.
- **Claude Code:** in the repository folder, run `claude --plugin-dir ./plugin`

## How it is built

The plugin is written instructions and a page of checked company rules, with no code. Claude reads the rules
and does the sum. A small TypeScript calculator, which is not part of the plugin, is the answer key: the
tests use it to check the rules page, and to set the right answers for the test conversations.

| Folder | What is in it |
| --- | --- |
| `plugin/` | What people install: two skills and the company rules |
| `src/` | The calculator used as the answer key |
| `data/operators.json` | Company rules. Edit this copy only |
| `tests/` | Automatic tests |
| `evals/` | Test conversations, run with and without the plugin |
| `docs/` | [Where the rules came from](docs/verification.md), [test results](docs/evals.md), [release checklist](docs/release-checklist.md) |

You need Node.js 24 to work on it.

```sh
npm ci                  # install the development tools
npm run build           # write the rules page into the plugin
npm run check           # types, tests, and that the plugin matches the data
npm run check:release   # the same, and fails if any rule is over 90 days old
```

`npm run evals` runs the test conversations. It uses your Claude account and costs money.

## Company rules

A company only gives an amount after its rules are checked on its own website and approved by the author.
The current rules were checked on 29 December 2026. Anything not confirmed gets a link and no amount.

Seen a rate or time limit that has changed? Email patel.rus30@gmail.com with a link to the company's page.
Please don't send tickets or bank details.

## Help and privacy

See the [help page](SUPPORT.md) and the [privacy policy](PRIVACY.md).

## Independent

An independent project by Rushi Patel. It is not affiliated with, or endorsed by, any train company or
Anthropic. Released under the [MIT licence](plugin/LICENSE).
