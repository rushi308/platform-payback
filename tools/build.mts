// Writes the company rules page into each skill, from data/operators.json.
import { readFileSync, writeFileSync } from "node:fs";
import { validateOperators } from "../src/validate.mts";
import { root, rulesFile, skills } from "./paths.mts";
import { rulesPage } from "./rules.mts";

const { operators, problems } = validateOperators(JSON.parse(readFileSync(`${root}data/operators.json`, "utf8")));
if (problems.length > 0) throw new Error(problems.join("\n"));
for (const skill of skills) writeFileSync(`${skill}/${rulesFile}`, rulesPage(operators));
