# Constitution Input — pour /speckit.constitution

## Principes (distilles de la constitution projet)
1. Utilisateur unique, acces explicite, securite par defaut: auth email/mdp Supabase, RLS, pas d'inscription publique.
2. Integrite des donnees: suppression d'exercice bloquee si reference (seance ou programme); occurrences independantes; categorie vide stockee vide et affichee "Sans categorie"; seance clone sans mutation de la source.
3. Fonctionnalites obligatoires: bibliotheque CRUD, programmes ordonnes avec occurrences multiples, programme vide, accueil (KPI + lancement), seances (clone, edition, nom par defaut "Session du DD/MM/YYYY", historique editable), archivage.
4. Mobile-first, accessibilite, installabilite: responsive, PWA, francais, etats de chargement/erreur/succes.
5. Performance et resilience: recherche progressive, pas de requetes redondantes, erreurs de sauvegarde conservees localement, service worker ne cache jamais Supabase/auth.
6. Qualite et tests: tests automatises (metier, acces, integration Supabase, UI mobile), verification manuelle viewport mobile.
7. Maintenabilite: composants/modules a responsabilite claire, validations centralisees, documentation.
8. Migration sûre: inspection du schema reel avant toute modification, aucune invention de tables/colonnes/RLS, migrations minimales et reversibles.

## Decisions techniques
- Stack: Vite + React 19 + DaisyUI 5 + Tailwind CSS 4 + @supabase/supabase-js; Vitest.
- Pas de TypeScript; JavaScript ESM.
- PWA: manifest + service worker (cache statique uniquement).
- Icones: lucide-react.
- Theme: clair (corporate) / sombre (halloween) / systeme, persistance localStorage.