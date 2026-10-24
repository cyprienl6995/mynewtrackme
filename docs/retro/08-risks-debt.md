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

- Blocker : 0
- High : 2 (historique inaccessible via UI; tests absents)
- Medium : 5 (swipe non implémenté, KPI programs archivés, FR-040 inaccessible, cache périmé, duplication)
- Low : plusieurs (accessibilité, service worker, tailles de fichiers)

## 2. Sécurité et confidentialité

- Clés Supabase anon côté client (normal, RLS fait foi) — `src/services/supabaseClient.js`.
- Pas de `dangerouslySetInnerHTML`/`eval` détecté.
- Validation non enforced en DB (dépend du client) — `src/lib/validation.js`.
- RLS non vérifiable statiquement (pas de SQL dans le repo).

## 3. Intégrité des données

- Suppression d'exercice : check-then-delete (TOCTOU) — durci (erreur bloquante) mais pas atomique.
- Cascade ON DELETE CASCADE sur les FK (selon specs) — non vérifiable SQL.
- Clone de séance dépend du trigger DB (non vérifiable).
- Cache mémoire 30 s avec invalidation manuelle — risque de données périmées si oubli.

## 4. Performance et résilience

- Bundle principal ~486 kB après code-splitting.
- Pas de pagination sur les listes (exercices, séances).
- Cache service worker sur documents HTML (risque version périmée).
- Pas de retry/timeout explicite.

## 5. Maintenabilité

- Fichiers très gros : Program.jsx (1175 lignes), Exercises.jsx (837 lignes).
- Duplication des calculs KPI dans Home, Program, Session, MonthlyIntensityChart.
- Cache mémoire dispersé dans chaque service (invalidation à maintenir).

## 6. TODO/FIXME/HACK

Aucun TODO/FIXME/HACK trouvé dans `src/` (grep).

## 7. Croisement avec AUDIT.md

- Points confirmés : RLS fait foi, trigger clone, ON DELETE CASCADE, user_id text vs uuid.
- Obsolètes : R1 retiré (RLS fait foi).
- Non vérifiables : policies RLS exactes, types SQL, trigger comportement.

## 8. Actions recommandées

1. Réactiver la route /history et le lien navbar (high).
2. Implémenter le swipe mobile ou requalifier T076 (medium).
3. Corriger KPI programs (archivés) (medium).
4. Ajouter les tests manquants (high).
5. Documenter les extensions (MonthlyIntensityChart, Transformer en programme, cache) (low).

## 9. Notes humaines

<!-- human:start -->
<!-- Zone réservée aux annotations humaines. Ne pas écraser lors d'une régénération. -->
<!-- human:end -->
