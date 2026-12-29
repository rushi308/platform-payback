# Calendar reminder

Save this as `claim-reminder.ics` where the user can download it. Change only the parts in capitals inside
curly brackets. Write dates as eight digits, such as 20270202.

- `{LAST_DAY}`: the last day to claim
- `{DAY_AFTER}`: the day after that
- `{TODAY}`: today's date
- `{COMPANY}`: the train company's name
- `{CLAIM_LINK}`: its claim link

```text
BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Platform Payback//Claim reminder//EN
BEGIN:VEVENT
UID:{LAST_DAY}-{TODAY}@platform-payback.invalid
DTSTAMP:{TODAY}T000000Z
DTSTART;VALUE=DATE:{LAST_DAY}
DTEND;VALUE=DATE:{DAY_AFTER}
SUMMARY:Last day to claim: {COMPANY} train delay
URL:{CLAIM_LINK}
TRANSP:TRANSPARENT
BEGIN:VALARM
ACTION:DISPLAY
TRIGGER:-PT15H
DESCRIPTION:Last day to claim: {COMPANY} train delay
END:VALARM
END:VEVENT
END:VCALENDAR
```

It is an all-day event with an alert at 9am the day before. Put nothing else from the ticket in the file.
