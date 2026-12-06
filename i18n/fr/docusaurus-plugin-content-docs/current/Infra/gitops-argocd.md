# GitOps & Argo CD

Le cluster Aegis est déployé en **GitOps** : Argo CD réconcilie en continu le
cluster vers l'état déclaré dans `Aegis-AI-Infra`. Tout changement fusionné sur la
ref suivie est synchronisé automatiquement.

## App-of-Apps

Une unique **application racine** possède l'environnement et crée une application
enfant par service et par composant d'infrastructure partagé.

```mermaid
flowchart TD
    Root["App racine (root-app-mvp.yaml)"] --> GW[api-gateway]
    Root --> Brain[brain]
    Root --> Dash[dashboard]
    Root --> Pen[pentest-worker]
    Root --> Ing[ingest-worker]
    Root --> Crew[crewai-worker]
    Root --> Infra["infrastructure : cert-manager, keda, redis, neo4j, temporal, cloudflared, ..."]
```

## Structure du dépôt

```text
kubernetes/
  bootstrap/
    root-app-mvp.yaml        # Application racine Argo CD pour l'environnement MVP
  charts/
    aegis-service/           # Chart Helm universel utilisé par chaque service
  envs/
    mvp/
      api-gateway/           # application.yaml + values.yaml
      brain/
      dashboard/
      pentest-worker/
      ingest-worker/
      crewai-worker/          # Image de release Agent Crew épinglée
      infrastructure/
        cert-manager/        # TLS / mTLS automatisés
        keda/                # Autoscaling événementiel
        ...
scripts/
  setup-env.sh               # Amorce un environnement complet
  generate-brain-certs.sh    # Génération de certificats mTLS
  teardown-env.sh            # Nettoyage du cluster
```

Chaque dossier de service first-party contient un `application.yaml` Argo CD et un `values.yaml` ; l'infrastructure partagée utilise aussi des charts et manifests amont. La configuration non secrète est versionnée dans `values.yaml` ; les valeurs secrètes ne doivent pas être commitées. Une Application pour le worker Deployer ainsi que des racines de développement kind (`dev`) et de production existent aussi.

## Stack technique

| Composant          | Technologie                   | Version                                                            |
| ------------------ | ----------------------------- | ------------------------------------------------------------------ |
| Orchestration      | Kubernetes                    | image de nœud kind `v1.30.4` en dev ; vérifier les autres versions |
| GitOps             | Argo CD                       | stable                                                             |
| Autoscaling        | KEDA                          | chart `2.19.0`                                                     |
| Certificats        | cert-manager                  | 1.x                                                                |
| Routage d'edge     | Proxy edge Cloudflare (Nginx) | déclaré dans les manifests `cloudflared`                           |
| Moteur de workflow | Temporal                      | chart `0.74.0`                                                     |
| Base de données    | PostgreSQL (Bitnami)          | 16                                                                 |
| Runtime sandbox    | gVisor (`runsc`), optionnel   | namespaces `aegis-war-room-*`                                      |

## Amorcer l'environnement MVP

```bash
# Depuis la racine du dépôt Aegis-AI-Infra
# Bootstrap large et mutant (certificats, contrôleurs, état de synchronisation,
# étapes de schéma et de seed), pas un simple rafraîchissement.
./scripts/setup-env.sh mvp

# Accéder à l'UI Argo CD
kubectl port-forward svc/argocd-server -n argocd 8080:443
# → https://localhost:8080  (user : admin)

# Récupérer le mot de passe admin initial
kubectl -n argocd get secret argocd-initial-admin-secret \
  -o jsonpath="{.data.password}" | base64 -d && echo
```

L'accès HTTPS public au MVP passe par un **tunnel Cloudflare** (`cloudflared`)
vers le reverse proxy Nginx d'edge in-cluster, qui route directement vers les services ; la configuration déclarée ne comporte pas de saut séparé par un ingress controller. Le bootstrap de production a une garde de contexte explicite et une confirmation. Les racines MVP et production décrivent la même Application Argo : ne les appliquez pas comme deux installations indépendantes.

## Opérations courantes

```bash
kubectl get applications -n argocd
kubectl get pods -n aegis-system
kubectl logs -n aegis-system deploy/api-gateway-mvp
```

## Règles de fonctionnement

- Git est la source de vérité ; ne pas faire de `kubectl apply` à la main dans les
  environnements gérés par Argo CD.
- Garder les secrets dans des secrets Kubernetes, peuplés par
  `scripts/setup-env.sh` depuis un `.env` local, non commité.
- L'auto-sync décrit une réconciliation configurée, pas un comportement live vérifié ni un déploiement immédiat. L'image du worker CrewAI déclarée dans `main` est `v2.0.86` ; c'est une configuration, pas la preuve de ce qui est déployé.
- Privilégier des changements additifs à `values.yaml` ; revoir les changements
  cassants sur les services dépendants.
