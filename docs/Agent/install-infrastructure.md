# Install and Launch the Aegis Agent on Infrastructure

This guide explains how to connect a real infrastructure host to Aegis with the Rust agent.

Use an authorized pilot environment. You need Docker, Linux with systemd, or a
Kubernetes cluster with Helm, plus a valid organization account and network access.
The examples are based on the source, not a validation of your infrastructure.

## 1. Create or Retrieve the Deployment Token

From the Dashboard:

1. Open **Agents** in the Dashboard.
2. Locate the deployment-token controls available to the organization owner.
3. Rotate the token if no valid token is available.
4. Copy the token immediately. It is displayed only once.

The token must match:

```text
ag_<43+ URL-safe chars>
```

## 2. Choose the Installation Mode

Choose the best deployment method for your infrastructure:

### Docker

```bash
docker volume create aegis-agent-state

docker run -d \
  --name aegis-agent \
  --restart unless-stopped \
  --read-only \
  --cap-drop=ALL \
  -e GATEWAY_URL="https://api.aegis-ai.fr" \
  -e DEPLOYMENT_TOKEN="<YOUR_DEPLOYMENT_TOKEN>" \
   -e AGENT_NAME="$(hostname)-aegis-agent" \
  -e AGENT_SECRET_FILE_OVERRIDE=/var/lib/aegis-agent/agent_secret.json \
  -v aegis-agent-state:/var/lib/aegis-agent \
  ghcr.io/aegis-ai-organizations/aegis-ai-agent:latest
```

The volume stores the runtime identity; without the explicit secret path the
read-only container cannot save its default `.agent_secret` file. Pin a reviewed
release tag or digest for repeatable deployments; `latest` is a moving reference.
This container does not automatically see the host's full inventory. Mounting the
Docker socket broadens access and is not included in this minimal example.

### Linux systemd

#### Build & install from reviewed source

From a reviewed checkout of `Aegis-AI-Agent`, with its Rust toolchain installed,
build the `aegis-ai-agent` binary. Read `install.sh` before running it as root:

```bash
cargo build --release
cp target/release/aegis-ai-agent .
sudo ./install.sh
```

The installer creates a restricted service user, but adds it to the Docker group
when that group exists. Docker API access can grant host-level control. Installation
requires administrator rights; that is distinct from the service's runtime identity.

Edit the existing environment file without truncating it or replacing other settings:

```bash
sudoedit /etc/aegis-agent/agent.env
sudo chmod 600 /etc/aegis-agent/agent.env
```

Set `GATEWAY_URL`, `DEPLOYMENT_TOKEN` and optionally `AGENT_NAME`; keep
`HEALTH_BIND_ADDR=127.0.0.1`. The systemd working directory stores the runtime
identity in `/var/lib/aegis-agent/.agent_secret`. Then start the service:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now aegis-agent.service
sudo systemctl status aegis-agent.service
```

### Kubernetes (Helm Chart DaemonSet)

The current chart uses `hostNetwork`, `hostPID`, `/var/run/docker.sock` and
`/var/lib/aegis-agent` host paths. A read-only Docker socket mount does **not**
make the Docker API read-only. Review these privileges and node runtime
compatibility before installation; nodes without the socket cannot use this
chart unchanged.

Deploy the agent as a DaemonSet across all worker nodes in your cluster using the Helm chart (located in the agent repository):

```bash
# From the Aegis-AI-Agent repository, create a private values file.
umask 077
${EDITOR:-vi} agent-private-values.yaml
# Set: token: "<YOUR_COMPLETE_DEPLOYMENT_TOKEN>"
helm template aegis-agent ./chart -f agent-private-values.yaml > /dev/null
helm install aegis-agent ./chart -f agent-private-values.yaml
```

The `token` value is required: paste the complete copied token, including its
existing `ag_` prefix, without adding another prefix. Never commit this file or rendered manifests with
secrets. Helm release data also contains the value: restrict access to release
Secrets. The chart uses `latest` by default; pin `image.tag` to a reviewed release.

The Gateway also exposes a token-injected `/install.sh` installer. A token in its
query string can enter access logs and the returned script contains credentials.
Do not paste this URL into tickets or pipe it unchecked into `sudo bash`.
The generated script and repository installer have different behavior: review
the exact script and release artifact before using that path.

## 3. Network Requirements

The agent needs outbound connectivity to the Gateway:

| Destination                                   | Protocol  | Purpose                                        |
| --------------------------------------------- | --------- | ---------------------------------------------- |
| `https://api.aegis-ai.fr`                     | HTTPS     | Registration, heartbeats, upload URL retrieval |
| Presigned storage URL returned by the Gateway | HTTPS PUT | Topology and telemetry upload                  |

The local health server binds to `127.0.0.1:8081` by default. Expose it remotely only behind your own network controls.

Health also probes `INGEST_HEALTH_URL`, or by default
`http://INGEST_HOST:INGEST_PORT/healthz`. A failed dependency produces HTTP 503
without proving the agent process has stopped. Do not expose private platform
services publicly just to satisfy this probe.

Discovery can actively connect to PostgreSQL/MySQL using runtime-derived
credentials. It also attempts selected image exports unless
`AEGIS_EXPORT_LOCAL_IMAGES=false`; archives are not covered by topology redaction.
Review [collection scope](./telemetry.md) before installation on a real host.

## 4. Runtime Configuration

| Variable                      | Required          | Description                                                           |
| ----------------------------- | ----------------- | --------------------------------------------------------------------- |
| `GATEWAY_URL`                 | No                | Gateway URL. Defaults to `https://api.aegis-ai.fr`.                   |
| `DEPLOYMENT_TOKEN`            | Yes for first run | Company registration token, reusable until rotation/revocation.       |
| `AGENT_NAME`                  | No                | Friendly name shown in Aegis. Defaults to `rust-agent-01`.            |
| `AGENT_ALLOW_HTTP`            | Local only        | Set to `true` only for local HTTP development.                        |
| `AGENT_SECRET_FILE_OVERRIDE`  | No                | Custom path for the persisted `agent_id` and `agent_secret`.          |
| `HEALTH_BIND_ADDR`            | No                | Health endpoint bind address. Defaults to localhost.                  |
| `HEALTH_PORT`                 | No                | Health endpoint port. Defaults to `8081`.                             |
| `INGEST_HEALTH_URL`           | No                | Override the HTTP dependency probe used by local health.              |
| `INGEST_HOST` / `INGEST_PORT` | No                | Probe fallback host/port, defaults `localhost` / `7233`.              |
| `AEGIS_EXPORT_LOCAL_IMAGES`   | No                | Set exactly `false` to disable attempted local-image archive exports. |

## 5. Registration Flow

On first boot, the agent calls:

```http
POST /api/agents/register
Authorization: Bearer <DEPLOYMENT_TOKEN>
Content-Type: application/json

{
  "token": "<DEPLOYMENT_TOKEN>",
  "name": "my-production-host"
}
```

The Gateway returns `agent_id` and `agent_secret`. The agent stores them locally and uses the secret for:

- `POST /api/agents/{agent_id}/status`
- `GET /api/agents/{agent_id}/upload-url?filename=<name>`

## 6. Dashboard Verification

Open the Dashboard. When no agent exists, the agent status panel displays a documentation button that points to this guide. After the agent starts:

1. `Agents deployed` should be at least `1`.
2. `Active` should be at least `1`.
3. Reload/remount the agent panel to refresh counts and `Last seen`; the current summary loads on mount.

Use distinct stable agent names per host. Registering the same name within the
same company replaces that agent's runtime secret. Preserve its state directory:
lost/rejected runtime credentials can require re-registration with a valid deployment token.

If the status does not change, check the service logs:

```bash
docker logs aegis-agent
# or
sudo journalctl -u aegis-agent.service -f
```
