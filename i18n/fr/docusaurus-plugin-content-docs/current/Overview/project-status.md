# Statut du projet

Aegis AI est un **EIP (Epitech Innovative Project)** — `AEGIS-CORE-2026`. Il est
développé comme un MVP pour Kubernetes. Cette page distingue implémentation et
intégrations inachevées ; elle ne certifie pas le déploiement de production actuel.
Date de révision : **6 décembre 2026**.

## Statut des fonctionnalités

| Domaine                           | Statut        | Notes                                                                                                                                     |
| --------------------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Onboarding client                 | Implémenté    | Création atomique entreprise + owner + token de déploiement dans le Brain.                                                                |
| Enregistrement agent              | Implémenté    | Deux phases : token de déploiement → secret agent ; seuls les hashs stockés.                                                              |
| Heartbeat / statut agent          | Implémenté    | `last_seen` alimente le résumé actifs/inactifs du Dashboard.                                                                              |
| Collecte de topologie             | Implémenté    | Upload par URL présignée ; normalisation Worker Ingest ; projection Neo4j.                                                                |
| Scan de sécurité                  | En cours      | Orchestration Temporal fonctionnelle ; sandbox jumeau numérique ; rapports PDF générés.                                                   |
| Agent Crew (CrewAI)               | En cours      | Activité `run_crew_pentest` ; V1 non destructive ; déployé dans le cluster `mvp` avec une image de release épinglée et Ollama in-cluster. |
| Profil entreprise en self-service | Implémenté    | Owner/admin modifient nom, avatar, taille et type de l'organisation depuis le Dashboard (`GET`/`PUT /api/companies/me`).                  |
| Vulnérabilités & preuves          | Implémenté    | Persistées avec loot en JSONB ; reliées dans Neo4j.                                                                                       |
| Remédiation (Fixer)               | En cours      | Génération de propositions ; style PR, non destructif.                                                                                    |
| Facturation (ledger tokens)       | Implémenté    | Solde et ledger par entreprise.                                                                                                           |
| Mises à jour temps réel (SSE)     | Implémenté    | Flux de scan et flux d'équipe admin.                                                                                                      |
| Multi-tenancy & RBAC              | Implémenté    | Cloisonnement `company_id` ; rôles client et plateforme. La couverture inter-tenants reste à vérifier.                                    |
| mTLS interne                      | Partiel       | Le client Gateway exige TLS ; Brain vérifie les clients si TLS est activé. Non généralisé à tous les services internes.                   |
| Déploiement GitOps                | Implémenté    | App-of-Apps Argo CD pour l'environnement `mvp`.                                                                                           |
| Autoscaling (KEDA)                | Prévu/partiel | Charges candidates identifiées : workers pentest, ingest, deployer, fixer.                                                                |

## Priorités connues

- **Périmètre pilote** — valider le scan complet sur l'environnement cible avant
  de promettre une couverture ou une fidélité de réplique.
- **Remédiation** — terminer les intégrations Git/scanner et le parcours de
  validation ; le code correctif SQLi/PR n'est pas un service de correction automatique généraliste.
- **Limites commerciales** — le ledger existe, mais les limites annoncées
  d'environnements et d'utilisateurs doivent être appliquées dans le produit avant l'ouverture des abonnements payants.

1. **Migrations de schéma** — passer de `Base.metadata.create_all` à Alembic pour
   une évolution de schéma sûre (Alembic est déjà présent dans le dépôt Brain).
2. **mTLS complet** — imposer la validation stricte des certificats client pour
   tout le trafic inter-services en production.
3. **Tests d'intégration de bout en bout** — simuler un cycle de vie d'agent
   complet, de l'enregistrement à l'upload du rapport.
4. **Monitoring** — Prometheus/Grafana pour la latence gRPC interne et la santé
   des workers.

## Environnements

| Environnement | Objectif                   | Point d'entrée                               |
| ------------- | -------------------------- | -------------------------------------------- |
| `local-dev`   | Stack Docker Compose       | `Aegis-AI-Infra/local-dev/docker compose up` |
| `mvp`         | MVP Kubernetes via Argo CD | `Aegis-AI-Infra/scripts/setup-env.sh mvp`    |

> Le statut reflète la phase de durcissement de la plateforme documentée dans
> `Aegis-AI-Documentation/AUDIT_TECHNIQUE.md`. Les pages par service font
> autorité pour le détail d'implémentation.
