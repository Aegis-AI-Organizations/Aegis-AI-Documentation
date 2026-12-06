# Quickstart Proto

## Prérequis et génération

Installez Buf. Les plugins distants nécessitent un accès réseau. Depuis le dépôt proto :

```bash
buf lint
buf build
buf generate
```

Les sorties vont dans `gen/go` et `gen/python`. Le plugin protobuf Python est épinglé à `v29.3` et le plugin gRPC Python à `v1.70.0` ; les déclarations du plugin Go ne sont pas épinglées.

Les fichiers générés sont consommés par `Aegis-AI-Api-Gateway` (clients Go) et `Aegis-AI-Brain` (services Python). La génération locale n'est pas identique à celle de la CI, qui post-traite et copie la sortie.

## Workflow de changement

1. Modifier la définition `.proto`.
2. Régénérer les stubs et relire le diff généré par rapport aux chemins réellement importés par les consommateurs.
3. Mettre à jour ensemble les handlers Gateway et les services Brain.
4. Mettre à jour `openapi.yaml` lorsque le contrat est exposé en REST. Une modification du proto ne met à jour ni REST, ni la gestion des métadonnées d'autorisation, ni le comportement à l'exécution.
5. Ajouter ou mettre à jour les tests des deux consommateurs.

## Checklist de revue

- Les numéros de champ sont stables ; réservez les numéros et noms retirés.
- Les valeurs par défaut proto3 diffèrent de la présence d'un champ : « tout nouveau champ est facultatif » est imprécis, choisissez donc des valeurs par défaut sûres.
- La sémantique des erreurs est documentée.
- Les exigences de métadonnées tenant et authentification sont claires.

## Les contrôles ne sont pas une application stricte

L'action de détection des changements cassants s'exécute avec `continue-on-error: true`, et `buf.yaml` ignore `RPC_NO_DELETE`, `MESSAGE_NO_DELETE`, `FIELD_SAME_TYPE` et `FIELD_SAME_CARDINALITY`. Une pipeline verte ne garantit pas un contrat compatible.

## Contrat de preuve structuré

Le dépôt propriétaire documente le contrat de preuve structuré (anglais et français). Le contrat de `main` ajoute `Vulnerability.remediation = 11` à côté de `source` et `proof_level`. C'est un champ de contrat : le support côté consommateurs n'a pas été vérifié de bout en bout.
