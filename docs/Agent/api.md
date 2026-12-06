# Agent API

This page documents the Gateway endpoints used by Aegis agents.

## Authentication

Registration uses the company deployment token:

```http
Authorization: Bearer ag_0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefg
```

After registration, the Gateway returns an `agent_secret`. Operational routes use that secret:

```http
Authorization: Bearer <AGENT_SECRET>
```

## Register an Agent

```http
POST /api/agents/register
```

Request body:

| Field   | Type     | Required | Description               |
| ------- | -------- | -------- | ------------------------- |
| `token` | `string` | Yes      | Company deployment token. |
| `name`  | `string` | No       | Friendly agent name.      |

Example:

```bash
curl -X POST https://api.aegis-ai.fr/api/agents/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ag_0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefg" \
  -d '{
    "token": "ag_0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefg",
    "name": "prod-node-01"
  }'
```

Response:

```json
{
  "agent_id": "dc91b2f3-905e-494f-b6ce-3fbfef8fc4c2",
  "agent_secret": "secret-value"
}
```

## Send Heartbeat Status

```http
POST /api/agents/{agent_id}/status
```

Request body:

```json
{
  "status": "RUNNING"
}
```

Normal status examples include `IDLE`, `RUNNING`, `ERROR` and `OFFLINE`.

## Request an Upload URL

```http
GET /api/agents/{agent_id}/upload-url?filename=topology.json
```

Response:

```json
{
  "url": "https://storage.example/presigned-url",
  "method": "PUT",
  "object_name": "company/agent/topology.json"
}
```

## Dashboard Agent Status

Dashboard users can read aggregated agent status with:

```http
GET /api/agents/status
```

Response:

```json
{
  "total_agents": 1,
  "active_agents": 1,
  "inactive_agents": 0,
  "last_seen": "2026-05-23T10:00:00Z"
}
```

## Notify upload completion

After a successful presigned PUT, notify the Gateway using the agent secret:

```http
POST /api/agents/{agent_id}/status
Authorization: Bearer <AGENT_SECRET>
Content-Type: application/json

{
  "status": "UPLOAD_COMPLETE",
  "payload_key": "<object_name returned by the upload-link endpoint>"
}
```

Brain uses this notification to start ingestion and records the agent as `IDLE`.
Uploading the object alone does not start that workflow. The ordinary `IDLE`,
`RUNNING`, `ERROR` and `OFFLINE` examples are not an exhaustive validated enum:
Gateway does not enforce such an enum.

## Local agent API

These are separate from Gateway routes and are unauthenticated:

| Method | Local path             | Behavior                                           |
| ------ | ---------------------- | -------------------------------------------------- |
| GET    | `/health`              | Dependency-aware health; 200 or 503                |
| GET    | `/admin/system/health` | Same health handler                                |
| POST   | `/admin/system/scan`   | Request discovery; 202 accepted or 503 unavailable |

Keep the default loopback binding. A failed Ingest health probe can produce 503
even while the agent process runs; it is not a registration/upload success check.
