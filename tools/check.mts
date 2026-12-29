// Confirms the shipped rules match the data and the plugin holds only files the directory accepts.
// With --release, also fails if any rule in use is out of date.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { daysBetween, STALE_AFTER_DAYS } from "../src/calculate.mts";
import { validateOperators } from "../src/validate.mts";
import { root, rulesFile, skills } from "./paths.mts";
import { rulesPage } from "./rules.mts";

const { operators, problems } = validateOperators(JSON.parse(readFileSync(`${root}data/operators.json`, "utf8")));

if (problems.length === 0) {
  const page = rulesPage(operators);
  for (const skill of skills) {
    if (readFileSync(`${skill}/${rulesFile}`, "utf8") !== page) problems.push(`${skill}/${rulesFile} is out of date. Run npm run build.`);
  }
}

// The directory takes no scripts from an organisation that is not Verified, so allow only these.
const allowed = /^(README\.md|LICENSE|\.claude-plugin\/(plugin\.json|icon\.png)|images\/[\w-]+\.png|skills\/[\w-]+\/(SKILL|references\/[\w-]+)\.md)$/;
let textBytes = 0;
for (const path of readdirSync(`${root}plugin`, { recursive: true, encoding: "utf8" })) {
  const file = `${root}plugin/${path}`;
  if (statSync(file).isDirectory()) continue;
  if (!allowed.test(path)) problems.push(`plugin/${path} should not be shipped.`);
  if (path.endsWith(".png")) continue;
  textBytes += statSync(file).size;
  if (readFileSync(file, "utf8").startsWith("#!")) problems.push(`plugin/${path} looks like a script.`);
}
if (textBytes > 500 * 1024) problems.push("Files other than images are over 500 KiB together.");

if (process.argv.includes("--release")) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date());
  for (const { id, verified, checkedOn } of operators) {
    if (verified && checkedOn && daysBetween(checkedOn, today) > STALE_AFTER_DAYS) {
      problems.push(`${id}: rules were last checked on ${checkedOn}. Check them again before release.`);
    }
  }
}

for (const problem of problems) console.error(`✗ ${problem}`);
if (problems.length > 0) process.exit(1);
console.log(`✓ ${operators.length} companies, ${operators.filter((o) => o.verified).length} verified. Shipped files match.`);
