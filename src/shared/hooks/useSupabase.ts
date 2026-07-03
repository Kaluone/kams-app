import { supabase } from '@/shared/lib/supabase'

/** Thin hook wrapper so components/hooks depend on this hook rather than importing the client directly. */
export function useSupabase() {
  return supabase
}
