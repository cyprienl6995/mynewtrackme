# Quickstart — Validation fonctionnelle fitness-tracking-pwa

**Feature**: PWA de suivi de musculation  
**Date**: 17/10/2026  
**Objectif**: Documenter des scénarios de validation exécutables qui prouvent que la fonctionnalité fonctionne de bout en bout.

Ce guide est un guide de validation et d'exécution. Il ne contient pas de code d'implémentation complet (migrations, modèles, contrôleurs, suites de tests). Ces détails relèvent de `tasks.md` et de la phase d'implémentation.

---

## Prérequis

1. Accès au projet Supabase existant (URL et clé publique).
2. Un compte utilisateur créé manuellement dans Supabase (authentification email/mot de passe).
3. Le schéma Supabase existant inspecté (tables, colonnes, politiques RLS) — conformément à FR-034.
4. L'application frontend construite et servie (build tool : Vite, langage : TypeScript 5.x — voir research.md).

---

## Scénarios de validation

### SC-A : Bibliothèque d'exercices (User Story 1)

**Prérequis**: L'utilisateur est authentifié. La bibliothèque contient au moins un exercice.

1. Ouvrir la page Exercices.
   - **Résultat attendu**: La liste des exercices de l'utilisateur s'affiche. Pas de défilement horizontal sur mobile.
2. Saisir un terme dans le moteur de recherche et valider.
   - **Résultat attendu**: La liste affiche uniquement les exercices dont le nom correspond au terme.
3. Sélectionner un exercice et ouvrir sa fiche.
   - **Résultat attendu**: Les informations s'affichent (nom, description, groupe musculaire, répétitions, séries, poids).
4. Modifier une information (ex. le poids) et enregistrer.
   - **Résultat attendu**: La modification est conservée après rechargement de la page.
5. Créer un nouvel exercice avec des informations valides et enregistrer.
   - **Résultat attendu**: Le nouvel exercice apparaît dans la bibliothèque.
6. Demander la suppression d'un exercice jamais utilisé, puis confirmer.
   - **Résultat attendu**: L'exercice est supprimé de la bibliothèque.
7. Demander la suppression d'un exercice déjà utilisé dans une séance.
   - **Résultat attendu**: L'application bloque la suppression et affiche un message expliquant que l'exercice peut être modifié mais pas supprimé.
8. Provoquer une erreur de sauvegarde (ex. déconnexion réseau) pendant une modification.
   - **Résultat attendu**: L'application conserve les saisies et affiche un message d'erreur explicite.

---

### SC-B : Programme (User Story 2)

**Prérequis**: L'utilisateur est authentifié. La bibliothèque contient au moins un exercice.

1. Créer un programme et lui donner un nom.
   - **Résultat attendu**: Le programme apparaît dans la liste des programmes. Sa fiche est consultable.
2. Depuis la fiche du programme, ouvrir le sélecteur d'exercices.
   - **Résultat attendu**: L'utilisateur peut parcourir et rechercher toute sa bibliothèque.
3. Ajouter un exercice au programme.
   - **Résultat attendu**: Une entrée propre au programme apparaît dans la liste, avec ses propres valeurs et position.
4. Ajouter plusieurs fois le même exercice au même programme, avec des valeurs différentes.
   - **Résultat attendu**: Chaque ajout est une entrée distincte avec ses propres valeurs et position (SC-003).
5. Modifier les séries, répétitions et poids d'une entrée.
   - **Résultat attendu**: Seules les valeurs de cette entrée changent. L'exercice de bibliothèque et les autres occurrences ne sont pas modifiés.
6. Définir et modifier la position d'une entrée.
   - **Résultat attendu**: L'ordre des entrées est mis à jour et sauvegardé.
7. Attribuer une catégorie (Échauffement, Core Work, Finisher, Cardio) à une entrée.
   - **Résultat attendu**: La catégorie est associée. L'utilisateur ne peut pas renommer les catégories.
8. Laisser une entrée sans catégorie.
   - **Résultat attendu**: L'affichage montre « Sans catégorie ». La valeur en base reste vide.
9. Réordonner les exercices ou changer leur catégorie, puis valider explicitement.
   - **Résultat attendu**: Le changement est enregistré après validation. Sans validation explicite, le changement n'est pas persistant.
10. Retirer une entrée du programme.
    - **Résultat attendu**: L'exercice de bibliothèque n'est pas supprimé. Les occurrences dans les séances existantes ne sont pas affectées.
11. Ajouter, retirer ou modifier une entrée, puis vérifier les indicateurs du programme.
    - **Résultat attendu**: Les indicateurs se recalculent et reflètent les données sauvegardées.
12. Archiver le programme.
    - **Résultat attendu**: Le programme ne peut plus servir à lancer une nouvelle séance. Les séances déjà créées ne sont pas modifiées ni supprimées.

---

### SC-C : Séance (User Story 3)

**Prérequis**: L'utilisateur est authentifié. Au moins un programme non archivé existe.

1. Lancer une séance depuis un programme non archivé.
   - **Résultat attendu**: La séance récupère les exercices, leurs valeurs, leur ordre et leurs catégories tels qu'enregistrés dans le programme au moment du lancement.
2. Modifier une valeur (séries, répétitions ou poids) d'une entrée de séance.
   - **Résultat attendu**: Seule la valeur propre à cette séance est modifiée. Le programme d'origine n'est pas affecté.
3. Supprimer une entrée de séance.
   - **Résultat attendu**: Seule l'entrée de la séance est retirée. Le programme et la bibliothèque ne sont pas affectés.
4. Ajouter un exercice existant de la bibliothèque à la séance.
   - **Résultat attendu**: L'exercice est ajouté à la séance. Aucun exercice nouveau n'est créé dans la bibliothèque.
5. Lancer une séance depuis un programme « EMPTY » (créé par l'utilisateur).
   - **Résultat attendu**: La séance démarre sans exercice initial. Des exercices de la bibliothèque peuvent être ajoutés pendant la séance.
6. Réordonner les exercices ou modifier leur catégorie pendant la séance. Déplacer une entrée vers « Sans catégorie ».
   - **Résultat attendu**: La catégorie enregistrée devient vide.
7. Rechercher une séance enregistrée dans l'historique et ouvrir sa fiche.
   - **Résultat attendu**: Les exercices et les valeurs effectivement saisies sont affichés.
8. Modifier une séance existante (nom, notes, valeurs d'une entrée si c'est la dernière séance).
   - **Résultat attendu**: Le programme qui l'a créée n'est pas modifié.

---

### SC-D : Programmes et historique (User Story 4)

**Prérequis**: L'utilisateur est authentifié. Au moins un programme et une séance existent.

1. Consulter la liste des programmes et ouvrir la fiche d'un programme.
   - **Résultat attendu**: La liste s'affiche. La fiche du programme est ouverte.
2. Distinguer les programmes archivés des programmes utilisables.
   - **Résultat attendu**: Les programmes archivés sont visuellement distincts. Ils ne peuvent pas servir à lancer une nouvelle séance.
3. Consulter l'historique des séances et ouvrir une séance déjà enregistrée.
   - **Résultat attendu**: L'historique s'affiche. La fiche de la séance est ouverte avec ses exercices et valeurs.
4. Modifier le programme d'origine après avoir créé une séance à partir de celui-ci.
   - **Résultat attendu**: Les informations de la séance passée restent inchangées (SC-004).

---

### SC-E : Mobile (User Story 5)

**Prérequis**: Accès à un navigateur sur écran mobile (ou simulateur de viewport mobile ≤ 375 px).

1. Naviguer sur les pages principales (Exercices, Programmes, Séances, Historique, Accueil).
   - **Résultat attendu**: L'interface s'adapte aux petits écrans sans défilement horizontal (SC-008).
2. Utiliser les actions essentielles de séance au toucher (modifier une valeur, ajouter un exercice, supprimer une entrée).
   - **Résultat attendu**: Les actions sont utilisables au toucher.
3. Provoquer une erreur de connexion à Supabase ou de sauvegarde.
   - **Résultat attendu**: L'application indique clairement les limites ou les erreurs de connexion et de sauvegarde (FR-031).
4. Tenter d'installer l'application sur l'écran d'accueil (navigateur compatible).
   - **Résultat attendu**: L'application peut être ajoutée à l'écran d'accueil comme PWA (FR-030).

---

## Commandes de validation suggérées

| Étape | Commande | Résultat attendu |
|-------|----------|------------------|
| Installer les dépendances | `npm install` (ou équivalent selon le choix de research.md) | Aucune erreur |
| Construire l'application | `npm run build` (ou équivalent) | Build sans erreur |
| Lancer les tests unitaires | `npm test` (ou équivalent) | Tous les tests passent |
| Lancer les tests E2E mobile | `npm run test:e2e` (ou équivalent) | Parcours principaux validés sur viewport mobile |
| Servir l'application en local | `npm run dev` (ou équivalent) | Application accessible sur `http://localhost:5173` (ou port configuré) |

---

## Critères de réussite (liens avec SC)

| Critère | Référence | Méthode de validation |
|---------|-----------|----------------------|
| Retrouver un exercice par son nom en < 30s | SC-001 | Mesurer le temps entre la saisie de recherche et l'affichage du résultat |
| Créer un programme et le retrouver après rechargement | SC-002 | Créer un programme, recharger la page, vérifier qu'il est toujours présent |
| Deux occurrences du même exercice avec valeurs différentes | SC-003 | Ajouter deux fois le même exercice, vérifier des séries/répétitions/poids différents |
| Séance inchangée après modification du programme | SC-004 | Lancer une séance, modifier le programme, vérifier que la séance est inchangée |
| Supprimer une entrée de séance sans effet sur bibliothèque/programme | SC-005 | Supprimer une entrée de séance, vérifier que l'exercice de bibliothèque et l'entrée du programme existent toujours |
| Exercice utilisé en séance ne peut pas être supprimé | SC-006 | Tenter de supprimer un exercice utilisé, vérifier le blocage et le message d'explication |
| Changements conservés après rechargement | SC-007 | Modifier une entrée, recharger la page, vérifier que la modification est présente |
| Parcours principaux utilisables sur mobile sans défilement horizontal | SC-008 | Tester sur viewport ≤ 375 px, vérifier l'absence de défilement horizontal |
| Indicateurs du programme correspondent aux données sauvegardées | SC-009 | Ajouter/retirer/modifier une entrée, vérifier que les indicateurs se recalculent |
| Tests automatisés couvrent séparation bibliothèque/programme/séance | SC-010 | Vérifier l'existence de tests couvrant ces règles |
| Erreur de sauvegarde signalée clairement | SC-011 | Provoquer une erreur de sauvegarde, vérifier le message explicite |
| Aucune destruction de données Supabase existantes | SC-012 | Vérifier que le schéma et les données existants sont intacts après l'implémentation |

---

## Limites connues

- Aucune capacité hors ligne ni synchronisation différée n'est incluse dans le périmètre initial.
- Le choix exact du framework UI et du framework de tests doit être confirmé (voir research.md).
- Les noms réels de tables et colonnes Supabase doivent être confirmés par inspection du schéma avant implémentation (FR-034).
