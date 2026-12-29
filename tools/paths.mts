import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const root = fileURLToPath(new URL("..", import.meta.url));

/** Each skill has its own copy, because chat gives a skill only its own folder. */
export const skills = ["claim-train-delay", "appeal-delay-refusal"].map((name) => `${root}plugin/skills/${name}`);

export const compile = (outDir: string): void => {
  execFileSync(process.execPath, [`${root}node_modules/typescript/bin/tsc`, "-p", `${root}tsconfig.build.json`, "--outDir", outDir], {
    stdio: "inherit",
  });
};
