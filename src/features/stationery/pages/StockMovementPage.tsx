import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Pencil, Trash2, QrCode } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageHeader } from '@/shared/components/PageHeader'
import { LoadingSpinner } from '@/shared/components/LoadingSpinner'
import { EmptyState } from '@/shared/components/EmptyState'
import { Card, CardContent } from '@/shared/components/ui/card'
import { Button } from '@/shared/components/ui/button'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { LabelPrint } from '@/shared/components/LabelPrint'
import { MovementHistory } from '@/features/stationery/components/MovementHistory'
import { useStationeryItem, useDeleteStationeryItem } from '@/features/stationery/hooks/useStationery'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useAuditLog } from '@/shared/hooks/useAuditLog'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function StockMovementPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { data: item, isLoading, error } = useStationeryItem(id)
  const profile = useAuth((s) => s.profile)
  const { logEvent } = useAuditLog()
  const deleteMutation = useDeleteStationeryItem()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [labelOpen, setLabelOpen] = useState(false)

  const canManage = profile?.role === 'admin' || profile?.role === 'officer'
  const canDelete = profile?.role === 'admin'

  async function handleDelete() {
    if (!item) return
    await deleteMutation.mutateAsync(item.id)
    await logEvent({
      eventType: 'stationery.delete',
      tableName: 'stationery_items',
      recordId: item.id,
      description: `Kipengele "${item.name}" kimefutwa`,
      oldData: item,
    })
    navigate('/stationery')
  }

  return (
    <div>
      <PageHeader title={t('stationery.detail')} />
      {isLoading ? (
        <LoadingSpinner fullPage label={t('common.loading')} />
      ) : error || !item ? (
        <EmptyState title={t('stationery.notFound')} description={t('stationery.notFoundDesc')} />
      ) : (
        <div className="flex flex-col gap-4">
          <Card>
            <CardContent className="flex flex-col gap-2 p-5">
              <h2 className="text-lg font-semibold">{item.name}</h2>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <p className="text-xs text-muted-foreground">{t('common.category')}</p>
                  <p className="text-sm font-medium">{t(`enums.stationeryCategory.${item.category}`)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{t('stationery.unitShort')}</p>
                  <p className="text-sm font-medium">{item.unit}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{t('stationery.currentStockShort')}</p>
                  <p className="text-sm font-medium">{item.current_stock}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{t('stationery.minThresholdShort')}</p>
                  <p className="text-sm font-medium">{item.min_threshold}</p>
                </div>
                {item.barcode && (
                  <div>
                    <p className="text-xs text-muted-foreground">{t('stationery.barcodeShort')}</p>
                    <p className="font-mono text-sm font-medium">{item.barcode}</p>
                  </div>
                )}
              </div>
              {item.notes && <p className="text-sm text-muted-foreground">{item.notes}</p>}
            </CardContent>
          </Card>

          {canManage && (
            <Card>
              <CardContent className="p-5">
                <MovementHistory item={item} />
              </CardContent>
            </Card>
          )}

          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={() => navigate('/stationery')}>
              {t('common.back')}
            </Button>
            {canManage && (
              <Button
                variant="outline"
                onClick={() => {
                  if (!item.barcode) {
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
            {canManage && (
              <Button variant="outline" onClick={() => navigate(`/stationery/${item.id}/edit`)}>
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
            title={t('stationery.deleteTitle')}
            description={t('stationery.deleteConfirm', { name: item.name })}
            destructive
            confirmLabel={t('common.delete')}
            loading={deleteMutation.isPending}
            onConfirm={handleDelete}
          />

          <LabelPrint
            open={labelOpen}
            onOpenChange={setLabelOpen}
            code={item.barcode ?? ''}
            title={item.name}
            subtitle={t(`enums.stationeryCategory.${item.category}`)}
          />
        </div>
      )}
    </div>
  )
}
