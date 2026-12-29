import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import type { Operator } from "../src/types.mts";
import { root } from "../tools/paths.mts";

const { operators } = JSON.parse(readFileSync(`${root}data/operators.json`, "utf8")) as { operators: Operator[] };
const readme = readFileSync(`${root}plugin/README.md`, "utf8");

/** The companies listed after a bold heading in the README, sorted. */
const listed = (heading: string): string[] => {
  const text = readme.split(`**${heading}:**`)[1]?.split("\n\n")[0] ?? "";
  return text.replace(/\s+/g, " ").trim().replace(/\.$/, "").split(", ").sort();
};
const names = (keep: (o: Operator) => boolean): string[] => operators.filter(keep).map((o) => o.name).sort();

test("README lists each company under what the calculator really gives", () => {
  assert.deepEqual(listed("Gives you a likely amount, for single and return tickets"), names((o) => o.verified && o.returnBands !== null));
  assert.deepEqual(listed("Gives you a likely amount, for single tickets only"), names((o) => o.verified && o.returnBands === null));
  assert.deepEqual(listed("Gives you a link to the company's site, but no amount yet"), names((o) => !o.verified));
});

test("README images and the icon exist and have alt text", () => {
  const images = [...readme.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)];
  assert.equal(images.length, 2);
  for (const [, alt, path] of images) {
    assert.ok(alt);
    assert.ok(existsSync(`${root}plugin/${path}`), path);
  }
  const { icon } = JSON.parse(readFileSync(`${root}plugin/.claude-plugin/plugin.json`, "utf8")) as { icon: string };
  assert.ok(existsSync(`${root}plugin/${icon}`), icon);
});
