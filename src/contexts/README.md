# Dossier `src/contexts/` — Contextes React

Ce dossier contient le contexte d'authentification de l'application.

## Rôle

Fournir l'état d'authentification (connecté / non connecté / chargement) et les actions de connexion/déconnexion à l'ensemble de l'application via le Context API de React.

## Fichiers du dossier

| Fichier | Rôle | Exports principaux |
|---|---|---|
| `AuthContext.jsx` | Contexte d'authentification. Initialise la session via Supabase, écoute les changements d'état, expose `login()` et `logout()`. | `AuthProvider`, `useAuth` |

## Utilisation

```jsx
import { AuthProvider, useAuth } from '../contexts/AuthContext.jsx'

// Dans le composant racine (App.jsx)
<AuthProvider>
  <AppRoutes />
</AuthProvider>

// Dans un composant enfant
const { isAuthenticated, loading, login, logout } = useAuth()
```

## Comportement

- Au montage, `AuthProvider` appelle `supabase.auth.getSession()` pour restaurer la session persistée.
- `supabase.auth.onAuthStateChange` maintient `isAuthenticated` à jour en temps réel.
- `login()` passe `isAuthenticated` à `true` (appelé après succès de connexion).
- `logout()` appelle `clearCachedUserId()`, `supabase.auth.signOut()`, puis passe `isAuthenticated` à `false`.

## Documentation associée

- [Documentation fonctionnelle — Gestion des logins](`../../../DOCUMENTATION_FONCTIONNELLE/01-gestion-des-logins.md`).
- [Rétro-doc — Architecture](`../../docs/retro/02-architecture.md`) (section "Authentification et session").
- [Spécification — Authentification](`../../specs/001-fitness-tracking-pwa/spec.md`) (section "Authentification et accès").

## Règles de bon usage

- `AuthProvider` doit envelopper l'arbre des routes protégées (`ProtectedRoutes` dans `App.jsx`).
- Aucun secret ni jeton n'est stocké dans le contexte ; la session est gérée par le client Supabase (`persistSession: true`, `autoRefreshToken: true`).
- Le cache de l'identifiant utilisateur (`getCachedUserId`) se trouve dans `src/services/auth.js`, pas dans ce contexte.
