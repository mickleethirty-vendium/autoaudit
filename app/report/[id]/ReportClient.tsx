"use client";
import Link from "next/link";
import { AssessmentNotice, EvidenceSummary, RecordedMotHistory, SellerChecks } from "@/app/components/RecordedAssessment";
import ViewEvent from "@/components/conversion/ViewEvent";
import CheckoutLink from "@/components/conversion/CheckoutLink";
import { trackEvent } from "@/lib/analytics";
import { recordedValuation } from "@/lib/valuationPresentation";
type RiskItem = {
  item_id?: string;
  label?: string;
  category?: string;
  cost_low?: number;
  cost_high?: number;
  why_flagged?: string;
  why_it_matters?: string;
  questions_to_ask?: string[];
  red_flags?: string[];
};

type KnownModelIssue = RiskItem & {
  issue_code?: string;
  severity?: "low" | "medium" | "high";
  match_confidence?: "high" | "medium" | "low";
  match_basis?:
    | "exact_derivative"
    | "engine_family"
    | "model_generation"
    | "make_model_only";
  probability_score?: number;
};

type HpiCheck = {
  label: string;
  value: any;
};

type MotRepeatAdvisoryDetail = {
  text?: string;
  count?: number;
  patternType?: string;
  patternLabel?: string;
};

type VehicleIdentity = {
  registration?: string | null;
  make?: string | null;
  model?: string | null;
  derivative?: string | null;
  generation?: string | null;
  engine?: string | null;
  engine_family?: string | null;
  engine_code?: string | null;
  engine_size?: string | null;
  power?: string | null;
  power_bhp?: number | null;
  fuel?: string | null;
  transmission?: string | null;
  year?: number | null;
  mileage?: number | null;
};

type MotDefect = {
  text?: string;
  type?: string;
  dangerous?: boolean;
};

type MotTest = {
  completedDate?: string | null;
  testResult?: string | null;
  odometerValue?: string | number | null;
  odometerUnit?: string | null;
  expiryDate?: string | null;
  defects?: MotDefect[];
};


type Props = {
  sample?: boolean;
  reg: string | null;
  make: string | null;
  year: number | null;
  mileage: number | null;
  fuel: string | null;
  transmission: string | null;
  fullSummary: any;
  confidenceDisplay: string | null;
  baseExposureLow: number | null;
  baseExposureHigh: number | null;
  negotiationSuggested: number | null;
  motPanel: {
    available: boolean;
    latestResult: string | null;
    latestDate: string | null;
    latestAdvisoryCount: number;
    passCount: number;
    failCount: number;
    advisoryCount: number;
    repeatAdvisoryCount: number;
  };
  motPayload?: any;
  hpiUnlocked: boolean;
  hpiStatus: string | null;
  hpiChecks: HpiCheck[];
  hpiUpgradeCheckoutUrl: string;
  hpiUpgradePriceLabel: string;
  justUnlockedReport: boolean;
  justUnlockedHpi: boolean;
  ownerUserId: string | null;
  userId?: string | null;
  registerUrl: string;
  loginUrl: string;
  expiresAtLabel: string | null;
  serviceRiskItems: RiskItem[];
  motRiskItems: RiskItem[];
  askingPrice: number | null;
  marketValue: any;
};
function renderHpiDisplayValue(value: any) {
  if (typeof value === "boolean") {
    return value ? "Flag found" : "No issue shown";
  }
  if (typeof value === "number") {
    return String(value);
  }
  if (typeof value === "string" && value.trim()) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.length ? `${value.length} record(s)` : "None shown";
  }
  if (value && typeof value === "object") {
    if (typeof value.status === "string") return value.status;
    if (typeof value.result === "string") return value.result;
    if (typeof value.value === "string") return value.value;
    return "Available";
  }
  return "Unavailable";
}


const money = (value: number) => new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP',minimumFractionDigits:0,maximumFractionDigits:2}).format(value);
export default function ReportClient(p: Props) {
  const {sample=false,reg,make,year,mileage,motPayload,hpiUnlocked,hpiStatus,hpiChecks,marketValue}=p;
  const valuation = recordedValuation(marketValue);
  return <div className="aa-evidence-page mx-auto w-full max-w-7xl px-3 py-3 sm:px-4 sm:py-4 lg:px-5">
    {!sample && <ViewEvent event="paid_report_viewed" data={{page_type:'report',hpi_unlocked:hpiUnlocked}} />}
    <header className="aa-report-heading rounded-2xl border border-slate-300 bg-white p-4 sm:p-6">
      <p className="text-xs font-bold uppercase tracking-widest">{sample ? 'Fictional sample — not a live vehicle' : 'Paid report'}</p>
      <h1 className="mt-2 text-2xl font-bold">Recorded vehicle information</h1>
      <p className="mt-2">{[reg,make,year].filter(Boolean).join(' · ')}{typeof mileage === 'number' ? ' · '+mileage.toLocaleString('en-GB')+' miles' : ''}</p>
      <button className="btn-outline mt-3 print:hidden" onClick={()=>{trackEvent('print_requested',{page:sample?'sample_report':'report',sample});window.print()}}>Print / save PDF</button>
    </header>
    <AssessmentNotice />
    <EvidenceSummary motPayload={motPayload} />
    <RecordedMotHistory motPayload={motPayload} />
    <SellerChecks />
    <section className="my-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <h2 className="text-xl font-bold">Paid market valuation</h2>
      {valuation ? <>
        {valuation.sectors.map(item=><div key={item.basis} className="mt-2">
          <h3 className="font-semibold">Recorded {item.basis} valuation</h3>
          {item.point !== null && <p>Provider-supplied point: {money(item.point)}</p>}
          {item.range ? <p>Provider-supplied {item.basis} range: {money(item.range.low)} – {money(item.range.high)}</p> : <p>A comparable provider-supplied range is not established.</p>}
        </div>)}
        <p className="mt-2 text-sm">Source: UKVD retained valuation fields · Basis date: {valuation.date} · GBP. Market sectors are shown separately. These dated figures are not a current quotation, sale price, inspection or negotiation recommendation. Condition, specification and tax assumptions are not independently verified here.</p>
      </> : <p className="mt-2">No usable provider valuation with a verifiable basis is available in this report. Unsupported figures have been omitted. No market comparison or suggested offer can be established from them.</p>}
    </section>
    <section className="my-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <h2 className="text-xl font-bold">Vehicle history — recorded provider results</h2>
      {!hpiUnlocked ? <><p className="mt-2">History checks are not included in this report. New history upgrades are temporarily unavailable.</p>{p.hpiUpgradeCheckoutUrl && !sample && <CheckoutLink position="history_upgrade" href={p.hpiUpgradeCheckoutUrl} className="btn-primary mt-3 inline-flex print:hidden">Add history check · {p.hpiUpgradePriceLabel}</CheckoutLink>}</> : hpiStatus !== 'success' ? <p className="mt-2">History entitlement is unlocked, but a successful provider result is not currently available. This is not a clear history result.</p> : <>
        <p className="mt-2 text-sm">These are available provider records, not a guarantee of completeness or current condition.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{hpiChecks.map(item=><div key={item.label} className="rounded-xl border p-3"><h3 className="font-semibold">{item.label}</h3><p className="mt-1 break-words">{renderHpiDisplayValue(item.value)}</p></div>)}</div>
        {!hpiChecks.length && <p>No check results are available to display; do not assume that no flags exist.</p>}
      </>}
    </section>
    {!sample && <section className="my-4 rounded-2xl border p-4 print:hidden"><h2 className="font-bold">Saved report access</h2><p className="mt-2 text-sm">{p.expiresAtLabel ? 'Available until '+p.expiresAtLabel+'.' : 'Access remains subject to the existing report expiry.'} Printing does not extend stored access.</p>{!p.ownerUserId ? <div className="mt-3 flex flex-wrap gap-3"><Link href={p.registerUrl} className="btn-primary">Create account to save</Link><Link href={p.loginUrl} className="btn-outline">Log in to save</Link></div> : p.userId===p.ownerUserId ? <p>This report is linked to your account.</p> : null}</section>}
  </div>;
}
