# 📚 Aegis AI - Documentation Portal

## Custom domain

The site targets `https://docs.aegis-ai.fr/` (English) and
`https://docs.aegis-ai.fr/fr/` (French). Docusaurus uses `baseUrl: "/"`.

Cloudflare DNS: `CNAME docs → aegis-ai-organizations.github.io`, **DNS only**.
GitHub repository → Settings → Pages must declare `docs.aegis-ai.fr`.
This repository deploys through GitHub Actions; a CNAME file alone does not
configure that deployment.

Before publishing the new landing links, validate the DNS check in Pages, wait
for a certificate covering the hostname, then enable **Enforce HTTPS**.
Do not bypass TLS verification or change other domain records.

## Reviewing service documentation before publication

`npm run build` fetches service docs from each owner's `main`. For a cross-repo
change, first edit the owner source and mirror its reviewed FR/EN files into the
existing portal snapshots, then run `npm run build:local`. This uses the snapshots
without downloading or deleting them; it does not change the production pipeline.
Stop any running Docusaurus development server before mirroring files.

Merge the owner documentation changes before publishing the portal with a normal
build, otherwise remote `main` will replace the snapshots with older content.

## API reference in both languages

`openapi.yaml` is the canonical contract. `openapi.fr.json` translates prose only:
operation IDs, paths, request/response field names, enum values and example
payloads keep the same meaning and spelling.

Run `DOCS_USE_COMMITTED_CONTENT=true npm run gen-api-docs` to regenerate the
English and French reference while preserving reviewed service snapshots.
Missing French prose fails generation. Generated MDX is never edited manually.

Generated JSON must pass the repository lint: after regeneration run
`pre-commit run --all-files` until it passes (the first run reformats files).

**Project ID:** AEGIS-CORE-2026

## 🏗️ System Architecture & Role

The **Aegis AI Documentation Portal** acts as the centralized knowledge base and architectural source of truth for the entire platform. It dynamically aggregates distributed documentation across all microservices into a single, unified interface.

- **Tech Stack:** Docusaurus (React, TypeScript), Node.js, `docusaurus-plugin-remote-content`.
- **Role:**
  - Consolidates external Markdown/MDX files directly from the `docs/` directories of satellite repositories (e.g., `aegis-agent`, `aegis-brain`, `aegis-api`) at build time.
  - Provides a unified, structured, and searchable index for API contracts, architectural decisions (ADRs), and operational runbooks.
- **Architecture Justification:** Implements a strict "Docs-as-Code" topology. By decoupling the presentation layer (this repository) from the content layer (the microservice repositories), engineering teams maintain documentation alongside their code. This prevents doc-drift without introducing heavy frontend dependencies (like `npm` or Webpack) into backend backend or system-level repositories.

## 🔐 Security & DevSecOps Mandates

- **Immutability & Auditability:** All documentation changes are subject to the same strict Pull Request reviews, CI/CD linting, and Git history tracking as the core application code.
- **Pipeline isolation:** GitHub Actions uses ephemeral runners and scoped permissions.
  Review workflow permissions, third-party actions and fetched content; these
  measures reduce exposure but do not rule out supply-chain attacks.

## 🚀 Local Execution & Build Matrix

The portal is designed to be built and previewed locally before the CI/CD pipeline deploys the static assets to GitHub Pages.

```bash
# 1. Install core dependencies
npm ci

# 2. Start the local server; remote documentation is fetched automatically
npm run start
```
