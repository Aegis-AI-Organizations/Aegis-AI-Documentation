# Graphe de topologie Neo4j

Neo4j stocke la topologie d'infrastructure découverte par les agents, dont les relations sont plus faciles à analyser sous forme de graphe que de lignes isolées. Le graphe est écrit par le worker Ingest à partir du payload de topologie envoyé par un agent.

## Schéma implémenté

| Nœud                       | Description                                                         |
| -------------------------- | ------------------------------------------------------------------- |
| `Host`                     | Machine découverte par un agent                                     |
| `Container`                | Workload d'exécution sur un hôte                                    |
| `Process`                  | Processus observé sur un hôte ou dans un conteneur                  |
| `Network`                  | Réseau de conteneurs                                                |
| `Route` et `RouteEndpoint` | Routes réseau observées et leurs extrémités                         |
| `DatabaseSchema`           | Métadonnées de base de données découvertes par introspection active |

| Relation                 | Signification                               |
| ------------------------ | ------------------------------------------- |
| `RUNS_CONTAINER`         | L'hôte exécute un conteneur                 |
| `RUNS_PROCESS`           | L'hôte ou le conteneur exécute un processus |
| `CONNECTED_TO`           | Conteneur rattaché à un réseau              |
| `DEPENDS_ON`             | Dépendance entre workloads                  |
| `ROUTE_FROM`, `ROUTE_TO` | Extrémités d'une route                      |
| `USES_DATABASE`          | Le workload utilise un schéma de base       |

Les nœuds Company, Agent, Scan et Vulnerability, et les relations comme `OWNS`, `FOUND` ou `EVIDENCED_BY`, ne font **pas** partie du schéma d'ingestion actuel. Les vulnérabilités sont dans PostgreSQL.

## Utilisation du graphe

- La Gateway lit la topologie directement dans Neo4j pour le Dashboard.
- Le workflow de scan piloté par le graphe y choisit ses cibles et en construit la topologie du sandbox (classement borné de chemins de routes, pas une analyse illimitée de chemins d'attaque).

## Cloisonnement par tenant

Les nœuds portent des propriétés de tenant (`companyId` dans Neo4j, `company_id` en SQL et dans les workflows), et les identifiants sont rattachés à l'entreprise ou à l'agent. Toute requête qui expose des données du graphe au Dashboard, aux rapports ou aux workers doit filtrer par contexte d'entreprise. C'est une règle que chaque requête doit appliquer, pas une propriété garantie par la base elle-même.
