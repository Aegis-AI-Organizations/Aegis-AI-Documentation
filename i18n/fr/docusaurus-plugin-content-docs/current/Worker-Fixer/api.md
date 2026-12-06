# API du worker Fixer

Le Fixer est actuellement une **bibliothèque et un prototype** Go, pas un worker Temporal déployé. Il n'expose pas d'API REST et n'enregistre aucune activité Temporal : `cmd/fixer` affiche seulement des messages de démarrage.

## Ce qui existe

Une fonction de remédiation prend un dépôt et une vulnérabilité, et peut le cloner, appliquer un patch, le valider, committer et pousser, puis ouvrir une pull request ou merge request (des fournisseurs GitHub et GitLab existent). Elle renvoie un résultat comme `pr_opened` ou `failed_validation`, avec la branche, l'URL de la pull request et des logs.

Seuls deux motifs de remplacement SQL précis sont gérés. Le scanner utilisé pour la validation est une interface injectée ; aucune implémentation n'est fournie.

## Non implémenté

Il n'y a ni API propose/status/discard, ni identifiants de proposition ou états `pending`/`ready`, ni champ tenant, ni drapeaux `allow_patch_apply` ou `allow_pr_create`. Le raccordement Temporal, un scanner concret, les identifiants de dépôt et l'orchestration restent à construire.

## Sécurité

Préférez la remédiation par pull request à la mutation directe, gardez les secrets hors des patchs et des logs, et validez les changements avant de les présenter. L'implémentation clone dans des répertoires temporaires : ne supposez pas que les secrets ne touchent jamais le disque.
