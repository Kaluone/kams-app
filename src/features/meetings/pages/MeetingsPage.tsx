import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, ChevronLeft, ChevronRight, CalendarClock } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { EmptyState } from '@/shared/components/EmptyState'
import { LoadingSpinner } from '@/shared/components/LoadingSpinner'
import { MeetingCard } from '@/features/meetings/components/MeetingCard'
import { useMeetingsList } from '@/features/meetings/hooks/useMeetings'
import { usePagination } from '@/shared/hooks/usePagination'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { MEETING_STATUSES } from '@/config/constants'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { Meeting } from '@/shared/types/app.types'

export function MeetingsPage() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { page, setPage, pageSize, reset } = usePagination(1, 12)
  const [status, setStatus] = useState<'all' | Meeting['status']>('all')
  const profile = useAuth((s) => s.profile)
  const canCreate = profile?.role === 'admin' || profile?.role === 'officer'

  const { data, isLoading } = useMeetingsList({
    page,
    pageSize,
    status: status === 'all' ? undefined : status,
  })

  const totalPages = Math.max(1, Math.ceil((data?.count ?? 0) / pageSize))

  return (
    <div>
      <PageHeader
        title={t('meetings.title')}
        description={t('meetings.subtitle')}
        actions={
          canCreate && (
            <Button onClick={() => navigate('/meetings/new')}>
              <Plus className="h-4 w-4" />
              {t('meetings.schedule')}
            </Button>
          )
        }
      />

      <div className="mb-4 flex justify-end">
        <Select
          value={status}
          onValueChange={(v) => {
            setStatus(v as 'all' | Meeting['status'])
            reset()
          }}
        >
          <SelectTrigger className="w-44">
            <SelectValue placeholder={t('common.status')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('common.all')}</SelectItem>
            {MEETING_STATUSES.map((value) => (
              <SelectItem key={value} value={value}>
                {t(`enums.meetingStatus.${value}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <LoadingSpinner fullPage label={t('common.loading')} />
      ) : !data || data.data.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title={t('meetings.empty')}
          description={t('meetings.emptyDesc')}
          actionLabel={canCreate ? t('meetings.schedule') : undefined}
          onAction={canCreate ? () => navigate('/meetings/new') : undefined}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.data.map((meeting) => (
              <MeetingCard key={meeting.id} meeting={meeting} />
            ))}
          </div>

          {data.count > pageSize && (
            <div className="mt-4 flex items-center justify-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setPage(page - 1)} disabled={page <= 1}>
                <ChevronLeft className="h-4 w-4" />
                {t('pagination.prev')}
              </Button>
              <span className="text-sm text-muted-foreground">
                {t('pagination.pageOf', { page, total: totalPages })}
              </span>
              <Button variant="outline" size="sm" onClick={() => setPage(page + 1)} disabled={page >= totalPages}>
                {t('pagination.next')}
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
