import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { EmptyState } from '@/shared/components/EmptyState'
import { LoadingSpinner } from '@/shared/components/LoadingSpinner'
import { useRecentCorrespondence } from '@/features/dashboard/hooks/useDashboardFeeds'
import { formatDate, truncate } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'
import { Mail } from 'lucide-react'

export function RecentActivity() {
  const { data, isLoading } = useRecentCorrespondence(5)
  const { t } = useTranslation()

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>{t('dashboard.recentCorrespondence')}</CardTitle>
        <Link to="/correspondence" className="text-xs font-medium text-primary hover:underline">
          {t('dashboard.viewAll')}
        </Link>
      </CardHeader>
      <CardContent className="pt-0">
        {isLoading ? (
          <LoadingSpinner label={t('common.loading')} className="justify-center py-6" />
        ) : !data || data.length === 0 ? (
          <EmptyState icon={Mail} title={t('dashboard.noCorrespondence')} description={t('dashboard.noCorrespondenceDesc')} />
        ) : (
          <ul className="divide-y divide-border">
            {data.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{truncate(item.subject, 50)}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.ref_no} · {formatDate(item.created_at)}
                  </p>
                </div>
                <StatusBadge status={item.status} label={t(`enums.corrStatus.${item.status}`)} />
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
