import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/ui/button'
import { ExportMenu } from '@/shared/components/ExportMenu'
import { LowStockAlert } from '@/features/stationery/components/LowStockAlert'
import { StationeryImport } from '@/features/stationery/components/StationeryImport'
import { StationeryTable } from '@/features/stationery/components/StationeryTable'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { listStationeryItems } from '@/features/stationery/services/stationeryService'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { StationeryItem } from '@/shared/types/app.types'

export function StationeryPage() {
  const navigate = useNavigate()
  const profile = useAuth((s) => s.profile)
  const { t } = useTranslation()
  const canManage = profile?.role === 'admin' || profile?.role === 'officer'

  return (
    <div>
      <PageHeader
        title={t('stationery.title')}
        description={t('stationery.subtitle')}
        actions={
          <>
            <ExportMenu
              filename="stationery"
              title={t('stationery.title')}
              columns={[
                { header: t('common.name'), accessor: (r: StationeryItem) => r.name },
                { header: t('common.category'), accessor: (r) => t(`enums.stationeryCategory.${r.category}`) },
                { header: t('stationery.unitShort'), accessor: (r) => r.unit },
                { header: t('stationery.currentStockShort'), accessor: (r) => r.current_stock },
                { header: t('stationery.minThresholdShort'), accessor: (r) => r.min_threshold },
              ]}
              fetchRows={async () => (await listStationeryItems({ page: 1, pageSize: 10000 })).data}
            />
            {canManage && <StationeryImport />}
            {canManage && (
              <Button onClick={() => navigate('/stationery/new')}>
                <Plus className="h-4 w-4" />
                {t('stationery.addItem')}
              </Button>
            )}
          </>
        }
      />
      <LowStockAlert />
      <StationeryTable />
    </div>
  )
}
