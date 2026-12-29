// Compiles src and copies the company file into each skill.
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { compile, root, skills } from "./paths.mts";

for (const skill of skills) {
  rmSync(`${skill}/scripts`, { recursive: true, force: true });
  compile(`${skill}/scripts`);
  mkdirSync(`${skill}/assets`, { recursive: true });
  cpSync(`${root}data/operators.json`, `${skill}/assets/operators.json`);
}
