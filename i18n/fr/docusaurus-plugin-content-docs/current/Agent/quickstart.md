# Quickstart | Agent Aegis

L'agent Aegis est une sonde Rust légère installée dans l'infrastructure cliente. Il s'enregistre auprès de l'API Gateway, stocke localement son secret opérationnel, envoie des heartbeats et téléverse les payloads de topologie via des URL de stockage présignées.

## Prérequis

1. Un accès owner ou admin au Dashboard Aegis.
2. Un token de déploiement valide au format `ag_<43+ caractères URL-safe>`.
3. Un accès HTTPS sortant depuis l'hôte vers la Gateway.

## Installer

Consultez [Installation de l'agent](./install-infrastructure.md) pour les commandes
Docker, systemd et Helm maintenues. Vérifiez les permissions et la persistance
nécessaires à la méthode choisie avant le lancement.

Le token de déploiement sert uniquement au premier enregistrement. La Gateway retourne ensuite un `agent_id` et un `agent_secret`; l'agent utilise ce secret pour les heartbeats et les URL d'upload.

## Vérifier l'agent

Dans le Dashboard, ouvrez le tableau de bord sécurité et consultez le panneau d'état des agents :

- `Agents déployés` doit augmenter après l'enregistrement.
- `Actifs` doit augmenter après le premier heartbeat.
- Rechargez/remontez le panneau pour actualiser `Dernière remontée` et les compteurs ; le résumé charge actuellement au montage.

Pour un agent natif exécuté sur cet hôte, vérifiez l'endpoint de santé local :

```bash
curl http://127.0.0.1:8081/health
```

L'exemple Docker minimal ne publie pas ce port : la boucle locale du conteneur
n'est pas celle de l'hôte. Utilisez les logs du conteneur et le statut du Dashboard.
La santé peut renvoyer 503 si sa dépendance Ingest est indisponible, même lorsque
le processus fonctionne. Elle ne prouve ni l'enregistrement Gateway, ni le succès des uploads.

## Développement local

N'autorisez HTTP que pour les environnements locaux :

```bash
export GATEWAY_URL="http://localhost:8080"
export DEPLOYMENT_TOKEN="ag_0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefg"
export AGENT_NAME="local-agent-01"
export AGENT_ALLOW_HTTP="true"
cargo run
```

## Sécurité du token

Le token de déploiement est secret et affiché une fois après activation ou rotation.
Gérez-le depuis **Agents**, pas les paramètres. Révoquez/renouvelez un token ayant
fuité avant de déployer de nouveaux agents. Gardez un token valide si des identifiants
d'exécution rejetés imposent un réenregistrement ; il n'est pas consommé par un seul usage.
