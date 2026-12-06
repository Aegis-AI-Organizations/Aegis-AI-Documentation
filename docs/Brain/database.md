# Brain Database

Brain uses **SQLAlchemy 2.0** with the `DeclarativeBase` pattern over PostgreSQL. Models live in `src/models/`. In-memory SQLite is used for fast unit tests; PostgreSQL is used for integration tests.

The ORM models do not fully reproduce the deployed schema: for example the `Scan` model does not declare `company_id`, which SQL handlers and the reconciliation migration use. Treat the database migrations as the reference for the deployed schema.

## Core Models

| Model           | Key fields                                                                         | Notes                                                                                                           |
| --------------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `Company`       | `name`, `logo_url`, `is_active`, `deployment_token`                                | `deployment_token` is the SHA-256 hash of the raw `ag_` token; the raw value is shown once and never persisted. |
| `User`          | `email`, `password_hash`, `role`, `is_active`, `name`, `avatar_url`                | `role` is an enum (see below); `password_hash` is bcrypt.                                                       |
| `Agent`         | `company_id`, `name`, `token_hash`, `status`, `last_seen`, `created_at`            | `token_hash` is the hashed operational agent secret.                                                            |
| `RefreshToken`  | `token_hash`, `expires_at`, `revoked`                                              | Invalid if revoked or expired.                                                                                  |
| `Scan`          | `status`, `report_pdf`, `started_at`, `completed_at`, debug and Crew report fields | One pentest execution.                                                                                          |
| `Vulnerability` | `vuln_type`, `severity`, `source`, `proof_level`, remediation                      | Findings discovered during a scan.                                                                              |
| `Evidence`      | `payload_used`, `loot_data` (JSONB)                                                | Proof recorded for a vulnerability.                                                                             |

Invitations, the billing ledger and audit entries are also stored, outside this core model list.

## Relationships

- `Company.owner`, `Company.members` and `Company.agents`.
- `User.company` and `User.refresh_tokens`.

## RBAC roles

Roles known to the backend enum:

```text
superadmin, admin, billing_aegis, technicien, support,
owner, commercial, billing_client, operateur, viewer
```

`commercial` and `billing_client` are legacy: the Gateway has no scope mapping for `commercial`, and `billing_client` has no billing API access and cannot be assigned. See [API authentication](../API/authentication.md).

## Implementation details

### JSONB with SQLite fallback

`Evidence.loot_data` uses `JSONB` on PostgreSQL and plain `JSON` elsewhere so the models stay testable on SQLite.

### Password security

Passwords are never stored in clear text; `auth_utils` hashes and verifies them with bcrypt.

### Schema evolution

Alembic migrations exist in `alembic/`. The container entrypoint runs `alembic upgrade head`, except in the explicit baseline-stamp mode.

## Testing

The database layer is covered by `pytest` unit and integration tests.
