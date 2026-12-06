# Quickstart | Aegis Agent

The Aegis Agent is a lightweight Rust probe installed inside a customer infrastructure. It registers through the API Gateway, stores its own operational secret locally, sends heartbeats, and uploads topology payloads through presigned storage URLs.

## Prerequisites

1. Owner or admin access to the Aegis Dashboard.
2. A valid deployment token in the format `ag_<43+ URL-safe chars>`.
3. Outbound HTTPS access from the host to the Gateway.

## Install

Follow [Agent installation](./install-infrastructure.md) for the maintained Docker,
systemd and Helm commands. Review the permissions and persistence requirements
for your chosen method before launching the agent.

The deployment token is only used for the first registration. The Gateway returns an `agent_id` and an `agent_secret`; the agent then uses that secret for heartbeats and upload URLs.

## Verify the Agent

In the Dashboard, open the security dashboard and check the agent status panel:

- `Agents deployed` should increase after registration.
- `Active` should increase after the first heartbeat.
- Reload/remount the panel to update `Last seen` and counts; this summary currently loads on mount.

For a native agent running on this host, query its local health endpoint:

```bash
curl http://127.0.0.1:8081/health
```

The minimal Docker example does not publish this port: container loopback is not
the host's loopback. Use the container logs and Dashboard status for that method.
Health can return 503 when its Ingest dependency is unavailable, even if the agent
process is running. It does not establish Gateway registration or upload success.

## Local Development

Use HTTP only for local environments:

```bash
export GATEWAY_URL="http://localhost:8080"
export DEPLOYMENT_TOKEN="ag_0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefg"
export AGENT_NAME="local-agent-01"
export AGENT_ALLOW_HTTP="true"
cargo run
```

## Token Security

The deployment token is secret and displayed once after activation or rotation.
Manage it from **Agents**, not Settings. Revoke/rotate a leaked token before
deploying new agents. Keep a valid token available if rejected runtime credentials
require re-registration; do not assume registration tokens are consumed after one use.
