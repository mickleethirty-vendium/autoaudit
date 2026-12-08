"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";
import RegLookupCta from "@/components/seo/RegLookupCta";
import ShieldIcon from "@/app/components/ShieldIcon";
import { AnalyticsEvents, trackEvent } from "@/lib/analytics";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export default function HomePageClient() {

  const supabase = useMemo(
    () => createBrowserClient(supabaseUrl, supabaseAnonKey),
    [],
  );

  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!mounted) return;
      setUserEmail(
        typeof user?.email === "string" && user.email.trim()
          ? user.email.trim()
          : null,
      );
    }

    loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextEmail =
        typeof session?.user?.email === "string" && session.user.email.trim()
          ? session.user.email.trim()
          : null;

      setUserEmail(nextEmail);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  function trackSampleReportClick(source: string) {
    trackEvent(AnalyticsEvents.SAMPLE_REPORT_CTA_CLICKED, {
      source,
      page: "homepage",
    });
  }

  function trackManualCheckClick(source: string) {
    trackEvent(AnalyticsEvents.MANUAL_CHECK_CLICKED, {
      source,
      page: "homepage",
    });
  }

  return (
    <div className="min-h-screen bg-[var(--aa-bg)]">
      <div>
        <section className="aa-home-hero" aria-labelledby="home-title">
          <div>
            <p className="aa-eyebrow">Used-car buying intelligence</p>
            <h1 id="home-title">Know before<br />you buy.</h1>
            <p className="aa-hero-lead">See what the MOT record says. Understand what it doesn’t. Arrive with better questions.</p>
            <RegLookupCta compact position="hero" />
            <div className="aa-hero-links">
              <Link href="/sample-report" onClick={() => trackSampleReportClick("homepage_hero")}>See a sample report</Link>
              <Link href="/manual-check" onClick={() => trackManualCheckClick("homepage_hero")}>Or check manually</Link>
            </div>
          </div>
          <aside className="aa-hero-example">
            <p className="aa-eyebrow">A useful distinction</p>
            <h2>A pass is a date.<br />Not a promise.</h2>
            <p>An MOT result describes the recorded test. It does not establish current mechanical condition or completed servicing.</p>
            <p>Start with the evidence. Check the actual car and ask for supporting documents.</p>
            <p className="mt-4 text-sm">Free snapshot. No card required.</p>
          </aside>
        </section>

        {userEmail ? (
          <section className="mx-auto mt-4 max-w-7xl px-3 sm:px-4">
            <div className="rounded-[1.4rem] border border-black bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-3xl">
                  <div className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-700">
                    Welcome back
                  </div>

                  <h2 className="mt-3 text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl">
                    Continue where you left off
                  </h2>

                  <p className="mt-1.5 text-sm leading-5 text-slate-700">
                    You’re signed in as{" "}
                    <span className="font-semibold text-slate-950">
                      {userEmail}
                    </span>
                    . View your saved reports or start a fresh check on another
                    vehicle.
                  </p>
                </div>

                <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap">
                  <Link
                    href="/reports"
                    className="btn-primary w-full text-center sm:w-auto"
                  >
                    View saved reports
                  </Link>

                  <Link
                    href="/check-car-by-registration"
                    className="btn-outline w-full text-center sm:w-auto"
                  >
                    Start a new check
                  </Link>
                </div>
              </div>
            </div>
          </section>
        ) : null}

        <section className="mx-auto mt-4 max-w-7xl px-3 sm:px-4">
          <div className="grid gap-3 md:grid-cols-3">
            <FeatureCard
              title="Fast snapshot"
              subtitle="Review available MOT history"
            />
            <FeatureCard
              title="MoT insight"
              subtitle="Spot repeat advisories and history patterns"
            />
            <FeatureCard
              title="No card required"
              subtitle="Explore your free results before deciding"
            />
          </div>
        </section>

        <section className="mx-auto mt-4 max-w-7xl px-3 sm:px-4">
          <div className="grid gap-3 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-[1.35rem] border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="inline-flex items-center rounded-full border border-slate-300 bg-slate-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-700">
                What you get
              </div>

              <h2 className="mt-3 text-xl font-extrabold tracking-tight text-slate-950">
                A clearer buying decision, faster
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-700">
                Buying a used car can be risky, especially when hidden faults,
                repeat MoT advisories or poor value are easy to miss. AutoAudit
                helps you know the risks before you buy a used car by turning a
                registration into a fast, structured view of recorded MOT evidence,
                available MOT warnings.
              </p>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <ChecklistItem text="Dated MOT findings and limitations" />
                <ChecklistItem text="Available MOT summary" />
                <ChecklistItem text="Recorded evidence, not a condition score" />
                <ChecklistItem text="MoT advisory and failure patterns" />
                <ChecklistItem text="No payment details required" />
                <ChecklistItem text="Optional analysis after your snapshot" />
              </div>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                <Link
                  href="/check-car-by-registration"
                  className="btn-primary text-center"
                >
                  Check a used car by registration
                </Link>

                <Link
                  href="/sample-report"
                  onClick={() => trackSampleReportClick("homepage_what_you_get")}
                  className="btn-outline text-center"
                >
                  See a sample report
                </Link>
              </div>
            </div>

            <section className="rounded-[1.35rem] border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <h2 className="text-xl font-bold">Start with your FREE snapshot</h2>
              <p className="mt-3 text-sm leading-6 text-slate-700">See available dated MOT evidence and its limitations before deciding what to investigate next.</p>
              <p className="mt-3 text-sm leading-6 text-slate-700">No card required. No obligation. New paid reports and history upgrades are temporarily unavailable.</p>
              <Link href="/pricing" className="mt-4 inline-block text-sm underline">View pricing and product details</Link>
            </section>
          </div>
        </section>

        <section className="mx-auto mt-4 max-w-7xl px-3 sm:px-4">
          <div className="rounded-[1.35rem] border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="inline-flex items-center rounded-full border border-slate-300 bg-slate-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-700">
              How AutoAudit works
            </div>

            <h2 className="mt-3 text-xl font-extrabold tracking-tight text-slate-950">
              Check first, then decide whether to proceed, negotiate or walk away
            </h2>

            <div className="mt-3 grid gap-4 lg:grid-cols-3">
              <InfoBlock
                title="Enter a registration"
                text="Start with the number plate and we use it to build a fast used car risk check. This gives buyers an immediate starting point before spending more time, money or effort."
              />
              <InfoBlock
                title="Review the snapshot"
                text="See early warning signs such as recorded MOT findings and MoT-based concerns. This is designed to help you quickly spot cars that deserve closer inspection."
              />
              <InfoBlock
                title="Investigate the evidence"
                text="Use dated MOT findings to ask the seller for repair invoices and arrange an independent inspection. Free snapshots remain available while we improve our detailed reports."
              />
            </div>

            <p className="mt-4 text-sm leading-6 text-slate-700">
              A clean-looking car can still hide recurring faults, neglected
              maintenance and future repair bills. That is why AutoAudit focuses
              on practical buying signals rather than glossy listings. The goal
              is simple: help you avoid overpaying for a used car and spot the
              risks before you commit.
            </p>
          </div>
        </section>

        <section className="mx-auto mt-4 max-w-7xl px-3 sm:px-4">
          <div className="grid gap-3 lg:grid-cols-[1fr_1fr]">
            <div className="rounded-[1.35rem] border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="inline-flex items-center rounded-full border border-slate-300 bg-slate-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-700">
                What we check before you buy
              </div>

              <h2 className="mt-3 text-xl font-extrabold tracking-tight text-slate-950">
                Better context for a used car buying decision
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-700">
                AutoAudit is built to give buyers a clearer view of what sits
                behind a registration. Instead of relying only on photos, seller
                wording or surface condition, you can review signals that point
                to questions worth checking with the seller.
              </p>

              <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-700">
                <li>
                  Dated MOT results and findings to help you decide what to verify.
                </li>
                <li>
                  MoT advisory history to help identify recurring patterns,
                  repeated wording, without assuming faults remain unresolved.
                </li>
                <li>
                  Previously entitled reports retain their supported provider valuation, where available.
                </li>
                <li>
                  Existing history entitlements remain accessible. New paid reports and upgrades are temporarily unavailable.
                </li>
              </ul>

              <p className="mt-4 text-sm leading-6 text-slate-700">
                For buyers comparing several cars, this can save time by helping
                you filter out poor options earlier and focus on vehicles worth
                inspecting properly.
              </p>
            </div>

            <div className="rounded-[1.35rem] border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="inline-flex items-center rounded-full border border-slate-300 bg-slate-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-700">
                Browse buyer guides and advisory help
              </div>

              <h2 className="mt-3 text-xl font-extrabold tracking-tight text-slate-950">
                Explore model problems and MoT advisory meanings
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-700">
                If you are still researching, you can use AutoAudit’s content
                pages to understand common faults before choosing a vehicle. Our
                make and model pages help buyers explore recurring weak points,
                while our advisory pages explain what common MoT advisories may
                actually mean in real buying terms.
              </p>

              <div className="mt-4 grid gap-2">
                <Link
                  href="/cars"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800 transition hover:border-slate-300 hover:bg-white hover:text-slate-950"
                >
                  Browse common problems by make and model
                </Link>

                <Link
                  href="/mot-advisories"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800 transition hover:border-slate-300 hover:bg-white hover:text-slate-950"
                >
                  Learn what MoT advisories can mean
                </Link>

                <Link
                  href="/sample-report"
                  onClick={() =>
                    trackSampleReportClick("homepage_buyer_guides")
                  }
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800 transition hover:border-slate-300 hover:bg-white hover:text-slate-950"
                >
                  See a sample AutoAudit report
                </Link>

                <Link
                  href="/check-car-by-registration"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800 transition hover:border-slate-300 hover:bg-white hover:text-slate-950"
                >
                  Start a registration check
                </Link>
              </div>

              <p className="mt-4 text-sm leading-6 text-slate-700">
                Whether you already have a number plate or are still narrowing
                down your shortlist, these pages help you research risk before
                buying a used car.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto mt-4 max-w-7xl px-3 pb-6 sm:px-4 sm:pb-8">
          <div className="rounded-[1.35rem] border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="text-sm font-semibold text-slate-950">
              Before you buy any used car
            </div>
            <p className="mt-1.5 text-sm leading-6 text-slate-700">
              Start with the registration. Get a fast snapshot. Then decide
              whether the vehicle looks clean enough to move forward, whether
              the price needs stronger negotiation, or whether the car shows too
              many warning signs to be worth the risk.
            </p>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <Link
                href="/check-car-by-registration"
                className="btn-primary w-full text-center sm:w-auto"
              >
                Check a registration
              </Link>
              <Link
                href="/sample-report"
                onClick={() => trackSampleReportClick("homepage_final_cta")}
                className="btn-outline w-full text-center sm:w-auto"
              >
                See sample report
              </Link>
              <Link
                href="/manual-check"
                onClick={() => trackManualCheckClick("homepage_final_cta")}
                className="btn-outline w-full text-center sm:w-auto"
              >
                Check manually
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function FeatureCard({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="rounded-[1.2rem] border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <ShieldIcon className="mt-0.5 h-9 w-9 shrink-0" />
        <div>
          <div className="text-base font-extrabold tracking-tight text-[var(--aa-black)]">
            {title}
          </div>
          <div className="mt-0.5 text-sm leading-5 text-slate-700">
            {subtitle}
          </div>
        </div>
      </div>
    </div>
  );
}

function ChecklistItem({ text }: { text: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800">
      {text}
    </div>
  );
}

function InfoBlock({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="text-sm font-bold text-slate-950">{title}</div>
      <p className="mt-1.5 text-sm leading-6 text-slate-700">{text}</p>
    </div>
  );
}