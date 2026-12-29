const DAY_MS = 86_400_000;
const MAX_PRICE_PENCE = 1_000_000;
const MAX_DELAY_MINUTES = 2_880;
const isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const isWhole = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
const isText = (value) => typeof value === "string" && value.trim() !== "";
const isTextList = (value) => Array.isArray(value) && value.every(isText);
const isHttps = (value) => typeof value === "string" && URL.canParse(value) && value.startsWith("https://");
/**
 * Turns YYYY-MM-DD into a count of days, or null if the date does not exist.
 * Dates are counted in UTC, so clock changes can never move one.
 */
export function dayNumber(date) {
    if (typeof date !== "string" || !/^20\d\d-\d\d-\d\d$/.test(date))
        return null;
    const time = Date.parse(`${date}T00:00:00Z`);
    // Some engines roll 30 February over into March, so check it comes back unchanged.
    if (Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== date)
        return null;
    return time / DAY_MS;
}
export function dateFromDayNumber(day) {
    return new Date(day * DAY_MS).toISOString().slice(0, 10);
}
/** Returns the names of the fields that are missing or wrong. */
export function invalidClaimFields(input) {
    const claim = isRecord(input) ? input : {};
    const travelled = dayNumber(claim.travelDate);
    const today = dayNumber(claim.today);
    const checks = {
        operatorId: isText(claim.operatorId),
        ticketType: claim.ticketType === "single" || claim.ticketType === "return",
        pricePence: isWhole(claim.pricePence, 1, MAX_PRICE_PENCE),
        travelDate: travelled !== null && (today === null || travelled <= today),
        delayMinutes: isWhole(claim.delayMinutes, 0, MAX_DELAY_MINUTES),
        today: today !== null,
    };
    return Object.entries(checks)
        .filter(([, ok]) => !ok)
        .map(([field]) => field);
}
/** Company names are compared without regard to case or extra spaces. */
export const normaliseName = (name) => name.trim().toLowerCase().replace(/\s+/g, " ");
const isBandList = (value) => Array.isArray(value) &&
    value.length > 0 &&
    value.every((band, index) => isRecord(band) &&
        Object.keys(band).length === 2 &&
        isWhole(band.fromMinutes, 1, MAX_DELAY_MINUTES) &&
        isWhole(band.rateBps, 1, 10_000) &&
        (index === 0 || band.fromMinutes > value[index - 1].fromMinutes));
const operatorChecks = {
    id: (v) => typeof v === "string" && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v),
    name: isText,
    aliases: isTextList,
    singleBands: (v) => v === null || isBandList(v),
    returnBands: (v) => v === null || isBandList(v),
    minimumMinutes: (v) => v === null || isWhole(v, 1, MAX_DELAY_MINUTES),
    deadlineDays: (v) => v === null || isWhole(v, 1, 365),
    claimUrl: isHttps,
    sourceUrl: (v) => v === null || isHttps(v),
    checkedOn: (v) => v === null || dayNumber(v) !== null,
    verified: (v) => typeof v === "boolean",
    automaticClaims: (v) => v === null || isText(v),
    exceptions: isTextList,
};
/** Checks the whole company file. `operators` is empty if there are any problems. */
export function validateOperators(data) {
    if (!isRecord(data) || !Array.isArray(data.operators) || Object.keys(data).length !== 1) {
        return { operators: [], problems: ["The file must contain only a list called operators."] };
    }
    const problems = [];
    const seen = new Map();
    data.operators.forEach((entry, index) => {
        if (!isRecord(entry)) {
            problems.push(`Entry ${index} is not an object.`);
            return;
        }
        const label = isText(entry.id) ? entry.id : `Entry ${index}`;
        const wrong = Object.entries(operatorChecks)
            .filter(([field, check]) => !check(entry[field]))
            .map(([field]) => field);
        const unknown = Object.keys(entry).filter((field) => !Object.hasOwn(operatorChecks, field));
        for (const field of wrong)
            problems.push(`${label}: ${field} is missing or wrong.`);
        for (const field of unknown)
            problems.push(`${label}: ${field} is not a known field.`);
        if (wrong.length > 0)
            return;
        const operator = entry;
        for (const name of new Set([operator.id, operator.name, ...operator.aliases].map(normaliseName))) {
            if (seen.has(name))
                problems.push(`${label}: "${name}" is already used by ${seen.get(name)}.`);
            seen.set(name, label);
        }
        for (const bands of [operator.singleBands, operator.returnBands]) {
            if (bands && bands[0]?.fromMinutes !== operator.minimumMinutes) {
                problems.push(`${label}: minimumMinutes does not match the first band.`);
            }
        }
        if (operator.verified) {
            if (!operator.singleBands && !operator.returnBands)
                problems.push(`${label}: verified without any rates.`);
            for (const field of ["deadlineDays", "sourceUrl", "checkedOn"]) {
                if (operator[field] === null)
                    problems.push(`${label}: verified without ${field}.`);
            }
        }
    });
    return { operators: problems.length === 0 ? data.operators : [], problems };
}
