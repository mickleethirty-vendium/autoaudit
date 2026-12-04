import { purchasePauseMessage } from "@/lib/commercialAvailability";
export default function PurchasePauseNotice() {
  return <div data-purchase-pause className="rounded-xl border border-slate-300 bg-slate-50 p-4 text-sm leading-6 text-slate-900"><p className="font-semibold">New paid reports and history upgrades are temporarily unavailable.</p><p className="mt-2">{purchasePauseMessage}</p><p className="mt-2">Existing purchases remain accessible. Payments already in progress will still be processed.</p></div>;
}
