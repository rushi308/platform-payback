import { fileURLToPath } from "node:url";

export const root = fileURLToPath(new URL("..", import.meta.url));

/** Each skill has its own copy of the rules, because chat gives a skill only its own folder. */
export const skills = ["claim-train-delay", "appeal-delay-refusal"].map((name) => `${root}plugin/skills/${name}`);
export const rulesFile = "references/company-rules.md";
