import { PageHeader } from '@/shared/components/PageHeader'
import { Card, CardContent } from '@/shared/components/ui/card'
import { RequestForm } from '@/features/requests/components/RequestForm'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function NewRequestPage() {
  const { t } = useTranslation()
  return (
    <div>
      <PageHeader title={t('requests.newRequest')} description={t('requests.newRequestDesc')} />
      <Card>
        <CardContent className="p-5">
          <RequestForm />
        </CardContent>
      </Card>
    </div>
  )
}
