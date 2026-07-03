import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Mail,
  Users,
  CalendarClock,
  Boxes,
  ClipboardList,
  FolderArchive,
  Sparkles,
  Settings,
  LogOut,
  Package,
  UserCog,
  BarChart3,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { signOut } from '@/features/auth/services/authService'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { APP_NAME } from '@/config/constants'
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/components/ui/avatar'
import { LanguageToggle } from '@/shared/components/LanguageToggle'
import { ThemeToggle } from '@/shared/components/ThemeToggle'
import { useTranslation } from '@/shared/i18n/useTranslation'
import { getInitials, cn } from '@/shared/lib/utils'

export function AppSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const profile = useAuth((s) => s.profile)
  const { t } = useTranslation()

  const navItems = [
    { to: '/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
    { to: '/correspondence', label: t('nav.correspondence'), icon: Mail },
    { to: '/visitors', label: t('nav.visitors'), icon: Users },
    { to: '/meetings', label: t('nav.meetings'), icon: CalendarClock },
    { to: '/assets', label: t('nav.assets'), icon: Boxes },
    { to: '/stationery', label: t('nav.stationery'), icon: Package },
    { to: '/requests', label: t('nav.requests'), icon: ClipboardList },
    { to: '/documents', label: t('nav.documents'), icon: FolderArchive },
    { to: '/reports', label: t('nav.reports'), icon: BarChart3 },
  ]

  async function handleSignOut() {
    try {
      await signOut()
    } catch {
      toast.error(t('auth.signOutError'))
    }
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
      isActive
        ? 'bg-primary text-primary-foreground'
        : 'text-foreground/80 hover:bg-accent hover:text-accent-foreground'
    )

  return (
    <aside className="flex h-full w-64 flex-col border-r border-border bg-card">
      <div className="flex items-center gap-2 px-4 py-4">
        <img src="/logo.svg" alt={APP_NAME} className="h-8 w-8" />
        <span className="text-base font-semibold">{APP_NAME}</span>
      </div>

      <NavLink to="/account" onClick={onNavigate} className="flex items-center gap-2 border-b border-border px-4 pb-4 hover:opacity-80">
        <Avatar className="h-8 w-8">
          {profile?.avatar_url && <AvatarImage src={profile.avatar_url} alt={profile.full_name} />}
          <AvatarFallback>{getInitials(profile?.full_name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{profile?.full_name ?? '...'}</p>
          <p className="truncate text-xs text-muted-foreground">
            {profile ? t(`roles.${profile.role}`) : ''}
          </p>
        </div>
      </NavLink>

      <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-3">
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to} onClick={onNavigate} className={linkClass}>
            <item.icon className="h-4 w-4 shrink-0" />
            {item.label}
          </NavLink>
        ))}

        <div className="my-2 h-px bg-border" />

        <NavLink to="/ai-assistant" onClick={onNavigate} className={linkClass}>
          <Sparkles className="h-4 w-4 shrink-0" />
          {t('nav.aiAssistant')}
        </NavLink>

        <div className="my-2 h-px bg-border" />

        <NavLink to="/account" onClick={onNavigate} className={linkClass}>
          <UserCog className="h-4 w-4 shrink-0" />
          {t('nav.account')}
        </NavLink>

        {profile?.role === 'admin' && (
          <NavLink to="/settings" onClick={onNavigate} className={linkClass}>
            <Settings className="h-4 w-4 shrink-0" />
            {t('nav.settings')}
          </NavLink>
        )}
      </nav>

      <div className="flex flex-col gap-2 border-t border-border p-3">
        <div className="flex items-center justify-between gap-2">
          <LanguageToggle />
          <ThemeToggle />
        </div>
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-accent hover:text-destructive"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {t('nav.signOut')}
        </button>
      </div>
    </aside>
  )
}
