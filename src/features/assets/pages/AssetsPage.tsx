import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/ui/button'
import { ExportMenu } from '@/shared/components/ExportMenu'
import { AssetTable } from '@/features/assets/components/AssetTable'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { listAssets } from '@/features/assets/services/assetService'
import { formatCurrency, formatDate } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { Asset } from '@/shared/types/app.types'

export function AssetsPage() {
  const navigate = useNavigate()
  const profile = useAuth((s) => s.profile)
  const { t } = useTranslation()
  const canCreate = profile?.role === 'admin' || profile?.role === 'officer'

  return (
    <div>
      <PageHeader
        title={t('assets.title')}
        description={t('assets.subtitle')}
        actions={
          <>
            <ExportMenu
              filename="assets"
              title={t('assets.title')}
              columns={[
                { header: t('common.name'), accessor: (r: Asset) => r.name },
                { header: t('common.category'), accessor: (r) => t(`enums.assetCategory.${r.category}`) },
                { header: t('assets.serialNo'), accessor: (r) => r.serial_no || '-' },
                { header: t('assets.location'), accessor: (r) => r.location || '-' },
                { header: t('assets.cost'), accessor: (r) => formatCurrency(r.purchase_cost) },
                { header: t('assets.purchaseDate'), accessor: (r) => formatDate(r.purchase_date) },
                { header: t('common.status'), accessor: (r) => t(`enums.assetCondition.${r.condition}`) },
              ]}
              fetchRows={async () => (await listAssets({ page: 1, pageSize: 10000 })).data}
            />
            {canCreate && (
              <Button onClick={() => navigate('/assets/new')}>
                <Plus className="h-4 w-4" />
                {t('assets.register')}
              </Button>
            )}
          </>
        }
      />
      <AssetTable />
    </div>
  )
}
