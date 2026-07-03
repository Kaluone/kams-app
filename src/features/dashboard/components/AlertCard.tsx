import { Link } from 'react-router-dom'
import { AlertTriangle, ChevronRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { cn } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'

interface AlertItem {
  label: string
  count: number
  to: string
}

interface AlertCardProps {
  items: AlertItem[]
  isLoading?: boolean
}

export function AlertCard({ items, isLoading }: AlertCardProps) {
  const { t } = useTranslation()
  const activeItems = items.filter((item) => item.count > 0)

  return (
    <Card>
      <CardHeader className="flex-row items-center gap-2 space-y-0">
        <AlertTriangle className="h-4 w-4 text-warning" />
        <CardTitle>{t('dashboard.alerts')}</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        {isLoading ? (
          <p className="text-sm text-muted-foreground">{t('common.loading')}</p>
        ) : activeItems.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('dashboard.noAlerts')}</p>
        ) : (
          <ul className="divide-y divide-border">
            {activeItems.map((item) => (
              <li key={item.label}>
                <Link
                  to={item.to}
                  className={cn(
                    'flex items-center justify-between gap-3 py-2.5 text-sm transition-colors hover:text-primary'
                  )}
                >
                  <span>{item.label}</span>
                  <span className="flex items-center gap-1 font-medium text-warning">
                    {item.count}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
