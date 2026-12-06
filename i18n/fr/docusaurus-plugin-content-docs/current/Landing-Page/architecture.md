# Architecture du site public

Le site public présente Aegis AI, sa technologie, ses tarifs, son équipe et son
journal. Il recueille également les candidatures pilote, bêta et tests UX.
Il n'est pas le Dashboard authentifié et ne lance pas de scans.

## Stack et rendu

- Next.js 16 App Router, React 19 et TypeScript.
- Tokens CSS partagés, typographies Space Grotesk/Inter et icônes Lucide.
- GSAP et Lenis pour certaines animations et interactions de défilement.
- Payload CMS 3 avec SQLite et Lexical pour le journal et son administration.

Ce n'est **pas un site uniquement statique** : CMS, traitement des candidatures
et attribution nécessitent un comportement serveur. Rendu et cache dépendent de
la route. Les performances se mesurent ; le framework ne garantit ni un temps de
chargement précis, ni un classement dans les moteurs.

## Routes publiques et intégrations

Le contenu public existe en français et anglais sous `/fr` et `/en`.
La navigation partagée mène vers :

- le Dashboard à `https://app.aegis-ai.fr` ;
- l'accueil documentaire à `https://docs.aegis-ai.fr/` ou `/fr/` ;
- la référence API, identifiée séparément, dans la documentation.

Le domaine documentaire et sa configuration à la racine sont préparés pour la
publication. Validez DNS et HTTPS dans GitHub Pages avant de publier ces liens.
C'est Docusaurus, pas la landing, qui importe les documentations des services au build.

## Données et frontières de confiance

La landing possède ses propres données CMS et uploads. Les formulaires valident
les entrées et traitent des données personnelles ; l'attribution enregistre
visites/clics et peut relier des paramètres UTM aux candidatures. Consultez la page
de confidentialité et la configuration email/stockage déployée pour connaître
destinataires, conservation et transferts réels.

Gardez identifiants CMS, paramètres email et secret Payload hors de Git. Protégez
l'administration, maintenez les sauvegardes et appliquez les contrôles d'accès de
l'hébergement réel. Un domaine distinct n'est pas une isolation physique ; un CDN
ou un tunnel Cloudflare ne rend pas le site immunisé aux DDoS ou aux failles applicatives.

Cette page ne revendique aucune certification SOC 2 ou ISO. Les contenus juridiques
et de confidentialité doivent être vérifiés face au fonctionnement réel.
