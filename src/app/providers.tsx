import { useEffect, type ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useApplyTheme } from '@/shared/theme/useTheme'
import { LoadingSpinner } from '@/shared/components/LoadingSpinner'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})

function AuthGate({ children }: { children: ReactNode }) {
  const init = useAuth((s) => s.init)
  const isInitialized = useAuth((s) => s.isInitialized)

  useEffect(() => {
    init()
  }, [init])

  if (!isInitialized) {
    return <LoadingSpinner fullPage label="Inaanzisha KAMS..." />
  }

  return <>{children}</>
}

export function Providers({ children }: { children: ReactNode }) {
  useApplyTheme()
  return (
    <QueryClientProvider client={queryClient}>
      <AuthGate>{children}</AuthGate>
      <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
    </QueryClientProvider>
  )
}
