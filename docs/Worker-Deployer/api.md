# Deployer Worker API

The Deployer exposes no REST API. It registers Temporal activities that Brain calls through its workflows.

## Activities

| Activity              | Input                 | Purpose                                                                   |
| --------------------- | --------------------- | ------------------------------------------------------------------------- |
| `CreateSandbox`       | `SandboxRequest`      | Create the per-scan namespace and the workloads described by the topology |
| `SeedTargetDatabases` | `SeedDatabaseRequest` | Seed PostgreSQL targets (default synthetic seed or supplied data)         |
| `DestroySandbox`      | scan ID               | Delete the per-scan namespace                                             |

There is no separate status-query activity. `CreateSandbox` returns the namespace, endpoints, a workload summary and debug references, not worker IDs.

## Notes

- Simple-image workloads accept a `resource_profile` (current main adds a `jvm` profile).
- Seeding supports PostgreSQL only; sanitization is best effort and is not guaranteed anonymization.
- The activity task queue is `DEPLOYER_TASK_QUEUE`.
