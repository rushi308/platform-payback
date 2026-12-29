import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { basename } from "node:path";
import { test } from "node:test";
import { skills } from "../tools/paths.mts";

for (const skill of skills) {
  const text = readFileSync(`${skill}/SKILL.md`, "utf8");

  test(`${basename(skill)} follows the format limits`, () => {
    const [, name, description] = /^---\nname: (.+)\ndescription: (.+)\n---\n/.exec(text) ?? [];
    assert.equal(name, basename(skill));
    assert.ok(description && description.length <= 1024);
    assert.ok(text.split("\n").length < 500);
  });

  test(`${basename(skill)} points to real files, and to the rules page`, () => {
    assert.ok(text.includes("references/company-rules.md"));
    for (const [path] of text.matchAll(/\b(references)\/[\w.-]+\w/g)) {
      assert.ok(existsSync(`${skill}/${path}`), path);
    }
  });
}

test("the calendar template is a complete event with short lines", () => {
  const page = readFileSync(`${skills[0]}/references/calendar-reminder.md`, "utf8");
  const template = /```text\n([\s\S]+?)```/.exec(page)?.[1] ?? "";
  const filled = template
    .replaceAll("{LAST_DAY}", "20270202").replaceAll("{DAY_AFTER}", "20270203").replaceAll("{TODAY}", "20270106")
    .replaceAll("{COMPANY}", "South Western Railway")
    .replaceAll("{CLAIM_LINK}", "https://tfw.wales/help-and-contact/rail/delay-repay");
  assert.doesNotMatch(filled, /[{}]/);
  for (const block of ["VCALENDAR", "VEVENT", "VALARM"]) assert.match(filled, new RegExp(`BEGIN:${block}\\n[\\s\\S]+END:${block}\\n`));
  for (const line of filled.split("\n")) assert.ok(line.length <= 75, line);
});
