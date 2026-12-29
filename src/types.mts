/** Pays `rateBps` basis points of the ticket price from `fromMinutes` late. 1250 is 12.5%. */
export type Band = { fromMinutes: number; rateBps: number };

export type Operator = {
  id: string;
  name: string;
  aliases: string[];
  /** Share of the full price paid. Null means no confirmed rate for that ticket type. */
  singleBands: Band[] | null;
  returnBands: Band[] | null;
  minimumMinutes: number | null;
  /** Calendar days after the travel date. */
  deadlineDays: number | null;
  claimUrl: string;
  sourceUrl: string | null;
  checkedOn: string | null;
  verified: boolean;
  automaticClaims: string | null;
  exceptions: string[];
};

export type ClaimInput = {
  operatorId: string;
  ticketType: "single" | "return";
  /** Whole pence, the price actually paid for one ticket. */
  pricePence: number;
  /** YYYY-MM-DD, the date the journey started. */
  travelDate: string;
  /** Whole minutes late at the final destination. */
  delayMinutes: number;
  /** YYYY-MM-DD in Europe/London. */
  today: string;
};

type RuleSource = { sourceUrl: string; rulesCheckedOn: string; rulesStale: boolean };

export type LinkOnly = {
  status: "link-only";
  operatorName: string;
  claimUrl: string;
  reason: "company-not-verified" | "ticket-type-not-confirmed";
};

export type Problem =
  | { status: "unknown-operator" }
  | { status: "invalid-input"; fields: string[] };

export type ClaimResult =
  | ({
      status: "likely";
      operatorName: string;
      amountPence: number;
      rateBps: number;
      claimBy: string;
      isLastDay: boolean;
      claimUrl: string;
    } & RuleSource)
  | ({ status: "below-minimum"; operatorName: string; minimumMinutes: number } & RuleSource)
  | ({ status: "past-deadline"; operatorName: string; claimBy: string; claimUrl: string } & RuleSource)
  | LinkOnly
  | Problem;

export type LookupResult =
  | {
      status: "found";
      operatorId: string;
      operatorName: string;
      estimatesFor: ("single" | "return")[];
      automaticClaims: string | null;
      exceptions: string[];
      claimUrl: string;
      sourceUrl: string;
      rulesCheckedOn: string;
    }
  | LinkOnly
  | Problem;
