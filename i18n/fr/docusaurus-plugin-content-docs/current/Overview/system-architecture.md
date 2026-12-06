# Architecture système

Aegis AI est une plateforme de microservices événementielle sur Kubernetes. Le
trafic public entre par une façade unique (Dashboard + API Gateway). Toute la
logique métier réside dans le Brain, qui orchestre les workers via Temporal.
La couverture de l'authentification interne dépend du service et du déploiement ;
le mTLS n'est pas généralisé à tous les échanges.

```mermaid
flowchart TB
    subgraph Public["Surface publique"]
        Landing[Landing Page]
        Dashboard[Dashboard · React]
    end

    subgraph Edge["Façade"]
        Gateway[API Gateway · Go / Gin]
    end

    subgraph Core["Cœur"]
        Brain[Brain · Python]
        Temporal[(Temporal)]
    end

    subgraph WorkerPlane["Plan des workers"]
        Deployer[Worker Deployer · Go]
        Pentest[Worker Pentest · Python]
        Crew[Agent Crew · CrewAI]
        Ingest[Worker Ingest · Rust]
        Fixer[Worker Fixer · Go]
    end

    subgraph Data["Services avec état"]
        PG[(PostgreSQL)]
        Neo4j[(Neo4j)]
        Redis[(Redis)]
        OS[(Stockage objet)]
        Ollama[(Ollama)]
    end

    Agent[Agent Aegis · Rust] -- "REST + PUT présigné" --> Gateway
    Dashboard -- "REST / SSE" --> Gateway
    Gateway -- "gRPC / mTLS" --> Brain
    Brain --> Temporal
    Temporal --> Deployer & Pentest & Crew & Fixer
    Ingest --> Brain
    Crew --> Ollama
    Brain --> PG & Neo4j & Redis & OS
    Deployer -- "crée" --> Sandbox[(Namespace jumeau numérique)]
    Pentest & Crew --> Sandbox
```

## Composants

| Composant       | Langage / Stack         | Rôle                                                                                                |
| --------------- | ----------------------- | --------------------------------------------------------------------------------------------------- |
| Landing Page    | Next.js                 | Site marketing public. Aucun accès à l'état authentifié.                                            |
| Dashboard       | React 18 + Vite + Panda | Console opérateur : agents, scans, vulnérabilités, rapports, facturation, admin.                    |
| API Gateway     | Go 1.22 + Gin           | Façade REST/SSE, CORS, rate limiting, middleware JWT + auth agent, traduction REST↔gRPC.           |
| Brain           | Python 3.11 + asyncio   | Service métier gRPC, moteur de workflows Temporal, persistance, génération de rapports.             |
| Proto           | Protobuf + buf          | Source de vérité unique des contrats gRPC ; génère les stubs Go, Python et Rust.                    |
| Agent Aegis     | Rust                    | Sonde côté client : enregistrement, heartbeat, découverte de topologie, upload présigné.            |
| Worker Deployer | Go                      | Construit et détruit la sandbox jumeau numérique pour un scan.                                      |
| Worker Pentest  | Python + Scapy          | Tests de vulnérabilités déterministes (SQLi, XSS, …) et capture de preuves.                         |
| Agent Crew      | Python + CrewAI         | Worker Temporal coordonnant les agents LLM `Planner`, `Guider`, `Executor` (Ollama).                |
| Worker Ingest   | Rust                    | Normalise les lots de télémétrie agent en enregistrements backend.                                  |
| Worker Fixer    | Go                      | Transforme les vulnérabilités confirmées en propositions de remédiation (style PR, non destructif). |
| Infra           | Kubernetes + Argo CD    | Manifests GitOps, chart Helm `aegis-service`, network policies, cert-manager, KEDA.                 |

## Schémas de communication

| De → Vers                      | Protocole                    | Notes                                                                                     |
| ------------------------------ | ---------------------------- | ----------------------------------------------------------------------------------------- |
| Navigateur → Gateway           | HTTPS REST + SSE             | Access token JWT ; refresh via cookie HTTP-only.                                          |
| Agent → Gateway                | HTTPS REST + `PUT` présigné  | Token de déploiement pour l'enregistrement, puis secret agent.                            |
| Gateway → Brain                | gRPC sur mTLS                | Requis par le client Gateway ; Brain doit activer TLS et charger des certificats valides. |
| Brain → Temporal               | SDK Temporal                 | Workflows durables résistant aux redémarrages de pods.                                    |
| Temporal → Workers             | Files de tâches              | Une file par classe de worker (ex. `CREWAI_TASK_QUEUE`).                                  |
| Brain → PostgreSQL             | SQLAlchemy 2.0               | Toutes les données relationnelles rattachées au tenant.                                   |
| Brain → Neo4j                  | Bolt                         | Graphe de topologie et de chemins d'attaque.                                              |
| Brain → Redis                  | RESP                         | Cache, rate limiting, état transitoire, diffusion SSE.                                    |
| Brain / Agent → Stockage objet | Compatible S3 (MinIO en dev) | Rapports, loot, payloads de topologie.                                                    |
| Agent Crew → Ollama            | HTTP                         | ClusterIP interne ; modèles jamais embarqués dans les images.                             |

## Magasins de données

| Magasin        | Contient                                                                                                             |
| -------------- | -------------------------------------------------------------------------------------------------------------------- |
| PostgreSQL     | entreprises, utilisateurs, refresh tokens, agents, scans, vulnérabilités, preuves, ledger de facturation, audit logs |
| Neo4j          | hôtes, conteneurs, services, images, namespaces, vulnérabilités, preuves et leurs relations                          |
| Redis          | caches, compteurs de rate limiting, état du broadcaster SSE                                                          |
| Stockage objet | rapports PDF, payloads de preuves/loot, uploads de topologie agent                                                   |

## Principes de fonctionnement

- L'ingress public est limité à la Landing Page, au Dashboard, à l'API Gateway et
  aux endpoints de santé documentés.
- L'identité tenant (`company_id`) est attachée à chaque opération backend et
  revérifiée dans le Brain même si la Gateway a déjà authentifié la requête.
- La logique métier reste dans le Brain ; la Gateway reste fine et centrée sur les
  politiques.
- Les workers sont sans état, isolés et remplaçables ; ils ne reçoivent du travail
  que par l'orchestration backend.
- Le trafic offensif doit cibler le jumeau numérique provisionné par le Deployer ;
  vérifiez les restrictions de cibles et les politiques de sortie avant un pilote.
- La configuration et les secrets proviennent des secrets / config maps
  Kubernetes, jamais de Git.
