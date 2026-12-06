# Quickstart du worker Ingest

Le worker Ingest est un worker Temporal sur la task queue fixe `INGEST_TASK_QUEUE`. Il télécharge un JSON de topologie depuis le stockage objet, puis écrit dans ClickHouse et Neo4j.

## Développement local

```bash
cargo build
cargo test
cargo run
```

## Build du conteneur

```bash
docker build -t aegis-worker-ingest .
```

## Configuration

Définissez les variables lues par `main.rs` : endpoint et namespace Temporal, endpoint MinIO, identifiants et bucket, connexion ClickHouse et connexion Neo4j. Tous ces services doivent être joignables.

- Les arguments du workflow sont bucket, clé, agent et entreprise, fournis par Brain ; le worker ne prend pas le contexte tenant dans des métadonnées gRPC entrantes.
- L'activité de téléchargement ignore le bucket fourni et utilise `MINIO_BUCKET` configuré.
- Aucune limite de taille de payload ni garantie de déduplication n'a été trouvée.
- Les écritures Neo4j utilisent un `MERGE` cloisonné ; les insertions ClickHouse peuvent être dupliquées lors d'un retry.
