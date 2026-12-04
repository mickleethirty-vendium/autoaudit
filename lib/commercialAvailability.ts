// AA2-01: owner-approved reopening requires a reviewed source release.
// This boundary applies only to NEW purchases, never existing fulfilment.
export function newPurchasesAvailable(): boolean { return false; }
export const purchasePauseMessage = "We’re improving our detailed buying intelligence reports. Free vehicle snapshots remain available.";
export const purchasePauseCode = "PURCHASES_TEMPORARILY_UNAVAILABLE";
