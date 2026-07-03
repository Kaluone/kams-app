import { useState } from 'react'
import { Plus, Wrench } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useAddMaintenance, useMaintenanceLog } from '@/features/assets/hooks/useAssets'
import { formatCurrency, formatDate } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function MaintenanceLog({ assetId }: { assetId: string }) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const { data: logs, isLoading } = useMaintenanceLog(assetId)
  const addMutation = useAddMaintenance(assetId)

  const [description, setDescription] = useState('')
  const [maintenanceDate, setMaintenanceDate] = useState('')
  const [cost, setCost] = useState('')
  const [doneBy, setDoneBy] = useState('')

  async function handleAdd() {
    if (!user || !description.trim() || !maintenanceDate) return
    await addMutation.mutateAsync({
      description,
      maintenance_date: maintenanceDate,
      cost: cost ? Number(cost) : null,
      done_by: doneBy || null,
      created_by: user.id,
    })
    setDescription('')
    setMaintenanceDate('')
    setCost('')
    setDoneBy('')
  }

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold">{t('assets.maintenance')}</h3>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">{t('common.loading')}</p>
      ) : !logs || logs.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('assets.noMaintenance')}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {logs.map((log) => (
            <li key={log.id} className="flex items-start gap-3 rounded-md border border-border p-3">
              <Wrench className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{log.description}</p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(log.maintenance_date)}
                  {log.done_by && ` · ${log.done_by}`}
                  {log.cost != null && ` · ${formatCurrency(log.cost)}`}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-col gap-2 rounded-md border border-dashed border-border p-3">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label>{t('assets.maintenanceDesc')}</Label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>{t('common.date')}</Label>
            <Input type="date" value={maintenanceDate} onChange={(e) => setMaintenanceDate(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>{t('assets.purchaseCost')}</Label>
            <Input type="number" value={cost} onChange={(e) => setCost(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>{t('assets.doneBy')}</Label>
            <Input value={doneBy} onChange={(e) => setDoneBy(e.target.value)} />
          </div>
        </div>
        <div className="flex justify-end">
          <Button type="button" onClick={handleAdd} disabled={addMutation.isPending}>
            <Plus className="h-4 w-4" />
            {t('assets.addRecord')}
          </Button>
        </div>
      </div>
    </div>
  )
}
