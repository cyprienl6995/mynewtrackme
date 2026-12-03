# Dossier `src/styles/` — Feuilles de style globales

Ce dossier contient les fichiers CSS globaux et les ajustements de style propres à l'application, complémentaires au design system Tailwind CSS 4 + DaisyUI 5.

## Rôle

- Appliquer des styles globaux (reset, typographie de base, variables de thème).
- Ajouter des tweaks responsive mobile-first non couverts par les classes utilitaires Tailwind.
- Empêcher le défilement horizontal sur les petits écrans.

## Fichiers du dossier

| Fichier | Rôle |
|---|---|
| `index.css` | Styles globaux : import Tailwind, police, variables de base, reset minimal. |
| `App.css` | Styles spécifiques aux composants racine (si nécessaires). |
| `responsive.css` | Ajustements responsive : padding container sur mobile, taille de police des tableaux, hauteur min des boutons, `overflow-x: hidden` sur html/body, `max-width: 100%` sur images, tableaux et cartes. |

## Règles clés (`responsive.css`)

| Règle | Sélecteur | Effet |
|---|---|---|
| Padding container mobile | `.container` (max-width 640px) | Réduit le padding latéral sur petits écrans. |
| Taille police tableaux | `table` (max-width 640px) | `0.85rem` pour lisibilité mobile. |
| Hauteur min boutons | `.btn` (max-width 640px) | `2.5rem` pour cibles tactiles confortables. |
| Pas de défilement horizontal | `html, body` | `overflow-x: hidden`. |
| Largeur max | `img, table, .card` | `max-width: 100%` pour éviter le débordement. |

## Documentation associée

- [Spécification — User Story 5 (mobile)](`../../specs/001-fitness-tracking-pwa/spec.md`) (section "Utiliser l'application sur téléphone").
- [Rétro-doc — Architecture](`../docs/retro/02-architecture.md`) (section "PWA et service worker", "Thème et préférences").
- [Rétro-doc — Risques et dette](`../docs/retro/08-risks-debt.md`) (section "Performance et résilience").

## Règles de bon usage

- Privilégier les classes utilitaires Tailwind/DaisyUI dans les composants JSX.
- Utiliser `responsive.css` uniquement pour des ajustements globaux non couverts par les utilitaires.
- Aucun style inline dans les composants (sauf cas exceptionnel justifié).
