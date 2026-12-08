import "./globals.css";
import "./brand.css";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import AnalyticsProvider from "@/app/components/AnalyticsProvider";
import { createServerClient } from "@supabase/ssr";
import { mustGetEnv } from "@/lib/env";
import LogoutButton from "@/app/components/LogoutButton";
import MobileMenu from "@/app/components/MobileMenu";
import FloatingContactButton from "@/app/components/FloatingContactButton";

export const metadata: Metadata = {
  referrer: "strict-origin",
  metadataBase: new URL("https://autoaudit.uk"),
  title: {
    default: "Used Car Check UK | Avoid Hidden Costs | AutoAudit",
    template: "%s | AutoAudit",
  },
  description: "Don’t overpay for your next used car",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Used Car Check UK | Avoid Hidden Costs | AutoAudit",
    description: "Don’t overpay for your next used car",
    url: "https://autoaudit.uk",
    siteName: "AutoAudit",
    locale: "en_GB",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "AutoAudit used car checks UK",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Used Car Check UK | Avoid Hidden Costs | AutoAudit",
    description: "Don’t overpay for your next used car",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();

  const supabase = createServerClient(
    mustGetEnv("NEXT_PUBLIC_SUPABASE_URL"),
    mustGetEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set() {},
        remove() {},
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <html lang="en-GB">
      <body className="min-h-screen bg-[var(--aa-cloud)] text-slate-900">
        <div className="flex min-h-screen flex-col">
          <a href="#main-content" className="aa-skip">Skip to content</a>
          <header className="site-header relative z-50 border-b border-slate-200 bg-white">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
              <div className="flex min-w-0 items-center gap-3">
                <Link href="/" className="flex shrink-0 items-center">
                  <Image
                    src="/brand/logo.svg"
                    alt="AutoAudit"
                    width={240}
                    height={54}
                    priority
                    className="h-auto w-[175px] sm:w-[225px]"
                  />
                </Link>


              </div>

              <nav className="hidden items-center gap-4 sm:flex">
                <Link
                  href="/cars"
                  className="text-sm text-slate-600 hover:text-slate-900"
                >
                  Cars
                </Link>

                <Link
                  href="/mot-advisories"
                  className="text-sm text-slate-600 hover:text-slate-900"
                >
                  MOT Advisories
                </Link>

                <Link
                  href="/terms"
                  className="text-sm text-slate-600 hover:text-slate-900"
                >
                  Terms
                </Link>

                <Link
                  href="/privacy"
                  className="text-sm text-slate-600 hover:text-slate-900"
                >
                  Privacy
                </Link>

                <a
                  href="mailto:support@autoaudit.uk"
                  className="inline-flex items-center rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900"
                >
                  Contact us
                </a>

                {user ? (
                  <>
                    <Link
                      href="/reports"
                      className="text-sm text-slate-600 hover:text-slate-900"
                    >
                      Dashboard
                    </Link>
                    <LogoutButton />
                  </>
                ) : (
                  <Link
                    href="/auth"
                    className="text-sm text-slate-600 hover:text-slate-900"
                  >
                    Sign in
                  </Link>
                )}
              </nav>

              <MobileMenu isSignedIn={!!user} />
            </div>
          </header>

          <main id="main-content" tabIndex={-1} className="flex-1">{children}</main>

          <footer className="site-footer border-t border-slate-200 bg-white">
            <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
              <div><Image src="/brand/logo.svg" alt="autoaudit" width={180} height={41} /><p className="mt-3 font-semibold">Know before you buy.</p><p className="mt-2">© {new Date().getFullYear()} AutoAudit. All rights reserved.</p></div>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/check-car-by-registration"
                  className="hover:text-slate-900"
                >
                  FREE vehicle snapshot
                </Link>
                <Link href="/cars" className="hover:text-slate-900">
                  Cars
                </Link>
                <Link href="/mot-advisories" className="hover:text-slate-900">
                  MOT Advisories
                </Link>
                <Link href="/sample-report" className="hover:text-slate-900">
                  Sample report
                </Link>
                <Link href="/pricing" className="hover:text-slate-900">
                  Pricing
                </Link>
                <Link href="/how-it-works" className="hover:text-slate-900">
                  How it works
                </Link>
                <Link href="/terms" className="hover:text-slate-900">
                  Terms
                </Link>
                <Link href="/privacy" className="hover:text-slate-900">
                  Privacy
                </Link>
                <a
                  href="mailto:support@autoaudit.uk"
                  className="hover:text-slate-900"
                >
                  Contact us
                </a>
              </div>
            </div>
          </footer>

          <FloatingContactButton />
        </div>

        <AnalyticsProvider />
      </body>
    </html>
  );
}
