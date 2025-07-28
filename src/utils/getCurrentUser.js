import { supabase } from '../supabase/supabaseClient';

export const getCurrentUser = async () => {
  const { data, error } = await supabase.auth.getUser();
  const user = data?.user;

  if (error || !user) {
    console.error('⛔ Fehler beim Laden des aktuellen Benutzers:', error?.message);
    return null;
  }

  return user;
};
