import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { addDays, daysBetween, estimate, STALE_AFTER_DAYS } from "../src/calculate.mts";
import type { Operator } from "../src/types.mts";
import { claimByRule, longDate, rulesPage } from "../tools/rules.mts";
import { root } from "../tools/paths.mts";

const { operators } = JSON.parse(readFileSync(`${root}data/operators.json`, "utf8")) as { operators: Operator[] };
const page = rulesPage(operators);
const section = (name: string) => page.split(`### ${name}\n`)[1]?.split("\n### ")[0]?.split("\n## ")[0] ?? "";

test("the last-day table gives the calculator's date for every travel date in four years", () => {
  for (let date = "2026-01-01"; date < "2030-01-01"; date = addDays(date, 1)) {
    const [year, month, day] = date.split("-").map(Number) as [number, number, number];
    const leap = year % 4 === 0;
    const { sameMonthUpTo, takeAway } = claimByRule(month, leap);
    const result = day <= sameMonthUpTo ? { month, day: day + 28 } : { month: (month % 12) + 1, day: day - takeAway };
    const [, expectedMonth, expectedDay] = addDays(date, 28).split("-").map(Number);
    assert.deepEqual(result, { month: expectedMonth, day: expectedDay }, date);
  }
});

test("every confirmed rate on the page matches the calculator, at every band edge", () => {
  for (const o of operators.filter((o) => o.verified)) {
    const rows = [...section(o.name).matchAll(/^\| (\d+)(?: to (\d+)| or more) \| (\S+|not confirmed) \| (\S+|not confirmed) \|$/gm)];
    assert.ok(rows.length > 0, o.name);
    for (const [, from, to, single, ret] of rows) {
      for (const delay of [Number(from), Number(to ?? 500)]) {
        for (const [ticketType, shown] of [["single", single], ["return", ret]] as const) {
          const r = estimate({ operatorId: o.id, ticketType, pricePence: 10000, travelDate: "2026-12-29", delayMinutes: delay, today: "2026-12-29" }, operators);
          if (shown === "not confirmed") assert.equal(r.status, "link-only");
          else assert.equal(r.status === "likely" && r.amountPence, Math.round(parseFloat(shown!) * 100), `${o.name} ${ticketType} ${delay}`);
        }
      }
    }
    assert.match(section(o.name), new RegExp(`Under ${o.minimumMinutes} minutes: nothing`));
    assert.ok(section(o.name).includes(o.claimUrl) && section(o.name).includes(o.sourceUrl!));
    assert.ok(section(o.name).includes(`Out of date after ${longDate(addDays(o.checkedOn!, STALE_AFTER_DAYS))}`));
    assert.equal(daysBetween(o.checkedOn!, addDays(o.checkedOn!, STALE_AFTER_DAYS)), STALE_AFTER_DAYS);
  }
});

test("unconfirmed companies show a link and no rate", () => {
  const rest = page.split("## Companies not confirmed")[1]!;
  for (const o of operators.filter((o) => !o.verified)) {
    assert.ok(rest.includes(o.name) && rest.includes(o.claimUrl), o.name);
    assert.equal(page.includes(`### ${o.name}\n`), false);
  }
  assert.doesNotMatch(rest, /%/);
});
