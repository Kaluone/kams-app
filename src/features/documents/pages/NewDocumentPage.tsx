import { PageHeader } from '@/shared/components/PageHeader'
import { Card, CardContent } from '@/shared/components/ui/card'
import { DocumentUploader } from '@/features/documents/components/DocumentUploader'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function NewDocumentPage() {
  const { t } = useTranslation()
  return (
    <div>
      <PageHeader title={t('documents.uploadNew')} description={t('documents.uploadNewDesc')} />
      <Card>
        <CardContent className="p-5">
          <DocumentUploader />
        </CardContent>
      </Card>
    </div>
  )
}
