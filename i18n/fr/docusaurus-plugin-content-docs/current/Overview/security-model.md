# Modèle de sécurité

Les contrôles de sécurité d'Aegis AI sont en couches. Aucun contrôle n'est jugé
suffisant seul ; chacun suppose que les autres peuvent échouer.

Cette page décrit des contrôles et prérequis, pas une certification de sécurité.
Le mTLS interne reste partiel ; isolation de la sandbox et traitement des données
doivent être validés dans l'environnement déployé.

## Frontières de confiance

```mermaid
flowchart LR
    subgraph NonFiable["Non fiable"]
        Internet([Internet])
    end
    subgraph Public["Public (TLS)"]
        Landing
        Dashboard
        Gateway[API Gateway]
    end
    subgraph Interne["Interne (authentification et politiques propres aux services)"]
        Brain
        Temporal
        Workers
        DBs[(Magasins de données)]
    end
    subgraph Sandbox["Sandbox éphémère (runtime selon déploiement)"]
        Twin[(Jumeau numérique)]
    end
    Internet --> Landing & Dashboard
    Dashboard --> Gateway
    Gateway --> Brain
    Brain --> Temporal --> Workers
    Brain --> DBs
    Workers --> Twin
```

## Identité et authentification

| Acteur                 | Identifiant                          | Durée de vie / traitement                                                                                                        |
| ---------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| Opérateur (user)       | Access token JWT                     | Courte durée, conservé en mémoire dans le frontend.                                                                              |
| Session opérateur      | Refresh token                        | Cookie HTTP-only, tourné à chaque refresh, révocable côté serveur.                                                               |
| Agent (enregistrement) | Token de déploiement `ag_<43+ car.>` | Par entreprise, affiché une fois, réutilisable jusqu'à rotation/révocation ; hash SHA-256 stocké.                                |
| Agent (runtime)        | Secret agent                         | Par agent ; haché bcrypt côté serveur ; renvoyé une fois à l'enregistrement.                                                     |
| Gateway → Brain        | Certificat client mTLS               | Requis par le client Gateway. Brain vérifie les certificats client si TLS est activé ; valider montages et configuration réelle. |
| Token interne          | Vérification `InternalAuthService`   | Whitelist d'intercepteur gRPC pour les contrôles machine à machine.                                                              |

Tourner ou révoquer un token de déploiement ne **déconnecte pas** les agents déjà
enregistrés — ils continuent avec leur propre secret agent.

## Autorisation (RBAC)

Les rôles sont synchronisés entre le Brain et la Gateway :

| Rôle             | Côté       | Portée typique                        |
| ---------------- | ---------- | ------------------------------------- |
| `superadmin`     | Plateforme | Administration de toute la plateforme |
| `admin`          | Plateforme | Administration côté Aegis             |
| `billing_aegis`  | Plateforme | Opérations de facturation plateforme  |
| `technicien`     | Plateforme | Opérations de support technique       |
| `support`        | Plateforme | Support et assistance client          |
| `commercial`     | Plateforme | Opérations commerciales / comptes     |
| `owner`          | Client     | Owner de l'organisation cliente       |
| `billing_client` | Client     | Accès facturation client              |
| `operateur`      | Client     | Opérateur technique client            |
| `viewer`         | Client     | Accès client en lecture seule         |

Les rôles client doivent accéder uniquement aux scans et agents de leur
entreprise ; les routes plateforme élevées exigent des scopes explicites.
Ces règles nécessitent des tests par route et entre tenants.

## Multi-tenancy

- Chaque ressource rattachée à un tenant porte un `company_id` : utilisateurs,
  agents et tokens, scans, vulnérabilités, preuves, rapports, entrées de
  facturation, audit logs.
- Le Brain doit appliquer les filtres tenant aux lectures et mutations, même si
  la Gateway a authentifié l'appelant : l'authentification n'est pas le cloisonnement.
- Les requêtes Neo4j qui matérialisent des données de graphe pour l'UI, les
  rapports ou les workers sont contraintes par le contexte entreprise.

## Isolation réseau et runtime

- Politiques réseau **default-deny** quand c'est praticable ; les namespaces de
  workers ne peuvent pas atteindre des services plateforme non liés ; les bases de
  données n'acceptent que les charges attendues.
- Les workers s'exécutent **non-root**, système de fichiers racine en lecture
  seule quand c'est possible, capabilities Linux retirées, limites de ressources,
  service accounts restreints.
- Les workers de sécurité peuvent s'exécuter sous la runtime class **gVisor
  (`runsc`)** dans des namespaces `aegis-war-room-*`.
- Le HTTPS public est déclaré via un tunnel Cloudflare vers un reverse proxy Nginx
  d'edge qui route directement vers les services.

## Sûreté des actions offensives

- Le trafic offensif doit cibler le **jumeau numérique provisionné par le
  Deployer**, pas la production du client. Vérifiez validation des endpoints et
  politiques de sortie ; un namespace seul n'est pas une frontière de sécurité.
- L'Agent Crew est **non destructif en V1** : les actions autorisées sont HTTP
  read-only (`GET`/`HEAD`/`OPTIONS`), sondes de reachability TCP, analyse
  headers/réponses et génération de texte de patch. Modifier la sandbox, exécuter
  des commandes dans les pods cibles, écrire des ressources Kubernetes, appliquer
  des patchs et pousser des changements Git sont interdits ; le worker échoue
  avant tout appel modèle si les `constraints` le demandent.
- Une vulnérabilité n'est marquée **confirmée** qu'après validation déterministe,
  pas sur les affirmations du modèle. La preuve vient du worker, pas du modèle.

## Gestion des secrets et des données

- Stockez les secrets dans un gestionnaire adapté, pas dans Git ou des ConfigMaps.
  Les Secrets Kubernetes nécessitent encore un RBAC et un chiffrement appropriés.
- Excluez tokens de déploiement et secrets agent de la télémétrie, des logs et des exports de support.
- Vérifiez construction des prompts, masquage et endpoint du modèle avant l'envoi
  de métadonnées client. Une configuration Ollama interne ne prouve pas l'absence
  de fournisseur externe dans tous les déploiements.
- Traitez les preuves comme des entrées non fiables et vérifiez leur échappement dans les rapports et l'UI.

## Permissions de l'agent

La découverte dépend des permissions disponibles. L'installeur Linux ajoute le
compte de service au groupe Docker lorsqu'il existe. Le chart Helm utilise
`hostNetwork`, `hostPID`, le socket Docker et un stockage hôte pour l'état.
L'API Docker peut donner un contrôle de l'hôte même avec un montage du socket en
lecture seule. Faites approuver ces droits avant l'installation ; voir
[Installation de l'agent](../Agent/install-infrastructure.md).

## Auditabilité

Les actions d'administration et de gestion de tokens sensibles écrivent des
entrées d'audit incluant l'acteur et le contexte entreprise, disponibles via
`GET /api/admin/audit-logs`.
