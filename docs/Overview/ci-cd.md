# CI/CD Pipeline

Aegis repositories use reusable GitHub Actions workflows, with triggers and jobs
specific to each repository. Kubernetes delivery follows the GitOps model: CI
publishes artifacts and Argo CD reconciles configured applications from Git
(see [GitOps & Argo CD](../Infra/gitops-argocd.md)).

## Per-repository pipeline

A typical service `ci-orchestrator.yml` chains lint, tests and release. The portal
uses documentation deployment instead of a container release:

```mermaid
flowchart LR
    Push[Push / PR] --> Lint[linting.yml]
    Lint --> Test[build-and-test.yml]
    Test -->|push to main| Release[release.yml]
```

| Stage        | Workflow             | Runs on             | Purpose                                          |
| ------------ | -------------------- | ------------------- | ------------------------------------------------ |
| Lint         | `linting.yml`        | every push / PR     | Language linters, formatting, `pre-commit` hooks |
| Build & Test | `build-and-test.yml` | after lint          | Compile, unit/integration tests, coverage        |
| Release      | `release.yml`        | push to `main` only | Build and publish the container image / artifact |

Check the permissions in each workflow. The portal orchestrator currently requests
write permissions for `contents`, `packages`, `pages` and `id-token`; its Pages
deployment job declares `contents: read`, `pages: write`, `id-token: write`.
Ephemeral runners and permission declarations alone are not supply-chain guarantees.

## Contract sync — `proto-sync.yml`

`Aegis-AI-Proto` owns every gRPC contract. On push to `main` (or `dev`):

```mermaid
flowchart LR
    Proto[Aegis-AI-Proto main] --> Buf[buf generate]
    Buf --> Go[gen/go → Aegis-AI-Api-Gateway/internal/grpc]
    Buf --> Py[gen/python → Aegis-AI-Brain/src]
    Go --> PRg[commit + push]
    Py --> PRp[commit + push]
```

- `buf generate` produces Go and Python stubs.
- The workflow clones `Aegis-AI-Api-Gateway` and `Aegis-AI-Brain`, copies the
  generated code in, runs each repo's `pre-commit` hooks on the changed files
  (skipping `golangci-lint` on generated Go), and commits
  `[UPDATE] gRPC code sync from Aegis-AI-Proto` if anything changed.
- The Python `_pb2.py` files have their `ValidateProtobufRuntimeVersion` block
  stripped for cross-runtime compatibility.

## Documentation sync — `docs-sync.yml`

Service repositories with `docs-sync.yml` watch `docs/**` and `README.md` on `main`:

```mermaid
flowchart LR
    Svc[Service repo: docs/** changed on main] -->|repository_dispatch: docs_updated| DocsRepo[Aegis-AI-Documentation]
    DocsRepo --> Orch[ci-orchestrator.yml]
    Orch --> Lint2[lint] --> Test2[build & test] --> Deploy[documentation.yml]
    Deploy --> Pages[(GitHub Pages)]
```

- A `peter-evans/repository-dispatch` step fires the `docs_updated` event at
  `Aegis-AI-Documentation` using an org PAT.
- The Documentation `ci-orchestrator.yml` also runs on its own pushes to `main`.
- `documentation.yml` runs `npm ci`, `npm run gen-api-docs`, `npm run build`
  (which performs the remote-content fetches), then deploys `./build` to
  **GitHub Pages** with `contents: read`, `pages: write`, `id-token: write`.

## Handoff to deployment

Release images land in the container registry. `Aegis-AI-Infra` references image
tags in per-service `values.yaml`; **Argo CD** (App-of-Apps) syncs the cluster to
that Git state. Infrastructure bootstrap scripts are a separate administrative
operation; this diagram does not certify the state of a running cluster.

## Shared automation — `aegis-automation.yml`

Where present, this workflow handles organization maintenance tasks (branch
alignment, metadata, housekeeping), separately from build/test/release.
