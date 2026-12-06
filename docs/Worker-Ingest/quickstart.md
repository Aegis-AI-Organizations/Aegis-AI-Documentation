# Ingest Worker Quickstart

The Ingest worker is a Temporal worker on the fixed `INGEST_TASK_QUEUE`. It downloads a topology JSON from object storage, then writes ClickHouse and Neo4j.

## Local Development

```bash
cargo build
cargo test
cargo run
```

## Container Build

```bash
docker build -t aegis-worker-ingest .
```

## Configuration

Set the variables read by `main.rs`: the Temporal endpoint and namespace, the MinIO endpoint, credentials and bucket, the ClickHouse connection and the Neo4j connection. All of these backing services must be reachable.

- Workflow arguments are bucket, key, agent and company, supplied by Brain; the worker does not take tenant context from incoming gRPC metadata.
- The download activity ignores the supplied bucket and uses the configured `MINIO_BUCKET`.
- No payload-size limit or deduplication guarantee was found.
- Neo4j writes use scoped `MERGE`; ClickHouse inserts can duplicate on retry.
