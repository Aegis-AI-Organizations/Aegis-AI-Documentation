# Deployer Worker Telemetry

The Deployer Worker reports the lifecycle of each sandbox it manages.

## Signals to track

| Signal                       | Purpose                                                                 |
| ---------------------------- | ----------------------------------------------------------------------- |
| Sandbox create requests      | Volume of `CreateSandbox` calls from Brain workflows                    |
| Namespace lifecycle          | `aegis-war-room-<scan_id>` created, ready, deleted                      |
| Workload readiness           | Per-workload state                                                      |
| `required` workload failures | Sandbox creation aborted because a required workload never became ready |
| Network policy application   | Default-deny egress and external-mock services in place                 |
| Teardown outcome             | Namespace deleted or retained                                           |
| Duration                     | Time to a reachable endpoint; time to teardown                          |

## Status vocabulary

Per-workload states are `deployed`, `ready`, `not_ready` and `skipped`. Teardown returns `CLEANED` or `RETAINED`.

## Operational rules

- Teardown tolerates already-missing resources and only deletes namespaces starting with `aegis-war-room-`.
- Creation takes several steps and does not roll itself back: a failure can leave resources, and Brain attempts the cleanup. Do not assume retries never orphan resources.
- Requesting namespace deletion does not wait for the namespace to disappear.
- `RETAIN_WAR_ROOM_NAMESPACES` keeps namespaces for debugging, and debug bundles can be produced.
- Partial readiness is possible; check each workload state.
