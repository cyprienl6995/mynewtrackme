# Changelog

Toutes les modifications notables de TrackMe. Format inspiré de
[Keep a Changelog](https://keepachangelog.com/fr/1.1.0/).

## [Non publié]

### Ajouté
- `ErrorBoundary` global : écran de secours en cas d'erreur de rendu React.
- En-têtes de sécurité HTTP dans `firebase.json` (Content-Security-Policy,
  X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy,
  Strict-Transport-Security). CSP validée en local (aucune violation, app OK).
- CI GitHub Actions (`.github/workflows/ci.yml`) : `lint` + `test` + `build`.
- `.env.example`, `.nvmrc` et `engines` Node dans `package.json`.
- `src/lib/metrics.js` : source unique de calcul tonnage/répétitions/intensité.
- `src/lib/modal.js` (`isBackdropClick`) et `src/lib/useEscapeKey.js`.
- Tests unitaires supplémentaires : `metrics`, `categories`, `errorDisplay`
  (24 tests au total).
- Migration `supabase/migrations/20261203120000_reorder_entries_rpc.sql`
  (RPC de réordonnancement atomique — à appliquer puis à câbler côté client).
- Accessibilité des modales : fermeture par la touche Échap, `role="dialog"`,
  `aria-modal`, `aria-label`, `aria-label` sur le dock mobile.

### Corrigé
- ESLint : 139 faux positifs `no-unused-vars` sur les imports JSX (cause :
  règle `react/jsx-uses-vars` absente). `npm run lint` repasse à **0 erreur**.
- Fermeture de modale par clic : un clic dans la zone de contenu pouvait fermer
  la modale (la classe `modal-box` contient la sous-chaîne « modal »). Test
  robuste `event.target === event.currentTarget`.
- `web-vitals` : journalisation limitée au mode développement (bundle prod
  allégé, console propre en production).
- Recherche d'exercices : échappement des jokers LIKE `%` et `_`.
- Tableau de bord : les erreurs secondaires (séances, exercices, entrées) sont
  désormais signalées au lieu d'être masquées en tableaux vides.
- `index.html` : ajout de `<meta name="mobile-web-app-capable">`.

### Supprimé
- Dépendances inutilisées retirées de `package.json` : `install`,
  `@grpc/grpc-js`, `protobufjs` (conservées seulement comme transitives si
  nécessaires).

### Modifié
- `.gitignore` : `firebase.json` et `AUDIT.md` ne sont plus ignorés par Git.
