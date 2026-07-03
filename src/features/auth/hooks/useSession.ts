import { useAuth } from '@/features/auth/hooks/useAuth'

export function useSession() {
  const session = useAuth((s) => s.session)
  const user = useAuth((s) => s.user)
  const isLoading = useAuth((s) => s.isLoading)
  return { session, user, isLoading }
}
