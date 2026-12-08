import ViewEvent from "@/components/conversion/ViewEvent";
import { AssessmentNotice, EvidenceSummary, RecordedMotHistory } from "@/app/components/RecordedAssessment";
import SnapshotPurchasePanel from "./SnapshotPurchasePanel";
import styles from "./snapshot.module.css";

export default function ContainedSnapshot({ identity, mileage, motPayload, coreUrl, bundleUrl, reveal = false, cancelled = false }: {
  identity: string; mileage: number | null; motPayload: unknown; coreUrl: string; bundleUrl?: string; reveal?: boolean; cancelled?: boolean;
}) {
  return <div className="aa-evidence-page mx-auto max-w-6xl px-3 py-4 sm:px-5">
    <ViewEvent event="snapshot_viewed" data={{page_type:"preview", ...(reveal ? {experiment_variant:"reveal"} : {})}} />
    {cancelled && <p role="status" className="mb-3 rounded-xl border p-3">Checkout cancelled. Your free snapshot remains available.</p>}
    <div className={styles.layout}>
      <div className={styles.summary}>
        <header className="aa-report-heading mb-3 rounded-2xl border border-slate-300 bg-white p-4 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-widest">Your free snapshot</p>
          <h1 className="mt-2 break-words text-2xl font-bold">{identity}</h1>
          <p className="mt-2 text-sm">{typeof mileage === "number" ? mileage.toLocaleString("en-GB")+" miles" : "Mileage unavailable"}</p>
        </header>
        <EvidenceSummary motPayload={motPayload} />
        <AssessmentNotice />
      </div>
      <SnapshotPurchasePanel coreCheckoutUrl={coreUrl} bundleCheckoutUrl={bundleUrl} reveal={reveal} />
      <div className={styles.details}>
        <RecordedMotHistory motPayload={motPayload} />
        <p className="rounded-xl border p-4 text-sm">This free snapshot does not include a market valuation. Paid provider valuation is subject to availability; purchasing cannot guarantee missing data.</p>
      </div>
    </div>
  </div>;
}
