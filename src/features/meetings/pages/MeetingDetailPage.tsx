import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Pencil, Trash2, MapPin, CalendarClock } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { LoadingSpinner } from '@/shared/components/LoadingSpinner'
import { EmptyState } from '@/shared/components/EmptyState'
import { Card, CardContent } from '@/shared/components/ui/card'
import { Button } from '@/shared/components/ui/button'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { ParticipantsList } from '@/features/meetings/components/ParticipantsList'
import { MinutesEditor } from '@/features/meetings/components/MinutesEditor'
import { ActionItemsList } from '@/features/meetings/components/ActionItemsList'
import { useMeetingById, useDeleteMeeting } from '@/features/meetings/hooks/useMeetings'
import { useParticipants } from '@/features/meetings/hooks/useMeetingDetails'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useAuditLog } from '@/shared/hooks/useAuditLog'
import { formatDate } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function MeetingDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { data: meeting, isLoading, error } = useMeetingById(id)
  const { data: participants } = useParticipants(id)
  const profile = useAuth((s) => s.profile)
  const { logEvent } = useAuditLog()
  const deleteMutation = useDeleteMeeting()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const canEdit = profile?.role === 'admin' || profile?.role === 'officer'
  const canDelete = profile?.role === 'admin'

  async function handleDelete() {
    if (!meeting) return
    await deleteMutation.mutateAsync(meeting.id)
    await logEvent({
      eventType: 'meeting.delete',
      tableName: 'meetings',
      recordId: meeting.id,
      description: `Mkutano "${meeting.title}" umefutwa`,
      oldData: meeting,
    })
    navigate('/meetings')
  }

  return (
    <div>
      <PageHeader title={t('meetings.detail')} />
      {isLoading ? (
        <LoadingSpinner fullPage label={t('common.loading')} />
      ) : error || !meeting ? (
        <EmptyState title={t('meetings.notFound')} description={t('meetings.notFoundDesc')} />
      ) : (
        <div className="flex flex-col gap-4">
          <Card>
            <CardContent className="flex flex-col gap-3 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h2 className="text-lg font-semibold">{meeting.title}</h2>
                <StatusBadge status={meeting.status} label={t(`enums.meetingStatus.${meeting.status}`)} />
              </div>
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <CalendarClock className="h-4 w-4" />
                  {formatDate(meeting.date)} · {meeting.start_time.slice(0, 5)}
                  {meeting.end_time && ` - ${meeting.end_time.slice(0, 5)}`}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" />
                  {meeting.venue}
                </span>
              </div>
              {meeting.agenda && (
                <div>
                  <p className="text-xs text-muted-foreground">{t('meetings.agenda')}</p>
                  <p className="whitespace-pre-wrap text-sm">{meeting.agenda}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <ParticipantsList meetingId={meeting.id} />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <ActionItemsList meetingId={meeting.id} />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <MinutesEditor meeting={meeting} participants={participants ?? []} />
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => navigate('/meetings')}>
              {t('common.back')}
            </Button>
            {canEdit && (
              <Button variant="outline" onClick={() => navigate(`/meetings/${meeting.id}/edit`)}>
                <Pencil className="h-4 w-4" />
                {t('common.edit')}
              </Button>
            )}
            {canDelete && (
              <Button variant="destructive" onClick={() => setConfirmOpen(true)}>
                <Trash2 className="h-4 w-4" />
                {t('common.delete')}
              </Button>
            )}
          </div>

          <ConfirmDialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            title={t('meetings.deleteTitle')}
            description={t('meetings.deleteConfirm', { title: meeting.title })}
            destructive
            confirmLabel={t('common.delete')}
            loading={deleteMutation.isPending}
            onConfirm={handleDelete}
          />
        </div>
      )}
    </div>
  )
}
