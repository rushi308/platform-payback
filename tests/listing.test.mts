import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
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

test("the icon is the plugin's only image or font, and no text points to it", () => {
  // The directory refuses a new plugin that breaks either rule.
  const files = readdirSync(`${root}plugin`, { recursive: true, encoding: "utf8" });
  const media = /\.(png|jpe?g|gif|svg|webp|avif|ico|bmp|woff2?|ttf|otf|eot)\b/i;
  assert.deepEqual(files.filter((f) => media.test(f)), [".claude-plugin/icon.png"]);
  for (const file of files.filter((f) => /\.(md|json)$/.test(f))) {
    const text = readFileSync(`${root}plugin/${file}`, "utf8");
    assert.doesNotMatch(text, media, file);
    assert.doesNotMatch(text, /!\[|<img|<svg|data:(image|font)|\bicon\b/i, file);
  }
});

test("the repository README's pictures exist and have alt text", () => {
  const images = [...readFileSync(`${root}README.md`, "utf8").matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)];
  assert.equal(images.length, 2);
  for (const [, alt, path] of images) {
    assert.ok(alt);
    assert.ok(existsSync(`${root}${path}`), path);
  }
});

test("the icon is a square PNG of 512 to 2048 pixels, in the place the directory looks", () => {
  const icon = readFileSync(`${root}plugin/.claude-plugin/icon.png`);
  assert.equal(icon.toString("latin1", 1, 4), "PNG");
  assert.equal(icon.readUInt32BE(16), icon.readUInt32BE(20));
  assert.ok(icon.readUInt32BE(16) >= 512 && icon.readUInt32BE(16) <= 2048);
});

test("listing links point to pages that exist in this repository", () => {
  const manifest = JSON.parse(readFileSync(`${root}plugin/.claude-plugin/plugin.json`, "utf8")) as Record<string, string>;
  for (const key of ["supportUrl", "privacyPolicyUrl"]) {
    const [, path] = manifest[key]?.split(`${manifest.repository}/blob/main/`) ?? [];
    assert.ok(path && existsSync(`${root}${path}`), key);
  }
});

test("plugin.json names no file in the plugin, because the directory treats that as running it", () => {
  const manifest = readFileSync(`${root}plugin/.claude-plugin/plugin.json`, "utf8");
  const files = readdirSync(`${root}plugin`, { recursive: true, withFileTypes: true }).filter((f) => f.isFile());
  for (const { name } of files.filter((f) => f.name.includes("."))) assert.ok(!manifest.includes(name), name);
});
