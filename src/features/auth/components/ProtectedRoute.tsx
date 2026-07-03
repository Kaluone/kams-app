import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { LoadingSpinner } from '@/shared/components/LoadingSpinner'
import type { Role } from '@/config/constants'

interface ProtectedRouteProps {
  allowedRoles?: Role[]
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const session = useAuth((s) => s.session)
  const profile = useAuth((s) => s.profile)
  const isLoading = useAuth((s) => s.isLoading)

  if (isLoading) {
    return <LoadingSpinner fullPage label="Inapakia..." />
  }

  if (!session) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && profile && !allowedRoles.includes(profile.role)) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
