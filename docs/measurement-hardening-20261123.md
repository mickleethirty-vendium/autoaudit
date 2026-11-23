# Measurement hardening — pending approval

Baseline: 73c1b383395acfbc7265b677777a4e8d25a9eeb1; production READY deployment dpl_EwbR2KjafhRHy8wWogsAbCarXVXM. Branch fix/measurement-hardening-20261123. No production changes.

## Semantics

Browser lookup_failed remains a Vercel Web Analytics event: one per failed attempt, including local invalid input. Cancellation/navigation is not a failure. reason is a bounded enum; layer=browser; http_status_class describes the application's response (none without a received response); duration_band describes browser elapsed time. HTTP response codes are allowlisted before use. TypeError is classified as network_error only while awaiting transport; this does not distinguish connectivity, browser blocking or DNS causes.

Server lookup_failed_server is a structured runtime log, one per rejected lookup request. layer=server; the HTTP class is the application's response, not the upstream status. Duration is server elapsed time. Keep server and browser series separate: summing them double-counts requests observed by both. Missing configuration maps to upstream_unavailable. Provider authentication rejection maps to upstream_rejected. Raw upstream/error messages are replaced by safe customer messages; statuses, retry controls and successful results are unchanged.

snapshot_created_server is emitted only after a successful reports insert returns data. source is registration_backed or manual, derived from the creation path, not claimed marketing attribution. It is separate from snapshot_viewed. One emission is allowed per request callback. A retry creating a second database row correctly produces a second creation event. No cross-request idempotency or unique-customer counting is claimed.

These server counters use existing Vercel runtime logging, not Web Analytics custom events. Logging is best-effort and isolated: loss, platform retention or abrupt process termination can undercount. Supabase creation timestamps remain the authoritative durable totals. No identifiers are added to telemetry, and no new provider/table/credential is required. Platform request-log metadata remains governed by existing Vercel settings.

## Read-only abuse review

/api/create-report is anonymously callable. It checks year range, mileage range, allowed fuel/transmission and asking-price bounds, but is not protected by application-level rate limiting, CAPTCHA, quotas or cross-request idempotency. Browser pending guards do not prevent direct repeated POSTs. Registration is normalised here, not validated with the lookup route's format validator. Several numeric coercions accept empty/null input as zero. Make/model and request-supplied issue/identity payloads are not a strict public-input schema. No application body-size cap is set. Infrastructure limits/firewall behaviour were not independently verified.

MOT data can be reused for seven days, reducing repeat provider work, but each successful request inserts a new row. DVLA has a 15-second timeout; DVSA token and history fetches have 10-second timeouts. Browser timeouts do not guarantee server cancellation. There is no demonstrated active abuse or proven human/bot classification. Existing create-report/provider error exposure should receive a separate sanitisation review; this pass does not alter those paths. Recommended next scope: strict public input contract plus bounded anonymous rate/resource controls, with owner approval before implementation.

Related /api/mot-history is also public, normalises registration without a format check, has no explicit fetch timeout or application throttle, and forwards upstream error data. The daily-report-count endpoint performs an uncached aggregate query. These are existing observations, not changed or exercised in this pass. Platform firewall protection is not ruled out.

## Favicon

public/favicon.ico contains 16/32/48px PNG frames cropped from the existing left emblem of public/logo-shield-red.png (source rectangle 0,0,335,294), fitted proportionally and centred. No new design or metadata change. tests/seo.test.cjs checks ICO directory, frame dimensions and existing metadata reference.

## Release / rollback

No commit, push or deployment authorised in this pass. If approved later, release only the reviewed diff; independently check the icon and bounded logs. Revert that isolated commit or restore the retained production deployment above to roll back. No schema, credentials, canonical, provider behaviour or payment changes to undo. Do not interpret missing operational logs as zero creations; reconcile with database aggregates within log retention.
