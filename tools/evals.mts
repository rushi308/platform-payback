// Runs the conversation evals. The docs require them inside the plugin folder, so this makes a
// temporary copy of the plugin with the evals added, and fills in recent dates.
// Any arguments are passed on, such as: npm run evals -- --case 'c01*' --runs 1
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addDays } from "../src/calculate.mts";
import { root } from "./paths.mts";

const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date());
const travelled = addDays(today, -5);
const claimBy = addDays(travelled, 28);
const words = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...options }).format(new Date(`${date}T00:00:00Z`));
const long = { day: "numeric", month: "long", year: "numeric" } as const;
const dates: Record<string, string> = {
  travelled: words(travelled, long),
  yesterday: words(addDays(today, -1), long),
  // Used by the deadline cases: this many days before today.
  ...Object.fromEntries([3, 14, 27, 28, 29, 31].map((days) => [`days${days}`, words(addDays(today, -days), long)])),
  ...Object.fromEntries([14, 27].flatMap((days) => {
    const last = addDays(today, 28 - days);
    return [
      [`claimBy${days}`, words(last, long)],
      [`claimBy${days}Day`, words(last, { day: "numeric" })],
      [`claimBy${days}Month`, words(last, { month: "long" })],
    ];
  })),
  claimBy: words(claimBy, long),
  claimByDay: words(claimBy, { day: "numeric" }),
  claimByMonth: words(claimBy, { month: "long" }),
};

const stage = mkdtempSync(join(tmpdir(), "payback-evals-"));
const plugin = join(stage, "platform-payback");
cpSync(`${root}plugin`, plugin, { recursive: true });
cpSync(`${root}evals`, join(plugin, "evals"), { recursive: true, filter: (path) => !path.endsWith("/results") });
for (const path of readdirSync(join(plugin, "evals"), { recursive: true, encoding: "utf8" })) {
  const file = join(plugin, "evals", path);
  if (!statSync(file).isFile()) continue;
  const filled = readFileSync(file, "utf8").replace(/\{\{(\w+)\}\}/g, (all, key: string) => dates[key] ?? all);
  writeFileSync(file, filled);
}

const { status } = spawnSync(
  "claude",
  ["plugin", "eval", plugin, "--trust-plugin", "--no-publish", ...process.argv.slice(2)],
  { stdio: "inherit", cwd: stage },
);
const results = join(plugin, "evals/results");
if (existsSync(results)) cpSync(results, `${root}evals/results`, { recursive: true, force: true });
rmSync(stage, { recursive: true });
process.exitCode = status ?? 1;
