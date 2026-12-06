# Workflow de documentation

Ce portail (`Aegis-AI-Documentation`) est construit avec **Docusaurus 3** et suit
un modèle **Docs-as-Code** : l'essentiel du contenu est rédigé à côté du code
qu'il décrit, dans chaque dépôt de service, puis agrégé ici au moment du build.

## Sources de contenu

| Source                             | Ce qu'elle produit                                     | Emplacement                                               |
| ---------------------------------- | ------------------------------------------------------ | --------------------------------------------------------- |
| `docusaurus-plugin-openapi-docs`   | Référence REST/SSE en anglais et français              | Contrat `openapi.yaml`, textes français `openapi.fr.json` |
| `docusaurus-plugin-remote-content` | Fichiers sélectionnés depuis le `main` du propriétaire | `docs/<Service>/…` (en) et `i18n/fr/…/<Service>/…` (fr)   |
| Pages écrites à la main            | Tout le reste (Vue d'ensemble, quickstarts, guides…)   | Commitées directement dans `docs/` et `i18n/fr/…`         |

### Fichiers synchronisés à distance

`docusaurus.config.ts` liste, par service, exactement quels fichiers sont tirés de
`https://raw.githubusercontent.com/Aegis-AI-Organizations/<repo>/main/docs/{en,fr}/…`.
Aujourd'hui il s'agit surtout de l'`architecture.md` de chaque service (plus
`endpoints.md` pour la Gateway, `workflows.md` pour Brain, `security-mtls.md` /
`infrastructure-keda.md` pour Infra).

:::warning
Le plugin distant **écrase les copies locales lors des builds normaux**. Éditer un fichier
synchronisé à distance dans ce dépôt n'a aucun effet durable — modifiez-le dans le
dossier `docs/{en,fr}/` du dépôt de service propriétaire. Les copies commitées ici
sont en fait un cache.
:::

`Aegis-AI-Agent-Crew` n'est actuellement **pas** synchronisé : ses deux blocs de
plugin sont commentés dans `docusaurus.config.ts`. Ses pages sont maintenues à
la main ; réactiver les imports nécessite de vérifier les sources et leur publication.

## Structure du dépôt

```text
Aegis-AI-Documentation/
  docs/
    Overview/                 # écrit à la main, transverse au projet
    <Service>/                # mélange synchronisé + écrit à la main
    Swagger-API/              # généré (ne pas éditer à la main)
  i18n/fr/
    code.json                        # chaînes React/UI (accueil, <Translate>)
    docusaurus-theme-classic/        # navbar.json, footer.json
    docusaurus-plugin-content-docs/
      current.json                   # libellés de catégories de sidebar, generated-index
      current/<Service>/…            # pages de doc en français (même arbre que docs/)
  sidebars.ts                # sidebar explicite ; chaque page y est listée
  docusaurus.config.ts       # mapping remote-content, i18n, navbar/footer
  openapi.yaml               # source des pages Swagger-API
```

## Ajouter ou éditer une page

1. **Page écrite à la main** — créez `docs/<Section>/<page>.md`, ajoutez une
   sœur française sous
   `i18n/fr/docusaurus-plugin-content-docs/current/<Section>/`, et enregistrez
   l'id du doc dans `sidebars.ts`. Aucun frontmatter n'est nécessaire ; le premier
   titre `#` sert de titre et la sidebar définit l'ordre.
2. **Page appartenant à un service** — éditez `docs/{en,fr}/<file>.md` dans le
   dépôt du service. À la fusion sur `main`, `docs-sync.yml` déclenche un rebuild
   du portail (voir [Pipeline CI/CD](./ci-cd.md)). Ajoutez le fichier au bloc de
   ce service dans `docusaurus.config.ts` s'il est nouveau.
3. **Référence API** — éditez `openapi.yaml` et le dictionnaire français
   `openapi.fr.json`, puis régénérez les deux langues :
   ```bash
    DOCS_USE_COMMITTED_CONTENT=true npm run gen-api-docs
   ```

## Internationalisation

La locale par défaut est `en` ; `fr` est une traduction complète.

- Pages de doc : reproduire le fichier sous
  `i18n/fr/docusaurus-plugin-content-docs/current/`. Un fichier français manquant
  bascule sur la page anglaise.
- Chaînes d'UI : `npm run write-translations -- --locale fr` génère les
  squelettes `code.json`, `navbar.json`, `footer.json` et `current.json` ;
  remplissez les valeurs `message`. Les traductions existantes sont préservées à
  la ré-exécution.
- La référence API est générée dans les deux langues. `operationId`, routes,
  noms de champs JSON, valeurs d'énumération et exemples de payloads ne sont pas
  traduits. Le générateur refuse les textes sans traduction plutôt que de publier
  silencieusement une version anglaise.

## Développement local

```bash
npm ci
npm run start                 # anglais, hot-reload
npm run start -- --locale fr  # français
npm run build                 # build de production des deux locales
npm run serve                 # servir le site construit
```

`npm run build` effectue des requêtes réseau en direct pour chaque entrée
remote-content ; un 404 sur l'une d'elles fait échouer le build. Les fichiers
importés sont conservés pour les vérifications après build ; un prochain build
normal peut toujours les remplacer depuis le `main` distant.

Pour prévisualiser des changements avant leur arrivée sur `main`, arrêtez le
serveur de développement, recopiez les fichiers FR/EN vérifiés des dépôts
propriétaires dans leurs snapshots existants du portail, puis lancez
`npm run build:local` et `npm run serve`. Ce build explicite conserve les snapshots,
sans téléchargement ni suppression après build. Ce n'est pas la commande de publication.

Fusionnez d'abord les sources propriétaires, puis utilisez un build normal du
portail pour vérifier l'intégration distante réelle. Modifier seulement un
snapshot ne constitue toujours pas une correction durable.
