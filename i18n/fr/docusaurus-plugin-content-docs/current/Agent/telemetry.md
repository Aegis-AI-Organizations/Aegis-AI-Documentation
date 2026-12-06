# Collecte et télémétrie de l'agent

L'agent collecte la topologie et des informations d'exécution de l'hôte, des
conteneurs et des API Kubernetes accessibles. Vérifiez le périmètre avant un
pilote : « topologie » ne signifie pas uniquement des adresses IP.

## Informations collectées

| Source            | Informations susceptibles d'être collectées                                                           |
| ----------------- | ----------------------------------------------------------------------------------------------------- |
| Hôte et processus | Informations système, processus, arguments et utilisateurs                                            |
| Runtime conteneur | Images, variables d'environnement, labels, réseaux, ports et configuration de sécurité                |
| Réseau            | Hôtes, services et routes découverts                                                                  |
| Kubernetes        | Inventaire accessible à l'identité configurée ; l'installation seule ne donne pas les permissions API |
| Bases de données  | Métadonnées de connexion et informations de schémas/tables/colonnes si l'introspection active réussit |

La découverte peut dériver des identifiants depuis l'environnement brut des
applications et se connecter à PostgreSQL/MySQL. L'introspection PostgreSQL utilise
actuellement `NoTls`. La collecte n'est donc pas purement passive : faites approuver
les accès aux bases et le périmètre réseau.

## Archives d'images

Sauf si `AEGIS_EXPORT_LOCAL_IMAGES=false`, la découverte tente d'exporter certaines
images considérées comme locales via `docker save` et d'envoyer leurs archives.
La sélection est heuristique, pas une sauvegarde de toutes les images. L'export
nécessite le CLI Docker et les accès adaptés ; l'image scratch actuelle ne contient
pas ce CLI.

L'export intervient avant le masquage de la topologie. Ne considérez **pas** ces
archives comme assainies : une image peut contenir données, identifiants intégrés
et code privé. Vérifiez ou désactivez ce comportement avant une collecte réelle.

## Fréquence et livraison

- Les heartbeats s'exécutent normalement toutes les 30 secondes.
- La découverte s'exécute normalement toutes les 900 secondes, sans renvoyer les payloads inchangés.
- Un endpoint local permet de demander une découverte manuelle.
- Le secret d'exécution authentifie les requêtes Gateway, pas le PUT de stockage.

Séquence de livraison :

1. Enregistrer et conserver `agent_id`/`agent_secret`.
2. Obtenir l'URL d'upload et `object_name` auprès de la Gateway.
3. Envoyer le payload en PUT vers l'URL de stockage présignée.
4. Notifier la Gateway avec `status: UPLOAD_COMPLETE` et `payload_key: object_name`.
5. Brain démarre le workflow d'ingestion ; déposer l'objet seul ne suffit pas.

## Masquage, santé et limites

Des filtres existent pour les données de topologie, sans prouver que chaque
argument de processus, valeur d'environnement ou payload peut être exporté sans
risque. Examinez les payloads avec des données synthétiques ; excluez tokens,
secrets et URL présignées des logs et tickets de support.

Le handler de santé local vérifie une dépendance HTTP Ingest. Il peut renvoyer 503
alors que le processus agent fonctionne ; il ne prouve ni l'enregistrement Gateway,
ni l'ingestion. Voir [installation](./install-infrastructure.md) et
[comportement API](./api.md).
