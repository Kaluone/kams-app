import { useParams } from 'react-router-dom'
import { PageHeader } from '@/shared/components/PageHeader'
import { Card, CardContent } from '@/shared/components/ui/card'
import { LoadingSpinner } from '@/shared/components/LoadingSpinner'
import { EmptyState } from '@/shared/components/EmptyState'
import { CorrespondenceForm } from '@/features/correspondence/components/CorrespondenceForm'
import { useCorrespondenceDetail } from '@/features/correspondence/hooks/useCorrespondence'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function EditCorrespondencePage() {
  const { id } = useParams<{ id: string }>()
  const { data, isLoading, error } = useCorrespondenceDetail(id)
  const { t } = useTranslation()

  return (
    <div>
      <PageHeader title={t('correspondence.editTitle')} />
      {isLoading ? (
        <LoadingSpinner fullPage label={t('common.loading')} />
      ) : error || !data ? (
        <EmptyState title={t('correspondence.notFound')} description={t('correspondence.notFoundDesc')} />
      ) : (
        <Card>
          <CardContent className="p-5">
            <CorrespondenceForm initialData={data} />
          </CardContent>
        </Card>
      )}
    </div>
  )
}
