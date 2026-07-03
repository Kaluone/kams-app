import { PageHeader } from '@/shared/components/PageHeader'
import { Card, CardContent } from '@/shared/components/ui/card'
import { CorrespondenceForm } from '@/features/correspondence/components/CorrespondenceForm'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function NewCorrespondencePage() {
  const { t } = useTranslation()
  return (
    <div>
      <PageHeader title={t('correspondence.registerNew')} description={t('correspondence.registerNewDesc')} />
      <Card>
        <CardContent className="p-5">
          <CorrespondenceForm />
        </CardContent>
      </Card>
    </div>
  )
}
