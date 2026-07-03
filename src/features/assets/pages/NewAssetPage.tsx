import { PageHeader } from '@/shared/components/PageHeader'
import { Card, CardContent } from '@/shared/components/ui/card'
import { AssetForm } from '@/features/assets/components/AssetForm'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function NewAssetPage() {
  const { t } = useTranslation()
  return (
    <div>
      <PageHeader title={t('assets.registerNew')} description={t('assets.registerNewDesc')} />
      <Card>
        <CardContent className="p-5">
          <AssetForm />
        </CardContent>
      </Card>
    </div>
  )
}
