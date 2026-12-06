# Télémétrie du worker Deployer

Le worker Deployer rend compte du cycle de vie de chaque sandbox qu'il gère.

## Signaux à suivre

| Signal                           | Rôle                                                                |
| -------------------------------- | ------------------------------------------------------------------- |
| Demandes de création             | Volume d'appels `CreateSandbox` des workflows Brain                 |
| Cycle de vie du namespace        | `aegis-war-room-<scan_id>` créé, prêt, supprimé                     |
| Disponibilité des workloads      | État par workload                                                   |
| Échecs de workloads `required`   | Création abandonnée car un workload requis n'est jamais devenu prêt |
| Application des network policies | Egress refusé par défaut et services de mock externes en place      |
| Résultat du nettoyage            | Namespace supprimé ou conservé                                      |
| Durée                            | Délai jusqu'à un endpoint joignable ; délai de suppression          |

## Vocabulaire des statuts

Les états par workload sont `deployed`, `ready`, `not_ready` et `skipped`. Le nettoyage renvoie `CLEANED` ou `RETAINED`.

## Règles d'exploitation

- Le nettoyage tolère les ressources déjà absentes et ne supprime que les namespaces commençant par `aegis-war-room-`.
- La création comporte plusieurs étapes et ne s'annule pas seule : un échec peut laisser des ressources, et Brain tente le nettoyage. Ne supposez pas que les retries n'orphelinent jamais de ressources.
- Demander la suppression d'un namespace n'attend pas sa disparition.
- `RETAIN_WAR_ROOM_NAMESPACES` conserve les namespaces pour le débogage, et des bundles de debug peuvent être produits.
- Une disponibilité partielle est possible ; vérifiez l'état de chaque workload.
