# Public website attribution

The website implements acquisition attribution, separately from the authenticated
Dashboard. It is not a general record of every visitor action.

## Implemented events

- `attributed_page_view`: page view with UTM attribution.
- `pilot_cta_click`: click on a tracked pilot call to action, with attribution.

The five UTM keys are `utm_source`, `utm_medium`, `utm_campaign`, `utm_term` and
`utm_content`. Values are sanitized and limited to 160 characters. Attribution is
kept in sessionStorage; page views are deduplicated per path/attribution in the
session. Delivery uses `sendBeacon`, with fetch fallback.

## Payload and storage

Event data can include path **and query string**, locale, target, referring
hostname and UTM values. Therefore arbitrary query strings must not contain
credentials or secrets; UTM sanitization is not general query-string redaction.

The server validates events and stores them in Payload's `attribution-events`
collection, with administration-only collection access. Application submissions
can also store attribution alongside personal application fields.

The `/admin/analytics` view presents acquisition and click conversion. Its pilot
conversion measures CTA clicks, **not necessarily completed applications**.

## Boundaries

Generic documentation-click and build-version events are not established
implemented features. Do not describe them as collected.

Privacy disclosures, retention, consent requirements, backup handling and deletion
must match the actual deployment. Do not send Dashboard JWTs, refresh cookies,
agent credentials, private infrastructure metadata or vulnerability data through
these events.
