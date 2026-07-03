import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Pencil, Trash2, QrCode } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { LoadingSpinner } from '@/shared/components/LoadingSpinner'
import { EmptyState } from '@/shared/components/EmptyState'
import { Card, CardContent } from '@/shared/components/ui/card'
import { Button } from '@/shared/components/ui/button'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { LabelPrint } from '@/shared/components/LabelPrint'
import { MaintenanceLog } from '@/features/assets/components/MaintenanceLog'
import { useAssetById, useDeleteAsset } from '@/features/assets/hooks/useAssets'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useAuditLog } from '@/shared/hooks/useAuditLog'
import { formatCurrency, formatDate } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'
import toast from 'react-hot-toast'

function Field({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium">{value}</p>
    </div>
  )
}

export function AssetDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { data: asset, isLoading, error } = useAssetById(id)
  const profile = useAuth((s) => s.profile)
  const { logEvent } = useAuditLog()
  const deleteMutation = useDeleteAsset()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [labelOpen, setLabelOpen] = useState(false)

  const canEdit = profile?.role === 'admin' || profile?.role === 'officer'
  const canDelete = profile?.role === 'admin'

  async function handleDelete() {
    if (!asset) return
    await deleteMutation.mutateAsync(asset.id)
    await logEvent({
      eventType: 'asset.delete',
      tableName: 'assets',
      recordId: asset.id,
      description: `Mali "${asset.name}" imefutwa`,
      oldData: asset,
    })
    navigate('/assets')
  }

  return (
    <div>
      <PageHeader title={t('assets.detail')} />
      {isLoading ? (
        <LoadingSpinner fullPage label={t('common.loading')} />
      ) : error || !asset ? (
        <EmptyState title={t('assets.notFound')} description={t('assets.notFoundDesc')} />
      ) : (
        <div className="flex flex-col gap-4">
          <Card>
            <CardContent className="flex flex-col gap-4 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h2 className="text-lg font-semibold">{asset.name}</h2>
                <StatusBadge status={asset.condition} label={t(`enums.assetCondition.${asset.condition}`)} />
              </div>

              {asset.image_url && (
                <img src={asset.image_url} alt={asset.name} className="h-40 w-full max-w-xs rounded-md object-cover" />
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label={t('common.category')} value={t(`enums.assetCategory.${asset.category}`)} />
                <Field label={t('assets.serialNo')} value={asset.serial_no} />
                <Field label={t('assets.location')} value={asset.location} />
                <Field label={t('assets.purchaseDate')} value={formatDate(asset.purchase_date)} />
                <Field label={t('assets.purchaseCost')} value={formatCurrency(asset.purchase_cost)} />
              </div>

              {asset.notes && (
                <div>
                  <p className="text-xs text-muted-foreground">{t('common.notes')}</p>
                  <p className="whitespace-pre-wrap text-sm">{asset.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <MaintenanceLog assetId={asset.id} />
            </CardContent>
          </Card>

          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={() => navigate('/assets')}>
              {t('common.back')}
            </Button>
            {canEdit && (
              <Button
                variant="outline"
                onClick={() => {
                  if (!asset.serial_no) {
                    toast.error(t('scanner.noSerial'))
                    return
                  }
                  setLabelOpen(true)
                }}
              >
                <QrCode className="h-4 w-4" />
                {t('scanner.printLabel')}
              </Button>
            )}
            {canEdit && (
              <Button variant="outline" onClick={() => navigate(`/assets/${asset.id}/edit`)}>
                <Pencil className="h-4 w-4" />
                {t('common.edit')}
              </Button>
            )}
            {canDelete && (
              <Button variant="destructive" onClick={() => setConfirmOpen(true)}>
                <Trash2 className="h-4 w-4" />
                {t('common.delete')}
              </Button>
            )}
          </div>

          <ConfirmDialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            title={t('assets.deleteTitle')}
            description={t('assets.deleteConfirm', { name: asset.name })}
            destructive
            confirmLabel={t('common.delete')}
            loading={deleteMutation.isPending}
            onConfirm={handleDelete}
          />

          <LabelPrint
            open={labelOpen}
            onOpenChange={setLabelOpen}
            code={asset.serial_no ?? ''}
            title={asset.name}
            subtitle={[t(`enums.assetCategory.${asset.category}`), asset.location].filter(Boolean).join(' · ')}
          />
        </div>
      )}
    </div>
  )
}
