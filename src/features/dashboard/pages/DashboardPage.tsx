import { Mail, Users, CalendarClock, ClipboardList, PackageX, FolderArchive } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { StatCard } from '@/features/dashboard/components/StatCard'
import { RecentActivity } from '@/features/dashboard/components/RecentActivity'
import { UpcomingMeetingsCard } from '@/features/dashboard/components/UpcomingMeetingsCard'
import { TodayVisitorsCard } from '@/features/dashboard/components/TodayVisitorsCard'
import { AlertCard } from '@/features/dashboard/components/AlertCard'
import { useDashboardStats } from '@/features/dashboard/hooks/useDashboardStats'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function DashboardPage() {
  const { data: stats, isLoading } = useDashboardStats()
  const profile = useAuth((s) => s.profile)
  const { t } = useTranslation()

  return (
    <div>
      <PageHeader
        title={t('dashboard.welcome', { name: profile?.full_name?.split(' ')[0] ?? '' })}
        description={t('dashboard.subtitle')}
      />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        <StatCard icon={Mail} label={t('dashboard.correspondenceThisWeek')} value={stats?.correspondenceThisWeek ?? 0} isLoading={isLoading} />
        <StatCard icon={Users} label={t('dashboard.visitorsToday')} value={stats?.visitorsToday ?? 0} isLoading={isLoading} />
        <StatCard icon={CalendarClock} label={t('dashboard.upcomingMeetings')} value={stats?.upcomingMeetings ?? 0} isLoading={isLoading} />
        <StatCard
          icon={ClipboardList}
          label={t('dashboard.pendingRequests')}
          value={stats?.pendingRequests ?? 0}
          tone="warning"
          isLoading={isLoading}
        />
        <StatCard
          icon={PackageX}
          label={t('dashboard.lowStock')}
          value={stats?.lowStockItems ?? 0}
          tone="warning"
          isLoading={isLoading}
        />
        <StatCard icon={FolderArchive} label={t('dashboard.newDocuments')} value={stats?.newDocumentsThisWeek ?? 0} isLoading={isLoading} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <RecentActivity />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <UpcomingMeetingsCard />
            <TodayVisitorsCard />
          </div>
        </div>
        <div>
          <AlertCard
            isLoading={isLoading}
            items={[
              { label: t('dashboard.alertLowStock'), count: stats?.lowStockItems ?? 0, to: '/stationery' },
              { label: t('dashboard.alertPendingRequests'), count: stats?.pendingRequests ?? 0, to: '/requests' },
              { label: t('dashboard.alertIncompleteActions'), count: stats?.incompleteActionItems ?? 0, to: '/meetings' },
            ]}
          />
        </div>
      </div>
    </div>
  )
}
