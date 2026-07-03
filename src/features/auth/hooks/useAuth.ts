import { create } from 'zustand'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '@/shared/lib/supabase'
import { fetchProfile } from '@/features/auth/services/authService'
import type { Profile } from '@/shared/types/app.types'

interface AuthState {
  session: Session | null
  user: User | null
  profile: Profile | null
  isLoading: boolean
  isInitialized: boolean
  setSession: (session: Session | null) => void
  setProfile: (profile: Profile | null) => void
  init: () => Promise<void>
}

export const useAuth = create<AuthState>((set, get) => ({
  session: null,
  user: null,
  profile: null,
  isLoading: true,
  isInitialized: false,

  setSession: (session) => set({ session, user: session?.user ?? null }),
  setProfile: (profile) => set({ profile }),

  init: async () => {
    if (get().isInitialized) return

    const {
      data: { session },
    } = await supabase.auth.getSession()

    set({ session, user: session?.user ?? null })

    if (session?.user) {
      try {
        const profile = await fetchProfile(session.user.id)
        set({ profile })
      } catch (err) {
        console.error('[auth] Kushindwa kupata profile', err)
      }
    }

    set({ isLoading: false, isInitialized: true })

    supabase.auth.onAuthStateChange(async (_event, newSession) => {
      set({ session: newSession, user: newSession?.user ?? null })
      if (newSession?.user) {
        try {
          const profile = await fetchProfile(newSession.user.id)
          set({ profile })
        } catch (err) {
          console.error('[auth] Kushindwa kupata profile', err)
        }
      } else {
        set({ profile: null })
      }
    })
  },
}))

export function useRole() {
  const profile = useAuth((s) => s.profile)
  return profile?.role ?? null
}
