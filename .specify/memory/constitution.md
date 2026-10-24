# Constitution — Application PWA de suivi fitness

**Version :** 1.0.0  
**Statut :** Ratifiée  
**Date de ratification :** 17 octobre 2026  
**Intégration Spec Kit :** OpenCode  
**Périmètre :** application web mobile-first, responsive, installable comme PWA, destinée à un seul utilisateur autorisé.

## Préambule

Cette constitution définit les règles non négociables de conception, d’implémentation, de test et d’évolution de l’application personnelle de suivi fitness. Elle privilégie une expérience rapide et fiable sur mobile, la conservation exacte des données d’entraînement et la compatibilité avec le projet Supabase déjà existant. Toute spécification, tâche ou revue de code doit respecter ces principes ou documenter explicitement une exception approuvée.

## Principes

### I. Utilisateur unique, accès explicite et sécurité par défaut

- L’utilisateur est l’unique compte autorisé. Aucun parcours d’inscription publique, rôle multi-utilisateur, partage ou mécanisme d’administration n’est à inventer.
- Le compte est créé manuellement dans le projet Supabase existant et l’authentification se fait par email/mot de passe.
- L’application réutilise le projet et le schéma Supabase existants. Elle ne crée pas de modèle de données concurrent ni de détails de schéma supposés ; toute évolution nécessaire doit être inspectée, justifiée, migrée et documentée.
- Les données doivent être protégées par l’authentification, des règles d’accès adaptées et la validation côté serveur/Supabase. Aucun secret, mot de passe ou jeton sensible n’est exposé au client ou au dépôt.
- Les états de session, déconnexion, erreurs d’authentification et accès non autorisé sont explicites, sûrs et testés.

### II. Intégrité des données et invariants métier

- Une suppression d’exercice n’est possible que si l’exercice n’est utilisé nulle part où sa suppression romprait l’historique ou un programme. Sinon, l’interface explique le blocage et propose une alternative non destructive.
- Un programme contient des instances d’exercices ordonnées. Le même exercice peut apparaître plusieurs fois ; chaque instance conserve ses propres séries, répétitions, poids, position et catégorie.
- La catégorie vide est stockée comme vide selon le schéma existant et s’affiche uniquement sous le libellé UI **« Sans catégorie »** ; ce libellé ne doit pas devenir une valeur métier implicite.
- Le réordonnancement et la modification de catégorie se font en mode édition et sont enregistrés ensemble de façon atomique ou avec une stratégie de reprise clairement définie.
- Les métriques et résumés des détails d’un programme reflètent dynamiquement les valeurs effectivement sauvegardées, jamais un état local obsolète.
- Une séance démarrée depuis un programme clone ses éléments : elle peut ensuite modifier ses valeurs et ajouter des éléments sans altérer rétroactivement le programme source.
- La catégorie et la position d’un exercice dans une séance sont initialisées depuis l’élément du programme. Le booléen d’archivage des séances est préparé pour son usage futur sans modifier le comportement actuel.
- Les opérations concurrentes, échecs réseau et sauvegardes partielles ne doivent pas produire silencieusement de doublons, d’éléments orphelins ou de pertes de données.

### III. Fonctionnalités fonctionnelles obligatoires

- **Bibliothèque d’exercices :** création, lecture, modification et suppression contrôlée (CRUD), liste recherchable et écran de détail avec édition.
- **Programmes :** création et édition, exercices ordonnés, occurrences multiples d’un même exercice, séries/répétitions/poids par instance, position et catégorie, édition groupée et sauvegarde fiable.
- **Programme vide :** un programme sans exercice permet l’ajout direct d’exercices.
- **Accueil :** tableau de bord KPI, accès aux programmes et lancement d’une séance directement depuis un programme.
- **Séances :** clonage des éléments du programme, édition des valeurs, ajout d’éléments, nom éditable, nom par défaut **« Session du DD/MM/YYYY »**, historique des séances antérieures modifiable et champ booléen d’archivage préparé.
- Toute nouvelle fonctionnalité doit préserver ces comportements et leurs invariants, y compris après rechargement, reconnexion et usage hors ligne limité prévu par la PWA.

### IV. Expérience mobile-first, accessibilité et installabilité

- Les parcours principaux sont conçus d’abord pour un écran mobile et un usage tactile : accueil → programme → démarrage → séance → sauvegarde.
- L’interface est responsive, installable comme PWA et utilisable avec une navigation clavier raisonnable, des labels accessibles, un contraste suffisant, des zones tactiles confortables et des messages d’erreur associés aux champs.
- Les états chargement, vide, erreur, sauvegarde réussie, sauvegarde en cours et absence de connexion sont visibles et compréhensibles.
- Les actions destructives demandent confirmation et distinguent clairement annulation, suppression et archivage.
- Les libellés et contenus destinés à l’utilisateur sont en français, cohérents et non ambigus ; les dates suivent le format attendu par le produit.

### V. Performance et résilience

- Les écrans fréquents doivent rester réactifs sur appareils mobiles modestes : recherche progressive, listes maîtrisées, chargement différé lorsque pertinent et absence de requêtes redondantes.
- Les sauvegardes affichent leur résultat ; une erreur réseau conserve les saisies locales tant que possible et permet une reprise sans écrasement silencieux.
- Le cache/service worker de la PWA ne doit jamais servir des données privées au mauvais utilisateur ni masquer une version plus récente après reconnexion.
- Les métriques affichées sont recalculées à partir de données fiables et ne doivent pas dégrader le temps d’interaction principal.

### VI. Qualité, tests et preuve de conformité

- Chaque fonctionnalité est livrée avec des tests adaptés : règles métier et transformations, accès/authentification, intégration Supabase, puis parcours UI mobile critiques.
- Les tests couvrent au minimum : suppression bloquée d’un exercice utilisé, exercice répété dans un programme, programme vide, sauvegarde conjointe ordre/catégorie, rafraîchissement des métriques, clonage sans mutation de la source, ajout en séance, nom par défaut, édition d’une séance antérieure et états d’erreur.
- Les tests vérifient les cas vides, limites, permissions, déconnexion/reconnexion et échec de sauvegarde. Une correction ne se limite pas à faire passer le cas nominal.
- Avant livraison, le build, les migrations, les tests automatisés et une vérification manuelle sur viewport mobile sont exécutés. Les résultats et limites connues sont consignés.

### VII. Maintenabilité, documentation et choix techniques

- Le code favorise des composants et modules à responsabilités claires, des contrats de données explicites, des validations centralisées et des noms métier cohérents.
- Le framework et les bibliothèques ne sont pas sur-spécifiés dans cette constitution si le choix exact n’est pas établi ; les décisions techniques retenues doivent être documentées dans les spécifications et rester compatibles avec une PWA moderne, Supabase et OpenCode/Spec Kit.
- Les décisions non évidentes, flux de données, invariants, conventions de test, variables d’environnement et procédures de développement sont documentés sans exposer de secrets.
- Toute dette technique acceptée comporte un impact, une justification et, si nécessaire, une issue de suivi.

### VIII. Migration sûre et respect de l’existant

- L’application est traitée comme une évolution d’un projet live : inspection préalable du schéma, des données et des politiques existantes obligatoire avant toute modification.
- Aucune table, colonne, relation, contrainte, valeur par défaut ou politique RLS ne doit être inventée à partir d’hypothèses. Les migrations sont minimales, versionnées, réversibles lorsque possible et accompagnées d’une stratégie de sauvegarde/retour arrière.
- Les migrations doivent être idempotentes ou refuser proprement un état inattendu ; elles ne suppriment ni ne transforment des données existantes sans preuve de compatibilité et plan de récupération.
- Chaque changement de schéma est vérifié sur un environnement sûr avant application et documente son impact sur les données, l’authentification et les anciennes versions de l’application.

## Workflow de spécification et de livraison

1. Toute proposition identifie les invariants concernés, les écrans mobiles affectés, les changements de données et les risques de régression.
2. La spécification décrit les critères d’acceptation observables, les états d’erreur et les tests avant implémentation.
3. OpenCode est l’intégration planifiée pour exécuter le workflow Spec Kit ; les artefacts de spécification et décisions sont versionnés avec le projet.
4. La revue vérifie sécurité, intégrité, accessibilité, performance, migration et tests, pas seulement l’apparence de l’interface.
5. Toute exception à la constitution doit être écrite, motivée, limitée dans le temps si possible, approuvée par le propriétaire unique et accompagnée d’un plan de retour à la conformité.

## Gouvernance et amendements

- La constitution fait autorité sur les spécifications et implémentations du projet.
- Le propriétaire unique est l'autorité d'approbation. Un amendement doit décrire la motivation, l'impact sur les données existantes, les migrations, les tests et la compatibilité ; il est ratifié avant son application.
- Les changements de principes majeurs incrémentent la version majeure ; les ajouts ou modifications compatibles incrémentent la version mineure ; les corrections rédactionnelles incrémentent la version corrective.
- Toute modification doit conserver une trace de la date, de la nouvelle version et des artefacts à mettre à jour. Les clauses de sécurité, d'intégrité et de migration ne peuvent être supprimées sans une analyse de risque explicite et un mécanisme de remplacement équivalent.

## Exceptions acceptées (décisions produit post-ratification)

Les décisions suivantes ont été validées par le propriétaire unique après ratification de la constitution v1.0.0. Elles constituent des exceptions documentées aux exigences initiales :

1. **Historique désactivé (US4, FR-027)** : La route `/history` et le lien navbar sont volontairement commentés dans `App.jsx` et `Layout.jsx`. La page `History.jsx` existe mais n'est pas accessible via l'UI. Décision : l'historique n'est pas exposé dans la navigation principale.

2. **Swipe mobile retiré (FR-038, T076)** : La navigation par glissement (swipe) entre programmes sur mobile a été retirée volontairement. L'exigence FR-038 est marquée comme non applicable. La tâche T076 est requalifiée en `[ ]` (non applicable pour la partie swipe ; l'onglet archivé `viewMode` reste implémenté).

3. **KPI programmes incluant les archivés (FR-036)** : L'indicateur "programmes" sur l'accueil compte désormais tous les programmes (y compris archivés) au lieu des seuls programmes actifs. Décision produit volontaire.

4. **Page FirebaseTest désactivée (FR-040)** : La route `/firebase-test` et le lien navbar sont volontairement commentés. La page existe mais n'est pas accessible via l'UI.

5. **Tests d'automatisation limités (SC-010)** : Faute d'environnement de test Supabase dédié, la couverture de tests automatisés est volontairement limitée à la validation unitaire (exerciceValidation.test.js). Les tests d'intégration RLS, trigger, suppression/archivage sont absents par décision.

Ces exceptions sont documentées pour traçabilité et ne constituent pas des violations de la constitution. Tout retour à la conformité nécessiterait un amendement formel.
