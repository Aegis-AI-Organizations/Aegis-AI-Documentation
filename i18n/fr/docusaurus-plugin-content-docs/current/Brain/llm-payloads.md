# Assistance LLM pour les payloads

La logique assistée par LLM d'Aegis se trouve dans le worker **Agent Crew** (planification, rapports et texte de remédiation). Les contrôles offensifs déterministes sont dans le worker **Pentest**. Aucun chemin direct de génération de payloads par LLM n'a été trouvé dans le worker Pentest.

Les consignes ci-dessous sont une politique de sécurité pour les opérateurs et les développeurs. Ce n'est **pas** un mécanisme de masquage automatique implémenté dans le code.

## Politique

- N'envoyez ni secrets, ni identifiants client, ni tokens, ni données privées brutes à des fournisseurs de modèles externes.
- N'exécutez les payloads offensifs que dans des workflows de scan sandbox contrôlés.
- Fondez les preuves sur la sortie enregistrée des outils, pas sur des affirmations du modèle.
- Exigez une validation déterministe avant de marquer une vulnérabilité comme confirmée.

## Ce que fait le code

- Le worker Pentest exécute des contrôles déterministes (sondes d'injection SQL et de XSS réfléchi basiques, sqlmap, Nikto, templates Nuclei CVE) et renvoie les résultats dans le résultat de l'activité Temporal. Il n'envoie pas d'objets de preuve.
- Le Crew vérifie que les vulnérabilités proposées correspondent aux sorties d'outils enregistrées, applique des contrôles de périmètre hôte et port, et produit des findings typés avec source, niveau de preuve et texte de remédiation.
- Un repli déterministe de remédiation existe dans Brain ; le texte de remédiation du Crew intervient lorsqu'il est disponible.

Le contexte de prompt autorisé doit rester limité aux métadonnées techniques : type de service, version, classe d'erreur, motifs de statut HTTP et extraits de réponse nettoyés.
