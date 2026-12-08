import { Suspense } from "react";
import CheckForm from "./ui/CheckForm";
export default function CheckPage() {
  return <section className="aa-check-shell"><div className="aa-check-heading"><p className="aa-eyebrow">Your free vehicle snapshot</p><h1>Know before you buy.</h1><p>Check the registration and vehicle identity, then add the required mileage and gearbox. No payment details needed.</p></div><Suspense fallback={<p role="status" className="aa-loading">Loading vehicle check…</p>}><CheckForm /></Suspense></section>;
}
