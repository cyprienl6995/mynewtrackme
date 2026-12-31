# TrackMe — Suivi d'entraînement (PWA)

Application monopage de suivi de musculation / fitness pour un utilisateur unique.
Mono-utilisateur, authentifiée via Supabase (Auth + PostgreSQL + RLS), construite avec React 19 + Vite, Tailwind CSS 4 + DaisyUI 5 et déployée sur Firebase Hosting.

> **Statut actuel** : lint propre (0 erreur), 72 tests unitaires passés (6 fichiers), build de production fonctionnel.

---

## 1. Ce qui était initialement prévu (spécifications + rétro-doc)

Cette section résume l'intention originelle du projet, telle que décrite dans les **spécifications Spec Kit** (`specs/`) et confrontée au code réel par la **rétro-documentation** (`docs/retro/`).

### 1.1 Vision initiale (spec.md)

> "Créer une application web responsive de suivi de musculation, utilisable sur téléphone et ordinateur, et pouvant être installée sur un téléphone comme une application. Elle permet à un utilisateur de gérer sa bibliothèque d'exercices, de créer et modifier des programmes d'entraînement, puis de lancer des séances à partir de ces programmes et d'en conserver l'historique."

### 1.2 User Stories prévues

| Priorité | User Story | Intention |
|---|---|---|
| **P1** | **US1** — Bibliothèque d'exercices | Consulter, rechercher, créer, modifier, supprimer (contrôlé) les exercices réutilisables. |
| **P1** | **US2** — Programmes | Créer, composer, modifier, archiver des programmes à partir de la bibliothèque. |
| **P1** | **US3** — Séances | Lancer une séance depuis un programme, adapter les valeurs pendant l'entraînement, conserver l'historique. |
| **P2** | **US4** — Historique | Retrouver les programmes et séances précédentes. |
| **P2** | **US5** — Mobile / PWA | Utilisation sur téléphone, installation sur écran d'accueil, pas de défilement horizontal. |
| **P1** | **US6** — Accueil (tableau de bord) | Tuiles de lancement rapide, KPI, programmes récents, intensité mensuelle. |
| **P2** | **US7** — Suppression d'une séance | Nettoyer l'historique en supprimant une séance et ses entrées. |

### 1.3 Ce qui a été implémenté (état du code)

D'après la matrice spec ↔ code (`docs/retro/09-spec-match.md`) :

| Statut | Nombre | Détails |
|---|---|---|
| ✅ Implémenté | 39 exigences | La plupart des fonctionnalités obligatoires sont présentes. |
| ⚠️ Partiel | 5 exigences | Notamment FR-013 (réordonnancement), FR-027 (historique), FR-035, FR-040. |
| ❌ Manquant | 0 exigence | Aucune exigence fonctionnelle totalement absente. |
| ❓ Non vérifiable | 12 exigences | Nécessitent une inspection SQL (policies RLS, trigger, types) ou des benchmarks. |
| ➖ Non applicable | 3 exigences | Notamment FR-038 (swipe mobile, retiré volontairement). |

### 1.4 Décisions produit documentées (questions ouvertes résolues)

D'après `docs/retro/10-open-questions.md` :

- **Historique désactivé** : La route `/history` et le lien navbar sont volontairement commentés (`App.jsx`). La page `History.jsx` existe mais est inaccessible via l'UI.
- **Swipe mobile retiré** : FR-038 marquée non applicable ; le swipe n'a pas été implémenté par décision produit.
- **KPI "programmes" inclut les archivés** : Décision produit volontaire (FR-036).
- **FirebaseTest inaccessible** : La route `/firebase-test` est volontairement désactivée ; la page existe pour diagnostic optionnel.
- **RLS et trigger non vérifiables statiquement** : Pas de SQL dans le repo ; les politiques RLS et le trigger `trg_create_exercises_for_session` sont décrits dans les specs mais non inspectables côté client.

### 1.5 Spécifications de référence

| Document | Contenu | Chemin |
|---|---|---|
| Spécification fonctionnelle | 40 exigences FR, 12 critères SC, 7 user stories, 12 edge cases | `specs/001-fitness-tracking-pwa/spec.md` |
| Plan d'implémentation | Stack, structure, constitution, phases, tâches (82) | `specs/001-fitness-tracking-pwa/plan.md` |
| Modèle de données | 5 tables Supabase, RLS, trigger, catégories | `specs/001-fitness-tracking-pwa/data-model.md` |
| Contrat API Supabase | Opérations, filtres, erreurs par table | `specs/001-fitness-tracking-pwa/contracts/supabase-api.md` |
| Checklist d'exigences | Validation qualité du spec | `specs/001-fitness-tracking-pwa/checklists/requirements.md` |
| Liste des tâches | Suivi de livraison par user story | `specs/001-fitness-tracking-pwa/tasks.md` |

---

## 2. Structure du projet (code source)

Le code source se trouve sous `src/`. Chaque sous-dossier dispose de son propre README explicatif :

| Dossier | README | Rôle |
|---|---|---|
| `src/components/` | [components/README.md](src/components/README.md) | Composants réutilisables (EntryRow, ProgramList, ProgramHeader, ProgramKPI, modales, tableaux, barres d'actions, graphiques, skeletons, Layout). |
| `src/contexts/` | [contexts/README.md](src/contexts/README.md) | Contexte d'authentification (`AuthProvider`, `useAuth`). |
| `src/lib/` | [lib/README.md](src/lib/README.md) | Utilitaires métier (validation, métriques, catégories, thème, erreurs, userId, cache centralisé, indicateurs 2027). |
| `src/pages/` | [pages/README.md](src/pages/README.md) | Pages de l'application et routes (Login, Home, Exercises, Program, Session, Sessions, History, FirebaseTest). |
| `src/services/` | [services/README.md](src/services/README.md) | Accès aux données Supabase (auth, exercices, programmes, séances, client Supabase, Firebase optionnel, cache centralisé). |
| `src/styles/` | [styles/README.md](src/styles/README.md) | Feuilles de style globales et ajustements responsive (`responsive.css`). |
| `src/tests/` | [tests/README.md](src/tests/README.md) | Tests unitaires Vitest (validation, catégories, indicateurs 2027, goalMetrics). |

### Fonctionnalités supplémentaires implémentées

| Fonctionnalité | Description | Fichiers |
|---|---|---|
| **Section "2027 goal"** | Cartes de lancement rapide pour les programmes 315, 316, 317 + indicateurs "Tractions 2027" (series × répétitions, bornes 2027) et "Séances enregistrées" | `src/pages/Home.jsx`, `src/lib/goalMetrics.js` |
| **Objectifs textuels 2027** | 3 phrases d'objectifs (tractions, squat, flexibilité) affichées sous la section 2027 goal | `src/pages/Home.jsx` |
| **Séances : pagination 10 + 25** | 10 séances au premier chargement, puis 25 par chargement suivant via bouton "Charger 25 de plus" | `src/pages/Sessions.jsx`, `src/services/sessionService.js` |
| **Séances : tonnage et programme** | Chaque occurrence affiche le nom du programme rattaché et le tonnage total (kg) de la séance | `src/pages/Sessions.jsx`, `src/services/sessionService.js` |
| **Cache centralisé** | `cacheStore.js` unifie les caches mémoire (TTL, invalidation ciblée) de tous les services | `src/lib/cacheStore.js` |
| **Défense en profondeur `user_id`** | Filtres `user_id` explicites sur 4 fonctions de service (programEntries, sessionEntries, allProgramEntries, allSessionEntries) | `src/services/programService.js`, `src/services/sessionService.js` |

### Autres dossiers à la racine de `trackme/`

| Dossier / fichier | Rôle |
|---|---|
| `public/` | Assets statiques et PWA (`manifest.json`, `sw.js`, `favicon.svg`, `icons.svg`, `hero.png`). |
| `docs/retro/` | Rétro-documentation technique générée (architecture, data model, flows, modules, qualité, risques, spec-match, questions ouvertes). |
| `specs/` | Spécifications d'origine Spec Kit (spec, plan, data-model, contrats, checklist, tâches). |
| `.specify/` | Templates et scripts de gestion de projet Spec Kit. |
| `.opencode/` | Commandes et workflows OpenCode. |
| `firebase.json` | Configuration Firebase Hosting (SPA rewrite, en-têtes de sécurité, cache headers). |
| `vite.config.js` | Configuration Vite (plugins React, Tailwind, Babel/react-compiler). |
| `eslint.config.js` | Configuration ESLint. |
| `package.json` | Dépendances et scripts (`dev`, `build`, `lint`, `test`, `preview`). |
| `.env` | Variables d'environnement (Supabase URL + clé anonyme) — **non committé**. |
| `.gitignore` | Fichiers et répertoires exclus du versioning. |

---

## 3. Documentation

### 3.1 Documentation fonctionnelle (à lire en priorité)

Située dans `DOCUMENTATION_FONCTIONNELLE/` à la racine du projet :

| Chapitre | Contenu | Chemin |
|---|---|---|
| README | Sommaire et contexte technique | `DOCUMENTATION_FONCTIONNELLE/README.md` |
| 01 — Gestion des logins | Authentification (connexion, session, déconnexion), fonctionnelle + technique | `DOCUMENTATION_FONCTIONNELLE/01-gestion-des-logins.md` |
| 02 — Indicateurs vue Home | KPI, tonnage, répétitions, intensité mensuelle, formules de calcul | `DOCUMENTATION_FONCTIONNELLE/02-indicateurs-vue-home.md` |
| 03 — Gestion des programmes | Création, édition, archivage, entrées d'exercices, modal résponsive d'édition | `DOCUMENTATION_FONCTIONNELLE/03-gestion-des-programmes.md` |
| 04 — Gestion des exercices | Bibliothèque, création, édition, suppression, règles métier | `DOCUMENTATION_FONCTIONNELLE/04-gestion-des-exercices.md` |

### 3.2 Documentation technique (rétro-ingénierie)

Située dans `docs/retro/` à l'intérieur de `trackme/` :

| Chapitre | Contenu | Chemin |
|---|---|---|
| 00 — Index | Porte d'entrée, périmètre, chiffres clés, comment rafraîchir | `docs/retro/00-index.md` |
| 01 — Inventaire | Inventaire exhaustif des fichiers, modules, points d'entrée, tests, PWA | `docs/retro/01-inventory.md` |
| 02 — Architecture | Topologie d'exécution, routing, auth, cache, PWA, frontières | `docs/retro/02-architecture.md` |
| 03 — Modèle de données | Tables et colonnes observées, relations, RLS, trigger | `docs/retro/03-data-model.md` |
| 04 — Intégrations | Supabase, Firebase, PWA, stockage navigateur | `docs/retro/04-integrations.md` |
| 05 — Flux utilisateur | Parcours utilisateur et effets de bord | `docs/retro/05-flows.md` |
| 06 — Modules et composants | Cartographie détaillée des modules et composants | `docs/retro/06-modules.md` |
| 07 — Qualité et tests | Couverture, trous de tests, points chauds | `docs/retro/07-quality-tests.md` |
| 08 — Risques et dette | Risques, dettes, TODO/FIXME, actions recommandées | `docs/retro/08-risks-debt.md` |
| 09 — Matrice spec ↔ code | Traçabilité exigements vs implémentation | `docs/retro/09-spec-match.md` |
| 10 — Questions ouvertes | Points à trancher par l'équipe (résolues et en cours) | `docs/retro/10-open-questions.md` |

> ⚠️ `docs/retro/` a été généré initialement le 2026-10-23 sur le commit `9a004e0`. Les chapitres 06, 07 et 08 ont été mis à jour manuellement pour refléter les optimisations d'architecture (EntryRow, ProgramList, ProgramHeader, ProgramKPI, cacheStore, 72 tests, filtres `user_id`). Les autres chapitres conservent leur contenu d'origine.

### 3.3 Spécifications d'origine

Situées dans `specs/001-fitness-tracking-pwa/` (intention fonctionnelle, pas preuve d'implémentation).

---

## 4. Démarrage rapide

### 4.1 Prérequis

- Node.js ≥ 20.19.0
- Un projet Supabase existant (URL + clé anonyme)

### 4.2 Installation

```bash
# Se placer dans le dossier du projet
cd trackme

# Installer les dépendances
npm install
```

### 4.3 Variables d'environnement

Créer un fichier `.env` à la racine de `trackme/` (exemple non committé) :

```env
VITE_SUPABASE_URL=https://votre-projet.supabase.co
VITE_SUPABASE_ANON=votre-cle-anonyme-publique
```

> Lues par `src/services/supabaseClient.js`. Sans elles, le client Supabase affiche une erreur en console et les appels API échouent.

### 4.4 Lancer en développement

```bash
npm run dev
```

L'application s'ouvre sur `http://localhost:5173` (port Vite par défaut).

### 4.5 Build de production

```bash
npm run build
```

Le résultat est généré dans `dist/` (prêt pour Firebase Hosting).

### 4.6 Qualité

```bash
npm run lint   # ESLint (0 erreur attendue)
npm run test   # Vitest (72 tests unitaires, 6 fichiers)
npm run build  # Build de production
```

#### Optimisations récentes (architecture & maintenabilité)

| Domaine | Action | Fichiers concernés |
|---|---|---|
| Déduplication | `EntryRow.jsx` remplace `ProgramEntryRow.jsx` + `SessionEntryRow.jsx` | `src/components/EntryRow.jsx` |
| Extraction | `ProgramList.jsx` extrait des onglets de `Program.jsx` | `src/components/ProgramList.jsx` |
| Extraction | `ProgramHeader.jsx` (hero header) extrait de `Program.jsx` | `src/components/ProgramHeader.jsx` |
| Extraction | `ProgramKPI.jsx` (grille 5 indicateurs) extrait de `Program.jsx` | `src/components/ProgramKPI.jsx` |
| Cache centralisé | `cacheStore.js` unifie les caches mémoire (TTL, invalidation ciblée) | `src/lib/cacheStore.js` |
| Filtres `user_id` | Défense en profondeur ajoutée sur 4 fonctions de service | `programService.js`, `sessionService.js` |
| Accessibilité | `aria-label` sur boutons icon-only (Layout, EntryRow, ProgramList) | `Layout.jsx`, `EntryRow.jsx`, `ProgramList.jsx` |
| Tests | 4 nouveaux fichiers de tests unitaires (categories, validation, goalMetrics) | `src/tests/unit/` |

---

## 5. Stack technique

| Couche | Technologie | Rôle |
|---|---|---|
| UI | React 19 + Vite 8 | Interface monopage, build rapide, HMR |
| Routage | React Router 7 | Routes lazy (code-splitting par page) |
| Design | Tailwind CSS 4 + DaisyUI 5 | Design system, thème clair/sombre, composants |
| Icônes | Lucide React | Icônes d'interface |
| Backend / Auth | Supabase (Auth, PostgreSQL, RLS) | Stockage des données, authentification, sécurité ligne par ligne |
| PWA | Service Worker + manifest | Installable, cache statique, thème couleurs (pas de hors-ligne pour les données) |
| Tests | Vitest | Tests unitaires (validation, catégories, indicateurs 2027) |
| Qualité | ESLint | Linting du code React |
| Déploiement | Firebase Hosting | SPA statique, réécriture d'URL, en-têtes sécurité |

---

## 6. Déploiement

Le frontend est un SPA statique déployé sur **Firebase Hosting** (projet `trackmysport-7e66a`).

```bash
npm run build
firebase deploy --only hosting
```

Les en-têtes de sécurité (CSP, etc.) sont définis dans `firebase.json`.

---

## 7. Notes importantes

- **Supabase** : le projet réutilise un backend Supabase existant avec 5 tables fitness et des politiques RLS (`(auth.uid())::text = user_id`). Configurez `.env` avant de lancer l'application.
- **PWA** : l'application est installable mais ne fonctionne pas hors ligne pour les données Supabase/auth (le Service Worker met en cache uniquement les assets statiques).
- **Thème** : deux thèmes DaisyUI (`corporate` clair / `halloween` sombre), détection du système et persistance dans `localStorage` (clé `trackme-theme`).
- **Modal résponsive** : le modal d'édition d'une entrée de programme est déjà responsive (champs empilés sur mobile, actions en pleine largeur) — voir le commit `fix(program): responsive edit-entry modal`.
- **Secrets** : ne commitez jamais le fichier `.env` ni aucune clé Supabase/Firebase.
- **Routes désactivées** : `/history` et `/firebase-test` existent mais sont volontairement commentées dans `App.jsx` (décisions produit documentées dans `docs/retro/10-open-questions.md`).
- **Tests** : 72 tests unitaires couvrent la validation d'exercice, les catégories, `validateName`/`validateNonNegative` et les indicateurs "2027 goal" (`goalMetrics`). Les tests RLS, suppression, trigger et mobile restent à écrire (nécessitent un environnement Supabase de test dédié).
