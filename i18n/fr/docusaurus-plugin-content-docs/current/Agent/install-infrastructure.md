# Installer et lancer l'agent Aegis sur une infrastructure

Ce guide explique comment connecter un hôte d'infrastructure réel à Aegis avec l'agent Rust.

Utilisez un environnement pilote autorisé. Prérequis : Docker, Linux avec systemd
ou un cluster Kubernetes avec Helm, un compte d'organisation valide et l'accès
réseau. Ces exemples reposent sur le code, pas sur une validation de votre infrastructure.

## 1. Créer ou récupérer le token de déploiement

Depuis le Dashboard :

1. Ouvrez **Agents** dans le Dashboard.
2. Repérez les contrôles du token de déploiement disponibles pour le propriétaire.
3. Lancez une rotation si aucun token valide n'est disponible.
4. Copiez immédiatement le token. Il n'est affiché qu'une seule fois.

Le token doit respecter ce format :

```text
ag_<43+ caractères URL-safe>
```

## 2. Choisir le mode d'installation

Utilisez Docker pour les plateformes conteneurisées et les déploiements rapides. Utilisez systemd pour les hôtes Linux où l'agent doit tourner comme service natif.

### Docker

```bash
docker volume create aegis-agent-state

docker run -d \
  --name aegis-agent \
  --restart unless-stopped \
  --read-only \
  --cap-drop=ALL \
  -e GATEWAY_URL="https://api.aegis-ai.fr" \
  -e DEPLOYMENT_TOKEN="<VOTRE_TOKEN_DE_DEPLOIEMENT>" \
   -e AGENT_NAME="$(hostname)-aegis-agent" \
  -e AGENT_SECRET_FILE_OVERRIDE=/var/lib/aegis-agent/agent_secret.json \
  -v aegis-agent-state:/var/lib/aegis-agent \
  ghcr.io/aegis-ai-organizations/aegis-ai-agent:latest
```

Le volume conserve l'identité d'exécution ; sans chemin explicite, le conteneur en
lecture seule ne peut pas écrire le fichier `.agent_secret` par défaut. Épinglez
une version ou un digest validé pour un déploiement reproductible : `latest` évolue.
Ce conteneur ne voit pas automatiquement tout l'inventaire de l'hôte. Le montage
du socket Docker élargit l'accès et n'est pas inclus dans cet exemple minimal.

### Linux systemd

#### Construction et installation depuis les sources vérifiées

Depuis un checkout vérifié du dépôt `Aegis-AI-Agent`, avec sa toolchain Rust,
compilez le binaire. Lisez `install.sh` avant son exécution en administrateur :

```bash
cargo build --release
cp target/release/aegis-ai-agent .
sudo ./install.sh
```

L'installeur crée un utilisateur de service restreint mais l'ajoute au groupe
Docker lorsqu'il existe. L'API Docker peut donner un contrôle de l'hôte.
Les droits administrateur de l'installation sont distincts de l'identité du service.

Modifiez le fichier existant sans le vider ni remplacer ses autres paramètres :

```bash
sudoedit /etc/aegis-agent/agent.env
sudo chmod 600 /etc/aegis-agent/agent.env
```

Renseignez `GATEWAY_URL`, `DEPLOYMENT_TOKEN` et éventuellement `AGENT_NAME` ;
gardez `HEALTH_BIND_ADDR=127.0.0.1`. Le répertoire de travail systemd conserve
l'identité dans `/var/lib/aegis-agent/.agent_secret`. Démarrez ensuite le service :

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now aegis-agent.service
sudo systemctl status aegis-agent.service
```

### Kubernetes (Helm Chart DaemonSet)

Le chart actuel utilise `hostNetwork`, `hostPID` et les chemins hôte
`/var/run/docker.sock` et `/var/lib/aegis-agent`. Un montage du socket en lecture
seule ne rend **pas** l'API Docker accessible uniquement en lecture. Examinez ces
privilèges et la compatibilité des nœuds ; sans ce socket, le chart nécessite une adaptation.

Déployez l'agent en tant que DaemonSet sur tous les nœuds de calcul de votre cluster à l'aide du chart Helm (situé dans le dépôt de l'agent) :

```bash
# Depuis le dépôt Aegis-AI-Agent, créez un fichier de valeurs privé.
umask 077
${EDITOR:-vi} agent-private-values.yaml
# Renseignez : token: "<VOTRE_TOKEN_DE_DEPLOIEMENT_COMPLET>"
helm template aegis-agent ./chart -f agent-private-values.yaml > /dev/null
helm install aegis-agent ./chart -f agent-private-values.yaml
```

La valeur `token` est obligatoire : collez le token complet avec son préfixe `ag_`
existant, sans en ajouter un second. Ne versionnez ni ce fichier, ni les manifests
rendus contenant des secrets. Les données de release Helm contiennent aussi cette
valeur : restreignez l'accès aux Secrets de release. Le chart utilise `latest` par
défaut ; épinglez `image.tag` à une version vérifiée.

La Gateway expose également `/install.sh` avec injection du token. Un token dans
la query string peut apparaître dans les logs d'accès et le script retourné
contient les identifiants. Ne partagez pas cette URL dans un ticket et ne la
transmettez pas sans vérification à `sudo bash`. Le script généré et celui du dépôt
n'ont pas le même comportement : vérifiez le script exact et le binaire de release.

## 3. Prérequis réseau

L'agent a besoin d'une connectivité sortante vers la Gateway :

| Destination                                        | Protocole | Usage                                                   |
| -------------------------------------------------- | --------- | ------------------------------------------------------- |
| `https://api.aegis-ai.fr`                          | HTTPS     | Enregistrement, heartbeats, récupération d'URL d'upload |
| URL de stockage présignée retournée par la Gateway | HTTPS PUT | Upload de topologie et de télémétrie                    |

Le serveur de santé local écoute sur `127.0.0.1:8081` par défaut. Ne l'exposez à distance que derrière vos propres contrôles réseau.

La santé sonde aussi `INGEST_HEALTH_URL`, ou par défaut
`http://INGEST_HOST:INGEST_PORT/healthz`. L'échec de cette dépendance produit un
HTTP 503 sans prouver l'arrêt du processus. N'exposez pas publiquement des services
internes de la plateforme uniquement pour satisfaire ce contrôle.

La découverte peut se connecter activement à PostgreSQL/MySQL avec des identifiants
dérivés de l'environnement. Elle tente aussi certains exports d'images sauf si
`AEGIS_EXPORT_LOCAL_IMAGES=false` ; les archives ne bénéficient pas du masquage
de topologie. Vérifiez le [périmètre de collecte](./telemetry.md) avant l'installation réelle.

## 4. Configuration d'exécution

| Variable                      | Obligatoire              | Description                                                                                |
| ----------------------------- | ------------------------ | ------------------------------------------------------------------------------------------ |
| `GATEWAY_URL`                 | Non                      | URL de la Gateway. Par défaut : `https://api.aegis-ai.fr`.                                 |
| `DEPLOYMENT_TOKEN`            | Oui au premier lancement | Token d'enregistrement de l'entreprise, réutilisable jusqu'à rotation/révocation.          |
| `AGENT_NAME`                  | Non                      | Nom lisible affiché dans Aegis. Par défaut : `rust-agent-01`.                              |
| `AGENT_ALLOW_HTTP`            | Local uniquement         | À mettre à `true` uniquement en développement local HTTP.                                  |
| `AGENT_SECRET_FILE_OVERRIDE`  | Non                      | Chemin personnalisé pour persister `agent_id` et `agent_secret`.                           |
| `HEALTH_BIND_ADDR`            | Non                      | Adresse d'écoute du endpoint de santé. Par défaut : localhost.                             |
| `HEALTH_PORT`                 | Non                      | Port du endpoint de santé. Par défaut : `8081`.                                            |
| `INGEST_HEALTH_URL`           | Non                      | URL HTTP de la sonde de dépendance utilisée par la santé locale.                           |
| `INGEST_HOST` / `INGEST_PORT` | Non                      | Repli de la sonde, par défaut `localhost` / `7233`.                                        |
| `AEGIS_EXPORT_LOCAL_IMAGES`   | Non                      | Valeur exacte `false` pour désactiver les tentatives d'export d'archives d'images locales. |

## 5. Flux d'enregistrement

Au premier démarrage, l'agent appelle :

```http
POST /api/agents/register
Authorization: Bearer <DEPLOYMENT_TOKEN>
Content-Type: application/json

{
  "token": "<DEPLOYMENT_TOKEN>",
  "name": "mon-hote-production"
}
```

La Gateway retourne `agent_id` et `agent_secret`. L'agent les stocke localement et utilise le secret pour :

- `POST /api/agents/{agent_id}/status`
- `GET /api/agents/{agent_id}/upload-url?filename=<nom>`

## 6. Vérification dans le Dashboard

Ouvrez le Dashboard. Tant qu'aucun agent n'existe, le panneau d'état des agents affiche un bouton vers ce guide. Après le démarrage de l'agent :

1. `Agents déployés` doit être au moins à `1`.
2. `Actifs` doit être au moins à `1`.
3. Rechargez/remontez le panneau pour actualiser les compteurs et `Dernière remontée` ; le résumé actuel charge au montage.

Utilisez un nom stable distinct pour chaque hôte. Réenregistrer le même nom dans
la même entreprise remplace son secret d'exécution. Conservez le répertoire d'état :
des identifiants perdus ou rejetés peuvent imposer un réenregistrement avec un token valide.

Si le statut ne change pas, consultez les logs du service :

```bash
docker logs aegis-agent
# ou
sudo journalctl -u aegis-agent.service -f
```
