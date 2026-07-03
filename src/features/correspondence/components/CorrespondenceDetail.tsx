import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FileText, Pencil, Trash2 } from 'lucide-react'
import { Card, CardContent } from '@/shared/components/ui/card'
import { Button } from '@/shared/components/ui/button'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useDeleteCorrespondence } from '@/features/correspondence/hooks/useCorrespondence'
import { useAuditLog } from '@/shared/hooks/useAuditLog'
import { formatDate, formatDateTime } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { Correspondence } from '@/shared/types/app.types'

interface CorrespondenceDetailProps {
  item: Correspondence
}

function Field({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium">{value}</p>
    </div>
  )
}

export function CorrespondenceDetail({ item }: CorrespondenceDetailProps) {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const profile = useAuth((s) => s.profile)
  const deleteMutation = useDeleteCorrespondence()
  const { logEvent } = useAuditLog()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const canEdit = profile?.role === 'admin' || profile?.role === 'officer'
  const canDelete = profile?.role === 'admin'

  async function handleDelete() {
    await deleteMutation.mutateAsync(item.id)
    await logEvent({
      eventType: 'correspondence.delete',
      tableName: 'correspondence',
      recordId: item.id,
      description: `Barua "${item.subject}" (${item.ref_no}) imefutwa`,
      oldData: item,
    })
    navigate('/correspondence')
  }

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardContent className="flex flex-col gap-4 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground">{item.ref_no}</p>
              <h2 className="text-lg font-semibold">{item.subject}</h2>
            </div>
            <StatusBadge status={item.status} label={t(`enums.corrStatus.${item.status}`)} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label={t('common.type')} value={item.type === 'incoming' ? t('correspondence.incoming') : t('correspondence.outgoing')} />
            {item.type === 'incoming' ? (
              <>
                <Field label={t('correspondence.senderName')} value={item.sender_name} />
                <Field label={t('correspondence.senderOrg')} value={item.sender_org} />
                <Field label={t('correspondence.dateReceived')} value={formatDate(item.date_received)} />
              </>
            ) : (
              <>
                <Field label={t('correspondence.recipientName')} value={item.recipient_name} />
                <Field label={t('correspondence.recipientOrg')} value={item.recipient_org} />
                <Field label={t('correspondence.dateSent')} value={formatDate(item.date_sent)} />
              </>
            )}
            <Field label={t('correspondence.createdAt')} value={formatDateTime(item.created_at)} />
            <Field label={t('correspondence.updatedAt')} value={formatDateTime(item.updated_at)} />
          </div>

          {item.notes && (
            <div>
              <p className="text-xs text-muted-foreground">{t('common.notes')}</p>
              <p className="whitespace-pre-wrap text-sm">{item.notes}</p>
            </div>
          )}

          {item.document_url && (
            <a
              href={item.document_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-fit items-center gap-2 rounded-md border border-border px-3 py-2 text-sm text-primary hover:underline"
            >
              <FileText className="h-4 w-4" />
              {t('correspondence.openAttachment')}
            </a>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => navigate('/correspondence')}>
          {t('common.back')}
        </Button>
        {canEdit && (
          <Button variant="outline" onClick={() => navigate(`/correspondence/${item.id}/edit`)}>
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
        title={t('correspondence.deleteTitle')}
        description={t('correspondence.deleteConfirm', { subject: item.subject })}
        destructive
        confirmLabel={t('common.delete')}
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
      />
    </div>
  )
}
