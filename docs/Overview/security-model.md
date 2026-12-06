# Security Model

Security controls in Aegis AI are layered. No single control is trusted on its own;
each one assumes the others may fail.

This page describes controls and deployment requirements, not a security
certification. Internal mTLS is partial; sandbox isolation and data handling must
be validated in the deployed environment.

## Trust boundaries

```mermaid
flowchart LR
    subgraph Untrusted
        Internet([Internet])
    end
    subgraph Public["Public (TLS)"]
        Landing
        Dashboard
        Gateway[API Gateway]
    end
    subgraph Internal["Internal (service-specific authentication and policies)"]
        Brain
        Temporal
        Workers
        DBs[(Data stores)]
    end
    subgraph Sandbox["Ephemeral sandbox (runtime depends on deployment)"]
        Twin[(Digital Twin)]
    end
    Internet --> Landing & Dashboard
    Dashboard --> Gateway
    Gateway --> Brain
    Brain --> Temporal --> Workers
    Brain --> DBs
    Workers --> Twin
```

## Identity and authentication

| Actor            | Credential                         | Lifetime / handling                                                                                                                |
| ---------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Operator (user)  | JWT access token                   | Short-lived, kept in memory in the frontend.                                                                                       |
| Operator session | Refresh token                      | HTTP-only cookie, rotated on every refresh, revocable server-side.                                                                 |
| Agent (register) | Deployment token `ag_<43+ chars>`  | Per company, shown once, reusable for registration until rotation/revocation; SHA-256 hash stored.                                 |
| Agent (runtime)  | Agent secret                       | Per agent; bcrypt-hashed server-side; returned once at registration.                                                               |
| Gateway → Brain  | mTLS client certificate            | Required by the Gateway client. Brain verifies client certificates when TLS is enabled; validate mounts and runtime configuration. |
| Internal token   | `InternalAuthService` verification | gRPC interceptor whitelist for machine-to-machine checks.                                                                          |

Rotating or revoking a deployment token does **not** disconnect already-registered
agents — they keep using their own agent secret.

## Authorization (RBAC)

Roles are synchronized between Brain and the Gateway:

| Role             | Side     | Typical scope                   |
| ---------------- | -------- | ------------------------------- |
| `superadmin`     | Platform | Platform-wide administration    |
| `admin`          | Platform | Aegis-side administration       |
| `billing_aegis`  | Platform | Platform billing operations     |
| `technicien`     | Platform | Technical support operations    |
| `support`        | Platform | Support and customer assistance |
| `commercial`     | Platform | Commercial / account operations |
| `owner`          | Customer | Customer organization owner     |
| `billing_client` | Customer | Customer billing access         |
| `operateur`      | Customer | Customer technical operator     |
| `viewer`         | Customer | Read-only customer access       |

Customer roles are intended to access only their company's scans and agents;
elevated platform routes require explicit elevated scopes. These rules require
route-level and cross-tenant regression tests.

## Multi-tenancy

- Every tenant-owned resource carries a `company_id`: users, agents and tokens,
  scans, vulnerabilities, evidences, reports, billing entries, audit logs.
- Brain must enforce tenant filters on reads and mutations even when the
  Gateway already authenticated the caller; authentication is not tenant isolation.
- Neo4j queries that materialize graph data for the UI, reports, or workers are
  constrained by company context.

## Network and runtime isolation

- **Default-deny** network policies where practical; worker namespaces cannot
  reach unrelated platform services; databases accept only expected workloads.
- Workers run **non-root**, read-only root filesystem where possible, dropped
  Linux capabilities, resource limits, restricted service accounts.
- Security workers can run under the **gVisor (`runsc`)** runtime class in
  `aegis-war-room-*` namespaces.
- Public HTTPS is declared through a Cloudflare Tunnel into an edge Nginx reverse
  proxy that routes directly to the services.

## Offensive-action safety

- Offensive traffic must target a **Deployer-provisioned digital twin**, not
  customer production. Check endpoint validation and egress policies; a namespace
  alone is not a security boundary.
- The Agent Crew is **non-destructive in V1**: allowed actions are read-only HTTP
  (`GET`/`HEAD`/`OPTIONS`), TCP reachability probes, header/response analysis, and
  patch-text generation. Mutating the sandbox, executing commands in target pods,
  writing Kubernetes resources, applying patches, and pushing Git changes are
  forbidden; the worker fails before any model call if `constraints` request them.
- A vulnerability is only marked **confirmed** after deterministic validation, not
  on model claims. Evidence comes from the worker, not the model.

## Secrets and data handling

- Store secrets in a managed secret store, not Git or ConfigMaps. Kubernetes
  Secrets still require appropriate RBAC and encryption settings.
- Exclude deployment tokens and agent secrets from telemetry, logs and support exports.
- Review prompt construction, redaction and the configured model endpoint before
  sending customer metadata. An in-cluster Ollama configuration does not prove that
  every deployment avoids external model providers.
- Treat evidence as untrusted input and verify escaping in reports and the UI.

## Agent permissions

Discovery depends on available permissions. The Linux installer adds the service
account to the Docker group when present. The Helm chart uses `hostNetwork`,
`hostPID`, a Docker socket and host state storage. Access to the Docker API can
confer host-level control even with a read-only socket mount; approve these rights
before installation. See [Agent installation](../Agent/install-infrastructure.md).

## Auditability

Sensitive administrative and token-management actions write audit entries that
include actor and company context, available through `GET /api/admin/audit-logs`.
