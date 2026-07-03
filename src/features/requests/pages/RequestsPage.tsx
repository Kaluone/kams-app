import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, ChevronLeft, ChevronRight, ClipboardList } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { EmptyState } from '@/shared/components/EmptyState'
import { LoadingSpinner } from '@/shared/components/LoadingSpinner'
import { RequestCard } from '@/features/requests/components/RequestCard'
import { useRequestsList } from '@/features/requests/hooks/useRequests'
import { usePagination } from '@/shared/hooks/usePagination'
import { REQUEST_STATUSES } from '@/config/constants'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { OfficeRequest } from '@/shared/types/app.types'

export function RequestsPage() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { page, setPage, pageSize, reset } = usePagination(1, 12)
  const [status, setStatus] = useState<'all' | OfficeRequest['status']>('all')

  const { data, isLoading } = useRequestsList({
    page,
    pageSize,
    status: status === 'all' ? undefined : status,
  })

  const totalPages = Math.max(1, Math.ceil((data?.count ?? 0) / pageSize))

  return (
    <div>
      <PageHeader
        title={t('requests.title')}
        description={t('requests.subtitle')}
        actions={
          <Button onClick={() => navigate('/requests/new')}>
            <Plus className="h-4 w-4" />
            {t('requests.newRequest')}
          </Button>
        }
      />

      <div className="mb-4 flex justify-end">
        <Select
          value={status}
          onValueChange={(v) => {
            setStatus(v as 'all' | OfficeRequest['status'])
            reset()
          }}
        >
          <SelectTrigger className="w-44">
            <SelectValue placeholder={t('common.status')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('common.all')}</SelectItem>
            {REQUEST_STATUSES.map((value) => (
              <SelectItem key={value} value={value}>
                {t(`enums.requestStatus.${value}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <LoadingSpinner fullPage label={t('common.loading')} />
      ) : !data || data.data.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={t('requests.empty')}
          description={t('requests.emptyDesc')}
          actionLabel={t('requests.newRequest')}
          onAction={() => navigate('/requests/new')}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.data.map((request) => (
              <RequestCard key={request.id} request={request} />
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
