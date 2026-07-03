import { useParams } from 'react-router-dom'
import { PageHeader } from '@/shared/components/PageHeader'
import { Card, CardContent } from '@/shared/components/ui/card'
import { LoadingSpinner } from '@/shared/components/LoadingSpinner'
import { EmptyState } from '@/shared/components/EmptyState'
import { AssetForm } from '@/features/assets/components/AssetForm'
import { useAssetById } from '@/features/assets/hooks/useAssets'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function EditAssetPage() {
  const { id } = useParams<{ id: string }>()
  const { data, isLoading, error } = useAssetById(id)
  const { t } = useTranslation()

  return (
    <div>
      <PageHeader title={t('assets.editTitle')} />
      {isLoading ? (
        <LoadingSpinner fullPage label={t('common.loading')} />
      ) : error || !data ? (
        <EmptyState title={t('assets.notFound')} description={t('assets.notFoundDesc')} />
      ) : (
        <Card>
          <CardContent className="p-5">
            <AssetForm initialData={data} />
          </CardContent>
        </Card>
      )}
    </div>
  )
}
