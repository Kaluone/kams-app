import { PageHeader } from '@/shared/components/PageHeader'
import { Card, CardContent } from '@/shared/components/ui/card'
import { StockForm } from '@/features/stationery/components/StockForm'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function NewStockPage() {
  const { t } = useTranslation()
  return (
    <div>
      <PageHeader title={t('stationery.addNew')} description={t('stationery.addNewDesc')} />
      <Card>
        <CardContent className="p-5">
          <StockForm />
        </CardContent>
      </Card>
    </div>
  )
}
