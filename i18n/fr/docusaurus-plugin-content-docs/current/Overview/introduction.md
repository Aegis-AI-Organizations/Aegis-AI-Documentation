# Aegis AI — Introduction

Aegis AI est une **plateforme de sécurité offensive en développement**. Son
parcours cible cartographie l'infrastructure du client, teste une réplique jetable
et transforme les résultats appuyés par des preuves en propositions de correctifs.
Un pilote ne constitue pas une garantie d'aptitude à la production.

La plateforme est un ensemble de microservices spécialisés qui communiquent en
gRPC derrière une unique façade REST/SSE. Ce portail est la source de vérité
architecturale pour l'ensemble de ces services.

## Le problème

Le pentest traditionnel est périodique, manuel et coûteux. Entre deux missions,
l'infrastructure dérive : de nouveaux services sont exposés, les dépendances
vieillissent, la configuration change. Aegis AI vise cet écart avec un système
qui :

- maintient un modèle vivant de la topologie client grâce à un agent léger ;
- orchestre des workflows de pentest, selon les workers effectivement déployés ;
- combine des tests de vulnérabilités déterministes et de la génération de
  payloads pilotée par LLM ;
- dirige les actions offensives vers un **jumeau numérique**, sous réserve des contrôles réseau et de sandbox ;
- produit des rapports appuyés par des preuves ; la remédiation automatique reste en cours.

Consultez le [statut du projet](./project-status.md) avant l'installation. Fidélité
de la réplique, permissions, isolation réseau et tests pris en charge doivent être
vérifiés pour chaque pilote.

## Le fonctionnement, en un paragraphe

Une organisation cliente est intégrée (onboarding) et reçoit un **token de
déploiement** affiché une seule fois. Un **Agent** (Rust) est installé sur son
infrastructure ; il s'enregistre via l'**API Gateway** (Go), puis diffuse la
topologie et des heartbeats. Depuis le **Dashboard** (React), un opérateur lance
un scan. Le **Brain** (Python) orchestre le scan sous forme de workflow
**Temporal** durable : il demande au **Worker Deployer** de construire une
réplique sandbox, exécute le **Worker Pentest** et l'**Agent Crew** (CrewAI)
contre elle, persiste vulnérabilités et preuves, stocke un graphe de topologie
dans **Neo4j** et génère un rapport PDF. Les vulnérabilités confirmées peuvent
être transmises au **Worker Fixer** pour des propositions de remédiation. Tout
est cloisonné au tenant du client et mesuré via un ledger de tokens.

```mermaid
flowchart LR
    Operateur([Opérateur]) --> Dashboard
    Dashboard -- "REST / SSE" --> Gateway[API Gateway]
    Agent[Agent Aegis] -- "REST + upload présigné" --> Gateway
    Gateway -- "gRPC / mTLS" --> Brain
    Brain --> Temporal
    Temporal --> Workers[Workers + Agent Crew]
    Workers --> Sandbox[(Sandbox jumeau numérique)]
    Brain --> Stores[(Postgres · Neo4j · Redis · Stockage objet)]
```

## Contexte du projet

Aegis AI est un **EIP (Epitech Innovative Project)**, identifié `AEGIS-CORE-2026`.
C'est un système polyglotte multi-dépôts (Go, Python, Rust, TypeScript) déployé
sur Kubernetes avec un pipeline GitOps.

## Où aller ensuite

| Vous voulez…                                     | Lire                                                          |
| ------------------------------------------------ | ------------------------------------------------------------- |
| Comprendre la carte complète des composants      | [Architecture système](./system-architecture.md)              |
| Suivre un scan du clic au rapport                | [Cycle de vie de bout en bout](./lifecycle.md)                |
| Savoir quel dépôt fait quoi                      | [Dépôts](./repositories.md)                                   |
| Comprendre le modèle de confiance et d'isolation | [Modèle de sécurité](./security-model.md)                     |
| Chercher un terme                                | [Glossaire](./glossary.md)                                    |
| Vérifier ce qui est implémenté aujourd'hui       | [Statut du projet](./project-status.md)                       |
| Déployer la plateforme                           | [Infrastructure · Démarrage](../Infra/getting-started.md)     |
| Installer l'agent côté client                    | [Installation de l'agent](../Agent/install-infrastructure.md) |
| Appeler l'API publique                           | [Référence API](/docs/Swagger-API/aegis-ai-gateway-api)       |
