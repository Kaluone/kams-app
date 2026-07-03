import { useParams } from 'react-router-dom'
import { PageHeader } from '@/shared/components/PageHeader'
import { LoadingSpinner } from '@/shared/components/LoadingSpinner'
import { EmptyState } from '@/shared/components/EmptyState'
import { CorrespondenceDetail } from '@/features/correspondence/components/CorrespondenceDetail'
import { useCorrespondenceDetail } from '@/features/correspondence/hooks/useCorrespondence'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function CorrespondenceDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data, isLoading, error } = useCorrespondenceDetail(id)
  const { t } = useTranslation()

  return (
    <div>
      <PageHeader title={t('correspondence.detail')} />
      {isLoading ? (
        <LoadingSpinner fullPage label={t('common.loading')} />
      ) : error || !data ? (
        <EmptyState title={t('correspondence.notFound')} description={t('correspondence.notFoundDesc')} />
      ) : (
        <CorrespondenceDetail item={data} />
      )}
    </div>
  )
}
