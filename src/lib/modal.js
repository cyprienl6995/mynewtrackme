/**
 * Utilitaires d'interaction avec les modales.
 */

/**
 * Indique si un clic a eu lieu sur l'arriere-plan (backdrop) de la modale
 * et non sur son contenu.
 *
 * Le conteneur de la modale (element portant la classe `modal`) recoit le
 * handler de clic. Lorsqu'on clique sur le contenu, `event.target` est un
 * element interne (ex. `modal-box`) tandis que `event.currentTarget` reste le
 * conteneur : les deux different. Sur un clic sur l'arriere-plan, les deux
 * pointent vers le meme element.
 *
 * Remplace l'ancien test `String(e.target.className).includes('modal')`, qui
 * fermait la modale a tort des que l'element cible contenait la sous-chaine
 * "modal" (ex. `modal-box`).
 */
export function isBackdropClick(event) {
  return event.target === event.currentTarget
}
