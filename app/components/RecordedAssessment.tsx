import { containmentNotice, recordedEvidence } from "@/lib/assessmentPresentation";

export function AssessmentNotice() {
  return <aside className="aa-limitation my-4 rounded-xl border p-4 text-sm leading-6" aria-label="Assessment limitations">{containmentNotice}</aside>;
}

export function EvidenceSummary({ motPayload }: { motPayload: unknown }) {
  const evidence = recordedEvidence(motPayload);
  return <section className="aa-evidence-summary rounded-2xl border border-slate-300 bg-white p-4 sm:p-6">
    <h2 className="text-xl font-bold">{evidence.title}</h2>
    <p className="mt-2 text-sm leading-6">{evidence.context}</p>
    {evidence.tests[0] && <p className="mt-3 text-sm"><strong>Latest available record:</strong> {evidence.tests[0].result} · {evidence.tests[0].date.slice(0,10) || "Date unavailable"}</p>}
    {evidence.warnings.length > 0 && <div className="aa-safety mt-4 rounded-xl border-2 border-red-700 p-3" role="note">
      <h3 className="font-bold text-red-800">Important recorded safety findings</h3>
      <p className="mt-1 text-sm">These findings were recorded on the dates shown. Their current repair status is not verified. Check repair evidence and obtain professional advice before driving if safety is uncertain.</p>
      <ul className="mt-2 list-disc space-y-2 pl-5 text-sm">{evidence.warnings.map((w,i) => <li key={i}><strong>{w.date.slice(0,10) || "Date unavailable"} · {w.type}</strong>: {w.text}</li>)}</ul>
    </div>}
  </section>;
}

export function RecordedMotHistory({ motPayload }: { motPayload: unknown }) {
  const { tests } = recordedEvidence(motPayload);
  return <section id="mot-history" className="my-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
    <h2 className="text-xl font-bold">Recorded MOT history</h2>
    <p className="mt-2 text-sm leading-6">Read each finding in its dated context. Ask for invoices and an inspection to establish current condition. Missing records or defect details are not evidence of a clean history.</p>
    {!tests.length && <p className="mt-4">No usable MOT tests are available in this stored snapshot.</p>}
    {tests.map((t,i) => <article key={i} className="aa-mot-entry mt-4 break-inside-avoid rounded-xl border border-slate-200 p-3">
      <h3 className="font-semibold">{t.date.slice(0,10) || "Date unavailable"} · {t.result}</h3>
      {t.mileage !== null && <p className="mt-1 text-sm">Recorded odometer: {t.mileage} {t.unit}</p>}
      {!t.complete && <p className="mt-1 text-sm">This record is incomplete; missing details cannot be treated as a clear result.</p>}
      {t.defects.length ? <ul className="mt-2 list-disc space-y-2 pl-5 text-sm">{t.defects.map((d,j) => <li key={j}><strong>{d.type}</strong>: {d.text}</li>)}</ul> : t.complete ? <p className="mt-2 text-sm">No defects recorded in this test.</p> : null}
    </article>)}
  </section>;
}

export function SellerChecks() {
  return <section className="my-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
    <h2 className="text-xl font-bold">Questions to verify with the seller</h2>
    <p className="mt-2 text-sm">General buying guidance, not a diagnosis or a vehicle-specific service schedule.</p>
    <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6">
      <li>For each recorded defect, what work was completed and is there an invoice?</li>
      <li>Do service invoices match the exact engine and gearbox and the manufacturer’s schedule? Age and mileage alone do not prove servicing is overdue.</li>
      <li>Can an independent garage inspect the car and explain any current symptoms before purchase?</li>
      <li>Obtain a diagnosis and written quote before budgeting for repairs or negotiating on a suspected fault.</li>
    </ul>
  </section>;
}
