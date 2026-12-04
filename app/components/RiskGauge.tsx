// Compatibility boundary for historical callers. Heuristic inputs are intentionally not displayed.
export default function RiskGauge(_props: {riskLevel?: string | null; exposureHigh?: number | null}) {
 return <p className="text-sm leading-6">No numerical risk assessment is displayed. Review the dated vehicle evidence; missing information does not establish low risk.</p>;
}
