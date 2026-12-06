# Neo4j Topology Graph

Neo4j stores the infrastructure topology discovered by agents, where relationships are easier to analyze as a graph than as isolated rows. The graph is written by the Ingest worker from the topology payload an agent uploads.

## Implemented schema

| Node                        | Description                                          |
| --------------------------- | ---------------------------------------------------- |
| `Host`                      | Machine discovered by an agent                       |
| `Container`                 | Runtime workload on a host                           |
| `Process`                   | Process observed on a host or in a container         |
| `Network`                   | Container network                                    |
| `Route` and `RouteEndpoint` | Observed network routes and their endpoints          |
| `DatabaseSchema`            | Database metadata discovered by active introspection |

| Relationship             | Meaning                          |
| ------------------------ | -------------------------------- |
| `RUNS_CONTAINER`         | Host runs a container            |
| `RUNS_PROCESS`           | Host or container runs a process |
| `CONNECTED_TO`           | Container attached to a network  |
| `DEPENDS_ON`             | Dependency between workloads     |
| `ROUTE_FROM`, `ROUTE_TO` | Route endpoints                  |
| `USES_DATABASE`          | Workload uses a database schema  |

Company, agent, scan and vulnerability nodes, and relationships such as `OWNS`, `FOUND` or `EVIDENCED_BY`, are **not** part of the current ingestion schema. Findings live in PostgreSQL.

## How the graph is used

- The Gateway reads the topology directly from Neo4j for the Dashboard.
- The graph-driven scan workflow selects targets from it and builds the sandbox topology from it (bounded route-path ranking, not unrestricted attack-path analysis).

## Tenant scoping

Nodes carry tenant properties (`companyId` in Neo4j, `company_id` in SQL and workflows), and identifiers are scoped by company or agent. Every query that materializes graph data for the Dashboard, reports or workers must filter by company context. Treat this as a rule each query must apply, not a property the database enforces on its own.
