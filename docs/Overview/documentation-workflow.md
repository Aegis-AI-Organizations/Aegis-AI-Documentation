# Documentation Workflow

This portal (`Aegis-AI-Documentation`) is built with **Docusaurus 3** and follows a
**Docs-as-Code** model: most content is authored next to the code it describes, in
each service repository, and aggregated here at build time.

## Content sources

| Source                             | What it produces                                   | Where it lives                                                  |
| ---------------------------------- | -------------------------------------------------- | --------------------------------------------------------------- |
| `docusaurus-plugin-openapi-docs`   | REST/SSE reference pages in English and French     | English contract `openapi.yaml`, French prose `openapi.fr.json` |
| `docusaurus-plugin-remote-content` | Selected files fetched from each owner's `main`    | `docs/<Service>/…` (en) and `i18n/fr/…/<Service>/…` (fr)        |
| Hand-written pages                 | Everything else (Overview, quickstarts, guides, …) | Committed directly in `docs/` and `i18n/fr/…`                   |

### Remote-synced files

`docusaurus.config.ts` lists, per service, exactly which files are pulled from
`https://raw.githubusercontent.com/Aegis-AI-Organizations/<repo>/main/docs/{en,fr}/…`.
Today that is mostly each service's `architecture.md` (plus `endpoints.md` for the
Gateway, `workflows.md` for Brain, `security-mtls.md` / `infrastructure-keda.md`
for Infra).

:::warning
The remote plugin **overwrites local copies on normal builds**. Editing a
remote-synced file inside this repository has no lasting effect — change it in the
owning service repo's `docs/{en,fr}/` folder instead. The committed copies here
are effectively a cache.
:::

`Aegis-AI-Agent-Crew` is currently **not** remote-synced: its two plugin blocks
are commented out in `docusaurus.config.ts`. Its portal pages are hand-maintained;
re-enabling imports requires checking the source files and publication workflow.

## Repository layout

```text
Aegis-AI-Documentation/
  docs/
    Overview/                 # hand-written, project-wide
    <Service>/                # mix of remote-synced + hand-written
    Swagger-API/              # generated (do not edit by hand)
  i18n/fr/
    code.json                        # React/UI strings (homepage, <Translate>)
    docusaurus-theme-classic/        # navbar.json, footer.json
    docusaurus-plugin-content-docs/
      current.json                   # sidebar category labels, generated-index
      current/<Service>/…            # French doc pages (same tree as docs/)
  sidebars.ts                # explicit sidebar; every page is listed here
  docusaurus.config.ts       # remote-content mapping, i18n, navbar/footer
  openapi.yaml               # source of the Swagger-API pages
```

## Adding or editing a page

1. **Hand-written page** — create `docs/<Section>/<page>.md`, add a French
   sibling under `i18n/fr/docusaurus-plugin-content-docs/current/<Section>/`, and
   register the doc id in `sidebars.ts`. No frontmatter is needed; the first `#`
   heading is the title and the sidebar defines order.
2. **Service-owned page** — edit `docs/{en,fr}/<file>.md` in the service repo. On
   merge to `main`, `docs-sync.yml` triggers a portal rebuild (see
   [CI/CD Pipeline](./ci-cd.md)). Add the file to that service's block in
   `docusaurus.config.ts` if it is new.
3. **API reference** — edit `openapi.yaml` and the French prose dictionary
   `openapi.fr.json`, then regenerate both languages:
   ```bash
    DOCS_USE_COMMITTED_CONTENT=true npm run gen-api-docs
   ```

## Internationalization

The default locale is `en`; `fr` is a full translation.

- Doc pages: mirror the file under `i18n/fr/docusaurus-plugin-content-docs/current/`.
  A missing French file falls back to the English page.
- UI strings: `npm run write-translations -- --locale fr` scaffolds
  `code.json`, `navbar.json`, `footer.json`, and `current.json`; fill in the
  `message` values. Existing translations are preserved on re-run.
- The API reference is generated in both languages. `operationId`, routes, JSON
  field names, enum values and example payloads remain unchanged. The generator
  rejects untranslated prose rather than silently publishing English fallback.

## Local development

```bash
npm ci
npm run start                 # English, hot-reload
npm run start -- --locale fr  # French
npm run build                 # production build of both locales
npm run serve                 # serve the built site
```

`npm run build` performs live network fetches for every remote-content entry; a
404 on any of them fails the build. Imported files are retained for post-build
checks; the next normal build can still overwrite them from remote `main`.

To preview owner changes before they reach `main`, stop the development server,
mirror the reviewed owner FR/EN files into their existing portal snapshots, then
run `npm run build:local` and `npm run serve`. This opt-in build keeps snapshots:
no remote downloads or post-build deletion. It is not the publication command.

Merge the owner source changes first, then use a normal portal build to verify
the actual remote integration. Editing only a snapshot still is not a lasting fix.
