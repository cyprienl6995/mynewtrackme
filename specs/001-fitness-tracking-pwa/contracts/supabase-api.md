# Contrat d'intégration Supabase — fitness-tracking-pwa

**Feature**: PWA de suivi de musculation  
**Date**: 17/10/2026  
**Contexte**: L'application frontend appelle directement le projet Supabase existant (`https://iskwttvqrvjeeshcikcy.supabase.co`, schéma `public`). Aucun backend séparé. Les noms de tables, colonnes et types ci-dessous proviennent de l'inspection réelle du schéma.

---

## Principe général

Tous les contrats ci-dessous utilisent les noms réels de tables et colonnes du schéma Supabase déployé. Aucun nom n'est inventé. Avant toute écriture de code, l'inspection des politiques RLS réelles est obligatoire (FR-034).

---

## 1. Authentification

| Action | Méthode Supabase | Entrée | Sortie |
|--------|------------------|--------|--------|
| Se connecter | `supabase.auth.signInWithPassword({ email, password })` | email, password | session, user (uuid) |
| Se déconnecter | `supabase.auth.signOut()` | — | session terminée |
| Récupérer la session | `supabase.auth.getSession()` | — | session active ou null |
| Écouter les changements d'auth | `supabase.auth.onAuthStateChange(callback)` | — | événement |

**Incertitude à résoudre**: Le `user.id` retourné par Supabase est un `uuid`. Les tables fitness utilisent `user_id` de type `text`. Comment faire le lien entre les deux ? Une table de correspondance ou une conversion est-elle nécessaire ? Cette question doit être résolue avant l'implémentation.

**Règle de sécurité**: Aucun secret, mot de passe ou jeton sensible n'est exposé au client ni au dépôt (constitution I).

---

## 2. Exercices de bibliothèque — table `public.exercices`

### Lire la liste (FR-001, FR-002)

| Action | Requête Supabase | Filtres |
|--------|------------------|---------|
| Lister tous les exercices | `supabase.from('exercices').select('*').eq('user_id', <user_id>)` | `user_id` de l'utilisateur connecté |
| Rechercher par nom | `supabase.from('exercices').select('*').ilike('name', '%terme%').eq('user_id', <user_id>)` | `user_id` + `name ILIKE %terme%` |

### Créer un exercice (FR-003)

| Action | Requête Supabase | Entrée |
|--------|------------------|--------|
| Insérer | `supabase.from('exercices').insert({...})` | name, description, muscle_group, repetitions, series, poids, user_id |

**Validation**: `name` non vide après trim. `repetitions`, `series`, `poids` ≥ 0 si fournis.

### Modifier un exercice (FR-003)

| Action | Requête Supabase | Entrée |
|--------|------------------|--------|
| Mettre à jour | `supabase.from('exercices').update({...}).eq('id', id).eq('user_id', <user_id>)` | champs modifiables, id, user_id |

### Supprimer un exercice (FR-004, FR-005)

| Action | Requête Supabase | Condition |
|--------|------------------|-----------|
| Vérifier usage en séance | `supabase.from('exercices_session').select('id').eq('exercice_id', id).limit(1)` | Si retourne des rows → **blocage absolu** (FR-004, SC-006) |
| Vérifier usage dans un programme | `supabase.from('programmes_join_exercices').select('id').eq('exercice_id', id).limit(1)` | Si retourne des rows → **blocage applicatif** (protection des programmes via ON DELETE CASCADE) |
| Supprimer | `supabase.from('exercices').delete().eq('id', id).eq('user_id', <user_id>)` | Seulement si aucune des deux requêtes ne retourne de rows |

**Messages de blocage** :
- Usage en séance : « Cet exercice a déjà été utilisé dans une séance. Vous pouvez modifier son contenu, mais pas le supprimer. »
- Usage dans un programme : « Cet exercice est utilisé dans un ou plusieurs programmes. Supprimez d'abord ses occurrences dans les programmes avant de pouvoir le supprimer de la bibliothèque. »

**Limites de la vérification uniquement applicative** :
- Toutes les FK ont `ON DELETE CASCADE` : la base ne bloque pas nativement la suppression.
- Une vérification uniquement sur `exercices_session` est **insuffisante** : elle ne détecterait pas qu'un exercice est utilisé dans un programme, et la cascade supprimerait silencieusement les entrées de programme.
- La vérification doit couvrir **les deux tables** (`exercices_session` et `programmes_join_exercices`) avant toute suppression.
- Même avec une vérification applicative, il existe une fenêtre de concurrence (TOCTOU) entre la vérification et la suppression. Cette fenêtre ne peut être fermée qu'au niveau de la base (par ex. `ON DELETE RESTRICT`), ce qui n'est pas le cas ici et ne peut pas être modifié sans changer le schéma.

---

## 3. Programmes — table `public.programs`

### Lire la liste (FR-006, User Story 4)

| Action | Requête Supabase | Filtres |
|--------|------------------|---------|
| Lister les programmes | `supabase.from('programs').select('*').eq('user_id', <user_id>)` | `user_id` de l'utilisateur connecté |
| Programmes utilisables | ajouter `.eq('archive', false)` | |
| Programmes archivés | ajouter `.eq('archive', true)` | |

### Créer un programme (FR-006)

| Action | Requête Supabase | Entrée |
|--------|------------------|--------|
| Insérer | `supabase.from('programs').insert({...})` | name, description, user_id, archive = false |

**Validation**: `name` non vide après trim.

### Modifier un programme (FR-006, FR-016)

| Action | Requête Supabase | Entrée |
|--------|------------------|--------|
| Mettre à jour (nom, archivage, description) | `supabase.from('programs').update({...}).eq('id', id).eq('user_id', <user_id>)` | name, description, archive |

---

## 4. Exercices de programme — table `public.programmes_join_exercices`

### Lire les entrées d'un programme (FR-006, User Story 2)

| Action | Requête Supabase | Filtres |
|--------|------------------|---------|
| Lister les entrées | `supabase.from('programmes_join_exercices').select('*').eq('programme_id', id).eq('user_id', <user_id>).order('position', { ascending: true })` | `programme_id`, `user_id` |

### Ajouter un exercice au programme (FR-007, FR-008)

| Action | Requête Supabase | Entrée |
|--------|------------------|--------|
| Insérer une occurrence | `supabase.from('programmes_join_exercices').insert({...})` | programme_id, exercice_id, series, poids, repetitions, position, category, user_id |

**Règle**: Plusieurs occurrences du même `exercice_id` dans un même `programme_id` sont autorisées (FR-008).

### Modifier une entrée de programme (FR-005, FR-010, FR-013)

| Action | Requête Supabase | Entrée |
|--------|------------------|--------|
| Mettre à jour | `supabase.from('programmes_join_exercices').update({...}).eq('id', id)` | series, poids, repetitions, position, category |

**Règle**: La modification n'affecte pas l'exercice de bibliothèque ni les autres occurrences (FR-010). La sauvegarde est explicite (FR-013).

### Retirer une entrée de programme (FR-014)

| Action | Requête Supabase | Entrée |
|--------|------------------|--------|
| Supprimer l'occurrence | `supabase.from('programmes_join_exercices').delete().eq('id', id)` | id |

**Règle**: Ne supprime pas l'exercice de bibliothèque ni les occurrences dans `exercices_session` (FR-014).

---

## 5. Séances — table `public.sessions`

### Lancer une séance depuis un programme (FR-019, FR-020)

| Action | Requête Supabase | Processus |
|--------|------------------|-----------|
| Créer la séance | `supabase.from('sessions').insert({...})` | name = « Session du DD/MM/YYYY », created_at (auto), programme_id, user_id, notes = null |
| Cloner les entrées | `supabase.from('exercices_session').insert([...])` | Une entrée par ligne de `programmes_join_exercices`, copiant exercice_id, position, series, poids, repetitions, category |

**Règle**: La séance reçoit une copie indépendante des entrées du programme. Les modifications ultérieures du programme n'affectent pas la séance (FR-020, FR-028).

**Programme « EMPTY » (FR-021)**: Créé par l'utilisateur comme n'importe quel programme. Aucun seed automatique. Une séance lancée depuis EMPTY démarre sans exercice initial (aucune ligne dans `programmes_join_exercices` pour ce programme).

### Modifier une entrée de séance (FR-022, FR-025, FR-026)

| Action | Requête Supabase | Entrée |
|--------|------------------|--------|
| Mettre à jour | `supabase.from('exercices_session').update({...}).eq('id', id)` | series, poids, repetitions, category |

**Règle**: Si `category` devient vide, l'enregistrement stocke NULL ou chaîne vide (FR-026).

### Ajouter un exercice à une séance (FR-023)

| Action | Requête Supabase | Entrée |
|--------|------------------|--------|
| Insérer une occurrence | `supabase.from('exercices_session').insert({...})` | session_id, exercice_id (existant dans `exercices`), position, series, poids, repetitions, category, user_id |

**Règle**: Aucun exercice nouveau n'est créé dans `exercices`. L'exercice doit déjà exister dans la bibliothèque de l'utilisateur.

### Supprimer une entrée de séance (FR-024)

| Action | Requête Supabase | Entrée |
|--------|------------------|--------|
| Supprimer l'occurrence | `supabase.from('exercices_session').delete().eq('id', id)` | id |

**Règle**: Ne modifie pas le programme ni la bibliothèque (FR-024).

### Lire l'historique des séances (FR-027, User Story 4)

| Action | Requête Supabase | Filtres |
|--------|------------------|---------|
| Lister les séances | `supabase.from('sessions').select('*, exercices_session(*)').eq('user_id', <user_id>).order('created_at', { ascending: false })` | `user_id` de l'utilisateur connecté |

**Règle**: Les séances précédentes sont conservées et consultables. Les modifications du programme source n'affectent pas une séance existante (FR-028).

### Modifier une séance existante (nom, notes)

| Action | Requête Supabase | Entrée |
|--------|------------------|--------|
| Mettre à jour | `supabase.from('sessions').update({ name, notes }).eq('id', id).eq('user_id', <user_id>)` | name, notes |

**Règle (clarification Q1)**: La séance est considérée comme terminée dès sa création. Aucun statut de clôture n'est enregistré. La dernière séance créée peut être modifiée (nom, notes, valeurs des entrées).

---

## 6. États de connexion et d'erreur (FR-031)

| État | Gestion frontend | Affichage utilisateur |
|------|------------------|----------------------|
| Chargement | Indicateur de chargement | « Chargement... » |
| Sauvegarde en cours | Indicateur sur le bouton | « Sauvegarde en cours... » |
| Sauvegarde réussie | Confirmation temporaire | « Enregistré » |
| Sauvegarde échouée | Message d'erreur explicite, saisies conservées | « Erreur de sauvegarde : [détail]. Vos saisies sont conservées. » |
| Connexion Supabase échouée | Message de limitation | « Connexion indisponible. Réessayez plus tard. » |
| Accès non autorisé (RLS) | Message d'erreur | « Accès non autorisé. » |

---

## 7. Règles de sécurité (RLS) — VÉRIFIÉES via inspection SQL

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

## 8. Trigger et fonction SQL — VÉRIFIÉS via inspection SQL

**Trigger** : `trg_create_exercises_for_session` — `AFTER INSERT` sur `public.sessions`, `FOR EACH ROW`, exécute `create_exercises_for_session()`.

**Fonction `create_exercises_for_session()`** :
- Mode d'exécution : **`SECURITY INVOKER`** (`prosecdef = false`), donc la fonction s'exécute avec les privilèges de l'utilisateur authentifié appelant — **compatible avec la RLS**, elle ne contourne pas les politiques d'accès
- Récupère `NEW.programme_id`
- Si `programme_id IS NOT NULL` : boucle sur `programmes_join_exercices` WHERE `programme_id = NEW.programme_id`, insère dans `exercices_session` avec `session_id = NEW.id`, `exercice_id`, `series`, `poids`, `repetitions`, `user_id = NEW.user_id`, `position`, `category`
- Si `programme_id IS NULL` (programme « EMPTY ») : **aucune entrée créée** dans `exercices_session`

**Preuves confirmées** :
- `position` et `category` sont **copiés** du programme vers la séance ✅
- Les occurrences répétées sont **préservées** (une ligne `exercices_session` par ligne `programmes_join_exercices`) ✅
- Le programme « EMPTY » génère une séance sans exercice initial ✅
- Le `user_id` de la nouvelle séance (`NEW.user_id`) est **propagé** aux entrées `exercices_session` créées par le trigger ✅
- Le mode `SECURITY INVOKER` garantit que le trigger respecte la RLS de l'utilisateur authentifié ✅

---

## 9. Règles ON DELETE et suppression d'exercice utilisé — VÉRIFIÉES via inspection SQL

Toutes les 5 clés étrangères ont `ON DELETE CASCADE` :

| FK | Source | Target | On Delete |
|----|--------|--------|-----------|
| `programmes_join_exercices_exercice_id_fkey` | `programmes_join_exercices.exercice_id` | `exercices.id` | CASCADE |
| `programmes_join_exercices_programme_id_fkey` | `programmes_join_exercices.programme_id` | `programs.id` | CASCADE |
| `sessions_programme_id_fkey` | `sessions.programme_id` | `programs.id` | CASCADE |
| `exercices_session_exercice_id_fkey` | `exercices_session.exercice_id` | `exercices.id` | CASCADE |
| `exercices_session_session_id_fkey` | `exercices_session.session_id` | `sessions.id` | CASCADE |

**Conséquence critique pour FR-004 / SC-006** :
La base de données **ne bloque pas nativement** la suppression d'un exercice utilisé dans une séance. Un `DELETE` sur `exercices` déclencherait un CASCADE supprimant les lignes dans `programmes_join_exercices` et `exercices_session`.

**L'application doit vérifier AVANT toute suppression** (niveau applicatif) :
```sql
SELECT 1 FROM exercices_session WHERE exercice_id = <id> LIMIT 1
-- Si une ligne existe → bloquer, afficher message d'explication (FR-004)
-- Si aucune ligne → autoriser après confirmation (FR-005)
```

**Test attendu avec un utilisateur authentifié** : lorsqu'un utilisateur authentifié crée une séance depuis un programme non archivé, le trigger crée automatiquement les entrées `exercices_session` avec son `user_id`. Une tentative de suppression de l'exercice source doit être bloquée applicativement (car l'exercice est référencé dans `exercices_session`), même si la base permettrait le CASCADE.

---

## 10. Catégories vides — COMPORTEMENT ALIGNÉ (décision Q3)

La colonne `category` est de type `text nullable` dans `programmes_join_exercices` et `exercices_session`.

| Valeur stockée | Affichage utilisateur |
|----------------|----------------------|
| `NULL` | « Sans catégorie » |
| Chaîne vide `''` | « Sans catégorie » |
| Chaîne uniquement espaces | « Sans catégorie » |
| « Échauffement », « Core Work », « Finisher », « Cardio » | Valeur affichée telle quelle |

**Règle** : Aucune ligne ne stocke la chaîne littérale « Sans catégorie ». Cette valeur est purement d'affichage.

---

## 11. Notes d'implémentation

- Les noms réels de tables et colonnes sont confirmés par l'inspection du schéma Supabase (aucune invention).
- Aucune table `categories` dédiée n'est nécessaire (clarification Q3).
- **Aucune migration n'est proposée à ce stade (hypothèse, pas conclusion validée)** : voir notes sur les migrations dans `data-model.md`.
- Le lien entre `auth.users` (uuid) et `user_id` (text) est géré par le cast `(auth.uid())::text = user_id` dans les politiques RLS.
