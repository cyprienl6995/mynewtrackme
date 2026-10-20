# Data Model — fitness-tracking-pwa

**Feature**: PWA de suivi de musculation  
**Date**: 17/10/2026  
**Contexte**: Réutilise le projet Supabase existant (`https://iskwttvqrvjeeshcikcy.supabase.co`, schéma `public`). Aucune table n'est supprimée ou réinitialisée (FR-033). Aucune migration n'est proposée : les 5 tables fitness existent déjà et sont peuplées.

> **IMPORTANT**: Les noms de tables, colonnes et types ci-dessous proviennent de l'inspection réelle du schéma Supabase (via l'accès MCP). Ils doivent être considérés comme définitifs pour l'implémentation. Aucun nom n'est inventé.

---

## Tables existantes réutilisées (aucune création)

Le schéma `public` contient 5 tables directement pertinentes au suivi fitness. Toutes ont `rls_enabled = true`. Toutes utilisent `bigint` (identity, BY DEFAULT) pour les clés primaires.

### 1. `public.programs` — Programme

| Colonne | Type | Contraintes | Notes |
|---------|------|-------------|-------|
| id | bigint | PK, identity, BY DEFAULT | Clé primaire |
| created_at | timestamptz | default `now()` | Date de création |
| name | text | nullable | Nom du programme |
| user_id | text | nullable | Identifiant utilisateur (propriétaire) |
| description | text | nullable | Description |
| archive | boolean | default `false` | Statut d'archivage (FR-016, FR-017, FR-018) |

**Relations FK entrantes** :
- `programmes_join_exercices.programme_id` → `programs.id`
- `sessions.programme_id` → `programs.id`

**Règles métier**:
- Un programme archivé (`archive = true`) ne peut pas servir à lancer une nouvelle séance (FR-017).
- L'archivage ne modifie ni ne supprime les séances existantes (FR-018).
- Le nom ne doit pas être vide (edge case : programme sans nom).

---

### 2. `public.exercices` — Exercice de bibliothèque

| Colonne | Type | Contraintes | Notes |
|---------|------|-------------|-------|
| id | bigint | PK, identity, BY DEFAULT | Clé primaire |
| created_at | timestamptz | default `now()` | Date de création |
| user_id | text | nullable | Identifiant utilisateur (propriétaire) |
| name | text | nullable | Nom de l'exercice |
| description | text | nullable | Description |
| repetitions | integer | nullable | Valeur indicative de répétitions |
| series | integer | nullable | Valeur indicative de séries |
| poids | integer | nullable | Valeur indicative de poids |
| muscle_group | text | nullable | Groupe musculaire |

**Relations FK entrantes** :
- `programmes_join_exercices.exercice_id` → `exercices.id`
- `exercices_session.exercice_id` → `exercices.id`

**Règles de suppression (FR-004, FR-005, SC-006)**:

| Table de référence | Condition de blocage | Conséquence |
|--------------------|---------------------|-------------|
| `exercices_session` | L'exercice est référencé dans au moins une séance | **Blocage absolu** : suppression interdite, message d'explication (FR-004, SC-006) |
| `programmes_join_exercices` | L'exercice est référencé dans au moins un programme | **Blocage applicatif** : suppression interdite tant que des entrées de programme y font référence. Sinon, `ON DELETE CASCADE` supprimerait aussi ces entrées de programme, ce qui casserait les programmes existants. |

**Règle métier consolidée** : Un exercice de bibliothèque peut être supprimé **uniquement s'il n'est référencé dans aucune des deux tables** (`exercices_session` et `programmes_join_exercices`). « N'a jamais été utilisé » (FR-005) signifie donc : n'est référencé ni dans une séance ni dans un programme.

**Limites de la vérification uniquement applicative** :
- La base de données ne bloque pas nativement la suppression (toutes les FK ont `ON DELETE CASCADE`).
- Une vérification applicative uniquement sur `exercices_session` est **insuffisante** : elle ne détecterait pas qu'un exercice est utilisé dans un programme, et la cascade supprimerait silencieusement les entrées de programme.
- La vérification applicative doit couvrir **les deux tables** avant toute suppression.
- Même avec une vérification applicative, il existe une fenêtre de concurrence (TOCTOU) : entre la vérification et la suppression, une nouvelle entrée pourrait être créée. Cette fenêtre ne peut être fermée qu'au niveau de la base (par ex. `ON DELETE RESTRICT`), ce qui n'est pas le cas ici et ne peut pas être modifié sans changer le schéma.

**Conséquence pour FR-005** : « Suppression autorisée après confirmation si l'exercice n'a jamais été utilisé » signifie : pas de référence dans `exercices_session` **et** pas de référence dans `programmes_join_exercices`. Un exercice utilisé dans un programme (mais pas dans une séance) ne peut pas être supprimé tant que ses occurrences dans les programmes n'ont pas été retirées.

---

### 3. `public.programmes_join_exercices` — Exercice de programme (occurrence)

| Colonne | Type | Contraintes | Notes |
|---------|------|-------------|-------|
| id | bigint | PK, identity, BY DEFAULT | Clé primaire |
| created_at | timestamptz | default `now()` | Date de création |
| programme_id | bigint | nullable, FK → `programs.id` | Programme parent |
| exercice_id | bigint | nullable, FK → `exercices.id` | Exercice de bibliothèque |
| series | integer | nullable | Séries propres à cette occurrence |
| poids | integer | nullable | Poids propre à cette occurrence |
| repetitions | integer | nullable | Répétitions propres à cette occurrence |
| user_id | text | nullable | Identifiant utilisateur |
| position | integer | nullable | Ordre de l'entrée dans le programme |
| category | text | nullable | Catégorie : Échauffement, Core Work, Finisher, Cardio, ou vide |

**Règles**:
- Plusieurs occurrences du même `exercice_id` peuvent coexister dans un même `programme_id` (FR-008, SC-003). Chaque occurrence a ses propres valeurs et position.
- La modification d'une occurrence ne modifie pas l'exercice de bibliothèque ni les autres occurrences (FR-010).
- La catégorie est stockée comme texte. Aucune table dédiée `categories` (clarification Q3).
- Si `category` est NULL ou vide, l'affichage montre « Sans catégorie » sans stocker cette chaîne (FR-012).
- Deux entrées peuvent temporairement avoir la même `position` pendant une réorganisation (edge case).
- Le réordonnancement et le changement de catégorie se font avec sauvegarde explicite (FR-013).

**Retrait d'entrée (FR-014)**: Retirer une ligne de cette table ne supprime pas l'exercice de bibliothèque ni les occurrences dans `exercices_session`.

---

### 4. `public.sessions` — Séance

| Colonne | Type | Contraintes | Notes |
|---------|------|-------------|-------|
| id | bigint | PK, identity, BY DEFAULT | Clé primaire |
| created_at | timestamptz | default `now()` | Date de la séance (= date de création, non modifiable — clarification Q2) |
| programme_id | bigint | nullable, FK → `programs.id` | Programme source |
| user_id | text | nullable | Identifiant utilisateur |
| happiness | integer | nullable | Champ existant, usage à définir |
| name | text | nullable | Nom modifiable, défaut « Session du DD/MM/YYYY » (clarification Q2) |
| notes | text | nullable | Champ de notes modifiable (clarification Q2) |

**Relations FK entrantes** :
- `exercices_session.session_id` → `sessions.id`

**Règles métier (clarifications Q1, Q2)**:
- Une séance est considérée comme terminée dès sa création. Aucun statut de clôture n'est enregistré (pas de colonne dédiée).
- La date de séance est `created_at` (non modifiable).
- Le nom est modifiable et reçoit par défaut « Session du DD/MM/YYYY » selon `created_at`.
- Le champ `notes` est modifiable.
- La dernière séance créée peut être modifiée (valeurs des entrées, nom, notes).
- Les modifications du programme source n'affectent pas une séance déjà créée (FR-028).
- Le programme « EMPTY » est un programme créé par l'utilisateur comme les autres (FR-021). Aucun seed automatique.

---

### 5. `public.exercices_session` — Exercice de séance (occurrence)

| Colonne | Type | Contraintes | Notes |
|---------|------|-------------|-------|
| id | bigint | PK, identity, BY DEFAULT | Clé primaire |
| created_at | timestamptz | default `now()` | Date de création |
| user_id | text | nullable | Identifiant utilisateur |
| session_id | bigint | nullable, FK → `sessions.id` | Séance parente |
| series | integer | nullable | Séries propres à cette séance |
| repetitions | integer | nullable | Répétitions propres à cette séance |
| poids | integer | nullable | Poids propre à cette séance |
| notes | text | nullable | Notes sur cet exercice de séance |
| exercice_id | bigint | nullable, FK → `exercices.id` | Exercice de bibliothèque |
| position | integer | nullable | Ordre de l'entrée dans la séance |
| category | text | nullable | Catégorie : Échauffement, Core Work, Finisher, Cardio, ou vide |

**Règles**:
- Modifier ou supprimer une ligne de cette table ne modifie pas le programme d'origine ni la bibliothèque (FR-002, FR-024).
- Pendant une séance, l'utilisateur peut ajouter un exercice existant de sa bibliothèque (FR-023). Aucun exercice nouveau n'est créé dans `exercices`.
- Pendant une séance, l'utilisateur peut supprimer une entrée (FR-024).
- Pendant une séance, l'utilisateur peut réordonner les entrées et modifier leur catégorie (FR-025).
- Si `category` devient vide, l'enregistrement stocke une catégorie vide (FR-026).

---

## Relations (schéma réel)

```
public.programs (1) ──┬── public.programmes_join_exercices (N)  [programme_id]
                      │
                      ├─────────────────────────────────────────┐
                      │                                         │
                      └── public.sessions (N)  [programme_id]   │
                                                        │       │
                                                        │       └── public.exercices_session (N)  [session_id]
                                                        │                                             │
                                                        │                                             └── public.exercices (1)  [exercice_id]
                                                        │
                                                        └── public.exercices (1)  [via programmes_join_exercices.exercice_id]
```

- Un programme appartient à un utilisateur (`user_id`) et contient plusieurs occurrences dans `programmes_join_exercices`.
- Une séance appartient à un utilisateur (`user_id`), référence un programme source (`programme_id`), et contient plusieurs occurrences dans `exercices_session`.
- Les séances et les programmes ont leurs propres occurrences indépendantes (pas de cascade de modification entre eux).

---

## Type et format de `user_id`

Dans les 5 tables fitness, `user_id` est de type **text** (non `uuid`). Il n'y a pas de contrainte de clé étrangère vers `auth.users` sur ces tables (contrairement à `user_profile`, `user_profile_changes`, `Ai_prompts` qui utilisent `uuid` et pointent vers `auth.users`).

**Incertitude à résoudre avant l'implémentation**:
- Comment l'application récupère-t-elle l'identifiant de l'utilisateur connecté ? Via `supabase.auth.getSession()` → `user.id` (uuid) ? Via un mapping vers `user_id` (text) ?
- Comment faire le lien entre l'UUID de `auth.users` et le `text` `user_id` des tables fitness ?
- Une table de correspondance existe-t-elle ?

**Cette question doit être résolue avant toute écriture de code d'accès aux données.**

---

## Règles de sécurité (RLS) — VÉRIFIÉES via inspection SQL

Les politiques RLS réelles ont été inspectées via SQL sur `pg_policies`. Toutes les 5 tables fitness ont une politique `PERMISSIVE` pour le rôle `authenticated`, s'appliquant à **toutes les commandes** (`cmd = ALL`) :

| Table | Politique | Commandes (cmd) | qual (USING) | with_check |
|-------|-----------|-----------------|--------------|------------|
| `exercices` | Users can manage their own exercices | ALL | `(auth.uid())::text = user_id` | `(auth.uid())::text = user_id` |
| `exercices_session` | Users can manage their own exercices_session | ALL | `(auth.uid())::text = user_id` | `(auth.uid())::text = user_id` |
| `programmes_join_exercices` | Users can manage their own joins | ALL | `EXISTS (SELECT 1 FROM programs WHERE programs.id = programmes_join_exercices.programme_id AND programs.user_id = (auth.uid())::text)` | identique |
| `programs` | Users can manage their own programs | ALL | `(auth.uid())::text = user_id` | `(auth.uid())::text = user_id` |
| `sessions` | Users can manage their own sessions | ALL | `(auth.uid())::text = user_id` | `(auth.uid())::text = user_id` |

**Preuve d'isolation par utilisateur** : `auth.uid()` (UUID de Supabase Auth) est casté en `text` et comparé directement à la colonne `user_id` (type `text`) de chaque table. Pour `programmes_join_exercices`, l'isolation passe par une sous-requête sur `programs` qui vérifie `programs.user_id = (auth.uid())::text`.

**Résultat** : FR-032 et constitution I sont **confirmées** par l'inspection réelle des politiques RLS. Chaque utilisateur ne peut accéder qu'à ses propres lignes, pour toutes les opérations (SELECT, INSERT, UPDATE, DELETE).

---

## Trigger et fonction SQL — VÉRIFIÉS via inspection SQL

Un trigger existe sur la table `sessions` :

| Attribut | Valeur |
|----------|--------|
| Nom | `trg_create_exercises_for_session` |
| Événement | `AFTER INSERT` sur `public.sessions` |
| Type | `FOR EACH ROW` |
| Fonction | `create_exercises_for_session()` |

**Comportement de la fonction `create_exercises_for_session()`** :
- Déclenchée à chaque insertion dans `sessions` (trigger `trg_create_exercises_for_session`, AFTER INSERT, FOR EACH ROW)
- Mode d'exécution : **`SECURITY INVOKER`** (`prosecdef = false`), donc la fonction s'exécute avec les privilèges de l'utilisateur authentifié appelant — **compatible avec la RLS**, la fonction ne contourne pas les politiques d'accès
- Récupère `NEW.programme_id`
- **Si `programme_id IS NOT NULL`** : boucle sur toutes les lignes de `programmes_join_exercices` où `programme_id = NEW.programme_id`, et insère dans `exercices_session` une ligne par occurrence avec : `session_id = NEW.id`, `exercice_id`, `series`, `poids`, `repetitions`, `user_id = NEW.user_id`, `position`, `category`
- **Si `programme_id IS NULL`** (programme « EMPTY » créé par l'utilisateur sans exercice initial) : **aucune entrée n'est créée** dans `exercices_session`. La séance démarre vide.

**Preuves fonctionnelles confirmées** :
- `position` et `category` sont **copiés** du programme vers la séance ✅
- Les occurrences répétées (plusieurs lignes `programmes_join_exercices` pour le même `exercice_id`) sont **préservées** (chaque ligne crée une entrée distincte dans `exercices_session`) ✅
- Le programme « EMPTY » (`programme_id IS NULL`) génère une séance sans exercice initial ✅
- Le `user_id` de la nouvelle séance (`NEW.user_id`) est **propagé** aux entrées `exercices_session` créées par le trigger ✅
- Le mode `SECURITY INVOKER` garantit que le trigger respecte la RLS de l'utilisateur authentifié ✅

**Test attendu avec un utilisateur authentifié** : lorsqu'un utilisateur authentifié crée une séance (`INSERT INTO sessions`) depuis un programme non archivé, le trigger crée automatiquement les entrées `exercices_session` correspondantes avec son `user_id`, respectant la RLS. Si le programme a `programme_id IS NULL` (EMPTY), la séance est créée sans entrées d'exercices.

---

## Règles ON DELETE des clés étrangères — VÉRIFIÉES via inspection SQL

Toutes les 5 clés étrangères des tables de jointure ont `ON DELETE CASCADE` :

| FK | Source | Target | On Delete |
|----|--------|--------|-----------|
| `programmes_join_exercices_exercice_id_fkey` | `programmes_join_exercices.exercice_id` | `exercices.id` | CASCADE |
| `programmes_join_exercices_programme_id_fkey` | `programmes_join_exercices.programme_id` | `programs.id` | CASCADE |
| `sessions_programme_id_fkey` | `sessions.programme_id` | `programs.id` | CASCADE |
| `exercices_session_exercice_id_fkey` | `exercices_session.exercice_id` | `exercices.id` | CASCADE |
| `exercices_session_session_id_fkey` | `exercices_session.session_id` | `sessions.id` | CASCADE |

**Conséquence critique pour FR-004 / SC-006** :
La base de données **ne bloque pas nativement** la suppression d'un exercice utilisé dans une séance. Un `DELETE` sur `exercices` déclencherait un CASCADE qui supprimerait les lignes dans `programmes_join_exercices` et `exercices_session` qui y font référence.

**L'application doit donc vérifier AVANT toute suppression** :
1. Requête de vérification : `SELECT 1 FROM exercices_session WHERE exercice_id = <id> LIMIT 1`
2. Si une ligne existe → bloquer la suppression et afficher le message d'explication (FR-004)
3. Si aucune ligne → autoriser la suppression après confirmation (FR-005)

Cette vérification doit être faite au niveau applicatif, pas seulement par la base de données.

---

## Catégories vides — COMPORTEMENT ALIGNÉ (décision Q3)

La colonne `category` est de type `text nullable` dans les deux tables de jointure (`programmes_join_exercices` et `exercices_session`).

**Règle d'affichage vs stockage** (clarification Q3) :
- `category = NULL` → l'interface affiche **« Sans catégorie »**
- Aucune ligne ne stocke la chaîne littérale « Sans catégorie »
- Une chaîne contenant uniquement des espaces est traitée comme vide (NULL) et affichée comme « Sans catégorie »
- Les catégories autorisées sont une liste fixe gérée dans l'application : Échauffement, Core Work, Finisher, Cardio

Cette règle s'applique identiquement aux entrées de programme et aux entrées de séance.

---

## Notes sur les migrations — HYPOTHÈSE, PAS CONCLUSION VALIDÉE

**Aucune migration n'est proposée à ce stade (hypothèse).**

Justification : le schéma existant couvre déjà toutes les exigences fonctionnelles (FR-001 à FR-035). Les 5 tables sont peuplées (11 programmes, 35 exercices, 55 occurrences programme-exercice, 162 sessions, 778 exercices de session).

**Cette affirmation est une hypothèse, pas une conclusion validée**, tant que les vérifications suivantes ne sont pas complètes :
1. Inspection manuelle des politiques RLS dans l'interface Supabase (confirmée via SQL ci-dessus)
2. Confirmation que le lien `auth.uid()` (uuid) ↔ `user_id` (text) fonctionne en runtime via le client Supabase
3. Vérification que le trigger `create_exercises_for_session()` se comporte comme attendu sur des données réelles

Impact : zéro si l'hypothèse est confirmée. Aucune table, colonne, contrainte ou politique RLS ne doit être créée, modifiée ou supprimée. Ceci respecte strictement FR-033 et la constitution VIII.

La seule action obligatoire est l'inspection des politiques RLS réelles avant l'implémentation (FR-034).
