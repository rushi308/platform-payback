import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { basename } from "node:path";
import { test } from "node:test";
import type { Operator } from "../src/types.mts";
import { root, skills } from "../tools/paths.mts";

const { operators } = JSON.parse(readFileSync(`${root}data/operators.json`, "utf8")) as { operators: Operator[] };

for (const skill of skills) {
  const text = readFileSync(`${skill}/SKILL.md`, "utf8");

  test(`${basename(skill)} follows the format limits`, () => {
    const [, name, description] = /^---\nname: (.+)\ndescription: (.+)\n---\n/.exec(text) ?? [];
    assert.equal(name, basename(skill));
    assert.ok(description && description.length <= 1024);
    assert.ok(text.split("\n").length < 500);
  });

  test(`${basename(skill)} lists every company id and points to real files`, () => {
    for (const { id } of operators) assert.ok(text.includes(`\`${id}\``), id);
    for (const [path] of text.matchAll(/\b(scripts|assets|references)\/[\w.-]+\w/g)) {
      assert.ok(existsSync(`${skill}/${path}`), path);
    }
  });
}
