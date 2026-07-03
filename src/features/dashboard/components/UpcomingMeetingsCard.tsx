import { Link } from 'react-router-dom'
import { CalendarClock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { EmptyState } from '@/shared/components/EmptyState'
import { LoadingSpinner } from '@/shared/components/LoadingSpinner'
import { useUpcomingMeetings } from '@/features/dashboard/hooks/useDashboardFeeds'
import { formatDate } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function UpcomingMeetingsCard() {
  const { data, isLoading } = useUpcomingMeetings(5)
  const { t } = useTranslation()

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>{t('dashboard.upcomingMeetingsTitle')}</CardTitle>
        <Link to="/meetings" className="text-xs font-medium text-primary hover:underline">
          {t('dashboard.viewAll')}
        </Link>
      </CardHeader>
      <CardContent className="pt-0">
        {isLoading ? (
          <LoadingSpinner label={t('common.loading')} className="justify-center py-6" />
        ) : !data || data.length === 0 ? (
          <EmptyState icon={CalendarClock} title={t('dashboard.noUpcomingMeetings')} description={t('dashboard.noUpcomingMeetingsDesc')} />
        ) : (
          <ul className="divide-y divide-border">
            {data.map((meeting) => (
              <li key={meeting.id} className="py-2.5">
                <p className="truncate text-sm font-medium">{meeting.title}</p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(meeting.date)} · {meeting.start_time.slice(0, 5)} · {meeting.venue}
                </p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
