import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";
import { historyEligible } from "@/lib/paymentPolicy";
import { funnelParams } from "@/lib/vehicleCheck";
import { snapshotVariant } from "@/lib/revealExperiment";
import ContainedSnapshot from "./ContainedSnapshot";
export const dynamic = "force-dynamic";
export default async function Page({ params: pendingParams, searchParams: pendingSearchParams }: { params: Promise<{ id: string }>; searchParams?: Promise<Record<string, string | undefined>> }) {
  const params = await pendingParams;
  const searchParams = await pendingSearchParams;
  const { data, error } = await supabaseAdmin
    .from("reports")
    .select(
      `
        id,
        registration,
        make,
        car_year,
        mileage,
        fuel,
        transmission,
        mot_payload,
        preview_payload,
        full_payload,
        is_paid
      `,
    )
    .eq("id", params.id)
    .maybeSingle();

  if (error || !data) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-6">
        <h1 className="text-2xl font-bold">Snapshot not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          We couldn’t load that report. Please go back and try again.
        </p>

        <div className="mt-4">
          <Link href="/" className="btn-outline">
            Back home
          </Link>
        </div>
      </div>
    );
  }

  if (data.is_paid === true) {
    redirect(`/report/${data.id}`);
  }


  const journeyInput = new URLSearchParams();
  for (const [key,value] of Object.entries(searchParams || {})) if(typeof value === "string") journeyInput.set(key,value);
  const journey = funnelParams(journeyInput);
  const suffix = journey.size ? '&'+journey : '';
  return <ContainedSnapshot identity={[data.registration,data.make,data.car_year].filter(Boolean).join(' · ') || 'Vehicle snapshot'}
    mileage={data.mileage} motPayload={data.mot_payload} reveal={snapshotVariant(journey.get('f_experiment')) === 'reveal'}
    cancelled={searchParams?.checkout_cancelled === '1'} coreUrl={`/api/checkout?report_id=${data.id}&tier=report&source=preview${suffix}`}
    bundleUrl={historyEligible(data.registration) ? `/api/checkout?report_id=${data.id}&tier=report_plus_hpi&source=preview${suffix}` : undefined} />;
}
