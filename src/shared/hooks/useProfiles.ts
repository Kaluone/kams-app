import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/shared/lib/supabase'
import { getOrSetCache, cacheKeys } from '@/shared/lib/cache'
import { CACHE_TTL } from '@/config/constants'
import type { Profile } from '@/shared/types/app.types'

async function fetchProfiles(): Promise<Profile[]> {
  const { data, error } = await supabase.from('profiles').select('*').order('full_name', { ascending: true })
  if (error) throw error
  return data ?? []
}

/** All profiles, used for assignment/host dropdowns across modules. Cached briefly since it rarely changes. */
export function useProfiles() {
  return useQuery({
    queryKey: ['profiles'],
    queryFn: () => getOrSetCache(cacheKeys.profiles, CACHE_TTL.profiles, fetchProfiles),
  })
}
