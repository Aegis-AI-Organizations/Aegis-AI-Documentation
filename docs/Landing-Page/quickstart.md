# Landing Page Quickstart

## Local Development

```bash
npm ci
npm run cms:setup
npm run dev
```

Run these commands from `Aegis-AI-Landing`. Open `/fr` or `/en` for the public site,
and `/admin` to initialize the local CMS account. The setup command creates missing
local configuration, including a Payload secret and SQLite database URI; never
commit `.env.local`, the database or uploads. Its default email transport expects
a local SMTP service on port 1025.

## Build

```bash
npm run build
```

## Documentation Links

Public documentation links should point to the Docusaurus site:

```text
https://docs.aegis-ai.fr/
https://docs.aegis-ai.fr/fr/
```

Do not duplicate technical setup steps in the landing page; link to the maintained docs instead.

The shared `docsUrl(locale)` helper chooses the homepage language. Only the
explicitly labelled API link uses `apiDocsUrl(locale)` and a deep reference path.
