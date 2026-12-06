# Quickstart Dashboard

## Développement local

```bash
npm install
npm run dev
```

Le serveur de dev Vite n'a **aucun proxy d'API**. Un simple `npm run dev` appelle `/api` sur l'origine du frontend, sauf si un proxy externe existe. Pour un développement autonome, définissez explicitement l'URL de la Gateway :

```bash
VITE_API_URL=http://localhost:8080/api npm run dev
```

La Gateway doit alors autoriser le CORS avec identifiants, et le cookie de refresh doit fonctionner entre les deux origines.

L'ordre de priorité de la configuration est `window.__RUNTIME_CONFIG__` (`API_GATEWAY_URL`, `DOCS_BASE_URL`), puis `VITE_API_URL` et `VITE_DOCS_URL`, puis les valeurs par défaut (`/api` et l'URL publique de la documentation).

Définissez l'URL de la documentation pour tester les liens avec une instance Docusaurus locale :

```bash
VITE_DOCS_URL=http://localhost:3002 npm run dev
```

## Build de production

```bash
npm run build
```

Le build exécute la génération de code Panda CSS, la compilation TypeScript et le bundling Vite.

## Onboarding d'un agent depuis le Dashboard

1. Activez le compte owner, ou faites une rotation du token de déploiement depuis **Agents** (contrôles du owner).
2. Copiez immédiatement le token `ag_...` : il n'est affiché qu'une fois.
3. Ouvrez le tableau de bord sécurité.
4. Si aucun agent n'est configuré, cliquez sur **Déployer le premier agent** pour ouvrir le guide d'installation.
5. Lancez l'agent, puis rechargez la page pour voir `Agents déployés`, `Actifs` et `Dernière remontée` se mettre à jour : le résumé se charge au montage de la page.
