# 1. Gestion des logins

## 1.1 Objectif fonctionnel

Permettre à un utilisateur de se connecter à TrackMe avec son email et son mot de passe, de maintenir sa session, et d'accéder aux fonctionnalités de l'application (programmes, exercices, séances, historique).

## 1.2 Parcours utilisateur

1. **Arrivée sur l'application** : si aucune session valide n'existe, l'utilisateur est redirigé vers `/login`.
2. **Affichage du formulaire** : carte centrée avec le logo TrackMe, le titre « Connexion » et un sous-titre explicatif.
3. **Saisie** : email (type `email`, ex. `prenom.nom@example.com`) et mot de passe (type `password`). Les deux champs sont requis.
4. **Connexion** : clic sur « Se connecter ». Le bouton se désactive pendant l'appel et affiche un spinner (« Connexion en cours… »).
5. **Succès** : redirection automatique vers la page d'accueil (`/`).
6. **Échec** : affichage d'un message d'erreur contextuel (identifiants incorrects, compte introuvable, trop de tentatives, erreur réseau).
7. **Session déjà valide** : au chargement de la page de connexion, si une session Supabase existe, l'utilisateur est redirigé immédiatement vers l'accueil sans voir le formulaire.
8. **Déconnexion** : déclenchée depuis l'application via le contexte d'authentification ; vide le cache utilisateur et appelle Supabase `signOut`.

> Les comptes sont créés par l'administrateur ; l'écran de connexion indique « Pas encore de compte ? Contactez l'administrateur. » (pas d'auto-inscription publique).

## 1.3 Explication technique

### Architecture

- **`src/services/supabaseClient.js`** : client Supabase singleton (`createClient`) initialisé avec `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`. La session est persistée (`persistSession: true`) et rafraîchie automatiquement (`autoRefreshToken: true`). Un `fetchWithTimeout` de 15 s empêche les blocages indéfinis sur le réseau.
- **`src/services/auth.js`** : wrapper autour de Supabase Auth :
  - `signIn({ email, password })` → `supabase.auth.signInWithPassword`
  - `getSession()` → `supabase.auth.getSession`
  - `onAuthStateChange(callback)` → écoute les changements de session
  - `signOut()` → déconnexion
  - `getCachedUserId()` / `clearCachedUserId()` : cache mémoire de l'ID utilisateur (TTL 30 s) pour éviter les appels répétés à `getSession()`.
- **`src/contexts/AuthContext.jsx`** : `AuthProvider` expose `isAuthenticated`, `loading`, `login()`, `logout()`. L'état est initialisé via `getSession()`, puis maintenu par `onAuthStateChange`.
- **`src/App.jsx`** :
  - `ProtectedRoutes` redirige les non-authentifiés vers `/login` (pendant le chargement, un squelette est affiché).
  - La route `/login` redirige vers `/` si l'utilisateur est déjà connecté.
  - Route `*` de fallback.
- **`src/pages/Login.jsx`** : `LoginPage` gère l'initialisation de la session, l'écoute `onAuthStateChange`, le formulaire `LoginForm` et la redirection post-connexion.

### Gestion des erreurs

`mapAuthErrorToMessage` traduit les erreurs brutes de Supabase en messages utilisateur en français :

| Erreur Supabase | Message utilisateur |
|---|---|
| `invalid login` / `email not confirmed` | « Email ou mot de passe incorrect. » |
| `too many requests` / `rate limit` | « Trop de tentatives. Veuillez réessayer plus tard. » |
| `network` / `failed to fetch` | « Impossible de se connecter au serveur. Vérifiez votre connexion internet. » |
| défaut | « Erreur de connexion inconnue. » |

### Sécurité

- Aucune route protégée n'est accessible sans session valide (garde côté client `ProtectedRoutes`).
- Le filtrage des données par utilisateur est effectué **côté base de données** par les politiques RLS (Row Level Security) de Supabase : `(auth.uid())::text = user_id`.
- Le formulaire utilise `noValidate` avec validation React (champs `required`) et des messages d'erreur affichés en interface.

## 1.4 Fichiers clés

| Fichier | Rôle |
|---|---|
| `src/pages/Login.jsx` | Page de connexion et formulaire |
| `src/contexts/AuthContext.jsx` | Contexte et état d'authentification |
| `src/services/auth.js` | Appels Supabase Auth + cache userId |
| `src/services/supabaseClient.js` | Client Supabase configuré |
| `src/App.jsx` | Routes protégées et redirections |
