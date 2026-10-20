/**
 * Exécute une requête Supabase avec gestion d'erreur et états de chargement.
 * Retourne { data, error, loading }.
 */
export async function supabaseQuery(queryFn) {
  try {
    const { data, error } = await queryFn()
    if (error) {
      return { data: null, error, loading: false }
    }
    return { data, error: null, loading: false }
  } catch (err) {
    return { data: null, error: err, loading: false }
  }
}
