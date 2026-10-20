# Research — fitness-tracking-pwa

**Feature**: PWA de suivi de musculation (mobile-first, responsive, installable)  
**Date**: 17/10/2026  
**Contexte**: Application frontend unique appelant directement Supabase existant (PostgreSQL, auth email/mdp, RLS). Aucun backend séparé.

---

## 1. Langage / Version du frontend

**Decision**: TypeScript 5.x avec Vite comme outil de build, ciblant des navigateurs web modernes (mobile + desktop).

**Rationale**: 
- TypeScript apporte la sécurité de typage nécessaire pour les contrats de données avec Supabase (réduction des erreurs d'intégration).
- Vite est léger, rapide en développement et en build, adapté à un PWA frontend uniquement.
- Aucun framework UI lourd n'est imposé par la constitution ; le choix reste ouvert mais TypeScript + Vite est le standard actuel pour un PWA web moderne.

**Alternatives considérées**:
- JavaScript pur (ES2022) : rejeté, manque de typage pour les contrats Supabase.
- React / Vue / Svelte : non tranché ici (dépend de la préférence de l'équipe) ; le plan ne sur-spécifie pas le framework (constitution VII).
- HTML/CSS/JS pur : possible mais moins maintenable pour une application avec plusieurs écrans et état partagé.

---

## 2. Dépendances principales

**Decision**:
- `@supabase/supabase-js` : client Supabase (auth, requêtes, Realtime optionnel).
- `typescript` + `vite` : langage et build tool.
- Framework UI : à confirmer (React, Vue, Svelte ou vanilla TS) — non sur-spécifié.
- Vitest ou Jest : framework de tests unitaires.
- Playwright ou Cypress : tests E2E sur viewport mobile.
- Workbox ou service worker manuel : PWA / installable sur écran d'accueil.

**Rationale**: `@supabase/supabase-js` est le client officiel et maintenu pour Supabase. Vite est le build tool recommandé pour les projets frontend modernes. Les outils de tests sont choisis pour couvrir les exigences de la constitution VI (règles métier, accès/auth, intégration Supabase, parcours UI mobile).

**Alternatives considérées**:
- Firebase SDK : rejeté, le projet utilise déjà Supabase.
- Autres BaaS : rejeté, FR-033 impose la réutilisation du projet Supabase existant.

---

## 3. Stratégie de tests

**Decision**:
- Tests unitaires (Vitest/Jest) : logique de validation, calculs d'indicateurs de programme, transformations de données.
- Tests d'intégration (Supabase sandbox ou émulateur) : requêtes Supabase, RLS, insertion/suppression avec contraintes.
- Tests E2E mobile (Playwright sur viewport mobile) : parcours principaux (bibliothèque, programme, lancement de séance, historique), actions tactiles, absence de défilement horizontal.

**Rationale**: La constitution VI exige des tests sur règles métier, accès/authentification, intégration Supabase, et parcours UI mobile critiques. Une pyramide de tests classique (unitaires > intégration > E2E) couvre ces domaines.

---

## 4. Objectifs de performance

**Decision** (mesures cibles, à affiner selon le device cible):
- Chargement initial de l'application : < 3 secondes sur réseau 4G modéré.
- Recherche dans la bibliothèque : résultats affichés < 500ms après saisie.
- Sauvegarde d'une entrée de programme ou de séance : confirmation visuelle < 1 seconde.
- Pas de défilement horizontal sur écran ≤ 375 px de large.
- Réactivité tactile : délai < 200ms entre l'action utilisateur et le retour visuel.

**Rationale**: La constitution V impose des écrans réactifs sur appareils mobiles modestes, une recherche progressive, et l'absence de requêtes redondantes. Aucun chiffre n'est imposé dans la spec ; ces valeurs sont des points de départ raisonnables pour un PWA de salle de sport.

---

## 5. Résumé des décisions

| Domaine | Décision |
|---------|----------|
| Langage | TypeScript 5.x |
| Build tool | Vite |
| Client Supabase | `@supabase/supabase-js` |
| Framework UI | À confirmer (non sur-spécifié) |
| Tests unitaires | Vitest ou Jest |
| Tests E2E mobile | Playwright |
| PWA / installable | Service worker + manifest.json |
| Objectifs perf | Chargement < 3s, recherche < 500ms, sauvegarde < 1s, pas de défilement horizontal ≤ 375px |
