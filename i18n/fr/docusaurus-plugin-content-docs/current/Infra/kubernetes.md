# Déploiement Kubernetes

Le déploiement Kubernetes utilise des manifests spécifiques à chaque environnement et un chart réutilisable `aegis-service`.

## Organisation du dépôt

```text
kubernetes/
  bootstrap/
  charts/aegis-service/
  envs/mvp/
```

## Opérations courantes

```bash
kubectl get applications -n argocd
kubectl get pods -n aegis-system
kubectl logs -n aegis-system deploy/api-gateway-mvp
```

Pour l'environnement de développement kind, utilisez le namespace `aegis-dev` et le déploiement `api-gateway-dev`.

## Configuration des services

La convention `application.yaml` plus `values.yaml` s'applique aux dossiers de services first-party ; les composants d'infrastructure partagés utilisent aussi des charts et manifests amont. Gardez la configuration non secrète dans les valeurs et ne commitez jamais de valeurs secrètes.

L'overlay de production réutilise les identités de ressources du MVP. Les manifests racine MVP et production décrivent volontairement la **même Application Argo CD** : n'appliquez jamais des racines concurrentes comme des installations indépendantes.

## Vérifications de disponibilité

C'est une procédure d'opérateur, pas une couverture de sondes implémentée (les sondes génériques sont désactivées par défaut et les workers les désactivent) :

- `/health` de la Gateway répond avec succès.
- Le Dashboard sert ses assets statiques.
- L'endpoint gRPC de Brain est joignable depuis la Gateway.
- Redis, Neo4j, Temporal et le stockage objet sont sains.
- Les workers peuvent démarrer et remonter leur statut.
