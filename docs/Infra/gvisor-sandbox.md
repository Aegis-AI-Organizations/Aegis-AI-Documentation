# Worker Sandboxing

gVisor can be used as the runtime boundary for **dynamically created sandbox workloads** where the cluster supports it. It does not automatically apply to every worker Deployment.

## What is configured

- RuntimeClass **name**: `gvisor`; runtime **handler**: `runsc`. The RuntimeClass YAML does not install or configure `runsc` on the nodes.
- MVP Deployer setting: `SANDBOX_RUNTIME_CLASS=gvisor`. Sandbox namespaces are named `aegis-war-room-<scan_id>`.
- The Deployer applies per-scan ResourceQuota and LimitRange objects and a namespace admission policy. The Crew service-account token mount is disabled. Isolation test scripts exist in the Infra repository; their execution and results are not claimed here.

## gVisor is not fail-closed

The Deployer returns no RuntimeClass when `SANDBOX_RUNTIME_CLASS` is empty or the RuntimeClass lookup fails, and logs a fallback to the cluster default runtime. Sandboxes can therefore run without gVisor. A node-runtime failure after a successful lookup is a different case.

## Recommended Controls

These are recommendations, not current defaults: the generic chart defaults to `runAsNonRoot: false` and `readOnlyRootFilesystem: false`, and the inspected legacy target pods do not set them.

- non-root containers;
- read-only root filesystem where possible;
- dropped Linux capabilities;
- restricted service accounts.

## Operational Rule

Sandboxing is a defense-in-depth layer. It does not replace workflow authorization, target allow-listing or tenant scoping.
