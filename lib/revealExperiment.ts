// Deployment-level rollback: set false and redeploy; no database changes.
export const REVEAL_ENABLED = true;
export const revealEntries = [
  "/used-car-buying-checklist-uk", "/best-small-cars-uk", "/best-first-car-uk", "/cars",
  "/cars/mg/hs/common-problems", "/cars/lexus/lbx/common-problems",
  "/mot-advisories/gearbox-oil-leak", "/mot-advisories/subframe-corrosion",
  "/cars/suzuki/vitara/common-problems", "/cars/mazda/2/common-problems",
  "/cars/lexus/rx/common-problems", "/cheapest-cars-to-insure-uk",
] as const;
export type SnapshotVariant = "existing" | "reveal";
export function entryVariant(path: string, enabled = REVEAL_ENABLED): SnapshotVariant {
  return enabled && (revealEntries as readonly string[]).includes(path) ? "reveal" : "existing";
}
export function snapshotVariant(value: unknown, enabled = REVEAL_ENABLED): SnapshotVariant {
  return enabled && value === "reveal" ? "reveal" : "existing";
}
