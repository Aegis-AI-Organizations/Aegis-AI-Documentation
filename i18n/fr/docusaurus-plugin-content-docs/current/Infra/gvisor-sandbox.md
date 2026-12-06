# Sandboxing des workers

gVisor peut servir de frontière d'exécution pour les **workloads sandbox créés dynamiquement** lorsque le cluster le permet. Il ne s'applique pas automatiquement à chaque Deployment de worker.

## Ce qui est configuré

- **Nom** de la RuntimeClass : `gvisor` ; **handler** d'exécution : `runsc`. Le YAML de la RuntimeClass n'installe ni ne configure `runsc` sur les nœuds.
- Réglage du Deployer MVP : `SANDBOX_RUNTIME_CLASS=gvisor`. Les namespaces de sandbox s'appellent `aegis-war-room-<scan_id>`.
- Le Deployer applique des ResourceQuota et LimitRange par scan et une admission policy de namespace. Le montage du token de service account du Crew est désactivé. Des scripts de test d'isolation existent dans le dépôt Infra ; leur exécution et leurs résultats ne sont pas revendiqués ici.

## gVisor n'est pas fail-closed

Le Deployer ne renvoie aucune RuntimeClass lorsque `SANDBOX_RUNTIME_CLASS` est vide ou que la recherche de la RuntimeClass échoue, et journalise un repli sur le runtime par défaut du cluster. Des sandboxes peuvent donc tourner sans gVisor. Un échec du runtime du nœud après une recherche réussie est un autre cas.

## Contrôles recommandés

Ce sont des recommandations, pas les valeurs par défaut actuelles : le chart générique définit `runAsNonRoot: false` et `readOnlyRootFilesystem: false`, et les pods cibles hérités inspectés ne les définissent pas.

- conteneurs non-root ;
- système de fichiers racine en lecture seule lorsque c'est possible ;
- capabilities Linux retirées ;
- service accounts restreints.

## Règle d'exploitation

Le sandboxing est une couche de défense en profondeur. Il ne remplace ni l'autorisation des workflows, ni l'allow-list des cibles, ni le cloisonnement par tenant.
