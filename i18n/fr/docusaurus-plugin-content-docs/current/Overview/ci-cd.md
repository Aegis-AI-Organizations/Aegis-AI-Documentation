# Pipeline CI/CD

Les dépôts Aegis utilisent des workflows GitHub Actions réutilisables, avec des
déclencheurs et jobs propres à chaque dépôt. La livraison Kubernetes suit le
modèle GitOps : la CI publie des artefacts et **Argo CD** réconcilie les applications
configurées depuis Git (voir
[GitOps & Argo CD](../Infra/gitops-argocd.md)).

## Pipeline par dépôt

Un `ci-orchestrator.yml` de service enchaîne généralement lint, tests et release.
Le portail remplace la release de conteneur par le déploiement documentaire :

```mermaid
flowchart LR
    Push[Push / PR] --> Lint[linting.yml]
    Lint --> Test[build-and-test.yml]
    Test -->|push sur main| Release[release.yml]
```

| Étape        | Workflow             | S'exécute                 | Objectif                                             |
| ------------ | -------------------- | ------------------------- | ---------------------------------------------------- |
| Lint         | `linting.yml`        | chaque push / PR          | Linters de langage, formatage, hooks `pre-commit`    |
| Build & Test | `build-and-test.yml` | après le lint             | Compilation, tests unitaires/intégration, couverture |
| Release      | `release.yml`        | push sur `main` seulement | Build et publication de l'image / artefact           |

Vérifiez les permissions de chaque workflow. L'orchestrateur du portail demande
actuellement des droits d'écriture sur `contents`, `packages`, `pages` et `id-token` ;
son job Pages déclare `contents: read`, `pages: write`, `id-token: write`.
Des runners éphémères et des permissions déclarées ne garantissent pas la sécurité de la chaîne logicielle.

## Synchronisation des contrats — `proto-sync.yml`

`Aegis-AI-Proto` possède tous les contrats gRPC. À chaque push sur `main` (ou
`dev`) :

```mermaid
flowchart LR
    Proto[Aegis-AI-Proto main] --> Buf[buf generate]
    Buf --> Go[gen/go → Aegis-AI-Api-Gateway/internal/grpc]
    Buf --> Py[gen/python → Aegis-AI-Brain/src]
    Go --> PRg[commit + push]
    Py --> PRp[commit + push]
```

- `buf generate` produit les stubs Go et Python.
- Le workflow clone `Aegis-AI-Api-Gateway` et `Aegis-AI-Brain`, y copie le code
  généré, exécute les hooks `pre-commit` de chaque dépôt sur les fichiers modifiés
  (en sautant `golangci-lint` sur le Go généré), et commite
  `[UPDATE] gRPC code sync from Aegis-AI-Proto` si quelque chose a changé.
- Le bloc `ValidateProtobufRuntimeVersion` des fichiers Python `_pb2.py` est
  retiré pour la compatibilité inter-runtime.

## Synchronisation de la documentation — `docs-sync.yml`

Les dépôts munis de `docs-sync.yml` surveillent `docs/**` et `README.md` sur `main` :

```mermaid
flowchart LR
    Svc[Dépôt service : docs/** modifié sur main] -->|repository_dispatch: docs_updated| DocsRepo[Aegis-AI-Documentation]
    DocsRepo --> Orch[ci-orchestrator.yml]
    Orch --> Lint2[lint] --> Test2[build & test] --> Deploy[documentation.yml]
    Deploy --> Pages[(GitHub Pages)]
```

- Une étape `peter-evans/repository-dispatch` émet l'événement `docs_updated` vers
  `Aegis-AI-Documentation` avec un PAT d'organisation.
- Le `ci-orchestrator.yml` de la Documentation s'exécute aussi sur ses propres
  push vers `main`.
- `documentation.yml` exécute `npm ci`, `npm run gen-api-docs`, `npm run build`
  (qui effectue les fetches remote-content), puis déploie `./build` sur **GitHub
  Pages** avec `contents: read`, `pages: write`, `id-token: write`.

## Passage au déploiement

Les images de release arrivent dans le registre de conteneurs. `Aegis-AI-Infra`
référence les tags d'image dans les `values.yaml` par service ; **Argo CD**
(App-of-Apps) synchronise le cluster vers cet état Git. Les scripts de bootstrap
sont une opération d'administration distincte ; ce diagramme ne certifie pas l'état du cluster déployé.

## Automatisation partagée — `aegis-automation.yml`

Lorsqu'il est présent, ce workflow gère la maintenance de l'organisation
(alignement des branches, métadonnées, entretien), séparément du build/test/release.
