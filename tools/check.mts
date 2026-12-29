// Confirms the shipped files match their source and the plugin folder holds nothing extra.
// With --release, also fails if any rule in use is out of date.
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { daysBetween, STALE_AFTER_DAYS } from "../src/calculate.mts";
import { validateOperators } from "../src/validate.mts";
import { compile, root, skills } from "./paths.mts";

const data = readFileSync(`${root}data/operators.json`, "utf8");
const { operators, problems } = validateOperators(JSON.parse(data));

const temp = mkdtempSync(join(tmpdir(), "payback-build-"));
try {
  compile(temp);
  const expected = readdirSync(temp).sort();
  for (const skill of skills) {
    const actual = readdirSync(`${skill}/scripts`).sort();
    if (actual.join() !== expected.join()) problems.push(`${skill}/scripts has the wrong files. Run npm run build.`);
    for (const file of expected.filter((name) => actual.includes(name))) {
      if (readFileSync(join(temp, file), "utf8") !== readFileSync(`${skill}/scripts/${file}`, "utf8")) {
        problems.push(`${skill}/scripts/${file} does not match src. Run npm run build.`);
      }
    }
    if (readFileSync(`${skill}/assets/operators.json`, "utf8") !== data) {
      problems.push(`${skill}/assets/operators.json is out of date. Run npm run build.`);
    }
  }
} finally {
  rmSync(temp, { recursive: true });
}

const unwanted = /(^|\/)(node_modules|__MACOSX|bin|evals|package(-lock)?\.json|tsconfig.*|Thumbs\.db|desktop\.ini|\.DS_Store|\.env.*|.*\.m?ts|.*\.zip)(\/|$)/;
for (const path of readdirSync(`${root}plugin`, { recursive: true, encoding: "utf8" })) {
  if (unwanted.test(path)) problems.push(`plugin/${path} should not be shipped.`);
}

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
