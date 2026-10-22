# Audit TrackMe — code, appels Supabase et recommandations

> Statut : à valider. Aucune modification appliquée à ce stade (hors corrections KPI et fonctionnalité "Transformer en programme" déjà livrées).

## 1. Synthèse

- Application fonctionnelle, build/lint/tests OK.
- Architecture services/pages cohérente, RLS bien comprise et documentée.
- Principaux risques : défense en profondeur incomplète sur les filtres `user_id`, gestion d'erreurs partielle, opérations séquentielles (N+1) sur la duplication session→programme, absence de pagination/limites, tests d'intégration non écrits.
- Recommandation globale : durcir les services (filtres, erreurs, batch) et ajouter les tests RLS/trigger avant toute mise en production élargie.

## 2. Appels Supabase / services

### 2.1 Points positifs

- Client singleton `src/services/supabaseClient.js` avec persistSession/autoRefresh.
- `getCachedUserId()` centralise la récupération de l'UUID casté en text, compatible RLS.
- Services séparés par domaine (exercices, programmes, séances).
- `deleteExercise` vérifie les deux tables de référence (séances et programmes) avant suppression — correct au regard du CASCADE.
- `createProgramFromSession` copie fidèlement les entrées.

### 2.2 Risques & incohérences

1. **Filtrage `user_id` incohérent (défense en profondeur)**
   - `fetchProgramEntries`, `fetchSessionEntries` : pas de filtre `user_id` (reposent uniquement sur la RLS).
   - `updateProgram`, `removeProgramEntry`, `updateProgramEntry`, `updateSessionEntry`, `removeSessionEntry` : certains filtrent par `user_id`, d'autres non.
   - `fetchSessions`, `fetchExercises`, `fetchAllProgramEntries`, `fetchAllSessionEntries` : reposent sur la RLS.
   - Risque : si une policy RLS est modifiée/relâchée, fuite ou écriture cross-user possible côté client.

2. **Gestion d'erreurs incomplète**
   - `deleteExercise` : `const { data: sessionRefs } = await supabase...` sans vérification de `error`. Si la requête échoue, `sessionRefs` est `undefined` → traité comme "aucune référence" → suppression autorisée à tort. **Risque élevé.**
   - Home.jsx / Program.jsx : erreurs secondaires (sessions, exercices) sont silencieusement remplacées par des tableaux vides → masque les problèmes réseau/RLS.
   - `fetchProgramEntries` / `fetchSessionEntries` : pas de contrôle d'authentification préalable (contrairement aux autres services).

3. **Opérations séquentielles (N+1)**
   - `createProgramFromSession` appelle `addProgramEntry` en boucle `await` séquentiel. Lent et non atomique (échec partiel possible).
   - Reorder dans Program.jsx : deux `updateProgramEntry` séquentiels; si le second échoue, positions incohérentes.

4. **Absence de pagination / limites**
   - `fetchAllProgramEntries`, `fetchAllSessionEntries`, `fetchSessions`, `fetchExercises` chargent tout. OK à petite échelle, mais à surveiller (KPI Home).

5. **TOCTOU sur la suppression d'exercice**
   - Vérification puis suppression non atomiques. Documenté; la vraie protection devrait être une contrainte DB (`ON DELETE RESTRICT`) ou une RPC transactionnelle.

6. **Cache utilisateur (`getCachedUserId`, TTL 30s)**
   - Peut servir un id stale si la session expire mid-usage → requêtes échouent silencieusement côté RLS. Acceptable mais à documenter.

7. **Recherche `ilike` avec saisie utilisateur**
   - `%${searchTerm}%` : caractères `%`/`_` de l'utilisateur agissent comme wildcards. Mineur (pas d'injection SQL côté client Supabase), mais comportement inattendu.

### 2.3 Recommandations (à valider)

- **R1** : ~~Standardiser les filtres `user_id`~~ — retiré à la demande (RLS fait foi).
- **R2** : ✅ Implémenté — `deleteExercise` vérifie `error` sur les deux requêtes de référence; en cas d'erreur, blocage + message.
- **R3** : ✅ Implémenté — insert batch dans `createProgramFromSession`.
- **R4** : Rendre le reorder atomique via une RPC Supabase ou un update unique. *Impact : moyen.*
- **R5** : Propager (ou au moins logger) les erreurs secondaires dans Home/Program au lieu de les masquer. *Impact : faible.*
- **R6** : Ajouter des limites/pagination ou une RPC d'agrégation pour les KPI (Home). *Impact : moyen, optionnel à cette échelle.*
- **R7** : Échapper les wildcards dans `searchExercises` (`%`, `_`). *Impact : faible.*
- **R8** : Ajouter un contrôle d'authentification dans `fetchProgramEntries`/`fetchSessionEntries`. *Impact : faible.*

## 3. Frontend / UX / robustesse

- **Modals** : fermeture par clic sur `.modal` via `String(e.target.className).includes('modal')`. Fragile si plusieurs classes. Recommander un handler plus robuste (ref + contains).
- **Gestion d'état** : plusieurs `useEffect` dépendent de `allPrograms`/`viewMode` et relancent `loadEntries`. Risque de double chargement. Vérifier.
- **Accessibilité** : boutons icon-only sans `aria-label` dans certaines listes; focus management des modals non géré (pas de trap focus). À améliorer.
- **Responsive** : OK globalement; tableaux `overflow-x-auto`.
- **Thème** : persistance localStorage, OK.
- **PWA** : service worker met en cache la navigation HTML → risque de servir une ancienne version après déploiement. Recommander network-first avec fallback et versioning du cache (déjà versionné `v3`).

## 4. Sécurité

- Aucun `dangerouslySetInnerHTML` / `eval` détecté. Bon.
- Clés Supabase anon exposées côté client (normal pour Supabase), RLS fait foi.
- Variables Firebase optionnelles; page de diagnostic accessible à tout utilisateur authentifié.
- Pas de validation côté serveur (RLS uniquement). Acceptable pour ce périmètre, mais les contraintes (nom non vide) ne sont pas enforced en DB → dépendent du client.
- Recommandation : ajouter des contraintes DB (NOT NULL / CHECK) si possible (hypothèse "pas de migration" à revisiter).

## 5. Performance

- Bundle principal ~486 kB après code-splitting (React.lazy/Suspense). Amélioration réalisée.
- Import dynamique inefficace (`exerciseService` importé dynamiquement mais aussi statiquement).
- Images/assets : OK.

## 6. Tests / qualité

- 1 fichier de test, 9 tests. Aucun test d'intégration RLS/trigger écrit (tâches T013, T014, T015, T016, T026, T027, T040, T041, T042, T052, T059, T060 marqués `[ ]`).
- Recommandation : prioriser T013 (RLS toutes tables) et T041/T042 (trigger) sur un projet Supabase de test avant toute évolution.

## 7. Plan d'action proposé (à valider)

Réalisé :
- ✅ R2 (deleteExercise erreur)
- ✅ R3 (batch insert session→programme)
- ✅ Code-splitting bundle (React.lazy/Suspense) : bundle principal 629 → 486 kB
- ✅ Cache mémoire court terme (30s) sur fetchExercises/fetchPrograms/fetchSessions/fetchAllProgramEntries/fetchAllSessionEntries avec invalidation sur mutations
- ✅ Program/Session utilisent fetchAll* filtré localement (moins d'appels)
- ✅ R1 retiré (RLS fait foi)

Priorité haute :
1. (Tests RLS/trigger retirés — pas d'environnement de test disponible)

Priorité moyenne :
2. R4 (reorder atomique via RPC)
3. R5 (propagation erreurs secondaires)

Priorité basse :
4. R6, R7, R8, accessibilité, service worker, pagination KPI.

---

Merci de valider les recommandations (R1–R8 et priorités) avant que je les implémente.