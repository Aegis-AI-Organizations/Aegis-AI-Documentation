# API du worker Deployer

Le Deployer n'expose pas d'API REST. Il enregistre des activités Temporal que Brain appelle via ses workflows.

## Activités

| Activité              | Entrée                | Rôle                                                                             |
| --------------------- | --------------------- | -------------------------------------------------------------------------------- |
| `CreateSandbox`       | `SandboxRequest`      | Crée le namespace du scan et les workloads décrits par la topologie              |
| `SeedTargetDatabases` | `SeedDatabaseRequest` | Alimente les cibles PostgreSQL (seed synthétique par défaut ou données fournies) |
| `DestroySandbox`      | ID du scan            | Supprime le namespace du scan                                                    |

Il n'y a pas d'activité de lecture de statut. `CreateSandbox` renvoie le namespace, les endpoints, un résumé des workloads et des références de debug, pas des identifiants de worker.

## Notes

- Les workloads à image simple acceptent un `resource_profile` (la version `main` actuelle ajoute un profil `jvm`).
- Le seeding ne gère que PostgreSQL ; l'assainissement est au mieux et ne garantit pas l'anonymisation.
- La task queue des activités est `DEPLOYER_TASK_QUEUE`.
