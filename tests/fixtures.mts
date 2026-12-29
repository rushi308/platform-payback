import type { Band, ClaimInput, Operator } from "../src/types.mts";

// Test data only. These are not real, checked rules.
const bands = (...pairs: [number, number][]): Band[] =>
  pairs.map(([fromMinutes, rateBps]) => ({ fromMinutes, rateBps }));

const single15 = bands([15, 2500], [30, 5000], [60, 10000]);
const return15 = bands([15, 1250], [30, 2500], [60, 5000], [120, 10000]);
const single30 = bands([30, 5000], [60, 10000]);

const operator = (id: string, name: string, more: Partial<Operator> = {}): Operator => ({
  id,
  name,
  aliases: [],
  singleBands: single15,
  returnBands: return15,
  minimumMinutes: 15,
  deadlineDays: 28,
  claimUrl: `https://${id}.example/claim`,
  sourceUrl: `https://${id}.example/rules`,
  checkedOn: "2026-12-01",
  verified: true,
  automaticClaims: null,
  exceptions: [],
  ...more,
});

export const operators: Operator[] = [
  operator("avanti", "Avanti West Coast", { aliases: ["Avanti"], automaticClaims: "Advance tickets" }),
  operator("gwr", "Great Western Railway", { aliases: ["GWR"] }),
  operator("lner", "LNER", { singleBands: single30, returnBands: null, minimumMinutes: 30 }),
  operator("scotrail", "ScotRail", { singleBands: single30, returnBands: null, minimumMinutes: 30 }),
  operator("grand-central", "Grand Central", {
    singleBands: bands([60, 5000], [120, 7500]),
    returnBands: null,
    minimumMinutes: 60,
  }),
  operator("unverified", "Unverified Trains", { verified: false }),
  operator("elizabeth-line", "Elizabeth line", {
    singleBands: null,
    returnBands: null,
    minimumMinutes: null,
    deadlineDays: null,
    claimUrl: "https://tfl.gov.uk/how-to-pay/refunds",
    sourceUrl: null,
    checkedOn: null,
    verified: false,
  }),
];

export const claim = (more: Partial<ClaimInput> = {}): ClaimInput => ({
  operatorId: "avanti",
  ticketType: "single",
  pricePence: 4000,
  travelDate: "2027-01-05",
  delayMinutes: 42,
  today: "2027-01-06",
  ...more,
});
