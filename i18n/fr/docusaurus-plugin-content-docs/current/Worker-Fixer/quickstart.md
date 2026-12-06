# Quickstart du worker Fixer

Le Fixer est un prototype de bibliothèque. Ses tests valident la bibliothèque ; l'exécutable ne lance pas de worker fonctionnel.

## Développement local

```bash
go test ./...
go run ./cmd/fixer
```

`go run ./cmd/fixer` affiche un texte de démarrage puis s'arrête.

## Build du conteneur

```bash
docker build -t aegis-worker-fixer .
```

## Intégration restante

- Enregistrer la remédiation comme activité Temporal.
- Fournir un scanner concret pour la validation.
- Fournir les identifiants de dépôt et l'authentification de clonage.
- Ajouter l'orchestration depuis Brain, l'approbation étant gérée hors du worker.

Ajoutez des tests unitaires pour chaque règle de remédiation, gardez une sortie structurée et renvoyez des erreurs exploitables plutôt que de paniquer.
