---
generated_by: retro-doc
generated_at: "2026-10-23T12:30:00Z"
source_commit: "9a004e0"
source_dirty: true
scope: "repository"
phase: "R+M"
---

# Questions ouvertes — TrackMe

## 1. Bloquantes (RÉSOLUES — Décisions produit)

### Q-001 — Historique désactivé dans le commit courant ✅ **RÉSOLU**
- **Décision** : Route `/history` et bouton navbar volontairement commentés. Page `History.jsx` existe mais inaccessible via UI.
- **Action** : Spécification mise à jour (US4 note ajoutée, FR-027 note ajoutée). Tâches T057/T058 requalifiées ouvertes.
- **Statut** : Décision acceptée, documentée dans constitution.md § "Exceptions acceptées".

### Q-002 — Swipe mobile non implémenté malgré T076 cochée ✅ **RÉSOLU**
- **Décision** : Swipe retiré volontairement. FR-038 marquée non applicable. T076 requalifiée `[ ]`.
- **Action** : Spécification mise à jour (FR-038 retirée). Tâche T076 mise à jour.
- **Statut** : Décision acceptée, documentée dans constitution.md § "Exceptions acceptées".

## 2. Importantes (RÉSOLUES — Décisions produit)

### Q-003 — KPI « programs » compte les archivés ✅ **RÉSOLU**
- **Décision** : KPI "programs" compte tous les programmes (y compris archivés), décision produit volontaire.
- **Action** : Spec FR-036 mise à jour avec note. Tâche T073 mise à jour avec note.
- **Statut** : Décision acceptée, documentée dans constitution.md § "Exceptions acceptées".

### Q-004 — FirebaseTest inaccessible
- Contexte : route `/firebase-test` commentée.
- Preuve : `src/App.jsx:38`.
- Impact : FR-040 partiel.
- **Décision** : Route volontairement désactivée. FR-040 note ajoutée. Tâche T079 note ajoutée.

### Q-004 — FirebaseTest inaccessible
- Contexte : route `/firebase-test` commentée.
- Preuve : `src/App.jsx:38`.
- Impact : FR-040 partiel.

### Q-005 — RLS et trigger non vérifiables
- Contexte : pas de SQL dans le repo; policies et trigger décrits dans specs/data-model.
- Impact : FR-020, FR-032, SC-012 `unverifiable`.
- Options : inspection SQL via MCP Supabase; création d'un projet de test.

## 3. Mineures

### Q-006 — Cache mémoire et invalidation
- Risque de données périmées si une mutation oublie l'invalidation.
- Preuve : `src/services/exerciseService.js:1-20`.

### Q-007 — Wildcards dans la recherche
- `searchExercises` utilise `%${searchTerm}%` sans échapper `%`/`_`.
- Preuve : `src/services/exerciseService.js:55`.

## 4. Format d'une question

Contexte, preuve, impact, options, recommandation, propriétaire, échéance.

## 5. Notes humaines

<!-- human:start -->
<!-- Zone réservée aux annotations humaines. Ne pas écraser lors d'une régénération. -->
<!-- human:end -->
