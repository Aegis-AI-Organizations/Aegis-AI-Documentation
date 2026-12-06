# Quickstart Landing Page

## Développement local

```bash
npm ci
npm run cms:setup
npm run dev
```

Exécutez ces commandes depuis `Aegis-AI-Landing`. Ouvrez `/fr` ou `/en` pour le site,
et `/admin` pour initialiser le compte CMS local. La commande de configuration
ajoute les paramètres locaux manquants, dont le secret Payload et l'URI SQLite.
Ne versionnez ni `.env.local`, ni la base, ni les uploads. Le transport email par
défaut attend un serveur SMTP local sur le port 1025.

## Build

```bash
npm run build
```

## Liens de documentation

Les liens de documentation publics doivent pointer vers le site Docusaurus :

```text
https://docs.aegis-ai.fr/
https://docs.aegis-ai.fr/fr/
```

Ne dupliquez pas les étapes de configuration technique dans la landing page ;
faites plutôt un lien vers la documentation maintenue.

Le helper partagé `docsUrl(locale)` choisit la langue de l'accueil documentaire.
Seul le lien explicitement intitulé API utilise `apiDocsUrl(locale)` et une route
profonde vers la référence.
