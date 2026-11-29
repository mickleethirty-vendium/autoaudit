# TEMPTATION II — The Reveal

Baseline: 0447803f10e4a9b304c9a58b917c0c12e3d4f1e1, production deployment dpl_BrRZnoBJyq1ENx5VGtQsAHS2ZY4n (retained rollback).

## Population and delivery

The 12 exact paths in lib/revealExperiment.ts assign `reveal` at the shared registration CTA. All others assign `existing`. No SEO article/title/canonical or publication status changes. Mazda uses /cars/mazda/2/common-problems; insurance uses /cheapest-cars-to-insure-uk. Lexus RX/LBX are existing supported dynamic routes, outside the curated model sitemap list; that distinction is unchanged.

Assignment uses bounded `f_experiment` URL context, retained through lookup, manual fallback, details retries, preview, checkout and cancellation/return. It is per check, not a cross-visit identity. A copied link without context returns to existing. The value is browser-controlled experiment attribution, not authentication. There is no database migration or customer replay capture. No randomisation: entry populations differ, so cohort conversion differences are not causal evidence of presentation effects.

The Reveal uses stored risk without recalculation; absent MOT evidence shows a limited-assessment warning instead of reassuring low risk. Latest recorded major/dangerous/fail descriptions remain visible, with repair-status uncertainty. Counts come from existing full-report entries on the server. Counts are not unique confirmed defects. Non-MOT assessment entries are potential wear/maintenance allowances. Model considerations may overlap. Raw paid entries, cost amounts and negotiation text are never passed to client components or rendered in hidden markup. The existing snapshot remains accessible as the control presentation; this experiment is not a new payment access-control mechanism.

## Measurement

Existing event names/deduplication stay intact. `experiment_variant` is allowlisted to existing/reveal on entry CTA, registration, details, snapshot, upgrade and checkout browser events. Server snapshot_created_server adds the same bounded value only after successful insertion. It counts rows, not visitors; genuine repeated creations remain separate. No registrations, report IDs or customer data are added to telemetry.

Checkout stores bounded experiment_variant in Stripe session metadata and returns the context on success/cancel URLs. Verified paid-return purchase analytics uses Stripe session metadata, not an unverified success-page visit. This enables later read-only Stripe revenue reconciliation by session variant, including customers who do not return. No live revenue or purchase claim is made at release. Attribution can be absent/manipulated, copied links may lose it, browser analytics may be blocked, and checkout creation is not payment. Legacy sessions without variant are not evidence of exposure to the new control: exclude pre-release sessions from experiment cohorts. No provider/payment configuration changes.

GSC baseline: docs/reveal-gsc-baseline.json, latest supplied export 15–21 November PT. No fresh authenticated GSC API available. GSC clicks and browser events are not a customer-linked funnel.

## Rollback

Fast rollback: restore retained production deployment dpl_BrRZnoBJyq1ENx5VGtQsAHS2ZY4n using the established Vercel rollback workflow. Verify autoaudit.uk alias, homepage/check and SEO health. Vercel rollback can suspend automatic production alias assignment; review promotion behaviour before a subsequent release.

Presentation-only rollback: change REVEAL_ENABLED to false in lib/revealExperiment.ts, run tests/build and deploy through Git. Assignment and render selection then use existing even for existing f_experiment=reveal links; no database or environment change. Tests explicitly cover disabled assignment/render selection. Historical Stripe metadata remains accurate to the original checkout. Preserve the separate gauge correction as appropriate.

## Local evidence limits

All 14 eligible imported records are rendered in both variants at phone/desktop sizes, without provider access. Their minimised import intentionally excludes full paid payloads, so genuine replay cannot validate per-record paid-content counts. Synthetic full payloads test counts, paid-data leakage, safety warnings and manual eligibility. Genuine records and Replay Centre tooling/data/screenshots/notes are not staged or deployed. Current presentation is not a historical recording. No real report, provider request, checkout or payment is used for smoke testing.

## Review

Record READY/alias completion timestamp in the release handover. Review after seven full UTC days and 28 full UTC days after release; exclude the partial release day. Report exposures, snapshot samples, Core/Bundle choices, checkouts and verified payments by variant, with source/category mix and errors. Extend if qualified snapshot volumes remain small; never infer success from one purchase. Monitor missing-evidence frequency, lookup failures, checkout errors and safety-warning visibility as guardrails.
