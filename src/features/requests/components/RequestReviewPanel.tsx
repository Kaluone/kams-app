import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Textarea } from '@/shared/components/ui/textarea'
import { Label } from '@/shared/components/ui/label'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useReviewRequest } from '@/features/requests/hooks/useRequests'
import { useAuditLog } from '@/shared/hooks/useAuditLog'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { OfficeRequest } from '@/shared/types/app.types'

export function RequestReviewPanel({ request }: { request: OfficeRequest }) {
  const { user } = useAuth()
  const { t } = useTranslation()
  const { logEvent } = useAuditLog()
  const reviewMutation = useReviewRequest()
  const [notes, setNotes] = useState('')

  async function handleReview(status: 'approved' | 'rejected') {
    if (!user) return
    await reviewMutation.mutateAsync({ id: request.id, status, reviewNotes: notes || null, reviewedBy: user.id })
    await logEvent({
      eventType: `request.${status}`,
      tableName: 'requests',
      recordId: request.id,
      description: `Ombi "${request.title}" ${status === 'approved' ? 'limekubaliwa' : 'limekataliwa'}`,
    })
  }

  if (request.status !== 'pending') return null

  return (
    <div className="flex flex-col gap-3 rounded-card border border-border bg-muted/30 p-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="review_notes">{t('requests.reviewNotesOptional')}</Label>
        <Textarea
          id="review_notes"
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={t('requests.reviewPlaceholder')}
        />
      </div>
      <div className="flex justify-end gap-2">
        <Button
          variant="outline"
          className="border-destructive/30 text-destructive hover:bg-destructive/10"
          onClick={() => handleReview('rejected')}
          disabled={reviewMutation.isPending}
        >
          <X className="h-4 w-4" />
          {t('requests.reject')}
        </Button>
        <Button onClick={() => handleReview('approved')} disabled={reviewMutation.isPending}>
          <Check className="h-4 w-4" />
          {t('requests.approve')}
        </Button>
      </div>
    </div>
  )
}
