import { addDays } from "./calculate.mts";

type Reminder = { operatorName: string; claimBy: string; claimUrl: string; today: string };

const escapeText = (text: string): string => text.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");

/** Calendar files allow 75 bytes a line. Longer lines continue after a space. */
function fold(line: string): string {
  const encoder = new TextEncoder();
  let folded = "";
  let width = 0;
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (width + size > 75) {
      folded += "\r\n ";
      width = 1;
    }
    folded += character;
    width += size;
  }
  return folded;
}

/** An all-day event on the claim-by date, with an alert at 9am the day before. */
export function buildCalendar({ operatorName, claimBy, claimUrl, today }: Reminder): string {
  const compact = (date: string) => date.replaceAll("-", "");
  const slug = operatorName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const title = `Last day to claim: ${operatorName} train delay`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Platform Payback//Claim reminder//EN",
    "BEGIN:VEVENT",
    `UID:${compact(claimBy)}-${slug}@platform-payback.invalid`,
    `DTSTAMP:${compact(today)}T000000Z`,
    `DTSTART;VALUE=DATE:${compact(claimBy)}`,
    `DTEND;VALUE=DATE:${compact(addDays(claimBy, 1))}`,
    `SUMMARY:${escapeText(title)}`,
    `DESCRIPTION:${escapeText(`Claim here: ${claimUrl}`)}`,
    "TRANSP:TRANSPARENT",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "TRIGGER:-PT15H",
    `DESCRIPTION:${escapeText(title)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map((line) => `${fold(line)}\r\n`).join("");
}
