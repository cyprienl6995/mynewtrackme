---
generated_by: retro-doc
generated_at: "2026-10-23T12:30:00Z"
source_commit: "9a004e0"
source_dirty: true
scope: "repository"
phase: "R"
---

# Risques et dette — TrackMe

## 1. Synthèse par sévérité

| Sévérité | Nombre | Principaux items |
|----------|--------|------------------|
| Blocker | 0 | — |
| High | 2 | Historique inaccessible via UI ; tests RLS/trigger absents |
| Medium | 5 | Swipe non implémenté ; KPI programs inclut archivés ; FR-040 inaccessible ; cache périmé ; duplication résiduelle |
| Low | Plusieurs | Accessibilité partielle, service worker, taille des fichiers |

## 2. Sécurité et confidentialité

- ✅ Clés Supabase anon côté client (normal, RLS fait foi) — `src/services/supabaseClient.js`
- ✅ Pas de `dangerouslySetInnerHTML`/`eval` détecté
- ✅ Filtres `user_id` ajoutés explicitement dans `fetchProgramEntries`, `fetchSessionEntries`, `fetchAllProgramEntries`, `fetchAllSessionEntries` (défense en profondeur)
- ⚠️ Validation non enforced en DB (dépend du client) — `src/lib/validation.js`
- ⚠️ RLS non vérifiable statiquement (pas de SQL dans le repo)

## 3. Intégrité des données

- ✅ Suppression d'exercice : vérification sur les deux tables (`exercices_session` ET `programmes_join_exercices`) avant suppression — `src/services/exerciseService.js`
- ⚠️ Check-then-delete (TOCTOU) — durci (erreur bloquante) mais pas atomique
- ⚠️ Cascade ON DELETE CASCADE sur les FK (selon specs) — non vérifiable SQL
- ⚠️ Clone de séance dépend du trigger DB (non vérifiable)
- ⚠️ Cache mémoire 30s avec invalidation manuelle — risque de données périmées si oubli

## 4. Performance et résilience

- ✅ Bundle principal ~486 kB après code-splitting (React.lazy/Suspense)
- ✅ Pagination exercices (`fetchExercisesPage`, `searchExercisesPage`) et séances (`fetchSessionsPage`)
- ✅ Cache centralisé `src/lib/cacheStore.js` créé (à intégrer progressivement dans les services)
- ⚠️ Pas de pagination sur `fetchAllProgramEntries` / `fetchAllSessionEntries` (utilisés pour KPI Home)
- ⚠️ Cache service worker sur documents HTML (risque version périmée après déploiement)
- ⚠️ Pas de retry explicite sur les requêtes Supabase (timeout 15s configuré)

## 5. Maintenabilité

- ✅ `EntryRow.jsx` remplace `ProgramEntryRow.jsx` + `SessionEntryRow.jsx` (déduplication)
- ✅ `ProgramList.jsx` extrait des onglets de `Program.jsx`
- ⚠️ Fichiers très gros : `Program.jsx` (1071 lignes), `Exercises.jsx` (~837 lignes), `Home.jsx` (300+ lignes)
- ⚠️ Duplication des calculs KPI dans Home, Program, Session, MonthlyIntensityChart
- ⚠️ Cache mémoire dispersé dans chaque service (invalidation à maintenir) — `cacheStore.js` disponible pour migration

## 6. TODO/FIXME/HACK

Aucun TODO/FIXME/HACK trouvé dans `src/` (grep).

## 7. Croisement avec AUDIT.md

- ✅ R2 (deleteExercise vérifie l'erreur) — implémenté
- ✅ R3 (batch insert session→programme) — implémenté
- ➖ R1 (filtres user_id standardisés) — retiré, puis réintroduit partiellement (défense en profondeur sur 4 fonctions)
- ⚠️ R4 (reorder atomique via RPC) — non implémenté
- ⚠️ R5 (propagation erreurs secondaires) — partiellement implémenté dans Home.jsx

## 8. Actions recommandées (priorité)

1. **High** : Réactiver la route `/history` et le lien navbar
2. **High** : Ajouter les tests RLS/trigger (T013, T041-T042) sur un projet Supabase de test
3. **Medium** : Implémenter le swipe mobile ou requalifier (T076)
4. **Medium** : Corriger KPI programs (archivés) si décision produit change
5. **Medium** : Intégrer `cacheStore.js` dans tous les services pour remplacer les caches dispersés
6. **Medium** : Découper `Program.jsx` en sous-composants (`ProgramList`, `ProgramDetail`, `ProgramForm`)
7. **Basse** : Ajouter `aria-label` sur tous les boutons icon-only restants
8. **Basse** : Pagination sur `fetchAllProgramEntries` / `fetchAllSessionEntries`

## 9. Notes humaines

<!-- human:start -->
<!-- Zone réservée aux annotations humaines. Ne pas écraser lors d'une régénération. -->
<!-- human:end -->