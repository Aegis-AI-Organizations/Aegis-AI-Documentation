# Ingest Worker Telemetry

## Emitted today

Logs cover startup and configuration, ClickHouse initialization retries, and the Neo4j node and statement counts with elapsed time. No metrics endpoint was found.

The general event helper logs `SystemEvent` contents with Debug formatting, so "no raw payload logging" is a policy to follow, not behavior the code enforces.

## Recommended metrics

- payloads processed and rejected;
- processing latency and retry count;
- storage write failures.

Logs should carry tenant-safe identifiers and object keys, not raw payload content.
