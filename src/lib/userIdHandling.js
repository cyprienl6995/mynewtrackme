// Gestion du user_id pour les tables fitness
// Les tables fitness utilisent user_id de type TEXT, tandis que auth.users utilise UUID.
// Les politiques RLS castent auth.uid() en text pour la comparaison : (auth.uid())::text = user_id
// L'application utilise directement session.user.id (uuid) casté en text via le client Supabase.
// Aucune table de correspondance n'est nécessaire.

/**
 * Récupère l'identifiant utilisateur au format text pour les requêtes vers les tables fitness.
 * Utilise session.user.id (UUID) casté en text, compatible avec les politiques RLS.
 */
export function getUserIdText(session) {
  if (!session || !session.user) {
    return null
  }
  return String(session.user.id)
}
