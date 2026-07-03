import { PageHeader } from '@/shared/components/PageHeader'
import { Card, CardContent } from '@/shared/components/ui/card'
import { VisitorForm } from '@/features/visitors/components/VisitorForm'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function NewVisitorPage() {
  const { t } = useTranslation()
  return (
    <div>
      <PageHeader title={t('visitors.registerNew')} description={t('visitors.registerNewDesc')} />
      <Card>
        <CardContent className="p-5">
          <VisitorForm />
        </CardContent>
      </Card>
    </div>
  )
}
