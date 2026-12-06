# Network Policies

Network policies aim to reduce the blast radius between Aegis services and worker pods. The files below describe declared configuration: they demonstrate enforcement only on a cluster where Cilium and its CRDs are installed and working.

## What is declared

- The `aegis-service` chart emits `CiliumNetworkPolicy` objects, not plain Kubernetes NetworkPolicies.
- The Gateway is allowed to reach several backing services, not only the Brain.
- PostgreSQL accepts traffic from the Gateway, the Brain and Temporal.
- Temporal allows its internal traffic plus the Gateway, the Brain, the four workers and KEDA.
- Access to sandboxes uses deployer-managed namespace labels and `aegis-sandbox` pod labels. The Deployer also creates ordinary per-scan Kubernetes NetworkPolicies.
- The static `strict-sandbox-isolation` policy selects `app: vulnerable-target`, not every sandbox workload, and specifies ingress only: it does not provide complete egress containment.

## Known gaps in the declared configuration

- The Gateway declares MinIO configuration, but its inspected egress list does not include MinIO.
- The Brain declares an HTTPS e-mail API, but its explicit world egress is SMTP on TCP 587, not HTTPS on TCP 443.

## Review Checklist

- Default-deny is applied where practical.
- Worker namespaces cannot reach unrelated platform services.
- Database services accept traffic only from expected workloads.
- DNS egress is explicitly allowed when default-deny egress is enabled.
