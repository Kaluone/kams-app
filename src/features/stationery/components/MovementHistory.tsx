import { useState } from 'react'
import { ArrowDownCircle, ArrowUpCircle, Plus } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useAddMovement, useMovements } from '@/features/stationery/hooks/useStationery'
import { useAuditLog } from '@/shared/hooks/useAuditLog'
import { formatDateTime } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { StationeryItem, StationeryMovement } from '@/shared/types/app.types'

export function MovementHistory({ item }: { item: StationeryItem }) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const { data: movements, isLoading } = useMovements(item.id)
  const { logEvent } = useAuditLog()
  const addMutation = useAddMovement(item.id)

  const [type, setType] = useState<StationeryMovement['type']>('in')
  const [quantity, setQuantity] = useState('')
  const [reason, setReason] = useState('')
  const [department, setDepartment] = useState('')

  async function handleAdd() {
    if (!user || !quantity || Number(quantity) <= 0) return
    await addMutation.mutateAsync({
      type,
      quantity: Number(quantity),
      reason: reason || null,
      department: department || null,
      requested_by: user.id,
    })
    await logEvent({
      eventType: 'stationery.movement',
      tableName: 'stationery_movements',
      recordId: item.id,
      description: `Muamala wa "${item.name}": ${type === 'in' ? 'Ongezeko' : 'Matumizi'} ya ${quantity} ${item.unit}`,
    })
    setQuantity('')
    setReason('')
    setDepartment('')
  }

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold">{t('stationery.movementHistory')}</h3>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">{t('common.loading')}</p>
      ) : !movements || movements.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('stationery.noMovements')}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {movements.map((movement) => (
            <li key={movement.id} className="flex items-center gap-3 rounded-md border border-border p-3">
              {movement.type === 'in' ? (
                <ArrowDownCircle className="h-4 w-4 shrink-0 text-success" />
              ) : (
                <ArrowUpCircle className="h-4 w-4 shrink-0 text-warning" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">
                  {movement.type === 'in' ? t('stationery.increase') : t('stationery.usage')}: {movement.quantity} {item.unit}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDateTime(movement.created_at)}
                  {movement.department && ` · ${movement.department}`}
                  {movement.reason && ` · ${movement.reason}`}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-col gap-2 rounded-md border border-dashed border-border p-3">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label>{t('stationery.movementType')}</Label>
            <Select value={type} onValueChange={(v) => setType(v as StationeryMovement['type'])}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="in">{t('stationery.stockIn')}</SelectItem>
                <SelectItem value="out">{t('stationery.stockOut')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>{t('stationery.quantity')}</Label>
            <Input type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>{t('stationery.department')}</Label>
            <Input value={department} onChange={(e) => setDepartment(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>{t('stationery.reason')}</Label>
            <Input value={reason} onChange={(e) => setReason(e.target.value)} />
          </div>
        </div>
        <div className="flex justify-end">
          <Button type="button" onClick={handleAdd} disabled={addMutation.isPending}>
            <Plus className="h-4 w-4" />
            {t('stationery.recordMovement')}
          </Button>
        </div>
      </div>
    </div>
  )
}
