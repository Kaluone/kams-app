import { Suspense, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { AppSidebar } from '@/shared/components/AppSidebar'
import { LoadingSpinner } from '@/shared/components/LoadingSpinner'
import { cn } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function DashboardLayout() {
  const { t } = useTranslation()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex h-svh w-full overflow-hidden bg-muted/20">
      {/* Desktop sidebar */}
      <div className="hidden shrink-0 md:block">
        <AppSidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 h-full">
            <AppSidebar onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-border bg-card px-4 py-3 md:hidden">
          <button onClick={() => setMobileOpen((v) => !v)} className="text-foreground">
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <span className="text-sm font-semibold">KAMS</span>
        </header>

        <main className={cn('flex-1 overflow-y-auto p-4 md:p-6')}>
          <Suspense fallback={<LoadingSpinner fullPage label={t('common.loading')} />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
