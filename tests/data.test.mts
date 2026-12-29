import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { validateOperators } from "../src/validate.mts";
import { operators } from "./fixtures.mts";

const problems = (change: (first: Record<string, unknown>) => void) => {
  const copy = structuredClone(operators) as unknown as Record<string, unknown>[];
  change(copy[0]!);
  return validateOperators({ operators: copy }).problems;
};

test("the real data file is valid", () => {
  const data: unknown = JSON.parse(readFileSync(new URL("../data/operators.json", import.meta.url), "utf8"));
  const result = validateOperators(data);
  assert.deepEqual(result.problems, []);
  assert.equal(result.operators.length, 29);
});

test("only the approved companies are verified", () => {
  const data = JSON.parse(readFileSync(new URL("../data/operators.json", import.meta.url), "utf8"));
  const { operators: real } = validateOperators(data);
  const ids = (kind: "singleBands" | "returnBands") =>
    real.filter((o) => o.verified && o[kind]).map((o) => o.id).sort();
  const both = ["avanti", "chiltern", "gwr", "hull-trains", "lumo", "southeastern", "swr", "tfw"];
  assert.deepEqual(ids("returnBands"), both);
  assert.deepEqual(ids("singleBands"), [...both, "crosscountry", "northern", "tpe"].sort());
});

test("bad data is reported", () => {
  assert.deepEqual(problems(() => {}), []);
  const cases: ((o: Record<string, unknown>) => void)[] = [
    (o) => { o.surprise = 1; },
    (o) => { delete o.claimUrl; },
    (o) => { o.claimUrl = "http://avanti.example"; },
    (o) => { o.id = "gwr"; },
    (o) => { o.aliases = ["GWR"]; },
    (o) => { o.minimumMinutes = 30; },
    (o) => { o.singleBands = [{ fromMinutes: 30, rateBps: 5000 }, { fromMinutes: 15, rateBps: 2500 }]; },
    (o) => { o.singleBands = [{ fromMinutes: 15, rateBps: 10001 }]; },
    (o) => { o.singleBands = []; },
    (o) => { o.checkedOn = "2026-02-30"; },
    (o) => { o.checkedOn = null; },
    (o) => { o.sourceUrl = null; },
    (o) => { o.deadlineDays = null; },
    (o) => { o.verified = "yes"; },
    (o) => { o.singleBands = null; o.returnBands = null; },
  ];
  for (const change of cases) assert.notEqual(problems(change).length, 0, change.toString());
  assert.notEqual(validateOperators(null).problems.length, 0);
});
