// Turns the approved company data into the page that Claude reads inside each skill.
import { addDays, STALE_AFTER_DAYS } from "../src/calculate.mts";
import type { Band, Operator } from "../src/types.mts";

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export const longDate = (date: string): string => {
  const [year, month, day] = date.split("-").map(Number) as [number, number, number];
  return `${day} ${months[month - 1]} ${year}`;
};

/** How to add 28 days by hand: stay in the same month, or go to the next one and take some days away. */
export function claimByRule(month: number, leap: boolean): { sameMonthUpTo: number; takeAway: number } {
  const length = new Date(Date.UTC(leap ? 2028 : 2027, month, 0)).getUTCDate();
  return { sameMonthUpTo: length - 28, takeAway: length - 28 };
}

function dateRow(month: number, leap: boolean): string {
  const { sameMonthUpTo: upTo, takeAway } = claimByRule(month, leap);
  const next = months[month % 12];
  const name = month === 2 ? `February${leap ? " in a leap year, such as 2028" : ""}` : months[month - 1];
  const early = upTo === 0 ? "Does not happen" : upTo === 1 ? "On the 1st: the 29th" : `1st to ${upTo === 2 ? "2nd" : "3rd"}: add 28, same month`;
  const later = takeAway === 0 ? `Same day number in ${next}` : `Take ${takeAway} from the day number, in ${next}`;
  return `| ${name} | ${early} | ${later} |`;
}

const percent = (bands: Band[] | null, from: number): string => {
  if (!bands) return "not confirmed";
  const band = bands.filter((b) => b.fromMinutes <= from).at(-1);
  return band ? `${band.rateBps / 100}%` : "0%";
};

function confirmed(o: Operator): string {
  const starts = [...new Set([...(o.singleBands ?? []), ...(o.returnBands ?? [])].map((b) => b.fromMinutes))].sort((a, b) => a - b);
  const rows = starts.map((from, i) => {
    const next = starts[i + 1];
    return `| ${from}${next ? ` to ${next - 1}` : " or more"} | ${percent(o.singleBands, from)} | ${percent(o.returnBands, from)} |`;
  });
  return [
    `### ${o.name}`,
    "",
    ...(o.aliases.length ? [`Also called: ${o.aliases.join(", ")}`, ""] : []),
    "| Minutes late | Single | Return |",
    "| --- | --- | --- |",
    ...rows,
    "",
    `- Under ${o.minimumMinutes} minutes: nothing`,
    `- Last day to claim: ${o.deadlineDays} days after travel`,
    `- Claim link: ${o.claimUrl}`,
    `- Rules page: ${o.sourceUrl}`,
    `- Checked on ${longDate(o.checkedOn!)}. Out of date after ${longDate(addDays(o.checkedOn!, STALE_AFTER_DAYS))}`,
    ...(o.automaticClaims ? [`- Automatic claims: ${o.automaticClaims}`] : []),
    ...o.exceptions.map((text) => `- Exception: ${text}`),
    "",
  ].join("\n");
}

export function rulesPage(operators: Operator[]): string {
  const verified = operators.filter((o) => o.verified);
  if (verified.some((o) => o.deadlineDays !== 28)) throw new Error("The last-day table only works for 28 days.");
  const others = operators.filter((o) => !o.verified);
  return `# Company rules

Percentages are a share of the full price paid. For a return, the rates already allow for one direction.
"Not confirmed" means give no amount for that ticket type.

## Last day to claim

Every confirmed company allows 28 days after the travel date. Find the month of travel, then use the
column that fits the day of travel.

| Month of travel | Early in the month | Any later day |
| --- | --- | --- |
${months.flatMap((_, i) => (i === 1 ? [dateRow(2, false), dateRow(2, true)] : [dateRow(i + 1, false)])).join("\n")}

Travel in December gives a last day in January of the next year, unless it was on the 1st to 3rd.
Check: the last day falls on the same day of the week as the travel date.

Examples: 5 January 2027 gives 2 February 2027. 30 November 2026 gives 28 December 2026. 2 December 2026
gives 30 December 2026.

## Companies with confirmed rules

${verified.map(confirmed).join("\n")}
## Companies not confirmed

Give the link and no amount, percentage, minimum or deadline.

| Company | Link | Note |
| --- | --- | --- |
${others.map((o) => `| ${[o.name, ...o.aliases].join(" / ")} | ${o.claimUrl} | ${o.exceptions.filter((e) => e.startsWith("Run by")).join(" ")} |`).join("\n")}
`;
}
