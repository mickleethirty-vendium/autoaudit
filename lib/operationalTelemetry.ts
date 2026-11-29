import { snapshotVariant } from "./revealExperiment";
import { durationBand, LookupReason, statusClass } from "./lookupDiagnostics";

// Operational log counters, not browser visitor events. No arbitrary payloads.
function emit(record: Record<string, string>) {
  try { console.info(JSON.stringify(record)); } catch { /* Never block the request. */ }
}
export function lookupFailure(reason: LookupReason, status: number, elapsed: number) {
  emit({ event: "lookup_failed_server", layer: "server", reason,
    http_status_class: statusClass(status), duration_band: durationBand(elapsed) });
}
export function snapshotCreationCounter() {
  let emitted = false;
  return (registrationBacked: boolean, variant?: unknown) => {
    if (emitted) return;
    emitted = true;
    emit({ event: "snapshot_created_server", layer: "server", route: "create_report",
      experiment_variant: snapshotVariant(variant), source: registrationBacked ? "registration_backed" : "manual" });
  };
}
