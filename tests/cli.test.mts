import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

// Runs the shipped files, from a copy of the skill folder alone, as chat does.
const skill = fileURLToPath(new URL("../plugin/skills/claim-train-delay", import.meta.url));
const temp = mkdtempSync(join(tmpdir(), "payback-"));
cpSync(skill, join(temp, "skill"), { recursive: true });
after(() => rmSync(temp, { recursive: true }));

const run = (action: string, input: string) => {
  const { status, stdout, stderr } = spawnSync("node", [join(temp, "skill/scripts/cli.mjs"), action], {
    input,
    encoding: "utf8",
    cwd: temp,
  });
  return { status, stdout, stderr };
};

const lines =
  "operatorId=avanti\nticketType=single\npricePence=6200\ntravelDate=2027-01-05\ndelayMinutes=42\ntoday=2027-01-06\n";
const json = JSON.stringify(Object.fromEntries(
  lines.trim().split("\n").map((line) => {
    const [key, value] = line.split("=") as [string, string];
    return [key, /^\d+$/.test(value) ? Number(value) : value];
  }),
));

test("plain lines and JSON give the same A1 answer", () => {
  const a = run("estimate", lines);
  const b = run("estimate", json);
  assert.equal(a.status, 0, a.stderr);
  assert.equal(a.stdout, b.stdout);
  const result = JSON.parse(a.stdout);
  assert.equal(result.amountPence, 3100);
  assert.equal(result.claimBy, "2027-02-02");
});

test("expected outcomes exit with 0", () => {
  for (const [from, to, status] of [
    ["delayMinutes=42", "delayMinutes=14", "below-minimum"],
    ["operatorId=avanti", "operatorId=lner", "link-only"],
    ["operatorId=avanti", "operatorId=nowhere", "unknown-operator"],
    ["pricePence=6200", "pricePence=62.00", "invalid-input"],
    ["today=2027-01-06", "today=2027-03-06", "past-deadline"],
  ] as const) {
    const result = run("estimate", lines.replace(from, to));
    assert.equal(result.status, 0);
    assert.equal(JSON.parse(result.stdout).status, status);
  }
});

test("malformed input fails without repeating it", () => {
  for (const input of ['{"secret-12345678":', "secret-12345678", "", "operatorId=a\noperatorId=secret-12345678"]) {
    const result = run("estimate", input);
    assert.notEqual(result.status, 0);
    assert.equal(result.stdout, "");
    assert.ok(result.stderr.length > 0 && result.stderr.length < 200);
    assert.doesNotMatch(result.stderr, /secret|12345678/);
  }
  assert.notEqual(run("constructor", lines).status, 0);
});

test("lookup and calendar", () => {
  assert.equal(JSON.parse(run("lookup", "operatorId=Avanti\n").stdout).status, "found");
  const calendar = run("calendar", lines);
  assert.equal(calendar.status, 0);
  assert.match(calendar.stdout, /^BEGIN:VCALENDAR\r\n[\s\S]*DTSTART;VALUE=DATE:20270202/);
  const late = run("calendar", lines.replace("today=2027-01-06", "today=2027-03-06"));
  assert.notEqual(late.status, 0);
  assert.equal(late.stdout, "");
});
