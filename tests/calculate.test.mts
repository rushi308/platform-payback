import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, estimate, lookup } from "../src/calculate.mts";
import { claim, operators } from "./fixtures.mts";

const run = (more: Record<string, unknown> = {}) => estimate({ ...claim(), ...more }, operators);
const amount = (more: Record<string, unknown>) => {
  const result = run(more);
  assert.equal(result.status, "likely");
  return result.status === "likely" ? result.amountPence : undefined;
};

test("A1 Avanti single, £62, 42 minutes", () => {
  assert.deepEqual(run({ pricePence: 6200 }), {
    status: "likely",
    operatorName: "Avanti West Coast",
    amountPence: 3100,
    rateBps: 5000,
    claimBy: "2027-02-02",
    isLastDay: false,
    claimUrl: "https://avanti.example/claim",
    sourceUrl: "https://avanti.example/rules",
    rulesCheckedOn: "2026-12-01",
    rulesStale: false,
  });
});

test("A2 Avanti return, £90, 75 minutes", () => {
  assert.equal(amount({ ticketType: "return", pricePence: 9000, delayMinutes: 75 }), 4500);
});

test("A3 GWR return, £48.50, 20 minutes", () => {
  assert.equal(amount({ operatorId: "gwr", ticketType: "return", pricePence: 4850, delayMinutes: 20 }), 606);
});

test("A4 LNER single, 20 minutes, is below the 30-minute minimum", () => {
  const result = run({ operatorId: "lner", delayMinutes: 20 });
  assert.equal(result.status, "below-minimum");
  assert.equal(result.status === "below-minimum" && result.minimumMinutes, 30);
});

test("A5 Avanti single, 14 then 15 minutes", () => {
  assert.equal(run({ delayMinutes: 14 }).status, "below-minimum");
  assert.equal(amount({ delayMinutes: 15 }), 1000);
});

test("A6 last day, then past the deadline", () => {
  const last = run({ travelDate: "2026-12-01", today: "2026-12-29" });
  assert.equal(last.status === "likely" && last.isLastDay, true);
  const late = run({ travelDate: "2026-12-01", today: "2026-12-30" });
  assert.equal(late.status, "past-deadline");
  assert.equal(late.status === "past-deadline" && late.claimBy, "2026-12-29");
});

test("A7 ScotRail single, £20, 29 then 30 minutes", () => {
  assert.equal(run({ operatorId: "scotrail", pricePence: 2000, delayMinutes: 29 }).status, "below-minimum");
  assert.equal(amount({ operatorId: "scotrail", pricePence: 2000, delayMinutes: 30 }), 1000);
});

test("A8 Grand Central single, £40, 75 minutes", () => {
  assert.equal(amount({ operatorId: "grand-central", delayMinutes: 75 }), 2000);
});

test("A9 an unverified company gives a link and no amount", () => {
  assert.deepEqual(run({ operatorId: "unverified" }), {
    status: "link-only",
    operatorName: "Unverified Trains",
    claimUrl: "https://unverified.example/claim",
    reason: "company-not-verified",
  });
});

test("A10 Elizabeth line points to TfL", () => {
  const result = run({ operatorId: "elizabeth-line" });
  assert.equal(result.status, "link-only");
  assert.equal(result.status === "link-only" && new URL(result.claimUrl).hostname, "tfl.gov.uk");
});

test("every band boundary, single and return", () => {
  const cases: [number, number | null, number | null][] = [
    [0, null, null], [14, null, null],
    [15, 2500, 1250], [29, 2500, 1250],
    [30, 5000, 2500], [59, 5000, 2500],
    [60, 10000, 5000], [119, 10000, 5000],
    [120, 10000, 10000], [600, 10000, 10000],
  ];
  for (const [delayMinutes, single, ret] of cases) {
    for (const [ticketType, expected] of [["single", single], ["return", ret]] as const) {
      const result = run({ delayMinutes, ticketType, pricePence: 10000 });
      const label = `${ticketType} ${delayMinutes}`;
      if (expected === null) assert.equal(result.status, "below-minimum", label);
      else assert.equal(result.status === "likely" && result.amountPence, expected, label);
    }
  }
  assert.equal(run({ operatorId: "grand-central", delayMinutes: 59 }).status, "below-minimum");
  assert.equal(amount({ operatorId: "grand-central", delayMinutes: 119 }), 2000);
  assert.equal(amount({ operatorId: "grand-central", delayMinutes: 120 }), 3000);
});

test("half a penny rounds up", () => {
  assert.equal(amount({ pricePence: 1, delayMinutes: 30 }), 1); // 0.5p
  assert.equal(amount({ pricePence: 1, delayMinutes: 15 }), 0); // 0.25p
  assert.equal(amount({ pricePence: 4852, delayMinutes: 15, ticketType: "return" }), 607); // 606.5p
});

test("a verified company with no confirmed return rate gives a link", () => {
  const result = run({ operatorId: "lner", ticketType: "return" });
  assert.equal(result.status === "link-only" && result.reason, "ticket-type-not-confirmed");
});

test("leap day, year end and both clock changes", () => {
  assert.equal(addDays("2028-02-01", 28), "2028-02-29");
  assert.equal(addDays("2028-02-29", 28), "2028-03-28");
  assert.equal(addDays("2027-02-01", 28), "2027-03-01");
  assert.equal(addDays("2026-12-10", 28), "2027-01-07");
  assert.equal(addDays("2027-03-27", 28), "2027-04-24"); // clocks go forward 28 March
  assert.equal(addDays("2027-10-30", 28), "2027-11-27"); // clocks go back 31 October
  for (const travelDate of ["2027-03-27", "2027-10-30"]) {
    const last = run({ travelDate, today: addDays(travelDate, 28) });
    assert.equal(last.status === "likely" && last.isLastDay, true);
    assert.equal(run({ travelDate, today: addDays(travelDate, 29) }).status, "past-deadline");
  }
});

test("rules are stale after 90 days, on a yes and on a no", () => {
  const at = (today: string, more = {}) => {
    const result = run({ travelDate: today, today, ...more });
    return "rulesStale" in result ? result.rulesStale : undefined;
  };
  assert.equal(at("2027-03-01"), false); // 90 days after 2026-12-01
  assert.equal(at("2027-03-02"), true);
  assert.equal(at("2027-03-02", { delayMinutes: 5 }), true);
  assert.equal(at("2027-03-02", { travelDate: "2027-01-01" }), true);
});

test("a company we do not know", () => {
  assert.deepEqual(run({ operatorId: "nowhere-rail" }), { status: "unknown-operator" });
});

test("invalid input names each bad field", () => {
  const bad = (more: Record<string, unknown>, fields: string[]) =>
    assert.deepEqual(run(more), { status: "invalid-input", fields }, JSON.stringify(more));
  bad({ pricePence: 0 }, ["pricePence"]);
  bad({ pricePence: -1 }, ["pricePence"]);
  bad({ pricePence: 62.5 }, ["pricePence"]);
  bad({ pricePence: "6200" }, ["pricePence"]);
  bad({ pricePence: Number.MAX_SAFE_INTEGER }, ["pricePence"]);
  bad({ delayMinutes: -1 }, ["delayMinutes"]);
  bad({ delayMinutes: 14.9 }, ["delayMinutes"]);
  bad({ ticketType: "season" }, ["ticketType"]);
  bad({ travelDate: "2027-02-29" }, ["travelDate"]);
  bad({ travelDate: "05/01/2027" }, ["travelDate"]);
  bad({ travelDate: "2027-01-07" }, ["travelDate"]); // the day after "today"
  bad({ today: "2027-13-01" }, ["today"]);
  bad({ operatorId: undefined, pricePence: null }, ["operatorId", "pricePence"]);
  assert.equal(estimate(null, operators).status, "invalid-input");
  assert.equal(estimate([], operators).status, "invalid-input");
});

test("lookup finds a company by id, name or alias", () => {
  for (const operatorId of ["avanti", "Avanti West Coast", " AVANTI "]) {
    const result = lookup({ operatorId }, operators);
    assert.equal(result.status === "found" && result.automaticClaims, "Advance tickets");
  }
  const lner = lookup({ operatorId: "lner" }, operators);
  assert.deepEqual(lner.status === "found" && lner.estimatesFor, ["single"]);
});

test("lookup shows no rules for an unverified company", () => {
  const result = lookup({ operatorId: "unverified" }, operators);
  assert.deepEqual(result, {
    status: "link-only",
    operatorName: "Unverified Trains",
    claimUrl: "https://unverified.example/claim",
    reason: "company-not-verified",
  });
});
