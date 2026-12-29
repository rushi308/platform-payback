import assert from "node:assert/strict";
import { test } from "node:test";
import { buildCalendar } from "../src/calendar.mts";

const text = buildCalendar({
  operatorName: "Trains, Planes; and Ünusually Long Company Names of Great Britain Limited",
  claimBy: "2027-12-31",
  claimUrl: "https://example.com/claim",
  today: "2027-12-04",
});

test("one all-day event that ends the next day", () => {
  assert.match(text, /^BEGIN:VCALENDAR\r\n/);
  assert.match(text, /END:VCALENDAR\r\n$/);
  assert.equal(text.match(/BEGIN:VEVENT/g)?.length, 1);
  assert.match(text, /\r\nDTSTART;VALUE=DATE:20271231\r\nDTEND;VALUE=DATE:20280101\r\n/);
  assert.match(text, /BEGIN:VALARM/);
});

test("lines end in CRLF, stay within 75 bytes and unfold correctly", () => {
  assert.equal(text.replaceAll("\r\n", "").includes("\n"), false);
  for (const line of text.split("\r\n")) assert.ok(Buffer.byteLength(line) <= 75, line);
  const unfolded = text.replaceAll("\r\n ", "");
  assert.match(unfolded, /Trains\\, Planes\\; and Ünusually Long/);
  assert.match(unfolded, /https:\/\/example\.com\/claim/);
});
