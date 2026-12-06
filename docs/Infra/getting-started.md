# Infrastructure Getting Started

Aegis infrastructure is declared around Kubernetes, Argo CD application manifests, shared platform services and per-service Helm values. The repository offers several environments: Docker Compose, kind (`dev-core`, `dev-full`), the MVP and a production overlay.

## Local Development with Docker Compose

Prepare the stack before starting it:

1. Copy `local-dev/.env.example` to `local-dev/.env` and fill it.
2. Run `local-dev/generate-mtls-certs.sh`.
3. Have the sibling application repositories available: the Compose file builds and bind-mounts them, and local overrides can change the source locations.

```bash
cd Aegis-AI-Infra/local-dev
docker compose up
```

The Compose stack includes a Cloudflare Tunnel by default. Make sure local and Kubernetes environments do not compete for the same public routes.

Declared entry points: Dashboard `3000`, Gateway `8080`, Mailpit `8025`, Temporal UI `8233`, MinIO console `9001`, Neo4j `7474`.

## Local Kubernetes with kind

```bash
make dev-create
make dev-build
make dev-deploy

# Expanded profile
make dev-build PROFILE=dev-full
make dev-deploy PROFILE=dev-full
```

`dev-full` deliberately excludes Cloudflare, the gVisor RuntimeClass, cert-manager and mTLS, and production domains. These targets were reviewed, not executed.

## Kubernetes MVP Layout

```text
kubernetes/envs/mvp/
```

Main groups: `api-gateway`, `brain`, `dashboard`, `landing`, `pentest-worker`, `ingest-worker`, `deployer-worker`, `crewai-worker`, PostgreSQL, MinIO, and shared services such as Redis, Neo4j, ClickHouse, Temporal, cert-manager and cloudflared.

## Deployment Checklist

1. Configure secrets and environment values.
2. Install infrastructure controllers.
3. Apply the root Argo CD application.
4. Verify service health.
5. Connect the first Aegis Agent from the Dashboard guide.

The existence of resources does not establish successful authorization, TLS, image import, workflow execution or external routing: verify each of them.
