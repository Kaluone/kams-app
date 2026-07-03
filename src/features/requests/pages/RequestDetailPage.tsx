import { useParams, useNavigate } from 'react-router-dom'
import { PageHeader } from '@/shared/components/PageHeader'
import { LoadingSpinner } from '@/shared/components/LoadingSpinner'
import { EmptyState } from '@/shared/components/EmptyState'
import { Card, CardContent } from '@/shared/components/ui/card'
import { Button } from '@/shared/components/ui/button'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { Badge } from '@/shared/components/ui/badge'
import { RequestReviewPanel } from '@/features/requests/components/RequestReviewPanel'
import { useRequestDetail } from '@/features/requests/hooks/useRequests'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useTranslation } from '@/shared/i18n/useTranslation'
import { formatDateTime } from '@/shared/lib/utils'

export function RequestDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { data, isLoading, error } = useRequestDetail(id)
  const profile = useAuth((s) => s.profile)

  return (
    <div>
      <PageHeader title={t('requests.detail')} />
      {isLoading ? (
        <LoadingSpinner fullPage label={t('common.loading')} />
      ) : error || !data ? (
        <EmptyState title={t('requests.notFound')} description={t('requests.notFoundDesc')} />
      ) : (
        <div className="flex flex-col gap-4">
          <Card>
            <CardContent className="flex flex-col gap-4 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h2 className="text-lg font-semibold">{data.title}</h2>
                <StatusBadge status={data.status} label={t(`enums.requestStatus.${data.status}`)} />
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">{t(`enums.requestType.${data.type}`)}</Badge>
                <Badge variant="outline">{t(`enums.requestPriority.${data.priority}`)}</Badge>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">{t('common.description')}</p>
                <p className="whitespace-pre-wrap text-sm">{data.description}</p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">{t('requests.submitted')}</p>
                  <p className="text-sm font-medium">{formatDateTime(data.created_at)}</p>
                </div>
                {data.reviewed_at && (
                  <div>
                    <p className="text-xs text-muted-foreground">{t('requests.reviewed')}</p>
                    <p className="text-sm font-medium">{formatDateTime(data.reviewed_at)}</p>
                  </div>
                )}
              </div>

              {data.review_notes && (
                <div>
                  <p className="text-xs text-muted-foreground">{t('requests.reviewNotes')}</p>
                  <p className="whitespace-pre-wrap text-sm">{data.review_notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {profile?.role === 'admin' && <RequestReviewPanel request={data} />}

          <div className="flex justify-end">
            <Button variant="outline" onClick={() => navigate('/requests')}>
              {t('common.back')}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
