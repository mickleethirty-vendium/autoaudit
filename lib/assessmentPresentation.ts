// Rendering-only containment. Never consumes heuristic scores, costs or model issues.
export type RecordedDefect = { type: string; text: string; safety: boolean };
export type RecordedTest = { date: string; result: string; defects: RecordedDefect[]; complete: boolean; mileage: string | null; unit: string };
export function recordedEvidence(payload: unknown) {
  const source = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
  const raw = Array.isArray(source.motTests) ? source.motTests : [];
  const tests: RecordedTest[] = raw.filter(x => x && typeof x === "object").map(x => {
    const result = typeof x.testResult === "string" ? x.testResult.toUpperCase() : "UNKNOWN";
    const date = typeof x.completedDate === "string" ? x.completedDate : "";
    const defects: RecordedDefect[] = Array.isArray(x.defects) ? x.defects.filter((d: any) => d && typeof d.text === "string" && d.text.trim()).map((d: any) => ({
      text: d.text, type: typeof d.type === "string" ? d.type.toUpperCase() : "UNCLASSIFIED",
      safety: d.dangerous === true || ["DANGEROUS", "MAJOR", "FAIL"].includes(String(d.type).toUpperCase()),
    })) : [];
    const mileage = typeof x.odometerValue === "number" || typeof x.odometerValue === "string" ? String(x.odometerValue) : null;
    const unit = typeof x.odometerUnit === "string" ? x.odometerUnit : "unit unavailable";
    return { date, result, defects, mileage, unit, complete: Boolean(date && Number.isFinite(Date.parse(date)) && ["PASS", "PASSED", "FAIL", "FAILED"].includes(result) && Array.isArray(x.defects) && defects.length === x.defects.length) };
  }).sort((a,b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
  const complete = !source._error && tests.length > 0 && tests.length === raw.length && tests.every(t => t.complete);
  const latest = tests[0];
  const cleanLatest = complete && ["PASS", "PASSED"].includes(latest.result) && latest.defects.length === 0;
  const warnings = tests.flatMap(t => t.defects.filter(d => d.safety).map(d => ({ ...d, date: t.date })));
  return {
    tests, warnings, complete,
    title: !complete ? "Insufficient evidence for an overall assessment" : cleanLatest ? "Latest recorded MOT passed with no recorded defects" : "Recorded MOT findings to review",
    context: !complete ? "MOT information is missing, incomplete or unavailable. Unknown does not mean low risk. Buying a report cannot guarantee recovery of missing records." : "These are recorded test results, not a current mechanical inspection. A pass does not establish overall condition; a historical defect does not prove a fault remains unresolved.",
  };
}

export const containmentNotice = "Risk percentages, combined repair estimates, negotiation amounts and unverified model-specific findings are temporarily withheld while their evidence and applicability are reviewed. Stored records have not been changed.";
export const purchaseLimitations = "New paid reports and history upgrades are temporarily unavailable. We’re improving our detailed buying intelligence reports. Free vehicle snapshots remain available. Existing purchases and payments already in progress remain supported.";
