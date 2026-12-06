# Base de données Brain

Brain utilise **SQLAlchemy 2.0** avec le pattern `DeclarativeBase` sur PostgreSQL. Les modèles sont dans `src/models/`. SQLite en mémoire sert aux tests unitaires rapides ; PostgreSQL sert aux tests d'intégration.

Les modèles ORM ne reproduisent pas entièrement le schéma déployé : le modèle `Scan` ne déclare par exemple pas `company_id`, que les handlers SQL et la migration de réconciliation utilisent. Considérez les migrations comme la référence du schéma déployé.

## Modèles principaux

| Modèle          | Champs clés                                                                              | Notes                                                                                                                   |
| --------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `Company`       | `name`, `logo_url`, `is_active`, `deployment_token`                                      | `deployment_token` est le hash SHA-256 du token brut `ag_` ; la valeur brute est affichée une fois et jamais persistée. |
| `User`          | `email`, `password_hash`, `role`, `is_active`, `name`, `avatar_url`                      | `role` est une énumération (voir plus bas) ; `password_hash` est en bcrypt.                                             |
| `Agent`         | `company_id`, `name`, `token_hash`, `status`, `last_seen`, `created_at`                  | `token_hash` est le hash du secret opérationnel de l'agent.                                                             |
| `RefreshToken`  | `token_hash`, `expires_at`, `revoked`                                                    | Invalide si révoqué ou expiré.                                                                                          |
| `Scan`          | `status`, `report_pdf`, `started_at`, `completed_at`, champs de debug et de rapport Crew | Une exécution de pentest.                                                                                               |
| `Vulnerability` | `vuln_type`, `severity`, `source`, `proof_level`, remédiation                            | Vulnérabilités découvertes pendant un scan.                                                                             |
| `Evidence`      | `payload_used`, `loot_data` (JSONB)                                                      | Preuve enregistrée pour une vulnérabilité.                                                                              |

Les invitations, le ledger de facturation et les entrées d'audit sont aussi stockés, en dehors de cette liste de modèles principaux.

## Relations

- `Company.owner`, `Company.members` et `Company.agents`.
- `User.company` et `User.refresh_tokens`.

## Rôles RBAC

Rôles connus de l'énumération du backend :

```text
superadmin, admin, billing_aegis, technicien, support,
owner, commercial, billing_client, operateur, viewer
```

`commercial` et `billing_client` sont hérités : la Gateway n'a pas de scope pour `commercial`, et `billing_client` n'a aucun accès à l'API de facturation et ne peut pas être attribué. Voir [l'authentification API](../API/authentication.md).

## Détails d'implémentation

### JSONB avec repli SQLite

`Evidence.loot_data` utilise `JSONB` sur PostgreSQL et `JSON` ailleurs pour que les modèles restent testables sur SQLite.

### Sécurité des mots de passe

Les mots de passe ne sont jamais stockés en clair ; `auth_utils` les hache et les vérifie avec bcrypt.

### Évolution du schéma

Les migrations Alembic existent dans `alembic/`. L'entrypoint du conteneur exécute `alembic upgrade head`, sauf en mode explicite de baseline-stamp.

## Tests

La couche base de données est couverte par des tests `pytest` unitaires et d'intégration.
