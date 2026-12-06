# Démarrage de l'infrastructure

L'infrastructure Aegis est déclarée autour de Kubernetes, des manifests d'applications Argo CD, de services de plateforme partagés et de valeurs Helm par service. Le dépôt propose plusieurs environnements : Docker Compose, kind (`dev-core`, `dev-full`), le MVP et un overlay de production.

## Développement local avec Docker Compose

Préparez la stack avant de la lancer :

1. Copiez `local-dev/.env.example` vers `local-dev/.env` et renseignez-le.
2. Exécutez `local-dev/generate-mtls-certs.sh`.
3. Disposez des dépôts applicatifs voisins : le fichier Compose les construit et les monte, et des overrides locaux peuvent changer leurs emplacements.

```bash
cd Aegis-AI-Infra/local-dev
docker compose up
```

La stack Compose inclut par défaut un Cloudflare Tunnel. Veillez à ce que les environnements local et Kubernetes ne se disputent pas les mêmes routes publiques.

Points d'entrée déclarés : Dashboard `3000`, Gateway `8080`, Mailpit `8025`, Temporal UI `8233`, console MinIO `9001`, Neo4j `7474`.

## Kubernetes local avec kind

```bash
make dev-create
make dev-build
make dev-deploy

# Profil étendu
make dev-build PROFILE=dev-full
make dev-deploy PROFILE=dev-full
```

`dev-full` exclut volontairement Cloudflare, la RuntimeClass gVisor, cert-manager et mTLS, ainsi que les domaines de production. Ces cibles ont été relues, pas exécutées.

## Organisation Kubernetes du MVP

```text
kubernetes/envs/mvp/
```

Groupes principaux : `api-gateway`, `brain`, `dashboard`, `landing`, `pentest-worker`, `ingest-worker`, `deployer-worker`, `crewai-worker`, PostgreSQL, MinIO, et services partagés comme Redis, Neo4j, ClickHouse, Temporal, cert-manager et cloudflared.

## Checklist de déploiement

1. Configurer les secrets et les valeurs d'environnement.
2. Installer les contrôleurs d'infrastructure.
3. Appliquer l'application Argo CD racine.
4. Vérifier la santé des services.
5. Connecter le premier agent Aegis depuis le guide du Dashboard.

La présence des ressources n'établit ni l'autorisation, ni le TLS, ni l'import des images, ni l'exécution des workflows, ni le routage externe : vérifiez chacun d'eux.
