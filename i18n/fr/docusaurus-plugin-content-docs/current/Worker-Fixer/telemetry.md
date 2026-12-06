# Télémétrie du worker Fixer

Il n'existe aujourd'hui ni exportateur de télémétrie ni persistance d'audit cryptographique. La bibliothèque renvoie des chaînes de log (branche, nombre de fichiers corrigés, résultat de validation et de pull request).

## Exigences pour une future intégration

- identifiants du job de remédiation et de la vulnérabilité ;
- nom de la règle de remédiation et nombre de patchs générés ;
- résultat de validation ;
- classe d'erreur du fournisseur externe lorsqu'un fournisseur Git est utilisé.

Toute remédiation acceptée devrait être traçable depuis l'action de l'utilisateur jusqu'au changement généré et au statut final. Cette traçabilité reste à construire lors de l'intégration du worker.
