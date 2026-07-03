import { AlertTriangle } from 'lucide-react'
import { useLowStock } from '@/features/stationery/hooks/useLowStock'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function LowStockAlert() {
  const { data: items, isLoading } = useLowStock()
  const { t } = useTranslation()

  if (isLoading || !items || items.length === 0) return null

  return (
    <div className="mb-4 flex items-start gap-3 rounded-card border border-warning/30 bg-warning/10 p-4">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
      <div>
        <p className="text-sm font-medium text-warning">
          {t('stationery.lowStockAlert', { count: items.length })}
        </p>
        <p className="text-sm text-muted-foreground">
          {items.map((item) => item.name).join(', ')}
        </p>
      </div>
    </div>
  )
}
