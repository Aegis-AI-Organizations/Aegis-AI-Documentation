# Agent collection and telemetry

The agent collects topology and runtime information from the host, containers
and accessible Kubernetes APIs. Review the collection scope before a pilot:
“topology” does not mean only IP addresses.

## Collected information

| Source             | Information that may be collected                                                                  |
| ------------------ | -------------------------------------------------------------------------------------------------- |
| Host and processes | Host/OS details, processes, arguments and users                                                    |
| Container runtime  | Images, environment variables, labels, networks, ports and security configuration                  |
| Network            | Discovered hosts, services and routes                                                              |
| Kubernetes         | Inventory accessible to the configured identity; installation alone does not grant API permissions |
| Databases          | Connection metadata and schema/table/column information when active introspection succeeds         |

Database discovery can derive credentials from raw runtime environment and make
connections to PostgreSQL/MySQL. PostgreSQL introspection currently uses `NoTls`.
This is not purely passive collection; approve database access and network scope.

## Image archives

Unless `AEGIS_EXPORT_LOCAL_IMAGES=false`, discovery attempts to export selected
local-looking container images with `docker save` and upload their archives.
Selection is heuristic, not a backup of every image. Export needs a Docker CLI
and appropriate access: the current scratch image does not include that CLI.

Image export happens before topology redaction. Do **not** assume archives are
sanitized: images can contain application data, embedded credentials and private
code. Review or disable this behavior before collecting a real environment.

## Cadence and delivery

- Heartbeats normally run every 30 seconds.
- Discovery normally runs every 900 seconds, with unchanged-payload suppression.
- A local manual-scan endpoint can request discovery.
- The runtime secret authenticates Gateway requests, not the storage PUT itself.

Delivery sequence:

1. Register and persist `agent_id`/`agent_secret`.
2. Obtain an upload URL and `object_name` from the Gateway.
3. PUT the payload to the presigned object-store URL.
4. Notify the Gateway with `status: UPLOAD_COMPLETE` and `payload_key: object_name`.
5. Brain starts the ingestion workflow; uploading an object alone is insufficient.

## Redaction, health and limitations

Redaction filters exist for topology data, but their presence is not proof that
every process argument, environment value or payload is safe to export. Review
actual payloads using synthetic data, and keep tokens, secrets and presigned URLs
out of logs and support tickets.

The loopback health handler checks an Ingest HTTP dependency. It can return 503
while the agent process is running; it does not prove successful Gateway
registration or ingestion. See [installation](./install-infrastructure.md) and
[API behavior](./api.md).
