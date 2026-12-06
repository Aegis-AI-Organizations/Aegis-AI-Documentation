# Kubernetes Deployment

The Kubernetes deployment uses environment-specific manifests and a reusable `aegis-service` chart.

## Repository Layout

```text
kubernetes/
  bootstrap/
  charts/aegis-service/
  envs/mvp/
```

## Common Operations

```bash
kubectl get applications -n argocd
kubectl get pods -n aegis-system
kubectl logs -n aegis-system deploy/api-gateway-mvp
```

For the kind development environment, use namespace `aegis-dev` and deployment `api-gateway-dev`.

## Service Configuration

The `application.yaml` plus `values.yaml` convention applies to first-party service folders; shared infrastructure components also use upstream charts and manifests. Keep non-secret configuration in values and never commit secret values.

The production overlay reuses the MVP resource identities. The MVP and production root manifests deliberately describe the **same Argo CD Application**: never apply competing roots as independent installations.

## Readiness Checks

This is an operator procedure, not implemented probe coverage (generic probes default to disabled and workers disable them):

- Gateway `/health` returns success.
- Dashboard serves static assets.
- Brain gRPC endpoint is reachable from the Gateway.
- Redis, Neo4j, Temporal and object storage are healthy.
- Workers can start and report status.
