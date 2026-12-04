// Compatibility boundary: stored estimates are not changed or recalculated.
export default function ExposureBar(_props: {low: number; high: number; riskLevel?: string | null}) {
 return <p className="text-sm leading-6">Combined repair estimates are withheld pending evidence and applicability review.</p>;
}
