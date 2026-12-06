# API de l'agent

Cette page documente les endpoints Gateway utilisés par les agents Aegis.

## Authentification

L'enregistrement utilise le token de déploiement de l'entreprise :

```http
Authorization: Bearer ag_0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefg
```

Après l'enregistrement, la Gateway retourne un `agent_secret`. Les routes opérationnelles utilisent ce secret :

```http
Authorization: Bearer <AGENT_SECRET>
```

## Enregistrer un agent

```http
POST /api/agents/register
```

Corps de requête :

| Champ   | Type     | Obligatoire | Description                           |
| ------- | -------- | ----------- | ------------------------------------- |
| `token` | `string` | Oui         | Token de déploiement de l'entreprise. |
| `name`  | `string` | Non         | Nom lisible de l'agent.               |

Exemple :

```bash
curl -X POST https://api.aegis-ai.fr/api/agents/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ag_0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefg" \
  -d '{
    "token": "ag_0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefg",
    "name": "prod-node-01"
  }'
```

Réponse :

```json
{
  "agent_id": "dc91b2f3-905e-494f-b6ce-3fbfef8fc4c2",
  "agent_secret": "secret-value"
}
```

## Envoyer un heartbeat

```http
POST /api/agents/{agent_id}/status
```

Corps de requête :

```json
{
  "status": "RUNNING"
}
```

Les exemples de statuts ordinaires incluent `IDLE`, `RUNNING`, `ERROR` et `OFFLINE`.

## Demander une URL d'upload

```http
GET /api/agents/{agent_id}/upload-url?filename=topology.json
```

Réponse :

```json
{
  "url": "https://storage.example/presigned-url",
  "method": "PUT",
  "object_name": "company/agent/topology.json"
}
```

## État des agents dans le Dashboard

Les utilisateurs du Dashboard peuvent lire l'état agrégé des agents avec :

```http
GET /api/agents/status
```

Réponse :

```json
{
  "total_agents": 1,
  "active_agents": 1,
  "inactive_agents": 0,
  "last_seen": "2026-05-23T10:00:00Z"
}
```

## Notifier la fin de l'upload

Après un PUT présigné réussi, notifiez la Gateway avec le secret agent :

```http
POST /api/agents/{agent_id}/status
Authorization: Bearer <AGENT_SECRET>
Content-Type: application/json

{
  "status": "UPLOAD_COMPLETE",
  "payload_key": "<object_name renvoyé par l'endpoint de lien d'upload>"
}
```

Brain utilise cette notification pour démarrer l'ingestion et enregistre l'agent
comme `IDLE`. Déposer l'objet seul ne démarre pas le workflow. Les exemples
ordinaires de statuts ne constituent pas une énumération exhaustive validée :
la Gateway ne contrôle pas un tel enum.

## API locale de l'agent

Ces routes, distinctes de la Gateway, ne sont pas authentifiées :

| Méthode | Route locale           | Comportement                                             |
| ------- | ---------------------- | -------------------------------------------------------- |
| GET     | `/health`              | Santé tenant compte des dépendances ; 200 ou 503         |
| GET     | `/admin/system/health` | Même handler de santé                                    |
| POST    | `/admin/system/scan`   | Demande de découverte ; 202 acceptée ou 503 indisponible |

Conservez l'écoute locale par défaut. Un échec du contrôle Ingest peut produire
503 alors que le processus fonctionne ; ce n'est pas un contrôle de réussite
d'enregistrement ou d'upload.
