# GitOps & Argo CD

The Aegis cluster is deployed with **GitOps**: Argo CD continuously reconciles the
cluster to the state declared in `Aegis-AI-Infra`. Any change merged to the
tracked ref is synchronized automatically.

## App-of-Apps

A single **root application** owns the environment and creates one child
application per service and per shared infrastructure component.

```mermaid
flowchart TD
    Root["Root App (root-app-mvp.yaml)"] --> GW[api-gateway]
    Root --> Brain[brain]
    Root --> Dash[dashboard]
    Root --> Pen[pentest-worker]
    Root --> Ing[ingest-worker]
    Root --> Crew[crewai-worker]
    Root --> Infra["infrastructure: cert-manager, keda, redis, neo4j, temporal, cloudflared, ..."]
```

## Repository layout

```text
kubernetes/
  bootstrap/
    root-app-mvp.yaml        # Argo CD root application for the MVP environment
  charts/
    aegis-service/           # Universal Helm chart used by every service
  envs/
    mvp/
      api-gateway/           # application.yaml + values.yaml
      brain/
      dashboard/
      pentest-worker/
      ingest-worker/
      crewai-worker/          # Pinned Agent Crew release image
      infrastructure/
        cert-manager/        # Automated TLS / mTLS
        keda/                # Event-driven autoscaling
        ...
scripts/
  setup-env.sh               # Bootstraps a full environment
  generate-brain-certs.sh    # mTLS certificate generation
  teardown-env.sh            # Cluster cleanup
```

Each first-party service folder holds an Argo CD `application.yaml` and a `values.yaml`; shared infrastructure also uses upstream charts and manifests. Non-secret configuration is versioned in `values.yaml`; secret values must not be committed. A Deployer worker Application and kind development roots (`dev`) and production roots also exist.

## Tech stack

| Component       | Technology                    | Version                                                 |
| --------------- | ----------------------------- | ------------------------------------------------------- |
| Orchestration   | Kubernetes                    | kind node image `v1.30.4` in dev; verify other versions |
| GitOps          | Argo CD                       | stable                                                  |
| Autoscaling     | KEDA                          | chart `2.19.0`                                          |
| Certificates    | cert-manager                  | 1.x                                                     |
| Edge routing    | Cloudflare edge proxy (Nginx) | declared in `cloudflared` manifests                     |
| Workflow engine | Temporal                      | chart `0.74.0`                                          |
| Database        | PostgreSQL (Bitnami)          | 16                                                      |
| Sandbox runtime | gVisor (`runsc`), optional    | `aegis-war-room-*` namespaces                           |

## Bootstrap the MVP environment

```bash
# From the Aegis-AI-Infra repository root. This is a broad, mutating bootstrap
# (certificates, controllers, sync state, schema and seed steps), not a harmless refresh.
./scripts/setup-env.sh mvp

# Access the Argo CD UI
kubectl port-forward svc/argocd-server -n argocd 8080:443
# → https://localhost:8080  (user: admin)

# Retrieve the initial admin password
kubectl -n argocd get secret argocd-initial-admin-secret \
  -o jsonpath="{.data.password}" | base64 -d && echo
```

Public HTTPS access to the MVP is routed through a **Cloudflare Tunnel**
(`cloudflared`) into the in-cluster edge Nginx reverse proxy, which routes directly to the services; there is no separate ingress-controller hop in the declared configuration. The production bootstrap has an explicit context guard and confirmation. The MVP and production roots describe the same Argo Application: do not apply both as independent installations.

## Common operations

```bash
kubectl get applications -n argocd
kubectl get pods -n aegis-system
kubectl logs -n aegis-system deploy/api-gateway-mvp
```

## Operating rules

- Git is the source of truth; do not `kubectl apply` changes by hand in
  environments Argo CD manages.
- Keep secrets in Kubernetes secrets, populated by `scripts/setup-env.sh` from a
  local `.env`, not committed.
- Auto-sync describes configured reconciliation, not verified live behavior or immediate rollout. The CrewAI worker image declared in current main is `v2.0.86`; this is configuration, not proof of what is deployed.
- Prefer additive changes to `values.yaml`; review breaking changes across
  dependent services.
