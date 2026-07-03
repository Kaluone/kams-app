import { Link } from 'react-router-dom'
import { Users } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { EmptyState } from '@/shared/components/EmptyState'
import { LoadingSpinner } from '@/shared/components/LoadingSpinner'
import { useTodayVisitors } from '@/features/dashboard/hooks/useDashboardFeeds'
import { formatDateTime } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function TodayVisitorsCard() {
  const { data, isLoading } = useTodayVisitors(8)
  const { t } = useTranslation()

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>{t('dashboard.todayVisitors')}</CardTitle>
        <Link to="/visitors" className="text-xs font-medium text-primary hover:underline">
          {t('dashboard.viewAll')}
        </Link>
      </CardHeader>
      <CardContent className="pt-0">
        {isLoading ? (
          <LoadingSpinner label={t('common.loading')} className="justify-center py-6" />
        ) : !data || data.length === 0 ? (
          <EmptyState icon={Users} title={t('dashboard.noVisitorsToday')} description={t('dashboard.noVisitorsTodayDesc')} />
        ) : (
          <ul className="divide-y divide-border">
            {data.map((visitor) => (
              <li key={visitor.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{visitor.full_name}</p>
                  <p className="truncate text-xs text-muted-foreground">{visitor.visit_purpose}</p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {formatDateTime(visitor.check_in_at)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
