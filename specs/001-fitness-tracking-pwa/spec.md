# Feature Specification: fitness-tracking-pwa

**Feature Branch**: `001-fitness-tracking-pwa`

**Created**: 17/10/2026

**Status**: Draft

**Input**: User description: "Créer une application web responsive de suivi de musculation, utilisable sur téléphone et ordinateur, et pouvant être installée sur un téléphone comme une application. Elle permet à un utilisateur de gérer sa bibliothèque d'exercices, de créer et modifier des programmes d'entraînement, puis de lancer des séances à partir de ces programmes et d'en conserver l'historique."

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Consulter et gérer sa bibliothèque d'exercices (Priority: P1)

En tant qu'utilisateur, je veux consulter, rechercher, créer et modifier les exercices de ma bibliothèque, afin de disposer des exercices réutilisables dans mes programmes et mes séances.

**Why this priority**: La bibliothèque est la source des exercices ajoutés aux programmes et aux séances. Sans elle, aucun programme ni séance ne peut être constitué.

**Independent Test**: Depuis la page Exercices, rechercher un exercice, ouvrir sa fiche, modifier ses informations, puis créer un nouvel exercice et vérifier que les changements sont conservés après rechargement.

**Acceptance Scenarios**:

1. **Given** ma bibliothèque contient des exercices, **When** j'ouvre la page Exercices, **Then** je peux parcourir la liste des exercices.
2. **Given** je saisis un terme dans le moteur de recherche, **When** je valide la recherche, **Then** la liste affiche uniquement les exercices correspondants.
3. **Given** je sélectionne un exercice dans la liste, **When** j'ouvre sa fiche, **Then** je peux consulter et modifier ses informations (nom, description, groupe musculaire, répétitions, séries, poids).
4. **Given** je crée un exercice avec des informations valides, **When** je l'enregistre, **Then** il apparaît dans ma bibliothèque.
5. **Given** je demande la suppression d'un exercice qui n'a jamais été utilisé, **When** je confirme la suppression, **Then** l'exercice est supprimé de ma bibliothèque.
6. **Given** un exercice a déjà été utilisé dans au moins une séance, **When** je demande sa suppression, **Then** l'application empêche la suppression et explique que l'exercice peut être modifié mais pas supprimé car il est référencé par l'historique des séances.
7. **Given** une sauvegarde échoue (erreur réseau ou Supabase indisponible), **When** j'ai saisi des informations, **Then** l'application conserve les informations saisies et affiche un message d'erreur explicite.

---

### User Story 2 — Créer et modifier un programme (Priority: P1)

En tant qu'utilisateur, je veux créer un programme et le composer à partir de ma bibliothèque, afin de préparer les exercices et les valeurs de mes entraînements.

**Why this priority**: Le programme constitue le modèle à partir duquel une séance peut être lancée.

**Independent Test**: Créer un programme, y ajouter plusieurs exercices depuis la bibliothèque, modifier les valeurs et l'ordre, enregistrer, puis rouvrir le programme pour vérifier les données.

**Acceptance Scenarios**:

1. **Given** je crée un programme, **When** je lui donne un nom, **Then** je peux consulter sa fiche détaillée.
2. **Given** je suis sur la fiche d'un programme, **When** j'ouvre le sélecteur d'exercices, **Then** je peux parcourir et rechercher toute ma bibliothèque d'exercices.
3. **Given** j'ajoute un exercice au programme, **When** l'entrée est créée, **Then** une entrée propre à ce programme apparaît dans sa liste, avec ses propres valeurs et position.
4. **Given** j'ajoute plusieurs fois le même exercice au même programme, **When** chaque ajout est enregistré, **Then** chaque ajout constitue une entrée distincte avec ses propres valeurs et sa propre position.
5. **Given** je modifie les séries, répétitions ou poids d'une entrée de programme, **When** je sauvegarde, **Then** seules les valeurs de cette entrée changent ; l'exercice de bibliothèque et les autres occurrences ne sont pas modifiés.
6. **Given** je définis ou modifie la position d'une entrée, **When** je sauvegarde, **Then** la position est enregistrée et l'ordre des entrées est mis à jour.
7. **Given** j'attribue une catégorie à une entrée, **When** je sélectionne parmi les catégories déjà employées, **Then** la catégorie est associée à l'entrée. L'application ne permet pas de renommer ces sections.
8. **Given** aucune catégorie n'est enregistrée pour une entrée, **When** l'entrée est affichée, **Then** elle montre « Sans catégorie » ; la valeur en base reste vide (non enregistrée comme une catégorie).
9. **Given** je réordonne les exercices ou change leur catégorie depuis l'action de modification, **When** je valide explicitement, **Then** le changement est enregistré. Sans validation explicite, le changement n'est pas persistant.
10. **Given** je retire une entrée d'un programme, **When** la suppression est confirmée, **Then** l'exercice de bibliothèque n'est pas supprimé et les occurrences dans les séances déjà enregistrées ne sont pas affectées.
11. **Given** j'ajoute, retire ou modifie une entrée de programme, **When** les données sont sauvegardées, **Then** les indicateurs de la fiche du programme se recalculent et reflètent les données sauvegardées.
12. **Given** un programme est archivé, **When** je tente de lancer une séance depuis ce programme, **Then** l'application empêche la création d'une nouvelle séance. L'archivage ne modifie ni ne supprime les séances déjà créées.

---

### User Story 3 — Lancer et suivre une séance (Priority: P1)

En tant qu'utilisateur, je veux lancer une séance depuis un programme et adapter les exercices pendant l'entraînement, afin de suivre ce que j'effectue réellement.

**Why this priority**: C'est l'usage principal de l'application : enregistrer les séances réellement faites, sans modifier rétrospectivement le programme.

**Independent Test**: Lancer une séance depuis un programme, modifier une valeur, ajouter un exercice, supprimer une entrée, terminer la séance, puis vérifier l'historique et le programme d'origine.

**Acceptance Scenarios**:

1. **Given** je lance une séance depuis un programme non archivé, **When** la séance est créée, **Then** elle récupère les exercices, leurs valeurs, leur ordre et leurs catégories tels qu'enregistrés dans le programme au moment du lancement.
2. **Given** je modifie ou supprime une entrée de séance, **When** le changement est enregistré, **Then** le programme d'origine et la bibliothèque ne sont pas modifiés.
3. **Given** je suis pendant une séance, **When** je modifie les séries, répétitions ou poids d'une entrée, **Then** seules les valeurs propres à cette séance sont modifiées.
4. **Given** je suis pendant une séance, **When** j'ajoute un exercice existant de ma bibliothèque, **Then** l'exercice est ajouté à la séance sans créer d'exercice nouveau dans la bibliothèque.
5. **Given** le programme « EMPTY » est disponible, **When** je lance une séance depuis ce programme, **Then** la séance démarre sans exercice initial et je peux y ajouter des exercices de ma bibliothèque pendant celle-ci.
6. **Given** je supprime une entrée de séance que je ne réalise pas, **When** la suppression est confirmée, **Then** seules cette entrée de la séance est retirée ; le programme et la bibliothèque ne sont pas affectés.
7. **Given** je réordonne les exercices ou modifie leur catégorie pendant une séance, **When** une entrée passe à « Sans catégorie », **Then** la catégorie enregistrée devient vide.
8. **Given** je recherche une séance enregistrée dans l'historique, **When** j'ouvre sa fiche, **Then** je peux consulter ses exercices et les valeurs effectivement saisies. Si c'est la dernière séance créée, je peux aussi modifier ses valeurs.
9. **Given** je modifie une séance existante, **When** le changement est enregistré, **Then** le programme qui l'a créée n'est pas modifié.

---

### User Story 4 — Consulter les programmes et l'historique (Priority: P2)

En tant qu'utilisateur, je veux retrouver mes programmes et mes séances précédentes, afin de choisir un programme et de consulter mon suivi.

**Why this priority**: Les listes permettent d'accéder aux fonctions de création et de suivi au quotidien.

**Independent Test**: Créer un programme et une séance, les retrouver dans leurs listes, puis ouvrir leurs fiches.

**Acceptance Scenarios**:

1. **Given** je suis sur la page des programmes, **When** je consulte la liste, **Then** je peux voir tous mes programmes et ouvrir la fiche d'un programme.
2. **Given** je consulte la liste des programmes, **When** un programme est archivé, **Then** je peux le distinguer des programmes utilisables pour créer une séance.
3. **Given** je consulte l'historique des séances, **When** je cherche une séance passée, **Then** je peux l'ouvrir et consulter ses détails. **Note : la route /history et le lien navbar sont volontairement désactivés dans le commit courant (page History existe mais inaccessible via UI).**
4. **Given** je modifie un programme après avoir créé une séance à partir de celui-ci, **When** la modification est enregistrée, **Then** les informations de la séance passée restent inchangées.

---

### User Story 5 — Utiliser l'application sur téléphone (Priority: P2)

En tant qu'utilisateur, je veux utiliser l'application sur téléphone et pouvoir l'installer lorsque le navigateur le permet, afin de gérer ma séance directement à la salle.

**Why this priority**: L'application doit rester pratique pendant un entraînement, généralement effectué avec un téléphone.

**Independent Test**: Utiliser les parcours principaux sur un écran mobile, puis vérifier que l'application peut être ajoutée à l'écran d'accueil dans les environnements compatibles.

**Acceptance Scenarios**:

1. **Given** j'utilise l'application sur un petit écran, **When** je navigue sur les pages principales, **Then** l'interface s'adapte sans nécessiter de défilement horizontal.
2. **Given** je suis pendant une séance sur téléphone, **When** j'utilise les actions essentielles (modifier une valeur, ajouter un exercice, supprimer une entrée), **Then** elles sont utilisables au toucher.
3. **Given** la connexion à Supabase échoue ou une sauvegarde rencontre une erreur, **When** l'action est tentée, **Then** l'application indique clairement les limites ou les erreurs de connexion et de sauvegarde.
4. **Given** le navigateur et l'appareil supportent l'installation comme application, **When** je demande l'ajout à l'écran d'accueil, **Then** l'application peut être installée comme PWA.
5. **Given** aucune décision spécifique n'a été prise sur le hors ligne, **When** j'utilise l'application, **Then** aucune capacité hors ligne ni synchronisation différée n'est considérée comme acquise.

---

---

### User Story 6 - Accueil (tableau de bord) (Priority: P1)

En tant qu'utilisateur, je veux disposer d'un accueil avec des tuiles de lancement rapide, des indicateurs (KPI) et la liste des programmes recents, afin de demarrer une seance en un geste et suivre ma progression.

**Why this priority**: L'accueil est le point d'entree principal apres connexion et accelere le lancement d'une seance.

**Independent Test**: Ouvrir l'accueil, verifier les tuiles (programme EMPTY + programme recemment utilise), les KPI et la liste des programmes recents, puis lancer une seance depuis une tuile.

**Acceptance Scenarios**:

1. **Given** je suis connecte, **When** j'ouvre l'accueil, **Then** je vois au moins une tuile de lancement rapide (programme EMPTY et/ou programme recemment utilise).
2. **Given** des programmes/seances/exercices existent, **When** j'ouvre l'accueil, **Then** les KPI (programmes, seances, exercices, tonnage, repetitions, intensite) s'affichent.
3. **Given** je clique sur une tuile, **When** la seance est creee, **Then** je suis redirige vers la seance lancee.
4. **Given** des programmes recents existent, **When** je consulte l'accueil, **Then** je peux ouvrir un programme depuis la liste.

---

### User Story 7 - Supprimer une seance (Priority: P2)

En tant qu'utilisateur, je veux pouvoir supprimer une seance et ses exercices, afin de nettoyer mon historique.

**Why this priority**: Permet de corriger une seance creee par erreur.

**Independent Test**: Ouvrir une seance, cliquer sur Supprimer la seance, confirmer, puis verifier que la seance et ses entrees ont disparu.

**Acceptance Scenarios**:

1. **Given** je suis sur la fiche d'une seance, **When** je confirme la suppression, **Then** la seance et ses exercices de seance sont supprimes.
2. **Given** la suppression echoue, **When** l'erreur est signalee, **Then** la seance reste consultable.

---
## Authentification et accès (prérequis transversal)

En tant qu’utilisateur, je veux m’authentifier pour accéder à mes données personnelles, afin que personne d’autre ne puisse les consulter ni les modifier.

**Why this priority**: Toutes les fonctionnalités de l’application reposent sur un utilisateur authentifié. Sans écran de connexion, aucune donnée ne peut être créée ni consultée.

**Independent Test**: Depuis une page publique, saisir un email et un mot de passe valides, se connecter, puis vérifier que l’accès aux données personnelles est granted et qu’une tentative d’accès aux données d’un autre utilisateur est bloquée.

**Acceptance Scenarios**:

1. **Given** l’utilisateur n’est pas connecté, **When** il ouvre l’application, **Then** une page de connexion s’affiche avec un formulaire email/mot de passe.
2. **Given** l’utilisateur saisit des identifiants valides, **When** il valide le formulaire, **Then** une session est créée et il est redirigé vers la page d’accueil ou la page Exercices.
3. **Given** l’utilisateur saisit des identifiants invalides, **When** il tente de se connecter, **Then** un message d’erreur explicite s’affiche et la session n’est pas créée.
4. **Given** l’utilisateur est connecté, **When** il tente d’accéder aux données d’un autre utilisateur, **Then** l’accès est refusé par les politiques RLS.
5. **Given** l’utilisateur est connecté, **When** il se déconnecte, **Then** sa session est terminée et il revient à la page de connexion.

---

## Edge Cases

- L’utilisateur tente d’enregistrer un programme sans nom ou une fiche d’exercice avec des données invalides.
- La bibliothèque ne contient aucun exercice correspondant à la recherche.
- Le même exercice est ajouté plusieurs fois dans un programme, avec des valeurs, positions ou catégories différentes.
- Deux entrées ont temporairement la même position pendant une réorganisation.
- Une catégorie est vide, absente ou contient uniquement des espaces.
- Une sauvegarde est interrompue ou la connexion à Supabase échoue.
- Une action de suppression est annulée ou échoue.
- L'utilisateur tente de supprimer un exercice déjà utilisé dans une séance.
- Le programme d'origine est archivé après la création d'une séance.
- L'utilisateur ouvre une fiche de programme ou une séance sans données associées.
- Deux changements sont effectués rapidement et risquent de produire des données désordonnées.
- L'utilisateur n'est pas authentifié, ou tente de consulter ou modifier les données d'un autre utilisateur.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Le système MUST permettre à l'utilisateur authentifié de consulter sa bibliothèque d'exercices.
- **FR-002**: Le système MUST permettre de rechercher et filtrer la bibliothèque d'exercices.
- **FR-003**: Le système MUST permettre de créer et modifier les informations d'un exercice.
- **FR-004**: Le système MUST empêcher la suppression d'un exercice utilisé dans au moins une séance et afficher une explication.
- **FR-005**: Le système MUST permettre de supprimer un exercice qui n'a jamais été utilisé, après confirmation.
- **FR-006**: Le système MUST permettre de créer, consulter et modifier des programmes.
- **FR-007**: Le système MUST permettre d'ajouter au programme un exercice existant de la bibliothèque, un par un.
- **FR-008**: Le système MUST permettre plusieurs occurrences du même exercice dans un programme.
- **FR-009**: Chaque occurrence d'un exercice dans un programme MUST posséder ses propres valeurs de séries, répétitions, poids, position et catégorie.
- **FR-010**: La modification d'une occurrence dans un programme MUST NOT modifier l'exercice de bibliothèque ni une autre occurrence.
- **FR-011**: Le système MUST conserver les sections et catégories déjà utilisées dans l'application ; l'utilisateur ne doit pas pouvoir renommer ces sections. Les catégories proviennent d'une liste fixe gérée dans l'application : Échauffement, Core Work, Finisher, Cardio. Elles sont enregistrées comme texte sur chaque entrée de programme ou de séance ; aucune table dédiée n'est nécessaire.
- **FR-012**: Une catégorie non renseignée MUST être affichée comme « Sans catégorie », sans enregistrer cette chaîne comme valeur de catégorie.
- **FR-013**: Le système MUST permettre de réordonner les entrées d'un programme et de changer leur catégorie depuis l'action de modification, avec une sauvegarde explicite.
- **FR-014**: Retirer un exercice d'un programme MUST NOT supprimer l'exercice de la bibliothèque ni une entrée d'une séance existante.
- **FR-015**: Les indicateurs d'un programme MUST refléter les données actuellement sauvegardées et être recalculés après ajout, retrait ou modification.
- **FR-016**: Le système MUST permettre d'archiver et de désarchiver un programme.
- **FR-017**: Un programme archivé MUST NOT pouvoir servir à lancer une nouvelle séance.
- **FR-018**: Archiver un programme MUST NOT modifier ni supprimer les séances existantes.
- **FR-019**: Le système MUST permettre de lancer une séance depuis un programme non archivé.
- **FR-020**: Au lancement, la séance MUST recevoir une copie indépendante des entrées, valeurs, positions et catégories du programme.
- **FR-021**: Le système MUST inclure un programme « EMPTY » qui permet de lancer une séance sans exercice initial et d'ajouter des exercices existants pendant celle-ci. Ce programme est créé et géré par l'utilisateur, comme n'importe quel programme ; il n'est pas créé automatiquement par le système et aucun seed automatique n'est prévu.
- **FR-022**: Pendant une séance, l'utilisateur MUST pouvoir modifier les séries, répétitions et poids de chaque entrée.
- **FR-023**: Pendant une séance, l'utilisateur MUST pouvoir ajouter à la séance un exercice déjà présent dans sa bibliothèque.
- **FR-024**: Pendant une séance, l'utilisateur MUST pouvoir supprimer une entrée de séance sans modifier le programme ou la bibliothèque.
- **FR-025**: Pendant une séance, l'utilisateur MUST pouvoir réordonner les entrées et modifier leur catégorie.
- **FR-026**: Si une entrée de séance est déplacée vers « Sans catégorie », le système MUST enregistrer une catégorie vide.
- **FR-027**: Le système MUST conserver et permettre de consulter les séances précédemment enregistrées.
- **FR-028**: Les modifications du programme ou de la bibliothèque MUST NOT modifier les valeurs sauvegardées dans les séances déjà créées.
- **FR-029**: L'application MUST proposer une interface responsive adaptée au téléphone et à l'ordinateur.
- **FR-030**: L'application SHOULD pouvoir être installée sur l'écran d'accueil d'un appareil compatible. Le périmètre d'installation et ses limites devront être précisés dans le plan technique.
- **FR-031**: Le système MUST afficher des retours compréhensibles pour les états de chargement, de sauvegarde, de réussite et d'échec.
- **FR-032**: Le système MUST protéger les données afin qu'un utilisateur ne puisse consulter ou modifier que les données auxquelles il a droit.
- **FR-033**: Le système MUST réutiliser le projet Supabase existant et MUST NOT supprimer ou réinitialiser les données existantes.
- **FR-034**: Avant toute migration ou modification de schéma, l'agent MUST inspecter le schéma réel, les fonctions, les politiques de sécurité et les données concernées, puis proposer les changements nécessaires.
- **FR-035**: Les comportements non précisés, notamment le modèle d'authentification, le comportement hors ligne et la signification exacte des KPI, MUST être clarifiés avant leur implémentation s'ils influencent les choix fonctionnels. Les détails de clôture d'une séance sont résolus : une séance est considérée comme terminée dès sa création, aucun statut de clôture n'est enregistré, et la dernière séance peut être modifiée.

### Functional Requirements (additions)

- **FR-036**: Le systeme MUST proposer une page d'accueil (Accueil) avec des tuiles de lancement rapide pour le programme EMPTY et le programme le plus recemment utilise, des indicateurs (programmes, seances, exercices, tonnage, repetitions, intensite) et la liste des programmes recents. **Note : l'indicateur "programmes" compte tous les programmes (y compris archivés), décision produit volontaire.**
- **FR-037**: Le systeme MUST permettre la suppression d'une seance et de ses exercices de seance associes (cascade), apres confirmation.
- **FR-038**: **RETIRÉE (décision produit) : Le swipe mobile a été retiré volontairement. L'exigence n'est plus applicable.**
- **FR-039**: Le systeme MUST proposer un basculement de theme (clair/sombre/systeme) avec persistance locale.
- **FR-040**: Le systeme SHOULD exposer une page de diagnostic Firebase optionnelle (configuration via variables d'environnement VITE_FIREBASE_*), sans dependance bloquante sur Firebase pour les fonctionnalites principales. **Note : route /firebase-test volontairement désactivée dans le commit courant (page existe mais inaccessible via UI).**

### Key Entities

- **Exercice de bibliothèque**: Exercice réutilisable avec un nom, une description, un groupe musculaire et des valeurs indicatives de répétitions, séries et poids. Appartient à un utilisateur authentifié.
- **Programme**: Modèle d'entraînement créé par l'utilisateur, archivable, composé d'occurrences d'exercices ordonnées. Possède un nom et un statut d'archivage.
- **Exercice de programme**: Occurrence indépendante d'un exercice dans un programme, avec ses propres séries, répétitions, poids, position et catégorie. La catégorie est choisie dans une liste fixe (Échauffement, Core Work, Finisher, Cardio) et stockée comme texte. Ne modifie pas l'exercice de bibliothèque ni d'autres occurrences.
- **Séance**: Entraînement enregistré, lancé depuis un programme, qui conserve ses propres données et son historique. Sa date de séance est sa date de création (created_at) et n'est pas modifiable. Son nom est modifiable et reçoit par défaut « Session du DD/MM/YYYY » selon la date de création. Elle possède aussi un champ de notes modifiable. Considérée comme terminée dès sa création ; aucun statut de clôture n'est enregistré. La dernière séance créée peut être modifiée (valeurs de ses entrées). Indépendante du programme d'origine après lancement : les modifications du programme n'affectent pas une séance déjà créée.
- **Exercice de séance**: Occurrence indépendante d'un exercice dans une séance, modifiable ou supprimable sans modifier son programme d'origine ni la bibliothèque. La catégorie est choisie dans une liste fixe (Échauffement, Core Work, Finisher, Cardio) et stockée comme texte.
- **Utilisateur**: Personne authentifiée à laquelle appartiennent les données et dont l'accès est soumis aux mécanismes de sécurité existants.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un utilisateur peut retrouver un exercice par son nom et ouvrir sa fiche en moins de 30 secondes sans parcourir toute la bibliothèque.
- **SC-002**: Un utilisateur peut créer et sauvegarder un programme composé d'exercices existants, puis le retrouver inchangé après rechargement de l'application.
- **SC-003**: Deux occurrences du même exercice peuvent coexister dans un programme avec des valeurs de séries, répétitions et poids différentes.
- **SC-004**: Modifier un programme après avoir lancé une séance ne change pas les valeurs sauvegardées dans cette séance.
- **SC-005**: Supprimer une entrée d'une séance ne supprime ni l'exercice de bibliothèque ni l'entrée du programme d'origine.
- **SC-006**: Un exercice déjà utilisé dans une séance ne peut pas être supprimé de la bibliothèque par l'interface ; un message d'explication s'affiche.
- **SC-007**: Les changements sauvegardés de contenu, de position ou de catégorie apparaissent correctement après rechargement de l'application.
- **SC-008**: Les parcours principaux (bibliothèque, programme, lancement et modification de séance) sont utilisables sur un téléphone sans défilement horizontal.
- **SC-009**: Les indicateurs du programme correspondent aux données sauvegardées après ajout, modification ou retrait d'une entrée.
- **SC-010**: Des tests automatisés couvrent les règles de séparation entre bibliothèque, programme et séance, ainsi que les cas de suppression et d'archivage.
- **SC-011**: Une erreur de sauvegarde est signalée clairement et ne donne pas à l'utilisateur l'impression que les changements ont été enregistrés.
- **SC-012**: Aucun changement ne détruit les données ou les fonctionnalités existantes du projet Supabase.

## Assumptions

- L'application cible d'abord un utilisateur individuel ; les besoins multi-utilisateurs ou de partage ne sont pas inclus tant qu'ils ne sont pas explicitement confirmés.
- Le projet Supabase existant doit être réutilisé ; son schéma, son authentification, ses fonctions et ses politiques de sécurité seront inspectés avant le plan technique.
- Le modèle d'exercice communiqué contient une table `public.exercices` avec les colonnes `id`, `created_at`, `user_id`, `name`, `description`, `repetitions`, `series`, `poids` et `muscle_group`. Cette définition est un élément de contexte, pas une preuve que le schéma déployé est identique.
- Des tables relatives aux exercices de séance et aux programmes existent ou sont prévues, mais leurs définitions complètes ne sont pas disponibles dans ce contexte et ne doivent pas être inventées.
- Les valeurs propres à chaque programme et chaque séance doivent être séparées de celles de l'exercice de bibliothèque.
- Le comportement exact de certains KPI devra être précisé avant que des chiffres ou graphiques soient implémentés.
- L'interface est destinée à la salle de sport et doit privilégier la lisibilité, les actions tactiles et les retours de sauvegarde visibles.
- La prise en charge de l'installation sur téléphone ne signifie pas automatiquement que l'application fonctionne hors ligne. Aucune capacité hors ligne ni synchronisation différée n'est acquise sans décision supplémentaire.
- Le choix de la stack technique, les migrations, les tests détaillés et la stratégie de déploiement seront définis dans l'étape de planification après inspection du dépôt existant.
- L'authentification se fait par email/mot de passe via le projet Supabase existant (conformément à la constitution du projet).
- Les libellés et contenus destinés à l'utilisateur sont en français.
- Aucune capacité hors ligne ni synchronisation différée n'est incluse dans le périmètre initial.

## Clarifications

### Session 17/10/2026

- Q: Quand une séance est-elle considérée comme terminée, et peut-on la rouvrir et la modifier après cloture ? → A: Une séance est considérée comme terminée dès sa création ; aucun statut de clôture n'est enregistré ; la dernière séance créée peut être modifiée (ses valeurs d'entrées) ; les changements apportés au programme source ne modifient pas automatiquement une séance existante.
- Q: Quels attributs doit avoir une séance au-delà de son nom et de ses exercices, et sont-ils modifiables ? → A: La séance utilise sa date de création (created_at) comme date de séance (non modifiable). Son nom est modifiable et reçoit par défaut « Session du DD/MM/YYYY » selon la date de création. Elle possède aussi un champ de notes modifiable. Aucune date d'entraînement distincte choisie par l'utilisateur n'est ajoutée.
- Q: D'où proviennent les catégories attribuées aux entrées de programme et de séance, et comment l'utilisateur les sélectionne-t-il ? → A: Les catégories sont une liste fixe gérée dans l'application : Échauffement, Core Work, Finisher, Cardio. Elles sont enregistrées comme texte sur chaque entrée de programme ou de séance ; aucune table categories n'est nécessaire. L'utilisateur choisit une catégorie dans la liste et peut la modifier dans la séance. Si la catégorie est vide, l'application affiche « Sans catégorie » sans enregistrer cette valeur en base. Les choix ne sont pas générés uniquement à partir des catégories déjà utilisées.
- Q: Le programme « EMPTY » est-il créé automatiquement par le système, ou doit-il être créé par l'utilisateur ? → A: Le programme « EMPTY » est créé et géré par l'utilisateur, comme les autres. Il n'est pas créé automatiquement par le système. Aucun seed automatique ni création système n'est prévu.
- Q: Le trigger SQL qui crée les entrées de séance lors du lancement copie-t-il correctement position et category, propage-t-il le user_id, et son mode d'exécution est-il compatible avec la RLS ? → A: Un trigger `trg_create_exercises_for_session` (AFTER INSERT sur `sessions`, FOR EACH ROW) exécute la fonction `create_exercises_for_session()` en mode `SECURITY INVOKER` (compatible avec la RLS, ne contourne pas les politiques d'accès). La fonction copie `position`, `category`, `series`, `poids`, `repetitions` depuis `programmes_join_exercices` vers `exercices_session` pour chaque occurrence du programme, et propage `user_id = NEW.user_id` aux entrées créées. Si `programme_id IS NULL` (programme « EMPTY »), aucune entrée n'est créée : la séance démarre vide. Toutes les clés étrangères ont `ON DELETE CASCADE` : la base ne bloque pas nativement la suppression d'un exercice utilisé dans une séance. L'application doit vérifier applicativement (requête sur `exercices_session`) avant toute suppression et bloquer avec un message d'explication si l'exercice est déjà utilisé (FR-004, SC-006).
- Q: « Aucune migration nécessaire » est-il une conclusion validée ou une hypothèse ? → A: C'est une **hypothèse**, pas une conclusion validée. Le schéma existant couvre les exigences fonctionnelles, et les politiques RLS ont été vérifiées via SQL. Cette affirmation reste à valider par une inspection manuelle dans l'interface Supabase et une confirmation du comportement du trigger sur des données réelles avec un utilisateur authentifié.
- Q: Que se passe-t-il quand un exercice est présent dans programmes_join_exercices (utilisé dans un programme) mais absent de exercices_session (jamais utilisé dans une séance) ? Peut-on le supprimer ? → A: **Non, la suppression doit être bloquée.** Toutes les clés étrangères ont `ON DELETE CASCADE` : supprimer l'exercice supprimerait aussi toutes ses entrées dans `programmes_join_exercices`, ce qui casserait les programmes existants. La vérification applicative doit couvrir **les deux tables** (`exercices_session` ET `programmes_join_exercices`) avant toute suppression. Une vérification uniquement sur `exercices_session` est insuffisante. « N'a jamais été utilisé » (FR-005) signifie : n'est référencé ni dans une séance ni dans un programme. Même avec une vérification applicative, une fenêtre de concurrence (TOCTOU) existe entre la vérification et la suppression ; elle ne peut être fermée qu'au niveau de la base (par ex. `ON DELETE RESTRICT`), ce qui n'est pas le cas ici.