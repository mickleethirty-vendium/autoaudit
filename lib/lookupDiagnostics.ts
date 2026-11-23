// Shared bounded vocabulary: never derive properties from provider messages.
export const lookupReasons = ["invalid_input", "not_found", "upstream_rejected", "upstream_unavailable", "timeout", "network_error", "unexpected_error"] as const;
export type LookupReason = typeof lookupReasons[number];
export function lookupReason(value: unknown): LookupReason | null {
  return lookupReasons.includes(value as LookupReason) ? value as LookupReason : null;
}
export function statusClass(status?: number) {
  return status && status >= 100 && status < 600 ? `${Math.floor(status / 100)}xx` : "none";
}
export function durationBand(ms: number) {
  return ms < 1000 ? "under_1s" : ms < 5000 ? "1_to_5s" : ms < 15000 ? "5_to_15s" : ms < 30000 ? "15_to_30s" : "30s_plus";
}
export function exceptionReason(error: unknown, awaitingTransport = false): LookupReason {
  if (error instanceof Error && ["TimeoutError", "RequestTimeoutError"].includes(error.name)) return "timeout";
  if (awaitingTransport && error instanceof TypeError) return "network_error";
  return "unexpected_error";
}
export function responseReason(status: number, code: unknown): LookupReason {
  return lookupReason(code) ?? (status === 404 ? "not_found" : status === 400 ? "invalid_input" : status >= 500 ? "upstream_unavailable" : "upstream_rejected");
}
