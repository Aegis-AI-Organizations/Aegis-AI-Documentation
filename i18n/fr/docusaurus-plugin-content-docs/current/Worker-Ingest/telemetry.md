# Télémétrie du worker Ingest

## Émis aujourd'hui

Les logs couvrent le démarrage et la configuration, les retries d'initialisation de ClickHouse, ainsi que les nombres de nœuds et d'instructions Neo4j avec la durée. Aucun endpoint de métriques n'a été trouvé.

L'utilitaire général d'événements journalise le contenu de `SystemEvent` en formatage Debug : « ne pas journaliser les payloads bruts » est donc une règle à suivre, pas un comportement imposé par le code.

## Métriques recommandées

- payloads traités et rejetés ;
- latence de traitement et nombre de retries ;
- échecs d'écriture du stockage.

Les logs doivent porter des identifiants sûrs pour le tenant et des clés d'objet, pas le contenu brut des payloads.
