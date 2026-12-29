# Train company rules: findings

Checked on 2026-12-29, using each company's own website. The approved
companies are listed under "Approvals"; every other company gives a link only. Only Rushi can
approve changing `verified` to `true`.

Rates below are a share of the full price paid. "Standard 15" means single 25 / 50 / 100 / 100%
and return 12.5 / 25 / 50 / 100% for 15–29, 30–59, 60–119 and 120+ minutes.

## Group 1: complete

| Company | Minimum | Single | Return | Deadline | Source |
| --- | --- | --- | --- | --- | --- |
| Avanti West Coast | 15 | Standard 15 | Standard 15 | 28 days | [page](https://www.avantiwestcoast.co.uk/help-and-support/delay-repay) |
| GWR | 15 | Standard 15 | Standard 15 | 28 days | [page](https://www.gwr.com/help-and-support/refunds-and-compensation/delay-repay) |
| South Western Railway | 15 | Standard 15 | Standard 15 | 28 days | [page](https://www.southwesternrailway.com/contact-and-help/delay-repay) |
| Southeastern | 15 | Standard 15 | Standard 15 | 28 days | [page](https://www.southeasternrailway.co.uk/help/support/faqs/refunds/delay-repay) |
| Transport for Wales | 15 | Standard 15 | Standard 15 | 28 days | [page](https://tfw.wales/help-and-contact/rail/delay-repay) |
| Chiltern Railways | 15 | Standard 15 | Standard 15 | 28 days | [page](https://www.chilternrailways.co.uk/compensation) |
| Hull Trains | 30 | 50%, then 100% from 60 | 25%, then 50% from 60 | 28 days | [page](https://www.hulltrains.co.uk/support-and-contact/refunds-and-compensation) |
| Lumo | 30 | 50%, then 100% from 60 | 25%, then 50% from 60 | 28 days | [page](https://www.lumo.co.uk/help/delay-repay) |

## Group 2: singles complete, returns not

| Company | Single | Problem with returns |
| --- | --- | --- |
| Northern | Standard 15 | At 60–119 minutes the [web charter](https://www.northernrailway.co.uk/about-us/passengers-charter) says 50%, but the [claim form](https://www.northernrailway.co.uk/sites/default/files/2025-06/Delay%20Repay%20Form%20v1.2.pdf) says 100%. |
| TransPennine Express | Standard 15 | From 30 to 119 minutes it pays on "the relevant portion" of a return, without saying how that portion is priced. [Page](https://www.tpexpress.co.uk/help/delay-repay-compensation) |
| CrossCountry | 50% from 30, 100% from 60 | Pays on "either portion" of a return, and up to 100% if a leg is over two hours late. Source is a [claim form dated September 2024](https://www.crosscountrytrains.co.uk/sites/default/files/2025-10/xc-delay-repay-form-sept-2024-v2_.pdf); the website refused access. |

All three: 28-day deadline.

## Group 3: gaps

| Company | What is missing |
| --- | --- |
| Merseyrail | Deadline for delay claims. Its [January 2027 charter](https://www.merseyrail.org/media/al1n3vmz/passenger-charter-2027.pdf) gives 100% of a single and 50% of a return from 30 minutes, with no further bands. |
| c2c | Rates for ordinary claims. Its page confirms 15 minutes and 28 days; the published rates describe the automatic smartcard scheme only. |
| Greater Anglia (and Stansted Express), East Midlands Railway, West Midlands Railway, London Northwestern Railway, LNER, ScotRail, Southern, Thameslink, Great Northern, Gatwick Express | Everything. The websites refused automated reading (403). |
| Grand Central | Everything. The help centre refused access. |

For London Northwestern, Southern, Thameslink and Great Northern the link is only the home
page, because the exact claim page could not be confirmed.

## Link-only services

| Service | Link status |
| --- | --- |
| Elizabeth line, London Overground | TfL refunds page loads. Its rules did not appear in the text read. |
| Caledonian Sleeper | Loads. States 30 minutes and 28 days. |
| Heathrow Express | Contact page loads. States compensation after 30 minutes. |
| Eurostar | Refused access; link not confirmed. |

## Season tickets and processing times (Group 1)

For reference only: season tickets are not in version 1, and these figures are not in the data file.
Rates are a share of one single journey, worked out from the season ticket price.

| Company | 15–29 | 30–59 | 60–119 | 120+ | Latest published average | Period |
| --- | --- | --- | --- | --- | --- | --- |
| Avanti | 25% | 50% | 100% | 100% | 2.89 working days | 18 Oct – 14 Nov 2026 |
| GWR | 25% | 50% | 100% | 200% | 6.9 days | 18 Oct – 14 Nov 2026 |
| South Western | 25% | 50% | 100% | 200% | 2.71 working days | 15 Nov – 12 Dec 2026 |
| Southeastern | 25% | 50% | 100% | 200% | 4.35 working days | Period 7, 2026/27 (dates misprinted on the page) |
| Transport for Wales | not stated | not stated | not stated | not stated | 4 days | Period 5, 2026/27 |
| Chiltern | 25% | 50% | 100% | 200% | none found | – |
| Hull Trains | none | 50% | 100% | 100% | 3, 3 and 2 days | July – October 2025 |
| Lumo | none | 50% | 100% | 100% | none found; aims for 20 working days | – |

South Western publishes its rates as a share of a return journey (12.5 / 25 / 50 / 100%). They are
doubled here so the companies can be compared. "200%" means the cost of a return journey.

## Cross-check with the rail regulator

ORR's [October 2026 factsheet](https://dataportal.orr.gov.uk/media/52abf1ay/delay-compensation-claims-factsheet-2026-27-rail-periods-01-04.pdf)
lists each company's scheme. It agrees with every minimum recorded above, and says 99.1% of claims
were closed within 20 working days from April to July 2026. It gives no rates or deadlines, so it
does not close the gaps. For companies whose sites refused access it lists:

- 15 minutes: Greater Anglia, East Midlands, West Midlands Trains, and Greater Thameslink Railway
  (Southern, Thameslink, Great Northern and Gatwick Express).
- 30 minutes: LNER, ScotRail.
- Own scheme, not Delay Repay: Grand Central (60+ minutes), Merseyrail (30+ minutes).

## Differences from the starting table

- Chiltern pays from 15 minutes, not 30.
- Hull Trains and Lumo do not list a higher return rate at 120 minutes.
- Hull Trains does use Delay Repay. Merseyrail's charter does not use that name.
- Island Line appears on South Western Railway's website, but its Delay Repay page does not say
  the same rules apply, so no alias was added. Stansted Express is also unconfirmed.

## Notes

- Avanti, Northern, Southeastern and others count 28 days from the journey or its completion.
  Counting from the travel date is never later than that.
- The government announced a single Delay Repay service under Great British Railways in
  [March 2026](https://www.gov.uk/government/news/delay-repay-changes-will-make-rail-travel-easier-under-great-british-railways).
  No start date was found.

## Approvals

Approved by Rushi on 2026-12-29:

- Singles and returns: Avanti, GWR, South Western, Southeastern, Transport for Wales, Chiltern,
  Hull Trains, Lumo.
- Singles only: Northern, TransPennine Express, CrossCountry. Returns give a link only.
