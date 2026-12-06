# Public website architecture

The public website presents Aegis AI, its technology, pricing, team and journal.
It also receives pilot, beta and UX-test applications. It is not the authenticated
Dashboard and does not run scans.

## Stack and rendering

- Next.js 16 App Router, React 19 and TypeScript.
- Shared CSS design tokens, Space Grotesk/Inter typography and Lucide icons.
- GSAP and Lenis for selected motion and scrolling interactions.
- Payload CMS 3 with SQLite and Lexical for journal content and administration.

This is **not a static-only site**: CMS, application processing and attribution
require server-side behavior. Rendering and cache behavior depend on the route.
Performance must be measured; the framework alone guarantees neither a specific
loading time nor search ranking.

## Public routes and integrations

Public content is available in French and English under `/fr` and `/en`.
The shared navigation links to:

- the Dashboard at `https://app.aegis-ai.fr`;
- the documentation homepage at `https://docs.aegis-ai.fr/` or `/fr/`;
- the separately labelled API reference within the documentation.

The documentation domain and root-path configuration are prepared for publication.
Validate GitHub Pages DNS and HTTPS before releasing these links. Docusaurus,
not the landing, imports the service repositories' documentation at build time.

## Data and trust boundaries

The landing has its own CMS data and uploads. Application forms validate input
and process personal data; attribution records visits/clicks and may link UTM
parameters to applications. Check the privacy page and deployed email/storage
configuration for actual recipients, retention and transfers.

Keep CMS credentials, email settings and the Payload secret outside Git. Protect
CMS administration, maintain backups and apply the actual host's access controls.
Domain separation is not physical isolation; a CDN or Cloudflare Tunnel does not
make the site immune to DDoS or application vulnerabilities.

No SOC 2 or ISO certification is claimed by this page. Legal and privacy content
requires verification against the real operating setup.
