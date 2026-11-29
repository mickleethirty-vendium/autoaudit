import ViewEvent from "@/components/conversion/ViewEvent";
import SnapshotPurchasePanel from "./SnapshotPurchasePanel";
import { revealSummary } from "@/lib/revealSummary";
import styles from "./snapshot.module.css";

// Server component: only the safe projection is rendered. No raw paid data is passed to clients.
export default function RevealSnapshot({ identity, mileage, assessment, coreUrl, bundleUrl, cancelled }: {
  identity:string; mileage:number|null; assessment:ReturnType<typeof revealSummary>;
  coreUrl:string; bundleUrl?:string; cancelled:boolean;
}) {
  const copy = {
    low:["Encouraging initial findings", "The available MOT evidence supports a lower-risk starting point. An MOT pass does not establish overall mechanical condition."],
    moderate:["Worth a closer look", "Potential repair or maintenance concerns deserve further investigation. Review the evidence and cost assumptions before deciding."],
    high:["Significant concerns to investigate", "The stored assessment indicates higher risk. Understanding the findings may help you decide whether to investigate, negotiate or reject this car."],
    limited:["Assessment limited by missing evidence", "There is not enough available evidence for a confident overall conclusion. Missing MOT data is not proof of low risk. Buying Core will not recover unavailable MOT history."],
  }[assessment.risk];
  return <main className="mx-auto max-w-6xl px-3 py-4 sm:px-5">
    <ViewEvent event="snapshot_viewed" data={{page_type:"preview",experiment_variant:"reveal"}} />
    {cancelled && <p role="status" className="mb-3 rounded-xl border p-3">Checkout cancelled. Your free assessment remains available.</p>}
    <div className={styles.layout}>
      <section className={`${styles.summary} rounded-2xl border border-slate-300 bg-white p-4 sm:p-6`}>
        <p className="text-xs font-bold uppercase tracking-widest text-slate-600">Your free snapshot · The Reveal</p>
        <h1 className="mt-2 text-2xl font-bold break-words">{identity}</h1>
        <p className="mt-1 text-sm text-slate-600">{mileage === null ? "Mileage unavailable" : `${mileage.toLocaleString("en-GB")} miles`}</p>
        <h2 className="mt-5 text-xl font-bold">{copy[0]}</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6">{copy[1]}</p>
        <p className="mt-3 text-sm"><strong>Latest available MOT:</strong> {assessment.latestResult}{assessment.latestDate ? ` · ${assessment.latestDate.slice(0,10)}` : ""}{assessment.evidence ? ` · ${assessment.advisories} advisory/minor entries` : ""}</p>
        <p className="mt-2 text-xs leading-5 text-slate-600">Based on stored information, not a mechanical inspection. Confirm repairs, service history and current condition with the seller and a qualified garage.</p>
        {assessment.warnings.length>0 && <div className="mt-4 rounded-xl border-2 border-red-700 p-3" role="note"><h3 className="font-bold text-red-800">Important recorded safety concerns</h3><p className="text-sm">These were recorded at the latest available test. Verify repairs; do not assume the vehicle is safe to drive.</p><ul className="mt-2 list-disc pl-5 text-sm">{assessment.warnings.map((w,i)=><li key={i}>{w.type}: {w.text}</li>)}</ul></div>}
      </section>
      <SnapshotPurchasePanel coreCheckoutUrl={coreUrl} bundleCheckoutUrl={bundleUrl} reveal />
      <section className={`${styles.details} rounded-2xl border border-slate-200 bg-white p-4 sm:p-6`}>
        <h2 className="text-xl font-bold">Inside this car’s full assessment</h2>
        <p className="mt-2 text-sm text-slate-600">A preview of the stored assessment, not a new inspection. Counts describe assessment entries and are not a count of confirmed faults.</p>
        {assessment.sections.length ? <ul className="mt-4 space-y-3">{assessment.sections.map(s=><li key={s.label} className="rounded-xl border p-3"><h3 className="font-semibold">{s.count !== undefined ? `${s.count} · ` : ""}{s.label}</h3><p className="mt-1 text-sm text-slate-600">{s.context}</p><span className="mt-2 inline-block text-xs font-semibold">Included in Core</span></li>)}</ul> : <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm">No itemised paid-content preview is available for this stored snapshot. We cannot promise additional recorded faults or missing history.</p>}
        <p className="mt-4 text-sm">The optional Full Bundle adds available registration-based vehicle-history checks. Finance, write-off and stolen checks have not been performed by this free snapshot.</p>
      </section>
    </div>
  </main>;
}
