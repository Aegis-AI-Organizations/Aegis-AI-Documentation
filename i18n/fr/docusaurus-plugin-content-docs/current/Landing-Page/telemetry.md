# Attribution du site public

Le site met en œuvre une attribution d'acquisition distincte du Dashboard
authentifié. Il ne constitue pas un enregistrement générique de toutes les actions
des visiteurs.

## Événements implémentés

- `attributed_page_view` : vue de page avec attribution UTM.
- `pilot_cta_click` : clic sur un CTA pilote suivi, avec attribution.

Les cinq clés sont `utm_source`, `utm_medium`, `utm_campaign`, `utm_term` et
`utm_content`. Les valeurs sont assainies et limitées à 160 caractères.
L'attribution est conservée dans sessionStorage ; les vues sont dédupliquées par
chemin/attribution pendant la session. L'envoi utilise `sendBeacon`, avec repli fetch.

## Payload et stockage

Un événement peut contenir chemin **et query string**, langue, cible, nom d'hôte
référent et valeurs UTM. Ne placez donc aucun identifiant ou secret dans des
paramètres d'URL arbitraires ; le nettoyage UTM ne masque pas toute la query string.

Le serveur valide les événements et les stocke dans la collection Payload
`attribution-events`, dont l'accès est réservé à l'administration. Les
candidatures peuvent également conserver l'attribution avec leurs champs personnels.

La vue `/admin/analytics` présente acquisition et conversion par clic. La
conversion pilote correspond à des clics CTA, **pas nécessairement à des
candidatures terminées**.

## Limites

Aucun suivi générique des clics documentaires ou de la version de build n'a été
établi comme fonctionnalité implémentée. Ne les présentez pas comme des données collectées.

Information des personnes, conservation, consentement, sauvegardes et suppression
doivent correspondre au déploiement réel. N'envoyez ni JWT Dashboard, cookies de
rafraîchissement, identifiants agent, métadonnées d'infrastructure privée, ni
données de vulnérabilités dans ces événements.
