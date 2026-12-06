# Données opérationnelles du Dashboard

Le Dashboard affiche l'état du backend plutôt qu'un service analytique générique
distinct. Les vues disponibles dépendent du rôle authentifié.

| Vue                       | Source / comportement                                                           |
| ------------------------- | ------------------------------------------------------------------------------- |
| Agents                    | `GET /api/agents/status` ; résumé chargé au montage, pas après chaque heartbeat |
| Scans                     | API de liste/détail, flux SSE et polling toutes les 2,5 secondes                |
| Vulnérabilités et preuves | API de vulnérabilités des scans et de preuves                                   |
| Topologie                 | API de graphe et flux d'événements de topologie                                 |
| Rapports                  | Endpoint de téléchargement PDF                                                  |
| Facturation               | Solde, ledger et statistiques de consommation                                   |
| Administration            | Gestion des utilisateurs/entreprises et entrées d'audit enregistrées            |

Le SSE met à jour l'état local des hooks ; ne présumez ni une synchronisation
continue d'un store global de scans Zustand, ni un flux arbitraire de logs workers.
Rechargez le résumé des agents pour actualiser compteurs et dernières remontées.

## Risque de journalisation actuel

Les hooks de flux de scans inspectés ajoutent le JWT d'accès à l'URL EventSource
et journalisent cette URL sans garde réservée au développement. Considérez les
exports de console et logs d'accès/proxy comme potentiellement sensibles. Le
stockage du token en mémoire ne supprime pas cette voie de divulgation distincte.

N'incluez jamais cookies de rafraîchissement, tokens de déploiement, secrets agent
ou query strings non masquées dans les exports de support. C'est une règle
d'exploitation, pas une garantie que le code retire déjà toute valeur sensible.

## Affichage des correctifs

La révision `main` récupérée ajoute le champ de vulnérabilité facultatif
`remediation` et son affichage conditionnel dans le panneau de détail. Afficher
une proposition ne signifie ni appliquer automatiquement un correctif, ni
approuver une fusion, ni disposer d'un workflow de remédiation complet.
