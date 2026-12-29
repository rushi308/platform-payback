// Usage: node cli.mjs lookup|estimate|calendar, with the facts on stdin.
// Facts are name=value lines or one JSON object. This script reads its own company file,
// writes no files and makes no network calls.
import { readFileSync } from "node:fs";
import { estimate, lookup } from "./calculate.mjs";
import { buildCalendar } from "./calendar.mjs";
import { validateOperators } from "./validate.mjs";
/** Error messages never include the input, which could hold personal details. */
function fail(message) {
    process.stderr.write(`${message}\n`);
    process.exit(1);
}
function parseLines(text) {
    const facts = new Map();
    for (const line of text.split(/\r?\n/)) {
        if (line.trim() === "")
            continue;
        const match = /^\s*([A-Za-z]+)\s*=(.*)$/.exec(line);
        if (!match || facts.has(match[1]))
            return null;
        const value = match[2].trim();
        facts.set(match[1], /^\d+$/.test(value) ? Number(value) : value);
    }
    return facts.size > 0 ? Object.fromEntries(facts) : null;
}
function parseInput(text) {
    if (!text.trimStart().startsWith("{")) {
        return parseLines(text) ?? fail("Input must be name=value lines or one JSON object.");
    }
    try {
        return JSON.parse(text);
    }
    catch {
        return fail("Input is not valid JSON.");
    }
}
function loadOperators() {
    let data;
    try {
        data = JSON.parse(readFileSync(new URL("../assets/operators.json", import.meta.url), "utf8"));
    }
    catch {
        fail("The company file could not be read.");
    }
    const { operators, problems } = validateOperators(data);
    if (problems.length > 0)
        fail("The company file is not valid.");
    return operators;
}
const print = (result) => process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
const action = process.argv[2];
if (action !== "lookup" && action !== "estimate" && action !== "calendar") {
    fail("Choose lookup, estimate or calendar.");
}
const input = parseInput(readFileSync(0, "utf8"));
const operators = loadOperators();
if (action === "lookup") {
    print(lookup(input, operators));
}
else {
    const result = estimate(input, operators);
    if (action === "estimate") {
        print(result);
    }
    else if (result.status === "likely") {
        const { today } = input;
        process.stdout.write(buildCalendar({ ...result, today }));
    }
    else {
        fail(`No reminder made: ${result.status}.`);
    }
}
