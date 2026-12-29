import { dateFromDayNumber, dayNumber, invalidClaimFields, normaliseName } from "./validate.mjs";
/** Rules checked more than this many days ago need confirming on the official page. */
export const STALE_AFTER_DAYS = 90;
/** Both dates must already be known to be real. */
export const daysBetween = (from, to) => dayNumber(to) - dayNumber(from);
export const addDays = (date, days) => dateFromDayNumber(dayNumber(date) + days);
const findOperator = (name, operators) => {
    const wanted = normaliseName(name);
    return operators.find((o) => [o.id, o.name, ...o.aliases].some((known) => normaliseName(known) === wanted));
};
const linkOnly = (operator, reason) => ({
    status: "link-only",
    operatorName: operator.name,
    claimUrl: operator.claimUrl,
    reason,
});
const isUsable = (o) => o.verified && o.deadlineDays !== null && o.sourceUrl !== null && o.checkedOn !== null;
export function estimate(input, operators) {
    const fields = invalidClaimFields(input);
    if (fields.length > 0)
        return { status: "invalid-input", fields };
    const claim = input;
    const operator = findOperator(claim.operatorId, operators);
    if (!operator)
        return { status: "unknown-operator" };
    if (!isUsable(operator))
        return linkOnly(operator, "company-not-verified");
    const bands = claim.ticketType === "single" ? operator.singleBands : operator.returnBands;
    const lowest = bands?.[0];
    if (!bands || !lowest)
        return linkOnly(operator, "ticket-type-not-confirmed");
    const rules = {
        sourceUrl: operator.sourceUrl,
        rulesCheckedOn: operator.checkedOn,
        rulesStale: daysBetween(operator.checkedOn, claim.today) > STALE_AFTER_DAYS,
    };
    const operatorName = operator.name;
    // Bands are in rising order, so the last one reached is the one that applies.
    const band = bands.filter((b) => claim.delayMinutes >= b.fromMinutes).at(-1);
    if (!band) {
        return { status: "below-minimum", operatorName, minimumMinutes: lowest.fromMinutes, ...rules };
    }
    const claimBy = addDays(claim.travelDate, operator.deadlineDays);
    const daysLeft = daysBetween(claim.today, claimBy);
    if (daysLeft < 0) {
        return { status: "past-deadline", operatorName, claimBy, claimUrl: operator.claimUrl, ...rules };
    }
    return {
        status: "likely",
        operatorName,
        // Whole numbers throughout. Adding half of 10,000 rounds half a penny up.
        amountPence: Math.floor((claim.pricePence * band.rateBps + 5_000) / 10_000),
        rateBps: band.rateBps,
        claimBy,
        isLastDay: daysLeft === 0,
        claimUrl: operator.claimUrl,
        ...rules,
    };
}
/** What to know about a company before estimating, such as automatic claims. */
export function lookup(input, operators) {
    const name = input?.operatorId;
    if (typeof name !== "string")
        return { status: "invalid-input", fields: ["operatorId"] };
    const operator = findOperator(name, operators);
    if (!operator)
        return { status: "unknown-operator" };
    if (!isUsable(operator))
        return linkOnly(operator, "company-not-verified");
    const estimatesFor = [];
    if (operator.singleBands)
        estimatesFor.push("single");
    if (operator.returnBands)
        estimatesFor.push("return");
    return {
        status: "found",
        operatorId: operator.id,
        operatorName: operator.name,
        estimatesFor,
        automaticClaims: operator.automaticClaims,
        exceptions: operator.exceptions,
        claimUrl: operator.claimUrl,
        sourceUrl: operator.sourceUrl,
        rulesCheckedOn: operator.checkedOn,
    };
}
