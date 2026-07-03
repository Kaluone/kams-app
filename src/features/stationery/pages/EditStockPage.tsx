import { useParams } from 'react-router-dom'
import { PageHeader } from '@/shared/components/PageHeader'
import { Card, CardContent } from '@/shared/components/ui/card'
import { LoadingSpinner } from '@/shared/components/LoadingSpinner'
import { EmptyState } from '@/shared/components/EmptyState'
import { StockForm } from '@/features/stationery/components/StockForm'
import { useStationeryItem } from '@/features/stationery/hooks/useStationery'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function EditStockPage() {
  const { id } = useParams<{ id: string }>()
  const { data, isLoading, error } = useStationeryItem(id)
  const { t } = useTranslation()

  return (
    <div>
      <PageHeader title={t('stationery.editTitle')} />
      {isLoading ? (
        <LoadingSpinner fullPage label={t('common.loading')} />
      ) : error || !data ? (
        <EmptyState title={t('stationery.notFound')} description={t('stationery.notFoundDesc')} />
      ) : (
        <Card>
          <CardContent className="p-5">
            <StockForm initialData={data} />
          </CardContent>
        </Card>
      )}
    </div>
  )
}
